"""Rebuilds the self-hosted Mona Sans files in src/assets/fonts/.

Only needed to change weights, widths or character sets: the results are committed.

    npm pack @fontsource-variable/mona-sans && tar xzf fontsource-*.tgz
    uv run --with fonttools --with brotli python scripts/fonts/build-fonts.py package

Writes mona.woff2 for the browser, and two static .ttf files in build/ that are
only read while building (headline outlines, share images, favicon).
"""
import shutil
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.varLib import instancer

package = Path(sys.argv[1])
source = package / "files/mona-sans-latin-standard-normal.woff2"
out = Path(__file__).resolve().parents[2] / "src/assets/fonts"

CHARACTERS = (
    "0020-007E,00A0-00BF,00C9,00D7,00E0-00E1,00E8-00E9,00ED,00F1,00F3,00F6,00FA,00FC,"
    "2010-2027,2030,2032-2033,2039-203A,20B9,2122,2190-2193,2212"
)


def cut(font):
    options = subset.Options()
    options.hinting = False
    options.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "tnum", "lnum", "case"]
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=subset.parse_unicodes(CHARACTERS))
    cutter.subset(font)
    return font


print({a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in TTFont(source)["fvar"].axes})
font = instancer.instantiateVariableFont(cut(TTFont(source)), {"wght": (400, 400, 700), "wdth": (100, 100, 116)})
font.flavor = "woff2"
font.save(out / "mona.woff2")

for name, axes in {"mona-display": {"wght": 560, "wdth": 116}, "mona-label": {"wght": 500, "wdth": 100}}.items():
    static = instancer.instantiateVariableFont(cut(TTFont(source)), axes)
    static.flavor = None
    scale_upem(static, 2000)  # src/lib/headline.ts works in 2000 units
    static.save(out / f"build/{name}.ttf")

shutil.copy(package / "LICENSE", out / "OFL-MonaSans.txt")
