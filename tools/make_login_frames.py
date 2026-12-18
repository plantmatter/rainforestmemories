"""맨 위 노란 검색 탭 옆 = 빨간 로그인 탭 → 누르면 노트 종이(로그인 칸)가 내려옴 (사장님 지시 2026-12-18 "노란 포스티잇 옆에 로그인 페이지")

  python3 tools/make_login_frames.py pc <닫힘(탭만).webp> <열림(종이).webp> assets/img
  python3 tools/make_login_frames.py mo <닫힘(탭만).webp> <열림(종이).webp> assets/img 0.78 375.7   ← 지금 모바일 (탭만 78% · 탭 왼쪽 = 판 + 375.7 u)

받은 사진(배경 투명 · 960×1240) 원본 그대로 — 자르거나 색을 바꾸지 않음
  PC = 탭이 종이 안쪽에 붙은 사진 · 모바일 = 탭이 종이 오른쪽 아래 귀퉁이에 붙은 사진 (사장님이 고름 2026-12-18)
  크기: 사진 전체(종이 포함)를 같은 비율로 — PC 1 px = 0.32 u (빨간 탭 폭 = 노란 검색 탭 폭)
    모바일 1 px = 0.465 u (사장님 지시 2026-12-18: 처음 0.6 u 종이가 화면 폭을 거의 채움 → "전체 비율을 줄여서 맞춰" 0.33 u 탭 = 노란 탭
    → "종이가 너무 작다 · 아까 크게 키운 거랑 지금의 딱 중간으로" 0.465 u → "포스트잇 크기는 노란색이랑 비슷하게" 테이프 + 탭만 71% → "아주 조금만 더 크게" 78%)
  각 장에 그림자를 같이 그려 넣음 (탭은 위에 붙어 얇게 · 종이는 고르게 조금 떠 있음 · 빛은 위 조금 왼쪽 — 검색 카드와 같은 방식)
  → login-<pc|mo>-tab.webp · login-<pc|mo>-page.webp · 끝에 home.css 에 넣을 값(판 크기 u · 자리 %)을 찍음
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

kind, src_tab, src_page, outdir = sys.argv[1:5]
TAB_SCALE = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0     # 테이프 + 빨간 탭만 더 줄임 (모바일 0.78 — 노란 검색 탭과 비슷한 크기 · 종이는 그대로 · 사장님 지시 2026-12-18)
TAB_LEFT_U = float(sys.argv[6]) if len(sys.argv) > 6 else None   # 줄인 빨간 탭 왼쪽 = 판 왼쪽 + ? u
UPX = 0.32 if kind == 'pc' else 0.465               # 1 px = ? u · PC = 빨간 탭 폭이 노란 검색 탭 폭 · 모바일 = 처음(0.6)과 탭 맞춤(0.33)의 딱 중간
ppu = 1 / UPX


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def bbox(mask):
    ys, xs = np.where(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


frames = [Image.open(s).convert('RGBA') for s in (src_tab, src_page)]
W, H = frames[0].size
arrs = [np.asarray(f) for f in frames]


def coral(a, y0=0):
    r, g, b, A = (a[:, :, i].astype(int) for i in range(4))
    m = (r > 220) & (g > 80) & (g < 150) & (b < 120) & (A > 200)
    m[:y0] = False
    return bbox(m)




def scaled(rgba, k):
    """투명 가장자리가 검게 번지지 않게 곱한 알파로 줄임"""
    im = Image.fromarray(rgba).convert('RGBa')
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    return np.asarray(im.convert('RGBA'))


def paste(dst, src, x, y):
    out = Image.fromarray(dst)
    out.alpha_composite(Image.fromarray(src), (int(round(x)), int(round(y))))
    return np.asarray(out)


def shrink_tab(closed, page, k, left_px):
    """테이프 + 빨간 탭만 k 배로 줄임 · 종이는 그대로
    닫힌 사진: 투명 위 탭을 잘라 줄여 맨 위에 다시 붙임
    열린 사진: 종이 위 테이프 자리를 바로 왼쪽 종이로 덮음 — 종이 아래 끝은 테이프 왼쪽 · 오른쪽 끝 높이를 비스듬히 이음
      (귀퉁이 쪽이 더 높음 · 가장자리 7px 는 원래 종이와 섞음) → 줄인 테이프 + 탭을 같은 귀퉁이에 붙임
      (테이프는 반투명 · 종이 위에 붙은 길이도 k 배 · 위 끝은 곧게 자른 모양)"""
    c1 = coral(closed); c2 = coral(page, int(H * .8))
    a = page.astype(float)
    # 테이프 실제 폭 = 종이 아래 투명 위에서 알파가 있는 열 (색으로 찾은 탭보다 1px 쯤 넓음)
    cols = np.where(a[c2[1] - 40:c2[1] - 10, :, 3].max(0) > 0)[0]
    tx0, tx1 = int(cols.min()), int(cols.max()) + 1
    x0, x1 = tx0 - 9, tx1 + 9
    piece = closed[:c1[3] + 3, x0:x1]
    new_closed = np.zeros_like(closed)
    new_closed = paste(new_closed, scaled(piece, k), left_px - (c1[0] - x0) * k, 0)

    def edge_at(x, lo, hi):                            # 그 열에서 종이(알파 > 128)가 끝나는 줄
        ys = np.where(a[lo:hi, x, 3] > 128)[0]
        return lo + int(ys.max()) + 1

    lo = int(H * .6)
    e_l, e_r = edge_at(x0 - 2, lo, c2[1]), edge_at(x1 + 1, lo, c2[1])
    lum = lambda y, xa, xb: a[y, xa:xb, :3].mean()
    top = next(y for y in range(lo, c2[1]) if lum(y, tx0 + 6, tx1 - 6) - lum(y, x0 - 90, x0 - 10) > 6)   # 테이프 윗끝
    y0, sh = top - 14, (x1 - x0) + 30
    ww, hh = x1 - x0, H - y0
    clone = np.zeros((hh, ww, 4))
    for j in range(ww):
        xs = x0 + j - sh
        target = e_l + (e_r - e_l) * j / (ww - 1)
        dy = int(round(target - edge_at(xs, lo, c2[1])))
        ys = np.clip(np.arange(y0, H) - dy, 0, H - 1)
        clone[:, j] = a[ys, xs]
    orig = a[y0:, x0:x1]
    wx = np.minimum(np.clip(np.arange(ww) / 7, 0, 1), np.clip((ww - 1 - np.arange(ww)) / 7, 0, 1))
    wy = np.clip(np.arange(hh) / 10, 0, 1)
    w = (wy[:, None] * wx[None, :])[:, :, None]
    pm = lambda v: np.concatenate([v[:, :, :3] * v[:, :, 3:] / 255, v[:, :, 3:]], 2)   # 곱한 알파로 섞음
    mix = pm(clone) * w + pm(orig) * (1 - w)
    al = mix[:, :, 3:]
    rgb = np.where(al > 0, mix[:, :, :3] * 255 / np.maximum(al, 1e-6), 0)
    new_page = page.copy()
    new_page[y0:, x0:x1] = np.clip(np.concatenate([rgb, al], 2), 0, 255).round().astype(np.uint8)
    # 줄인 테이프 + 탭: 종이 아래 투명 위 부분(테이프 · 탭) 위에 종이에 붙는 길이만큼 테이프 줄을 이어 붙임
    edge = edge_at(tx0 - 12, lo, c2[1])                # 원래 테이프 자리의 종이 끝 (왼쪽 바깥 열)
    over = edge - top
    below = page[edge + 4:c2[3] + 3, x0:x1]
    strip = page[edge + 8:edge + 8 + over, x0:x1]
    piece = np.concatenate([strip, below], 0)
    nx = left_px - (c2[0] - x0) * k                    # 줄인 조각 왼쪽
    mid = left_px + (c2[2] - c2[0]) * k / 2            # 줄인 탭 가운데 열의 새 종이 끝
    local = e_l + (e_r - e_l) * np.clip((mid - x0) / (ww - 1), 0, 1) if x0 <= mid < x1 else edge_at(int(mid), lo, c2[1])
    new_page = paste(new_page, scaled(piece, k), nx, local - over * k)
    return new_closed, new_page


if TAB_SCALE != 1.0:
    left_px = TAB_LEFT_U / UPX if TAB_LEFT_U is not None else coral(arrs[0])[0]
    arrs = list(shrink_tab(arrs[0], arrs[1], TAB_SCALE, left_px - int(10 * ppu)))
    frames = [Image.fromarray(x) for x in arrs]

tab1 = coral(arrs[0])
tab2 = coral(arrs[1], int(H * .8))                  # 종이 위 난초는 빼고 아래 탭만
dx = tab1[0] - tab2[0]                              # 열린 사진의 탭 가로 자리를 닫힌 탭에 맞춤 (보통 0)
PAD_L, PAD_R, PAD_B = int(10 * ppu), int(24 * ppu), int(36 * ppu)
OW, OH = W + PAD_L + PAD_R, H + PAD_B


def shadow_under(alpha, is_page):
    base = Image.fromarray(alpha)
    yy = np.mgrid[0:OH, 0:OW][0].astype(float) / ppu
    Hu = H / ppu
    lift = (0.3 + 0.15 * smooth(yy / Hu)) if is_page else (0.05 + 0.2 * smooth(yy / (190 / ppu)))
    LMAX = 0.8
    levels = np.linspace(0, LMAX, 9).tolist()
    layers = []
    for L in levels:
        oy, ox, sg = 0.5 + 7.0 * L, 0.2 + 2.2 * L, 0.6 + 7.5 * L
        sh = Image.new('L', (OW, OH), 0)
        sh.paste(base, (int(round(ox * ppu)), int(round(oy * ppu))))
        layers.append(np.asarray(sh.filter(ImageFilter.GaussianBlur(sg * ppu)), float) / 255 * (0.55 / (1 + 1.25 * L)))
    layers = np.stack(layers)
    f = np.clip(lift, 0, LMAX) / LMAX * (len(levels) - 1)
    k0 = np.floor(f).astype(int).clip(0, len(levels) - 2)
    t = f - k0
    r, c = np.indices((OH, OW))
    return layers[k0, r, c] * (1 - t) + layers[k0 + 1, r, c] * t


for name, fr, d in [('tab', frames[0], 0), ('page', frames[1], dx)]:
    canvas = Image.new('RGBA', (OW, OH), (0, 0, 0, 0))
    canvas.paste(fr, (PAD_L + d, 0))
    alpha = np.asarray(canvas)[:, :, 3].copy()
    sh = shadow_under(alpha, name == 'page')
    out = np.zeros((OH, OW, 4), np.uint8)
    out[:, :, 0], out[:, :, 1], out[:, :, 2] = 12, 16, 10
    out[:, :, 3] = np.clip(sh * 255, 0, 255).round().astype(np.uint8)
    out = Image.fromarray(out)
    out.alpha_composite(canvas)
    out.save(os.path.join(outdir, f'login-{kind}-{name}.webp'), 'WEBP', quality=86, method=6)

# 자리 (판 기준 %): 닫힌 탭(테이프 + 빨간 칸) · 열린 탭 · 종이 · 두 줄
a = arrs[1]
r, g, b, A = (a[:, :, i].astype(int) for i in range(4))
paper = bbox(A > 200)
ink = (r < 90) & (g < 100) & (b < 90) & (A > 200) & (g > r)                # 초록 잉크 줄
rows = np.where(ink.sum(1) > 40)[0]                                         # 줄은 살짝 기울어 한 줄에 40px 넘게만
groups = np.split(rows, np.where(np.diff(rows) > 8)[0] + 1)
lines = [bbox(ink[gp.min() - 6:gp.max() + 7].copy()) for gp in groups]
lines = [(x0, gp.min() - 6 + y0, x1, gp.min() - 6 + y1) for (x0, y0, x1, y1), gp in zip(lines, groups)]
At = arrs[0][:, :, 3]
tape1 = bbox(At[:, tab1[0]:tab1[2]] > 40)
tab1_full = (tab1[0], 0, tab1[2], tab1[3])
sh2 = lambda bx: (bx[0] + dx, bx[1], bx[2] + dx, bx[3])
pct = lambda bx: (100 * (bx[0] + PAD_L) / OW, 100 * bx[1] / OH, 100 * (bx[2] - bx[0]) / OW, 100 * (bx[3] - bx[1]) / OH)
print(f'{kind}: 판 {OW}x{OH}px = 가로 {OW * UPX:.1f} u · 세로 {OH * UPX:.1f} u · 사진 왼쪽 끝 = 판 왼쪽 + {PAD_L * UPX:.1f} u · 빨간 탭 폭 {(tab1[2] - tab1[0]) * UPX:.1f} u')
print(f'  빨간 탭 왼쪽 = 판 왼쪽 + {(tab1[0] + PAD_L) * UPX:.1f} u')
for name, bx in [('tab (테이프+빨간 칸)', tab1_full), ('page tab', sh2(tab2)), ('paper', sh2(paper))] + [(f'line{i + 1}', sh2(l)) for i, l in enumerate(lines)]:
    x, y, w, h = pct(bx)
    print(f'  {name}: left {x:.2f}% top {y:.2f}% width {w:.2f}% height {h:.2f}%')
print(f'  내려오는 거리 (판 세로 기준): {100 * (tab2[3] - tab1[3]) / OH:.2f}%')
