"""Generate blog-only production CMS configuration without changing local source."""
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent

def main():
    source = ROOT / 'static/admin/config.yml'
    target = ROOT / 'public/admin/config.yml'
    if not (target.parent / 'index.html').is_file():
        raise RuntimeError('Build Hugo before configuring online CMS')
    config = yaml.safe_load(source.read_text(encoding='utf-8'))
    blogs = [c for c in config['collections'] if c['name'] == 'blog']
    if len(blogs) != 1 or blogs[0].get('folder') != 'content/blog':
        raise RuntimeError('Expected exactly one blog collection')
    config['collections'] = blogs
    config.pop('local_backend', None)
    config['backend'] = dict(name='github', repo='deckyal/deckyal.github.io', branch='main', base_url='https://personal-cms-auth.decky-aspandi-latif.workers.dev', auth_endpoint='auth')
    target.write_text(yaml.safe_dump(config, sort_keys=False, allow_unicode=True), encoding='utf-8')
    print('Generated production blog CMS:', target)

if __name__ == '__main__':
    main()
