import 'server-only';

import { DevToClient, NotFoundError, type Article, type ArticleDetail } from '@dishant0406/dev-to';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';

import { env, siteUrl } from '@/lib/env';
import type { BlogPost, BlogPostDetail } from '@/lib/types/blog';

/**
 * Page size, and how many pages we are willing to walk.
 *
 * This is deliberately 100, not dev.to's maximum of 1000. Fastly caches the
 * public list endpoint by URL for two days, and the cached entry for
 * `per_page=1000` on this account is an empty array that never expires into
 * real data. A smaller page size reads a different cache entry and always
 * returns the real posts.
 */
const PER_PAGE = 100;
const MAX_PAGES = 5;

/**
 * Only hosts that are safe to hand to `next/image` (see `next.config.ts`).
 * A cover image can point at an arbitrary third-party host, and `next/image`
 * throws on an unlisted hostname, so anything else falls back to `undefined`.
 */
const ALLOWED_IMAGE_HOSTS = new Set(['media2.dev.to']);

/**
 * Days when a script touched many posts at once (canonical links, SEO clean-up).
 * dev.to stamps `edited_at` for that too, but the words did not really change,
 * so those days must not show as "Updated".
 */
const BULK_EDIT_DAYS = new Set(['2026-10-10', '2026-11-11', '2026-12-22']);

/** A second copy of another post. It is hidden here and redirected in `next.config.ts`. */
const DUPLICATE_SLUG = 'claude-opus-47-is-good-here-is-what-actually-changed-i4o';

const client = new DevToClient({ apiKey: env.DEVTO_API_KEY || undefined });

/**
 * dev.to swaps the `tags` and `tag_list` fields between list and detail
 * responses: whichever one is an array in a list is a comma-separated string in
 * a detail response. Join either shape into one list of tag names.
 */
function tagNames(article: Article): string[] {
  const value = Array.isArray(article.tag_list) ? article.tag_list : article.tags;
  const text = Array.isArray(value) ? value.join(',') : String(value ?? '');
  return text
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function allowedImageUrl(url: string | null | undefined): string | undefined {
  if (!url) {
    return undefined;
  }
  try {
    return ALLOWED_IMAGE_HOSTS.has(new URL(url).hostname) ? url : undefined;
  } catch {
    return undefined;
  }
}

function toBlogPost(article: Article): BlogPost {
  const coverImage = allowedImageUrl(article.cover_image) ?? allowedImageUrl(article.social_image);
  const publishedAt = article.published_at || article.created_at;
  const editedAt =
    article.edited_at && !BULK_EDIT_DAYS.has(article.edited_at.slice(0, 10)) ? article.edited_at : null;

  return {
    id: String(article.id),
    slug: article.slug,
    title: article.title,
    brief: article.description,
    coverImage: coverImage ? { url: coverImage } : undefined,
    publishedAt,
    // `edited_at` is null until a post is edited, so the sitemap can tell an
    // updated post from an untouched one instead of guessing.
    updatedAt: editedAt || publishedAt,
    readTimeInMinutes: article.reading_time_minutes,
    author: { name: article.user.name },
    tags: tagNames(article).map((name) => ({ name, slug: name })),
  };
}

/**
 * Every published article, newest first. The API returns no total count, so the
 * count comes from the posts themselves.
 *
 * Walking stops as soon as a page comes back short. The page count is capped so
 * a feed that ignores paging can never spin forever: the throttle allows only 30
 * reads a minute, so an unbounded walk would hang the request.
 */
async function loadAllPosts(): Promise<BlogPost[]> {
  const posts: BlogPost[] = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    // The public list is cached by dev.to's CDN, and the copy the server reads
    // can lag behind by days, so new posts never appear. The authenticated list
    // is private and never cached. It has no `edited_at`, so `updatedAt` falls
    // back to the publish date here; the post page reads the real value from
    // the detail endpoint. Without a key, fall back to the public list.
    const articles = env.DEVTO_API_KEY
      ? await client.articles.minePublished({ page, perPage: PER_PAGE })
      : await client.articles.list({ username: env.DEVTO_USERNAME, page, perPage: PER_PAGE });

    posts.push(...articles.map(toBlogPost));

    if (articles.length < PER_PAGE) {
      break;
    }
  }

  return posts.filter((post) => post.slug !== DUPLICATE_SLUG);
}

/**
 * Our own copy of the post list, shared by the blog page, recent posts and the
 * sitemap. It lasts an hour, or until `POST /api/revalidate` expires the
 * `POSTS_CACHE_TAG` tag. A failed fetch throws and is never cached.
 */
export const POSTS_CACHE_TAG = 'devto-posts';

export const fetchAllPosts = unstable_cache(loadAllPosts, [POSTS_CACHE_TAG], {
  revalidate: 3600,
  tags: [POSTS_CACHE_TAG],
});

/**
 * Points every dev.to post's canonical URL at its copy on this site.
 *
 * A post written on dev.to says dev.to is the original, so Google keeps the
 * dev.to copy and skips ours. Posts that are already right are left alone, so
 * a normal run only touches the newest post.
 */
export async function syncCanonicalUrls(): Promise<{ updated: string[]; failed: string[] }> {
  const updated: string[] = [];
  const failed: string[] = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const articles = await client.articles.minePublished({ page, perPage: PER_PAGE });

    for (const article of articles) {
      const canonical = `${siteUrl}/blog/${article.slug}`;
      if (article.canonical_url === canonical) {
        continue;
      }

      try {
        await client.articles.update(article.id, { canonical_url: canonical });
        updated.push(article.slug);
      } catch (error) {
        console.error(`Canonical update failed for ${article.slug}:`, error);
        failed.push(article.slug);
      }
    }

    if (articles.length < PER_PAGE) {
      break;
    }
  }

  return { updated, failed };
}

/**
 * Makes dev.to's `body_html` fit this site:
 * - drops the opening "Originally published at" line, which would point at this very page
 * - drops the code block "fullscreen" buttons, which do nothing here and leave the
 *   words "Enter fullscreen mode" in the text search engines read
 * - turns the empty link inside each heading into an id on the heading
 * - points links to our own dev.to copies at this site
 */
function cleanArticleHtml(html: string): string {
  return html
    .replace(/^\s*<p>\s*<em>\s*Originally published at[\s\S]*?<\/em>\s*<\/p>\s*/i, '')
    .replace(/<div class="highlight__panel js-actions-panel">[\s\S]*?<\/svg>\s*<\/div>\s*<\/div>/g, '')
    .replace(/<h([1-6])>\s*<a name="([^"]*)" href="#[^"]*">\s*<\/a>\s*/g, '<h$1 id="$2">')
    .replaceAll(`href="https://dev.to/${env.DEVTO_USERNAME}/`, `href="${siteUrl}/blog/`);
}

/** Returns null when the slug does not exist or is not published. */
export const fetchBlogPostBySlug = cache(async (slug: string): Promise<BlogPostDetail | null> => {
  let article: ArticleDetail;

  try {
    article = await client.articles.getByPath(env.DEVTO_USERNAME, slug);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return null;
    }
    throw error;
  }

  return {
    ...toBlogPost(article),
    content: { html: cleanArticleHtml(article.body_html) },
  };
});
