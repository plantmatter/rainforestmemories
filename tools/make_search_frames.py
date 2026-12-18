"""맨 위 노란 검색 탭 → 누르면 천이 내려와 검색 카드가 되고, 닫으면 다시 올라감 (사장님 지시 2026-12-18 "누르면 내려오게" → "아니 모션을 적용하라고")

  python3 tools/make_search_frames.py pc <탭> <카드> <열림1> <열림2> <열림3> <닫힘1> <닫힘2> <닫힘3> assets/img
  python3 tools/make_search_frames.py mo (같은 순서) assets/img

받은 사진(배경 투명) 원본 그대로 — 자르거나 색을 바꾸지 않음
  탭 = 닫혔을 때 (화면 맨 위에 걸린 노란 탭만) · 카드 = 다 내려온 검색 카드 (아래에 탭)
  열림 1 → 2 → 3 = 탭을 당겨 천이 팽팽하게 내려오는 장면 (주름이 탭으로 모임)
  닫힘 1 → 2 → 3 = 천이 다시 올라가는 장면 (탭 쪽에 천이 뭉침) — 사장님이 열 때 · 닫을 때를 따로 줌
  모두 한 판(canvas) 위 같은 자리 (받은 사진끼리 탭 가로 자리가 1px 안으로 같음 · 그래도 닫힌 탭에 맞춤)
  탭 · 카드는 큰 원본(PC 2000×784 · 모바일 1458×1080) · 열림 · 닫힘 장면은 받은 크기(PC 900×353 · 모바일 810×600)를
  판에 맞춰 같은 배율로 놓고 그림자를 그린 뒤 받은 크기 그대로 저장 (화면에서 판 크기로 늘려 보임 · 움직이는 동안만 보임)
  각 장에 그림자를 같이 그려 넣음 (위에 걸린 천 → 아래로 갈수록 벽에서 떠 넓고 옅게 · 카드는 고르게 조금 떠 있음 · 빛은 위 조금 왼쪽)
  → search-<pc|mo>-tab · card · o1 · o2 · o3 · c1 · c2 · c3 .webp · 끝에 home.css 에 넣을 자리 값(판 기준 %)을 찍음
판 가로 = PC 1200 u (포스터 폭) · 모바일 600 u (화면 폭)
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

kind, srcs, outdir = sys.argv[1], sys.argv[2:10], sys.argv[10]
NAMES = ['tab', 'card', 'o1', 'o2', 'o3', 'c1', 'c2', 'c3']
UW = 1200 if kind == 'pc' else 600                 # 판 가로 (u)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def bbox(mask):
    ys, xs = np.where(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def tab_of(a):
    r, g, b, A = (a[:, :, i].astype(int) for i in range(4))
    return bbox((r > 200) & (g > 150) & (b < 90) & (A > 200))


raw = [Image.open(s).convert('RGBA') for s in srcs]
W = raw[0].width                                   # 큰 원본 탭 사진의 가로 = 판의 사진 가로
H = max(raw[0].height, raw[1].height)
small = [r.width / W for r in raw]                 # 받은 크기 ÷ 판 (탭 · 카드 = 1)
frames = [r if s == 1 else r.resize((W, round(r.height / s)), Image.LANCZOS) for r, s in zip(raw, small)]
arrs = [np.asarray(f) for f in frames]
tabs = [tab_of(a) for a in arrs]
dx = [tabs[0][0] - t[0] for t in tabs]             # 탭 가로 자리를 닫힌 탭에 맞춤 (보통 0 ~ 2px)
ppu = W / UW                                       # 1 u 당 px
PAD_L, PAD_R, PAD_B = int(14 * ppu), int(30 * ppu), int(44 * ppu)
OW, OH = W + PAD_L + PAD_R, H + PAD_B


def shadow_under(alpha, name):
    """판 크기 alpha(천 모양) → 그림자 (위에 걸려 아래로 갈수록 뜸 · 다 내려온 카드는 고르게 조금 뜸)"""
    base = Image.fromarray(alpha)
    yy = np.mgrid[0:OH, 0:OW][0].astype(float) / ppu
    Hu = H / ppu
    lift = (0.35 + 0.15 * smooth(yy / Hu)) if name == 'card' else (0.05 + 0.55 * smooth(yy / Hu) ** 1.1)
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


for name, fr, d, s, tb in zip(NAMES, frames, dx, small, tabs):
    canvas = Image.new('RGBA', (OW, OH), (0, 0, 0, 0))
    canvas.paste(fr, (PAD_L + d, 0))
    alpha = np.asarray(canvas)[:, :, 3].copy()
    sh = shadow_under(alpha, name)
    out = np.zeros((OH, OW, 4), np.uint8)
    out[:, :, 0], out[:, :, 1], out[:, :, 2] = 12, 16, 10
    out[:, :, 3] = np.clip(sh * 255, 0, 255).round().astype(np.uint8)
    out = Image.fromarray(out)
    out.alpha_composite(canvas)
    if s != 1:
        out = out.resize((round(OW * s), round(OH * s)), Image.LANCZOS)
    out.save(os.path.join(outdir, f'search-{kind}-{name}.webp'), 'WEBP', quality=86, method=6)
    print(f'  {name}: {out.size[0]}x{out.size[1]} · 옆으로 {d}px · 탭 아래 끝 {100 * tb[3] / OH:.1f}%')

# 자리 (판 기준 %): 닫힌 탭 · 열린 탭 · 다 내려온 종이 · 검색 칸 · 화살표
a5 = arrs[1]
r, g, b, A = (a5[:, :, i].astype(int) for i in range(4))
dark = (r < 110) & (g < 120) & (b < 110) & (A > 200)
t5 = tabs[1]; dark[t5[1] - 12:, t5[0] - 12:t5[2] + 12] = False     # 탭 안 돋보기는 빼고
box = bbox(dark)
bw = box[2] - box[0]
inner = dark.copy(); inner[:, :box[0] + int(bw * .8)] = False
inner[:box[1] + int((box[3] - box[1]) * .2)] = False; inner[box[3] - int((box[3] - box[1]) * .2):] = False
arrow = bbox(inner)
paper = bbox(A > 200)
sh5 = lambda bx: (bx[0] + dx[1], bx[1], bx[2] + dx[1], bx[3])
pct = lambda box: (100 * (box[0] + PAD_L) / OW, 100 * box[1] / OH, 100 * (box[2] - box[0]) / OW, 100 * (box[3] - box[1]) / OH)
print(f'{kind}: 판 {OW}x{OH}px = 가로 {OW / ppu:.1f} u · 세로 {OH / ppu:.1f} u · 왼쪽으로 {PAD_L / ppu:.1f} u 넘침')
for name, bx in [('tab', tabs[0]), ('card tab', sh5(tabs[1])), ('paper', sh5(paper)), ('box', sh5(box)), ('arrow', sh5(arrow))]:
    x, y, w, h = pct(bx)
    print(f'  {name}: left {x:.2f}% top {y:.2f}% width {w:.2f}% height {h:.2f}%')
