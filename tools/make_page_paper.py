"""사진 위 'The Field Book' 종이 = 노란 줄 노트 한 장 (위가 스프링에서 뜯긴 자국) — 사장님이 주신 사진(배경 투명) 원본 그대로 (사장님 지시 2026-12-18 "클립같은거 하지 말고 그냥 이거 원본으로").

  python3 tools/make_page_paper.py <노트.webp> assets/img/card-page.webp assets/img/card-page-shade.webp

1) card-page.webp = 노트 종이 — 바깥 투명한 곳만 잘라 냄. 자르거나 늘리거나 색을 바꾸지 않음 (세로 비율 그대로)
   화면 크기: 가로 432 cu (home.css .card) · 세로는 이 그림 비율대로 → 노트 줄 간격 = 23.42 cu (제목 줄 높이 = 줄 4칸)
2) card-page-shade.webp = 그림자 (사장님 지시 2026-12-18 "그림자는 너가 다시 만들어 너무 작위적이니까")
   CSS drop-shadow(사방으로 똑같이 번짐) 대신 종이가 놓인 모양대로: 위쪽은 거의 붙어 얇게 · 아래로 갈수록 살짝 들떠 넓고 옅게 · 아래 귀퉁이가 조금 더
   빛은 위쪽(조금 왼쪽)에서 → 그림자는 오른쪽 아래 · 여백(왼 24 · 위 16 · 오른 40 · 아래 48 cu)은 home.css .card::before 와 같게
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out, out_shade = sys.argv[1], sys.argv[2], sys.argv[3]

# ── 1) 종이 ──
im = Image.open(src).convert('RGBA')
A = np.asarray(im)[:, :, 3]
ys, xs = np.where(A > 8)
box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)
im = im.crop(box)
print('box', box, 'size', im.size)
im.save(out, 'WEBP', quality=90, method=6)

# ── 2) 그림자 ──
CW = 432                                           # 화면 가로 (cu) — home.css .card 와 같게
CH = CW * im.height / im.width
PAD_L, PAD_T, PAD_R, PAD_B = 24, 16, 40, 48
S = 2.0                                            # 1 cu = 2 px
px = lambda v: int(round(v * S))
sil = im.getchannel('A').resize((px(CW), px(CH)), Image.LANCZOS)
OW, OH = px(PAD_L + CW + PAD_R), px(PAD_T + CH + PAD_B)
base = Image.new('L', (OW, OH), 0)
base.paste(sil, (px(PAD_L), px(PAD_T)))

yy, xx = np.mgrid[0:OH, 0:OW].astype(float) / S
yy -= PAD_T; xx -= PAD_L                           # 종이 기준 cu
def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)
lift = 0.1 + 0.6 * smooth(yy / CH) ** 1.2                       # 위는 거의 붙어 있음 → 아래로 갈수록 들뜸
for cx in (0, CW):                                              # 아래 귀퉁이는 조금 더
    d = np.hypot(xx - cx, (yy - CH) * 1.4)
    lift = lift + 0.3 * (1 - smooth(d / 120))

LMAX = 1.0
levels = np.linspace(0, LMAX, 11)
layers = []
for L in levels.tolist():
    off_y, off_x = 0.5 + 7.0 * L, 0.2 + 2.2 * L                # cu
    sigma = 0.6 + 7.5 * L                                      # cu
    op = 0.62 / (1 + 1.25 * L)                                 # 멀수록 옅게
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
# 아주 넓고 옅은 그늘 — 아래쪽으로 갈수록
amb = Image.new('L', (OW, OH), 0); amb.paste(base, (px(1.5), px(9)))
amb = np.asarray(amb.filter(ImageFilter.GaussianBlur(20 * S)), float) / 255 * 0.16 * smooth((yy + 10) / CH)
shade = 1 - (1 - shade) * (1 - amb)

rgba = np.zeros((OH, OW, 4), np.uint8)
rgba[:, :, 0], rgba[:, :, 1], rgba[:, :, 2] = 12, 16, 10
rgba[:, :, 3] = np.clip(shade * 255, 0, 255).round().astype(np.uint8)
Image.fromarray(rgba).save(out_shade, 'WEBP', quality=90, method=6)
print('page', (CW, round(CH, 1)), 'cu · shade', (OW, OH), 'px · line gap', round(58.6 * CW / im.width, 2), 'cu')
