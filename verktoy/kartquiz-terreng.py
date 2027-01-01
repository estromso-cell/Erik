"""Lager terrengbildene til «Religiøs geografi» i Kartquiz (kart/*.webp).

Kjør kartquiz-religion.mjs først. Deretter: python3 verktoy/kartquiz-terreng.py <mappen> [navn ...]
Høydene kommer fra åpne data, «Terrain Tiles» på AWS (se kart/KILDER.txt). Trenger numpy og Pillow.
"""
import io, json, math, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

mappe = Path(sys.argv[1])
ut = Path(__file__).resolve().parent.parent / "src/programmer/kartquiz/kart"
lager = mappe / "hoyder"
lager.mkdir(exist_ok=True)

LAND = [(-450, "d3d9b4"), (0, "dfe0bf"), (200, "e8e1c0"), (500, "ead8ac"), (1000, "dcc08f"), (2000, "c49e70"), (3000, "ad8669"), (4500, "cdc1b6"), (6000, "ffffff")]
HAV = [(-7000, "24394e"), (-4000, "2b4459"), (-1500, "35536a"), (-200, "44677d"), (0, "54798d")]

def farge(h, skala):
    x = [a for a, _ in skala]
    return np.stack([np.interp(h, x, [int(f[i:i + 2], 16) for _, f in skala]) for i in (0, 2, 4)], -1)

def flis(z, x, y):
    fil = lager / f"{z}-{x}-{y}.png"
    if not fil.exists():
        for forsok in range(4):
            try:
                with urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png", timeout=30) as r:
                    fil.write_bytes(r.read())
                break
            except OSError:
                if forsok == 3: raise
    a = np.asarray(Image.open(io.BytesIO(fil.read_bytes())).convert("RGB")).astype(np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

def hoyder(lon, lat, z):
    n = 2 ** z * 256
    px = (lon + 180) / 360 * n
    s = np.sin(np.radians(np.clip(lat, -85, 85)))
    py = np.clip((0.5 - np.log((1 + s) / (1 - s)) / (4 * math.pi)) * n, 0, n - 1.01)
    px = np.mod(px, n)
    trengs = np.unique((px // 256).astype(np.int64) * 100000 + (py // 256).astype(np.int64))
    biter = {}
    with ThreadPoolExecutor(24) as pool:
        for k, b in zip(trengs, pool.map(lambda k: flis(z, int(k // 100000), int(k % 100000)), trengs)): biter[int(k)] = b
    svar = np.zeros(lon.shape, np.float32)
    ix, iy = px.astype(np.int64), py.astype(np.int64)
    nokkel = (ix // 256) * 100000 + iy // 256
    for k, b in biter.items():
        m = nokkel == k
        fx, fy = px[m] - ix[m], py[m] - iy[m]
        x, y = ix[m] % 256, iy[m] % 256
        x1, y1 = np.minimum(x + 1, 255), np.minimum(y + 1, 255)
        svar[m] = (b[y, x] * (1 - fx) + b[y, x1] * fx) * (1 - fy) + (b[y1, x] * (1 - fx) + b[y1, x1] * fx) * fy
    return svar, len(biter)

def maske(sti, x0, y0, p, B, H):
    """Flaten inni en SVG-sti av rette linjer. Hull er egne ringer."""
    m = np.zeros((H * 2, B * 2), bool)
    for ring in re.findall(r"M([^MZ]+)", sti):
        q = [((float(a) - x0) * p * 2, (float(b) - y0) * p * 2) for a, b in (s.split(",") for s in ring.split("L"))]
        if len(q) < 3: continue
        ax, ay = max(0, int(min(a for a, _ in q)) - 1), max(0, int(min(b for _, b in q)) - 1)
        bx, by = min(B * 2, int(max(a for a, _ in q)) + 2), min(H * 2, int(max(b for _, b in q)) + 2)
        if bx <= ax or by <= ay: continue
        im = Image.new("1", (bx - ax, by - ay))
        ImageDraw.Draw(im).polygon([(a - ax, b - ay) for a, b in q], fill=1)
        m[ay:by, ax:bx] ^= np.asarray(im)
    return m.reshape(H, 2, B, 2).mean((1, 3))[..., None]

for t in json.loads((mappe / "terreng.json").read_text()):
    if sys.argv[2:] and not any(n in t["navn"] for n in sys.argv[2:]): continue
    x0, y0, b, h = t["boks"]; p = t["piksler"]
    B, H = round(b * p), round(h * p)
    X, Y = np.meshgrid((np.arange(B) + 0.5) / p + x0, (np.arange(H) + 0.5) / p + y0)
    # Fra kartet tilbake til lengde- og breddegrad (Lamberts flatetro projeksjon)
    x, y = (X - t["flytt"][0]) / t["skala"], -(Y - t["flytt"][1]) / t["skala"]
    r = np.hypot(x, y); ute = r >= 1.99; r = np.clip(r, 1e-12, 1.99)
    c = 2 * np.arcsin(r / 2); l0, f0 = map(math.radians, t["midt"])
    lat = np.degrees(np.arcsin(np.clip(np.cos(c) * math.sin(f0) + y * np.sin(c) * math.cos(f0) / r, -1, 1)))
    lon = np.degrees(l0 + np.arctan2(x * np.sin(c), r * math.cos(f0) * np.cos(c) - y * math.sin(f0) * np.sin(c)))
    meter = 6371000 / t["skala"] / p
    z = max(1, min(14, math.ceil(math.log2(40075017 / 256 / meter) - 0.3)))
    e, antall = hoyder(lon, lat, z)
    land = maske(t["flate"], x0, y0, p, B, H) if t["flate"] else np.ones((H, B, 1))
    if t["innsjo"]: land = land * (1 - maske(t["innsjo"], x0, y0, p, B, H))
    # Skygge fra nordvest. Styrken tilpasses kartet, så både sletter og fjellkjeder får form.
    gy, gx = np.gradient(e)
    g = np.hypot(gx, gy); paa = land[..., 0] > 0.5
    by = "gamleby" in t["navn"]
    k = (0.45 if by else 0.95) / max(1e-6, np.percentile(g[paa], 93))
    gx, gy = gx * k, gy * k
    lysstyrke = (gx * 0.5 + gy * 0.5 + 0.7071) / np.sqrt(gx**2 + gy**2 + 1)
    skygge = (1 + (lysstyrke - 0.7071) * 0.85)[..., None]
    lf = (np.ones((H, B, 3)) * [226, 215, 184] if by else farge(e, LAND)) * np.clip(skygge, 0.52, 1.16)
    hf = farge(np.minimum(e, 0), HAV) * np.clip(1 + (skygge - 1) * 0.25, 0.9, 1.1)
    bilde = lf * land + hf * (1 - land)
    bilde[ute] = [0x2b, 0x44, 0x59]
    fil = ut / f"{t['navn']}.webp"
    Image.fromarray(np.clip(bilde, 0, 255).astype(np.uint8)).save(fil, quality=68, method=6)
    print(t["navn"], f"{B}x{H}", f"zoom {z}, {antall} fliser,", round(fil.stat().st_size / 1024), "kB", flush=True)
