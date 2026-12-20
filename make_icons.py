#!/usr/bin/env python3
"""Génère le dossier icons/ à partir de icon-1024.png."""
from pathlib import Path
from PIL import Image

SRC = Path("icon-1024.png")
OUT = Path("icons")
SIZES = [72, 96, 128, 144, 152, 180, 192, 384, 512, 1024]

def main():
    if not SRC.exists():
        raise SystemExit(f"❌ Fichier source introuvable : {SRC}")
    OUT.mkdir(exist_ok=True)
    img = Image.open(SRC).convert("RGBA")
    if img.size != (1024, 1024):
        print(f"⚠️  Source {img.size}, redimensionnement à 1024×1024")
        img = img.resize((1024, 1024), Image.LANCZOS)
    for s in SIZES:
        out = OUT / f"icon-{s}.png"
        img.resize((s, s), Image.LANCZOS).save(out, "PNG", optimize=True)
        print(f"✔ {out}")
    # Version maskable (512) : logo réduit à 80 % sur fond uni
    mask = Image.new("RGBA", (512, 512), (11, 29, 58, 255))  # #0b1d3a
    logo = img.resize((410, 410), Image.LANCZOS)
    mask.paste(logo, ((512 - 410) // 2, (512 - 410) // 2), logo)
    mask.save(OUT / "icon-maskable-512.png", "PNG", optimize=True)
    print("✔ icons/icon-maskable-512.png")
    print("\n🎉 Dossier icons/ prêt.")

if __name__ == "__main__":
    main()