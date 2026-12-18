"""사진 위 'The Field Book' 카드 종이 = 노란 포스트잇 — 사장님이 주신 포스트잇 사진(배경 투명)으로 만든다 (사장님 지시 2026-12-18).

  python3 tools/make_note_paper.py <포스트잇.webp> assets/img/card-note.webp assets/img/card-note-shade.webp

1) card-note.webp = 포스트잇 종이만
   - 바깥 투명한 곳만 잘라 냄 · 색 · 결 · 오른쪽 아래 말린 귀퉁이(뒷면)는 그대로
   - 사진에 같이 딸려 온 그림자(말린 귀퉁이 밑 · 아래 끝에 반투명으로 번진 회색)는 지움 — 어두운 숲 사진 위에서 밝은 테두리처럼 떠 보였음
     (종이 끝은 몇 px 만에 투명해지고, 그림자는 수십 px 에 걸쳐 옅어짐 → 불투명도 170 아래는 버리고 170~240 은 부드럽게)
   - 화면에서는 home.css .card__paper 가 9조각(border-image)으로 붙임 — 말린 귀퉁이는 비율 그대로, 가운데만 카드 크기에 맞춰 늘어남
     조각 경계(이 그림 기준): 위 14 · 왼쪽 14 · 오른쪽 370(말린 곳이 x 800 부터) · 아래 64

2) card-note-shade.webp = 그림자 (사장님 지시 2026-12-18 "그림자는 너가 다시 만들어 너무 작위적이니까")
   CSS drop-shadow 두 겹(사방으로 똑같이 번짐) 대신, 실제로 붙인 포스트잇처럼:
   - 윗부분(접착 띠)은 붙어 있어 종이 두께만큼 얇고 진한 선만
   - 아래로 갈수록 종이가 살짝 들떠 그림자가 조금씩 내려오고 넓고 옅어짐
   - 말린 오른쪽 아래 귀퉁이 밑은 가장 많이 들떠 가장 부드럽고 넓게
   - 빛은 위쪽(조금 왼쪽)에서 — 클립 그림자와 같은 방향(오른쪽 아래)
   카드 크기(580 × 424 cu)로 9조각을 그대로 펼친 모양에서 그리므로, 화면에서는 늘리지 않고 한 장으로 깖 (home.css .card::before)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out, out_shade = sys.argv[1], sys.argv[2], sys.argv[3]

# ── 1) 종이 ──
im = Image.open(src).convert('RGBA')
a = np.asarray(im).copy()
A = a[:, :, 3].astype(float)
ys, xs = np.where(A > 8)
box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)
a[:, :, 3] = np.clip((A - 170) / 70 * 255, 0, 255).round().astype(np.uint8)  # 딸려 온 그림자 · 번짐 지움, 종이 끝은 1~2px 부드럽게
im = Image.fromarray(a).crop(box)
R = np.asarray(im)[:, :, 3]
assert R[20:-80, 20:-20].min() == 255, '노트 안쪽에 빈 곳이 있음'
print('box', box, 'size', im.size)
im.save(out, 'WEBP', quality=88, method=6)

# ── 2) 그림자 ──
# 9조각 (home.css .card__paper 와 같게): 그림 조각 경계 · 화면 조각 폭(cu) · 카드 크기(cu)
SL_T, SL_R, SL_B, SL_L = 14, 370, 64, 14
W_T, W_R, W_B, W_L = 7.7, 204.2, 35.3, 7.7
CW, CH = 580, 424
PAD_L, PAD_T, PAD_R, PAD_B = 24, 16, 40, 48       # 그림자가 번질 여백 (cu) — home.css .card::before 와 같게
S = 2.0                                            # 1 cu = 2 px

iw, ih = im.size
alpha = im.getchannel('A')
sx = [0, SL_L, iw - SL_R, iw]; dx = [0, W_L, CW - W_R, CW]
sy = [0, SL_T, ih - SL_B, ih]; dy = [0, W_T, CH - W_B, CH]
px = lambda v: int(round(v * S))
sil = Image.new('L', (px(CW), px(CH)), 0)
for j in range(3):
    for i in range(3):
        piece = alpha.crop((sx[i], sy[j], sx[i + 1], sy[j + 1]))
        w, h = px(dx[i + 1]) - px(dx[i]), px(dy[j + 1]) - px(dy[j])
        sil.paste(piece.resize((w, h), Image.LANCZOS), (px(dx[i]), px(dy[j])))

OW, OH = px(PAD_L + CW + PAD_R), px(PAD_T + CH + PAD_B)
base = Image.new('L', (OW, OH), 0)
base.paste(sil, (px(PAD_L), px(PAD_T)))

# 들뜬 정도 L (0 = 붙어 있음 · 1 = 아래 끝 · 1.7 = 말린 귀퉁이 끝)
yy, xx = np.mgrid[0:OH, 0:OW].astype(float) / S
yy -= PAD_T; xx -= PAD_L                           # 카드 기준 cu
def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)
lift = smooth((yy - CH * 0.18) / (CH * 0.82)) ** 1.3          # 위 18% 는 접착 띠 → 0
d = np.hypot(np.maximum(CW - xx, 0), np.maximum(CH - yy, 0) * 1.6)
lift = lift + 0.7 * (1 - smooth(d / 150))                     # 말린 귀퉁이 쪽

LMAX = 1.7
levels = np.linspace(0, LMAX, 13)
layers = []
for L in levels.tolist():
    off_y, off_x = 0.5 + 7.0 * L, 0.2 + 2.2 * L               # cu
    sigma = 0.6 + 7.5 * L                                     # cu
    op = 0.62 / (1 + 1.25 * L)                                # 멀수록 옅게
    sh = Image.new('L', (OW, OH), 0)
    sh.paste(base, (int(round(off_x * S)), int(round(off_y * S))))
    sh = sh.filter(ImageFilter.GaussianBlur(sigma * S))
    layers.append(np.asarray(sh, float) / 255 * op)
layers = np.stack(layers)
f = np.clip(lift, 0, LMAX) / LMAX * (len(levels) - 1)
k0 = np.floor(f).astype(int).clip(0, len(levels) - 2)
t = f - k0
rows, cols = np.indices((OH, OW))
shade = layers[k0, rows, cols] * (1 - t) + layers[k0 + 1, rows, cols] * t
# 아주 넓고 옅은 그늘 (종이가 빛을 조금 가림) — 아래쪽으로 갈수록
amb = Image.new('L', (OW, OH), 0); amb.paste(base, (px(1.5), px(9)))
amb = np.asarray(amb.filter(ImageFilter.GaussianBlur(20 * S)), float) / 255 * 0.16 * smooth((yy + 10) / CH)
shade = 1 - (1 - shade) * (1 - amb)

out_a = np.clip(shade * 255, 0, 255).round().astype(np.uint8)
rgba = np.zeros((OH, OW, 4), np.uint8)
rgba[:, :, 0], rgba[:, :, 1], rgba[:, :, 2] = 12, 16, 10
rgba[:, :, 3] = out_a
Image.fromarray(rgba).save(out_shade, 'WEBP', quality=90, method=6)
print('shade', (OW, OH), 'max', out_a.max(), 'pad', (PAD_L, PAD_T, PAD_R, PAD_B))
