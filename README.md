# Personal portfolio

Source for [alecastro.dev](https://www.alecastro.dev), Alejandro Castro's portfolio. Includes his work as co-founder and CTO at [Webby](https://github.com/webby-software), the Webby Commerce product, personal projects, and technical writing.

## Design

The monochrome homepage opens with Alejandro's name, role, local time in Cochabamba, contact links, and three selected projects. The clock uses `America/La_Paz` and updates once per minute while visible. Syne sets the display headings, Onest sets the interface and articles, and Geist Mono sets code. All three fonts are served locally as WOFF2 files with their OFL licenses in `public/fonts/`.

Astro renders the content and links as HTML. React islands use [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs/button) for the navigation lens, hero actions and contact invitation. The footer control hydrates as it approaches the viewport. All controls start with CSS glass. They keep that styling with reduced motion or when WebGL2 or [parallel shader compilation](https://developer.mozilla.org/en-US/docs/Web/API/KHR_parallel_shader_compile) is unavailable.

The four files from the [button registry entry](https://liquidglass.onemorethink.dev/r/glass-button.json) and their MIT license live in `src/vendor/liquid-glass/`. Preserve these local adjustments when updating the library.

- `engine.ts` and `glass-layer.tsx` share one asynchronous engine. The renderer checks shader completion across frames, waits for the first draw with a WebGL fence, then paints new controls one at a time.
- `BUTTON_OPTICS_ONLY` omits unused shader paths and reflects the current surroundings directly. Revisit this switch before adding connected glass surfaces, custom bezels or large frosted panels.
- `dom-snapshot.ts` uses `getPropertyValue` for WebKit masks. The moving lens and demo canvases opt out of snapshots with `data-glass-skip`.

`Cosmos.astro` layers two star fields over the [Tarantula Nebula](https://science.nasa.gov/asset/webb/tarantula-nebula-nircam-image/) captured with Webb's NIRCam. Image credit goes to NASA, ESA, CSA, STScI, and the Webb ERO Production Team.

The page displays a color WebP in grayscale. The liquid lens grows as the pointer travels and contracts to a small drop of color when it stops. Moving the pointer out of the window fades the drop away. A tap on the hero briefly opens the full lens. The WebGL2 shader in `src/lib/nebula-lens.frag` reuses the decoded image and scales the lens inside a fixed drawing buffer. Browsers without WebGL2 can use a radial CSS mask.

The background, star trails and lens pause when offscreen, in a hidden tab, or behind a dialog. The resting lens samples the drifting sky at a lower rate until the next pointer movement. Reduced motion starts the page paused. The navigation remembers a manual pause across visits in `portfolio:paused` when local storage is available.

The sky, card windows and closing invitation share a responsive photo. At build time, `src/pages/images/[variant].webp.ts` uses Sharp to generate sky crops and smaller project images. Keep the original public URLs for CMS editing and social previews.

Project and writing cards use different crops of the same photograph. Hovering a card or focusing its links with the keyboard reveals the nebula and the artwork in color. A tap gives a brief glimpse and links still open on the first tap. The cards skip zoom and lift when reduced motion is enabled.

## Exploring projects and writing

Project search, category, tags and sort order use the URL parameters `q`, `group`, `tag` and `sort`. Reloading, sharing a search and using Back all restore the same selection. Writing shows a single article directly and enables the collection browser when there are more articles. Reading time uses 210 words per minute, excluding fenced code and images. The reading bar and section index follow the article body.

Four cards lead to static project pages with playback and seeking. `src/lib/project-art.ts` loads each renderer on demand after hover, keyboard focus or opening the detail view. The original artwork and product links remain available if a preview cannot load. The recordings and illustrations have different sources.

- [Webby Commerce](https://www.webby-app.com) uses the public [storefront](https://videos.webby-app.com/clips/mika.webp) and [point of sale](https://videos.webby-app.com/clips/punto-de-venta.webp) images stored in `public/images/demos/`.
- [JM Repuestos](https://jm-ltda.com) inspired the wireframe transmission. The canvas projects a rotating cross section and gear clusters drawn for this portfolio.
- [AI 2048](https://github.com/Alee053/AI2048) reports the 58% win rate from the [original v1 benchmark](https://github.com/Alee053/AI2048/blob/0f99145b841475378d045f479e9556fd815e124a/README.md#L46-L53) in the article. The replay shows moves 979–987 from episode 0 in a [later v3 run](https://github.com/Alee053/AI2048/blob/37b495945db2055dce983a140fda833cf028d829/data/archive/v3-100m/benchmarks/paper_d3_n100_logged/moves.csv). The last board records the result of move 987.
- [F1 AI](https://github.com/Alee053/f1-ai) replays a 42.28-second validation lap on track 100. Each sampled row in `src/lib/demos/lap.json` contains elapsed seconds, x, y and speed in km/h. The clean-lap result comes from the separate paired experiment linked below.

The [desktop capture](docs/design/nebula-desktop.png) shows the wake behind the pointer. The [mobile capture](docs/design/nebula-mobile.png) shows the brief reveal after a tap. The other captures show [Webby Commerce on hover](docs/design/nebula-work.png), [F1 AI playback](docs/design/nebula-f1.png) and the [contact invitation](docs/design/nebula-contact.png).

## Stack

| Tool | Use |
| --- | --- |
| Astro 5 | Pages, static rendering, content collections, and view transitions |
| Svelte 5 | Portfolio content, search, tag filters, sorting, and native dialogs |
| React 19, Liquid Glass UI | Navigation, background playback, hero actions and contact invitation |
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
