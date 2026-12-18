"""사진 판 사진 = 필름 사진처럼 (사장님 지시 2026-12-18 "필름 사진처럼 바꿔줘봐" → 쿨(2번)을 적용했다가 "1번 사진으로 적용" = 웜 톤).

  python3 tools/make_film_photo.py <원본 사진.jpg> assets/img/home-photo.jpg          # 웜 (지금 사이트)
  python3 tools/make_film_photo.py <원본 사진.jpg> assets/img/home-photo.jpg cool     # 쿨 (2번 시안)

- 원본(필름 효과 없는 사진)에 한 번만 적용 — 이미 바꾼 home-photo.jpg 에 다시 돌리면 효과가 겹침
- 순서: 노출 올림 → 밝은 잎 가장자리 붉은 번짐(하레이션) → 살짝 퍼지는 빛 · 부드러움
  → 필름 색 → 들린 검정 · 부드러운 어깨 톤 커브 → 그늘 · 밝은 곳 색 나눔
  웜 = 녹색은 올리브 · 노랑 쪽, 밝은 곳 따뜻하게 / 쿨 = 녹색은 청록 쪽, 그늘 청록
  → 아주 약한 색수차 → 가장자리 어둡게 → 필름 입자(중간톤 · 그늘에서 더 보임)
- 입자는 시드 고정이라 같은 원본이면 늘 같은 결과 · 번짐 반경은 2000px 폭 기준으로 크기에 맞춤
- EXIF(위치 정보 포함)는 저장하지 않음 · 색 프로필(sRGB)만 원본에서 이어 붙임
- 필요: numpy · scipy · Pillow
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.interpolate import PchipInterpolator

WARM = dict(
    ev=0.55, halo_th=0.30, halo_col=(1.0, 0.32, 0.10), halo_amt=0.55, bloom=0.06,
    mat=[[0.90, 0.12, -0.02], [0.03, 0.93, 0.04], [0.04, 0.08, 0.88]], sat=0.86,
    master=[(0, 0.065), (0.08, 0.13), (0.22, 0.27), (0.45, 0.48), (0.7, 0.72), (0.9, 0.88), (1, 0.95)],
    r=[(0, 0.0), (0.25, 0.25), (0.6, 0.62), (1, 1.0)],
    b=[(0, 0.035), (0.3, 0.3), (0.7, 0.68), (1, 0.95)],
    sh=(-0.006, 0.010, 0.002), hl=(0.040, 0.016, -0.035),
    vig=0.22, grain=0.030, gsize=1.0)

COOL = dict(
    ev=0.5, halo_th=0.32, halo_col=(1.0, 0.40, 0.18), halo_amt=0.35, bloom=0.05,
    mat=[[0.86, 0.04, 0.10], [0.00, 0.95, 0.05], [-0.03, 0.20, 0.83]], sat=0.88,
    master=[(0, 0.055), (0.08, 0.12), (0.22, 0.26), (0.45, 0.48), (0.7, 0.73), (0.9, 0.9), (1, 0.96)],
    g=[(0, 0.012), (0.3, 0.31), (0.7, 0.71), (1, 0.99)],
    b=[(0, 0.04), (0.3, 0.31), (0.7, 0.69), (1, 0.96)],
    sh=(-0.028, 0.012, 0.026), hl=(0.000, 0.010, 0.012),
    vig=0.2, grain=0.032, gsize=1.0)


def to_lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0, None)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055)


def blur(a, s):
    return np.stack([gaussian_filter(a[..., i], s) for i in range(a.shape[-1])], -1)


def luma(c):
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


def curve(pts):
    p = np.array(pts, dtype=np.float64)
    f = PchipInterpolator(p[:, 0], p[:, 1])
    return lambda v: f(np.clip(v, 0, 1)).astype(np.float32)


def chroma_ab(img, k):
    """렌즈 색수차: R 은 살짝 바깥으로, B 는 안쪽으로."""
    H, W = img.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cy, cx = (H - 1) / 2, (W - 1) / 2
    out = img.copy()
    for ch, s in ((0, 1 - k), (2, 1 + k)):
        out[..., ch] = map_coordinates(img[..., ch], [cy + (yy - cy) * s, cx + (xx - cx) * s], order=1, mode='nearest')
    return out


def grain(shape, seed, size):
    r = np.random.default_rng(seed)

    def octave(s, w):
        mono = gaussian_filter(r.standard_normal(shape[:2]).astype(np.float32), s)
        mono /= mono.std()
        col = np.stack([gaussian_filter(r.standard_normal(shape[:2]).astype(np.float32), s) for _ in range(3)], -1)
        col /= col.std()
        return w * (0.82 * mono[..., None] + 0.18 * col)
    g = octave(0.55 * size, 1.0) + octave(1.3 * size, 0.45)
    return g / g.std()


def develop(x, P, scale=1.0):
    """x: 0~1 sRGB 배열 · scale: 2000px 폭 기준 배율."""
    H, W = x.shape[:2]
    lin = to_lin(x) * 2 ** P['ev']

    L = luma(lin)
    hi = np.clip(L - P['halo_th'], 0, None)[..., None]
    halo = 0.65 * blur(hi, 7 * scale) + 0.35 * blur(hi, 26 * scale)
    lin = lin + halo * np.array(P['halo_col'], np.float32) * P['halo_amt']

    lin = lin * (1 - P['bloom']) + blur(lin, 9 * scale) * P['bloom']
    lin = lin * 0.55 + blur(lin, 0.7) * 0.45

    y = to_srgb(lin)
    y = np.einsum('hwc,dc->hwd', y, np.array(P['mat'], np.float32))
    g = luma(y)[..., None]
    y = g + (y - g) * P['sat']

    y = curve(P['master'])(y)
    for i, k in enumerate('rgb'):
        if k in P:
            y[..., i] = curve(P[k])(y[..., i])

    l = luma(np.clip(y, 0, 1))[..., None]
    y = y + (1 - l) ** 2 * np.array(P['sh'], np.float32) + l ** 2 * np.array(P['hl'], np.float32)

    y = chroma_ab(np.clip(y, 0, 1), 0.0007)

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / np.sqrt(2)
    y = y * (1 - P['vig'] * r ** 2.4)[..., None]

    l = luma(np.clip(y, 0, 1))[..., None]
    amp = P['grain'] * (0.85 + 0.15 * scale) * (0.35 + 0.65 * np.clip(4 * l * (1 - l) * 1.15, 0, 1))
    y = y + grain(y.shape, 7, P['gsize']) * amp
    return (np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)


if __name__ == '__main__':
    src_path, out_path = sys.argv[1], sys.argv[2]
    src = Image.open(src_path)
    x = np.asarray(src.convert('RGB')).astype(np.float32) / 255.0
    tone = {'warm': WARM, 'cool': COOL}[sys.argv[3] if len(sys.argv) > 3 else 'warm']
    im = Image.fromarray(develop(x, tone, src.size[0] / 2000))
    kw = {'icc_profile': src.info['icc_profile']} if 'icc_profile' in src.info else {}
    im.save(out_path, quality=82, optimize=True, progressive=True, **kw)
    print(out_path, im.size)
