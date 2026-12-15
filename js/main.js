(() => {
  const { $, $$, KAGIT, MUREKKEP, sekiller, cizgiyeCevir, renklendir, menuKur } = window.Ortak;
  const root = document.documentElement;

  const nav = $('#nav'), hero = $('#hero'), menu = $('#menu');
  menuKur(() => navRengi());

  let heroBitti = false;
  function navRengi() {
    nav.classList.toggle('bg-siva', heroBitti && menu.hidden);
    document.body.classList.toggle('nav-acik-renk', !menu.hidden || (!heroBitti && hero.classList.contains('aksam')));
  }
  new IntersectionObserver(([e]) => { heroBitti = !e.isIntersecting; navRengi(); }, { rootMargin: '-30% 0px 0px 0px' }).observe(hero);

  /* ---- Işık anahtarı ---- */
  const anahtar = $('#anahtar');
  const isik = (acik) => {
    hero.classList.toggle('aksam', acik);
    anahtar.setAttribute('aria-pressed', acik);
    $('.yazi', anahtar).textContent = acik ? 'Işığı kapat' : 'Işığı yak';
    navRengi();
  };
  anahtar.addEventListener('click', () => isik(!hero.classList.contains('aksam')));

  /* ---- Form: ziyaretçinin e-posta uygulamasında hazır mesaj açar ---- */
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    const konu = encodeURIComponent(`${d.get('mekan')} için görüşme: ${d.get('ad')}`);
    const govde = encodeURIComponent(`${d.get('mesaj')}\n\n${d.get('ad')}`);
    location.href = `${$('#eposta').href}?subject=${konu}&body=${govde}`;
    $('#durum').textContent = 'Mesajınız e-posta uygulamanızda hazır. Göndermek için oradan onaylayın. Açılmadıysa soldaki adrese yazabilirsiniz.';
  });

  /* ---- Hareket ---- */
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !window.DrawSVGPlugin) { root.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  let ilkGidis = false;
  const mm = gsap.matchMedia();
  mm.add({ genis: '(min-width:56rem) and (prefers-reduced-motion:no-preference)', dar: '(max-width:55.99rem) and (prefers-reduced-motion:no-preference)' }, (ctx) => {
    const { genis } = ctx.conditions;

    /* 1. Görünüş: açılış çizimi */
    const h1 = $('#hero h1'), objeler = Object.fromEntries($$('#hero .o').map((g) => [g.dataset.o, g]));
    cizgiyeCevir($('#hero .sahne'));
    const cizgiler = $$('#hero .o').flatMap(sekiller);
    gsap.set('#hero .sahne, #hero h1, #hero .hero-p', { visibility: 'visible' });
    gsap.set('#hero-duvar', { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(anahtar, { autoAlpha: 0, y: 20 });
    gsap.set(h1, { '--w': 75 });

    const giris = gsap.timeline();
    giris
      .from(cizgiler, { drawSVG: '0%', duration: 1.3, ease: 'power2.inOut', stagger: { amount: 1.1 }, clearProps: 'strokeDasharray,strokeDashoffset' }, 0)
      .from('#olcu path', { drawSVG: '50% 50%', duration: 1.2, ease: 'power2.inOut' }, 1.1)
      .from('#olcu-y', { autoAlpha: 0, duration: 0.5 }, 1.9)
      .from(h1, { clipPath: 'inset(-10% 100% -10% 0)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.2)
      .from('#hero .hero-p', { autoAlpha: 0, y: 16, duration: 0.8 }, 1.2);

    /* Kaydırdıkça çizgi odaya dönüşür */
    const oda = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero, start: 'top top', end: genis ? '+=260%' : '+=190%', pin: true, scrub: 0.6,
        onUpdate: (s) => {
          if (s.progress > 0.02 && giris.progress() < 1) giris.progress(1);
          const aksam = s.progress > 0.86;
          if (aksam !== oda._aksam) { oda._aksam = aksam; isik(aksam); gsap.to(anahtar, { autoAlpha: aksam ? 1 : 0, y: aksam ? 0 : 20, duration: 0.4, overwrite: true }); }
        },
      },
    });
    oda.to('#olcu, #olcu-y', { autoAlpha: 0, duration: 0.5 }, 0)
      .to('#hero-duvar', { clipPath: 'inset(0 0% 0 0)', duration: 2.2, ease: 'power1.inOut' }, 0.1)
      .to(h1, { '--w': 125, duration: 5.4, ease: 'power1.inOut' }, 0);
    ['zemin', 'pencere', 'perde', 'bufe', 'hali', 'kanepe', 'vazo', 'koltuk', 'yastik', 'sehpa', 'bitki', 'lamba'].forEach((ad, i) => {
      const t = 0.7 + i * 0.4, g = objeler[ad];
      oda.add(renklendir(g, 1), t);
      if (!['zemin', 'pencere', 'perde', 'hali'].includes(ad))
        oda.to(g, { y: -26, duration: 0.4, ease: 'power2.out' }, t).to(g, { y: 0, duration: 0.4, ease: 'power2.in' }, t + 0.4);
    });
    oda.to({}, { duration: 1.4 });

    /* 2. Söz */
    const soz = SplitText.create('#soz', { type: 'words' });
    gsap.from(soz.words, { opacity: 0.16, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#soz', start: 'top 78%', end: 'bottom 45%', scrub: true } });

    /* 3. Kesit: duvarların içinden yan odaya */
    let yatay;
    const kesit = $('#kesit'), serit = $('#serit');
    if (genis) {
      gsap.set(kesit, { overflow: 'clip' });
      const mesafe = () => Math.max(0, serit.scrollWidth - innerWidth);
      yatay = gsap.to(serit, { x: () => -mesafe(), ease: 'none', scrollTrigger: { trigger: kesit, start: 'top top', end: () => '+=' + mesafe(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      // Klavyeyle gezerken odağın olduğu oda ekrana gelsin
      const odakla = (e) => {
        if (!e.target.matches(':focus-visible')) return;
        const st = yatay.scrollTrigger, x = Math.min(e.target.closest('.oda').offsetLeft, mesafe());
        scrollTo(0, st.start + x);
      };
      serit.addEventListener('focusin', odakla);
      ctx.add(() => () => serit.removeEventListener('focusin', odakla));
    }
    $$('.oda').forEach((o, i) => {
      const sahne = $('.sahne', o), foto = $('.foto', o), ilk = genis && i === 0;
      if (sahne) cizgiyeCevir(sahne);
      const tl = gsap.timeline({
        scrollTrigger: genis && !ilk
          ? { trigger: o, containerAnimation: yatay, start: 'left 72%', toggleActions: 'play none none reverse' }
          : { trigger: o, start: 'top 60%', toggleActions: 'play none none reverse' },
      });
      // Fotoğraflı proje: soluk siyah beyaz bekler, sırası gelince renklenir ve yerine oturur.
      if (foto) tl.fromTo(foto, { filter: 'grayscale(1) contrast(.55) brightness(1.45)' }, { filter: 'grayscale(0) contrast(1) brightness(1)', duration: 1.2, ease: 'power2.inOut' }, 0).from(foto, { scale: 1.12, duration: 1.6, ease: 'power3.out' }, 0);
      if ($('.duvar', o)) tl.from($('.duvar', o), { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut' }, 0);
      gsap.set(o, { backgroundColor: KAGIT });
      if (sahne) $$('.o', sahne).forEach((g, k) => {
        tl.add(renklendir(g, 0.7), 0.35 + k * 0.1);
        if (k) tl.from(g, { y: 22, duration: 0.7, ease: 'back.out(1.8)' }, 0.35 + k * 0.1);
      });
      tl.from($('h3', o), { '--w': 75, duration: 1.1, ease: 'power3.out' }, 0.3);
    });

    /* 4. Plan */
    const renkler = $$('#p-renk rect'), esya = $$('#p-esya > *');
    const bas = { trigger: '#plan', start: 'top 75%' };
    gsap.from('#p-duvar path, #p-ince path, #p-olcu path', { drawSVG: '0%', duration: 1.8, ease: 'power2.inOut', stagger: 0.15, scrollTrigger: bas });
    esya.forEach((el) => { el._f = el.getAttribute('fill'); });
    gsap.set(esya, { fill: '#EEF1EF', stroke: MUREKKEP, strokeWidth: 1.6, opacity: 0 });
    gsap.set(renkler, { opacity: 0 });
    gsap.set('#p-isik circle', { scale: 0, transformOrigin: '50% 50%' });
    const adimlar = $$('.adim');
    const adimTl = (i) => gsap.timeline({ scrollTrigger: { trigger: adimlar[i], start: genis ? 'top 60%' : 'top 82%', toggleActions: 'play none none reverse' } });
    adimTl(1).to('#p-olcu', { opacity: 0, duration: 0.4 }).to(esya, { opacity: 1, duration: 0.3, stagger: 0.025 }, 0).from(esya, { y: -18, duration: 0.45, ease: 'back.out(2)', stagger: 0.025 }, 0);
    adimTl(2).to(renkler, { opacity: 1, duration: 0.7, stagger: 0.12 }).to(esya, { fill: (i, el) => el._f, strokeWidth: 0.8, duration: 0.5, stagger: 0.02 }, 0.15);
    adimTl(3).to(renkler, { filter: 'brightness(.68)', duration: 0.7 }).to('#p-isik circle', { scale: 1, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.07 }, 0.15);

    /* 5. Hizmet ve iletişim başlıkları oda gibi genişler */
    $$('.hizmet h3, #iletisim h2').forEach((h) => gsap.from(h, { '--w': 75, ease: 'none', scrollTrigger: { trigger: h, start: 'top 95%', end: 'top 50%', scrub: true } }));

    // Proje sayfasından #projeler gibi bir bağlantıyla gelince, sabitlenen sahneler hesaplandıktan sonra doğru yere git
    const git = () => { ScrollTrigger.refresh(); const h = location.hash.slice(1), hedef = h && document.getElementById(h); if (hedef && !ilkGidis) { hedef.scrollIntoView(); } ilkGidis = true; };
    document.fonts.ready.then(() => document.readyState === 'complete' ? git() : addEventListener('load', git, { once: true }));
    return () => { isik(false); };
  });
})();
