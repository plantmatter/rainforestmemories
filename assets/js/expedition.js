/* 탐사 화면 /expedition/?id=…
   머리(번호 · 날짜 · 제목 · 지역 · 지역 모양 · 소개) → 대표 사진 → 숫자 칸 → 탐사 일지(날짜별 · 사진 · 그날 만난 식물)
   → 만난 식물(표본 칸) → 현장 환경(범위 막대 + 표) → 이전 · 다음 탐사
   위치는 지역까지만 — 정확한 좌표는 DB 의 관리자 전용 표에만 있음 */
(() => {
  const R = window.RM;
  const { esc, t, tx } = R;
  const main = document.getElementById('main');
  const id = R.param('id');
  let x = null;      // 탐사
  let all = [];      // 모든 공개 탐사 (번호 · 이전 · 다음)

  const load = () => Promise.all([
    R.db(`expeditions?id=eq.${encodeURIComponent(id)}&select=*,journal_entries(*),sightings(*,plants(id,taxon,name,family,cover)),photos(*),env_readings(*)`),
    R.db('expeditions?select=id,title,start_date,sort&order=start_date.asc.nullsfirst,sort.asc'),
  ]).then(([one, list]) => { x = one[0] || null; all = list; });

  const pad = (n) => String(n).padStart(2, '0');
  const bySort = (a, b) => (a.sort || 0) - (b.sort || 0);

  const photoFig = (ph) => `<figure><div class="ph"><img src="${esc(R.img(ph.src))}" alt="${esc(tx(ph.caption))}" loading="lazy"></div>${tx(ph.caption) ? `<figcaption>${esc(tx(ph.caption))}</figcaption>` : ''}</figure>`;
  const plantLink = (p) => `<a class="pill" href="/plant/?id=${encodeURIComponent(p.id)}">${R.lang === 'en' ? R.taxonHtml(p.taxon) : esc(R.plantName(p))}</a>`;

  const render = () => {
    if (!x) { R.msg(main, 'notFound'); return; }
    document.title = `${tx(x.title)} — Rainforest Memories`;
    const no = all.findIndex((e) => e.id === x.id) + 1;
    const days = R.dayCount(x.start_date, x.end_date);
    const entries = [...(x.journal_entries || [])].sort((a, b) => String(a.day || '').localeCompare(String(b.day || '')) || bySort(a, b));
    const sights = [...(x.sightings || [])].sort(bySort);
    const photos = [...(x.photos || [])].sort(bySort);
    const env = [...(x.env_readings || [])].sort((a, b) => String(a.recorded_at || '').localeCompare(String(b.recorded_at || '')) || bySort(a, b));
    const species = [...new Map(sights.filter((s) => s.plants).map((s) => [s.plant_id, s.plants])).values()];
    const dayNo = (d) => (d && x.start_date ? R.dayCount(x.start_date, d) : 0);

    /* 숫자 칸 */
    const elev = [...sights.map((s) => s.elevation_m), ...env.map((r) => r.elevation_m)];
    const facts = [
      ['Days', days ? `${days}` : '', ''],
      ['Species', species.length ? `${species.length}` : '', ''],
      ['Elevation', R.range(elev), 'm'],
      ['Temp.', R.range(env.map((r) => r.temp_c), 1), '°C'],
      ['Humidity', R.range(env.map((r) => r.humidity_pct)), '%'],
    ].filter((f) => f[1]);

    /* 일지 */
    const journal = entries.map((en) => {
      const ph = photos.filter((p) => p.entry_id === en.id);
      const met = [...new Map(sights.filter((s) => s.entry_id === en.id && s.plants).map((s) => [s.plant_id, s.plants])).values()];
      const n = dayNo(en.day);
      return `<article class="day">
        <div class="day__when"><div class="day__n">${n ? `Day ${n}` : ''}</div><div class="day__date mono">${esc(R.fmtDate(en.day))}</div></div>
        <div>
          ${tx(en.title) ? `<h3 class="day__title">${esc(tx(en.title))}</h3>` : ''}
          <div class="day__body">${R.paras(tx(en.body))}</div>
          ${ph.length ? `<div class="strip">${ph.map(photoFig).join('')}</div>` : ''}
          ${met.length ? `<div class="day__plants">${met.map(plantLink).join('')}</div>` : ''}
        </div>
      </article>`;
    }).join('');
    const loose = photos.filter((p) => !p.entry_id || !entries.some((en) => en.id === p.entry_id));

    /* 만난 식물 — 표본 칸 */
    const plantCards = sights.filter((s) => s.plants).map((s, i) => {
      const p = s.plants;
      const ph = photos.find((q) => q.sighting_id === s.id) || {};
      const name = R.lang === 'en' ? '' : (p.name && p.name[R.lang]) || '';
      return `<a class="sp" href="/plant/?id=${encodeURIComponent(p.id)}">
        <div class="sp__img">${ph.src || p.cover ? `<img src="${esc(R.img(ph.src || p.cover))}" alt="" loading="lazy">` : ''}</div>
        <div class="sp__label">
          <div class="sp__no"><span>${esc(R.fmtDate(s.seen_on))}</span><span>${esc(p.family || '')}</span></div>
          <div class="sp__sci">${R.taxonHtml(p.taxon)}</div>
          ${name ? `<div class="sp__name">${esc(name)}</div>` : ''}
          <div class="sp__meta">${[s.elevation_m != null ? `${R.num(s.elevation_m)} m` : '', tx(s.habitat)].filter(Boolean).map(esc).join(' · ')}</div>
        </div>
      </a>`;
    }).join('');

    /* 현장 환경 — 범위 막대 (0 ~ 기준값 안에서 최소~최대) + 표 */
    const bars = [
      ['Elevation', elev, 0, Math.max(1000, ...elev.filter((v) => v != null)), 'm', 0],
      ['Temp.', env.map((r) => r.temp_c), 10, 40, '°C', 1],
      ['Humidity', env.map((r) => r.humidity_pct), 0, 100, '%', 0],
      ['Light', env.map((r) => r.light_lux), 0, Math.max(20000, ...env.map((r) => r.light_lux || 0)), 'lx', 0],
    ].map(([label, vals, lo, hi, unit, dg]) => {
      const xs = vals.filter((v) => v != null && v !== '').map(Number);
      if (!xs.length) return '';
      const a = Math.min(...xs); const b = Math.max(...xs);
      const L = Math.max(0, ((a - lo) / (hi - lo)) * 100); const W = Math.max(0, ((b - a) / (hi - lo)) * 100);
      return `<div class="rg"><span class="mono">${label}</span><span class="rg__bar"><span style="left:${L.toFixed(1)}%;width:${W.toFixed(1)}%"></span></span><span class="rg__v">${R.range(xs, dg)} ${unit}</span></div>`;
    }).join('');
    const cols = [['time', (r) => `${R.fmtDate(r.recorded_at).slice(5)} ${R.fmtTime(r.recorded_at)}`.trim(), 'n'],
      ['plant', (r) => { const s = sights.find((q) => q.id === r.sighting_id); return s && s.plants ? `<a href="/plant/?id=${encodeURIComponent(s.plants.id)}">${R.lang === 'en' ? R.taxonHtml(s.plants.taxon) : esc(R.plantName(s.plants))}</a>` : ''; }, '', true],
      ['elevation', (r) => (r.elevation_m != null ? `${R.num(r.elevation_m)} m` : ''), 'n'],
      ['temp', (r) => (r.temp_c != null ? `${R.num(r.temp_c, 1)} °C` : ''), 'n'],
      ['humidity', (r) => (r.humidity_pct != null ? `${R.num(r.humidity_pct)} %` : ''), 'n'],
      ['light', (r) => (r.light_lux != null ? `${R.num(r.light_lux)} lx` : ''), 'n'],
      ['ph', (r) => (r.ph != null ? R.num(r.ph, 1) : ''), 'n'],
      ['substrate', (r) => tx(r.substrate), '']];
    const used = cols.filter(([, fn]) => env.some((r) => fn(r)));
    const table = env.length ? `<div class="tbl-wrap"><table class="tbl stack"><thead><tr>${used.map(([k]) => `<th>${esc(t(k))}</th>`).join('')}</tr></thead><tbody>
      ${env.map((r) => `<tr>${used.map(([k, fn, cls, html]) => `<td class="${cls}" data-l="${esc(t(k))}">${html ? fn(r) : esc(fn(r))}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>` : '';

    const i = all.findIndex((e) => e.id === x.id);
    const prev = all[i - 1]; const next = all[i + 1];

    main.innerHTML = `<div class="wrap">
      <header class="xh">
        <div>
          <div class="xh__eyebrow"><span class="mono">Expedition No. ${pad(no || 1)}</span><span class="pill">${esc(R.fmtRange(x.start_date, x.end_date))}</span>${days ? `<span class="pill">${esc(t('days', days))}</span>` : ''}</div>
          <h1 class="xh__title">${esc(tx(x.title))}</h1>
          ${tx(x.region) ? `<p class="xh__region">${esc(tx(x.region))}</p>` : ''}
        </div>
        ${x.region_shape ? `<span class="map xh__map" data-map="${esc(x.region_shape)}" data-label="${esc(tx(x.region))}"></span>` : '<span></span>'}
        ${tx(x.summary) ? `<div class="xh__sum">${R.paras(tx(x.summary))}</div>` : ''}
      </header>
      ${x.cover ? `<div class="cover"><img src="${esc(R.img(x.cover))}" alt=""></div>` : ''}
      ${facts.length ? `<div class="facts">${facts.map(([k, v, u]) => `<div class="fact"><span class="mono">${k}</span><b>${esc(v)}${u ? `<small>${u}</small>` : ''}</b></div>`).join('')}</div>` : ''}

      ${entries.length ? `<section class="sec"><div class="sec__head"><div><p class="mono">Field journal</p><h2>${esc(t('journal'))}</h2></div><span class="mono">${entries.length}</span></div>${journal}</section>` : ''}
      ${loose.length ? `<section class="sec"><div class="sec__head"><div><p class="mono">Photographs</p><h2>${esc(t('photos'))}</h2></div><span class="mono">${loose.length}</span></div><div class="strip">${loose.map(photoFig).join('')}</div></section>` : ''}
      ${plantCards ? `<section class="sec"><div class="sec__head"><div><p class="mono">Plants met</p><h2>${esc(t('plantsMet'))}</h2></div><span class="mono">${esc(t('species', species.length))}</span></div><div class="grid grid--4" style="border-top:0">${plantCards}</div></section>` : ''}
      ${env.length ? `<section class="sec"><div class="sec__head"><div><p class="mono">Field conditions</p><h2>${esc(t('env'))}</h2></div><span class="mono">${esc(t('records', env.length))}</span></div><div class="ranges">${bars}</div>${table}<p class="note" style="margin-top:16px">${esc(t('regionOnly'))}</p></section>` : ''}

      <nav class="pn">
        ${prev ? `<a href="/expedition/?id=${encodeURIComponent(prev.id)}"><span class="mono">← ${esc(t('prev'))}</span><b>${esc(tx(prev.title))}</b></a>` : '<span></span>'}
        ${next ? `<a href="/expedition/?id=${encodeURIComponent(next.id)}"><span class="mono">${esc(t('next'))} →</span><b>${esc(tx(next.title))}</b></a>` : `<a href="/expeditions/"><span class="mono">${esc(t('back'))} →</span><b>Expeditions</b></a>`}
      </nav>
    </div>`;
    R.fillMaps(main);
  };

  R.onLang(render);
  if (!id) R.msg(main, 'notFound');
  else load().then(render).catch(() => R.msg(main, 'loadFail'));
})();
