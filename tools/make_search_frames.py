"""맨 위 노란 검색 탭 → 누르면 천이 스톱모션으로 내려와 검색 칸이 됨 (사장님 지시 2026-12-18 "누르면 내려오게 pc버젼은 이거 모바일은 따로 줄게")

  python3 tools/make_search_frames.py pc <1~5.webp 다섯 장> assets/img
  python3 tools/make_search_frames.py mo <1~5.webp 다섯 장> assets/img

받은 사진(배경 투명) 원본 그대로 — 자르거나 늘리거나 색을 바꾸지 않음
  1 = 탭만 (화면 맨 위에 걸림) · 2 · 3 · 4 = 천이 점점 내려옴 · 5 = 다 내려온 검색 카드 (아래에 탭)
  한 판(canvas) 위에 같은 자리로 놓음: 1~4 는 받은 그대로, 5 는 노란 탭의 가로 자리가 1~4 와 같게 옆으로만 옮김
  (PC 5 는 2026-12-18 다시 받은 같은 판 크기 2000×784 사진 · 처음 받은 1774×800 은 안 씀)
  각 장에 그림자를 같이 그려 넣음 (위에 걸린 천 → 아래로 갈수록 벽에서 떠 넓고 옅게 · 빛은 위 조금 왼쪽)
  → search-<pc|mo>-1~5.webp  · 끝에 home.css 에 넣을 자리 값(판 기준 %)을 찍음
판 가로 = PC 1200 u (포스터 폭) · 모바일 600 u (화면 폭)
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

kind, srcs, outdir = sys.argv[1], sys.argv[2:7], sys.argv[7]
UW = 1200 if kind == 'pc' else 600                 # 판 가로 (u)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def bbox(mask):
    ys, xs = np.where(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def tab_of(a):
    r, g, b, A = (a[:, :, i].astype(int) for i in range(4))
    return bbox((r > 200) & (g > 160) & (b < 80) & (A > 200))


frames = [Image.open(s).convert('RGBA') for s in srcs]
arrs = [np.asarray(f) for f in frames]
tabs = [tab_of(a) for a in arrs]
dx = [tabs[0][0] - t[0] for t in tabs]
dx[:4] = [0, 0, 0, 0]                              # 1~4 는 같은 판 그대로 · 5 만 탭에 맞춰 옆으로
W = frames[0].width
H = max(f.height for f in frames)
ppu = W / UW                                       # 1 u 당 px
PAD_L, PAD_R, PAD_B = int(14 * ppu), int(30 * ppu), int(44 * ppu)
OW, OH = W + PAD_L + PAD_R, H + PAD_B


def shadow_under(alpha, k):
    """판 크기 alpha(천 모양) → 그림자 (위에 걸려 아래로 갈수록 뜸 · 다 내려온 카드는 고르게 조금 뜸)"""
    base = Image.fromarray(alpha)
    yy = np.mgrid[0:OH, 0:OW][0].astype(float) / ppu
    Hu = H / ppu
    lift = (0.35 + 0.15 * smooth(yy / Hu)) if k == 5 else (0.05 + 0.55 * smooth(yy / Hu) ** 1.1)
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


pct = lambda box: (100 * (box[0] + PAD_L) / OW, 100 * box[1] / OH, 100 * (box[2] - box[0]) / OW, 100 * (box[3] - box[1]) / OH)
for k, (fr, d) in enumerate(zip(frames, dx), 1):
    canvas = Image.new('RGBA', (OW, OH), (0, 0, 0, 0))
    canvas.paste(fr, (PAD_L + d, 0))
    alpha = np.asarray(canvas)[:, :, 3].copy()
    sh = shadow_under(alpha, k)
    out = np.zeros((OH, OW, 4), np.uint8)
    out[:, :, 0], out[:, :, 1], out[:, :, 2] = 12, 16, 10
    out[:, :, 3] = np.clip(sh * 255, 0, 255).round().astype(np.uint8)
    out = Image.fromarray(out)
    out.alpha_composite(canvas)
    out.save(os.path.join(outdir, f'search-{kind}-{k}.webp'), 'WEBP', quality=86, method=6)

# 자리 (판 기준 %): 닫힌 탭 · 열린 탭 · 다 내려온 종이 · 검색 칸 · 화살표
a5 = arrs[4]
r, g, b, A = (a5[:, :, i].astype(int) for i in range(4))
dark = (r < 110) & (g < 120) & (b < 110) & (A > 200)
t5 = tabs[4]; dark[t5[1] - 12:, t5[0] - 12:t5[2] + 12] = False     # 탭 안 돋보기는 빼고
box = bbox(dark)
bw = box[2] - box[0]
inner = dark.copy(); inner[:, :box[0] + int(bw * .8)] = False
inner[:box[1] + int((box[3] - box[1]) * .2)] = False; inner[box[3] - int((box[3] - box[1]) * .2):] = False
arrow = bbox(inner)
paper = bbox(A > 200)
sh5 = lambda bx: (bx[0] + dx[4], bx[1], bx[2] + dx[4], bx[3])
T1, T5 = tabs[0], sh5(tabs[4])
print(f'{kind}: 판 {OW}x{OH}px = 가로 {OW / ppu:.1f} u · 세로 {OH / ppu:.1f} u · 왼쪽으로 {PAD_L / ppu:.1f} u 넘침')
for name, bx in [('tab1', T1), ('tab5', T5), ('paper5', sh5(paper)), ('box', sh5(box)), ('arrow', sh5(arrow))]:
    x, y, w, h = pct(bx)
    print(f'  {name}: left {x:.2f}% top {y:.2f}% width {w:.2f}% height {h:.2f}%')
