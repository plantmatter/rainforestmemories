"""메인 화면 종이 판 = 오래된 카드 종이 — 사장님이 주신 카드 사진(배경 투명)으로 만든다 (사장님 지시 2026-12-18).

  python3 tools/make_main_paper.py <카드.webp> assets/img/main-paper.webp

- 꽉 채우려 하지 말고 확대해서 — 빈 곳(투명 바깥 · 둥근 귀퉁이)이 안 보이게 (사장님 지시 2026-12-18)
  → 왼쪽 · 오른쪽 · 위는 카드 둘레 80px(바랜 가장자리 · 닳은 귀퉁이 · 둥근 귀퉁이)를 잘라 낸 안쪽 종이만
- **아래는 카드의 실제 가장자리까지 그대로** (사장님 지시 2026-12-18 "여기 마감은 종이 질감이 살아있게 · 바로 직전에 준 거 써")
  — 바랜 노란 띠 · 끝의 갈색 선 · 부드럽게 빠지는 끝(알파)이 종이 판 맨 아래가 됨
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
box = (int(xs.min()) - 2 + IN, int(ys.min()) - 2 + IN, int(xs.max()) + 3 - IN, int(ys.max()) + 1)  # 아래는 카드 끝까지
im = im.crop(box)
a = np.asarray(im).copy()
a[:, :, 3] = np.clip((a[:, :, 3].astype(float) - 4) / 244 * 255, 0, 255).round().astype(np.uint8)  # 251~254 → 255 · 끝의 빠짐은 그대로
im = Image.fromarray(a)
assert a[:-3, :, 3].min() == 255, '잘라 낸 안쪽에 빈 곳이 있음'  # 맨 아래 3줄만 카드 끝의 부드러운 빠짐
print('box', box, 'size', im.size)
im.save(out, 'WEBP', quality=88, method=6)
