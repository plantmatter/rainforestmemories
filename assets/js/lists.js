/* 첫 화면 · 탐사 목록 · 식물 목록 (body data-page = home | expeditions | plants)
   탐사 칸 = 사진(4:5) · 번호 · 지역 모양 · 제목 · 날짜 · 라벨(지역 · 일수 · 만난 식물 수)
   식물 칸 = 표본 라벨처럼 (번호 · 과 · 학명 · 이름 · 기록 수) */
(() => {
  const R = window.RM;
  const { esc, t, tx } = R;
  const page = document.body.dataset.page;
  const main = document.getElementById('main');

  let exps = [];     // 공개 탐사 (최근 순)
  let plants = [];   // 공개 탐사에서 만난 식물 (학명 순)
  let tab = 'expeditions';
  let query = '';

  const load = () => Promise.all([
    R.db('expeditions?select=id,title,region,region_shape,start_date,end_date,cover,sort,sightings(plant_id)&order=start_date.desc.nullslast,sort.asc'),
    R.db('plants?select=id,taxon,name,family,cover,sightings(id,seen_on,elevation_m,expedition_id,photos(src,sort))'),
  ]).then(([e, p]) => {
    /* 번호 = 오래된 탐사부터 No. 01 */
    const byOld = [...e].sort((a, b) => String(a.start_date || '').localeCompare(String(b.start_date || '')) || a.sort - b.sort);
    byOld.forEach((x, i) => { x.no = i + 1; x.species = new Set((x.sightings || []).map((s) => s.plant_id)).size; });
    exps = e;
    plants = p.filter((x) => (x.sightings || []).length).map((x) => {
      const ss = [...x.sightings].sort((a, b) => String(a.seen_on || '').localeCompare(String(b.seen_on || '')));
      const photo = x.cover || (ss.flatMap((s) => [...(s.photos || [])].sort((a, b) => a.sort - b.sort))[0] || {}).src;
      return { ...x, ss, photo, first: (ss[0] || {}).seen_on };
    });
    /* 표본 번호 = 처음 만난 순 */
    [...plants].sort((a, b) => String(a.first || '').localeCompare(String(b.first || '')) || a.id.localeCompare(b.id)).forEach((x, i) => { x.no = i + 1; });
    plants.sort((a, b) => R.taxonText(a.taxon).localeCompare(R.taxonText(b.taxon)));
  });

  const pad = (n, w) => String(n).padStart(w, '0');

  const expCard = (e) => {
    const days = R.dayCount(e.start_date, e.end_date);
    return `<a class="xc" href="/expedition/?id=${encodeURIComponent(e.id)}">
      <div class="xc__img">${e.cover ? `<img src="${esc(R.img(e.cover))}" alt="" loading="lazy">` : ''}
        <span class="xc__no">No. ${pad(e.no, 2)}</span>
        ${e.region_shape ? `<span class="map xc__map" data-map="${esc(e.region_shape)}" data-label="${esc(tx(e.region))}"></span>` : ''}
      </div>
      <div class="xc__top"><h3 class="xc__title">${esc(tx(e.title))}</h3><span class="xc__date">${esc(R.fmtRange(e.start_date, e.end_date))}</span></div>
      ${tx(e.region) ? `<p class="xc__region">${esc(tx(e.region))}</p>` : ''}
      <div class="xc__tags">${days ? `<span class="pill">${esc(t('days', days))}</span>` : ''}${e.species ? `<span class="pill">${esc(t('plantsMet'))} ${esc(t('species', e.species))}</span>` : ''}</div>
    </a>`;
  };

  const plantCard = (p) => {
    const el = p.ss.map((s) => s.elevation_m).filter((v) => v != null);
    const name = R.lang === 'en' ? '' : (p.name && p.name[R.lang]) || '';
    return `<a class="sp" href="/plant/?id=${encodeURIComponent(p.id)}" data-q="${esc(`${R.taxonText(p.taxon)} ${Object.values(p.name || {}).join(' ')} ${p.family || ''}`.toLowerCase())}">
      <div class="sp__img">${p.photo ? `<img src="${esc(R.img(p.photo))}" alt="" loading="lazy">` : ''}</div>
      <div class="sp__label">
        <div class="sp__no"><span>No. ${pad(p.no, 3)}</span><span>${esc(p.family || '')}</span></div>
        <div class="sp__sci">${R.taxonHtml(p.taxon)}</div>
        ${name ? `<div class="sp__name">${esc(name)}</div>` : ''}
        <div class="sp__meta">${esc(t('records', p.ss.length))}${el.length ? ` · ${esc(R.range(el))} m` : ''}</div>
      </div>
    </a>`;
  };

  const expGrid = () => (exps.length ? `<div class="grid">${exps.map(expCard).join('')}</div>` : `<p class="msg">${esc(t('empty'))}</p>`);
  const plantGrid = () => {
    const list = plants.filter((p) => !query || plantCardQ(p).includes(query));
    return list.length ? `<div class="grid grid--4">${list.map(plantCard).join('')}</div>` : `<p class="msg">${esc(t(plants.length ? 'notFound' : 'empty'))}</p>`;
  };
  const plantCardQ = (p) => `${R.taxonText(p.taxon)} ${Object.values(p.name || {}).join(' ')} ${p.family || ''}`.toLowerCase();

  const render = () => {
    if (page === 'home') {
      const latest = exps[0];
      main.innerHTML = `
        <section class="hero wrap">
          <div class="hero__side mono"><span>Field archive</span><span>Since 2026</span></div>
          <h1 class="hero__title">Rainforest <i>Memories</i></h1>
          <p class="hero__intro">${esc(t('intro'))}</p>
          <div class="tabs" role="tablist">
            <button type="button" class="tab${tab === 'expeditions' ? ' is-on' : ''}" role="tab" aria-selected="${tab === 'expeditions'}" data-tab="expeditions">Expeditions<small>${exps.length}</small></button>
            <button type="button" class="tab${tab === 'plants' ? ' is-on' : ''}" role="tab" aria-selected="${tab === 'plants'}" data-tab="plants">Plants<small>${plants.length}</small></button>
          </div>
          <div data-panel>${tab === 'expeditions' ? expGrid() : plantGrid()}</div>
        </section>
        <section class="band">
          <div class="band__img"${latest && latest.cover ? ` style="background-image:url('${esc(R.img(latest.cover))}')"` : ''}></div>
          <div class="band__txt">
            <p class="mono">About the archive</p>
            <h2>Memories of the <i>rainforest</i></h2>
            <p>${esc(t('bandBody'))}</p>
            <a class="pill" href="/about/">About →</a>
          </div>
        </section>`;
    } else if (page === 'expeditions') {
      main.innerHTML = `<section class="wrap">
        <div class="ph-head"><div><p class="mono">Field archive · ${exps.length}</p><h1>Expeditions</h1></div></div>
        ${expGrid()}
      </section>`;
    } else {
      main.innerHTML = `<section class="wrap">
        <div class="ph-head"><div><p class="mono">Specimens · ${plants.length}</p><h1>Plants</h1></div>
          <input class="find" id="find" type="search" placeholder="${esc(t('search'))}" value="${esc(query)}" autocomplete="off"></div>
        <div data-panel>${plantGrid()}</div>
      </section>`;
    }
    R.fillMaps(main);
  };

  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b || b.dataset.tab === tab) return;
    tab = b.dataset.tab;
    main.querySelectorAll('[data-tab]').forEach((x) => { const on = x.dataset.tab === tab; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
    main.querySelector('[data-panel]').innerHTML = tab === 'expeditions' ? expGrid() : plantGrid();
    R.fillMaps(main);
  });
  main.addEventListener('input', (e) => {
    if (e.target.id !== 'find') return;
    query = e.target.value.trim().toLowerCase();
    main.querySelector('[data-panel]').innerHTML = plantGrid();
  });

  R.onLang(render);
  load().then(render).catch(() => R.msg(main, 'loadFail'));
})();
