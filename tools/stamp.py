"""Stamps the css and js links in index.html with a version, so browsers never mix old and new files.

Run it before publishing any change: python3 tools/stamp.py
"""
import hashlib
import pathlib
import re

root = pathlib.Path(__file__).resolve().parent.parent
files = sorted(p for folder in ('css', 'js', 'locales') for p in (root / folder).rglob('*') if p.is_file())
version = hashlib.sha256(b''.join(p.read_bytes() for p in files)).hexdigest()[:8]
page = root / 'index.html'
html = page.read_text(encoding='utf-8')
html = re.sub(r'((?:href|src)="(?:css|js|locales)/[^"?]+)(?:\?v=\w+)?"', rf'\1?v={version}"', html)
page.write_text(html, encoding='utf-8')
print('version', version)
