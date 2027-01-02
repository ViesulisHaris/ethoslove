"""
The site's display face, trimmed to what the site draws: src/fonts/newsreader/*.woff2.

Google serves Newsreader with every weight from 200 to 800 and every optical size from 6 to 72, about
280 KB for the two faces every page needs. The site sets it in 400 to 600 at optical sizes 32 and 72,
so the rest of both axes is left out (weights 400-600, optical sizes 18-72): the same letters, half the bytes.
The @font-face rules, one per face and alphabet, are in src/app/newsreader.css.

    pip install fonttools brotli
    python scripts/newsreader-web.py <folder with Google's woff2 files, named as in FILES>

The files are the ones listed by
https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,200..800;1,6..72,200..800
"""

import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

FILES = [f"{style}-{subset}.woff2" for style in ("normal", "italic") for subset in ("latin", "latin-ext", "vietnamese")]
OUT = Path(__file__).resolve().parent.parent / "src" / "fonts" / "newsreader"

for name in FILES:
    font = instancer.instantiateVariableFont(TTFont(Path(sys.argv[1]) / name), {"wght": (400, 600), "opsz": (18, 72)})
    font.flavor = "woff2"
    font.save(OUT / name)
    print(name, (OUT / name).stat().st_size)
