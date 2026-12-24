/* ZackLab — motion & interações */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page || 'home';
  const hasGsap = !!window.gsap;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- ícones ---------- */
  const ico = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12"><path d="M8 5v14l11-7z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  };

  /* ---------- header & footer compartilhados ---------- */
  const links = [['index.html', 'Início', 'home'], ['metodo.html', 'Método', 'metodo'], ['projetos.html', 'Projetos', 'projetos'], ['sobre.html', 'Sobre nós', 'sobre'], ['contato.html', 'Contato', 'contato']];
  const head = document.createElement('header');
  head.className = 'site-head';
  head.innerHTML = `<div class="wrap">
    <a class="brand" href="index.html" aria-label="ZackLab, início"><img src="assets/logo.svg" alt="">ZackLab</a>
    <nav class="nav" aria-label="Principal">${links.map(([h, t, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <a class="head-cta" href="contato.html">Agendar diagnóstico ${ico.arrow.replace('<svg', '<svg width="16" height="16"')}</a>
    <button class="burger" aria-label="Abrir menu" aria-expanded="false"><span></span><span></span></button>
  </div>`;
  document.body.prepend(head);
  $('.burger', head).addEventListener('click', e => {
    const open = document.body.classList.toggle('menu-open');
    e.currentTarget.setAttribute('aria-expanded', open);
  });

  const foot = $('footer.foot');
  if (foot) foot.innerHTML = `<div class="wrap">
    <div class="foot__grid">
      <div><a class="brand" href="index.html"><img src="assets/logo.svg" alt="">ZackLab</a>
        <p style="margin-top:1rem;max-width:34ch">Consultoria em tecnologia: IA local, automação, ERP e BI. Atendimento 100% remoto em 6 países.</p></div>
      <div><h4>Páginas</h4><ul>${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>
      <div><h4>Projetos</h4><ul><li><a href="https://zackdartdev.github.io/heyshu/" target="_blank" rel="noopener">Shu Island</a></li><li><a href="projetos.html#zenith">Zenith</a></li><li><a href="https://zackdartdev.github.io/pulsetv/" target="_blank" rel="noopener">PulseTV</a></li><li><a href="https://gothamos-neural-studio.vercel.app" target="_blank" rel="noopener">GothamOS</a></li><li><a href="https://zacklab.vercel.app/#sly" target="_blank" rel="noopener">Sly</a></li></ul></div>
      <div><h4>Contato</h4><ul><li><a href="https://wa.me/5521990315582" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="https://www.instagram.com/analyst.zack/" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://github.com/zackdartdev" target="_blank" rel="noopener">GitHub</a></li></ul></div>
    </div>
    <div class="foot__big" aria-hidden="true"><span>ZackLab</span><i class="kj"></i></div>
    <div class="foot__bottom"><span>© 2026 ZackLab · Isaac Lamego</span><span>Contrato formal, preço por escrito e LGPD desde a concepção</span></div>
  </div>`;

  /* ---------- logos: grandes empresas que já usam LLMs e automação de dados ---------- */
  const marquee = $('.marquee__track');
  if (marquee) {
    const brands = [['amazon','Amazon'],['google','Google'],['meta','Meta'],['nvidia','NVIDIA'],['salesforce','Salesforce'],['sap','SAP'],['oracle','Oracle'],['shopify','Shopify'],['stripe','Stripe'],['uber','Uber'],['airbnb','Airbnb'],['netflix','Netflix'],['spotify','Spotify'],['nubank','Nubank'],['notion','Notion']];
    const html = brands.map(([f, n]) => `<span class="clogo"><img src="assets/logos/${f}.svg" alt="" width="26" height="26"><b>${n}</b></span>`).join('');
    marquee.innerHTML = html + html;
  }

  /* ---------- filtro "goo" para o derretimento ---------- */
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs></svg>`);

  const melt = $('#melt');
  const nCols = innerWidth < 700 ? 8 : 15;
  melt.innerHTML = `<div class="melt__cols">${Array.from({ length: nCols }, () => '<div class="melt__col"></div>').join('')}</div>`;
  const cols = $$('.melt__col', melt);
  const loader = $('#loader');
  const firstVisit = !sessionStorage.getItem('zl-visited');
  sessionStorage.setItem('zl-visited', '1');

  // atraso aleatório mas estável por coluna: parece líquido escorrendo, não uma persiana
  const dripDelays = cols.map((_, i) => 0.42 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1) + (Math.abs(i - nCols / 2) / nCols) * 0.18);

  function meltAway(onDone) {
    document.body.classList.remove('is-loading');
    if (!hasGsap || reduce) { melt.dataset.state = 'hidden'; loader && (loader.style.display = 'none'); onDone && onDone(); return; }
    const tl = gsap.timeline({ onComplete: () => { melt.dataset.state = 'hidden'; melt.classList.remove('active'); gsap.set(cols, { clearProps: 'transform' }); onDone && onDone(); } });
    if (loader && loader.style.display !== 'none') {
      tl.to('.loader__inner', { scaleY: 1.5, yPercent: 30, opacity: 0, transformOrigin: '50% 0%', duration: .9, ease: 'power3.in' }, 0)
        .set(loader, { display: 'none' });
    }
    cols.forEach((c, i) => tl.to(c, { yPercent: 125, duration: 1.15, ease: 'power3.in' }, 0.05 + dripDelays[i]));
    return tl;
  }

  function meltIn(href) {
    if (!hasGsap || reduce) { location.href = href; return; }
    melt.classList.add('active'); melt.dataset.state = '';
    gsap.set(cols, { yPercent: -125 });
    const tl = gsap.timeline({ onComplete: () => { location.href = href; } });
    cols.forEach((c, i) => tl.to(c, { yPercent: 0, duration: .8, ease: 'power3.out' }, dripDelays[i] * .8));
  }

  // links internos disparam o derretimento de saída
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || (url.pathname === location.pathname && url.hash)) return;
    e.preventDefault();
    document.body.classList.remove('menu-open');
    meltIn(url.href);
  });
  addEventListener('pageshow', e => { if (e.persisted) { melt.dataset.state = 'hidden'; melt.classList.remove('active'); gsap && gsap.set(cols, { clearProps: 'transform' }); } });

  /* ---------- scroll suave ---------- */
  let lenis = null;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  if (window.Lenis && !reduce && !touch) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update); window.__lenis = lenis;
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // header some ao descer, volta ao subir
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    head.classList.toggle('scrolled', y > 40);
    head.classList.toggle('hide', y > lastY && y > 400 && !document.body.classList.contains('menu-open'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- split de títulos ---------- */
  $$('[data-reveal="split"]').forEach(el => {
    el.classList.add('split');
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.textContent = part; w.append(i); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
  });

  /* ---------- reveals que tocam na descida e na subida ---------- */
  function setupReveals() {
    if (!hasGsap || reduce) { $$('[data-reveal]').forEach(e => (e.style.opacity = 1)); return; }
    const ta = 'play reverse play reverse';
    $$('[data-reveal]').forEach(el => {
      const type = el.dataset.reveal;
      const st = { trigger: el, start: 'top 88%', end: 'bottom 8%', toggleActions: ta };
      gsap.set(el, { opacity: 1 });
      if (type === 'split') {
        gsap.fromTo($$('.w > span', el), { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'expo.out', stagger: .045, scrollTrigger: st });
      } else if (type === 'up') {
        gsap.fromTo(el, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', scrollTrigger: st });
      } else if (type === 'scale') {
        gsap.fromTo(el, { clipPath: 'inset(14% 10% 14% 10% round 32px)', scale: 1.06, opacity: .2 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: st });
      } else if (type === 'stagger') {
        gsap.fromTo(el.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: .08, scrollTrigger: st });
      } else if (type === 'fade') {
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out', scrollTrigger: st });
      }
    });

    // contadores (re-contam ao voltar)
    $$('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '';
      const fmt = v => pre + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const o = { v: 0 }; el.textContent = fmt(0);
      const run = () => gsap.fromTo(o, { v: 0 }, { v: end, duration: 2.2, ease: 'expo.out', onUpdate: () => (el.textContent = fmt(o.v)) });
      ScrollTrigger.create({ trigger: el, start: 'top 90%', onEnter: run, onEnterBack: run });
    });
  }

  /* ---------- hero ---------- */
  function heroIntro() {
    const hero = $('.hero'); if (!hero || !hasGsap) return;
    if (reduce) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__word span', { yPercent: 105, opacity: 0, duration: 1.4, stagger: .06 })
      .from('.hero__media', { y: 60, opacity: 0, duration: 1.6 }, .15)
      .from('.hero__eyebrow, .hero__sub, .hero__p, .hero__ctas', { y: 30, opacity: 0, duration: 1.1, stagger: .08 }, .35)
      .from('.pillar', { y: 30, opacity: 0, duration: 1, stagger: .08 }, .6)
      .from('.hero__index, .hero__badge', { opacity: 0, duration: 1 }, .9);
    if (touch) return;
    // parallax
    gsap.to('.hero__media', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__word', { yPercent: -30, letterSpacing: '.04em', ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__ridge', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => $('.hero__index') && $('.hero__index').style.setProperty('--p', Math.max(12, s.progress * 100) + '%') });
  }

  // brasas subindo no hero
  function embers() {
    const c = $('.hero__embers'); if (!c || reduce || touch || innerWidth < 900) return;
    const ctx = c.getContext('2d'); let w, h, dpr = Math.min(devicePixelRatio, 1.5);
    const size = () => { w = c.width = c.offsetWidth * dpr; h = c.height = c.offsetHeight * dpr; };
    size(); addEventListener('resize', size);
    const ps = Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, s: Math.random() * .0016 + .0005, d: Math.random() * Math.PI * 2, a: Math.random() * .7 + .2 }));
    let vis = true, last = 0; new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(c);
    (function f(t = 0) {
      requestAnimationFrame(f); if (!vis || document.hidden || t - last < 33) return; last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y -= p.s; p.d += .02; p.x += Math.sin(p.d) * .0006;
        if (p.y < -.02) { p.y = 1.02; p.x = .35 + Math.random() * .65; }
        const fade = Math.min(1, (1 - p.y) * 3) * Math.min(1, p.y * 2);
        ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * dpr, 0, 7);
        ctx.fillStyle = `rgba(255,${120 + (p.r * 40) | 0},40,${p.a * fade})`; ctx.fill();
      }
    })();
  }

  /* ---------- dispositivo dobrável ---------- */
  function foldDevice() {
    const sec = $('.fold-sec'); if (!sec) return;
    const dev = $('.device', sec);
    // com WebGL, o aparelho é renderizado em 3D real por fold3d.js; aqui só controlamos texto e progresso
    const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
    if (webgl && hasGsap) {
      dev.style.display = 'none';
      const steps = $$('.fold-step', sec), dots = $$('.fold-progress i', sec); let last = -1;
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => {
        const p = (window.__foldP = s.progress);
        const si = p < .24 ? 0 : p < .52 ? 1 : p < .76 ? 2 : 3;
        if (si !== last) { steps.forEach((x, i) => x.classList.toggle('on', i === si)); dots.forEach((d, i) => d.classList.toggle('on', i <= si)); last = si; }
      } });
      return;
    }
    const appUI = `<div class="app">
      <div class="app__side"><div class="brand" style="font-size:11px;gap:6px;margin-bottom:8px"><img src="assets/logo.svg" style="width:18px;height:18px" alt="">Gotham OS</div>
        <div class="it on"><i></i>Agente executivo</div><div class="it"><i></i>Conciliação</div><div class="it"><i></i>BI semanal</div><div class="it"><i></i>Documentos</div>
        <div style="margin-top:auto;font-size:9px;color:var(--dim)">Juggernaut · local<br>0 bytes enviados</div></div>
      <div class="app__main">
        <div class="app__bar"><b>Bom dia, Isaac.</b><span class="chip">3 agentes ativos</span></div>
        <div class="msg me" data-at=".56">Fecha a margem do Q3 e me diz onde estamos perdendo.</div>
        <div class="msg" data-at=".62">Cruzei 12.480 linhas do Protheus. Removi 214 duplicatas. Três centros de custo explicam 71% da queda.</div>
        <div class="kpis" data-at=".68"><div class="kpi"><span>Margem</span><b>18,4%</b><em>+2,1 pp</em></div><div class="kpi"><span>Retrabalho</span><b>−64%</b><em>no piloto</em></div><div class="kpi"><span>Nuvem</span><b>0 B</b><em>air-gapped</em></div></div>
        <div class="fbars" data-at=".74">${[38, 52, 44, 66, 58, 74, 62, 88, 80, 96].map((v, i) => `<i style="--v:${v};--d:${i}"></i>`).join('')}</div>
        <div class="msg" data-at=".8">Relatório salvo em /Gotham/Relatórios/margem_q3.pdf</div>
      </div></div>`;
    dev.innerHTML = `
      <div class="half half--l">
        <div class="face face--front"><div class="screen"><div class="screen__view"><div class="screen__ui">${appUI}</div><div class="crease"></div><div class="glare"></div></div></div></div>
        <div class="face face--back"><div class="backplate"></div><div class="cover"><div class="cover__ui"><div class="cover__date">quarta, 2 de dezembro</div><div class="cover__time">09:41</div>
          <div class="cover__note"><img src="assets/logo.svg" alt=""><div><b>Gotham OS</b><br>Conciliação bancária concluída. Nenhum dado saiu da sua rede.</div></div></div></div></div>
        <div class="edge edge--top"></div><div class="edge edge--bot"></div><div class="edge edge--side"></div><div class="edge edge--hinge"></div>
      </div>
      <div class="half half--r">
        <div class="face face--front"><div class="screen"><div class="screen__view"><div class="screen__ui">${appUI}</div><div class="crease"></div><div class="glare"></div></div></div></div>
        <div class="face face--back"><div class="backplate"></div><div class="cam"><div class="lens"></div><div class="lens"></div><div class="flash"></div></div><img class="backlogo" src="assets/logo.svg" alt=""></div>
        <div class="edge edge--top"></div><div class="edge edge--bot"></div><div class="edge edge--side"></div><div class="edge edge--hinge"></div>
      </div>`;
    const L = $('.half--l', dev);
    const steps = $$('.fold-step', sec), dots = $$('.fold-progress i', sec);
    const timed = $$('[data-at]', dev);
    const W = parseFloat(getComputedStyle(dev).getPropertyValue('--w')) || 190;

    let p = 0, cur = { a: 180, ry: -165, rx: 10, tx: 0 }, drag = 0, dragV = 0, dragging = false, lx = 0;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const target = () => {
      const k1 = ease(clamp(p / .24, 0, 1));            // giro: costas → capa
      const k2 = ease(clamp((p - .26) / .28, 0, 1));    // abertura
      const k3 = clamp((p - .56) / .44, 0, 1);          // deriva final
      const a = 180 * (1 - k2);
      const ry = -165 + 165 * k1 + (-16 * Math.sin(k2 * Math.PI)) + (-10 + 20 * k3);
      const rx = 10 - 6 * k1 + 4 * k2 - 6 * k3;
      return { a, ry, rx, tx: -W / 2 * (a / 180) };
    };
    if (hasGsap) {
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => (p = s.progress) });
    }
    const stage = $('.fold-stage', sec);
    stage.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (!dragging) return; dragV = (e.clientX - lx) * .5; drag += dragV; lx = e.clientX; });
    const up = () => (dragging = false);
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

    let lastStep = -1;
    const tick = () => {
      const t = target(), f = reduce ? 1 : .085;
      for (const k in cur) cur[k] += (t[k] - cur[k]) * f;
      if (!dragging) drag *= .93;
      dev.style.transform = `translateX(${cur.tx}px) rotateX(${cur.rx}deg) rotateY(${cur.ry + drag}deg)`;
      L.style.transform = `rotateY(${cur.a}deg)`;
      dev.style.setProperty('--gx', `${50 + (cur.ry + drag) * 1.6}%`);
      $$('.glare', dev).forEach(g => (g.style.backgroundPosition = `${50 + (cur.ry + drag) * 2}% 0`));
      const si = p < .24 ? 0 : p < .52 ? 1 : p < .76 ? 2 : 3;
      if (si !== lastStep) { steps.forEach((s, i) => s.classList.toggle('on', i === si)); dots.forEach((d, i) => d.classList.toggle('on', i <= si)); lastStep = si; }
      timed.forEach(el => el.classList.toggle('on', p >= parseFloat(el.dataset.at)));
    };
    hasGsap ? gsap.ticker.add(tick) : (function r() { tick(); requestAnimationFrame(r); })();
  }

  /* ---------- iMac & tablet (método) ---------- */
  function showcases() {
    if (!hasGsap || reduce) { $$('.toast').forEach(t => t.classList.add('on')); return; }
    const imac = $('.imac');
    if (imac) {
      gsap.fromTo(imac, { rotateX: 32, y: 90, scale: .86 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.imac-wrap', start: 'top bottom', end: 'center 55%', scrub: 1 } });
      const line = $('.dash__chart .ln');
      if (line) { const L = line.getTotalLength(); gsap.fromTo(line, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.imac-wrap', start: 'top 70%', end: 'center 45%', scrub: 1 } }); }
    }
    const tab = $('.tablet');
    if (tab) {
      gsap.fromTo(tab, { rotateY: -18, rotateX: 12, scale: .9 }, { rotateY: 0, rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.tablet-wrap', start: 'top bottom', end: 'center 55%', scrub: 1 } });
      $$('.anno path', tab).forEach((pth, i) => {
        const L = pth.getTotalLength();
        gsap.fromTo(pth, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.tablet-wrap', start: `top ${60 - i * 8}%`, end: `center ${45 - i * 8}%`, scrub: 1 } });
      });
      ScrollTrigger.create({ trigger: '.tablet-wrap', start: 'center 60%', end: 'bottom top', toggleClass: { targets: '.toast', className: 'on' } });
      const ca = $('.cursor--a'), cb = $('.cursor--b');
      ScrollTrigger.create({ trigger: '.tablet-wrap', start: 'top 70%', end: 'bottom 20%', onUpdate: s => {
        const q = s.progress;
        ca && (ca.style.transform = `translate(${40 + q * 220}px, ${190 - q * 120}px)`);
        cb && (cb.style.transform = `translate(${520 - q * 140}px, ${60 + q * 150}px)`);
      } });
    }
    // parallax dos prints
    $$('.browser__shot img').forEach(img => gsap.fromTo(img, { yPercent: 0 }, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: img.closest('.browser'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  }

  /* ---------- demos ao vivo dos projetos (site real dentro do notebook) ---------- */
  function liveDemos() {
    const PROJ = [
      { id: 'shu', name: 'Shu Island', url: 'https://zackdartdev.github.io/heyshu/', shot: 'assets/shots/heyshu.png', d: 'Assistente de voz offline que vive num notch no topo da tela, para Windows e Mac.' },
      { id: 'pulsetv', name: 'PulseTV', url: 'https://zackdartdev.github.io/pulsetv/', shot: 'assets/shots/pulsetv.png', d: 'Seus streamings, TV ao vivo e YouTube em um só player, no celular, na TV e no PC.' },
      { id: 'gotham', name: 'GothamOS', url: 'https://gothamos-neural-studio.vercel.app', shot: 'assets/shots/gotham.png', d: 'Inteligência operacional: dados, sistemas e decisões em uma camada só.' },
      { id: 'sly', name: 'Sly', url: 'https://zacklab.vercel.app/#sly', shot: 'assets/shots/sly.png', d: 'Hub de performance cognitiva em trilhas de microaulas, no formato de um streaming.' },
    ];
    $$('[data-live]').forEach(root => {
      root.innerHTML = `
        <div class="live__tabs" role="tablist" aria-label="Escolher projeto">${PROJ.map((p, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}"><span class="live__dot"></span>${p.name}</button>`).join('')}</div>
        <div class="mbp">
          <div class="mbp__lid"><div class="mbp__bezel"><span class="mbp__notch"></span>
            <div class="mbp__screen">
              <iframe title="Demo ao vivo" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>
              <div class="mbp__poster"><img alt="" loading="lazy" decoding="async"><button class="mbp__play" type="button"><span class="mbp__playicon"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="mbp__playtxt">Rodar o site ao vivo</span></button></div>
              <div class="mbp__glass"></div>
            </div></div></div>
          <div class="mbp__base"><span></span></div>
          <div class="mbp__shadow"></div>
        </div>
        <div class="live__meta"><p class="live__desc"></p><a class="proj__link live__open" target="_blank" rel="noopener">Abrir em nova aba <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg></a></div>`;
      const frame = $('iframe', root), screen = $('.mbp__screen', root), poster = $('.mbp__poster', root), img = $('img', poster);
      const fit = () => { const w = screen.clientWidth; frame.style.transform = `scale(${w / 1440})`; frame.style.height = (screen.clientHeight / (w / 1440)) + 'px'; };
      new ResizeObserver(fit).observe(screen); fit();
      let cur = -1, armed = false;
      function show(i) {
        if (i === cur) return; cur = i; const p = PROJ[i];
        $$('.live__tabs button', root).forEach((b, k) => b.setAttribute('aria-selected', k === i));
        $('.live__desc', root).textContent = p.d; $('.live__open', root).href = p.url;
        img.src = p.shot; poster.classList.remove('off');
        if (armed) { frame.src = p.url; poster.classList.add('loading'); }
      }
      frame.addEventListener('load', () => { if (armed && frame.src && frame.src !== 'about:blank') setTimeout(() => { poster.classList.add('off'); poster.classList.remove('loading'); }, 350); });
      $('.live__tabs', root).addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
      $('.mbp__play', root).addEventListener('click', () => { armed = true; frame.src = PROJ[cur].url; poster.classList.add('loading'); $('.mbp__playtxt', root).textContent = 'Carregando o site'; });
      show(0);
      if (hasGsap && !reduce && !touch) gsap.fromTo($('.mbp__lid', root), { rotateX: -70 }, { rotateX: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top 95%', end: 'top 35%', scrub: 1 } });
    });
  }

  /* ---------- contato: monta a mensagem do WhatsApp ---------- */
  const form = $('#contact-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const txt = `Olá, Isaac! Sou ${d.get('nome')}${d.get('empresa') ? ' da ' + d.get('empresa') : ''}.\nInteresse: ${d.get('assunto')}\n\n${d.get('msg')}`;
    window.open('https://wa.me/5521990315582?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });

  /* ---------- iMac com demo automatizada (Gotham OS -> Sly) ---------- */
  function imacDemo() {
    const el = $('.imx-mount'); if (!el || !window.IMX) return;
    el.innerHTML = window.IMX.html;
    window.IMX.run(el, 'pt');
    const dev = $('.imx-dev', el), hero = $('.hero');
    if (dev && hero && !reduce && !touch) {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const tilt = () => {
        cx += (tx - cx) * .08; cy += (ty - cy) * .08;
        dev.style.setProperty('--iy', (-6 + cx * 10).toFixed(2) + 'deg'); dev.style.setProperty('--ix', (2 - cy * 6).toFixed(2) + 'deg');
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(tilt) : 0;
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(tilt); };
      hero.addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5); kick(); });
      hero.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
    }
  }

  /* ---------- sequência de entrada ---------- */
  function start() {
    setupReveals(); embers(); imacDemo(); foldDevice(); liveDemos(); showcases();
    meltAway(() => ScrollTrigger && ScrollTrigger.refresh());
    // hero entra enquanto a tela derrete
    setTimeout(heroIntro, firstVisit ? 350 : 150);
  }

  if (firstVisit && loader && !reduce) {
    document.body.classList.add('is-loading');
    const count = $('.loader__count'), bar = $('.loader__bar i');
    let shown = 0, loaded = false;
    addEventListener('load', () => (loaded = true)); setTimeout(() => (loaded = true), 5000);
    const t0 = performance.now();
    (function step(now) {
      const minT = Math.min(1, (now - t0) / 1900);
      const goal = loaded ? 100 : Math.min(92, minT * 100);
      shown += (Math.min(goal, minT * 100) - shown) * .12;
      if (minT >= 1 && loaded && shown > 99.4) shown = 100;
      count.textContent = Math.round(shown); bar.style.width = shown + '%';
      if (shown < 100) requestAnimationFrame(step); else setTimeout(start, 220);
    })(t0);
  } else {
    loader && (loader.style.display = 'none');
    requestAnimationFrame(start);
  }
})();
