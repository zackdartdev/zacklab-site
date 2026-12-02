/* Fundo em movimento: rocha basáltica com veios de lava fluindo (WebGL, meia resolução). */
(function () {
  const c = document.createElement('canvas');
  c.id = 'bg'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const g = c.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!g) { c.remove(); return; }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
  const pr = g.createProgram();
  g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  g.attachShader(pr, sh(g.FRAGMENT_SHADER, `precision highp float;
uniform vec2 R,M;uniform float T,S;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/R; float ar=R.x/R.y;
  vec2 p=vec2(uv.x*ar,uv.y)*2.4; p.y-=S*.35;
  float t=T*.045;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p+3.2*q+vec2(1.7,9.2)+t*1.3),fbm(p+3.2*q+vec2(8.3,2.8)-t));
  float f=fbm(p+3.*r);
  float vein=pow(1.-abs(f*2.-1.),14.);
  float vein2=pow(1.-abs(fbm(p*1.7+2.*r)*2.-1.),26.);
  vec3 rock=mix(vec3(.035,.026,.021),vec3(.085,.058,.045),smoothstep(.2,.9,f));
  vec3 lava=mix(vec3(.76,.16,.02),vec3(1.,.55,.16),vein2);
  float pulse=.65+.35*sin(T*.6+f*6.);
  vec3 col=rock+lava*(vein*.36+vein2*.32)*pulse;
  vec2 m=vec2(M.x*ar,M.y);
  col+=vec3(1.,.36,.08)*.06/(length(vec2(uv.x*ar,uv.y)-m)+.35);
  col*=1.-.6*smoothstep(.35,1.05,length(uv-.5)*1.25);
  gl_FragColor=vec4(col,1.);
}`));
  g.linkProgram(pr); g.useProgram(pr);
  const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  const uR = g.getUniformLocation(pr, 'R'), uT = g.getUniformLocation(pr, 'T'), uS = g.getUniformLocation(pr, 'S'), uM = g.getUniformLocation(pr, 'M');
  const touch = matchMedia('(hover: none)').matches;
  const rs = () => { const k = touch ? 0.35 : 0.5; c.width = (innerWidth * k) | 0; c.height = (innerHeight * k) | 0; g.viewport(0, 0, c.width, c.height); };
  rs(); addEventListener('resize', rs);
  let S = 0, mx = .5, my = .5, tx = .5, ty = .5, last = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth; ty = 1 - e.clientY / innerHeight; }, { passive: true });
  function f(t) {
    requestAnimationFrame(f);
    if (document.hidden || t - last < 33) return; last = t; // ~30 fps basta para um fundo
    S += (scrollY / innerHeight - S) * 0.08; mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    g.uniform2f(uR, c.width, c.height); g.uniform1f(uT, still ? 0 : t / 1000); g.uniform1f(uS, S); g.uniform2f(uM, mx, my);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(f);
})();
