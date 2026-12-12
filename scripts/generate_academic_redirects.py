"""Generate legacy HTML redirects after the personal Hugo build."""
import argparse, html, json, re, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

BASE = 'https://deckyal.github.io/academic/'
RESERVED = {'about','admin','blog','projects','search','academic','personal_website','css','js','images','uploads','tags','categories','assets','resources'}

def generate(root, paths):
    count = 0
    for path in sorted(set(paths)):
        parts = path.strip('/').split('/')
        if not parts or parts[0].lower() in RESERVED or not all(re.fullmatch(r'[A-Za-z0-9_-]+', p) for p in parts):
            continue
        dest = root.joinpath(*parts, 'index.html')
        if dest.exists() or any(p.is_file() for p in dest.parents):
            continue
        target = BASE + '/'.join(parts) + '/'
        url = html.escape(target, quote=True)
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open('x', encoding='utf-8') as f:
            f.write(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page moved</title><link rel="canonical" href="{url}"><meta http-equiv="refresh" content="0; url={url}"></head><body><p>This academic page has moved. <a href="{url}">Continue to the academic website</a>.</p></body></html>\n')
        count += 1
    return count

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--public', type=Path, default=Path('public'))
    parser.add_argument('--sitemap', type=Path, help='Use a downloaded sitemap for offline testing')
    args = parser.parse_args()
    if not (args.public / 'index.html').is_file():
        parser.error('Build the personal website first')
    paths = json.loads(Path(__file__).with_name('academic_legacy_paths.json').read_text())
    # Fail safely rather than publish redirects to unverified destinations.
    raw = args.sitemap.read_bytes() if args.sitemap else urllib.request.urlopen(BASE+'sitemap.xml', timeout=30).read(2_000_000)
    urls = set()
    for node in ET.fromstring(raw).findall('.//{*}loc'):
        u = urlsplit(node.text or '')
        if u.scheme == 'https' and u.netloc == 'deckyal.github.io' and u.path.startswith('/academic/') and not u.query and not u.fragment:
            urls.add('/'+u.path[len('/academic/'):].strip('/')+'/')
    if not urls: raise RuntimeError('No academic sitemap URLs found')
    # Sitemap supplies canonical destinations; snapshot supplies historical paths.
    # Aliases absent from the sitemap are not guessed.
    print(f'Generated {generate(args.public, set(paths) & urls)} academic redirects')
    print(f'{len(set(paths)-urls)} historical paths absent from sitemap; not redirected automatically')

if __name__ == '__main__': main()
