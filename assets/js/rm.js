/* Rainforest Memories — 모든 페이지 공통
   언어(ko · en · ja) · 머리 · 바닥 · DB 읽기 · 학명 표기 · 지역 지도 · 날짜 · 사진 주소 */
(() => {
  const SB_URL = 'https://xalkwawbdusqrdrrqjsm.supabase.co';
  const SB_KEY = 'sb_publishable_vaVb-0F3T8giPmquwAWNUA_e3RLjhOT';   // 공개 키 (누구나 읽기 · 쓰기는 RLS 가 막음)

  const LANGS = ['ko', 'en', 'ja'];
  const I18N = {
    ko: {
      navExp: '탐사', navPlants: '식물', navAbout: '소개',
      tagline: '열대우림을 걸으며 만난 식물과 숲의 기록',
      latest: '최근 탐사', expeditions: '탐사', allPlants: '모든 식물', plants: '식물',
      plantsMet: '만난 식물', journal: '탐사 일지', env: '현장 환경', photos: '사진',
      days: (n) => `${n}일`, species: (n) => `${n}종`, records: (n) => `기록 ${n}건`,
      elevation: '고도', temp: '기온', humidity: '습도', light: '빛', ph: 'pH', substrate: '바닥', time: '시각', plant: '식물',
      habitat: '서식', seenAt: '만난 곳', family: '과',
      day: (n) => `DAY ${n}`,
      regionOnly: '희귀 식물을 지키기 위해 위치는 지역까지만 공개해요.',
      back: '모든 탐사', prev: '이전 탐사', next: '다음 탐사',
      empty: '아직 올린 기록이 없어요.', notFound: '찾는 기록이 없어요.', loadFail: '기록을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.',
      search: '이름으로 찾기',
      intro: '열대우림을 걸으며 만난 식물과 숲의 기록이에요. 탐사마다 날짜별 일지와 사진, 만난 식물, 그곳의 고도, 기온 및 습도를 함께 남겨요.',
      bandBody: '같은 식물을 여러 탐사에서 만나면 식물 페이지에 기록이 모여요. 희귀 식물을 지키기 위해 발견 위치는 지역까지만 공개해요.',
      firstSeen: '처음 만난 날', lastSeen: '마지막 기록', records2: '기록',
      aboutTitle: '소개',
      aboutBody: 'Rainforest Memories는 열대우림을 다니며 만난 식물과 숲의 기록을 모아 두는 개인 아카이브예요.\n\n탐사마다 날짜별 일지와 사진, 만난 식물, 그곳의 고도 · 기온 · 습도 같은 현장 환경을 함께 남겨요. 같은 식물을 여러 탐사에서 만나면 식물 페이지에 기록이 모여요.\n\n희귀 식물을 채집과 도굴로부터 지키기 위해 발견 위치는 지역까지만 공개해요. 사진의 위치 정보도 지우고 올려요.',
    },
    en: {
      navExp: 'Expeditions', navPlants: 'Plants', navAbout: 'About',
      tagline: 'Plants and forests met on the way through the rainforest',
      latest: 'Latest expedition', expeditions: 'Expeditions', allPlants: 'All plants', plants: 'Plants',
      plantsMet: 'Plants met', journal: 'Field journal', env: 'Field conditions', photos: 'Photos',
      days: (n) => `${n} ${n === 1 ? 'day' : 'days'}`, species: (n) => `${n} species`, records: (n) => `${n} ${n === 1 ? 'record' : 'records'}`,
      elevation: 'Elevation', temp: 'Temp.', humidity: 'Humidity', light: 'Light', ph: 'pH', substrate: 'Substrate', time: 'Time', plant: 'Plant',
      habitat: 'Habitat', seenAt: 'Seen in', family: 'Family',
      day: (n) => `DAY ${n}`,
      regionOnly: 'To protect rare plants, locations are shown only down to the region.',
      back: 'All expeditions', prev: 'Previous', next: 'Next',
      empty: 'Nothing here yet.', notFound: 'This record could not be found.', loadFail: 'Could not load the records. Please try again shortly.',
      search: 'Search by name',
      intro: 'A record of plants and forests met on the way through the rainforest. Each expedition keeps a day-by-day journal and photos, the plants met, and the elevation, temperature and humidity where they grew.',
      bandBody: 'When the same plant turns up on several expeditions, its records gather on the plant’s own page. To protect rare plants, locations are shown only down to the region.',
      firstSeen: 'First seen', lastSeen: 'Last record', records2: 'Records',
      aboutTitle: 'About',
      aboutBody: 'Rainforest Memories is a personal archive of plants and forests met on rainforest expeditions.\n\nEach expedition keeps a day-by-day journal and photos, the plants met, and the field conditions where they grew: elevation, temperature, humidity and more. When the same plant turns up on several expeditions, its records gather on the plant’s own page.\n\nTo protect rare plants from collecting and poaching, locations are shown only down to the region, and location data is removed from photos before they are posted.',
    },
    ja: {
      navExp: '探査', navPlants: '植物', navAbout: '紹介',
      tagline: '熱帯雨林を歩いて出会った植物と森の記録',
      latest: '最近の探査', expeditions: '探査', allPlants: 'すべての植物', plants: '植物',
      plantsMet: '出会った植物', journal: '探査日誌', env: '現地の環境', photos: '写真',
      days: (n) => `${n}日間`, species: (n) => `${n}種`, records: (n) => `記録 ${n}件`,
      elevation: '標高', temp: '気温', humidity: '湿度', light: '光', ph: 'pH', substrate: '基質', time: '時刻', plant: '植物',
      habitat: '生育環境', seenAt: '出会った場所', family: '科',
      day: (n) => `DAY ${n}`,
      regionOnly: '希少な植物を守るため、場所は地域までの公開としています。',
      back: 'すべての探査', prev: '前の探査', next: '次の探査',
      empty: 'まだ記録がありません。', notFound: 'お探しの記録が見つかりません。', loadFail: '記録を読み込めませんでした。しばらくしてからもう一度開いてください。',
      search: '名前で探す',
      intro: '熱帯雨林を歩いて出会った植物と森の記録です。探査ごとに日付別の日誌と写真、出会った植物、そしてその場所の標高、気温および湿度を残します。',
      bandBody: '同じ植物に複数の探査で出会うと、その植物のページに記録が集まります。希少な植物を守るため、発見場所は地域までの公開としています。',
      firstSeen: '初めて出会った日', lastSeen: '最新の記録', records2: '記録',
      aboutTitle: '紹介',
      aboutBody: 'Rainforest Memories は、熱帯雨林の探査で出会った植物と森の記録を集めた個人のアーカイブです。\n\n探査ごとに日付別の日誌と写真、出会った植物、そして標高・気温・湿度などの現地の環境を残します。同じ植物に複数の探査で出会うと、その植物のページに記録が集まります。\n\n希少な植物を採集や盗掘から守るため、発見場所は地域までの公開とし、写真の位置情報も消してから載せています。',
    },
  };

  const pickLang = () => {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) { try { localStorage.setItem('rm-lang', q); } catch (e) {} return q; }
    try { const s = localStorage.getItem('rm-lang'); if (LANGS.includes(s)) return s; } catch (e) {}
    const nav = (navigator.language || '').slice(0, 2);
    return nav === 'ko' ? 'ko' : nav === 'ja' ? 'ja' : 'en';
  };
  let lang = pickLang();
  const t = (k, ...a) => { const v = (I18N[lang] || I18N.ko)[k]; return typeof v === 'function' ? v(...a) : v == null ? k : v; };
  /* 글 칸 {ko, en, ja} — 비어 있으면 한국어 → 영어 → 일본어 순 */
  const tx = (o) => (o && (o[lang] || o.ko || o.en || o.ja)) || '';

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* 빈 줄 = 문단 */
  const paras = (s) => String(s || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

  /* ---------- DB 읽기 (PostgREST · 공개 키) ---------- */
  const db = (path) => fetch(`${SB_URL}/rest/v1/${path}`, { headers: { apikey: SB_KEY } })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`db ${r.status}`))));

  /* ---------- 로그인 (Supabase Auth · 관리자용 · 사장님 지시 2026-12-18 "로그인 페이지") ----------
     이메일 + 비밀번호 → 접속 토큰을 기기에 기억(localStorage rm-auth · 1시간 · 지나면 다시 로그인) · 관리자인지는 DB 가 확인(site_admins · RLS) */
  const AUTH_KEY = 'rm-auth';
  const auth = {
    get() {
      try { const s = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); return s && s.expires_at * 1000 > Date.now() ? s : null; } catch (e) { return null; }
    },
    async signIn(email, password) {
      const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.error_description || j.msg || `auth ${r.status}`); e.status = r.status; e.code = j.error_code || j.error || ''; throw e; }
      const s = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600), email: (j.user && j.user.email) || email };
      try { localStorage.setItem(AUTH_KEY, JSON.stringify(s)); } catch (e) { /* 저장 못 해도 이번 화면에서는 로그인 */ }
      return s;
    },
    async signOut() {
      const s = auth.get();
      try { localStorage.removeItem(AUTH_KEY); } catch (e) { /* 무시 */ }
      if (s) await fetch(`${SB_URL}/auth/v1/logout`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${s.access_token}` } }).catch(() => {});
    },
  };

  /* ---------- 학명 (plantmatter shop.js 와 같은 규칙) ----------
     Genus [sp. · aff. · cf.] 종소명 [subsp. · var. · f. 종하소명] [명명자] [‘식별명’] — 속명 · 종소명 · 종하소명만 이탤릭 */
  const INFRA = ['subsp.', 'ssp.', 'var.', 'f.'];
  const normTaxon = (raw) => {
    const n = { ...(raw || {}) };
    const q = String(n.qualifier || '').trim();
    if (INFRA.includes(q) && !n.rank) {
      const ep = String(n.epithet || '').trim().split(/\s+/).filter(Boolean);
      n.rank = q; delete n.qualifier;
      if (!n.infra && ep.length > 1) { n.infra = ep.pop(); n.epithet = ep.join(' '); }
    }
    return n;
  };
  const taxonParts = (raw, withAuthor) => {
    const n = normTaxon(raw);
    const v = (k) => String(n[k] || '').trim();
    const out = [];
    if (!v('genus')) return out;
    out.push([v('genus'), true]);
    if (v('qualifier')) out.push([v('qualifier'), false]);
    if (v('epithet')) out.push([v('epithet'), true]);
    if (v('rank') && v('infra')) out.push([v('rank'), false], [v('infra'), true]);
    if (withAuthor && v('author')) out.push([v('author'), false]);
    const ident = v('ident').replace(/^['‘’"“”]+|['‘’"“”]+$/g, '').trim();
    if (ident) out.push([/^\(.+\)$/.test(ident) ? ident : `‘${ident}’`, false]);
    return out;
  };
  const taxonText = (tx0, withAuthor = false) => taxonParts(tx0, withAuthor).map(([s]) => s).join(' ');
  const taxonHtml = (tx0, withAuthor = false) => {
    const runs = [];
    taxonParts(tx0, withAuthor).forEach(([s, it]) => { const last = runs[runs.length - 1]; if (last && last[1] === it) last[0] += ` ${s}`; else runs.push([s, it]); });
    return runs.map(([s, it]) => (it ? `<i>${esc(s)}</i>` : esc(s))).join(' ');
  };
  /* 화면 이름: 영어 화면은 학명 · 그 밖에는 그 언어 이름(없으면 학명) */
  const plantName = (p) => (lang === 'en' ? taxonText(p.taxon) : (p.name && p.name[lang]) || taxonText(p.taxon));

  /* ---------- 지역 지도 (모양만 · 점 · 지명 없음) — assets/maps/<shape>.json ---------- */
  const MAPS = {};
  const MAP_V = { world: 2 };   // 모양 파일을 바꾸면 여기 숫자를 올림 (world 2 = 평면 지도 · 2026-12-18)
  const loadMap = (shape) => (MAPS[shape] = MAPS[shape] || fetch(`/assets/maps/${encodeURIComponent(shape)}.json?v=${MAP_V[shape] || 1}`).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  const mapSvg = (m, label) => `<svg viewBox="0 0 ${m.w} ${m.h}" role="img" aria-label="${esc(label || '')}"><path d="${m.d}"/></svg>`;
  /* [data-map="borneo"] 칸마다 모양을 채움 */
  const fillMaps = (root = document) => {
    root.querySelectorAll('[data-map]').forEach((el) => {
      const shape = el.dataset.map;
      if (!shape) return el.remove();
      loadMap(shape).then((m) => {
        if (!m || !m.d) return el.remove();
        el.style.setProperty('--ar', `${m.w} / ${m.h}`);
        el.innerHTML = mapSvg(m, el.dataset.label);
      });
    });
  };

  /* ---------- 날짜 · 숫자 ---------- */
  const ymd = (s) => String(s || '').slice(0, 10).split('-');
  const fmtDate = (s) => { const [y, m, d] = ymd(s); return y && m && d ? `${y}.${m}.${d}` : ''; };
  const fmtRange = (a, b) => {
    if (!a) return '';
    if (!b || a === b) return fmtDate(a);
    const [y1] = ymd(a); const [y2, m2, d2] = ymd(b);
    return `${fmtDate(a)} – ${y1 === y2 ? `${m2}.${d2}` : fmtDate(b)}`;
  };
  const dayCount = (a, b) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1 : 0);
  /* 시각 = 기록한 곳의 현지 시각 그대로 (DB 는 시간대 없는 timestamp) — 화면 기기 시간대로 바꾸지 않음 */
  const fmtTime = (s) => { const m = String(s || '').match(/[T ](\d{2}:\d{2})/); return m ? m[1] : ''; };
  const num = (v, digits = 0) => (v == null || v === '' ? '' : Number(v).toLocaleString(lang === 'ko' ? 'ko-KR' : lang === 'ja' ? 'ja-JP' : 'en-US', { maximumFractionDigits: digits }));
  const range = (vals, digits = 0) => {
    const xs = vals.filter((v) => v != null && v !== '').map(Number);
    if (!xs.length) return '';
    const lo = Math.min(...xs); const hi = Math.max(...xs);
    return lo === hi ? num(lo, digits) : `${num(lo, digits)}–${num(hi, digits)}`;
  };

  /* 사진 주소: https://… 그대로 · 저장소 안 경로는 / 로 시작하게 */
  const img = (src) => (!src ? '' : /^https?:\/\//.test(src) ? src : `/${String(src).replace(/^\/+/, '')}`);

  /* ---------- 도장 로고 (동그란 글씨 + 가운데 사장님 로고의 도마뱀 · Gecko in the Library) ----------
     도마뱀 = assets/img/gecko-mark.png (흰색 + 투명 · 받은 로고에서 그림만 잘라 냄) 를 가림판(mask)으로 써서 글자색(currentColor)으로 칠함 */
  let sealN = 0;
  const seal = () => {
    const n = ++sealN;
    return `<span class="seal" aria-hidden="true"><svg viewBox="0 0 100 100">
      <defs><path id="seal-c${n}" d="M50,50 m-38.5,0 a38.5,38.5 0 1,1 77,0 a38.5,38.5 0 1,1 -77,0"/>
        <mask id="seal-m${n}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><image href="/assets/img/gecko-mark.png?v=1" x="32.1" y="27" width="35.8" height="46"/></mask></defs>
      <circle cx="50" cy="50" r="47.5" stroke-width=".9"/><circle cx="50" cy="50" r="30" stroke-width=".6"/>
      <text font-family="Courier Prime, monospace" font-size="7.4" letter-spacing=".6"><textPath href="#seal-c${n}" textLength="238" lengthAdjust="spacing">RAINFOREST MEMORIES · FIELD ARCHIVE · 2026 ·</textPath></text>
      <rect width="100" height="100" fill="currentColor" mask="url(#seal-m${n})"/>
    </svg></span>`;
  };
  /* 로고 전체 (도마뱀 + GECKO IN THE LIBRARY · VIVARIUM ATELIER) */
  const lockup = () => '<span class="lockup" role="img" aria-label="Gecko in the Library — Vivarium Atelier"></span>';

  /* ---------- 머리 · 바닥 ---------- */
  const page = document.body.dataset.page || '';
  /* 메뉴는 세 언어 모두 영어 (plantmatter.kr 상단 메뉴처럼) */
  const NAV = [['expeditions', '/expeditions/', 'Expeditions'], ['plants', '/plants/', 'Plants'], ['about', '/about/', 'About']];
  const langLinks = () => LANGS.map((l) => `<button type="button" class="lang__b${l === lang ? ' is-on' : ''}" data-lang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('');
  const renderChrome = () => {
    document.documentElement.lang = lang;
    const head = document.querySelector('[data-rm-head]');
    if (head) {
      head.classList.add('head');
      head.innerHTML = `<div class="head__in">
        <a class="head__logo" href="/" aria-label="Rainforest Memories">${seal()}<span class="head__name">Rainforest Memories</span></a>
        <nav class="head__nav">${NAV.map(([k, href, label]) => `<a href="${href}"${page === k ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
        <div class="lang" role="group" aria-label="Language">${langLinks()}</div>
      </div>`;
    }
    const foot = document.querySelector('[data-rm-foot]');
    if (foot) {
      foot.classList.add('foot');
      foot.innerHTML = `<div class="foot__in">
        <a href="/" aria-label="Rainforest Memories">${seal()}</a>
        <div>
          <p class="foot__big">Rainforest <i>Memories</i></p>
          <p class="foot__by mono">A field archive by Gecko in the Library · Vivarium Atelier</p>
          <p class="foot__note">${esc(t('regionOnly'))}</p>
        </div>
        <div class="foot__cols">
          <div><p class="mono">Explore</p><ul>${NAV.map(([, href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></div>
          <div><p class="mono">Language</p><div class="lang" role="group" aria-label="Language" style="margin-top:12px">${langLinks()}</div></div>
        </div>
        <p class="foot__copy">© ${new Date().getFullYear()} Rainforest Memories · Field archive</p>
      </div>`;
    }
  };
  const listeners = [];
  /* 언어 바꾸기 — 기기에 기억 (rm-lang) · 주소의 ?lang= 은 지움 */
  const setLang = (l) => {
    if (!LANGS.includes(l) || l === lang) return;
    lang = l;
    try { localStorage.setItem('rm-lang', lang); } catch (er) {}
    const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
    renderChrome();
    listeners.forEach((fn) => fn(lang));
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b) setLang(b.dataset.lang);
  });

  window.RM = {
    get lang() { return lang; }, t, tx, esc, paras, db, auth, taxonText, taxonHtml, plantName,
    fillMaps, fmtDate, fmtRange, dayCount, fmtTime, num, range, img, seal, lockup,
    onLang: (fn) => listeners.push(fn), setLang,
    param: (k) => new URLSearchParams(location.search).get(k),
    msg: (el, key) => { el.innerHTML = `<p class="msg">${esc(t(key))}</p>`; },
  };
  renderChrome();
})();
