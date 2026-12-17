/* 식물 화면 /plant/?id=… — 표본 시트
   사진 · 학명(명명자) · 이름 · 라벨(과 · 처음 만난 날 · 기록 수 · 만난 곳 지역 모양)
   → 사진 줄 → 만난 기록(탐사마다: 날짜 · 지역 · 고도 · 서식 · 그때의 환경) */
(() => {
  const R = window.RM;
  const { esc, t, tx } = R;
  const main = document.getElementById('main');
  const id = R.param('id');
  let p = null;

  const load = () => R.db(`plants?id=eq.${encodeURIComponent(id)}&select=*,sightings(*,expeditions(id,title,region,region_shape,start_date,end_date),photos(*),env_readings(*))`)
    .then((rows) => { p = rows[0] || null; });

  const render = () => {
    if (!p) { R.msg(main, 'notFound'); return; }
    document.title = `${R.taxonText(p.taxon)} — Rainforest Memories`;
    const ss = (p.sightings || []).filter((s) => s.expeditions).sort((a, b) => String(a.seen_on || '').localeCompare(String(b.seen_on || '')));
    const photos = ss.flatMap((s) => [...(s.photos || [])].sort((a, b) => a.sort - b.sort));
    const hero = p.cover || (photos[0] || {}).src;
    const name = R.lang === 'en' ? '' : (p.name && p.name[R.lang]) || '';
    const shapes = [...new Map(ss.filter((s) => s.expeditions.region_shape).map((s) => [s.expeditions.region_shape, s.expeditions])).values()];
    const regions = [...new Set(ss.map((s) => tx(s.expeditions.region)).filter(Boolean))];
    const author = String((p.taxon || {}).author || '').trim();

    const rows = [
      p.family ? ['Family', esc(p.family)] : null,
      ss[0] && ss[0].seen_on ? ['First seen', esc(R.fmtDate(ss[0].seen_on))] : null,
      ['Records', esc(t('records', ss.length))],
      regions.length ? ['Seen in', `${regions.map(esc).join('<br>')}${shapes.length ? `<div style="display:flex;gap:10px;margin-top:8px">${shapes.map((e) => `<span class="map" data-map="${esc(e.region_shape)}" data-label="${esc(tx(e.region))}"></span>`).join('')}</div>` : ''}`] : null,
    ].filter(Boolean);

    const recs = ss.map((s) => {
      const e = s.expeditions;
      const ph = [...(s.photos || [])].sort((a, b) => a.sort - b.sort)[0];
      const env = (s.env_readings || [])[0] || {};
      const tags = [
        env.temp_c != null ? `${R.num(env.temp_c, 1)} °C` : '',
        env.humidity_pct != null ? `${R.num(env.humidity_pct)} %` : '',
        env.light_lux != null ? `${R.num(env.light_lux)} lx` : '',
        env.ph != null ? `pH ${R.num(env.ph, 1)}` : '',
        tx(env.substrate),
      ].filter(Boolean);
      return `<a class="rec" href="/expedition/?id=${encodeURIComponent(e.id)}">
        <div class="rec__img">${ph ? `<img src="${esc(R.img(ph.src))}" alt="" loading="lazy">` : ''}</div>
        <div>
          <p class="mono" style="color:var(--mid);margin:0">${esc(R.fmtDate(s.seen_on))}${s.elevation_m != null ? ` · ${esc(R.num(s.elevation_m))} m` : ''}</p>
          <div class="rec__t">${esc(tx(e.title))}</div>
          <div class="rec__m">${[tx(e.region), tx(s.habitat)].filter(Boolean).map(esc).join(' · ')}</div>
        </div>
        <div class="rec__env">${tags.map((x) => `<span class="pill">${esc(x)}</span>`).join('')}</div>
      </a>`;
    }).join('');

    main.innerHTML = `<div class="wrap">
      <section class="ph-sheet">
        <div class="ph-sheet__img">${hero ? `<img src="${esc(R.img(hero))}" alt="">` : ''}</div>
        <div>
          <p class="mono" style="color:var(--mid)"><a href="/plants/" style="text-decoration:none">Plants</a> / Specimen</p>
          <h1 class="ph-sheet__sci">${R.taxonHtml(p.taxon)}</h1>
          ${author ? `<p class="ph-sheet__author">${esc(author)}</p>` : ''}
          ${name ? `<p class="ph-sheet__name">${esc(name)}</p>` : ''}
          <div class="lbl">${rows.map(([k, v]) => `<div class="lbl__row"><span class="mono">${k}</span><div>${v}</div></div>`).join('')}</div>
          ${tx(p.notes) ? `<div style="margin-top:24px">${R.paras(tx(p.notes))}</div>` : ''}
        </div>
      </section>
      ${photos.length > 1 ? `<section class="sec"><div class="sec__head"><div><p class="mono">Photographs</p><h2>${esc(t('photos'))}</h2></div><span class="mono">${photos.length}</span></div>
        <div class="strip">${photos.map((ph) => `<figure><div class="ph"><img src="${esc(R.img(ph.src))}" alt="" loading="lazy"></div>${tx(ph.caption) ? `<figcaption>${esc(tx(ph.caption))}</figcaption>` : ''}</figure>`).join('')}</div></section>` : ''}
      <section class="sec"><div class="sec__head"><div><p class="mono">Field records</p><h2>${esc(t('records2'))}</h2></div><span class="mono">${ss.length}</span></div>
        <div class="recs">${recs || `<p class="msg">${esc(t('empty'))}</p>`}</div>
        <p class="note" style="margin-top:16px">${esc(t('regionOnly'))}</p>
      </section>
    </div>`;
    R.fillMaps(main);
  };

  R.onLang(render);
  if (!id) R.msg(main, 'notFound');
  else load().then(render).catch(() => R.msg(main, 'loadFail'));
})();
