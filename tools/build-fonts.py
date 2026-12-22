"""Rebuilds fonts/unifont-zh.woff2 with exactly the characters used in locales/zh.js.

Run it after changing the Chinese text:
    pip install fonttools brotli
    python3 tools/build-fonts.py path/to/unifont.otf
unifont.otf comes from https://unifoundry.com/unifont/ or Ubuntu's fonts-unifont package.
"""
import pathlib
import sys

from fontTools import subset

root = pathlib.Path(__file__).resolve().parent.parent
chars = set((root / 'locales/zh.js').read_text(encoding='utf-8')) | {chr(c) for c in range(32, 127)}
chars.discard('\n')
options = subset.Options()
options.flavor = 'woff2'
options.layout_features = []
font = subset.load_font(sys.argv[1], options)
job = subset.Subsetter(options)
job.populate(unicodes=[ord(c) for c in chars])
job.subset(font)
out = root / 'fonts/unifont-zh.woff2'
subset.save_font(font, str(out), options)
print(f'{out.name}: {len(chars)} characters, {out.stat().st_size // 1024} KB')
