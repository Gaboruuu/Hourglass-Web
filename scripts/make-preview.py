"""Makes public/preview.png, the picture shown when someone shares a link to the site.

Run from anywhere: python scripts/make-preview.py
Needs Pillow, and npm install for the fonts. Same colours as the dark theme in src/styles/tokens.css.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "node_modules/@fontsource-variable"
SIZE = (1200, 630)
BACKGROUND, BORDER, TEXT, MUTED, URGENT = "#050505", "#2e2e36", "#f3f4f6", "#a3a8b4", "#fb7185"
# Colour, left and right edge of each game's bar
BARS = [
    ("#2dd4bf", 0, 560),
    ("#a78bfa", 150, 860),
    ("#fb923c", 0, 740),
    ("#38bdf8", 330, 1200),
    ("#f472b6", 620, 1010),
]


def font(family: str, size: int, weight: int) -> ImageFont.FreeTypeFont:
    loaded = ImageFont.truetype(str(FONTS / family / f"files/{family}-latin-wght-normal.woff2"), size)
    loaded.set_variation_by_axes([weight])
    return loaded


def mix(color: str, part: float) -> tuple[int, ...]:
    """The colour on top of the background, as in the timeline."""
    values = [int(color[i : i + 2], 16) for i in (1, 3, 5)]
    return tuple(round(value * part + 5 * (1 - part)) for value in values)


image = Image.new("RGB", SIZE, BACKGROUND)
draw = ImageDraw.Draw(image)

icon = Image.open(ROOT / "public/icon.png").convert("RGB").resize((112, 112), Image.Resampling.LANCZOS)
mask = Image.new("L", (448, 448))
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 447, 447), 100, fill=255)
image.paste(icon, (80, 72), mask.resize((112, 112), Image.Resampling.LANCZOS))

draw.text((222, 128), "Hourglass", font=font("space-grotesk", 84, 600), fill=TEXT, anchor="lm")
draw.text((80, 236), "See which gacha game events end first", font=font("inter", 42, 500), fill=TEXT, anchor="lm")
games = "Genshin Impact, Star Rail, Zenless Zone Zero, Wuthering Waves, Honkai Impact 3rd"
draw.text((80, 290), games, font=font("inter", 25, 400), fill=MUTED, anchor="lm")

for x in range(60, SIZE[0], 190):
    draw.line((x, 342, x, SIZE[1]), fill=BORDER)
for row, (color, left, right) in enumerate(BARS):
    top = 358 + row * 52
    draw.rounded_rectangle((left - 12 if left == 0 else left, top, right + (12 if right == 1200 else 0), top + 40), 10,
                           fill=mix(color, 0.35), outline=mix(color, 0.75), width=2)
draw.line((440, 342, 440, SIZE[1]), fill=URGENT, width=4)

target = ROOT / "public/preview.png"
image.quantize(128).save(target, optimize=True)
print(target.name, SIZE, target.stat().st_size, "bytes")
