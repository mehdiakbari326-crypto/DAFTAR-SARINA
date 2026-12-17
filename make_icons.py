"""Draws the app icon into the Android project's mipmap folders.
Usage: python3 make_icons.py <res dir> [lab]
lab mode: amber/orange icon so it is distinct from the stable indigo app.
"""
import sys, os
from PIL import Image, ImageDraw

res = sys.argv[1]
LAB = len(sys.argv) > 2 and sys.argv[2].lower() in ("lab", "test", "beta", "1", "true")

BG = (230, 126, 34, 255) if LAB else (51, 71, 194, 255)
WHITE = (255, 255, 255, 255)
SS = 4


def check(d, size, pts, width):
    p = [(x * size, y * size) for x, y in pts]
    w = width * size
    d.line(p, fill=WHITE, width=int(w), joint="curve")
    for x, y in (p[0], p[-1]):
        d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=WHITE)


def badge_lab(d, big):
    margin = int(big * 0.06)
    bw, bh = int(big * 0.42), int(big * 0.22)
    x0, y0 = big - bw - margin, margin
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=int(big * 0.04), fill=(255, 255, 255, 255))
    tx = x0 + int(bw * 0.12)
    ty = y0 + int(bh * 0.28)
    d.line([(tx, ty), (tx, ty + int(bh * 0.45)), (tx + int(bw * 0.18), ty + int(bh * 0.45))], fill=BG, width=max(2, int(big * 0.02)))
    ax = tx + int(bw * 0.28)
    d.line([(ax, ty + int(bh * 0.45)), (ax + int(bw * 0.1), ty), (ax + int(bw * 0.2), ty + int(bh * 0.45))], fill=BG, width=max(2, int(big * 0.02)))
    d.line([(ax + int(bw * 0.05), ty + int(bh * 0.28)), (ax + int(bw * 0.15), ty + int(bh * 0.28))], fill=BG, width=max(2, int(big * 0.018)))
    bx = tx + int(bw * 0.58)
    d.line([(bx, ty), (bx, ty + int(bh * 0.45))], fill=BG, width=max(2, int(big * 0.02)))
    d.arc([bx, ty, bx + int(bw * 0.2), ty + int(bh * 0.24)], 270, 90, fill=BG, width=max(2, int(big * 0.018)))
    d.arc([bx, ty + int(bh * 0.2), bx + int(bw * 0.22), ty + int(bh * 0.45)], 270, 90, fill=BG, width=max(2, int(big * 0.018)))


def make(size, kind):
    big = size * SS
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if kind == "foreground":
        check(d, big, [(0.33, 0.52), (0.45, 0.64), (0.68, 0.37)], 0.075)
        if LAB:
            badge_lab(d, big)
    else:
        if kind == "round":
            d.ellipse([0, 0, big - 1, big - 1], fill=BG)
        else:
            d.rounded_rectangle([0, 0, big - 1, big - 1], radius=int(big * 0.22), fill=BG)
        check(d, big, [(0.27, 0.52), (0.42, 0.67), (0.72, 0.33)], 0.09)
        if LAB:
            badge_lab(d, big)
    return img.resize((size, size), Image.LANCZOS)


legacy = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
fore = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}
for dens in legacy:
    folder = os.path.join(res, "mipmap-" + dens)
    os.makedirs(folder, exist_ok=True)
    make(legacy[dens], "square").save(os.path.join(folder, "ic_launcher.png"))
    make(legacy[dens], "round").save(os.path.join(folder, "ic_launcher_round.png"))
    make(fore[dens], "foreground").save(os.path.join(folder, "ic_launcher_foreground.png"))

bg_color = "#E67E22" if LAB else "#3347C2"
bg = os.path.join(res, "values", "ic_launcher_background.xml")
os.makedirs(os.path.dirname(bg), exist_ok=True)
with open(bg, "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">' + bg_color + '</color>\n</resources>\n')
print("icons done lab=" + str(LAB))
