"""위 띠 = 올리브색 찢긴 종이 띠 — 사장님이 주신 종이 띠 사진(배경 투명)으로 만든다 (사장님 지시 2026-12-18 · 시안 그대로).

  python3 tools/make_band_paper.py <올리브 띠.webp> assets/img/band-olive.webp

- 시안처럼 180° 돌림 → 사진 위쪽의 완만한 찢긴 면이 띠 아래로 와서 크림색 종이 위에 걸침
- 위쪽(돌린 뒤)의 깊게 찢긴 면과 잘린 양 끝은 화면 밖이라 잘라 냄
- 종이 안쪽 알파(원본 252~253)는 완전히 불투명하게, 가장자리 부드러운 빠짐 · 색 · 결은 그대로
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
a = np.asarray(im).copy()
a[:, :, 3] = np.clip((a[:, :, 3].astype(float) - 4) / 244 * 255, 0, 255).round().astype(np.uint8)
im = Image.fromarray(a).transpose(Image.ROTATE_180)

BOX = (34, 250, 1968, 508)  # 양 끝 잘린 면 · 위쪽 찢긴 면과 그 밝은 섬유(245줄까지) 밖 / 아래 찢긴 면 끝(섬유)까지
im = im.crop(BOX)
R = np.asarray(im)[:, :, 3]
assert R[:214].min() >= 200, '띠 안쪽에 빈 곳이 있음'
print('size', im.size, '— 아래 찢긴 면 높이', im.size[1] - 214, 'px (폭의', round((im.size[1] - 214) / im.size[0] * 100, 2), '%)')
im.save(out, 'WEBP', quality=86, method=6)
