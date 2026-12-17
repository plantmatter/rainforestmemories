"""메인 화면 종이 판 = 오래된 카드 종이 — 사장님이 주신 카드 사진(배경 투명)으로 만든다 (사장님 지시 2026-12-18).

  python3 tools/make_main_paper.py <카드.webp> assets/img/main-paper.webp

- 카드 둘레(바랜 노란 가장자리 · 닳은 모서리 · 둥근 귀퉁이)까지 그대로 — 바깥 투명한 곳만 잘라 냄
- 색 · 결은 손대지 않음 · 화면에서는 home.css .paper::before 가 9조각(border-image 80)으로 붙임
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
A = np.asarray(im)[:, :, 3]
ys, xs = np.where(A > 8)
box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)
im = im.crop(box)
R = np.asarray(im)[:, :, 3]
assert R[80:-80, 80:-80].min() == 255, '카드 안쪽에 빈 곳이 있음'
print('box', box, 'size', im.size)
im.save(out, 'WEBP', quality=88, method=6)
