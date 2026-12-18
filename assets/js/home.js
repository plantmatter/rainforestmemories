/* Rainforest Memories — 메인 화면 (포스터)
   · 숫자 줄: 공개된 탐사 수 · 기록한 식물 수 (DB)
   · 크림색 카드: 가장 최근 탐사로 이어짐 — 지역 모양(지도) · 지역 이름 두 줄
   · 스크롤을 내리면 구겨진 카드가 순서대로 펴짐 (받은 사진 다섯 장 · 글씨는 SVG filter 로 주름을 따라 휨) */
(() => {
  const R = window.RM;
  const $ = (s) => document.querySelector(s);

  /* ---------- 언어 설정 (plantmatter.kr 처럼) ----------
     아래 띠 오른쪽 = 지금 언어 'READ IN …' → 누르면 오른쪽에서 창이 열림 → 고르고 [적용하기]
     바꾼 언어는 rm.js 가 기기에 기억 (rm-lang) · 버튼 글씨는 메뉴처럼 세 언어 모두 영어 */
  const LT = {
    ko: { btn: 'Read in Korean', title: '언어 설정', label: '언어 선택', apply: '적용하기', close: '닫기', search: '검색', searchPh: '기록 검색', go: '검색하기',
      login: '로그인', account: '계정', email: '이메일', pw: '비밀번호', signIn: '로그인', signOut: '로그아웃', wait: '확인하는 중…', ok: '로그인했어요.', bad: '이메일 또는 비밀번호가 맞지 않아요.', err: '로그인하지 못했어요. 잠시 후 다시 해 주세요.', out: '로그아웃했어요.' },
    en: { btn: 'Read in English', title: 'Language', label: 'Select language', apply: 'Apply', close: 'Close', search: 'Search', searchPh: 'Search the field notes', go: 'Search',
      login: 'Sign in', account: 'Account', email: 'Email', pw: 'Password', signIn: 'Sign in', signOut: 'Sign out', wait: 'Checking…', ok: 'You are signed in.', bad: 'Wrong email or password.', err: 'Could not sign in. Please try again later.', out: 'You are signed out.' },
    ja: { btn: 'Read in Japanese', title: '言語設定', label: '言語を選択', apply: '適用する', close: '閉じる', search: '検索', searchPh: '記録を検索', go: '検索する',
      login: 'ログイン', account: 'アカウント', email: 'メールアドレス', pw: 'パスワード', signIn: 'ログイン', signOut: 'ログアウト', wait: '確認中…', ok: 'ログインしました。', bad: 'メールアドレスまたはパスワードが正しくありません。', err: 'ログインできませんでした。しばらくしてからもう一度お試しください。', out: 'ログアウトしました。' },
  };
  const drawer = $('#lang-drawer'); const opener = $('[data-lang-open]'); const sel = $('#lang-select');
  const drawLang = () => {
    const L = LT[R.lang] || LT.en;
    $('[data-lang-label]').textContent = L.btn;
    drawer.querySelectorAll('[data-l]').forEach((el) => { el.textContent = L[el.dataset.l]; });
    drawer.querySelector('.drawer__close').setAttribute('aria-label', L.close);
    const sq = $('[data-srch-q]'); if (sq) { sq.placeholder = L.searchPh; sq.setAttribute('aria-label', L.search); $('[data-srch-go]').setAttribute('aria-label', L.go); $('[data-srch-tab]').setAttribute('aria-label', L.search); }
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

  /* ---------- 검색 탭 (사장님 지시 2026-12-18 "누르면 내려오게" → "아니 모션을 적용하라고") ----------
     맨 위 노란 탭을 누르면 tab → o1 → o2 → o3 → card : 탭을 당겨 천이 팽팽하게 내려와 검색 카드가 됨
     다시 탭(이제 카드 아래) · Esc · 바깥을 누르면 card → c1 → c2 → c3 → tab : 천이 뭉치며 올라감 (열 때 · 닫을 때 장면이 다름 · 받은 사진)
     스톱모션처럼 한 장 0.14초 (처음 0.11 → "조금만 더 느리게" 0.16 → "0.14초로") · 움직이는 도중 반대로 누르면 같은 높이의 다른 장면에서 되돌아감
     움직임 줄이기 설정이면 바로 펼치고 접음 */
  let srchClose = () => {}; let lgnClose = () => {};   // 검색 · 로그인은 하나만 열림
  const srch = $('[data-srch]');
  if (srch) {
    const tab = $('[data-srch-tab]'); const q = $('[data-srch-q]');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    // 높이 0(닫힘) ~ 4(열림) · 1 ~ 3 은 내려갈 때 o1 ~ o3 · 올라갈 때 c3 ~ c1 (같은 높이끼리 짝)
    const frame = (p, dir) => (p === 0 ? 'tab' : p === 4 ? 'card' : dir > 0 ? `o${p}` : `c${4 - p}`);
    let pos = 0; let goal = 0; let timer = 0;
    const warm = () => srch.classList.add('is-warm');
    const run = () => {
      if (pos === goal) { if (pos === 4) { srch.classList.add('is-open'); q.focus({ preventScroll: true }); } return; }
      const dir = goal > pos ? 1 : -1;
      pos = still.matches ? goal : pos + dir;
      srch.dataset.f = frame(pos, dir);
      timer = setTimeout(run, 140);
    };
    const go = (open) => {
      warm(); goal = open ? 4 : 0; tab.setAttribute('aria-expanded', String(open)); clearTimeout(timer);
      if (open) lgnClose();
      if (!open) { if (srch.contains(document.activeElement)) tab.focus({ preventScroll: true }); srch.classList.remove('is-open'); }
      run();
    };
    srchClose = () => { if (goal !== 0) go(false); };
    tab.addEventListener('click', () => go(goal !== 4));
    tab.addEventListener('pointerenter', warm); tab.addEventListener('focus', warm);
    addEventListener('load', () => setTimeout(warm, 1500));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && goal === 4) go(false); });
    document.addEventListener('pointerdown', (e) => {
      if (goal === 4 && !e.target.closest('.srch__hit, .srch__form, .srch__tab')) go(false);
    });
    $('#srch-form').addEventListener('submit', (e) => { if (!q.value.trim()) { e.preventDefault(); q.focus(); } });
  }

  /* ---------- 로그인 탭 (사장님 지시 2026-12-18 "노란 포스티잇 옆에 로그인 페이지") ----------
     노란 검색 탭 옆 빨간 탭을 누르면 노트 종이가 위에서 내려옴 — **스톱모션** 한 장 0.14초 (검색과 같게 · 사장님 지시 2026-12-18 "부드럽게 이어주지 말고")
     tab → o1 → o2 → o3 → page · 다시 탭 · Esc · 바깥을 누르면 page → c1 → c2 → c3 → tab (장면 = home.css .lgn[data-f]) · 도중에 반대로 누르면 같은 높이에서 되돌아감
     종이의 두 줄 = 이메일 · 비밀번호 → [로그인 →] = Supabase Auth (rm.js auth) · 로그인돼 있으면 이메일과 [로그아웃 →] */
  const lgn = $('[data-lgn]');
  if (lgn) {
    const ltab = $('[data-lgn-tab]'); const form = $('#lgn-form');
    const em = $('[data-lgn-email]'); const pw = $('[data-lgn-pw]'); const who = $('[data-lgn-who]');
    const btn = $('[data-lgn-go]'); const msg = $('[data-lgn-msg]'); const title = $('[data-lgn-title]');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const frame = (p, dir) => (p === 0 ? 'tab' : p === 4 ? 'page' : dir > 0 ? `o${p}` : `c${4 - p}`);
    let pos = 0; let goal = 0; let timer = 0; let busy = false;
    const L = () => LT[R.lang] || LT.en;
    const warm = () => lgn.classList.add('is-warm');
    const paint = () => {
      const s = R.auth.get(); const l = L();
      em.hidden = !!s; pw.hidden = !!s; who.hidden = !s; who.textContent = s ? s.email || '' : '';
      title.textContent = s ? 'Signed in' : 'Sign in';
      btn.textContent = `${s ? l.signOut : l.signIn} →`;
      em.placeholder = l.email; pw.placeholder = l.pw; em.setAttribute('aria-label', l.email); pw.setAttribute('aria-label', l.pw);
      ltab.setAttribute('aria-label', s ? l.account : l.login);
    };
    const run = () => {
      if (pos === goal) { if (pos === 4) { lgn.classList.add('is-open'); (em.hidden ? btn : em).focus({ preventScroll: true }); } return; }
      const dir = goal > pos ? 1 : -1;
      pos = still.matches ? goal : pos + dir;
      lgn.dataset.f = frame(pos, dir);
      timer = setTimeout(run, 140);
    };
    const setOpen = (want) => {
      warm(); goal = want ? 4 : 0; ltab.setAttribute('aria-expanded', String(want)); clearTimeout(timer);
      if (want) { srchClose(); paint(); msg.textContent = ''; }
      else { if (lgn.contains(document.activeElement)) ltab.focus({ preventScroll: true }); lgn.classList.remove('is-open'); }
      run();
    };
    lgnClose = () => { if (goal !== 0) setOpen(false); };
    paint();
    ltab.addEventListener('click', () => setOpen(goal !== 4));
    ltab.addEventListener('pointerenter', warm); ltab.addEventListener('focus', warm);
    addEventListener('load', () => setTimeout(warm, 1800));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && goal === 4) setOpen(false); });
    document.addEventListener('pointerdown', (e) => {
      if (goal === 4 && !e.target.closest('.lgn__hit, .lgn__form, .lgn__tab')) setOpen(false);
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      const l = L();
      if (R.auth.get()) { busy = true; await R.auth.signOut(); busy = false; paint(); msg.textContent = l.out; em.focus({ preventScroll: true }); return; }
      if (!em.value.trim()) { em.focus(); return; }
      if (!pw.value) { pw.focus(); return; }
      busy = true; btn.disabled = true; msg.textContent = l.wait;
      try {
        await R.auth.signIn(em.value.trim(), pw.value);
        pw.value = ''; paint(); msg.textContent = l.ok; btn.focus({ preventScroll: true });
      } catch (err) {
        msg.textContent = err.status === 400 && err.code !== 'email_not_confirmed' ? l.bad : l.err;
        pw.focus(); pw.select();
      } finally { busy = false; btn.disabled = false; }
    });
  }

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

  /* ---------- 스크롤을 내리면 구겨진 카드가 순서대로 펴짐 (사장님 지시 2026-12-18 "반대로 구겨진거에서 펴지게") ----------
     카드 가운데가 화면 맨 아래(100%)에 왔을 때부터 4(가장 구겨짐) → 3 → 2 → 1 → 카드 가운데가 화면 60% 높이에 오면 0(다 펴짐)
     (사장님 지시 2026-12-18 "여기서 다 펴지게" — 사진 판이 화면을 채우고 카드가 가운데쯤 보일 때는 이미 펴져 있게)
     올리면 거꾸로 다시 구겨짐 · 스크립트가 안 돌면 펴진 카드(0) 그대로 · 스톱모션처럼 장이 뚝뚝 바뀜 (서서히 겹치지 않음 · 사장님 지시 2026-12-18 "너무 부드러워") */
  const card = $('[data-card]');
  if (card) {
    const sheets = [...card.querySelectorAll('.card__sheet')];
    let cur = 0; let ticking = false; let warmed = false;
    const show = (n) => {   // 스톱모션: 서서히 겹치지 않고 그 장만 바로 보임
      if (n === cur) return;
      sheets.forEach((s, i) => s.classList.toggle('is-on', i === n));
      cur = n; card.dataset.crumple = String(n);
    };
    const update = () => {
      ticking = false;
      const vh = innerHeight; const y = scrollY;
      const r = card.getBoundingClientRect(); const mid = r.top + y + r.height / 2;
      const maxS = Math.max(0, document.documentElement.scrollHeight - vh);
      const end = Math.min(maxS, mid - vh * 0.5);
      const start = Math.max(0, Math.min(mid - vh, end - 120));
      if (!warmed && y > start - vh) { warmed = true; [1, 2, 3, 4].forEach((k) => { new Image().src = `/assets/img/crumple-map-${k}.png?v=1`; }); }
      const p = end > start ? Math.min(1, Math.max(0, (y - start) / (end - start))) : 0;
      show(4 - Math.min(4, Math.floor(p * 5)));   // p 0.8 = 카드 가운데가 화면 60% → 다 펴짐
    };
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    update();
  }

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
      card.querySelector('.sr').textContent = `The Field Journal — ${region}`;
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
