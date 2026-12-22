"""Convierte las fotos originales (.jpeg/.jpg/.png/.webp en la raiz) a public/assets/photos/*.webp.
No recorta, no redimensiona, no aplica filtros y elimina los metadatos.  Uso: python scripts/preparar_fotos.py"""
from pathlib import Path
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "public" / "assets" / "photos"
NOMBRES = ["priemracita", "actividades", "cumpleaños3", "gradoslaura", "juntos", "juntos2", "juntos3",
           "juntos4", "lunamiel", "matri1", "matri2", "matri3", "paseo"]

DESTINO.mkdir(parents=True, exist_ok=True)
for n in NOMBRES:
    origen = next((RAIZ / f"{n}{e}" for e in (".webp", ".jpeg", ".jpg", ".png") if (RAIZ / f"{n}{e}").exists()), None)
    if origen is None:
        print("FALTA:", ascii(n))
        continue
    img = ImageOps.exif_transpose(Image.open(origen)).convert("RGB")
    img.save(DESTINO / f"{n}.webp", "WEBP", quality=88, method=6)
    print("ok", ascii(n), img.size, (DESTINO / f"{n}.webp").stat().st_size // 1024, "KB")
