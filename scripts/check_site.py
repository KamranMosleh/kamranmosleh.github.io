"""Dependency-free checks for static links and portfolio disclosure boundaries."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
# Explicitly approved public links; do not allow external media, embeds, or repository links.
GITHUB_PROFILE = 'https://github.com/KamranMosleh'
APPROVED_EXTERNAL_LINKS = {
    'https://www.linkedin.com/posts/kamran-mosleh_openbim-digitaltwin-graphdatabase-ugcPost-7508896093649244161-vvDx/',
    'https://www.linkedin.com/in/kamran-mosleh/',
    GITHUB_PROFILE,
    'https://library.sharif.ir/parvan/resource/401778/%D8%B9%D9%85%D9%84%DA%A9%D8%B1%D8%AF-%D9%84%D8%B1%D8%B2%D9%87-%D8%A7%DB%8C-%D9%82%D8%A7%D8%A8-%D9%87%D8%A7%DB%8C-%D9%85%D8%B1%DA%A9%D8%A8-%D9%85%D8%AA%D8%B4%DA%A9%D9%84-%D8%A7%D8%B2-%D8%B3%D8%AA%D9%88%D9%86-%D9%87%D8%A7%DB%8C-%D8%A8%D8%AA%D9%86-%D9%85%D8%B3%D9%84%D8%AD-%D9%88-%D8%AA%DB%8C%D8%B1-%D9%81%D9%88%D9%84%D8%A7%D8%AF%DB%8C/',
}
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.links, self.errors, self.stack = [], [], [], []
        self.h1 = 0
        self.lang = False
        self.title = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'html':
            self.lang = bool(attrs.get('lang'))
        if tag == 'title':
            self.title = True
        if tag == 'h1':
            self.h1 += 1
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        for attr in ('href', 'src'):
            if attr in attrs:
                self.links.append((tag, attr, attrs[attr]))
        if tag == 'img' and 'alt' not in attrs:
            self.errors.append('Image missing alt attribute')
        if tag == 'script':
            src = attrs.get('src', '')
            if not (
                (src == 'js/project-map.js?v=2' and 'defer' in attrs)
                or (re.fullmatch(r'(?:\.\./)*js/theme\.js\?v=1', src)
                    and 'defer' not in attrs and 'async' not in attrs)
            ):
                self.errors.append('Unexpected script: review before allowing')
        if tag == 'form' and attrs.get('action'):
            self.errors.append('Unexpected external form: review before allowing')
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append('Mismatched closing tag: ' + tag)
        else:
            self.stack.pop()


def main():
    pages = {}
    failures = []
    for path in ROOT.rglob('*.html'):
        if '.git' in path.parts:
            continue
        page = Page()
        page.feed(path.read_text(encoding='utf-8'))
        pages[path.resolve()] = page
        errors = page.errors[:]
        if page.stack:
            errors.append('Unclosed tags: ' + ', '.join(page.stack))
        if not page.lang or not page.title or page.h1 != 1:
            errors.append('Expected language, title and one h1')
        duplicates = [value for value, count in Counter(page.ids).items() if count > 1]
        if duplicates:
            errors.append('Duplicate IDs: ' + ', '.join(duplicates))
        failures.extend(str(path.relative_to(ROOT)) + ': ' + err for err in errors)
    links = 0
    for path, page in pages.items():
        for tag, attr, link in page.links:
            links += 1
            url = urlsplit(link)
            if url.scheme == 'mailto':
                if url.path != 'kamranmkh@gmail.com':
                    failures.append('Unapproved contact address')
                continue
            if url.scheme or url.netloc:
                if tag == 'a' and attr == 'href' and link in APPROVED_EXTERNAL_LINKS:
                    continue
                failures.append('External URL requires explicit disclosure review: ' + link)
                continue
            if not link or link == '#':
                failures.append('Empty destination in ' + str(path.relative_to(ROOT)))
                continue
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if ROOT not in target.parents and target != ROOT:
                failures.append('Link escapes site root: ' + link)
                continue
            if target.is_dir():
                target /= 'index.html'
            if not target.is_file():
                failures.append('Missing destination: ' + link)
            elif url.fragment and (target not in pages or unquote(url.fragment) not in pages[target].ids):
                failures.append('Missing fragment: ' + link)
    home = (ROOT / 'index.html').read_text(encoding='utf-8')
    if 'Research completed; manuscript in preparation' not in home:
        failures.append('Slab research status missing or altered; confirm milestone before changing')
    if not (home.index('id="work"') < home.index('id="research"') < home.index('id="engineering-insights"') < home.index('id="lab"')):
        failures.append('Engineering/research must precede Engineering Insights and Product Lab')
    for pattern in (r'github\.com', r'raw\.githubusercontent\.com', r'gh[pousr]_[A-Za-z0-9]{20,}', r'-----BEGIN .*PRIVATE KEY', r'Life Reset', r'Vision 2031'):
        for path in pages:
            # The profile page itself is approved; repository URLs (github.com/KamranMosleh/<repo>) still fail.
            text = path.read_text(encoding='utf-8').replace('href="' + GITHUB_PROFILE + '"', '')
            if re.search(pattern, text, re.I):
                failures.append('Disclosure review required in ' + str(path.relative_to(ROOT)))
    if failures:
        print('\n'.join('FAIL: ' + failure for failure in failures))
        return 1
    print(f'PASS: {len(pages)} HTML pages; {links} links/assets; balanced markup; IDs; contact; section order; Slab status; disclosure-boundary patterns.')
    print('Automated checks do not establish owner/coauthor consent or validate scientific claims.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
