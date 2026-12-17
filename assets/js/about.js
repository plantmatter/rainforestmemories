/* 소개 화면 — 글은 rm.js I18N aboutBody (세 언어) */
(() => {
  const R = window.RM;
  const main = document.getElementById('main');
  const render = () => {
    main.innerHTML = `<div class="wrap"><section class="about">
      ${R.lockup()}
      <div><p class="mono" style="color:var(--mid)">About the archive</p><h1>Rainforest <i>Memories</i></h1>
      <div class="about__body">${R.paras(R.t('aboutBody'))}</div></div>
    </section></div>`;
  };
  R.onLang(render);
  render();
})();
