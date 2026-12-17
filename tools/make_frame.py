"""수료증 테두리 → 메인 화면 테두리 (흰색 + 투명 가림판)

사장님이 만든 수료증 그림에서 **테두리(덩굴 · 꽃 · 리본)만** 남기고 안쪽 글씨 · 이름 · 서명은 모두 지움.
  python3 tools/make_frame.py <수료증 원본.jpg>
→ assets/img/frame-top.png · frame-mid.png · frame-bot.png
  가운데 높이 SLICE_Y 의 몇 줄(덩굴이 곧게 세로로 지나는 곳)을 frame-mid 로 떼어, 화면에서 세로로 늘려 판 높이를 맞춤.

※ 수료증 원본에는 이름 · 서명이 있으므로 저장소에 올리지 않음 (이 스크립트에 경로만 넘김).
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SLICE_Y = 712      # 원본(2000 × 1427) 기준 — 양옆 덩굴이 세로로 곧게 지나가 늘려도 티가 안 나는 줄
SLICE_H = 4


def main(src):
    L = Image.open(src).convert('L')
    a = np.asarray(L).astype(np.uint8)
    # 어두운 픽셀을 조금 부풀려 이어 붙인 뒤, 왼쪽 세로 막대에서 이어지는 덩어리 = 테두리
    b = Image.fromarray(((a < 236) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))
    ImageDraw.floodfill(b, (155, SLICE_Y), 128)
    frame = np.asarray(b) == 128
    ys, xs = np.where(frame)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    # 진하기 → 투명도 (흰 종이 = 투명 · 검정 = 잉크)
    alpha = np.clip((250.0 - a) / 228.0, 0, 1)
    alpha[~frame] = 0
    alpha = alpha[y0:y1, x0:x1]
    h, w = alpha.shape
    sy = SLICE_Y - y0
    white = lambda hh: Image.new('L', (w, hh), 255)
    def save(arr, name):
        img = Image.merge('LA', [white(arr.shape[0]), Image.fromarray((arr * 255).round().astype(np.uint8))])
        img.save(f'assets/img/{name}', optimize=True)
        print(name, img.size)
    save(alpha[:sy], 'frame-top.png')
    save(alpha[sy:sy + SLICE_H], 'frame-mid.png')
    save(alpha[sy + SLICE_H:], 'frame-bot.png')
    print('bbox', (x0, y0, x1, y1), 'size', (w, h), 'slice at', sy)


if __name__ == '__main__':
    main(sys.argv[1])
