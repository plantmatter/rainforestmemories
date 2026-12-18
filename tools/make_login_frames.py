"""맨 위 노란 검색 탭 옆 = 빨간 로그인 탭 → 누르면 노트 종이(로그인 칸)가 내려옴 (사장님 지시 2026-12-18 "노란 포스티잇 옆에 로그인 페이지")

  python3 tools/make_login_frames.py pc <닫힘(탭만).webp> <열림(종이).webp> assets/img
  python3 tools/make_login_frames.py mo <닫힘(탭만).webp> <열림(종이).webp> assets/img

받은 사진(배경 투명 · 960×1240) 원본 그대로 — 자르거나 색을 바꾸지 않음
  PC = 탭이 종이 안쪽에 붙은 사진 · 모바일 = 탭이 종이 오른쪽 아래 귀퉁이에 붙은 사진 (사장님이 고름 2026-12-18)
  크기: 사진 전체(종이 포함)를 같은 비율로 — PC 1 px = 0.32 u (빨간 탭 폭 = 노란 검색 탭 폭)
    모바일 1 px = 0.465 u (사장님 지시 2026-12-18: 처음 0.6 u 종이가 화면 폭을 거의 채움 → "전체 비율을 줄여서 맞춰" 0.33 u 탭 = 노란 탭
    → "종이가 너무 작다 · 아까 크게 키운 거랑 지금의 딱 중간으로" 0.465 u)
  각 장에 그림자를 같이 그려 넣음 (탭은 위에 붙어 얇게 · 종이는 고르게 조금 떠 있음 · 빛은 위 조금 왼쪽 — 검색 카드와 같은 방식)
  → login-<pc|mo>-tab.webp · login-<pc|mo>-page.webp · 끝에 home.css 에 넣을 값(판 크기 u · 자리 %)을 찍음
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

kind, src_tab, src_page, outdir = sys.argv[1:5]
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
