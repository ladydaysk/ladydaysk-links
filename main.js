(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  $('[data-year]').textContent = new Date().getFullYear();

  /* Cliques -> GA4 (gtag) e GTM (dataLayer). Evento LinkClick, content_name = qual botao. */
  window.dataLayer = window.dataLayer || [];
  $$('[data-track]').forEach(a => a.addEventListener('click', () => {
    const nome = a.dataset.track;
    if (typeof gtag === 'function') gtag('event', 'LinkClick', { content_name: nome, link_url: a.href });
    window.dataLayer.push({ event: 'LinkClick', content_name: nome });
  }));

  const mostrarTudo = () => $$('.perfil > *, .link, .rodape').forEach(e => {
    e.style.opacity = ''; e.style.visibility = ''; e.style.transform = '';
  });

  if (reduced || typeof window.gsap === 'undefined') { mostrarTudo(); return; }

  /* Entrada */
  gsap.set('.perfil > *', { autoAlpha: 0, y: 18 });
  gsap.set('.perfil__avatar', { autoAlpha: 0, scale: .6 });
  gsap.set('.link', { autoAlpha: 0, y: 34 });
  gsap.set('.rodape', { autoAlpha: 0, y: 14 });

  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .to('.perfil__avatar', { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'back.out(1.6)' }, .1)
    .to('.perfil > *:not(.perfil__avatar)', { autoAlpha: 1, y: 0, duration: .9, stagger: .08 }, '-=.7')
    .to('.link', { autoAlpha: 1, y: 0, duration: 1, stagger: .09, clearProps: 'transform' }, '-=.6')
    .to('.rodape', { autoAlpha: 1, y: 0, duration: .8 }, '-=.6')
    .from('.perfil__nome span', { rotate: -25, scale: 0, duration: .8, ease: 'back.out(2)' }, '-=1.2');

  /* Fundo acompanha o mouse (desktop) / o giroscópio (celular) */
  const bg = $('.bg__img');
  if (fine) {
    window.addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5) * -24;
      const y = (e.clientY / innerHeight - .5) * -24;
      bg.style.setProperty('--px', `${x}px`); bg.style.setProperty('--py', `${y}px`);
    });
  } else if ('DeviceOrientationEvent' in window) {
    window.addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;
      bg.style.setProperty('--px', `${Math.max(-20, Math.min(20, -e.gamma * .8))}px`);
      bg.style.setProperty('--py', `${Math.max(-20, Math.min(20, -(e.beta - 45) * .5))}px`);
    }, { passive: true });
  }

  /* Cards: brilho segue o mouse + magnético (desktop) */
  if (fine) {
    $$('.link').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
        card.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * .04}px`);
        card.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * .08}px`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--bx', '0px'); card.style.setProperty('--by', '0px'); });
    });
  }

  /* Rede de seguranca: nada fica invisivel se algo travar */
  setTimeout(mostrarTudo, 5000);
})();
