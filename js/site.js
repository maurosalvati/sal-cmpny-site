/* Movimento SAL: entradas expo.out, trocas de cena power2.inOut. Só transform e opacity, para não travar o scroll. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let lenis;

  /* ---- abertura: a página só destrava quando o vídeo termina ---- */
  const video = $('#intro');
  if (video && raiz.classList.contains('abrindo')) {
    const fora = [$('main').querySelectorAll(':scope > :not(.hero)'), [$('.pe'), $('.topo')]].flatMap(x => [...x]);
    fora.forEach(e => e.inert = true);
    scrollTo(0, 0);
    let fim = false;
    const abre = () => {
      if (fim) return; fim = true; clearTimeout(espera); clearTimeout(limite);
      raiz.classList.remove('abrindo'); fora.forEach(e => e.inert = false);
      lenis && lenis.start(); window.ScrollTrigger && ScrollTrigger.refresh();
      video.pause();
    };
    const espera = setTimeout(() => { if (video.currentTime < .05) abre(); }, 5000), limite = setTimeout(abre, 14000);
    video.addEventListener('ended', abre);
    video.addEventListener('error', abre, true);
    $('.saltar').addEventListener('click', abre);
    addEventListener('keydown', e => e.key === 'Escape' && abre());
    const p = video.play(); p && p.catch(abre);
  }

  // clique interno para o início não repete o vídeo
  $$('a[href="index.html"]').forEach(a => a.addEventListener('click', () => { try { sessionStorage.sal = 1; } catch {} }));

  /* ---- palco: troca de mundo com cortina ---- */
  const troca = (palco, i, seco) => {
    const novo = palco.children[i], velho = $('.on', palco);
    if (!novo || novo === velho) return;
    $$('.antes', palco).forEach(e => e.classList.remove('antes'));
    velho && velho.classList.replace('on', 'antes');
    novo.classList.add('on');
    if (reduz || seco) return;
    const op = { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)' };
    novo.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], op);
    $('.pessoa', novo).animate([{ transform: 'translateY(22%)' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.16,1,.3,1)' });
  };

  /* ---- menu ---- */
  const bt = $('.abrir'), menu = $('#menu');
  const poe = v => {
    bt.setAttribute('aria-expanded', v); bt.firstElementChild.textContent = v ? 'Fechar' : 'Menu';
    menu.classList.toggle('aberto', v); $('.topo').classList.remove('some'); menu.inert = !v; $('main').inert = v; $('.pe').inert = v;
    lenis && (v ? lenis.stop() : lenis.start()); document.body.style.overflow = v ? 'hidden' : '';
  };
  bt.addEventListener('click', () => poe(bt.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { poe(false); bt.focus(); } });
  [menu, $('.pe-topo')].forEach(bl => {
    const pl = $('[data-palco]', bl);
    $$('a[data-mundo]', bl).forEach(a => ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => troca(pl, +a.dataset.mundo))));
  });
  addEventListener('pageshow', e => e.persisted && poe(false));

  /* ---- acordeão: só uma aberta ---- */
  $$('[data-faq]').forEach(cx => {
    const qs = $$('.faq-q', cx), pl = $('#palco-faq');
    qs.forEach(q => q.addEventListener('click', () => {
      const aberta = q.getAttribute('aria-expanded') === 'true';
      qs.forEach(o => o.setAttribute('aria-expanded', o === q && !aberta));
      if (!aberta && pl && q.dataset.mundo) troca(pl, +q.dataset.mundo);
    }));
  });

  /* ---- copiar a mensagem ao abrir o direct ---- */
  const aviso = $('.aviso'); let tempo;
  const diz = t => { aviso.textContent = t; aviso.classList.add('on'); clearTimeout(tempo); tempo = setTimeout(() => aviso.classList.remove('on'), 4500); };
  $$('[data-copia]').forEach(a => a.addEventListener('click', () => {
    const c = navigator.clipboard;
    (c ? c.writeText(a.dataset.copia) : Promise.reject()).then(() => diz('Mensagem copiada. Cole no direct.'), () => diz('Escreva o nome da camiseta no direct.'));
  }));

  /* ---- montador de pedido ---- */
  const f = $('#pedido');
  if (f) {
    const pl = $('.montador [data-palco]'), env = $('#enviar'), pv = $('#previa');
    const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);
    const monta = seco => {
      const r = $('[name=peca]:checked', f), s = $$('[name=saber]:checked', f).map(x => x.value), n = f.nome.value.trim();
      const t = `Oi!${n ? ` Sou ${n}.` : ''} Quero a camiseta ${r.dataset.n}.${s.length ? ` Pode me passar ${lista(s)}?` : ''}`;
      pv.textContent = t; env.dataset.copia = t; troca(pl, +r.value, seco === true);
    };
    f.addEventListener('input', monta); f.addEventListener('submit', e => e.preventDefault());
    const h = location.hash.slice(1), alvo = h && document.getElementById('p-' + h);
    if (alvo) alvo.checked = true;
    monta(true);
  }

  /* ---- filtro da coleção ---- */
  const fs = $$('.filtros button');
  fs.forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.f, aplica = () => {
      fs.forEach(o => o.setAttribute('aria-pressed', o === b));
      const cs = $$('.grade .cartao'); cs.forEach(c => c.hidden = v !== 'todas' && !c.dataset.t.split(' ').includes(v));
      $('.grade').classList.toggle('filtrada', v !== 'todas');
      $('#conta').textContent = cs.filter(c => !c.hidden).length + ' camisetas';
      window.ScrollTrigger && ScrollTrigger.refresh();
    };
    document.startViewTransition && !reduz ? document.startViewTransition(aplica) : aplica();
  }));

  /* ---- versículo: tocar na palavra ou rolar ---- */
  const verso = $('.verso'), pal = $$('.verso-txt button'), notas = $$('.verso-notas>div');
  const marca = i => { pal.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); notas.forEach((n, k) => n.classList.toggle('on', k === i)); };
  pal.forEach((b, i) => b.addEventListener('click', () => {
    if (!raiz.classList.contains('motion')) return marca(i);
    const y = verso.offsetTop + (verso.offsetHeight - innerHeight) * (i + .5) / pal.length;
    lenis ? lenis.scrollTo(y) : scrollTo(0, y);
  }));

  /* ---- índice das páginas legais ---- */
  const idx = $$('.legais nav a');
  if (idx.length) {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && idx.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id))), { rootMargin: '-20% 0px -65% 0px' });
    $$('.legais article').forEach(a => io.observe(a)); idx[0].classList.add('on');
  }

  /* ---- movimento com GSAP; sem ele (ou com reduced-motion) o site se lê inteiro ---- */
  if (reduz || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  raiz.classList.add('motion');

  if (window.Lenis && fino) {
    lenis = new Lenis({ duration: 1.05, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    raiz.classList.contains('abrindo') && lenis.stop();
  }

  const topo = $('.topo'); let ant = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - ant) < 6) return;
    topo.classList.toggle('some', y > ant && y > 200 && !menu.classList.contains('aberto')); ant = y;
  }, { passive: true });

  /* desfile: cada mundo entra por cima do anterior, com pausa em cada camiseta */
  const df = $('.desfile');
  if (df) {
    const ps = $$('.passo', df), N = ps.length, barra = $('.barra i', df);
    const mostra = p => { const x = p * (N - 1); ps.forEach((e, k) => { const v = Math.abs(k - x) < 1.25 ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; }); };
    const tl = gsap.timeline({ defaults: { duration: .68, ease: 'power2.inOut' }, scrollTrigger: { trigger: df, start: 'top top', end: 'bottom bottom', scrub: .5, onUpdate: s => mostra(s.progress), onRefresh: s => mostra(s.progress) } });
    ps.slice(1).forEach((e, k) => {
      const t = k + .16;
      tl.fromTo(e, { xPercent: 100 }, { xPercent: 0 }, t).to(ps[k], { xPercent: -32 }, t)
        .fromTo($('.pessoa', e), { xPercent: 55 }, { xPercent: 0 }, t).fromTo($('.tinta', e), { xPercent: -38 }, { xPercent: 0 }, t);
    });
    tl.fromTo(barra, { scaleX: 1 / N }, { scaleX: 1, ease: 'none', duration: N - 1 }, 0);
    // aquece as imagens antes de entrar em cena, para a troca não engasgar
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); $$('img', df).forEach(i => { i.loading = 'eager'; i.decode && i.decode().catch(() => {}); }); } }, { rootMargin: '150% 0px' }).observe(df);
    ps.forEach((e, k) => e.addEventListener('focus', () => { if (e.matches(':focus-visible')) scrollTo(0, df.offsetTop + (df.offsetHeight - innerHeight) * k / (N - 1)); }));
    if (fino) {
      const c = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cursor', textContent: 'Ver' }));
      const x = gsap.quickTo(c, 'x', { duration: .45, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: .45, ease: 'power3' });
      df.addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); c.classList.toggle('vai', !e.target.closest('.ver')); });
      df.addEventListener('pointerleave', () => c.classList.remove('vai'));
    }
    gsap.to('.hero-midia', { scale: 1.18, ease: 'none', scrollTrigger: { trigger: df, start: 'top bottom', end: 'top top', scrub: true } });
  }

  $$('.mural-col').forEach(c => gsap.fromTo(c, { yPercent: -c.dataset.vel / 2 }, { yPercent: +c.dataset.vel / 2, ease: 'none', scrollTrigger: { trigger: '.mural', start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* produto: a foto cresce e o scroll aproxima até a estampa */
  const zm = $('.zoom');
  if (zm) {
    const li = $$('.zoom-txt li', zm), solo = matchMedia('(max-width:860px)').matches;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: zm, start: 'top top', end: 'bottom bottom', scrub: .4 } });
    tl.fromTo('.zoom-fixo img', { scale: 1 }, { scale: solo ? 2.1 : 1.7, duration: 3 }, 0);
    li.forEach((e, i) => { tl.fromTo(e, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, i * .95 + .05); if (solo && i < 2) tl.to(e, { opacity: 0, duration: .25 }, i * .95 + .75); });
  }

  /* do texto à camiseta */
  const cn = $('.cena');
  if (cn) {
    const q = $$('.cena-q', cn), li = $$('.cena-lado li', cn); li[0].classList.add('on');
    const tl = gsap.timeline({ defaults: { duration: .7, ease: 'power2.inOut' }, scrollTrigger: { trigger: cn, start: 'top top', end: 'bottom bottom', scrub: .5, onUpdate: s => { const i = Math.min(2, Math.floor(s.progress * 2.4 + .2)); li.forEach((e, k) => e.classList.toggle('on', k === i)); } } });
    [1, 2].forEach(i => tl.fromTo(q[i], { yPercent: 100 }, { yPercent: 0 }, i - .75).to(q[i - 1], { yPercent: -25 }, i - .75).fromTo(q[i].firstElementChild, { scale: 1.25 }, { scale: 1 }, i - .75));
    tl.to({}, { duration: .35 });
  }

  if (verso) ScrollTrigger.create({ trigger: verso, start: 'top top', end: 'bottom bottom', onUpdate: s => marca(Math.min(pal.length - 1, Math.floor(s.progress * pal.length))) });

  /* texto que acende com o scroll */
  $$('.acende').forEach(el => {
    const t = el.textContent; el.innerHTML = t.split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
    gsap.fromTo(el.children, { opacity: .2 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true } });
  });

  /* títulos: palavras sobem de trás de uma máscara */
  $$('[data-split]').forEach(el => {
    const t = el.textContent.trim(); el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map(w => `<span class="linha" aria-hidden="true"><span>${w}</span></span>`).join(' ');
    gsap.from($$('.linha>span', el), { yPercent: 118, duration: 1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  $$('[data-reveal]').forEach(el => gsap.from(el, { y: 44, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));

  /* cabeças de página: pessoa e estampa entram; no computador seguem o mouse */
  $$('[data-mouse]').forEach(m => {
    const p = $('.pessoa', m), t = $('.tinta', m);
    gsap.from(p, { yPercent: 14, duration: 1.2, ease: 'expo.out' }); gsap.from(t, { scale: 1.12, opacity: 0, duration: 1.2, ease: 'expo.out' });
    if (!fino) return;
    const px = gsap.quickTo(p, 'x', { duration: .9, ease: 'power3' }), tx = gsap.quickTo(t, 'x', { duration: 1.1, ease: 'power3' });
    m.parentElement.addEventListener('pointermove', e => { const d = e.clientX / innerWidth - .5; px(d * 26); tx(d * -44); });
  });
  $$('.proxima .pessoa').forEach(p => gsap.fromTo(p, { yPercent: 28 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: p.closest('.proxima'), start: 'top bottom', end: 'bottom bottom', scrub: true } }));

  if (fino) $$('[data-magnetic]').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .2); y((e.clientY - r.top - r.height / 2) * .28); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
