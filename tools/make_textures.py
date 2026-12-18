"""메인 화면 종이 질감 · 사진 자리 만들기 (python3 tools/make_textures.py — numpy · Pillow)
   assets/img/paper.jpg      : (지금은 안 씀 — 종이 판은 카드 종이 사진 main-paper.webp · 2026-12-18) 예전 위쪽 종이 판
   assets/img/card-paper.jpg : (지금은 안 씀 — 카드는 받은 크림색 카드 사진 card-sheet-0.webp · 2026-12-18) 예전 사진 위 찢은 종이 카드
   assets/img/photo-placeholder.jpg : 사장님 사진이 오기 전까지 쓰는 흐린 숲 색 (임시)"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

rng = np.random.default_rng(20261218)

def field(w, h, cell):
    """부드러운 얼룩: 작은 무작위 격자를 크게 늘림 → 평균 0 · 표준편차 1"""
    sw, sh = max(2, w // cell), max(2, h // cell)
    a = rng.normal(0, 1, (sh, sw)).astype(np.float32)
    im = Image.fromarray(((a - a.min()) / (np.ptp(a) + 1e-6) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    b = np.asarray(im, np.float32)
    return (b - b.mean()) / (b.std() + 1e-6)

def fibers(w, h, n, lmin, lmax):
    """종이 섬유: 짧게 휘는 가는 선 (밝은 것 · 어두운 것)"""
    light = Image.new('L', (w, h), 0); dark = Image.new('L', (w, h), 0)
    dl, dd = ImageDraw.Draw(light), ImageDraw.Draw(dark)
    for _ in range(n):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        ang = rng.uniform(0, np.pi); L = rng.uniform(lmin, lmax); segs = int(rng.integers(3, 7))
        pts = [(x, y)]
        for _ in range(segs):
            ang += rng.normal(0, .35); x += np.cos(ang) * L / segs; y += np.sin(ang) * L / segs; pts.append((x, y))
        (dl if rng.random() < .55 else dd).line(pts, fill=int(rng.uniform(60, 200)), width=1)
    blur = ImageFilter.GaussianBlur(.6)
    return np.asarray(light.filter(blur), np.float32) / 255, np.asarray(dark.filter(blur), np.float32) / 255

def specks(w, h, n, big):
    """잡티: 작은 점 + 가끔 길쭉한 티"""
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = rng.uniform(0, w), rng.uniform(0, h); r = rng.uniform(.4, 1.3)
        d.ellipse((x - r, y - r, x + r, y + r), fill=int(rng.uniform(70, 230)))
    for _ in range(big):
        x, y = rng.uniform(0, w), rng.uniform(0, h); a = rng.uniform(0, np.pi); L = rng.uniform(2, 5)
        d.line((x, y, x + np.cos(a) * L, y + np.sin(a) * L), fill=int(rng.uniform(90, 200)), width=int(rng.integers(1, 3)))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(.45)), np.float32) / 255

def paper(w, h, base, out, mottle=3.2, grain=2.4, nfib=1400, nspeck=420, warm=(1.0, .98, .9)):
    lum = mottle * field(w, h, 180) + 1.6 * field(w, h, 24) + .9 * field(w, h, 6) + grain * rng.normal(0, 1, (h, w)).astype(np.float32)
    fl, fd = fibers(w, h, nfib, 8, 46)
    sp = specks(w, h, nspeck, 26)
    img = np.zeros((h, w, 3), np.float32)
    for c in range(3):
        img[..., c] = base[c] + lum * warm[c] + 9 * fl - 8 * fd * warm[c] - 58 * sp * (1.0 if c < 2 else 1.12)
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(out, quality=84, optimize=True, progressive=True)
    print(out, (w, h))

def placeholder(w, h, out):
    """흐린 숲 색 (임시) — 위는 밝은 잎 사이 빛, 아래는 어두운 숲 바닥"""
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    top, bot = np.array([112, 128, 96], np.float32), np.array([38, 48, 34], np.float32)
    img = top * (1 - y[..., None]) + bot * y[..., None]
    img = np.broadcast_to(img, (h, w, 3)).copy()
    # 그라데이션 위에 잎 덩어리를 바로 그리고 통째로 흐리게 (경계선 없이)
    base = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(base, 'RGBA')
    for _ in range(170):
        x, yy = rng.uniform(0, w), rng.uniform(0, h); r = rng.uniform(20, 150)
        g = rng.choice([(150, 170, 110), (90, 120, 70), (60, 82, 50), (190, 196, 150), (30, 40, 28)])
        d.ellipse((x - r, yy - r, x + r, yy + r), fill=tuple(int(v) for v in g) + (140,))
    img = np.asarray(base.filter(ImageFilter.GaussianBlur(60)), np.float32)
    img += 5 * rng.normal(0, 1, (h, w, 1)).astype(np.float32)
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(out, quality=80, optimize=True, progressive=True)
    print(out, (w, h))

if __name__ == '__main__':
    import sys
    if 'photo' not in sys.argv[1:]:
        # 검은 티끌(점)은 넣지 않음 — 사장님 지시 2026-12-18 '점 같은 거로 이상한 효과 노노'
        paper(1800, 1350, (238, 234, 222), 'assets/img/paper.jpg', nspeck=0)
        paper(1000, 720, (236, 229, 216), 'assets/img/card-paper.jpg', mottle=4.2, grain=2.8, nfib=1100, nspeck=0, warm=(1.0, .97, .88))
    if 'photo' in sys.argv[1:]:   # 임시 사진 (지금은 사장님 사진을 씀)
        placeholder(1800, 1200, 'assets/img/photo-placeholder.jpg')
