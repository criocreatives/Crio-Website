# Quotation system

One static renderer for every quote. Production URL: /quotes/?id=<id>. The landing page contains no client directory. /quotes/?id=example is a clearly marked illustrative example.

## Create or revise a quote

1. Confirm client (if applicable), project, reference, issue date, currency, scope, packages, prices and optional terms with the studio. Never invent commercial terms.
2. Copy data/example.json to data/<lowercase-random-id>.json and replace the content. The id must match the filename. Use a long random identifier for real quotes to reduce accidental discovery, not as access control.
3. Store optional images in media/<id>/ and reference them using root-relative paths. Use compressed WebP/JPEG/PNG/AVIF files or self-contained SVG diagrams and descriptive alt text.
4. Run node --test quotes/model.test.mjs and python scripts/check_seo.py. Verify the quotation in a local HTTP server on desktop/mobile, including package changes, restricted extras and printing.
5. Commit only the quote JSON and its assets for ordinary quotation creation or revision. Share the exact link. Update the shared renderer only for system-level changes.

## Model version 1

Required: version (1), id, reference, project, date (YYYY-MM-DD), currency (JMD/USD/CAD/GBP/EUR), packages (non-empty array).
Each package requires id, name, price. Optional: description, scope, deliverables, exclusions, revisions, timeline.
All monetary amounts are integers in minor currency units: JMD 85,000 = 8500000. The package price includes any agreed discounts; show adjustments in package descriptions if required. No implicit tax or fees.
Optional quotation fields: client, overview, scope, deliverables, notes, terms (the latter four are arrays of strings), timeline, validUntil, depositPercent (integer 0–100), defaultPackage, extras, media.
Each extra has id, name, price, optional description and optional packages (array of compatible package IDs); omission means all packages.
Each media entry has src (root-relative /quotes/media/ path), alt, and an optional package ID. Package-linked images appear inside the matching option card; unassigned images appear below the quotation. Empty optional sections are omitted. One package renders as a fixed price; multiple packages are mutually exclusive; extras are optional and incompatible choices are cleared when changing package.
The summary recalculates from the current selection, rounds deposits to the nearest minor unit and derives the remaining balance. The selection stays in the browser. Print or copy does not submit or approve the quote. Optional timeline changes must be confirmed separately.

## Privacy

GitHub Pages and the repository are public. Noindex and random IDs are not security. Never publish sensitive, confidential or personal information, access credentials or private client assets. No client quote index, analytics, payment, backend, forms, or tracking on the quotation page. No default deposit, validity period, or legal/commercial terms are imposed.
