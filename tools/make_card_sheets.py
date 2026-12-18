"""사진 위 'The Field Book' 카드 — 펴진 카드 + 구겨지는 네 단계 (사장님 지시 2026-12-18 "마우스 커서 내리면 순서대로 구겨지게")

  python3 tools/make_card_sheets.py <카드.webp> <구겨진-4장.webp> assets/img

받은 사진(배경 투명) 원본 그대로 — 자르거나 늘리거나 색을 바꾸지 않음. 투명도만 정리(사진 둘레에 뿌옇게 번진 흰 기운 = 투명)
  card-sheet-0.webp  = 펴진 카드 (받은 크림색 카드 · 화면 가로 580 cu)
  card-sheet-1~4.webp = 구겨진 네 장 (한 사진에 2×2 로 온 것 · 왼쪽 위 → 오른쪽 위 → 왼쪽 아래 → 오른쪽 아래 순서)
                        1번 가로를 580 cu 로 맞추고 2~4번은 같은 배율 → 구겨질수록 작아짐 · 카드 가운데에 맞춰 놓음
  각 장에 그림자를 같이 그려 넣음 ("너무 작위적이니까 다시" — 위는 얇게 · 아래로 갈수록 들떠 넓고 옅게 · 구겨질수록 조금 더 들뜸)
  crumple-map-1~4.png = 글씨가 종이 주름을 따라 휘게 하는 지도 (index.html 의 SVG filter #crumple-1~4)
                        빨강 · 초록 = 옆 · 위아래로 미는 양 (128 = 그대로) · 파랑 = 주름 밝기 (128 = 그대로)
                        글씨 칸(.card__paper = 카드 580 × 420.4 cu, 가운데 기준으로 r 배 줄어듦) 기준으로 그림 → 1 px = 2 cu
끝에 home.css 에 넣을 자리 값(cu)을 찍음.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

card_src, grid_src, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
CW = 580.0                                     # 카드 가로 (cu)
PAD_L, PAD_T, PAD_R, PAD_B = 24, 16, 40, 48    # 그림자 여백 (cu)
DMAX = [0, 1.2, 2.2, 3.2, 4.2]                 # 단계별 글씨가 밀리는 최대 거리 (cu)
DENC = 8.0                                     # 지도에 담는 최대 거리 (cu) — SVG feDisplacementMap scale 과 같게


def clean(im, lo, hi):
    a = np.asarray(im.convert('RGBA')).copy()
    A = a[:, :, 3].astype(float)
    a[:, :, 3] = np.clip((A - lo) / (hi - lo) * 255, 0, 255).round().astype(np.uint8)
    return Image.fromarray(a)


def crop_alpha(im, box=None):
    if box:
        im = im.crop(box)
    A = np.asarray(im)[:, :, 3]
    ys, xs = np.where(A > 0)
    return im.crop((int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3))


def gblur(arr, sigma):
    """실수 배열 가우시안 흐림 (상자 흐림 3번 · 가장자리는 끝 값 연장)"""
    r = max(1, int(round((np.sqrt(12 * sigma * sigma / 3 + 1) - 1) / 2)))
    out = arr.astype(float)
    for ax in (0, 1):
        for _ in range(3):
            pad = [(0, 0), (0, 0)]; pad[ax] = (r + 1, r)
            c = np.cumsum(np.pad(out, pad, mode='edge'), axis=ax)
            n = out.shape[ax]
            hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax)
            lo = np.take(c, np.arange(0, n), axis=ax)
            out = (hi - lo) / (2 * r + 1)
    return out


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def with_shadow(paper, ppc, k):
    """paper(RGBA) 아래에 그림자를 그려 한 장으로. ppc = 1 cu 당 px"""
    w, h = paper.size
    P = [int(round(v * ppc)) for v in (PAD_L, PAD_T, PAD_R, PAD_B)]
    OW, OH = w + P[0] + P[2], h + P[1] + P[3]
    base = Image.new('L', (OW, OH), 0)
    base.paste(paper.getchannel('A'), (P[0], P[1]))
    yy, xx = np.mgrid[0:OH, 0:OW].astype(float)
    yy = (yy - P[1]) / ppc; xx = (xx - P[0]) / ppc          # 종이 기준 cu
    Wc, Hc = w / ppc, h / ppc
    lift = 0.08 + 0.09 * k + 0.6 * smooth(yy / Hc) ** 1.2
    for cx in (0, Wc):
        lift = lift + 0.3 * (1 - smooth(np.hypot(xx - cx, (yy - Hc) * 1.4) / 120))
    LMAX = 1.5
    levels = np.linspace(0, LMAX, 13).tolist()
    layers = []
    for L in levels:
        oy, ox, sg = 0.5 + 7.0 * L, 0.2 + 2.2 * L, 0.6 + 7.5 * L
        sh = Image.new('L', (OW, OH), 0)
        sh.paste(base, (int(round(ox * ppc)), int(round(oy * ppc))))
        layers.append(np.asarray(sh.filter(ImageFilter.GaussianBlur(sg * ppc)), float) / 255 * (0.62 / (1 + 1.25 * L)))
    layers = np.stack(layers)
    f = np.clip(lift, 0, LMAX) / LMAX * (len(levels) - 1)
    k0 = np.floor(f).astype(int).clip(0, len(levels) - 2)
    t = f - k0
    r, c = np.indices((OH, OW))
    shade = layers[k0, r, c] * (1 - t) + layers[k0 + 1, r, c] * t
    amb = Image.new('L', (OW, OH), 0); amb.paste(base, (int(1.5 * ppc), int(9 * ppc)))
    amb = np.asarray(amb.filter(ImageFilter.GaussianBlur(20 * ppc)), float) / 255 * 0.16 * smooth((yy + 10) / Hc)
    shade = 1 - (1 - shade) * (1 - amb)
    out = np.zeros((OH, OW, 4), np.uint8)
    out[:, :, 0], out[:, :, 1], out[:, :, 2] = 12, 16, 10
    out[:, :, 3] = np.clip(shade * 255, 0, 255).round().astype(np.uint8)
    out = Image.fromarray(out)
    out.alpha_composite(paper, (P[0], P[1]))
    return out


# ── 종이 다섯 장 ──
sheets = [crop_alpha(clean(Image.open(card_src), 12, 250))]
grid = clean(Image.open(grid_src), 120, 240)
GW, GH = grid.size
SPLIT_Y = 560                                   # 위 두 장 · 아래 두 장 사이 빈 줄
for box in [(0, 0, GW // 2, SPLIT_Y), (GW // 2, 0, GW, SPLIT_Y), (0, SPLIT_Y, GW // 2, GH), (GW // 2, SPLIT_Y, GW, GH)]:
    sheets.append(crop_alpha(grid, box))

ppc = [sheets[0].width / CW] + [sheets[1].width / CW] * 4      # 1 cu 당 px (2~4 번은 1번과 같은 배율)
CH = sheets[0].height / ppc[0]                                  # 카드 세로 (cu)
C = (CW / 2, CH / 2)
area0 = (np.asarray(sheets[0])[:, :, 3] / 255).sum() / ppc[0] ** 2
css = []
for k, sh in enumerate(sheets):
    w, h = sh.width / ppc[k], sh.height / ppc[k]
    left, top = C[0] - w / 2, C[1] - h / 2
    area = (np.asarray(sh)[:, :, 3] / 255).sum() / ppc[k] ** 2
    rk = (area / area0) ** .5
    with_shadow(sh, ppc[k], k).save(os.path.join(outdir, f'card-sheet-{k}.webp'), 'WEBP', quality=88, method=6)
    css.append((k, left - PAD_L, top - PAD_T, w + PAD_L + PAD_R, h + PAD_T + PAD_B, rk))
    if k == 0:
        continue
    # ── 글씨 휘는 지도 (글씨 칸 기준 · 1 px = 1 cu) ──
    a = np.asarray(sh).astype(float)
    alpha = a[:, :, 3] / 255
    lum = (0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2]) / 255
    inner = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(6)), float) / 255
    mean_l = (lum * inner).sum() / inner.sum()
    lum = lum * inner + mean_l * (1 - inner)                     # 종이 밖 · 가장자리는 평평하게
    G = gblur(lum, 3.2 * ppc[k])                                  # 주름을 넓게 봐서 글씨가 끊기지 않고 부드럽게 휨
    gy, gx = np.gradient(G)
    mag = np.hypot(gx, gy)
    norm = np.percentile(mag[inner > .9], 99) or 1
    dx = np.clip(gx / norm, -1.4, 1.4) * DMAX[k] * inner          # cu
    dy = np.clip(gy / norm, -1.4, 1.4) * DMAX[k] * inner
    big = gblur(G, 14 * ppc[k])
    shade = 0.5 + np.clip((G - big) * 2.2, -.4, .4) * inner
    MW, MH = int(round(CW / 2)), int(round(CH / 2))               # 지도는 2 cu = 1 px (부드러워서 충분 · 파일 작게)
    # 글씨 칸의 (x, y) cu → 카드 위 C + r (p − C) → 이 종이 그림의 px
    s = ppc[k]
    q = 2.0                                                        # 지도 1 px = 2 cu
    data = (rk * q * s, 0, (rk * q * 0.5 + C[0] * (1 - rk) - left) * s,
            0, rk * q * s, (rk * q * 0.5 + C[1] * (1 - rk) - top) * s)
    def warp(arr, fill):
        img = Image.fromarray(arr.astype(np.float32), 'F')
        return np.asarray(img.transform((MW, MH), Image.AFFINE, data, resample=Image.BILINEAR, fillcolor=fill), float)
    R = 0.5 + warp(dx, 0) / (2 * DENC)
    Gc = 0.5 + warp(dy, 0) / (2 * DENC)
    B = warp(shade, 0.5)
    m = np.stack([R, Gc, B], -1)
    Image.fromarray(np.clip(m * 255, 0, 255).round().astype(np.uint8), 'RGB').save(os.path.join(outdir, f'crumple-map-{k}.png'), optimize=True)

print(f'card {CW:.0f} x {CH:.1f} cu')
for k, l, t, w, h, rk in css:
    print(f'.card__sheet--{k} {{ left: calc({l:.1f} * var(--cu)); top: calc({t:.1f} * var(--cu)); width: calc({w:.1f} * var(--cu)); height: calc({h:.1f} * var(--cu)); }}   /* 글씨 r = {rk:.3f} */')
