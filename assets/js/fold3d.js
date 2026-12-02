/* iPhone Duo (dobrável estilo livro) em 3D real.
   Desempenho: o Three.js só é baixado quando a seção chega perto da tela,
   e um quadro só é desenhado quando algo muda (rolagem, arraste, animação da tela). */
const stage = document.querySelector('.fold-stage');
if (stage) {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); boot(); } }, { rootMargin: '900px 0px' });
  io.observe(stage);
}

async function boot() {
  let THREE, RoomEnvironment;
  try {
    THREE = await import('three');
    ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
  } catch (e) { return; }
  init(THREE, RoomEnvironment);
}

function init(THREE, RoomEnvironment) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 768px), (hover: none)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: mobile ? 'low-power' : 'high-performance' });
  } catch (e) { return; }
  window.__fold3d = true;
  stage.classList.add('is-3d');
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.className = 'fold-canvas';
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  // luz da referência: fria no preenchimento, recorte carmesim atrás
  scene.add(new THREE.HemisphereLight(0xe2e8f0, 0x0f172a, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 4, 5); scene.add(key);
  const fill = new THREE.DirectionalLight(0x93c5fd, 0.5); fill.position.set(-4, 1, 3); scene.add(fill);
  const rim = new THREE.PointLight(0xe50914, 26, 12, 2); rim.position.set(-2.6, 1.2, -2.4); scene.add(rim);
  const amber = new THREE.PointLight(0xeb823c, 12, 10, 2); amber.position.set(2.8, -1.2, -1.8); scene.add(amber);

  /* ---------- proporções do iPhone Duo: cada metade é um iPhone largo ---------- */
  const W = 1.18, H = 1.62, T = 0.052, R = 0.2, B = 0.012;
  const RED = '#E50914', AMBER = '#EB823C';
  const mirror = c => [c[1], c[0], c[3], c[2]];

  const Mat = mobile ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial;
  const titanium = new Mat({ color: 0x2b3240, metalness: 0.92, roughness: 0.26, ...(mobile ? {} : { clearcoat: 0.4, clearcoatRoughness: 0.25 }) });
  const backGlass = new Mat({ color: 0x1a202b, metalness: 0.35, roughness: 0.5, ...(mobile ? {} : { clearcoat: 0.8, clearcoatRoughness: 0.5 }) });
  const blackGlass = new THREE.MeshStandardMaterial({ color: 0x030304, metalness: 0.2, roughness: 0.12 });
  const darkEdge = new THREE.MeshStandardMaterial({ color: 0x10141c, metalness: 0.9, roughness: 0.2 });

  function rrShape(w, h, r, corners) { // corners: [tl, tr, br, bl]
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    const [tl, tr, br, bl] = corners.map(k => Math.max(0.0005, r * k));
    s.moveTo(x + bl, y); s.lineTo(x + w - br, y); s.quadraticCurveTo(x + w, y, x + w, y + br);
    s.lineTo(x + w, y + h - tr); s.quadraticCurveTo(x + w, y + h, x + w - tr, y + h);
    s.lineTo(x + tl, y + h); s.quadraticCurveTo(x, y + h, x, y + h - tl);
    s.lineTo(x, y + bl); s.quadraticCurveTo(x, y, x + bl, y);
    return s;
  }
  function panel(w, h, r, corners, uv) {
    const g = new THREE.ShapeGeometry(rrShape(w, h, r, corners), 10);
    const pos = g.attributes.position, u = g.attributes.uv, [u0, u1] = uv || [0, 1];
    for (let i = 0; i < pos.count; i++) u.setXY(i, u0 + ((pos.getX(i) + w / 2) / w) * (u1 - u0), (pos.getY(i) + h / 2) / h);
    return g;
  }
  // corpo: laterais retas e cantos grandes como iPhone; do lado da dobradiça, quase retos
  function body(c) {
    const g = new THREE.ExtrudeGeometry(rrShape(W - 2 * B, H - 2 * B, R, c), { depth: T - 2 * B, bevelEnabled: true, bevelSize: B, bevelThickness: B, bevelSegments: 3, curveSegments: 14 });
    g.translate(0, 0, -(T - 2 * B) / 2);
    return g;
  }

  /* ---------- telas em canvas ---------- */
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, x: c.getContext('2d'), w, h }; };
  const inner = mk(mobile ? 1000 : 1400, mobile ? 686 : 960), cover = mk(mobile ? 520 : 700, mobile ? 714 : 960);
  const innerTex = new THREE.CanvasTexture(inner.c); innerTex.colorSpace = THREE.SRGBColorSpace; innerTex.anisotropy = 4;
  const coverTex = new THREE.CanvasTexture(cover.c); coverTex.colorSpace = THREE.SRGBColorSpace; coverTex.anisotropy = 4;
  const innerMat = new THREE.MeshBasicMaterial({ map: innerTex, toneMapped: false });
  const coverMat = new THREE.MeshBasicMaterial({ map: coverTex, toneMapped: false });
  const glassTop = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.07, depthWrite: false });

  const device = new THREE.Group(); scene.add(device);
  const leftPivot = new THREE.Group(); leftPivot.position.z = T / 2; device.add(leftPivot);
  const rightPivot = new THREE.Group(); rightPivot.position.z = T / 2; device.add(rightPivot);

  function half(side) {
    const sx = side === 'L' ? -1 : 1, g = new THREE.Group();
    const c = side === 'L' ? [1, 0.06, 0.06, 1] : [0.06, 1, 1, 0.06];
    g.position.set(sx * (W / 2), 0, -T / 2);
    g.add(new THREE.Mesh(body(c), titanium));
    // vidro preto frontal (borda fina) + tela
    const front = new THREE.Mesh(panel(W - 0.016, H - 0.016, R * 0.95, c), blackGlass);
    front.position.set(sx * -0.008, 0, T / 2 + 0.0008); g.add(front);
    const scr = new THREE.Mesh(panel(W - 0.05, H - 0.07, R * 0.8, c, side === 'L' ? [0, 0.5] : [0.5, 1]), innerMat);
    scr.position.set(sx * -0.025, 0, T / 2 + 0.0016); g.add(scr);
    const gl = new THREE.Mesh(front.geometry, glassTop); gl.position.copy(front.position); gl.position.z += 0.0014; g.add(gl);
    // traseira (espelhada porque está virada para trás)
    const back = new THREE.Mesh(panel(W - 0.012, H - 0.012, R * 0.97, mirror(c)), side === 'L' ? blackGlass : backGlass);
    back.rotation.y = Math.PI; back.position.set(sx * -0.006, 0, -T / 2 - 0.0008); g.add(back);
    return g;
  }
  const L = half('L'), Rh = half('R');
  leftPivot.add(L); rightPivot.add(Rh);

  // tela externa (capa) na traseira da metade esquerda
  const coverScr = new THREE.Mesh(panel(W - 0.06, H - 0.07, R * 0.8, [0.06, 1, 1, 0.06]), coverMat);
  coverScr.rotation.y = Math.PI; coverScr.position.set(0.016, 0, -T / 2 - 0.0018); L.add(coverScr);
  const coverGlass = new THREE.Mesh(panel(W - 0.016, H - 0.016, R * 0.95, [0.06, 1, 1, 0.06]), glassTop);
  coverGlass.rotation.y = Math.PI; coverGlass.position.set(0.008, 0, -T / 2 - 0.0026); L.add(coverGlass);

  // plataforma de câmera horizontal em pílula, na traseira da metade direita
  const cam = new THREE.Group();
  const pw = 0.6, ph = 0.25;
  cam.add(new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(pw, ph, ph / 2, [1, 1, 1, 1]), { depth: 0.018, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 18 }), darkEdge));
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x3a4252, metalness: 1, roughness: 0.16 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x04060b, metalness: 0.6, roughness: 0.05 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0x1b2a52, metalness: 0.7, roughness: 0.08, emissive: 0x0a1230 });
  [-0.15, 0.04].forEach(x => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.03, 40), ringMat); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0, 0.034); cam.add(ring);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.032, 40), lensMat); lens.rotation.x = Math.PI / 2; lens.position.set(x, 0, 0.036); cam.add(lens);
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.026, 24), coreMat); core.position.set(x, 0, 0.0525); cam.add(core);
  });
  const flash = new THREE.Mesh(new THREE.CircleGeometry(0.026, 24), new THREE.MeshBasicMaterial({ color: 0xfff6dc })); flash.position.set(0.19, 0.04, 0.0275); cam.add(flash);
  const mic = new THREE.Mesh(new THREE.CircleGeometry(0.01, 12), new THREE.MeshBasicMaterial({ color: 0x000000 })); mic.position.set(0.19, -0.05, 0.0275); cam.add(mic);
  cam.rotation.y = Math.PI; cam.position.set(W / 2 - pw / 2 - 0.09, H / 2 - ph / 2 - 0.09, -T / 2 - 0.002); Rh.add(cam);

  // logo discreta na traseira
  const logoTex = new THREE.TextureLoader().load('assets/logo.svg', () => (dirty = true)); logoTex.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, opacity: 0.85 }));
  logo.rotation.y = Math.PI; logo.position.set(0, -0.12, -T / 2 - 0.0016); Rh.add(logo);

  // botões laterais (volume e ação na metade esquerda, ligar na direita)
  const btn = new THREE.MeshStandardMaterial({ color: 0x3a4252, metalness: 0.95, roughness: 0.22 });
  const addBtn = (parent, x, y, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.014, h, 0.022), btn); m.position.set(x, y, 0); parent.add(m); };
  addBtn(L, -W / 2 - 0.004, 0.42, 0.16); addBtn(L, -W / 2 - 0.004, 0.2, 0.16); addBtn(L, -W / 2 - 0.004, 0.64, 0.07);
  addBtn(Rh, W / 2 + 0.004, 0.3, 0.24);

  // lombada da dobradiça (aparece com o aparelho fechado)
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(T, T, H - R * 1.1, 28, 1, true, Math.PI, Math.PI), darkEdge);
  spine.position.set(0, 0, T / 2); device.add(spine);

  // sombra de contato
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sg = sc.getContext('2d'), grd = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.7)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.12; scene.add(shadow);

  const cur = { a: Math.PI, ry: Math.PI * 0.9, rx: 0.16, tx: -W / 2 };
  /* ---------- tamanho: enquadra o aparelho aberto em qualquer tela ---------- */
  let dirty = true;
  function resize() {
    const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    renderer.domElement.style.width = r.width + 'px'; renderer.domElement.style.height = r.height + 'px';
    camera.aspect = r.width / r.height;
    tanF = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.updateProjectionMatrix(); frameCam(); dirty = true;
  }
  // a câmera aproxima com o aparelho fechado e afasta conforme ele abre, para caber sempre na tela
  let tanF = 0.27;
  function frameCam() {
    const open = 1 - (cur.a / Math.PI);
    const w = 2.0 + 1.0 * open, h = 2.4;
    camera.position.set(0, 0.05, Math.max(h / 2 / tanF, w / 2 / (tanF * camera.aspect)) * 1.06);
  }
  new ResizeObserver(resize).observe(stage); resize();

  /* ---------- interação ---------- */
  let drag = 0, dragging = false, lx = 0, mx = 0, my = 0;
  stage.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; });
  addEventListener('pointerup', () => (dragging = false));
  stage.addEventListener('pointermove', e => {
    if (dragging) { drag += (e.clientX - lx) * 0.012; lx = e.clientX; dirty = true; }
    if (!mobile) { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; dirty = true; }
  });
  stage.addEventListener('pointerleave', () => { mx = my = 0; dirty = true; });

  /* ---------- coreografia de rolagem ---------- */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function target(p) {
    const k1 = ease(clamp(p / 0.24, 0, 1)), k2 = ease(clamp((p - 0.26) / 0.28, 0, 1)), k3 = clamp((p - 0.56) / 0.44, 0, 1);
    return {
      a: Math.PI * (1 - k2) * 0.996,
      ry: Math.PI * 0.9 * (1 - k1) - 0.32 * Math.sin(k2 * Math.PI) + (-0.18 + 0.36 * k3),
      rx: 0.16 - 0.08 * k1 + 0.06 * k2 - 0.08 * k3,
      tx: -(W / 2) * (1 - k2),
    };
  }

  let visible = true, lastP = -1, lastDraw = 0, lastCover = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; }).observe(stage);
  document.addEventListener('visibilitychange', () => (dirty = true));
  const t0 = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const p = window.__foldP || 0, t = target(p), f = reduce || window.__foldInstant ? 1 : 0.09;
    let moving = false;
    for (const k in cur) { const d = t[k] - cur[k]; if (Math.abs(d) > 1e-4) { cur[k] += d * f; moving = true; } else cur[k] = t[k]; }
    if (!dragging && Math.abs(drag) > 1e-3) { drag *= 0.92; moving = true; }
    const time = (now - t0) / 1000;
    // a tela interna só é redesenhada quando a rolagem muda, ou 8x por segundo enquanto o agente "digita"
    const typing = p > 0.45 && p < 0.8;
    if (Math.abs(p - lastP) > 0.0015 || (typing && now - lastDraw > 125)) { drawInner(time, p); innerTex.needsUpdate = true; lastP = p; lastDraw = now; moving = true; }
    if (now - lastCover > 1000 && cur.a > 1) { drawCover(); coverTex.needsUpdate = true; lastCover = now; moving = true; }
    if (!moving && !dirty) return;
    dirty = false;
    leftPivot.rotation.y = cur.a;
    frameCam();
    spine.visible = cur.a > 2.4;
    device.position.x = cur.tx;
    device.rotation.set(cur.rx + my * 0.1, cur.ry + drag + mx * 0.22, 0);
    shadow.material.opacity = 0.5 + 0.3 * (1 - cur.a / Math.PI);
    renderer.render(scene, camera);
  }
  drawInner(0, 0); drawCover();
  if (document.fonts) document.fonts.ready.then(() => { drawInner(0, window.__foldP || 0); drawCover(); innerTex.needsUpdate = coverTex.needsUpdate = true; dirty = true; });
  requestAnimationFrame(frame);

  /* ---------- UI desenhada: Gotham OS ---------- */
  function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
  function F(w, s) { return `${w} ${s}px Geist, Inter, system-ui, sans-serif`; }
  function D(s) { return `800 ${s}px "Big Shoulders Display", Impact, sans-serif`; }
  function lines(x, text, maxW) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } out.push(line); return out; }

  function drawInner(t, p) {
    const { x, w } = inner, k = w / 1400;
    x.setTransform(k, 0, 0, k, 0, 0);
    const W0 = 1400, H0 = 960;
    const bg = x.createLinearGradient(0, 0, 0, H0); bg.addColorStop(0, '#0E1016'); bg.addColorStop(1, '#07080B');
    x.fillStyle = bg; x.fillRect(0, 0, W0, H0);
    const glow = x.createRadialGradient(W0 * 0.8, H0, 0, W0 * 0.8, H0, W0 * 0.6);
    glow.addColorStop(0, 'rgba(229,9,20,.22)'); glow.addColorStop(0.5, 'rgba(235,130,60,.06)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = glow; x.fillRect(0, 0, W0, H0);
    x.fillStyle = '#F4F4F5'; x.font = F(600, 22); x.fillText('09:41', 48, 48);
    x.textAlign = 'right'; x.fillText('5G  92%', W0 - 48, 48); x.textAlign = 'left';
    x.fillStyle = '#000'; x.beginPath(); x.arc(W0 * 0.75, 40, 11, 0, 7); x.fill();
    // metade esquerda: agentes e números
    const lw = W0 / 2 - 80;
    x.font = D(64); x.fillStyle = '#F4F4F5'; x.fillText('GOTHAM OS', 48, 132);
    x.font = F(400, 20); x.fillStyle = '#A1A1AA'; x.fillText('Juggernaut local, 0 bytes enviados', 48, 166);
    [['Conciliação bancária', 'rodando', RED], ['BI semanal', 'hoje às 18:00', '#53D37A'], ['Detector de anomalias', '3 alertas', AMBER]].forEach(([n, s, c], i) => {
      const y = 196 + i * 92;
      rr(x, 48, y, lw, 78, 18); x.fillStyle = i === 0 ? 'rgba(229,9,20,.14)' : 'rgba(255,255,255,.05)'; x.fill();
      x.fillStyle = c; x.beginPath(); x.arc(80, y + 39, 7 + (i === 0 ? Math.sin(t * 4) * 2 : 0), 0, 7); x.fill();
      x.fillStyle = '#F4F4F5'; x.font = F(500, 23); x.fillText(n, 102, y + 34);
      x.fillStyle = '#A1A1AA'; x.font = F(400, 18); x.fillText(s, 102, y + 60);
    });
    const kv = clamp((p - 0.5) / 0.15, 0, 1), ky = 486, kw = lw / 2 - 8;
    [['Margem', (18.4 * kv).toFixed(1).replace('.', ',') + '%', '+2,1 pp'], ['Retrabalho', '−' + Math.round(64 * kv) + '%', 'no piloto']].forEach(([a, b, c], i) => {
      const X = 48 + i * (kw + 16);
      rr(x, X, ky, kw, 138, 18); x.fillStyle = 'rgba(255,255,255,.05)'; x.fill();
      x.fillStyle = '#A1A1AA'; x.font = F(400, 18); x.fillText(a, X + 20, ky + 34);
      x.fillStyle = '#F4F4F5'; x.font = D(62); x.fillText(b, X + 18, ky + 96);
      x.fillStyle = '#7CD992'; x.font = F(500, 16); x.fillText(c, X + 20, ky + 124);
    });
    const gy = 640, gh = 260; rr(x, 48, gy, lw, gh, 18); x.fillStyle = 'rgba(255,255,255,.05)'; x.fill();
    x.fillStyle = '#A1A1AA'; x.font = F(400, 18); x.fillText('Horas economizadas por semana', 70, gy + 36);
    const vals = [38, 52, 44, 66, 58, 74, 62, 88, 80, 96], bw = (lw - 44) / vals.length;
    vals.forEach((v, i) => {
      const kk = clamp((p - 0.55 - i * 0.012) / 0.12, 0, 1), bh = (gh - 80) * v / 100 * kk;
      if (bh < 1) return;
      const g = x.createLinearGradient(0, gy + gh - 22 - bh, 0, gy + gh - 22); g.addColorStop(0, '#FF4A52'); g.addColorStop(1, '#B20710');
      x.fillStyle = g; rr(x, 70 + i * bw, gy + gh - 22 - bh, bw - 10, bh, 6); x.fill();
    });
    // vinco
    const cg = x.createLinearGradient(W0 / 2 - 24, 0, W0 / 2 + 24, 0); cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(0.5, 'rgba(0,0,0,.4)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = cg; x.fillRect(W0 / 2 - 24, 0, 48, H0);
    // metade direita: conversa
    const rx0 = W0 / 2 + 40, rw = W0 / 2 - 88;
    x.fillStyle = '#F4F4F5'; x.font = F(600, 26); x.fillText('Agente executivo', rx0, 122);
    x.fillStyle = '#53D37A'; x.font = F(500, 18); x.fillText('● online', rx0, 152);
    const msgs = [
      ['me', 'Fecha a margem do Q3 e me diz onde estamos perdendo.', 0.5],
      ['ai', 'Cruzei 12.480 linhas do Protheus e removi 214 duplicatas. Três centros de custo explicam 71% da queda.', 0.58],
      ['me', 'Gera o PDF para a diretoria.', 0.68],
      ['ai', 'Pronto. Salvo em /Gotham/Relatórios/margem_q3.pdf', 0.76],
    ];
    let y = 190; x.font = F(400, 21);
    msgs.forEach(([who, txt, at]) => {
      const kk = clamp((p - at) / 0.04, 0, 1); if (kk <= 0) return;
      const ls = lines(x, txt, rw * 0.78 - 40), bw2 = Math.max(...ls.map(l => x.measureText(l).width)) + 40, bh = ls.length * 29 + 26;
      const X = who === 'me' ? rx0 + rw - bw2 : rx0, dy = (1 - kk) * 18;
      x.globalAlpha = kk; rr(x, X, y + dy, bw2, bh, 18); x.fillStyle = who === 'me' ? RED : 'rgba(255,255,255,.08)'; x.fill();
      x.fillStyle = '#F4F4F5'; ls.forEach((l, i) => x.fillText(l, X + 20, y + dy + 34 + i * 29));
      x.globalAlpha = 1; y += bh + 16;
    });
    if (p > 0.45 && p < 0.8) {
      const yy = Math.min(y, H0 - 170);
      rr(x, rx0, yy, 92, 44, 22); x.fillStyle = 'rgba(255,255,255,.08)'; x.fill();
      [0, 1, 2].forEach(i => { x.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * Math.abs(Math.sin(t * 3 + i * 0.6))})`; x.beginPath(); x.arc(rx0 + 26 + i * 20, yy + 22, 5.5, 0, 7); x.fill(); });
    }
    rr(x, rx0, H0 - 96, rw, 60, 30); x.fillStyle = 'rgba(255,255,255,.06)'; x.fill();
    x.fillStyle = '#71717A'; x.font = F(400, 20); x.fillText('Pergunte algo sobre seus dados', rx0 + 26, H0 - 59);
    rr(x, rx0 + rw - 52, H0 - 90, 48, 48, 24); x.fillStyle = RED; x.fill();
    x.setTransform(1, 0, 0, 1, 0, 0);
  }

  function drawCover() {
    const { x, w } = cover, k = w / 700; x.setTransform(k, 0, 0, k, 0, 0);
    const W0 = 700, H0 = 960;
    x.fillStyle = '#030305'; x.fillRect(0, 0, W0, H0);
    const g = x.createRadialGradient(W0 / 2, H0 * 1.05, 0, W0 / 2, H0 * 1.05, H0 * 0.8);
    g.addColorStop(0, 'rgba(229,9,20,.55)'); g.addColorStop(0.45, 'rgba(235,130,60,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, W0, H0);
    rr(x, W0 / 2 - 90, 26, 180, 52, 26); x.fillStyle = '#000'; x.fill(); // Dynamic Island
    const d = new Date(), hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    x.textAlign = 'center';
    x.fillStyle = '#A1A1AA'; x.font = F(500, 26); x.fillText(d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }), W0 / 2, 170);
    x.fillStyle = '#F4F4F5'; x.font = D(200); x.fillText(`${hh}:${mm}`, W0 / 2, 360);
    x.textAlign = 'left';
    const ny = H0 - 250;
    rr(x, 40, ny, W0 - 80, 170, 36); x.fillStyle = 'rgba(255,255,255,.1)'; x.fill();
    rr(x, 66, ny + 34, 62, 62, 16); x.fillStyle = RED; x.fill();
    x.fillStyle = '#fff'; x.font = D(46); x.fillText('Z', 84, ny + 82);
    x.fillStyle = '#F4F4F5'; x.font = F(600, 26); x.fillText('Gotham OS', 150, ny + 60);
    x.fillStyle = '#D4D4D8'; x.font = F(400, 22);
    lines(x, 'Conciliação concluída. Nenhum dado saiu da sua rede.', W0 - 230).forEach((l, i) => x.fillText(l, 150, ny + 96 + i * 30));
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
}
