"""메인 화면 종이 판 = 오래된 카드 종이 — 사장님이 주신 카드 사진(배경 투명)으로 만든다 (사장님 지시 2026-12-18).

  python3 tools/make_main_paper.py <카드.webp> assets/img/main-paper.webp

- 꽉 채우려 하지 말고 확대해서 — 빈 곳(투명 바깥 · 둥근 귀퉁이)이 안 보이게 (사장님 지시 2026-12-18)
  → 왼쪽 · 오른쪽 · 위는 카드 둘레 80px(바랜 가장자리 · 닳은 귀퉁이 · 둥근 귀퉁이)를 잘라 낸 안쪽 종이만
- **아래는 카드의 실제 가장자리까지 그대로** (사장님 지시 2026-12-18 "여기 마감은 종이 질감이 살아있게 · 바로 직전에 준 거 써")
  — 바랜 노란 띠 · 끝의 갈색 선이 종이 판 맨 아래가 됨 (그 아래 반투명 줄은 버려 뒤의 카키가 비치지 않게)
- 색 · 결은 손대지 않음 · 화면에서는 home.css .paper 가 비율 그대로 확대해 꽉 채우고(cover) 아래 끝을 맞춤
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
A = np.asarray(im)[:, :, 3]
ys, xs = np.where(A > 8)
IN = 80  # 이만큼 안쪽부터는 바랜 색 · 닳은 자국 없음 (가장자리 색 차이가 결의 잡음 수준)
# 아래는 카드 끝의 갈색 선까지 — 그 아래 반투명 줄은 버림 (뒤의 카키가 가는 선으로 비치지 않게 · 사장님 지시 2026-12-18)
A2 = np.asarray(im)[:, :, 3]
rows = [y for y in range(A2.shape[0]) if (A2[y, 180:-180] >= 128).all()]
box = (int(xs.min()) - 2 + IN, int(ys.min()) - 2 + IN, int(xs.max()) + 3 - IN, rows[-1] + 1)
im = im.crop(box)
assert np.asarray(im)[:, :, 3].min() >= 128, '잘라 낸 안쪽에 빈 곳이 있음'
im = im.convert('RGB')  # 완전히 불투명
print('box', box, 'size', im.size)
im.save(out, 'WEBP', quality=88, method=6)
