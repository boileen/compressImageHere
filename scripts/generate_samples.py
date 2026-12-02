"""Generate deterministic local sample PNGs without third-party imaging libs."""

from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "public" / "samples"


def chunk(tag: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def png(width: int, height: int, pixel) -> bytes:
    raw = bytearray()
    for y in range(height):
        raw.append(0)  # filter: none
        row = bytearray(width * 3)
        for x in range(width):
            r, g, b = pixel(x, y, width, height)
            i = x * 3
            row[i] = max(0, min(255, int(r)))
            row[i + 1] = max(0, min(255, int(g)))
            row[i + 2] = max(0, min(255, int(b)))
        raw.extend(row)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 6))
        + chunk(b"IEND", b"")
    )


def landscape(x, y, w, h):
    horizon = int(h * 0.58)
    if y < horizon:
        t = y / horizon
        base = (28 + 96 * t, 52 + 126 * t, 84 + 150 * t)
    else:
        t = (y - horizon) / (h - horizon)
        base = (30 + 74 * t, 92 + 74 * t, 74 + 45 * t)

    sun_x, sun_y = int(w * 0.76), int(h * 0.24)
    d = math.hypot(x - sun_x, (y - sun_y) * (w / h))
    if d < h * 0.08:
        glow = 1 - d / (h * 0.08)
        base = tuple(c + glow * (255 - c) * 0.7 for c in base)

    ridge = horizon + int(h * 0.05 * math.sin(x / w * math.pi * 3))
    if y > ridge:
        shade = min(1, (y - ridge) / (h - ridge))
        base = tuple(c * (0.55 + 0.25 * shade) for c in base)

    grain = ((x * 13 + y * 7) % 23) - 11
    return tuple(c + grain * 0.35 for c in base)


def architecture(x, y, w, h):
    sky = y < h * 0.22
    if sky:
        base = (206, 226, 232)
    else:
        col = int(x / (w / 7))
        offset = (col % 3) * 16
        base = (176 - offset, 182 - offset, 188 - offset)

    # vertical window grid
    wx = x % max(1, w // 9)
    wy = (y - int(h * 0.22)) % max(1, h // 13)
    if not sky and 12 < wx < max(1, w // 9) - 12 and 18 < wy < max(1, h // 13) - 18:
        base = (54, 74, 88)

    # central frame
    if abs(x - w / 2) < w * 0.055 and h * 0.18 < y < h * 0.92:
        base = (236, 238, 238)
    if abs(y - h * 0.46) < h * 0.012 and w * 0.2 < x < w * 0.8:
        base = (236, 238, 238)

    grain = ((x * 5 + y * 11) % 17) - 8
    return tuple(c + grain * 0.4 for c in base)


def passport(x, y, w, h):
    # soft studio backdrop with shoulders and head silhouette
    t = y / h
    base = (236 + 8 * t, 240 + 6 * t, 242 + 5 * t)

    cx, cy = w / 2, h * 0.41
    head_rx, head_ry = w * 0.205, h * 0.185
    if ((x - cx) / head_rx) ** 2 + ((y - cy) / head_ry) ** 2 < 1:
        base = (188, 142, 112)
    if y > h * 0.62:
        shoulder = ((x - cx) / (w * 0.46)) ** 2 + ((y - h * 1.02) / (h * 0.48)) ** 2
        if shoulder < 1:
            base = (58, 82, 112)

    grain = ((x * 3 + y * 17) % 13) - 6
    return tuple(c + grain * 0.25 for c in base)


def passport_two(x, y, w, h):
    # soft neutral studio backdrop with distinct portrait silhouette
    t = y / h
    base = (242 + 5 * t, 243 + 4 * t, 245 + 4 * t)

    cx, cy = w / 2, h * 0.40
    head_rx, head_ry = w * 0.195, h * 0.18
    if ((x - cx) / head_rx) ** 2 + ((y - cy) / head_ry) ** 2 < 1:
        base = (156, 114, 88)
    if y > h * 0.61:
        shoulder = ((x - cx) / (w * 0.45)) ** 2 + ((y - h * 1.02) / (h * 0.48)) ** 2
        if shoulder < 1:
            base = (36, 52, 68)

    grain = ((x * 7 + y * 13) % 11) - 5
    return tuple(c + grain * 0.25 for c in base)


def id_document(x, y, w, h):
    # document-card style sample with a photo block and text lines
    base = (238, 240, 242)
    margin = int(w * 0.06)
    if margin < x < w - margin and h * 0.06 < y < h * 0.94:
        base = (250, 250, 248)

    px0, py0 = int(w * 0.11), int(h * 0.16)
    pw, ph = int(w * 0.30), int(h * 0.28)
    if px0 < x < px0 + pw and py0 < y < py0 + ph:
        tx = (x - px0) / pw
        ty = (y - py0) / ph
        if ((tx - 0.5) / 0.27) ** 2 + ((ty - 0.42) / 0.32) ** 2 < 1:
            base = (176, 136, 108)
        elif ty > 0.72:
            base = (72, 96, 126)

    lx = int(w * 0.51)
    line_w = int(w * 0.36)
    ly0 = int(h * 0.18)
    for i in range(7):
        ly = ly0 + i * int(h * 0.075)
        if lx < x < lx + line_w * (0.58 + 0.42 * ((i * 7) % 5) / 4) and ly < y < ly + int(h * 0.018):
            base = (124, 130, 138)

    grain = ((x * 19 + y * 3) % 19) - 9
    return tuple(c + grain * 0.2 for c in base)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    specs = [
        ("landscape.png", 3840, 2160, landscape),
        ("architecture.png", 2400, 3200, architecture),
        ("passport-portrait.png", 1200, 1500, passport),
        ("passport-portrait-2.png", 1200, 1500, passport_two),
        ("id-document.png", 1600, 2200, id_document),
    ]
    for name, width, height, fn in specs:
        data = png(width, height, fn)
        (OUT / name).write_bytes(data)
        print(f"{name}: {width}x{height}, {len(data) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
