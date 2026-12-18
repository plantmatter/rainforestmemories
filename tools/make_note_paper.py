"""사진 위 'The Field Book' 카드 종이 = 노란 포스트잇 — 사장님이 주신 포스트잇 사진(배경 투명)으로 만든다 (사장님 지시 2026-12-18).

  python3 tools/make_note_paper.py <포스트잇.webp> assets/img/card-note.webp

- 바깥 투명한 곳만 잘라 냄 · 색 · 결 · 오른쪽 아래 말린 귀퉁이(뒷면 · 옅은 그림자)는 그대로
- 화면에서는 home.css .card__paper 가 9조각(border-image)으로 붙임 — 말린 귀퉁이는 비율 그대로, 가운데만 카드 크기에 맞춰 늘어남
  조각 경계(이 그림 기준): 위 14 · 왼쪽 14 · 오른쪽 370(말린 곳이 x 800 부터) · 아래 64
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
a = np.asarray(im).copy()
A = a[:, :, 3]
ys, xs = np.where(A > 8)
box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)
a[:, :, 3] = np.clip((A.astype(float) - 4) / 244 * 255, 0, 255).round().astype(np.uint8)  # 안쪽(251~254) = 255 · 그림자 · 가장자리 빠짐은 그대로
im = Image.fromarray(a).crop(box)
R = np.asarray(im)[:, :, 3]
assert R[20:-80, 20:-20].min() == 255, '노트 안쪽에 빈 곳이 있음'
print('box', box, 'size', im.size)
im.save(out, 'WEBP', quality=88, method=6)
