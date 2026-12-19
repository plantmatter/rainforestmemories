/* Rainforest Memories — 메인 화면 (포스터)
   · 숫자 줄: 공개된 탐사 수 · 기록한 식물 수 (DB)
   · 크림색 카드 'The Field Journal': 가장 최근 탐사로 이어짐 — 세계 지도 (지역 이름은 넣지 않음 · 사장님 지시 2026-12-18)
   · 스크롤을 내리면 구겨진 카드가 순서대로 펴짐 (받은 사진 다섯 장 · 글씨는 SVG filter 로 주름을 따라 휨) */
(() => {
  const R = window.RM;
  const $ = (s) => document.querySelector(s);

  /* ---------- 언어 설정 (plantmatter.kr 처럼) ----------
     아래 띠 오른쪽 = 지금 언어 'READ IN …' → 누르면 오른쪽에서 창이 열림 → 고르고 [적용하기]
     바꾼 언어는 rm.js 가 기기에 기억 (rm-lang) · 버튼 글씨는 메뉴처럼 세 언어 모두 영어 */
  const LT = {
    ko: { btn: 'Read in Korean', title: '언어 설정', label: '언어 선택', apply: '적용하기', close: '닫기', search: '검색', searchPh: '기록 검색', go: '검색하기', searchOpen: '검색창 열기', searchClose: '검색창 닫기',
      login: '로그인', account: '계정', email: '이메일', pw: '비밀번호', signIn: '로그인', signOut: '로그아웃', wait: '확인하는 중…', ok: '로그인했어요.', bad: '이메일 또는 비밀번호가 맞지 않아요.', err: '로그인하지 못했어요. 잠시 후 다시 해 주세요.', out: '로그아웃했어요.' },
    en: { btn: 'Read in English', title: 'Language', label: 'Select language', apply: 'Apply', close: 'Close', search: 'Search', searchPh: 'Search the field notes', go: 'Search', searchOpen: 'Open search', searchClose: 'Close search',
      login: 'Sign in', account: 'Account', email: 'Email', pw: 'Password', signIn: 'Sign in', signOut: 'Sign out', wait: 'Checking…', ok: 'You are signed in.', bad: 'Wrong email or password.', err: 'Could not sign in. Please try again later.', out: 'You are signed out.' },
    ja: { btn: 'Read in Japanese', title: '言語設定', label: '言語を選択', apply: '適用する', close: '閉じる', search: '検索', searchPh: '記録を検索', go: '検索する', searchOpen: '検索を開く', searchClose: '検索を閉じる',
      login: 'ログイン', account: 'アカウント', email: 'メールアドレス', pw: 'パスワード', signIn: 'ログイン', signOut: 'ログアウト', wait: '確認中…', ok: 'ログインしました。', bad: 'メールアドレスまたはパスワードが正しくありません。', err: 'ログインできませんでした。しばらくしてからもう一度お試しください。', out: 'ログアウトしました。' },
  };
  const drawer = $('#lang-drawer'); const opener = $('[data-lang-open]'); const sel = $('#lang-select');
  const drawLang = () => {
    const L = LT[R.lang] || LT.en;
    $('[data-lang-label]').textContent = L.btn;
    drawer.querySelectorAll('[data-l]').forEach((el) => { el.textContent = L[el.dataset.l]; });
    drawer.querySelector('.drawer__close').setAttribute('aria-label', L.close);
    const sq = $('[data-srch-q]'); if (sq) { sq.placeholder = L.searchPh; sq.setAttribute('aria-label', L.search); $('[data-srch-go]').setAttribute('aria-label', L.go); }   // 택 이름(열기 · 닫기)은 아래 검색에서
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

  /* ---------- 검색 = 린넨 (사장님 지시 2026-12-18 "모바일 웹 이거로 각각 변경" — 받은 '린넨 검색창' PC · 모바일 파일의 움직임 그대로) ----------
     맨 위 노란 천 택을 누르거나 아래로 당기면 closed → pull-1 → pull-2 → pull-3 → open : 천이 당겨져 내려와 검색 칸이 됨
     다시 택 · Esc · 바깥을 누르면 open → fold-3 → fold-2 → fold-1 → closed : 천이 접히며 올라감 (장면 = 사장님이 보내 주신 사진 8장씩 · "모바일 이거로 정정" · "PC는 이거로 변경")
     스톱모션: 한 장씩 뚝뚝 (사이를 잇지 않음) · **한 장 0.14초** (사장님 지시 2026-12-18 "한 장 0.14초로" — 받은 파일은 열 때 0.09 · 0.08 · 0.12초 · 닫을 때 0.13 · 0.10 · 0.08초였음)
     움직이는 도중 반대로 누르면 같은 높이의 다른 장면에서 되돌아감 · 택을 끌면 손가락 높이에 가장 가까운 장면까지 한 장씩 따라가고, 놓으면 아래로 끌었으면 열림 · 위로 끌었으면 닫힘
     택 누르는 자리 = 장면마다 사진 속 택 아래 끝 (EDGE · 판 높이의 %) · 움직임 줄이기 설정이면 바로 펼치고 접음 · 검색 · 로그인은 하나만 열림 */
  let srchClose = () => {}; let lgnClose = () => {};
  const srch = $('[data-srch]');
  if (srch) {
    const sheet = srch.querySelector('.field-pull__sheet');
    const pics = {}; sheet.querySelectorAll('picture').forEach((p) => { pics[p.dataset.pose] = p; });
    const grip = $('[data-srch-tab]'); const form = $('#field-search'); const input = $('[data-srch-q]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 819px)');
    // 높이 0(닫힘) ~ 4(열림) · [펼칠 때 장면, 접을 때 장면]
    const POSES = [['closed', 'pull-1', 'pull-2', 'pull-3', 'open'], ['closed', 'fold-1', 'fold-2', 'fold-3', 'open']];
    const HOLD = { closed: 0, 'pull-1': 140, 'pull-2': 140, 'pull-3': 140, open: 0, 'fold-3': 140, 'fold-2': 140, 'fold-1': 140 };   // 장면마다 머무는 시간 (ms)
    const EDGE = {   // 사진 속 택 아래 끝 (판 높이의 % · 사진에서 잰 값 = 받은 파일 값과 같음)
      pc: [[15.43, 35.71, 65.56, 90.31, 98.98], [15.43, 26.15, 54.59, 83.93, 98.98]],
      mo: [[10.65, 32.04, 63.43, 89.54, 98.61], [10.65, 21.94, 51.85, 82.78, 98.61]],
    };
    const stops = (folding) => EDGE[mobile.matches ? 'mo' : 'pc'][folding];
    let warmed = false;
    const warm = () => {   // 닫힌 장면 말고는 택에 손이 가면(또는 페이지가 다 뜨고 1.5초 뒤) 받아 둠
      if (warmed) return; warmed = true;
      sheet.querySelectorAll('source[data-srcset]').forEach((so) => { so.srcset = so.dataset.srcset; so.removeAttribute('data-srcset'); });
      sheet.querySelectorAll('img[data-src]').forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); if (im.decode) im.decode().catch(() => {}); });
    };
    let direction = 0; let hold = 0; let cur = pics.closed;
    let index = 0; let target = 0; let goal = 0; let open = false; let timer = 0; let drag = null;
    let focusAtEnd = false; let ignoreClick = false; let lastChange = -Infinity;
    const label = () => { const l = LT[R.lang] || LT.en; grip.setAttribute('aria-label', open ? l.searchClose : l.searchOpen); };
    const show = (i) => {
      index = i;
      const pose = POSES[direction][i]; const p = pics[pose];
      if (p !== cur) { cur.classList.remove('is-on'); p.classList.add('is-on'); cur = p; }
      hold = HOLD[pose];
      sheet.style.setProperty('--edge', `${stops(direction)[i]}%`);
    };
    const active = (on) => { form.inert = !on; srch.toggleAttribute('data-open', on); };
    const finish = () => {
      const next = index === 4; const changed = open !== next;
      open = next; active(open);
      grip.setAttribute('aria-expanded', String(open)); label();
      if (focusAtEnd) (open ? input : grip).focus({ preventScroll: true });
      if (changed) srch.dispatchEvent(new CustomEvent('field-toggle', { detail: { open } }));
    };
    const pause = () => { clearTimeout(timer); timer = 0; };
    const advance = () => {   // 한 번에 한 장씩만 (빨리 끌어도)
      timer = 0;
      if (reduced.matches) show(goal);
      if (index !== goal) {
        const remaining = hold - (performance.now() - lastChange);
        if (remaining > 0.5) { timer = setTimeout(advance, Math.ceil(remaining)); return; }
        direction = Number(goal < index);
        show(index + Math.sign(goal - index));
        lastChange = performance.now();
      }
      if (index !== goal) timer = setTimeout(advance, hold);
      else if (!drag) finish();
    };
    const settle = (to, focus = true) => {
      pause(); target = goal = to; focusAtEnd = focus;
      if (target) { warm(); lgnClose(); } else input.blur();
      active(false); advance();
    };
    srchClose = () => { if (target || index) settle(0, false); };
    grip.addEventListener('pointerdown', (e) => {
      warm();
      if (e.button !== 0 || drag) return;
      pause(); ignoreClick = false;
      drag = { id: e.pointerId, y: e.clientY, initial: stops(direction)[index], h: sheet.getBoundingClientRect().height, moved: false };
      grip.setPointerCapture(e.pointerId);
    });
    grip.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const delta = e.clientY - drag.y;
      if (!drag.moved && Math.abs(delta) < 9) return;
      drag.moved = true;
      if (reduced.matches) return;
      const levels = stops(+(delta < 0));
      const pos = drag.initial + 100 * delta / drag.h;
      goal = levels.reduce((best, y, i) => (Math.abs(y - pos) < Math.abs(levels[best] - pos) ? i : best), 0);
      if (goal) lgnClose();
      active(false);
      if (!timer) advance();
    });
    const release = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = e.clientY - drag.y; const { moved } = drag;
      drag = null;
      if (e.type !== 'pointerup') { settle(target, false); return; }
      if (moved || Math.abs(dy) >= 9) { ignoreClick = true; settle(Math.abs(dy) < 9 ? target : dy > 0 ? 4 : 0); }
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => grip.addEventListener(n, release));
    grip.addEventListener('click', (e) => {
      if (ignoreClick && e.detail !== 0) { ignoreClick = false; return; }
      settle(target === 4 ? 0 : 4);
    });
    grip.addEventListener('pointerenter', warm); grip.addEventListener('focus', warm);
    addEventListener('load', () => setTimeout(warm, 1500));
    document.addEventListener('keydown', (e) => {
      if ((target || index || drag) && e.key === 'Escape') { e.preventDefault(); ignoreClick = !!drag; drag = null; settle(0); }
    });
    document.addEventListener('pointerdown', (e) => { if (target && !srch.contains(e.target) && !drag) settle(0, false); });
    form.addEventListener('submit', (e) => {   // 검색 결과 화면(/search/?q=…)은 아직 없음
      e.preventDefault();
      const query = input.value.trim();
      if (!query) { input.focus(); return; }
      srch.dispatchEvent(new CustomEvent('field-search', { bubbles: true, detail: { query } }));
      location.href = `/search/?q=${encodeURIComponent(query)}`;
    });
    reduced.addEventListener('change', () => { if (!drag) settle(target, false); });
    mobile.addEventListener('change', () => sheet.style.setProperty('--edge', `${stops(direction)[index]}%`));
    R.onLang(label);
    show(0); active(false); label();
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

  /* ---------- 명함 케이스 (사장님 지시 2026-12-19 "이거는 어디로 배치할까?" → 사진 판 카드 옆 · "크기 좀 더 있게") ----------
     받은 '책방의 게코 · 철제 명함 케이스' 파일의 움직임 그대로 — 케이스를 누르면 명함이 아래로 나옴 (닫혀 있을 때는 판이 조금 크게 · 나오면 원래 크기)
     다시 케이스를 누르거나 Esc = 명함이 들어감 (연락처 면이면 먼저 앞면으로 뒤집고) · 명함 · [연락처 보기] = 뒤집기 · [크게 보기] = 화면 가운데 큰 명함
     **스톱모션 한 장 0.14초** (검색 · 로그인과 같게) · 움직임 줄이기 설정이면 바로 · 그림은 화면 가까이 오면 받음 */
  const nc = $('[data-nc]');
  if (nc) {
    const NC = {
      ko: { group: '책방의 게코 명함 케이스', hint: '케이스를 눌러 명함을 꺼내세요', take: '명함 꺼내기', put: '명함 넣기', front: '책방의 게코 명함 앞면 · 눌러서 연락처 보기', back: '연락처 면 · 눌러서 앞면 보기',
        toFront: '명함 앞면 보기', contact: '연락처 보기', seeFront: '앞면 보기', zoom: '크게 보기', reader: '명함 크게 보기', close: '닫기' },
      en: { group: 'Gecko in the Library business card case', hint: 'Tap the case to take out the card', take: 'Take out the card', put: 'Put the card back', front: 'Gecko in the Library card, front · tap to see contact details', back: 'Contact side · tap to see the front',
        toFront: 'See the front of the card', contact: 'See contact', seeFront: 'See front', zoom: 'View larger', reader: 'Business card, larger', close: 'Close' },
      ja: { group: 'Gecko in the Library 名刺ケース', hint: 'ケースを押して名刺を取り出してください', take: '名刺を取り出す', put: '名刺をしまう', front: 'Gecko in the Library 名刺の表面・押すと連絡先', back: '連絡先の面・押すと表面',
        toFront: '名刺の表面を見る', contact: '連絡先を見る', seeFront: '表面を見る', zoom: '大きく見る', reader: '名刺を大きく見る', close: '閉じる' },
    };
    const T = () => NC[R.lang] || NC.en;
    const q = (s) => nc.querySelector(s);
    const cover = q('.nc__cover'); const card = q('.nc__card'); const flip = q('.nc__flip'); const reader = q('.nc__reader'); const large = q('.nc__large');
    const zoom = q('[data-zoom]'); const other = q('[data-other]'); const turn = q('[data-turn]'); const dismiss = q('[data-dismiss]'); const hint = q('.nc__hint span');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const STEP = 140;   // 한 장 0.14초
    let pos = 0; let side = 0; let timer = 0; let target = false; let turning = false;
    // 장면 0(들어 있음) ~ 4(다 나옴): [명함이 나온 정도 %, 케이스 기울기, 케이스 크기, 명함 기울기] — 꺼낼 때 · 넣을 때 다름
    const OUT = [[0, 0, 0, 0], [10, 0, .985, 0], [40, -.3, 1, 1], [85, -.6, 1, .4], [105.5, 0, 1, 0]];
    const BACK = [[0, 0, 1, 0], [15, .15, 1, -.4], [51, .55, 1, -.6], [90, .35, .991, 0], OUT[4]];
    const prop = (k, v) => nc.style.setProperty(`--${k}`, v);
    const words = () => {
      const t = T();
      nc.setAttribute('aria-label', t.group); reader.setAttribute('aria-label', t.reader);
      cover.setAttribute('aria-label', target ? t.put : t.take);
      flip.setAttribute('aria-label', side ? t.toFront : t.front);
      large.setAttribute('aria-label', side ? t.back : t.front);
      other.textContent = side ? t.seeFront : t.contact; turn.textContent = side ? t.seeFront : t.contact;
      zoom.textContent = t.zoom; dismiss.textContent = t.close;
      if (!nc.hasAttribute('data-moving')) hint.textContent = pos ? '' : t.hint;
    };
    const pose = (i) => {
      const [rise, lean, depth, tilt] = (target ? OUT : BACK)[i];
      pos = i; card.hidden = i === 0;
      prop('rise', `${rise}%`); prop('lean', `${lean}deg`); prop('tilt', `${tilt}deg`); prop('depth', depth || 1);
      prop('push', i === 1 && target ? '2.7%' : i === 3 && !target ? '2.6%' : '0%');   // 꺼낼 때 · 넣을 때 위 꼭지가 눌림
      const mix = 1 - rise / 105.5; prop('raise', `${10 * mix}%`); prop('zoom', 1 + 0.21 * mix);
      prop('hint', i === 4 ? '43%' : '0%');
    };
    const face = (n, yaw = 0, light = 1) => {
      side = n; nc.dataset.side = String(n);
      prop('yaw', `${yaw}deg`); prop('luma', light);
      words();
    };
    const state = (busy) => {
      nc.toggleAttribute('data-moving', busy); card.inert = busy || pos !== 4;
      zoom.hidden = turn.hidden = busy || pos !== 4;
      cover.setAttribute('aria-expanded', String(target));
      words();
    };
    const turnCard = (done, focus = false) => {   // 뒤집기 = 네 장 (옆으로 돌아가며 어두워졌다 반대 면)
      if (turning || pos !== 4 || !target) return;
      clearTimeout(timer); turning = true; state(true);
      const s = side; const sign = s ? -1 : 1;
      const motions = [[s, 48, 0.93], [s, 87, 0.66], [1 - s, -54, 0.87], [1 - s, 0, 1]];
      let f = reduced.matches ? 3 : 0;
      const update = () => {
        const [n, deg, l] = motions[f]; face(n, sign * deg, l);
        if (++f < 4) { timer = setTimeout(update, STEP); return; }
        turning = false; state(false);
        if (done) done(); else if (focus) flip.focus({ preventScroll: true });
      };
      update();
    };
    const move = (want, focus = false) => {
      if (!want && pos === 4 && side && !turning && !reduced.matches) { turnCard(() => move(false, focus)); return; }
      clearTimeout(timer); turning = false; target = want; face(0); state(true);
      const end = want ? 4 : 0;
      const advance = () => {
        if (pos !== end) pose(reduced.matches ? end : pos + Math.sign(end - pos));
        if (pos !== end) { timer = setTimeout(advance, STEP); return; }
        state(false);
        if (focus) (want ? flip : cover).focus({ preventScroll: true });
      };
      advance();
    };
    cover.addEventListener('click', (e) => move(!target, e.detail === 0));
    flip.addEventListener('click', (e) => turnCard(null, e.detail === 0));
    turn.addEventListener('click', (e) => turnCard(null, e.detail === 0));
    zoom.addEventListener('click', () => { if (pos === 4 && !turning) reader.showModal(); });
    other.addEventListener('click', () => turnCard(null, false));
    large.addEventListener('click', () => turnCard(null, false));
    dismiss.addEventListener('click', () => reader.close());
    reader.addEventListener('click', (e) => { if (e.target === reader) reader.close(); });
    document.addEventListener('keydown', (e) => {
      if (reader.open) { if (e.key === 'Escape') { e.preventDefault(); reader.close(); } return; }
      if (e.key === 'Escape' && target) move(false, nc.contains(document.activeElement));
    });
    // 그림은 화면 가까이 오면 받음 (케이스 1MB · 앞면 0.6MB · 연락처 면 0.3MB)
    const near = () => nc.classList.add('is-near');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { near(); io.disconnect(); } }, { rootMargin: '600px 0px' });
      io.observe(nc);
    } else near();
    R.onLang(words);
    pose(0); face(0); state(false);
  }

  /* ---------- 숫자 · 최근 탐사 ---------- */
  const setCount = (k, n) => { const el = $(`[data-count="${k}"]`); if (el) el.textContent = String(n); };
  R.db('expeditions?select=id,region,start_date&visible=eq.true&order=start_date.desc')
    .then((rows) => {
      setCount('exp', rows.length);
      const x = rows[0]; if (!x) return;
      const card = $('[data-card]');
      card.href = `/expedition/?id=${encodeURIComponent(x.id)}`;
      const region = (x.region && (x.region.en || x.region.ko)) || '';
      if (region) card.querySelector('.sr').textContent = `The Field Journal — ${region}`;   // 화면 읽기용으로만
    })
    .catch(() => setCount('exp', 0));
  R.db('plants?select=id&visible=eq.true')
    .then((rows) => setCount('plants', rows.length))
    .catch(() => setCount('plants', 0));

  R.fillMaps($('[data-card]') || document);   // 카드 세계 지도 (DB 와 상관없이 늘 세계 지도)
})();
