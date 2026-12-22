import { fetchAllPosts } from '@/lib/api/devto';
import { personName, siteUrl } from '@/lib/seo';

// Same timer as the blog list and the sitemap.
export const revalidate = 3600;

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** RSS feed of the newest posts, for feed readers and search engines. */
export async function GET() {
  const posts = await fetchAllPosts();
  const items = posts
    .slice(0, 30)
    .map((post) => {
      const url = `${siteUrl}/blog/${post.slug}`;
      return `<item><title>${escapeXml(post.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate><description>${escapeXml(post.brief)}</description></item>`;
    })
    .join('');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escapeXml(personName)}</title><link>${siteUrl}/blog</link><description>Articles by ${escapeXml(personName)}</description>${items}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
}
