#!/usr/bin/env python3
"""Validate indexable Crio Creatives static pages without third-party dependencies."""
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://criocreatives.com"
EXCLUDED = {"404.html", "thanks/index.html", "payment-details/index.html", "quotes/index.html"}
LEGACY_TOOL_REDIRECTS = {"tools/converter/index.html", "tools/compressor/index.html", "tools/resizer/index.html"}
STRUCTURED = {"index.html", "tools/index.html", "visual-atlas/index.html",
              "tools/image/index.html", "tools/watermarker/index.html",
              "tools/qr/index.html"}

class Inspector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.in_title = False
        self.meta = {}
        self.links = {}
        self.headings = []
        self.images_missing_alt = 0
        self.jsonld = []
        self.in_jsonld = False
        self.jsonld_buffer = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        elif tag == "meta":
            key = a.get("name") or a.get("property")
            if key:
                self.meta.setdefault(key.lower(), []).append(a.get("content", ""))
        elif tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.links.setdefault("canonical", []).append(a.get("href", ""))
        elif tag == "h1":
            self.headings.append("h1")
        elif tag == "img" and "alt" not in a:
            self.images_missing_alt += 1
        elif tag == "script" and a.get("type") == "application/ld+json":
            self.in_jsonld = True
            self.jsonld_buffer = ""

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_jsonld:
            self.jsonld_buffer += data

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script" and self.in_jsonld:
            self.jsonld.append(self.jsonld_buffer)
            self.in_jsonld = False

def report_failure(messages, path, message):
    messages.append(f"{path}: {message}")

def page_url(rel):
    if rel == "index.html":
        return BASE + "/"
    return BASE + "/" + rel.removesuffix("index.html")

def main():
    failures = []
    expected_urls = set()
    for file in sorted(ROOT.rglob("*.html")):
        rel = file.relative_to(ROOT).as_posix()
        # Imported client presentations have their own distinct legacy metadata
        # and analytics conventions. Include public pages in sitemap accounting
        # without applying the main marketing pages\u0027 strict metadata template.
        if rel.startswith("previews/"):
            if rel in {"previews/404.html", "previews/portfolio/index.html", "previews/list/index.html"} or rel.startswith("previews/raw-bar-website-redesign/"):
                continue
            # Managed galleries have a validated manifest and an explicit
            # public/preview indexing decision; legacy project pages retain
            # their original SEO and sitemap behavior.
            parts = Path(rel).parts
            # A standalone client preview can opt out of the public sitemap
            # without changing legacy projects' existing indexing decisions.
            # Require noindex on every HTML file in the opted-out project.
            private_preview = (len(parts) >= 3
                               and (ROOT / "previews" / parts[1] / ".preview-noindex").is_file())
            if private_preview:
                page = Inspector()
                page.feed(file.read_text(encoding="utf-8"))
                if not any("noindex" in text.lower() for text in page.meta.get("robots", [])):
                    report_failure(failures, rel, "standalone private preview missing noindex")
                continue
            managed = (len(parts) == 3 and parts[-1] == "index.html"
                       and (ROOT / "previews" / "projects" / (parts[1] + ".json")).is_file())
            if managed:
                source = file.read_text(encoding="utf-8")
                page = Inspector()
                page.feed(source)
                if any("noindex" in text for text in page.meta.get("robots", [])):
                    continue
                url = page_url(rel)
                expected_urls.add(url)
                if not page.title.strip() or page.links.get("canonical") != [url]:
                    report_failure(failures, rel, "managed preview title/canonical missing or wrong")
                if len(page.headings) != 1 or page.images_missing_alt:
                    report_failure(failures, rel, "managed preview requires one heading and alt text on all images")
                if not any(40 <= len(x) <= 220 for x in page.meta.get("description", [])):
                    report_failure(failures, rel, "managed preview metadata description missing")
                if page.meta.get("og:url") != [url] or len(page.meta.get("og:image", [])) != 1:
                    report_failure(failures, rel, "managed preview social metadata missing")
            else:
                expected_urls.add(page_url(rel))
            continue
        source = file.read_text(encoding="utf-8")
        page = Inspector()
        page.feed(source)
        if rel.startswith("plugins/"):
            # Preserve legacy redirects (noindex) and original sales instrumentation.
            legacy_redirects = {
                "plugins/fence-maker/index.html",
                "plugins/floor-tile-tool/index.html",
                "plugins/stage-builder/index.html",
            }
            if rel in legacy_redirects:
                if not any("noindex" in v for v in page.meta.get("robots", [])):
                    report_failure(failures, rel, "legacy redirect missing noindex")
                continue
            expected = page_url(rel)
            expected_urls.add(expected)
            if not page.title.strip():
                report_failure(failures, rel, "missing title")
            if not any(40 <= len(v) <= 175 for v in page.meta.get("description", [])):
                report_failure(failures, rel, "missing or unsuitable description")
            if page.links.get("canonical") != [expected]:
                report_failure(failures, rel, "incorrect canonical")
            if len(page.headings) != 1:
                report_failure(failures, rel, "expected exactly one H1")
            if page.images_missing_alt:
                report_failure(failures, rel, "image missing alt")
            continue
        if 'referrerpolicy="unsafe-url"' in source:
            report_failure(failures, rel, "unsafe referrer policy")
        if page.images_missing_alt:
            report_failure(failures, rel, f"{page.images_missing_alt} image(s) lack alt attributes")
        if rel in EXCLUDED or rel in LEGACY_TOOL_REDIRECTS:
            if not any("noindex" in x for x in page.meta.get("robots", [])):
                report_failure(failures, rel, "excluded page missing noindex")
            if rel in LEGACY_TOOL_REDIRECTS and page.links.get("canonical") != [BASE + "/tools/image/"]:
                report_failure(failures, rel, "legacy tool URL must canonicalize to Image Processor")
            continue
        url = page_url(rel)
        expected_urls.add(url)
        if not page.title.strip():
            report_failure(failures, rel, "missing page title")
        if not any(40 <= len(x) <= 175 for x in page.meta.get("description", [])):
            report_failure(failures, rel, "missing or unsuitable meta description")
        if page.links.get("canonical") != [url]:
            report_failure(failures, rel, "canonical URL is absent, duplicated, or wrong")
        if len(page.headings) != 1:
            report_failure(failures, rel, f"expected one H1, found {len(page.headings)}")
        for k in ("og:title", "og:description", "og:url", "og:image", "twitter:card"):
            if len(page.meta.get(k, [])) != 1:
                report_failure(failures, rel, f"missing or duplicate {k}")
        if page.meta.get("og:url") != [url]:
            report_failure(failures, rel, "Open Graph URL differs from canonical")
        if rel in STRUCTURED:
            if not page.jsonld:
                report_failure(failures, rel, "missing JSON-LD")
            for block in page.jsonld:
                try:
                    json.loads(block)
                except json.JSONDecodeError as exc:
                    report_failure(failures, rel, f"invalid JSON-LD: {exc}")

    tree = ET.parse(ROOT / "sitemap.xml")
    sitemap = {el.text for el in tree.findall(".//{*}loc") if el.text}
    if sitemap != expected_urls:
        failures.append(f"sitemap mismatch: missing={sorted(expected_urls - sitemap)}, extra={sorted(sitemap - expected_urls)}")
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if f"Sitemap: {BASE}/sitemap.xml" not in robots:
        failures.append("robots.txt: sitemap declaration missing")

    # Prevent accidental reintroduction of the public contact form's spam bypass.
    homepage = (ROOT / "index.html").read_text(encoding="utf-8")
    if 'name="_captcha" value="false"' in homepage:
        failures.append("index.html: reCAPTCHA must not be disabled")
    if 'name="_honey"' not in homepage:
        failures.append("index.html: FormSubmit honeypot is missing")
    if 'name="_blacklist"' not in homepage or 'directoryinspector.com' not in homepage:
        failures.append("index.html: contact-form spam blacklist is missing")

    if failures:
        print("SEO VALIDATION FAILED")
        for item in failures:
            print(" -", item)
        return 1
    print(f"SEO validation passed: {len(expected_urls)} indexable pages, {len(EXCLUDED | LEGACY_TOOL_REDIRECTS)} excluded pages.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
