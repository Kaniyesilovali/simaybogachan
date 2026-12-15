/* Ana sayfa ve proje sayfalarının ortak parçaları */
window.Ortak = (() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const KAGIT = '#DDE2E0', MUREKKEP = '#241A2C';

  // Renkli SVG'yi kâğıt üstünde çizgiye çevirir; renklendir() eski haline getirir.
  const sekiller = (g) => $$('path,rect,circle,ellipse', g);
  function cizgiyeCevir(sahne) {
    $$('.o', sahne).forEach((g) => {
      g._s = sekiller(g).map((el) => ({ el, ln: el.classList.contains('ln'), fill: el.getAttribute('fill'), stroke: el.getAttribute('stroke'), w: +el.getAttribute('stroke-width') || 0 }));
      g._s.forEach(({ el, ln }) => gsap.set(el, ln ? { stroke: MUREKKEP, strokeWidth: 1.6 } : { fill: KAGIT, stroke: MUREKKEP, strokeWidth: 1.6 }));
    });
  }
  function renklendir(g, sure = 1) {
    const tl = gsap.timeline();
    g._s.forEach(({ el, ln, fill, stroke, w }, i) => {
      const t = Math.min(i * 0.03, 0.4) * sure;
      tl.to(el, ln ? { stroke, strokeWidth: w, duration: sure * 0.6, ease: 'none' } : { fill, stroke: fill, strokeWidth: 0, duration: sure * 0.6, ease: 'none' }, t);
    });
    return tl;
  }

  function menuKur(degisince = () => {}) {
    const menu = $('#menu'), btn = $('#menu-btn'), nav = $('#nav');
    const ayarla = (acik) => {
      menu.hidden = !acik;
      btn.setAttribute('aria-expanded', acik);
      btn.textContent = acik ? 'Kapat' : 'Menü';
      document.documentElement.style.overflow = acik ? 'hidden' : '';
      document.body.classList.toggle('nav-acik-renk', acik);
      degisince();
    };
    btn.addEventListener('click', () => ayarla(menu.hidden));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => ayarla(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { ayarla(false); btn.focus(); } });
    matchMedia('(min-width:56rem)').addEventListener('change', () => ayarla(false));
    projePaneliKur();
  }

  /* Projeler: fareyle üzerine gelince, dokununca ya da klavyeyle aşağı açılır */
  function projePaneliKur() {
    const btn = $('#proje-btn'), panel = $('#proje-panel');
    let zaman;
    const ac = (acik) => {
      clearTimeout(zaman);
      btn.setAttribute('aria-expanded', acik);
      panel.classList.toggle('acik', acik);
    };
    const acikMi = () => panel.classList.contains('acik');
    [btn, panel].forEach((el) => {
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ac(true); });
      el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') zaman = setTimeout(() => ac(false), 220); });
      el.addEventListener('focusout', (e) => { if (e.relatedTarget && e.relatedTarget !== btn && !panel.contains(e.relatedTarget)) ac(false); });
    });
    // Fare zaten üzerine gelince açtığı için fare tıklaması paneli kapatmaz
    btn.addEventListener('click', (e) => ac(e.pointerType === 'mouse' ? true : !acikMi()));
    panel.addEventListener('click', () => ac(false));
    document.addEventListener('pointerdown', (e) => { if (acikMi() && !panel.contains(e.target) && !btn.contains(e.target)) ac(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && acikMi()) { if (panel.contains(document.activeElement)) btn.focus(); ac(false); } });
  }

  return { $, $$, KAGIT, MUREKKEP, sekiller, cizgiyeCevir, renklendir, menuKur };
})();
