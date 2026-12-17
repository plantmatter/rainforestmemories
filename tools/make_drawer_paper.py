"""언어 설정 창(오른쪽에서 열리는 창)의 찢긴 종이 — 사장님이 주신 종이 사진(배경 투명)으로 만든다.

  python3 tools/make_drawer_paper.py <종이.webp> assets/img/drawer-paper.webp

- 사진 위쪽의 찢긴 면(오른쪽 끝 접힌 귀퉁이 포함)을 왼쪽(화면 안쪽)으로 돌려 세움 (반시계 90°)
- 나머지 세 변은 화면 밖으로 이어지게 잘라 냄 → 창 위 · 아래 · 오른쪽은 종이가 꽉 참
- 종이 안쪽 알파(원본 251~253)는 완전히 불투명하게, 가장자리의 부드러운 빠짐은 그대로
- 색 · 결은 손대지 않음
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
a = np.asarray(im).copy()
A = a[:, :, 3].astype(float)
a[:, :, 3] = np.clip((A - 4) / 244 * 255, 0, 255).round().astype(np.uint8)  # 안쪽 = 255 · 바깥 옅은 번짐 = 0
im = Image.fromarray(a).transpose(Image.ROTATE_90)  # 위쪽 찢긴 면 → 왼쪽

BOX = (60, 40, 916, 1496)  # 왼쪽 찢긴 면은 다 넣고, 위 · 아래 · 오른쪽은 종이 안쪽에서 자름
im = im.crop(BOX)
R = np.asarray(im)[:, :, 3]
inner = R[:, 200:]
assert inner.min() >= 200 or (inner < 200).sum() < 50, '잘린 세 변에 빈 곳이 있음'
edge = np.array([np.argmax(row > 128) for row in R])
print('size', im.size, 'torn edge col min/median/max', edge.min(), int(np.median(edge)), edge.max())
im.save(out, 'WEBP', quality=86, method=6)
