/* Rainforest Memories — 메인 화면 (포스터)
   · 숫자 줄: 공개된 탐사 수 · 기록한 식물 수 (DB)
   · 찢은 종이 카드: 가장 최근 탐사로 이어짐 — 지역 모양(지도) · 지역 이름 두 줄
   · 카드 아래쪽 찢긴 모양은 매번 같게 (정해 둔 씨앗값으로 만든 들쭉날쭉한 선) */
(() => {
  const R = window.RM;
  const $ = (s) => document.querySelector(s);

  /* ---------- 언어 설정 (plantmatter.kr 처럼) ----------
     아래 띠 오른쪽 = 지금 언어 'READ IN …' → 누르면 오른쪽에서 창이 열림 → 고르고 [적용하기]
     바꾼 언어는 rm.js 가 기기에 기억 (rm-lang) · 버튼 글씨는 메뉴처럼 세 언어 모두 영어 */
  const LT = {
    ko: { btn: 'Read in Korean', title: '언어 설정', label: '언어 선택', apply: '적용하기', close: '닫기' },
    en: { btn: 'Read in English', title: 'Language', label: 'Select language', apply: 'Apply', close: 'Close' },
    ja: { btn: 'Read in Japanese', title: '言語設定', label: '言語を選択', apply: '適用する', close: '閉じる' },
  };
  const drawer = $('#lang-drawer'); const opener = $('[data-lang-open]'); const sel = $('#lang-select');
  const drawLang = () => {
    const L = LT[R.lang] || LT.en;
    $('[data-lang-label]').textContent = L.btn;
    drawer.querySelectorAll('[data-l]').forEach((el) => { el.textContent = L[el.dataset.l]; });
    drawer.querySelector('.drawer__close').setAttribute('aria-label', L.close);
  };
  const setDrawer = (open) => {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    opener.setAttribute('aria-expanded', String(open));
    if (open) { sel.value = R.lang; setTimeout(() => sel.focus(), 250); } else opener.focus();
  };
  opener.addEventListener('click', () => setDrawer(true));
  drawer.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', () => setDrawer(false)));
  $('#lang-form').addEventListener('submit', (e) => { e.preventDefault(); R.setLang(sel.value); setDrawer(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false); });
  drawLang();
  R.onLang(drawLang);

  /* ---------- 카드 지역 이름 칸이 테두리 안에 들어가게 글씨 크기 맞춤 ---------- */
  const fitCap = () => {
    const cap = $('[data-card-cap]'); if (!cap) return;
    cap.style.removeProperty('--cap');
    const base = parseFloat(getComputedStyle(cap).getPropertyValue('--cap')) || 13.5;
    let size = base;
    cap.style.setProperty('--cap', size);
    const room = cap.clientWidth;
    const wide = () => Math.max(...[...cap.children].map((s) => s.scrollWidth));
    while (size > 9 && wide() > room + .5) { size -= .25; cap.style.setProperty('--cap', size); }
  };

  /* ---------- 숫자 · 최근 탐사 ---------- */
  const setCount = (k, n) => { const el = $(`[data-count="${k}"]`); if (el) el.textContent = String(n); };
  R.db('expeditions?select=id,region,region_shape,start_date&visible=eq.true&order=start_date.desc')
    .then((rows) => {
      setCount('exp', rows.length);
      const x = rows[0]; if (!x) return;
      const card = $('[data-card]');
      card.href = `/expedition/?id=${encodeURIComponent(x.id)}`;
      const region = (x.region && (x.region.en || x.region.ko)) || '';
      const parts = region.split(',').map((s) => s.trim()).filter(Boolean);
      const lines = parts.length > 1 ? [`${parts[0]},`, parts.slice(1).join(', ')] : [parts[0] || 'Field notes', R.fmtDate(x.start_date)];
      $('[data-card-cap]').innerHTML = lines.map((s) => `<span>${R.esc(s)}</span>`).join('');
      card.querySelector('.sr').textContent = `The Field Book — ${region}`;
      const map = $('[data-card-map]');
      if (x.region_shape) { map.dataset.map = x.region_shape; R.fillMaps(card); } else map.classList.add('is-logo');
      fitCap();
    })
    .catch(() => { setCount('exp', 0); $('[data-card-map]').classList.add('is-logo'); });
  R.db('plants?select=id&visible=eq.true')
    .then((rows) => setCount('plants', rows.length))
    .catch(() => setCount('plants', 0));

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCap); else fitCap();
  matchMedia('(max-width: 819px)').addEventListener('change', fitCap);
})();
