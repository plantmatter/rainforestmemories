"""메인 화면 나무 액자 틀 만들기 (python3 tools/make_wood.py — numpy · Pillow)
   사장님 수료증 액자(진한 호두나무색 몰딩)처럼: 바깥 넓은 둥근 면 → 좁은 홈 → 작은 구슬 → 안쪽 비탈 → 종이 쪽 턱
   네 변을 45° 로 맞붙인 틀 한 장을 그림 → CSS border-image 로 종이 판 둘레에 씀 (가운데는 버림)
   assets/img/wood-frame.jpg    : PC (틀 바깥 1360 × 1072 단위 · 나무 폭 80 단위)
   assets/img/wood-frame-m.jpg  : 모바일 (틀 바깥 656 × 852 단위 · 나무 폭 28 단위)
   빛은 왼쪽 위에서 — 위 · 왼쪽 변이 조금 밝고, 종이에 지는 그림자는 CSS (inset box-shadow)"""
import sys
import numpy as np
from PIL import Image

# ---- 나무 색 (사진의 나무를 보통 빛으로 본 색) ----
DARK = np.array([28, 16, 12], np.float32)
LIGHT = np.array([80, 45, 33], np.float32)


def lin(c):
    c = c / 255.0
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055) * 255


def profile(n):
    """몰딩 단면 높이 h(t) — t 0 = 바깥 끝, 1 = 종이 쪽 (높이는 나무 폭 대비 0 ~ 1)"""
    t = (np.arange(n) + .5) / n
    h = np.zeros(n)
    def seg(a, b):
        m = (t >= a) & (t < b)
        return m, (t[m] - a) / (b - a)
    m, u = seg(0, .05)          # 바깥 모서리 둥글게
    h[m] = .5 + .28 * np.sin(u * np.pi / 2)
    m, u = seg(.05, .55)        # 넓은 둥근 면 (바깥쪽 1/3 쯤이 가장 높은 활 모양)
    v = (u - .36) / .64 * (u >= .36) + (u - .36) / .36 * (u < .36)
    h[m] = 1 - .22 * v ** 2 * (u < .36) - .42 * v ** 2 * (u >= .36)
    m, u = seg(.55, .615)       # 홈 (오목하게 내려감)
    h[m] = .58 + .18 * (1 - np.sqrt(np.clip(1 - (1 - u) ** 2, 0, 1)))
    m, u = seg(.615, .69)       # 작은 구슬
    h[m] = .58 + .09 * np.sqrt(np.clip(1 - (2 * u - 1) ** 2, 0, 1))
    m, u = seg(.69, .94)        # 안쪽 비탈 (살짝 오목)
    h[m] = .58 - .16 * u + .03 * np.sin(u * np.pi)
    m, u = seg(.94, 1.01)       # 종이 쪽 턱 (둥글게 떨어짐)
    h[m] = .42 - .2 * (1 - np.cos(u * np.pi / 2))
    # 모서리가 칼같이 꺾이지 않게 아주 조금 다듬음
    k = max(1, n // 160)
    if k > 1:
        ker = np.ones(k) / k
        h = np.convolve(np.pad(h, k, mode='edge'), ker, mode='same')[k:-k]
    return h


def filtered(rng, shape, s_across, s_along):
    """흰 잡음을 결 방향으로 길게 흐림 (FFT · 가우스) → 평균 0 · 표준편차 1"""
    a = rng.normal(0, 1, shape).astype(np.float32)
    fy = np.fft.fftfreq(shape[0])[:, None]
    fx = np.fft.rfftfreq(shape[1])[None, :]
    g = np.exp(-2 * np.pi ** 2 * ((fy * s_across) ** 2 + (fx * s_along) ** 2))
    b = np.fft.irfft2(np.fft.rfft2(a) * g, s=shape).astype(np.float32)
    return (b - b.mean()) / (b.std() + 1e-6)


def grain_strip(rng, B, L, px):
    """한 변의 나무 결 (B 폭 × L 길이) → 0 ~ 1 밝기 + 결 사이 작은 물관(어두운 줄)"""
    sc = px / 2.0                                   # PC 2 화소 / 단위 기준
    fine = filtered(rng, (B, L), max(.55, .9 * sc), 26 * sc)      # 가는 결
    mid = filtered(rng, (B, L), 4 * sc, 160 * sc)                 # 넓은 결
    pore = filtered(rng, (B, L), max(.5, .6 * sc), 22 * sc)       # 물관 (가늘고 긴 어두운 줄 · 점처럼 보이지 않게)
    # 산 모양 무늬 (판재 결): 길이 방향으로 천천히 흔들리는 줄
    wob = filtered(rng, (1, L), 1, 220 * sc)[0] * .9 + filtered(rng, (1, L), 1, 60 * sc)[0] * .25
    s = np.arange(B, dtype=np.float32)[:, None] / (B * .23)
    ph = s + wob[None, :]
    fig = .5 + .5 * np.cos(2 * np.pi * ph)
    fig = fig ** 3                                   # 좁은 어두운 띠
    g = .5 + .09 * fine + .08 * mid - .1 * fig
    g -= .08 * np.clip((pore - 1.6) / 1.0, 0, 1)
    return np.clip(g, 0, 1), np.clip((pore - 1.6) / 1.0, 0, 1)


def build(Wu, Hu, Bu, px, seed, out, q=86):
    rng = np.random.default_rng(seed)
    W, H, B = int(round(Wu * px)), int(round(Hu * px)), int(round(Bu * px))
    depth = .42                                      # 몰딩 높이 / 폭
    h = profile(B)
    dh = np.gradient(h) * B * depth                  # 화소당 높이 변화 (같은 화소 단위)
    hp = h * B * depth
    L = np.array([-.42, -.62, .66]); L /= np.linalg.norm(L)       # 왼쪽 위에서 오는 빛
    Hh = L + np.array([0, 0, 1.]); Hh /= np.linalg.norm(Hh)
    # 오목한 곳 (홈 · 턱 아래) 조금 어둡게: 넓게 흐린 높이보다 낮은 만큼
    wide = np.convolve(np.pad(hp, B // 6, mode='edge'), np.ones(B // 6 * 2 + 1) / (B // 6 * 2 + 1), mode='same')[B // 6:-(B // 6)]
    ao = 1 - np.clip((wide - hp) / (B * depth * .12), 0, 1) * .45

    sides = {  # 바깥 → 안쪽 방향 (화면 좌표, y 아래)
        'top': (0, 1), 'bot': (0, -1), 'left': (1, 0), 'right': (-1, 0)}
    col = np.zeros((H, W, 3), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.stack([yy, H - 1 - yy, xx, W - 1 - xx])                # 위 · 아래 · 왼 · 오른 끝까지 거리
    side = np.argmin(d, 0)
    dmin = np.min(d, 0)
    srt = np.sort(d, 0)
    seam = np.exp(-((srt[1] - srt[0]) / .75) ** 2) * (dmin < B)  # 45° 이음매 (가는 어두운 선)
    band = dmin < B
    for i, (name, (ax, ay)) in enumerate(sides.items()):
        m = band & (side == i)
        s = dmin[m]
        along = (xx[m] if name in ('top', 'bot') else yy[m])
        Ls = W if name in ('top', 'bot') else H
        g, pores = grain_strip(rng, B, Ls, px)
        gv = g[s, along]
        pv = pores[s, along]
        alb = lin(DARK + (LIGHT - DARK) * gv[:, None])
        # 면의 기울기 → 법선
        sl = dh[s]
        n = np.stack([-sl * ax, -sl * ay, np.ones_like(sl)], 1)
        n /= np.linalg.norm(n, axis=1, keepdims=True)
        diff = np.clip(n @ L, 0, 1)
        # 단면을 따라 그림자 (빛이 단면 방향으로 들어오는 만큼)
        la = L[0] * ax + L[1] * ay
        sh = np.ones(B)
        if abs(la) > 1e-3:
            step = 1 if la < 0 else -1               # 빛 쪽으로 (단면 좌표가 줄거나 늘어남)
            rise = L[2] / abs(la)
            for j in range(B):
                k = np.arange(j + step, -1 if step < 0 else B, step)
                if len(k):
                    over = hp[k] - (hp[j] + np.abs(k - j) * rise)
                    sh[j] = 1 - np.clip(over.max() / (B * .02), 0, 1)
        shv = .35 + .65 * sh[s]
        spec = np.clip(n @ Hh, 0, 1) ** 28 * .22 * (1 - .7 * pv)
        c = alb * (.26 * ao[s, None] + 1.15 * diff[:, None] * shv[:, None]) + (spec * shv)[:, None] * np.array([1, .82, .7])
        col[m] = c
    out_rgb = srgb(col)
    out_rgb *= (1 - .45 * seam)[..., None]
    out_rgb[~band] = srgb(lin(DARK + (LIGHT - DARK) * .45))          # 가운데 (버림 · 압축 잘 되게)
    Image.fromarray(np.clip(out_rgb, 0, 255).astype(np.uint8)).save(out, quality=q, optimize=True, progressive=True)
    print(out, W, 'x', H, 'slice', B)


if __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    build(1360, 1072, 80, 2.0, 20261217, f'{root}/assets/img/wood-frame.jpg')
    build(656, 852, 28, 1.8, 20261218, f'{root}/assets/img/wood-frame-m.jpg')
