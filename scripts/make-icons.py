"""Regenerates the PNG icons in public/ from the Taap mark. Needs Pillow: pip install pillow
The same shape is in public/logo.svg; change both together."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public"
START, END = (212, 73, 31), (180, 35, 95)
# The mark, on a 512 x 512 canvas: a "T" whose stem turns into a tick.
STROKES = [[(128, 150), (384, 150)], [(232, 150), (232, 316), (284, 368), (388, 258)]]
WIDTH = 56

def icon(size, rounded, scale):
    s = size * 4
    # Diagonal gradient, built small and stretched.
    grad = Image.new("RGB", (256, 256))
    grad.putdata([
        tuple(round(a + (b - a) * (x + y) / 510) for a, b in zip(START, END))
        for y in range(256) for x in range(256)
    ])
    img = grad.resize((s, s), Image.BILINEAR).convert("RGBA")
    d = ImageDraw.Draw(img)
    at = lambda v: (256 + (v - 256) * scale) * s / 512
    r = WIDTH * scale * s / 512 / 2
    for stroke in STROKES:
        pts = [(at(x), at(y)) for x, y in stroke]
        d.line(pts, fill="white", width=round(r * 2))
        for x, y in pts:  # round ends and joints
            d.ellipse((x - r, y - r, x + r, y + r), fill="white")
    if rounded:
        mask = Image.new("L", (s, s), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, s - 1, s - 1), radius=s * 112 / 512, fill=255)
        img.putalpha(mask)
    return img.resize((size, size), Image.LANCZOS)

OUT.mkdir(exist_ok=True)
icon(64, True, 1.0).save(OUT / "favicon.png")
icon(192, True, 1.0).save(OUT / "icon-192.png")
icon(512, True, 1.0).save(OUT / "icon-512.png")
icon(512, False, 0.82).save(OUT / "icon-maskable-512.png")  # Android may crop to a circle
icon(180, False, 0.95).save(OUT / "apple-touch-icon.png")  # iOS rounds the corners itself
