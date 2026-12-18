"""메인 화면 종이 판 = 오래된 카드 종이 — 사장님이 주신 카드 사진(배경 투명)으로 만든다 (사장님 지시 2026-12-18).

  python3 tools/make_main_paper.py <카드.webp> assets/img/main-paper.webp

- 꽉 채우려 하지 말고 확대해서 — 빈 곳(투명 바깥 · 둥근 귀퉁이)이 안 보이게 (사장님 지시 2026-12-18)
  → 카드 둘레 80px(바랜 가장자리 · 닳은 귀퉁이 · 둥근 귀퉁이)를 잘라 낸 안쪽 종이만 씀
- 색 · 결은 손대지 않음 · 화면에서는 home.css .paper 가 비율 그대로 확대해 꽉 채움(cover)
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
A = np.asarray(im)[:, :, 3]
ys, xs = np.where(A > 8)
IN = 80  # 이만큼 안쪽부터는 바랜 색 · 닳은 자국 없음 (가장자리 색 차이가 결의 잡음 수준)
box = (int(xs.min()) - 2 + IN, int(ys.min()) - 2 + IN, int(xs.max()) + 3 - IN, int(ys.max()) + 3 - IN)
im = im.crop(box)
assert np.asarray(im)[:, :, 3].min() == 255, '잘라 낸 안쪽에 빈 곳이 있음'
im = im.convert('RGB')
print('box', box, 'size', im.size)
im.save(out, 'WEBP', quality=88, method=6)
