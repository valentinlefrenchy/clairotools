from pathlib import Path
from PIL import Image, ImageOps
import json

ROOT = Path("zedh/assets/oeuvres")
OUT = Path("zedh/assets/impression")
DPI = 300
SIZES = {
    "A6": (105, 148),
    "A4": (210, 297),
    "A3": (297, 420),
}
# Blanc cassé très léger pour les rares marges nécessaires.
PAPER = (250, 249, 246)

def mm_px(mm):
    return round(mm / 25.4 * DPI)

def open_art(path):
    im = Image.open(path)
    if getattr(im, "is_animated", False):
        im.seek(0)
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA") or "transparency" in im.info:
        rgba = im.convert("RGBA")
        bg = Image.new("RGBA", rgba.size, PAPER + (255,))
        im = Image.alpha_composite(bg, rgba).convert("RGB")
    else:
        im = im.convert("RGB")
    return im

def main():
    report = []
    sources = sorted(p for p in ROOT.iterdir()
                     if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"})
    for src in sources:
        original = open_art(src)
        for label, (wmm, hmm) in SIZES.items():
            w, h = mm_px(wmm), mm_px(hmm)
            # Fit intégral : aucune partie de l'œuvre n'est coupée.
            fitted = ImageOps.contain(original, (w, h), method=Image.Resampling.LANCZOS)
            sheet = Image.new("RGB", (w, h), PAPER)
            x, y = (w - fitted.width) // 2, (h - fitted.height) // 2
            sheet.paste(fitted, (x, y))
            dest = OUT / label / f"{src.stem}_{label}_300dpi.jpg"
            dest.parent.mkdir(parents=True, exist_ok=True)
            sheet.save(dest, "JPEG", quality=96, subsampling=0, dpi=(DPI, DPI), optimize=True)
            report.append({
                "source": src.name, "format": label, "file": str(dest),
                "pixels": f"{w}x{h}", "dpi": DPI,
                "original_pixels": f"{original.width}x{original.height}",
                "margins_added": fitted.size != (w, h)
            })
    (OUT / "rapport-normalisation.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(sources)} œuvres traitées ; {len(report)} fichiers d'impression créés.")

if __name__ == "__main__":
    main()
