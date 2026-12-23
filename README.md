# Personal portfolio

Source for [alecastro.dev](https://www.alecastro.dev), Alejandro Castro's portfolio. Includes his work as co-founder and CTO at [Webby](https://github.com/webby-software), the Webby Commerce product, personal projects, and technical writing.

## Design

The monochrome homepage opens with Alejandro's name, role, contact links, and three selected projects. Syne sets the display headings, Onest sets the interface and articles, and Geist Mono sets code. All three fonts are served locally as WOFF2 files with their OFL licenses in `public/fonts/`.

Astro renders the content and links as HTML. Two React islands use [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs/button) for the navigation lens and buttons. Browsers without WebGL2 keep the CSS glass styling and standard links.

The four files from the [button registry entry](https://liquidglass.onemorethink.dev/r/glass-button.json) and their MIT license live in `src/vendor/liquid-glass/`. Keep two local adjustments when updating the library. In `engine.ts`, a WebGL fence lets the first draw finish asynchronously before the engine copies it to a 2D canvas. In `dom-snapshot.ts`, the WebKit mask fallback uses `getPropertyValue` to avoid the deprecated CSSOM accessor.

`Cosmos.astro` layers two star fields over the [Tarantula Nebula](https://science.nasa.gov/asset/webb/tarantula-nebula-nircam-image/) captured with Webb's NIRCam. Image credit goes to NASA, ESA, CSA, STScI, and the Webb ERO Production Team.

The page displays a color WebP in grayscale. The liquid lens grows as the pointer travels and contracts to a small drop of color when it stops. Moving the pointer out of the window fades the drop away. A tap on the hero briefly opens the full lens. The WebGL2 shader in `src/lib/nebula-lens.frag` reuses the decoded image and scales the lens inside a fixed drawing buffer. Browsers without WebGL2 can use a radial CSS mask.

The background and lens pause when offscreen, in a hidden tab, or behind a dialog. Both start paused for visitors who prefer reduced motion. The playback control persists across page transitions.

Project and writing cards use different crops of the same photograph. Hovering a card or focusing its links with the keyboard reveals the nebula and the artwork in color. A tap gives a brief glimpse and links still open on the first tap. The cards skip zoom and lift when reduced motion is enabled.

The [desktop capture](docs/design/nebula-desktop.png) shows the wake behind the pointer. The [mobile capture](docs/design/nebula-mobile.png) shows the brief reveal after a tap. The [Top work capture](docs/design/nebula-work.png) shows the Webby Commerce card on hover.

## Stack

| Tool | Use |
| --- | --- |
| Astro 5 | Pages, static rendering, content collections, and view transitions |
| Svelte 5 | Portfolio content, search, tag filters, sorting, and native dialogs |
| React 19, Liquid Glass UI | Navigation, background playback, and hero actions |
| Tailwind CSS v4 | Design tokens and utilities |
| Markdown, KaTeX, Shiki | Articles, math, and code highlighting |
| Decap CMS | Git-based project and article editing |
| Cloudinary | Article media |
| Vercel | Hosting and the CMS OAuth endpoint |

## Development

```sh
pnpm install
pnpm dev
pnpm astro check
pnpm build
```

Production builds require `OAUTH_GITHUB_CLIENT_ID` and `OAUTH_GITHUB_CLIENT_SECRET` for the existing Decap OAuth integration. Set them through your local environment or hosting provider. Local visual validation can use nonfunctional placeholder values. Testing CMS login requires working credentials.

## Content

Project YAML files in `src/content/projects/` and articles in `src/content/blog/` use Astro content collections. Projects can include a company, category, status, preview image with descriptive alt text, and additional HTTPS links. The schema is in `src/content/config.ts`.

Top work shows the first three projects sorted by `order`. The optional `summary` supplies a short caption on the homepage. If omitted, the card uses the full description from Projects.

Edit content at `/admin`. Publishing through Decap commits the content to GitHub and triggers the existing Vercel build. Keep private source repositories out of public project links.

The [Webby Commerce](https://www.webby-app.com) screenshot was captured on December 23, 2026, and the JM Repuestos screenshot on November 9, 2026. Both show the public homepages. The F1 AI preview is a lossless WebP of the [simulator on validation track 100](https://github.com/Alee053/f1-ai/blob/main/experimentos/ritmo_ppo/vuelta-100.png). The [experiment report](https://github.com/Alee053/f1-ai/tree/main/experimentos/ritmo_ppo) compares lap times across 50 pairs of clean laps and finish counts across all 75 attempts per driver. The WebP screenshots and SVG illustrations live in `public/images/projects/`.

`public/og-default.svg` is the source for the social preview. Regenerate the PNG after editing the artwork or changing the nebula image.

```sh
node scripts/render-social.mjs
```
