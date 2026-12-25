"""Makes the small web pictures in public/art/ from the mobile app's artwork.

Run from anywhere: python scripts/prepare-art.py
Needs Pillow and the sibling Hourglass project. Only reads the originals.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT.parent / "Hourglass/Hourglass/assets"
ART = ROOT / "public/art"
MAX_BYTES = 150_000

# Backup pictures for limited events. Chosen because they have no old event text or other site's logo.
# Star Rail and Honkai Impact use a recurring event's picture instead, see src/data/art.ts
BACKUPS = {"gi": "gi_main_2", "wuwa": "wuwa_side_1", "zzz": "zzz_side_1"}
GAMES = ("gi", "hsr", "zzz", "wuwa", "hi3")


def save(source: Path, target: Path, width: int, border: int = 0) -> None:
    image = Image.open(source).convert("RGB")
    if border:
        image = image.crop((border, border, image.width - border, image.height - border))
    image.thumbnail((width, width), Image.Resampling.LANCZOS)
    target.parent.mkdir(parents=True, exist_ok=True)
    for quality in range(80, 40, -5):
        image.save(target, "WEBP", quality=quality, method=6)
        if target.stat().st_size <= MAX_BYTES:
            break
    else:
        raise SystemExit(f"{target.name} is still over {MAX_BYTES // 1000} KB")
    print(f"{target.relative_to(ROOT).as_posix():48} {image.width}x{image.height} {target.stat().st_size // 1000:4} KB, quality {quality}")


for game in GAMES:
    save(ASSETS / f"icons/{game}_icon.jpg", ART / f"games/{game}.webp", 128)
for game, name in BACKUPS.items():
    # The Zenless picture has a thin black frame
    save(ASSETS / f"events/{name}.png", ART / f"backups/{game}.webp", 1280, border=6 if game == "zzz" else 0)
for source in sorted((ASSETS / "permanent").glob("*.png")):
    save(source, ART / f"recurring/{source.stem.replace('_', '-')}.webp", 1280)
