"""Generate the Spanish site (es/) from the English pages.

Usage (from the repository root):

    python tools/build_es.py extract   # list every translatable string -> i18n/strings-en.json
    python tools/build_es.py build     # write es/*.html using i18n/es.json

Workflow when English text changes: edit the English page, run `build`.
Strings without a translation are reported and kept in English; add them
to i18n/es.json and run `build` again.
"""
import hashlib
import json
import re
import sys
from html import escape
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = sorted(p.name for p in ROOT.glob("*.html") if p.name != "404.html")  # 404 is bilingual
TRANSLATIONS = ROOT / "i18n" / "es.json"
STRINGS_OUT = ROOT / "i18n" / "strings-en.json"

TRANSLATABLE_ATTRS = {"alt", "aria-label", "placeholder", "title"}
META_NAMES = {"description", "og:title", "og:description"}
RAW_TAGS = {"script", "style"}
NO_TRANSLATE_TAGS = {"pre", "code"}

# Files whose links get a content-based version tag (?v=...) so browsers and the
# Hostinger CDN always fetch the new copy after a change.
VERSIONED_ASSETS = ["css/style.css", "js/functions.js"]

SWITCH_RE = re.compile(r'\s*<a class="lang-switch"[^>]*>.*?</a>', re.S)


def asset_versions():
    return {
        asset: hashlib.sha256((ROOT / asset).read_bytes()).hexdigest()[:10]
        for asset in VERSIONED_ASSETS
    }


def stamp_assets(html, versions):
    """Point css/js links at ?v=<content hash>, replacing any previous tag."""
    for asset, version in versions.items():
        pattern = r'((?:href|src)="/?)' + re.escape(asset) + r'(?:\?v=[0-9a-f]+)?"'
        html = re.sub(pattern, lambda m, a=asset, v=version: f'{m.group(1)}{a}?v={v}"', html)
    return html


def normalize(text):
    return " ".join(text.split())


def has_letters(text):
    return any(ch.isalpha() for ch in text)


def lang_switch(to_spanish, page):
    if to_spanish:
        return (f'\n                <a class="lang-switch" href="es/{page}" hreflang="es" lang="es" '
                f'aria-label="Ver esta página en español">ES</a>')
    return (f'\n                <a class="lang-switch" href="../{page}" hreflang="en" lang="en" '
            f'aria-label="View this page in English">EN</a>')


def add_switch(html, switch):
    """Put the language switch right before the header's call-to-action button."""
    html = SWITCH_RE.sub("", html)
    marker = '\n                <a href="contact.html" class="btn btn-small">'
    assert html.count(marker) == 1, "header button not found"
    return html.replace(marker, switch + marker)


class Walker(HTMLParser):
    """Re-emits the document, optionally translating text and attributes."""

    def __init__(self, translate=None, collect=None, page=""):
        super().__init__(convert_charrefs=True)
        self.translate = translate
        self.collect = collect
        self.page = page
        self.stack = []
        self.out = []

    # -- helpers
    def _skip(self):
        return any(t in RAW_TAGS or t in NO_TRANSLATE_TAGS for t in self.stack)

    def _tr(self, text, context):
        key = normalize(text)
        if not key or not has_letters(key):
            return text
        if self.collect is not None:
            self.collect.setdefault(key, f"{self.page} <{context}>")
            return text
        if self.translate is None:
            return text
        value = self.translate(key)
        lead = text[: len(text) - len(text.lstrip())]
        trail = text[len(text.rstrip()):]
        return lead + value + trail

    def _attrs(self, tag, attrs, raw):
        attrs = dict(attrs)
        names = [a for a in TRANSLATABLE_ATTRS if attrs.get(a)]
        if tag == "meta" and (attrs.get("name") in META_NAMES or attrs.get("property") in META_NAMES):
            names.append("content")
        if tag in ("input", "option") and attrs.get("value") and attrs.get("type") not in ("hidden",):
            if not (tag == "input" and attrs.get("name") == "channel"):
                names.append("value")
        for name in names:
            new = self._tr(attrs[name], f"{tag} @{name}")
            if new != attrs[name]:
                raw = re.sub(rf'(\s{re.escape(name)}=")[^"]*(")',
                             lambda m: m.group(1) + escape(new, quote=True) + m.group(2), raw, count=1)
        return raw

    # -- parser callbacks
    def handle_decl(self, decl):
        self.out.append(f"<!{decl}>")

    def handle_starttag(self, tag, attrs):
        self.out.append(self._attrs(tag, attrs, self.get_starttag_text()))
        if tag not in ("meta", "link", "img", "input", "br", "hr", "source"):
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.out.append(self._attrs(tag, attrs, self.get_starttag_text()))

    def handle_endtag(self, tag):
        self.out.append(f"</{tag}>")
        if tag in self.stack:
            while self.stack and self.stack.pop() != tag:
                pass

    def handle_data(self, data):
        if any(t in RAW_TAGS for t in self.stack):
            self.out.append(data)
            return
        if not self._skip():
            data = self._tr(data, self.stack[-1] if self.stack else "")
        self.out.append(escape(data, quote=False))

    def handle_comment(self, data):
        self.out.append(f"<!--{data}-->")


def extract():
    found = {}
    for page in PAGES:
        html = SWITCH_RE.sub("", (ROOT / page).read_text(encoding="utf-8"))
        Walker(collect=found, page=page).feed(html)
    items = [{"en": k, "context": v} for k, v in found.items()]
    STRINGS_OUT.parent.mkdir(exist_ok=True)
    STRINGS_OUT.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(items)} strings -> {STRINGS_OUT.relative_to(ROOT)}")


def build():
    table = json.loads(TRANSLATIONS.read_text(encoding="utf-8"))
    missing = set()

    def translate(key):
        if key in table:
            return table[key]
        missing.add(key)
        return key

    versions = asset_versions()
    out_dir = ROOT / "es"
    out_dir.mkdir(exist_ok=True)

    # The bilingual 404 page isn't translated, but its asset links need the version tag too
    not_found = ROOT / "404.html"
    if not_found.exists():
        original = not_found.read_text(encoding="utf-8")
        stamped = stamp_assets(original, versions)
        if stamped != original:
            not_found.write_text(stamped, encoding="utf-8", newline="\n")

    for page in PAGES:
        original = (ROOT / page).read_text(encoding="utf-8")
        source = stamp_assets(original, versions)
        # English page: version its css/js links and make sure it links to its Spanish version
        english = add_switch(source, lang_switch(True, page))
        if english != original:
            (ROOT / page).write_text(english, encoding="utf-8", newline="\n")

        walker = Walker(translate=translate, page=page)
        walker.feed(SWITCH_RE.sub("", source))
        html = "".join(walker.out)
        html = html.replace('<html lang="en">', '<html lang="es">', 1)
        html = re.sub(r'((?:href|src|content)=")((?:css|js|img)/)', r"\1../\2", html)
        html = add_switch(html, lang_switch(False, page))
        (out_dir / page).write_text(html, encoding="utf-8", newline="\n")
    print(f"Built {len(PAGES)} Spanish pages in es/")
    print("Asset versions: " + ", ".join(f"{a}?v={v}" for a, v in versions.items()))
    if missing:
        print(f"{len(missing)} strings have no translation yet (kept in English):")
        for key in sorted(missing):
            print("  -", key)


if __name__ == "__main__":
    {"extract": extract, "build": build}[sys.argv[1] if len(sys.argv) > 1 else "build"]()
