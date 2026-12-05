"""Regenerates the app icons in public/. Needs Pillow: pip install pillow"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public"
TOP, BOTTOM = (59, 123, 255), (20, 80, 224)

def icon(size, rounded, scale):
    s = size * 4
    grad = Image.new("RGB", (1, s))
    for y in range(s):
        t = y / (s - 1)
        grad.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(TOP, BOTTOM)))
    img = grad.resize((s, s)).convert("RGBA")
    d = ImageDraw.Draw(img)
    pts = [(0.5 + (x - 0.5) * scale) * s for x in (0.27, 0.43, 0.74)]
    ys = [(0.5 + (y - 0.5) * scale) * s for y in (0.52, 0.68, 0.35)]
    line = list(zip(pts, ys))
    w = int(0.1 * scale * s)
    d.line(line, fill="white", width=w, joint="curve")
    for x, y in (line[0], line[-1]):
        d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill="white")
    if rounded:
        mask = Image.new("L", (s, s), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, s - 1, s - 1), radius=s * 0.22, fill=255)
        img.putalpha(mask)
    return img.resize((size, size), Image.LANCZOS)

OUT.mkdir(exist_ok=True)
icon(64, True, 1.0).save(OUT / "favicon.png")
icon(192, True, 1.0).save(OUT / "icon-192.png")
icon(512, True, 1.0).save(OUT / "icon-512.png")
icon(512, False, 0.75).save(OUT / "icon-maskable-512.png")
icon(180, False, 0.9).save(OUT / "apple-touch-icon.png")
