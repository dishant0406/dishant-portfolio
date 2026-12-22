# Liquid glass research (2026-12-22)

Question: can `@moerat/liquid-glass` (https://moerat.dev/liquid-glass) restyle the buttons and components of this portfolio?

Short answer: use it for the floating controls, not for everything. And test it on this site before deciding, because nothing here has been tried with the library installed.

Marks used below:
- **[checked]** I saw it myself: in the published package, in the source code, or in a browser.
- **[docs]** The author says so (GitHub docs, which are newer than the npm package). I did not test it.
- **[guess]** My reasoning from the two above. Needs a test.

## What it is

- A React library. Your text and buttons stay normal HTML. Behind them, a background thread redraws the page with WebGL2 (the browser's graphics engine) and bends it, like a lens. [docs]
- It does not use CSS `backdrop-filter`. [docs]
- MIT license, no dependencies, needs React 19 (you have 19.2.1). [checked]
- **Very new.** Version 0.1.0, published 3 days before this note, one maintainer, 79 GitHub stars. The repo changes daily. [checked]
- Needs Chrome 111+, Safari 17+ or Firefox 117+. Older browsers get a see-through CSS background instead. [docs]

## What you actually get from npm

The GitHub docs are ahead of the npm package. [checked]

In 0.1.0: `GlassScene`, `GlassSurface`, `GlassButton`, `GlassToolbar`, `GlassTabBar`, `GlassSegmented`, `GlassSwitch`, `GlassSlider`, `GlassColorPicker`, `GlassGroup`, `GlassHighlight`, `GlassMenu`, `GlassContextMenu`, `GlassSelect`, `GlassDialog`, `GlassCallout`, `GlassSearchField`, `GlassComposer`, `GlassNotice`.

Not in 0.1.0 yet: `GlassPopover`, `GlassMorph`, `GlassActionSheet`, `GlassPageControl`. There is no tooltip component at all.

Size: the published JavaScript files add up to about 134 KB gzipped, before your build shrinks them. The React entry pulls in two of the larger files right away, so about 70 KB may load up front, not the 10 KB the author states. Measure it in a build. [checked in the package files]

`captureRoot`, `addSource`, and `GlassSurface` with `as` or `render` are all in 0.1.0. [checked in the package types]

## The big design catch

Glass shows by bending what is behind it. Behind a flat color there is nothing to bend.

On their demo with a photo behind it, the panel looks like real glass. With the "Light" background, it looks like a white card with a thin bright edge. [checked]

Your site is mostly flat white or near-black. So the effect will show only where something busy is behind the control: the 3D landscape header, the Earth footer, and text or cards scrolling under a fixed button.

## Problems to expect on this site

1. **Theme.** The library follows the system light/dark setting. Your site uses its own `.dark` class. You must pass the current theme to `GlassScene`, or the glass will be wrong after someone presses the theme button. [docs]
2. **The 3D header and footer.** The glass cannot see a canvas unless you register it with `scene.addSource(canvas)`. [docs] It then copies the canvas on every frame, which costs speed. Your Three.js renderer does not keep its picture after drawing, so the glass may show blank or flicker. [guess]
3. **Effects it cannot redraw.** CSS masks, filters, blend modes and inset shadows are left out under glass. [docs] On the live home page I counted 8 masked, 12 filtered and 51 inset-shadow elements. The header canvas has a mask. [checked]
4. **Popups.** Your tooltips, popover, dialog and command palette are Radix or cmdk parts that render outside the page tree. The glass needs `captureRoot={document.body}` to see behind them. [docs] Whether that works with your parts is untested.
5. **Scrolling.** The browser scrolls first and the glass is redrawn after, so the bent picture under a fixed button may trail a little. [guess] Your current CSS avoids blur near the bottom edge for scroll speed (`globals.css`, `.bottom-blur`). [checked]
6. **Mobile speed.** Your last commit fixed mobile performance. This adds JavaScript and a third WebGL context (you have two for the 3D scenes). Measure before and after. [guess]
7. **Accessibility.** It respects reduced motion. [docs] I found handling for high-contrast mode but none for the "reduce transparency" setting. [checked, quick search only]
8. **Links.** Many of your "buttons" are links. `GlassButton` is a `<button>`, so links need `GlassSurface` with `as` or `render`. [docs]

## What to convert

**Tier 1, worth it: floating controls.** Things scroll under them, so the glass has something to bend.

| Your part | File | Glass part |
| --- | --- | --- |
| Header icon buttons (search, GitHub, sitemap, theme) | `shared/header-actions.tsx` | `GlassToolbar` or `GlassSurface` |
| Header tabs | `shared/site-header.tsx` | `GlassSurface` around links |
| Back to top | `shared/back-to-top.tsx` | `GlassButton` |
| Mobile menu button and its menu | `shared/site-navigation.tsx` | `GlassMenu` with link items (links in menu items: [docs] only) |

**Tier 2, maybe: popups.** Command palette, dialog, tooltips. Good looking, but the hardest to wire up (problem 4). Keep Radix and cmdk for behavior and only put glass behind them.

**Tier 3, I advise against: content in the page.** Project rows, social cards, article cards, skill chips, experience rows. Flat background behind them, so little effect for real cost. The skill chips were also made plain on purpose, because people clicked them expecting something to happen (`landing/skills.tsx`).

**Everything else**

| Your part | Tier | Why |
| --- | --- | --- |
| Section rail (`section-rail.tsx`) | 3 | Fixed in the left side gutter. Only flat background is behind it. |
| Project hover preview (`project-explorer.tsx`) | 2 | Floats over the list, so there is something to bend. It follows the pointer, so test speed. |
| Project year buttons and rows | 3 | Flat background. |
| GitHub graph cells and their tooltip | 3, tooltip 2 | Hundreds of tiny cells. Glass would hide the colors. |
| Insights cards and chart | 3 | Data must stay easy to read. |
| Bookshelf, bookmarks, certifications | 3 | Hidden today, their lists are empty. |
| Blog list, article links | 3 | Reading pages. |
| Error page and 404 buttons | 3 | Rare pages. The 404 has its own drawn style. |
| Inputs (command palette search) | 2 | Goes with the palette. |

## Update: built into the site (2026-12-22)

Glass is now in the real project. The parts below this line describe the earlier trial on a throwaway copy. For what was built and why, see `design.md`.

## Tried on the site (2026-12-22)

[checked] I ran the library on a throwaway copy, in the dev server only. The real project has no glass yet. 8 glass items were tried.

Checked in light and dark theme, as still pictures. Motion was not judged.

| Place | Result | Keep? |
|---|---|---|
| Header buttons and Blog tab | Strong over the 3D banner. Only a faint pill over flat content. | Yes |
| Command palette | Best new one. Page shows softly through it. Typing and Enter opened `/blog`. Arrow keys not tested. | Yes |
| Mobile bottom bar (`GlassTabBar`) | Looks like iOS. Tapping Blog opens `/blog`. It replaces the old "Menu +" button and popup, so it takes more room and covers more of the page. The selected tab uses the library's blue, not a site color. | Your taste |
| "Read all articles" button over the moving cards | Cards slide under it. It covers some card text and blocks clicks on the part of the cards under it. | Your taste |
| Tooltips | Good over the banner. On flat dark pages the Ctrl / K key chips cannot be seen. In light theme over the banner they are hard to read. | Yes, after fixing the chips |
| Back to top | Very faint, sits on the flat side area. | Optional |
| Footer quote card | A quiet card. Little effect on a flat background. | No |

Things learned:

- `GlassScene` needs `captureRoot={document.body}`, or popups outside the page wrapper get no backdrop.
- `GlassSurface` sets its own `position`. To place one with `absolute`, use `style={{ position: "absolute" }}`.
- The 3D canvas needs `preserveDrawingBuffer: true` and `scene.addSource(canvas)`. I did not test without it.
- Not measured: production build, added bundle size, scroll smoothness, Safari, Firefox, real phones.
- Not tried: side section rail, project hover preview (its torn paper look would be lost), `ui/dialog.tsx`, error page and 404 buttons, and the buttons in GitHub activity, social, bookmarks and certifications.
- The blog list page has no controls of its own. Only the shared header gets glass there.
- Seen once: the footer and header glass were blank in one dev server screenshot, right as the code changed. A clean reload did not show it again. Cause not found.
- The console showed only GitHub 403 and 429 rate limit errors, none from glass.

## The other option

`globals.css` already has a `.liquid-glass` class (blur, color boost, bright edge), used by the back to top button. Putting that on the Tier 1 controls costs no new package and no JavaScript. You get frosted glass but no lens bending. If the bending is the point, you need the library.

## Test before deciding

Partly done, see above. Still open: production build, speed, page size, real phone.

The plan was, in a throwaway copy of the repo, nothing committed:

1. Install `@moerat/liquid-glass@0.1.0` (pin the exact version).
2. Put one `GlassScene` around the layout. Convert only the header icon buttons and back to top.
3. Check: does it build; do links still work; what does the header look like over the 3D scene in light and dark; does scrolling stay smooth on a real phone; how do the page size and Lighthouse mobile score change.

If the header looks good and speed holds, convert the rest of Tier 1. If not, use the CSS option.

## Not verified

- On this site it has only run in a dev server on a throwaway copy, not in a production build.
- No speed numbers. No Safari, Firefox or phone test.
- Side note, not about glass: the live home page logged React error #418. Cause: article dates were formatted without a time zone. Fixed in `landing/articles.tsx` on 2026-12-22, not yet committed or deployed.
