(() => {
  const { $, $$, KAGIT, MUREKKEP, cizgiyeCevir, renklendir, menuKur } = window.Ortak;
  menuKur();
  if (!window.gsap || !window.ScrollTrigger || !window.DrawSVGPlugin) { document.documentElement.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

  gsap.matchMedia().add('(prefers-reduced-motion:no-preference)', () => {
    /* Ana görsel: çizim önce çizilir, sonra renklenir. Fotoğraf varsa açılarak gelir. */
    const ana = $('#ana-gorsel'), sahne = $('.sahne', ana), foto = $('.foto', ana), duvar = $('.duvar', ana);
    const tl = gsap.timeline();
    if (sahne) {
      cizgiyeCevir(sahne);
      gsap.set(sahne, { visibility: 'visible' });
      gsap.set(ana, { backgroundColor: KAGIT });
      const gruplar = $$('.o', sahne);
      tl.from(gruplar.flatMap((g) => $$('path,rect,circle,ellipse', g)), { drawSVG: '0%', duration: 0.9, ease: 'power2.inOut', stagger: { amount: 0.7 }, clearProps: 'strokeDasharray,strokeDashoffset' }, 0);
      if (duvar) tl.from(duvar, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut' }, 1.2);
      gruplar.forEach((g, i) => tl.add(renklendir(g, 0.7), 1.5 + i * 0.09));
    }
    if (foto) tl.from(foto, { clipPath: 'inset(0 100% 0 0)', scale: 1.1, duration: 1.4, ease: 'power3.inOut' }, 0);
    tl.from('h1', { '--w': 75, duration: 1.4, ease: 'power3.inOut' }, sahne ? 1.2 : 0.3);

    /* Plan: duvarlar çizilir, eşyalar yerine iner */
    if ($('#oda-plani')) gsap.timeline({ scrollTrigger: { trigger: '#oda-plani', start: 'top 72%' } })
      .from('.pd', { drawSVG: '0%', duration: 1.3, ease: 'power2.inOut', stagger: 0.2 })
      .from('.pz', { opacity: 0, duration: 0.7 }, 0.9)
      .from('.pe > *', { opacity: 0, y: -16, duration: 0.45, ease: 'back.out(2)', stagger: 0.04 }, 1.1);

    /* Galeri: her kare açılır, görsel kaydırdıkça hafifçe kayar */
    $$('.gorsel').forEach((f) => {
      const kare = $('.kare', f), ic = $('.foto', f);
      gsap.from(kare, { clipPath: 'inset(100% 0 0 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 82%' } });
      if (ic) gsap.fromTo(ic, { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    gsap.from('#malzeme li', { clipPath: 'inset(100% 0 0 0)', duration: 0.9, ease: 'power3.inOut', stagger: 0.12, scrollTrigger: { trigger: '#malzeme', start: 'top 75%' } });
    gsap.from('#siradaki .display', { '--w': 75, ease: 'none', scrollTrigger: { trigger: '#siradaki', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
})();
