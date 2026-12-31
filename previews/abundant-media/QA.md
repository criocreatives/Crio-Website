# Abundant Media — deployment QA

## Verified on the deployed preview

URL: https://criocreatives.com/previews/abundant-media/

- Content routes: 21 of 21 opened in the cloud browser. Each had one primary heading, desktop document width within the viewport and a noindex directive. 
- Visual inspection: homepage, work index, Coin Lynk case study, portraits, contact and post-production. Portfolio assets are local and supplied by the original site. Lazy-loaded images appear when requested.
- Gallery: next button and Right Arrow moved through photographs, Escape closed the dialog and restored focus to the original gallery item.
- Enquiry: empty form invalid; valid service, name, email and brief accepted; malformed email rejected; optional marketing consent unchecked by default. Contact submission is a mail-app draft, not a server-backed form. No email sent.
- HTTP QA: 323/323 deployment files returned HTTP 200 and matched source bytes, including content, aliases, image derivatives, fonts, styles, JavaScript and sitemap, before final five-page copyedit. 
- Console: no project-origin errors observed during inspected desktop navigation; the browser extension itself logged errors unrelated to the preview.
- GitHub Actions: Pages deployment, SEO/static-site validation and Crio image tools QA passed on commit ac4bdb20e6006e4edead4b43a1bfe1038e157377.
- Original site: 13 source pages and 138 original image references retrieved; 3 original video links and thumbs retained.

## Final checks and limitations

The final case study copyedit changes text only; page structure, imagery, links and metadata remain intact. Static local link checks and deployed HTTP checks must be repeated for changed HTML.

The cloud browser exposed only a 1363 × 936 CSS-pixel viewport. Responsive tablet/mobile CSS, menu and reduced-motion styles are implemented, but live mobile/tablet layout and menu behaviour could not be verified. Real-device tests are still required. The local Chromium executable was unavailable and its binary download failed. Formal WCAG conformance, Lighthouse and field performance metrics have not been certified. The source image filenames often contain no descriptive context; caption/alt text enrichment requires the studio's review.

Confirm client permission for photographic usage and accuracy of all claims; confirm the current status of Here, external prototypes and video links. The preview intentionally excludes automatic media playback. A server-backed form, email delivery and marketing subscription service require owner approval. The domain root controls unmatched-URL 404 responses; the included custom project 404 is reachable directly. Preview aliases use HTML redirects; use server-side 301 redirects on production migration.

The original website and all pre-existing preview projects are unchanged. One standard entry was added to the Crio preview directory; the approved SEO validator opt-in change keeps the new project outside the public sitemap, without modifying the existing sitemap. The preview is public to anyone with the link and is not password-protected.
