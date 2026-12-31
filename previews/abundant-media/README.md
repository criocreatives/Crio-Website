# Abundant Media Creative Studios — preview

Static website in the active Crio-Website GitHub Pages repository. The project is isolated at `/previews/abundant-media/`; its CSS, JavaScript, media, metadata and routes are self-contained. No root hosting configuration changes are required. The Crio preview directory includes a standard Web Design listing. The approved SEO validator recognises the project’s .preview-noindex opt-in and requires noindex on each HTML route, keeping it outside the public sitemap without changing legacy indexing.

## Development and deployment

The HTML, CSS and JavaScript in this directory are the complete deployable source. No framework, build step, package installation, server, analytics, paid services or credentials are required. All internal URLs assume the project prefix `/previews/abundant-media/`. For local testing, serve the parent folder through a static HTTP server. Do not open via `file://` because absolute site paths require a server.

Deploy by committing only this directory to the existing GitHub Pages publishing branch. Verify the preview at https://criocreatives.com/previews/abundant-media/ . No changes are needed to the original Abundant Media website, CNAME, shared preview index or workflows. Existing pages are unaffected.

## Content

`migration.json` records 138 original image source references, successful retrieval URLs, dimensions, derivative paths, current and legacy routes, plus three original YouTube video links and thumbnail sources. All published work uses source website imagery or original video thumbnails. In some cases image URLs are variants of the same work. Original source files were downloaded for the migration; the preview repository contains optimized derivative WebP files rather than several hundred MB of unoptimized source media. Animated GIFs are represented by optimized stills with a direct original animation link; videos open on YouTube without downloading or replaying them within the preview. The original site remains unmodified. Preview image alt descriptions use available project context; generic photograph labels need owner-approved richer captions.

The five UX case studies retain their actual article body content and visuals, excluding comment spam and legacy blog chrome. Project labels are based on the original case study descriptions, not claims of commercial outcomes. Here's release status and ownership/permissions require owner confirmation. JMMB is explicitly an independent concept. Other business information derives from the source site. No founder portrait is represented as such because one was not identified.

## Interaction

- Responsive menu, keyboard navigation, gallery dialogs with Escape/arrow-key support and focus restoration.
- Contact form performs native validation, then opens a populated mailto draft. Nothing goes to a server and no success claim is made. Marketing request is optional and unchecked. Confirm owner-authorized inbox and install a separate form backend only if approved.
- All videos link out to their original YouTube watch URLs. Figma/Adobe XD links remain as referenced on the source site; external accessibility and live prototype status are not verified.
- Montserrat and Playfair Display use local Latin WOFF2 fonts; applicable OFL licenses are in assets.
- All preview pages have noindex/nofollow/noarchive meta. Project sitemap and robots file are included for handoff; root robots and root 404 are shared hosting controls, so the project's 404 can be visited directly but GitHub Pages handles arbitrary missing routes at domain level. Legacy aliases use HTML refresh because the static hosting path does not offer per-project HTTP redirect rules. Production migration requires true HTTP redirects, a production-domain canonical/sitemap, revised form/privacy and removal of the preview noindex directive.

## QA and release notes

Static pre-deployment checks: 21 content pages, 17 legacy aliases and custom 404; every local href/src/srcset resolved, each content page has exactly one H1, each HTML file has noindex, JavaScript syntax verified. All 138 source image references were successfully retrieved. Manual browser validation required for layout, navigation, interactions and actual image rendering. Real-device/field-performance data, full WCAG certification, email sending, client-audience rights/claims, prototype access and live domain migration remain owner/release gates. No email was sent.

The local headless browser package was unavailable and official browser binary download returned HTTP 403. Live browser validation is performed against the deployed preview where supported; viewports unavailable to live tooling must be verified manually before production use.
