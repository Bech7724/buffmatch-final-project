"""Recolor the cached club illustrations to the CU-inspired app palette.

Keeps each generated image exactly as composed and only remaps colors:
mustard/gold areas -> CU Gold (#CFB87C); every other color -> a brightness-preserving
warm grey (greens become charcoal/black, terracotta grey, cream off-white).
No model call is made. Usage: python3 maintenance/apply-cu-palette.py public/art public/art
(then update each <id>-v4.json sha256; see validation/artwork-validation.test.ts).
"""
# Requires: pip install pillow numpy matplotlib
import sys, glob, os
import numpy as np
from PIL import Image
from matplotlib.colors import rgb_to_hsv, hsv_to_rgb

GOLD_H, GOLD_S = 43.6 / 360, 0.42          # CU Gold #CFB87C hue/saturation
WARM = np.array([1.0, 0.995, 0.985])        # very slight warmth so greys aren't cold


def recolor(rgb: np.ndarray) -> np.ndarray:
    a = rgb.astype(np.float32) / 255
    hsv = rgb_to_hsv(a)
    h, s, v = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
    # Smooth "gold-ness" weight so edges stay clean.
    w = (np.clip((h - 30) / 8, 0, 1) * np.clip((70 - h) / 8, 0, 1)
         * np.clip((s - 0.22) / 0.15, 0, 1) * np.clip((v - 0.25) / 0.15, 0, 1))
    gold = hsv_to_rgb(np.stack([np.full_like(h, GOLD_H), np.full_like(s, GOLD_S), np.clip(v * 1.02, 0, 1)], -1))
    y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    y = np.where(y < 0.55, y * 0.72, y)                    # dark tones -> charcoal/black
    y = np.where(y > 0.88, 0.95 + (y - 0.88) * 0.4, y)     # cream background -> off-white
    grey = np.clip(y[..., None] * WARM, 0, 1)
    out = gold * w[..., None] + grey * (1 - w[..., None])
    return (np.clip(out, 0, 1) * 255).round().astype(np.uint8)


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    os.makedirs(dst, exist_ok=True)
    for f in sorted(glob.glob(f"{src}/*.webp")):
        im = Image.open(f).convert("RGB")
        Image.fromarray(recolor(np.array(im))).save(f"{dst}/{os.path.basename(f)}", "WEBP", quality=88, method=6)
