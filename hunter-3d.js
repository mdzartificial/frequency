/* HUNTER CORE · escena 3D del login (cargada por hunter.js) */

// ===== HUNTER™ CORE · ESCENA ESPACIAL V5 (ESFERA DE PARTÍCULAS LED + NÚCLEO SENSORIAL 3D) =====
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const container = document.getElementById('canvas-container');
const card = document.getElementById('login-floating-card');
const forcedMfaEl = document.getElementById('sb-forced-mfa');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const compact = matchMedia('(max-width: 760px)').matches;
const R = 2.38, TAU = Math.PI * 2;

// ---------- Renderer y Post-Procesado limpio (LEDs nítidos, sin neblina blanca) ----------
// HoloOrb: mismo motor/preset del ejemplo KAM.SOFTWARE, integrado en este HTML.
const holoOrbLayer = document.createElement('div');
holoOrbLayer.id = 'holo-orb-layer';
container.appendChild(holoOrbLayer);
// v11: HoloOrb externo retirado (riesgo de cadena de suministro); el planeta ahora se dibuja abajo con three.js (ledPlanet).

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
// Resolución adaptativa: conserva detalle al ampliar y al cambiar el zoom del navegador.
const getRenderDpr = () => Math.min(window.devicePixelRatio || 1, window.__mdzLite ? 1 : (compact ? 1.8 : 2.35));
renderer.setPixelRatio(getRenderDpr());
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x040103, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const defaultCamZ = () => (innerWidth / innerHeight < 0.8 ? 14.6 : 11.2);
// v14: en el login la cámara se acerca o aleja según el tamaño real de la tarjeta, así al hacer zoom
// en el navegador el planeta crece junto con las casillas (todo se ve como una sola pieza).
const loginCamZ = () => {
  if (innerWidth <= 620 || innerWidth / innerHeight < 0.8) return defaultCamZ();
  const cardEl = document.getElementById('login-floating-card');
  const cardW = (cardEl && cardEl.offsetWidth) || 472;
  const want = cardW * 1.14;                                   // diámetro del planeta ≈ 1.14 × ancho de la tarjeta
  const s = innerHeight * 2.38 / (Math.tan(THREE.MathUtils.degToRad(20)) * want);
  return THREE.MathUtils.clamp(Math.sqrt(s * s + 2.38 * 2.38), 4.4, 22);
};
let targetCamZ = loginCamZ();
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 280);
camera.position.set(0, 0.35, targetCamZ);

scene.add(new THREE.AmbientLight(0x1c2756, 1.05));
scene.add(new THREE.HemisphereLight(0xa8c0ff, 0x050a1a, 0.55));
const sunLight = new THREE.DirectionalLight(0xffdfc8, 2.0);
sunLight.position.set(-28, 13, 18);
scene.add(sunLight);
const rimRed = new THREE.PointLight(0x6a5cff, 42, 34);
rimRed.position.set(5.2, -2.2, -4.2);
scene.add(rimRed);
const frontFill = new THREE.PointLight(0x22c8d8, 10, 20);
frontFill.position.set(-4.2, 2.0, 6.8);
scene.add(frontFill);

const composer = new EffectComposer(renderer);
composer.setPixelRatio(getRenderDpr());
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.08, 0.08, 0.72);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ---------- Texturas Procedurales ----------
function makeRadialTex(stops, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeKaptonFoilTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#bd8322';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const w = 6 + Math.random() * 22, h = 6 + Math.random() * 22;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(245,200,100,0.22)' : 'rgba(85,42,8,0.24)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + (Math.random() - 0.5) * 14); ctx.lineTo(x + w * 0.5, y + h); ctx.closePath(); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSolarPanelTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#0c1630'); grad.addColorStop(0.5, '#19102c'); grad.addColorStop(1, '#2a0b1a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 256);
  const cols = 16, rows = 6, cw = 512 / cols, ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      ctx.fillStyle = (r + k) % 2 ? 'rgba(40,90,175,0.24)' : 'rgba(180,30,70,0.14)';
      ctx.fillRect(k * cw + 2, r * ch + 2, cw - 4, ch - 4);
      ctx.strokeStyle = 'rgba(200,215,245,0.36)'; ctx.lineWidth = 1;
      ctx.strokeRect(k * cw + 1.5, r * ch + 1.5, cw - 3, ch - 3);
      ctx.fillStyle = 'rgba(255,195,115,0.38)';
      ctx.fillRect(k * cw + cw * 0.48, r * ch + 2, 1.2, ch - 4);
    }
  }
  ctx.strokeStyle = '#8d96a6'; ctx.lineWidth = 6; ctx.strokeRect(0, 0, 512, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeGasGiantTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const bands = ['#2e0c14', '#6d1d22', '#b8422a', '#d47042', '#7c1c28', '#3c0d19', '#c25436', '#4f121e', '#993228', '#290912'];
  bands.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(0, (i / bands.length) * 256, 512, 256 / bands.length + 2); });
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,150,100,0.10)' : 'rgba(20,2,8,0.18)';
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 30 + Math.random() * 90, 2 + Math.random() * 6);
  }
  ctx.fillStyle = 'rgba(255,90,60,0.38)'; ctx.beginPath(); ctx.ellipse(310, 148, 34, 16, 0, 0, TAU); ctx.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSaturnRingsTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 32;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 512; x++) {
    const u = x / 512;
    let a = Math.sin(u * Math.PI) * 0.68 * (0.55 + 0.45 * Math.sin(u * 48) * Math.cos(u * 19));
    if (u > 0.56 && u < 0.63) a *= 0.08;
    if (u < 0.06 || u > 0.96) a = 0;
    ctx.fillStyle = `rgba(${Math.floor(220 + 25 * Math.sin(u * 20))},${Math.floor(105 + 40 * Math.cos(u * 14))},${Math.floor(85 + 30 * Math.sin(u * 10))},${Math.max(0, a)})`;
    ctx.fillRect(x, 0, 1, 32);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeCraterMoonTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#482026'; ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 512, y = Math.random() * 256, rad = 2 + Math.random() * 18;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(20,6,9,0.38)' : 'rgba(155,70,64,0.20)';
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(245,130,115,0.14)'; ctx.lineWidth = 1; ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- Nebulosa Carmesí Sutil + Estrellas ----------
{
  const nebTex = makeRadialTex([
    [0, 'rgba(80, 100, 240, 0.16)'],
    [0.35, 'rgba(96, 44, 176, 0.08)'],
    [0.7, 'rgba(12, 22, 66, 0.03)'],
    [1, 'rgba(0, 0, 0, 0)']
  ]);
  [[-22, 10, -72, 44], [26, -12, -78, 48], [-6, -18, -85, 56], [18, 16, -80, 40], [-32, -8, -68, 38]].forEach(([x, y, z, s], idx) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: nebTex, color: [0x5b6dff, 0x9b4dff, 0x18b8c8, 0xff4a8a, 0x3a7bff][idx % 5],
      transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.position.set(x, y, z); sp.scale.set(s, s * 0.72, 1); scene.add(sp);
  });

  const n = compact ? 3400 : 5800;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const v = new THREE.Vector3(), cTmp = new THREE.Color();
  const palette = [0xf2f6ff, 0xcfe0ff, 0x9fc4ff, 0xffd9a8, 0xd8e0f0, 0xb89bff];
  for (let i = 0; i < n; i++) {
    v.randomDirection().multiplyScalar(42 + Math.random() * 110);
    pos.set([v.x, v.y, v.z], i * 3);
    cTmp.setHex(palette[Math.floor(Math.random() * palette.length)]);
    col.set([cTmp.r, cTmp.g, cTmp.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false })));
}

// ---------- Sol Lejano Suave ----------
const distantSunGroup = new THREE.Group();
distantSunGroup.position.set(-30, 14, -66);
scene.add(distantSunGroup);
{
  distantSunGroup.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffb35a })
  ));
  const coronaTex = makeRadialTex([
    [0, 'rgba(255, 228, 176, 0.46)'],
    [0.24, 'rgba(255, 150, 70, 0.28)'],
    [0.52, 'rgba(150, 72, 30, 0.13)'],
    [0.8, 'rgba(50, 26, 14, 0.025)'],
    [1, 'rgba(0, 0, 0, 0)']
  ]);
  const corona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: coronaTex, transparent: true, opacity: 0.76, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  corona.scale.set(10.8, 10.8, 1);
  distantSunGroup.add(corona);
  distantSunGroup.userData.corona = corona;
  // Halo orbital y arcos solares para una estrella más viva y cinematográfica.
  const solarHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.035, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0xffa04a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
  );
  solarHalo.rotation.set(0.72, 0.28, -0.35);
  distantSunGroup.add(solarHalo);
  distantSunGroup.userData.solarHalo = solarHalo;
  const solarHalo2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.42, 0.018, 6, 96),
    new THREE.MeshBasicMaterial({ color: 0x7a6cff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending })
  );
  solarHalo2.rotation.set(-0.5, 0.8, 0.2);
  distantSunGroup.add(solarHalo2);
  distantSunGroup.userData.solarHalo2 = solarHalo2;

  const flare = new THREE.Sprite(new THREE.SpriteMaterial({
    map: coronaTex, color: 0x6a8cff, transparent: true, opacity: 0.23, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  flare.scale.set(15.5, 1.05, 1);
  distantSunGroup.add(flare);
}

// ---------- Planetas Lejanos ----------
const ringedPlanet = new THREE.Group();
ringedPlanet.position.set(21, 7.6, -46);
ringedPlanet.rotation.set(0.38, 0.2, -0.34);
scene.add(ringedPlanet);
{
  const giantMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 40, 32),
    new THREE.MeshStandardMaterial({ map: makeGasGiantTex(), color: 0x68d99a, emissive: 0x082b18, emissiveIntensity: 0.16, roughness: 0.78, metalness: 0.08 })
  );
  ringedPlanet.add(giantMesh);
  ringedPlanet.userData.body = giantMesh;

  const rGeo = new THREE.RingGeometry(4.1, 7.6, 96, 1);
  const pAttr = rGeo.attributes.position, uvAttr = rGeo.attributes.uv;
  for (let i = 0; i < pAttr.count; i++) uvAttr.setXY(i, (Math.hypot(pAttr.getX(i), pAttr.getY(i)) - 4.1) / 3.5, 0.5);
  const rings = new THREE.Mesh(rGeo, new THREE.MeshStandardMaterial({
    map: makeSaturnRingsTex(), transparent: true, opacity: 0.82, side: THREE.DoubleSide, roughness: 0.72, depthWrite: false
  }));
  rings.rotation.x = Math.PI / 2;
  ringedPlanet.add(rings);
}

const crimsonMoon = new THREE.Mesh(
  new THREE.SphereGeometry(1.45, 32, 24),
  new THREE.MeshStandardMaterial({ map: makeCraterMoonTex(), roughness: 0.94, metalness: 0.04 })
);
crimsonMoon.position.set(-13.8, -5.6, -24);
scene.add(crimsonMoon);

const distantExo = new THREE.Group();
distantExo.position.set(16.5, -7.2, -40);
scene.add(distantExo);
{
  distantExo.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 28, 24),
    new THREE.MeshStandardMaterial({ color: 0x2c3150, emissive: 0x0a0d1c, roughness: 0.78, metalness: 0.16 })
  ));
  distantExo.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.24, 28, 24),
    new THREE.ShaderMaterial({
      vertexShader: 'varying vec3 vN,vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying vec3 vN,vV;void main(){float f=pow(1.-abs(dot(vN,vV)),3.0);gl_FragColor=vec4(1.,0.20,0.34,1.)*f*0.90;}',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    })
  ));
}

// ---------- Cinturón de Asteroides + Meteoritos ----------
const asteroidCount = compact ? 45 : 85;
const asteroidMesh = new THREE.InstancedMesh(
  new THREE.DodecahedronGeometry(0.11, 0),
  new THREE.MeshStandardMaterial({ color: 0x4b5072, roughness: 0.9, metalness: 0.2 }),
  asteroidCount
);
const asteroidData = [], dummyObj = new THREE.Object3D();
for (let i = 0; i < asteroidCount; i++) {
  asteroidData.push({
    angle: Math.random() * TAU, dist: 7.2 + Math.random() * 8.5,
    yOff: (Math.random() - 0.5) * 4.5, sc: 0.45 + Math.random() * 1.4,
    speed: (0.015 + Math.random() * 0.025) * (Math.random() > 0.5 ? 1 : -1),
    rot: new THREE.Vector3(Math.random() * 0.6, Math.random() * 0.6, Math.random() * 0.6)
  });
}
scene.add(asteroidMesh);

const meteors = Array.from({ length: 3 }, (_, idx) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xa8d0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  line.frustumCulled = false; scene.add(line);
  return { line, timer: 2 + idx * 4.2, active: false, life: 0, dur: 0.75, start: new THREE.Vector3(), dir: new THREE.Vector3() };
});

// ---------- PLANETA CENTRAL: MATRIZ ESFÉRICA DE PARTÍCULAS LED CON ONDAS ----------
const globe = new THREE.Group();
scene.add(globe);
const ll = (lat, lon, r = R) => {
  const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
};

// v11: planeta LED propio (antes lo dibujaba HoloOrb desde un script externo que se retiró por seguridad).
const ledPlanet = (() => {
  const grp = new THREE.Group();
  const N = compact ? 2600 : 4200;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N);
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = ga * i;
    pos[i * 3] = Math.cos(th) * rr * R; pos[i * 3 + 1] = y * R; pos[i * 3 + 2] = Math.sin(th) * rr * R;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const uni = { uTime: { value: 0 }, uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uBase: { value: new THREE.Color('#5f7bff') }, uHot: { value: new THREE.Color('#e4efff') } };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aSeed; uniform float uTime; uniform float uDpr; varying float vI; varying float vF;
      void main(){
        vec3 p = position; vec3 n = normalize(p);
        float w1 = sin(n.y * 9.0 - uTime * 1.6);
        float w2 = sin((n.x + n.z) * 7.0 + uTime * 1.1);
        float wave = smoothstep(0.55, 1.0, w1 * 0.6 + w2 * 0.4);
        float tw = 0.55 + 0.45 * sin(uTime * (1.5 + aSeed * 2.5) + aSeed * 40.0);
        vI = 0.35 + 0.65 * max(wave, tw * 0.55);
        vec4 mv = modelViewMatrix * vec4(p * (1.0 + wave * 0.025), 1.0);
        vec3 vn = normalize(normalMatrix * n);
        vF = clamp(dot(vn, normalize(-mv.xyz)), 0.0, 1.0);
        gl_PointSize = (2.8 + wave * 2.4) * uDpr * (14.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uBase; uniform vec3 uHot; varying float vI; varying float vF;
      void main(){
        vec2 c = gl_PointCoord - 0.5; float d = length(c);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d);
        float back = mix(0.30, 1.0, vF);
        vec3 col = mix(uBase, uHot, smoothstep(0.7, 1.0, vI));
        gl_FragColor = vec4(col * vI * back * 1.9, a * back);
      }`
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; grp.add(pts);

  // Núcleo violeta + halo (sprites aditivos)
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x6a35e8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  core.scale.setScalar(R * 1.55); grp.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x3b5bff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(R * 3.1); grp.add(halo);

  // Anillo ecuatorial fino de LEDs
  const ringN = 260, rp = new Float32Array(ringN * 3);
  for (let i = 0; i < ringN; i++) { const a = i / ringN * TAU; rp[i * 3] = Math.cos(a) * R * 1.22; rp[i * 3 + 1] = 0; rp[i * 3 + 2] = Math.sin(a) * R * 1.22; }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const ring = new THREE.Points(rg, new THREE.PointsMaterial({ color: 0x9fb6ff, size: 0.035, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = 0.32; grp.add(ring);

  return { grp, uni, core, ring };
})();
globe.add(ledPlanet.grp);
// ---------- v14 · PLANETA "CELESTIAL" (estilo del código de referencia), sincronizado con el tema del login ----------
// Aethera (nebula) · Pyra (marte) · Orison (aurora, con anillos) · Vesper (neón). Las partículas se reducen en celular.
const ctPlanet = (() => {
    const isCompact = compact, prefersReducedMotion = reduce;
    const PLANETS = [
        { accentA: '84, 226, 255', accentB: '160, 88, 255' },
        { accentA: '255, 132, 44', accentB: '255, 45, 86' },
        { accentA: '255, 220, 142', accentB: '74, 232, 210' },
        { accentA: '177, 116, 255', accentB: '76, 230, 255' }
    ];
    const planetGroup = new THREE.Group();
    const PS = (R * 0.95) / 2.08;
    planetGroup.scale.setScalar(PS);
    globe.add(planetGroup);
    const noiseGLSL = `
        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
        vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

        float saturate(float value) {
            return clamp(value, 0.0, 1.0);
        }

        vec2 safeNormalize(vec2 value) {
            return value * inversesqrt(max(dot(value, value), 1.0e-12));
        }

        vec3 safeNormalize(vec3 value) {
            return value * inversesqrt(max(dot(value, value), 1.0e-12));
        }

        float safeAtan(float y, float x) {
            bool nearOrigin = abs(x) + abs(y) < 1.0e-7;
            return nearOrigin ? 0.0 : atan(y, x);
        }

        float sanitizeFloat(float value, float fallbackValue) {
            bool valid = value == value && abs(value) < 1.0e5;
            return valid ? value : fallbackValue;
        }

        vec3 sanitizeVec3(vec3 value, vec3 fallbackValue) {
            bool invalid = any(notEqual(value, value))
                || any(greaterThan(abs(value), vec3(1.0e5)));
            return invalid ? fallbackValue : value;
        }

        vec3 limitLuminance(vec3 color, float maximumLuminance) {
            vec3 safeColor = max(sanitizeVec3(color, vec3(0.0)), vec3(0.0));
            float luminance = dot(safeColor, vec3(0.2126, 0.7152, 0.0722));
            float scale = min(1.0, maximumLuminance / max(luminance, 1.0e-5));
            return safeColor * scale;
        }

        float snoise(vec3 v) {
            const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
            const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

            vec3 i = floor(v + dot(v, C.yyy));
            vec3 x0 = v - i + dot(i, C.xxx);
            vec3 g = step(x0.yzx, x0.xyz);
            vec3 l = 1.0 - g;
            vec3 i1 = min(g.xyz, l.zxy);
            vec3 i2 = max(g.xyz, l.zxy);
            vec3 x1 = x0 - i1 + C.xxx;
            vec3 x2 = x0 - i2 + C.yyy;
            vec3 x3 = x0 - D.yyy;

            i = mod289(i);
            vec4 p = permute(
                permute(
                    permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
                    + i.y + vec4(0.0, i1.y, i2.y, 1.0)
                )
                + i.x + vec4(0.0, i1.x, i2.x, 1.0)
            );

            float n_ = 0.142857142857;
            vec3 ns = n_ * D.wyz - D.xzx;
            vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
            vec4 x_ = floor(j * ns.z);
            vec4 y_ = floor(j - 7.0 * x_);
            vec4 x = x_ * ns.x + ns.yyyy;
            vec4 y = y_ * ns.x + ns.yyyy;
            vec4 h = 1.0 - abs(x) - abs(y);
            vec4 b0 = vec4(x.xy, y.xy);
            vec4 b1 = vec4(x.zw, y.zw);
            vec4 s0 = floor(b0) * 2.0 + 1.0;
            vec4 s1 = floor(b1) * 2.0 + 1.0;
            vec4 sh = -step(h, vec4(0.0));
            vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
            vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
            vec3 p0 = vec3(a0.xy, h.x);
            vec3 p1 = vec3(a0.zw, h.y);
            vec3 p2 = vec3(a1.xy, h.z);
            vec3 p3 = vec3(a1.zw, h.w);
            vec4 norm = taylorInvSqrt(vec4(
                dot(p0, p0),
                dot(p1, p1),
                dot(p2, p2),
                dot(p3, p3)
            ));
            p0 *= norm.x;
            p1 *= norm.y;
            p2 *= norm.z;
            p3 *= norm.w;
            vec4 m = max(0.6 - vec4(
                dot(x0, x0),
                dot(x1, x1),
                dot(x2, x2),
                dot(x3, x3)
            ), 0.0);
            m *= m;
            return 42.0 * dot(
                m * m,
                vec4(
                    dot(p0, x0),
                    dot(p1, x1),
                    dot(p2, x2),
                    dot(p3, x3)
                )
            );
        }

        mat2 rotate2D(float angle) {
            float s = sin(angle);
            float c = cos(angle);
            return mat2(c, -s, s, c);
        }

        mat3 rotateX3(float angle) {
            float s = sin(angle);
            float c = cos(angle);
            return mat3(
                1.0, 0.0, 0.0,
                0.0, c, -s,
                0.0, s, c
            );
        }

        mat3 rotateZ3(float angle) {
            float s = sin(angle);
            float c = cos(angle);
            return mat3(
                c, -s, 0.0,
                s, c, 0.0,
                0.0, 0.0, 1.0
            );
        }
    `;

    const planetFunctionsGLSL = `
        const float PI = 3.141592653589793;
        const float TWO_PI = 6.283185307179586;

        float isPreset(float preset, float expected) {
            return 1.0 - step(0.5, abs(preset - expected));
        }

        vec3 aetheraPosition(vec3 seed, vec4 randomData, float time) {
            vec3 direction = safeNormalize(seed);
            float latitude = asin(clamp(direction.y, -1.0, 1.0));
            float continent = snoise(direction * 2.45 + vec3(0.0, time * 0.018, 0.0));
            float currentNoise = snoise(
                direction * 4.2
                + vec3(time * 0.045, -time * 0.018, time * 0.032)
            );
            float current = sin(
                latitude * 10.5
                + dot(direction, safeNormalize(vec3(0.74, 0.11, 0.66))) * 5.4
                + currentNoise * 1.35
                - time * 0.18
            );
            float radius = 2.08 + continent * 0.072 + current * 0.026;
            vec3 p = direction * radius;
            p.y *= 0.975;
            p.xz = rotate2D(sin(latitude * 3.0 + time * 0.08) * 0.018) * p.xz;
            return p;
        }

        vec3 pyraPosition(vec3 seed, vec4 randomData, float time) {
            vec3 direction = safeNormalize(seed);
            float terrain = snoise(direction * 3.4 + vec3(time * 0.012, 0.0, 0.0));
            float secondary = snoise(direction * 8.0 - vec3(0.0, time * 0.024, 0.0));
            float moltenLift = pow(max(secondary * 0.5 + 0.5, 0.0), 8.0);
            float radius = 2.08 + terrain * 0.125 + moltenLift * 0.090;
            return direction * radius;
        }

        vec3 orisonBodyPosition(vec3 seed, vec4 randomData, float time) {
            vec3 direction = safeNormalize(seed);
            float latitude = asin(clamp(direction.y, -1.0, 1.0));
            float bandNoise = snoise(
                direction * vec3(2.2, 5.8, 2.2)
                + vec3(time * 0.018, -time * 0.012, time * 0.014)
            );
            float band = sin(latitude * 18.0 + bandNoise * 1.8 + time * 0.06);
            float storm = snoise(
                direction * 4.15
                + vec3(-time * 0.021, time * 0.013, time * 0.026)
            );
            float radius = 2.07 + band * 0.020 + storm * 0.038;
            vec3 p = direction * radius;
            p.y *= 0.945;
            return p;
        }

        vec3 orisonRingPosition(vec3 seed, vec4 randomData, float time) {
            float radius = mix(2.18, 3.62, pow(randomData.x, 0.74));
            float angle = randomData.y * TWO_PI + time * (0.018 + randomData.w * 0.012);
            float lane = floor(randomData.z * 11.0) / 11.0;
            float gap = 0.92 + 0.08 * sin(lane * 71.0 + randomData.w * 16.0);
            radius *= gap;
            float vertical = (randomData.z - 0.5) * 0.115;
            vertical += snoise(vec3(cos(angle) * 2.1, sin(angle) * 2.1, radius * 1.7)) * 0.035;
            vec3 p = vec3(cos(angle) * radius, vertical, sin(angle) * radius);
            p = rotateZ3(0.34) * rotateX3(0.20) * p;
            return p;
        }

        vec3 vesperPosition(vec3 seed, vec4 randomData, float time) {
            vec3 direction = safeNormalize(seed);
            vec3 stepped = floor(direction * 7.0 + 0.5) / 7.0;
            vec3 facetedDirection = safeNormalize(mix(direction, stepped, 0.68));
            float cell = snoise(facetedDirection * 4.8);
            vec3 axisA = safeNormalize(vec3(0.82, 0.31, 0.48));
            vec3 axisB = safeNormalize(vec3(-0.24, 0.91, 0.34));
            vec3 axisC = safeNormalize(vec3(0.41, -0.17, 0.90));
            float lattice =
                sin(dot(facetedDirection, axisA) * 18.0)
                * sin(dot(facetedDirection, axisB) * 16.0)
                * sin(dot(facetedDirection, axisC) * 14.0);
            float seam = pow(abs(lattice), 5.5);
            float radius = 2.06 + cell * 0.145 + seam * 0.070;
            vec3 p = facetedDirection * radius;
            p.y *= 1.018;
            return p;
        }

        vec3 planetPosition(
            float preset,
            vec3 seed,
            vec4 randomData,
            float kind,
            float time
        ) {
            if (preset < 0.5) return aetheraPosition(seed, randomData, time);
            if (preset < 1.5) return pyraPosition(seed, randomData, time);
            if (preset < 2.5) {
                return kind > 0.5
                    ? orisonRingPosition(seed, randomData, time)
                    : orisonBodyPosition(seed, randomData, time);
            }
            return vesperPosition(seed, randomData, time);
        }

        vec3 aetheraColor(vec3 p, vec3 seed, vec4 randomData, float time) {
            vec3 direction = safeNormalize(seed);
            float latitude = asin(clamp(direction.y, -1.0, 1.0));
            float current = snoise(
                direction * 3.65
                + vec3(-time * 0.055, time * 0.025, time * 0.04)
            );
            float ribbonNoise = snoise(
                direction * 6.8
                + vec3(time * 0.025, -time * 0.06, time * 0.015)
            );
            float auroraWave = sin(
                latitude * 8.2
                + dot(direction, safeNormalize(vec3(0.71, -0.08, 0.70))) * 7.1
                + ribbonNoise * 1.8
                - time * 0.35
            );
            float aurora = pow(max(0.0, auroraWave), 5.0);
            float polar = smoothstep(0.48, 0.93, abs(direction.y));
            vec3 abyss = vec3(0.004, 0.028, 0.13);
            vec3 ocean = vec3(0.012, 0.34, 0.78);
            vec3 cyan = vec3(0.05, 0.95, 1.25);
            vec3 violet = vec3(0.58, 0.08, 1.05);
            vec3 color = mix(abyss, ocean, current * 0.5 + 0.5);
            color = mix(color, cyan, smoothstep(0.22, 0.80, current) * 0.55);
            color += mix(cyan, violet, polar) * aurora * (0.28 + polar * 0.62);
            color += vec3(0.08, 0.28, 0.52) * pow(max(0.0, snoise(direction * 9.0)), 5.0);
            return limitLuminance(color, 1.38);
        }

        vec3 pyraColor(vec3 p, vec3 seed, vec4 randomData, float time) {
            vec3 direction = safeNormalize(seed);
            float crust = snoise(direction * 3.2 + vec3(time * 0.018, 0.0, 0.0));
            float detail = abs(snoise(direction * 9.5 - vec3(0.0, time * 0.05, 0.0)));
            float crack = 1.0 - smoothstep(0.035, 0.18, detail);
            crack *= smoothstep(-0.32, 0.5, crust);
            float ember = pow(max(0.0, snoise(direction * 17.0 + time * 0.08)), 7.0);
            vec3 charcoal = mix(vec3(0.012, 0.006, 0.012), vec3(0.18, 0.028, 0.018), crust * 0.5 + 0.5);
            vec3 molten = mix(vec3(1.45, 0.035, 0.002), vec3(1.55, 0.72, 0.055), crack);
            vec3 color = charcoal;
            color += molten * crack * 1.58;
            color += vec3(1.35, 0.23, 0.025) * ember * 0.72;
            return limitLuminance(color, 1.70);
        }

        vec3 orisonColor(vec3 p, vec3 seed, vec4 randomData, float kind, float time) {
            if (kind > 0.5) {
                float ringRadius = length(p.xz);
                float lane = sin(ringRadius * 27.0 + randomData.w * 7.0);
                float dust = snoise(vec3(
                    cos(randomData.y * TWO_PI) * 2.2,
                    sin(randomData.y * TWO_PI) * 2.2,
                    ringRadius * 3.7
                ));
                vec3 antiqueGold = vec3(0.95, 0.52, 0.12);
                vec3 mineralTeal = vec3(0.05, 0.76, 0.66);
                vec3 duskViolet = vec3(0.33, 0.08, 0.55);
                vec3 color = mix(antiqueGold, mineralTeal, lane * 0.5 + 0.5);
                color = mix(color, duskViolet, smoothstep(0.50, 0.88, dust) * 0.42);
                return limitLuminance(color, 1.12);
            }

            vec3 direction = safeNormalize(seed);
            float latitude = asin(clamp(direction.y, -1.0, 1.0));
            float latitudeMask = abs(latitude) / (PI * 0.5);
            float broadFlow = snoise(
                direction * 2.45
                + vec3(time * 0.014, -time * 0.01, time * 0.018)
            );
            float fineFlow = snoise(
                direction * 7.2
                + vec3(-time * 0.032, time * 0.012, time * 0.024)
            );
            float band = sin(latitude * 18.0 + broadFlow * 2.4 + fineFlow * 0.55 + time * 0.045);
            float storm = snoise(
                direction * 4.3
                + vec3(time * 0.025, time * 0.012, -time * 0.018)
            );
            float stormCell = smoothstep(0.34, 0.88, storm)
                * (1.0 - smoothstep(0.72, 1.0, latitudeMask));

            vec3 midnight = vec3(0.012, 0.028, 0.085);
            vec3 bronze = vec3(0.58, 0.25, 0.055);
            vec3 pearl = vec3(0.82, 0.76, 0.50);
            vec3 deepTeal = vec3(0.012, 0.38, 0.46);
            vec3 jade = vec3(0.035, 0.86, 0.66);

            float brightBand = smoothstep(-0.30, 0.88, band);
            vec3 color = mix(midnight, bronze, broadFlow * 0.5 + 0.5);
            color = mix(color, pearl, brightBand * 0.48);
            color = mix(color, deepTeal, smoothstep(0.06, 0.74, fineFlow) * 0.62);
            color += jade * stormCell * 0.62;
            color *= mix(1.0, 0.78, smoothstep(0.65, 1.0, latitudeMask));
            return limitLuminance(color, 1.32);
        }

        vec3 vesperColor(vec3 p, vec3 seed, vec4 randomData, float time) {
            vec3 direction = safeNormalize(seed);
            float facet = floor((snoise(direction * 4.7) * 0.5 + 0.5) * 7.0) / 7.0;
            float polar = smoothstep(0.48, 0.96, abs(direction.y));
            float seamNoise = abs(snoise(direction * 10.0 + vec3(0.0, time * 0.025, 0.0)));
            float seam = 1.0 - smoothstep(0.025, 0.14, seamNoise);
            vec3 night = vec3(0.018, 0.006, 0.12);
            vec3 violet = vec3(0.45, 0.045, 0.92);
            vec3 amethyst = vec3(0.98, 0.18, 1.38);
            vec3 cyan = vec3(0.03, 1.08, 1.48);
            vec3 color = mix(night, violet, facet);
            color = mix(color, amethyst, smoothstep(0.60, 0.96, facet) * 0.72);
            color += cyan * seam * (0.38 + polar * 1.15);
            color += cyan * pow(polar, 5.0) * 0.50;
            return limitLuminance(color, 1.56);
        }

        vec3 planetColor(
            float preset,
            vec3 p,
            vec3 seed,
            vec4 randomData,
            float kind,
            float time
        ) {
            if (preset < 0.5) return aetheraColor(p, seed, randomData, time);
            if (preset < 1.5) return pyraColor(p, seed, randomData, time);
            if (preset < 2.5) return orisonColor(p, seed, randomData, kind, time);
            return vesperColor(p, seed, randomData, time);
        }
    `;
    const surfaceGeometry = new THREE.IcosahedronGeometry(1, isCompact ? 4 : 6);

    const sharedPlanetUniforms = {
        uTime: { value: 0 },
        uFromPreset: { value: 0 },
        uToPreset: { value: 0 },
        uTransition: { value: 0 },
        uTransitionEnergy: { value: 0 },
        uDim: { value: 0.52 }
    };

    const surfaceMaterial = new THREE.ShaderMaterial({
        uniforms: sharedPlanetUniforms,
        vertexShader: `
            ${noiseGLSL}
            ${planetFunctionsGLSL}

            uniform float uTime;
            uniform float uFromPreset;
            uniform float uToPreset;
            uniform float uTransition;
            uniform float uTransitionEnergy;

            varying vec3 vWorldPosition;
            varying vec3 vObjectPosition;
            varying vec3 vSeed;
            varying vec3 vNormalApprox;
            varying float vLocalMorph;
            varying float vScanFront;
            varying float vSweepCoordinate;

            float phaseCoordinate(vec3 seed, float time) {
                vec3 axisA = safeNormalize(vec3(0.82, 0.25, 0.52));
                vec3 axisB = safeNormalize(vec3(-0.18, 0.93, 0.32));
                float coordinate = dot(seed, axisA);
                coordinate += sin(dot(seed, axisB) * 6.2 - time * 0.72) * 0.055;
                coordinate += snoise(seed * 3.4 + vec3(0.0, time * 0.10, 0.0)) * 0.035;
                return coordinate;
            }

            void main() {
                vec3 seed = safeNormalize(position);
                vec4 randomData = vec4(
                    fract(sin(dot(seed.xy, vec2(12.9898, 78.233))) * 43758.5453),
                    fract(sin(dot(seed.yz, vec2(39.3468, 11.135))) * 24634.6345),
                    fract(sin(dot(seed.zx, vec2(73.156, 52.235))) * 56445.234),
                    fract(sin(dot(seed.xyz, vec3(19.19, 7.17, 41.73))) * 9531.317)
                );

                vec3 fromPosition = sanitizeVec3(
                    planetPosition(uFromPreset, seed, randomData, 0.0, uTime),
                    seed * 2.08
                );
                vec3 toPosition = sanitizeVec3(
                    planetPosition(uToPreset, seed, randomData, 0.0, uTime),
                    seed * 2.08
                );

                float coordinate = phaseCoordinate(seed, uTime);
                float scanPosition = mix(-1.24, 1.24, uTransition);
                float scanWidth = 0.115;
                float localMorph = 1.0 - smoothstep(
                    scanPosition - scanWidth,
                    scanPosition + scanWidth,
                    coordinate
                );
                float front = exp(-abs(coordinate - scanPosition) * 19.0);
                float coreFront = exp(-abs(coordinate - scanPosition) * 42.0);

                vec3 objectPosition = mix(fromPosition, toPosition, localMorph);
                vec3 normalDirection = safeNormalize(objectPosition);
                vec3 phaseAxis = safeNormalize(vec3(0.82, 0.25, 0.52));
                vec3 tangent = safeNormalize(cross(normalDirection, phaseAxis + vec3(0.001, 0.002, 0.003)));
                float ripple = sin(
                    dot(seed, safeNormalize(vec3(-0.31, 0.79, 0.53))) * 22.0
                    - uTime * 5.2
                );
                objectPosition += normalDirection * front * (0.052 + ripple * 0.022);
                objectPosition += tangent * coreFront * ripple * 0.028;
                objectPosition = sanitizeVec3(objectPosition, seed * 2.08);

                vec4 worldPosition = modelMatrix * vec4(objectPosition, 1.0);
                gl_Position = projectionMatrix * viewMatrix * worldPosition;

                vWorldPosition = worldPosition.xyz;
                vObjectPosition = objectPosition;
                vSeed = seed;
                vNormalApprox = safeNormalize(mat3(modelMatrix) * objectPosition);
                vLocalMorph = localMorph;
                vScanFront = front;
                vSweepCoordinate = coordinate;
            }
        `,
        fragmentShader: `
            ${noiseGLSL}
            ${planetFunctionsGLSL}

            uniform float uTime;
            uniform float uFromPreset;
            uniform float uToPreset;
            uniform float uTransition;
            uniform float uTransitionEnergy;
            uniform float uDim;

            varying vec3 vWorldPosition;
            varying vec3 vObjectPosition;
            varying vec3 vSeed;
            varying vec3 vNormalApprox;
            varying float vLocalMorph;
            varying float vScanFront;
            varying float vSweepCoordinate;

            void main() {
                vec4 randomData = vec4(
                    fract(sin(dot(vSeed.xy, vec2(12.9898, 78.233))) * 43758.5453),
                    fract(sin(dot(vSeed.yz, vec2(39.3468, 11.135))) * 24634.6345),
                    fract(sin(dot(vSeed.zx, vec2(73.156, 52.235))) * 56445.234),
                    fract(sin(dot(vSeed.xyz, vec3(19.19, 7.17, 41.73))) * 9531.317)
                );

                vec3 fromColor = planetColor(
                    uFromPreset, vObjectPosition, vSeed, randomData, 0.0, uTime
                );
                vec3 toColor = planetColor(
                    uToPreset, vObjectPosition, vSeed, randomData, 0.0, uTime
                );
                vec3 baseColor = mix(fromColor, toColor, vLocalMorph);

                vec3 normal = safeNormalize(vNormalApprox);
                vec3 viewDirection = safeNormalize(cameraPosition - vWorldPosition);
                vec3 keyDirection = safeNormalize(vec3(-0.70, 0.55, 0.85));
                vec3 rimDirection = safeNormalize(vec3(0.65, -0.25, -0.70));

                float ndl = dot(normal, keyDirection);
                float diffuse = saturate(ndl);
                float backLight = saturate(dot(normal, rimDirection));
                float facing = saturate(dot(normal, viewDirection));
                float fresnel = pow(max(1.0 - facing, 0.0), 3.0);
                float terminator = smoothstep(-0.34, 0.56, ndl);

                vec3 color = baseColor * (0.24 + diffuse * 1.04);
                color *= mix(0.46, 1.0, terminator);
                color += baseColor * backLight * 0.17;
                color += mix(vec3(0.10, 0.48, 1.05), baseColor, 0.46) * fresnel * 0.66;

                float micro = snoise(vSeed * 24.0 + vec3(0.0, uTime * 0.02, 0.0));
                color += baseColor * micro * 0.060;

                float thinCore = pow(clamp(vScanFront, 0.0, 1.0), 3.4);
                float paletteMix = smoothstep(-0.78, 0.78, vSweepCoordinate);
                vec3 phaseCyan = vec3(0.025, 0.92, 1.32);
                vec3 phaseViolet = vec3(1.02, 0.055, 1.18);
                vec3 phaseColor = mix(phaseCyan, phaseViolet, paletteMix);
                color = mix(color, phaseColor, vScanFront * 0.38);
                color += phaseColor * thinCore * 0.32;

                float separation = exp(-abs(vScanFront - 0.72) * 22.0) * 0.10;
                color *= 1.0 - separation;

                color = limitLuminance(color, 1.76);
                color = clamp(color, vec3(0.0), vec3(2.0));
                gl_FragColor = vec4(color * uDim, 1.0);
            }
        `,
        transparent: false,
        depthWrite: true,
        depthTest: true,
        side: THREE.FrontSide
    });

    const surfaceMesh = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
    surfaceMesh.renderOrder = 2;
    planetGroup.add(surfaceMesh);

    const particleCount = isCompact ? 12000 : 34000;
    const particleGeometry = new THREE.BufferGeometry();
    const particleSeeds = new Float32Array(particleCount * 3);
    const particleRandom = new Float32Array(particleCount * 4);
    const particleKind = new Float32Array(particleCount);
    const particleLayer = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
        const y = THREE.MathUtils.randFloatSpread(2);
        const angle = Math.random() * TAU;
        const radial = Math.sqrt(Math.max(0, 1 - y * y));

        particleSeeds[i * 3] = Math.cos(angle) * radial;
        particleSeeds[i * 3 + 1] = y;
        particleSeeds[i * 3 + 2] = Math.sin(angle) * radial;

        particleRandom[i * 4] = Math.random();
        particleRandom[i * 4 + 1] = Math.random();
        particleRandom[i * 4 + 2] = Math.random();
        particleRandom[i * 4 + 3] = Math.random();

        particleLayer[i] = 0.075 + Math.pow(Math.random(), 1 / 3) * 0.925;
        particleKind[i] = Math.random() < 0.24 ? 1 : 0;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particleSeeds, 3));
    particleGeometry.setAttribute('aRandom', new THREE.BufferAttribute(particleRandom, 4));
    particleGeometry.setAttribute('aKind', new THREE.BufferAttribute(particleKind, 1));
    particleGeometry.setAttribute('aLayer', new THREE.BufferAttribute(particleLayer, 1));
    particleGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8.0);

    const particleUniforms = {
        ...sharedPlanetUniforms,
        uPixelRatio: { value: renderer.getPixelRatio() },
        uPointScale: { value: isCompact ? 0.92 : 1.0 }
    };

    const volumetricVertexShader = `
        ${noiseGLSL}
        ${planetFunctionsGLSL}

        uniform float uTime;
        uniform float uFromPreset;
        uniform float uToPreset;
        uniform float uTransition;
        uniform float uTransitionEnergy;
        uniform float uPixelRatio;
        uniform float uPointScale;

        attribute vec4 aRandom;
        attribute float aKind;
        attribute float aLayer;

        varying vec3 vColor;
        varying float vAlpha;
        varying float vCore;
        varying float vEnergy;
        varying float vRibbon;

        float phaseCoordinate(vec3 seed, float time) {
            vec3 axisA = safeNormalize(vec3(0.82, 0.25, 0.52));
            vec3 axisB = safeNormalize(vec3(-0.18, 0.93, 0.32));
            float coordinate = dot(seed, axisA);
            coordinate += sin(dot(seed, axisB) * 6.2 - time * 0.72) * 0.055;
            coordinate += snoise(seed * 3.4 + vec3(0.0, time * 0.10, 0.0)) * 0.035;
            return coordinate;
        }

        void main() {
            vec3 seed = safeNormalize(position);
            vec3 fromSurface = sanitizeVec3(
                planetPosition(uFromPreset, seed, aRandom, aKind, uTime),
                seed * 2.08
            );
            vec3 toSurface = sanitizeVec3(
                planetPosition(uToPreset, seed, aRandom, aKind, uTime),
                seed * 2.08
            );

            float fromRing = isPreset(uFromPreset, 2.0) * step(0.5, aKind);
            float toRing = isPreset(uToPreset, 2.0) * step(0.5, aKind);
            vec3 fromMatter = mix(fromSurface * mix(0.54, 1.0, aLayer), fromSurface, fromRing);
            vec3 toMatter = mix(toSurface * mix(0.54, 1.0, aLayer), toSurface, toRing);

            float delayedTransition = clamp(uTransition + (aRandom.w - 0.5) * 0.10, 0.0, 1.0);
            float coordinate = phaseCoordinate(seed, uTime);
            float scanPosition = mix(-1.24, 1.24, delayedTransition);
            float localMorph = 1.0 - smoothstep(
                scanPosition - 0.13,
                scanPosition + 0.13,
                coordinate
            );
            float front = exp(-abs(coordinate - scanPosition) * 15.5);
            float coreFront = exp(-abs(coordinate - scanPosition) * 34.0);

            vec3 objectPosition = mix(fromMatter, toMatter, localMorph);
            vec3 normalDirection = safeNormalize(objectPosition);
            vec3 phaseAxis = safeNormalize(vec3(0.82, 0.25, 0.52));
            vec3 tangent = safeNormalize(cross(normalDirection, phaseAxis + vec3(0.001, 0.002, 0.003)));
            float handedness = mix(-1.0, 1.0, step(0.5, aRandom.z));
            float flutter = sin(
                dot(seed, safeNormalize(vec3(-0.31, 0.79, 0.53))) * (16.0 + aRandom.x * 12.0)
                - uTime * (4.0 + aRandom.y * 3.0)
            );
            objectPosition += normalDirection * front * (0.05 + aRandom.x * 0.24);
            objectPosition += tangent * handedness * front * flutter * (0.035 + aRandom.y * 0.16);
            objectPosition = sanitizeVec3(objectPosition, mix(fromMatter, toMatter, localMorph));

            vec4 mvPosition = modelViewMatrix * vec4(objectPosition, 1.0);
            gl_Position = projectionMatrix * mvPosition;

            float distanceScale = 30.0 / max(1.0, -mvPosition.z);
            gl_PointSize = (0.72 + aRandom.x * 1.65 + coreFront * 0.70)
                * distanceScale * uPixelRatio * uPointScale;

            vec3 fromColor = planetColor(
                uFromPreset, fromSurface, seed, aRandom, aKind, uTime
            );
            vec3 toColor = planetColor(
                uToPreset, toSurface, seed, aRandom, aKind, uTime
            );
            vec3 baseColor = mix(fromColor, toColor, localMorph);
            vec3 phaseCyan = vec3(0.025, 0.90, 1.30);
            vec3 phaseViolet = vec3(0.95, 0.055, 1.18);
            vec3 phaseAmber = vec3(1.24, 0.38, 0.025);
            vec3 phaseColor = aRandom.z < 0.60
                ? mix(phaseCyan, phaseViolet, aRandom.z / 0.60)
                : mix(phaseViolet, phaseAmber, (aRandom.z - 0.60) / 0.40);
            vec3 color = mix(baseColor, phaseColor, 0.62 + coreFront * 0.18);
            color = limitLuminance(color, 1.42);

            vColor = clamp(sanitizeVec3(color, vec3(0.0)), vec3(0.0), vec3(1.60));
            vAlpha = clamp(front * (0.026 + aRandom.w * 0.105), 0.0, 0.14);
            vCore = 0.12 + coreFront * 0.24;
            vEnergy = clamp(uTransitionEnergy, 0.0, 1.0);
            vRibbon = coreFront;
        }
    `;

    const particleMaterial = new THREE.ShaderMaterial({
        uniforms: particleUniforms,
        vertexShader: volumetricVertexShader,
        fragmentShader: `
            varying vec3 vColor;
            varying float vAlpha;
            varying float vCore;
            varying float vEnergy;
            varying float vRibbon;

            void main() {
                vec2 uv = gl_PointCoord - 0.5;
                float distanceToCenter = length(uv);
                if (distanceToCenter > 0.5) discard;

                float softGlow = exp(-distanceToCenter * mix(9.4, 7.2, vEnergy));
                float core = (1.0 - smoothstep(0.0, 0.25, distanceToCenter)) * vCore;
                float alpha = vAlpha * (softGlow * 0.76 + core * 0.30);
                vec3 color = vColor * (softGlow * (0.88 + vRibbon * 0.12) + core * 0.42);
                gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.19));
            }
        `,
        transparent: true,
        blending: THREE.NormalBlending,
        depthWrite: false,
        depthTest: true
    });

    const planetParticles = new THREE.Points(particleGeometry, particleMaterial);
    planetParticles.renderOrder = 4;
    planetParticles.visible = false;
    planetGroup.add(planetParticles);

    const filamentCount = isCompact ? 1600 : 4200;
    const filamentGeometry = new THREE.BufferGeometry();
    const filamentSeeds = new Float32Array(filamentCount * 3);
    const filamentRandom = new Float32Array(filamentCount * 4);
    const filamentLayer = new Float32Array(filamentCount);
    const filamentKind = new Float32Array(filamentCount);

    for (let i = 0; i < filamentCount; i += 1) {
        const y = THREE.MathUtils.randFloatSpread(2);
        const angle = Math.random() * TAU;
        const radial = Math.sqrt(Math.max(0, 1 - y * y));
        filamentSeeds[i * 3] = Math.cos(angle) * radial;
        filamentSeeds[i * 3 + 1] = y;
        filamentSeeds[i * 3 + 2] = Math.sin(angle) * radial;
        filamentRandom[i * 4] = Math.random();
        filamentRandom[i * 4 + 1] = Math.random();
        filamentRandom[i * 4 + 2] = Math.random();
        filamentRandom[i * 4 + 3] = Math.random();
        filamentLayer[i] = 0.08 + Math.pow(Math.random(), 1 / 3) * 0.92;
        filamentKind[i] = Math.random() < 0.22 ? 1 : 0;
    }

    filamentGeometry.setAttribute('position', new THREE.BufferAttribute(filamentSeeds, 3));
    filamentGeometry.setAttribute('aRandom', new THREE.BufferAttribute(filamentRandom, 4));
    filamentGeometry.setAttribute('aLayer', new THREE.BufferAttribute(filamentLayer, 1));
    filamentGeometry.setAttribute('aKind', new THREE.BufferAttribute(filamentKind, 1));
    filamentGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8.0);

    const filamentUniforms = {
        ...sharedPlanetUniforms,
        uPixelRatio: { value: renderer.getPixelRatio() }
    };

    const filamentMaterial = new THREE.ShaderMaterial({
        uniforms: filamentUniforms,
        vertexShader: `
            ${noiseGLSL}
            ${planetFunctionsGLSL}

            uniform float uTime;
            uniform float uFromPreset;
            uniform float uToPreset;
            uniform float uTransition;
            uniform float uTransitionEnergy;
            uniform float uPixelRatio;

            attribute vec4 aRandom;
            attribute float aLayer;
            attribute float aKind;
            varying vec3 vColor;
            varying float vAlpha;
            varying float vPulse;

            float phaseCoordinate(vec3 seed, float time) {
                vec3 axisA = safeNormalize(vec3(0.82, 0.25, 0.52));
                vec3 axisB = safeNormalize(vec3(-0.18, 0.93, 0.32));
                float coordinate = dot(seed, axisA);
                coordinate += sin(dot(seed, axisB) * 6.2 - time * 0.72) * 0.055;
                coordinate += snoise(seed * 3.4 + vec3(0.0, time * 0.10, 0.0)) * 0.035;
                return coordinate;
            }

            void main() {
                vec3 seed = safeNormalize(position);
                vec3 fromSurface = planetPosition(uFromPreset, seed, aRandom, aKind, uTime);
                vec3 toSurface = planetPosition(uToPreset, seed, aRandom, aKind, uTime);
                float fromRing = isPreset(uFromPreset, 2.0) * step(0.5, aKind);
                float toRing = isPreset(uToPreset, 2.0) * step(0.5, aKind);
                vec3 fromMatter = mix(fromSurface * mix(0.72, 1.0, aLayer), fromSurface, fromRing);
                vec3 toMatter = mix(toSurface * mix(0.72, 1.0, aLayer), toSurface, toRing);

                float delayedTransition = clamp(uTransition + (aRandom.w - 0.5) * 0.075, 0.0, 1.0);
                float coordinate = phaseCoordinate(seed, uTime);
                float scanPosition = mix(-1.24, 1.24, delayedTransition);
                float localMorph = 1.0 - smoothstep(scanPosition - 0.10, scanPosition + 0.10, coordinate);
                float front = exp(-abs(coordinate - scanPosition) * 28.0);

                vec3 p = mix(fromMatter, toMatter, localMorph);
                vec3 normalDirection = safeNormalize(p);
                vec3 phaseAxis = safeNormalize(vec3(0.82, 0.25, 0.52));
                vec3 tangent = safeNormalize(cross(normalDirection, phaseAxis + vec3(0.002, 0.001, 0.003)));
                float ray = step(0.73, aRandom.w);
                float pulse = front * ray;
                float wave = sin(aRandom.x * 22.0 + uTime * (5.0 + aRandom.y * 2.0));
                p += normalDirection * pulse * (0.10 + aRandom.x * 0.42);
                p += tangent * pulse * wave * (0.08 + aRandom.y * 0.24);

                vec4 mvPosition = modelViewMatrix * vec4(sanitizeVec3(p, mix(fromMatter, toMatter, localMorph)), 1.0);
                gl_Position = projectionMatrix * mvPosition;
                gl_PointSize = (0.62 + aRandom.x * 1.45 + pulse * 0.80)
                    * uPixelRatio * (29.0 / max(1.0, -mvPosition.z));

                vec3 cyan = vec3(0.035, 0.96, 1.40);
                vec3 magenta = vec3(1.02, 0.035, 1.24);
                vec3 amber = vec3(1.30, 0.40, 0.025);
                vColor = aRandom.z < 0.56
                    ? mix(cyan, magenta, aRandom.z / 0.56)
                    : mix(magenta, amber, (aRandom.z - 0.56) / 0.44);
                vAlpha = clamp(front * uTransitionEnergy * (0.012 + aRandom.w * 0.040), 0.0, 0.052);
                vPulse = pulse;
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            varying float vAlpha;
            varying float vPulse;
            void main() {
                vec2 uv = gl_PointCoord - 0.5;
                float d = length(uv);
                if (d > 0.5) discard;
                float core = exp(-d * 15.0);
                float glow = exp(-d * 8.2) * (0.12 + vPulse * 0.05);
                gl_FragColor = vec4(vColor * (core + glow), clamp(vAlpha * (core + glow), 0.0, 0.075));
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: true
    });

    const transitionFilaments = new THREE.Points(filamentGeometry, filamentMaterial);
    transitionFilaments.renderOrder = 5;
    transitionFilaments.visible = false;
    planetGroup.add(transitionFilaments);

    const portalUniforms = {
        ...sharedPlanetUniforms,
        uTime: { value: 0 },
        uFromAccent: { value: new THREE.Color(0.10, 0.82, 1.0) },
        uToAccent: { value: new THREE.Color(0.72, 0.16, 1.0) }
    };

    const portalMaterial = new THREE.ShaderMaterial({
        uniforms: portalUniforms,
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float uTime;
            uniform float uTransition;
            uniform float uTransitionEnergy;
            uniform vec3 uFromAccent;
            uniform vec3 uToAccent;
            varying vec2 vUv;

            float ringLine(float radius, float target, float width) {
                return exp(-abs(radius - target) / max(width, 0.0001));
            }

            void main() {
                vec2 p = (vUv - 0.5) * 2.0;
                float radius = length(p);
                float angle = atan(p.y, p.x);
                float burst = exp(-pow((uTransition - 0.52) / 0.105, 2.0));
                float progress = smoothstep(0.37, 0.72, uTransition);
                float ringRadius = mix(0.18, 1.30, progress);
                float warpedRadius = ringRadius
                    + sin(angle * 8.0 - uTime * 4.0) * 0.022
                    + sin(angle * 3.0 + uTime * 2.4) * 0.014;
                float shock = ringLine(radius, warpedRadius, 0.017) * burst;
                float echo = ringLine(radius, warpedRadius * 0.72, 0.013) * burst * 0.42;
                float lens = exp(-radius * radius * 7.5) * burst;

                vec3 color = mix(uFromAccent, uToAccent, smoothstep(0.28, 0.74, uTransition));
                vec3 secondary = mix(vec3(0.03, 0.78, 1.0), vec3(0.82, 0.08, 0.96), smoothstep(0.30, 0.70, uTransition));
                vec3 finalColor = color * shock * 0.58;
                finalColor += secondary * echo * 0.34;
                finalColor += mix(color, secondary, 0.5) * lens * 0.055;

                float alpha = shock * 0.105 + echo * 0.055 + lens * 0.020;
                alpha *= 1.0 - smoothstep(1.40, 1.62, radius);
                if (alpha < 0.0015) discard;
                gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.12));
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide
    });

    const portalPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 5.6, 1, 1),
        portalMaterial
    );
    portalPlane.renderOrder = 8;
    portalPlane.visible = false;
    scene.add(portalPlane);

    const atmosphereGeometry = new THREE.IcosahedronGeometry(1, isCompact ? 4 : 6);
    const atmosphereMaterial = new THREE.ShaderMaterial({
        uniforms: sharedPlanetUniforms,
        vertexShader: `
            ${noiseGLSL}
            ${planetFunctionsGLSL}

            uniform float uTime;
            uniform float uFromPreset;
            uniform float uToPreset;
            uniform float uTransition;
            uniform float uTransitionEnergy;

            varying vec3 vWorldPosition;
            varying vec3 vNormalApprox;
            varying float vLocalMorph;
            varying float vFront;

            float phaseCoordinate(vec3 seed, float time) {
                vec3 axisA = safeNormalize(vec3(0.82, 0.25, 0.52));
                vec3 axisB = safeNormalize(vec3(-0.18, 0.93, 0.32));
                float coordinate = dot(seed, axisA);
                coordinate += sin(dot(seed, axisB) * 6.2 - time * 0.72) * 0.055;
                coordinate += snoise(seed * 3.4 + vec3(0.0, time * 0.10, 0.0)) * 0.035;
                return coordinate;
            }

            void main() {
                vec3 seed = safeNormalize(position);
                vec4 randomData = vec4(0.17, 0.42, 0.73, 0.91);
                vec3 fromPosition = sanitizeVec3(
                    planetPosition(uFromPreset, seed, randomData, 0.0, uTime),
                    seed * 2.08
                );
                vec3 toPosition = sanitizeVec3(
                    planetPosition(uToPreset, seed, randomData, 0.0, uTime),
                    seed * 2.08
                );
                float coordinate = phaseCoordinate(seed, uTime);
                float scanPosition = mix(-1.24, 1.24, uTransition);
                float localMorph = 1.0 - smoothstep(scanPosition - 0.14, scanPosition + 0.14, coordinate);
                float front = exp(-abs(coordinate - scanPosition) * 17.0);
                vec3 objectPosition = mix(fromPosition, toPosition, localMorph) * 1.065;
                objectPosition = sanitizeVec3(objectPosition, seed * 2.20);

                vec4 worldPosition = modelMatrix * vec4(objectPosition, 1.0);
                gl_Position = projectionMatrix * viewMatrix * worldPosition;
                vWorldPosition = worldPosition.xyz;
                vNormalApprox = safeNormalize(mat3(modelMatrix) * objectPosition);
                vLocalMorph = localMorph;
                vFront = front;
            }
        `,
        fragmentShader: `
            ${noiseGLSL}

            uniform float uFromPreset;
            uniform float uToPreset;
            uniform float uTransitionEnergy;

            varying vec3 vWorldPosition;
            varying vec3 vNormalApprox;
            varying float vLocalMorph;
            varying float vFront;

            vec3 atmosphereColor(float preset) {
                if (preset < 0.5) return vec3(0.055, 0.42, 0.72);
                if (preset < 1.5) return vec3(0.72, 0.10, 0.018);
                if (preset < 2.5) return vec3(0.035, 0.40, 0.36);
                return vec3(0.30, 0.08, 0.68);
            }

            void main() {
                vec3 normal = safeNormalize(vNormalApprox);
                vec3 viewDirection = safeNormalize(cameraPosition - vWorldPosition);
                float facing = saturate(dot(normal, viewDirection));
                float fresnel = pow(max(1.0 - facing, 0.0), 2.4);
                vec3 color = mix(
                    atmosphereColor(uFromPreset),
                    atmosphereColor(uToPreset),
                    vLocalMorph
                );
                vec3 phaseTint = mix(vec3(0.03, 0.66, 1.02), vec3(0.72, 0.06, 0.94), vLocalMorph);
                color = mix(color, phaseTint, vFront * 0.28);
                float alpha = fresnel * (0.15 + vFront * 0.040);
                color = limitLuminance(color, 1.02);
                alpha = clamp(sanitizeFloat(alpha, 0.0), 0.0, 0.34);
                gl_FragColor = vec4(color * fresnel * 0.92, alpha);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false
    });

    const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    atmosphereMesh.renderOrder = 3;
    planetGroup.add(atmosphereMesh);

    const ringGeometry = new THREE.RingGeometry(2.16, 3.68, 320, 12);
    const ringMaterial = new THREE.ShaderMaterial({
        uniforms: {
            ...sharedPlanetUniforms,
            uOpacity: { value: 0 }
        },
        vertexShader: `
            ${noiseGLSL}

            uniform float uTime;
            uniform float uTransitionEnergy;
            varying vec2 vLocal;
            varying float vNoise;

            void main() {
                vec3 p = position;
                float radius = length(p.xy);
                float angle = safeAtan(p.y, p.x);
                float warp = snoise(vec3(cos(angle), sin(angle), radius * 1.7 + uTime * 0.035));
                p.z += warp * 0.032;
                p.xy = rotate2D(uTime * 0.004) * p.xy;

                vLocal = p.xy;
                vNoise = warp;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
        `,
        fragmentShader: `
            ${noiseGLSL}

            uniform float uTime;
            uniform float uOpacity;
            uniform float uTransitionEnergy;
            varying vec2 vLocal;
            varying float vNoise;

            void main() {
                float radius = length(vLocal);
                vec2 ringDirection = safeNormalize(vLocal + vec2(0.00001));
                float lane = sin(radius * 47.0 + sin(radius * 8.0) * 2.0);
                float fineLane = sin(radius * 126.0 + (ringDirection.x * ringDirection.y) * 7.5);
                float breakNoise = snoise(vec3(
                    ringDirection * 2.35,
                    radius * 4.8 + uTime * 0.03
                ));
                float gaps = smoothstep(-0.50, 0.16, breakNoise + lane * 0.28);
                float edge = smoothstep(2.16, 2.31, radius) * (1.0 - smoothstep(3.48, 3.68, radius));

                vec3 gold = vec3(0.92, 0.49, 0.10);
                vec3 ice = vec3(0.035, 0.73, 0.65);
                vec3 violet = vec3(0.34, 0.055, 0.55);
                vec3 color = mix(gold, ice, lane * 0.5 + 0.5);
                color = mix(color, violet, smoothstep(0.72, 0.98, fineLane) * 0.40);
                color += vec3(0.34, 0.31, 0.19) * abs(fineLane) * 0.08;

                float alpha = edge * gaps * (0.115 + abs(lane) * 0.145 + abs(fineLane) * 0.060);
                alpha *= uOpacity;
                color = limitLuminance(color, 1.05);
                alpha = clamp(sanitizeFloat(alpha, 0.0), 0.0, 0.40);
                gl_FragColor = vec4(color, alpha);
            }
        `,
        transparent: true,
        blending: THREE.NormalBlending,
        depthWrite: false,
        side: THREE.DoubleSide
    });

    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.rotation.set(Math.PI * 0.5 + 0.20, 0.0, 0.34);
    ringMesh.renderOrder = 1;
    planetGroup.add(ringMesh);

    const arcCount = isCompact ? 500 : 1400;
    const arcGeometry = new THREE.BufferGeometry();
    const arcPositions = new Float32Array(arcCount * 3);
    const arcRandom = new Float32Array(arcCount * 2);

    for (let i = 0; i < arcCount; i += 1) {
        const angle = Math.random() * TAU;
        const radius = THREE.MathUtils.lerp(3.9, 5.8, Math.pow(Math.random(), 0.72));
        arcPositions[i * 3] = Math.cos(angle) * radius;
        arcPositions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(0.45);
        arcPositions[i * 3 + 2] = Math.sin(angle) * radius;
        arcRandom[i * 2] = Math.random();
        arcRandom[i * 2 + 1] = Math.random();
    }

    arcGeometry.setAttribute('position', new THREE.BufferAttribute(arcPositions, 3));
    arcGeometry.setAttribute('aRandom', new THREE.BufferAttribute(arcRandom, 2));

    const arcMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: renderer.getPixelRatio() },
            uTransitionEnergy: { value: 0 }
        },
        vertexShader: `
            uniform float uTime;
            uniform float uPixelRatio;
            uniform float uTransitionEnergy;
            attribute vec2 aRandom;
            varying float vAlpha;
            varying vec3 vColor;

            void main() {
                vec3 p = position;
                float angle = uTime * (0.035 + aRandom.x * 0.055);
                float s = sin(angle);
                float c = cos(angle);
                p.xz = mat2(c, -s, s, c) * p.xz;
                p.y += sin(uTime * 0.45 + aRandom.y * 13.0 + length(p.xz)) * 0.13;
                p *= 1.0 + uTransitionEnergy * 0.035;

                vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
                gl_Position = projectionMatrix * mvPosition;
                gl_PointSize = (0.7 + aRandom.x * 1.5) * uPixelRatio * (25.0 / max(1.0, -mvPosition.z));
                vAlpha = (0.05 + aRandom.y * 0.16) * (1.0 - uTransitionEnergy * 0.52);
                vColor = mix(vec3(0.24, 0.48, 1.0), vec3(0.85, 0.35, 1.0), aRandom.x);
            }
        `,
        fragmentShader: `
            varying float vAlpha;
            varying vec3 vColor;

            void main() {
                vec2 uv = gl_PointCoord - 0.5;
                float d = length(uv);
                if (d > 0.5) discard;
                float glow = exp(-d * 7.0);
                gl_FragColor = vec4(vColor * glow, vAlpha * glow);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const orbitalArcs = new THREE.Points(arcGeometry, arcMaterial);
    orbitalArcs.rotation.set(0.18, 0.0, -0.28);
    planetGroup.add(orbitalArcs);
    portalPlane.scale.setScalar(PS);
    const transitionState = {
        active: false,
        from: 0,
        to: 0,
        queued: null,
        startTime: 0,
        duration: prefersReducedMotion ? 0.82 : 1.28,
        raw: 0,
        eased: 0,
        energy: 0,
        current: 0,
        settledAt: 0
    };

    function smootherStep(value) {
        const x = THREE.MathUtils.clamp(value, 0, 1);
        return x * x * x * (x * (x * 6 - 15) + 10);
    }

    function cinematicEase(value) {
        const x = THREE.MathUtils.clamp(value, 0, 1);
        if (x < 0.5) return 0.5 * Math.pow(x * 2, 1.22);
        return 1 - 0.5 * Math.pow((1 - x) * 2, 1.22);
    }

    function transitionEnergy(easedProgress) {
        const progress = THREE.MathUtils.clamp(easedProgress, 0, 1);
        const pulse = Math.max(0, Math.sin(Math.PI * progress));
        const energy = Math.pow(pulse, 1.35);
        return Number.isFinite(energy) ? energy : 0;
    }

    function setSharedUniform(name, value) {
        sharedPlanetUniforms[name].value = value;
        particleUniforms[name].value = value;
        ringMaterial.uniforms[name].value = value;
    }

    function accentStringToColor(value) {
        const channels = value.split(',').map((part) => Number(part.trim()) / 255);
        return new THREE.Color(
            Number.isFinite(channels[0]) ? channels[0] : 0.2,
            Number.isFinite(channels[1]) ? channels[1] : 0.7,
            Number.isFinite(channels[2]) ? channels[2] : 1.0
        );
    }

    function updatePortalPalette(fromIndex, toIndex) {
        portalUniforms.uFromAccent.value.copy(accentStringToColor(PLANETS[fromIndex].accentA));
        portalUniforms.uToAccent.value.copy(accentStringToColor(PLANETS[toIndex].accentB));
    }




    function beginTransition(targetIndex, nowSeconds) {
        const normalizedTarget = (targetIndex + PLANETS.length) % PLANETS.length;

        if (transitionState.active) {
            transitionState.queued = normalizedTarget;
            return;
        }

        if (normalizedTarget === transitionState.current) return;

        transitionState.active = true;
        transitionState.from = transitionState.current;
        transitionState.to = normalizedTarget;
        transitionState.startTime = nowSeconds;
        transitionState.raw = 0;
        transitionState.eased = 0;
        transitionState.energy = 0;
        updatePortalPalette(transitionState.from, transitionState.to);

        setSharedUniform('uFromPreset', transitionState.from);
        setSharedUniform('uToPreset', transitionState.to);
        setSharedUniform('uTransition', 0);
        setSharedUniform('uTransitionEnergy', 0);

    }

    function settleTransition(nowSeconds) {
        transitionState.current = transitionState.to;
        transitionState.active = false;
        transitionState.raw = 1;
        transitionState.eased = 1;
        transitionState.energy = 0;
        transitionState.settledAt = nowSeconds;

        setSharedUniform('uFromPreset', transitionState.current);
        setSharedUniform('uToPreset', transitionState.current);
        setSharedUniform('uTransition', 0);
        setSharedUniform('uTransitionEnergy', 0);


        if (transitionState.queued !== null) {
            const queued = transitionState.queued;
            transitionState.queued = null;
            if (queued !== transitionState.current) {
                beginTransition(queued, nowSeconds + 0.001);
            }
        }
    }

    function updateTransition(nowSeconds) {
        if (!transitionState.active) return;

        const raw = THREE.MathUtils.clamp(
            (nowSeconds - transitionState.startTime) / transitionState.duration,
            0,
            1
        );
        const eased = cinematicEase(raw);
        const energy = transitionEnergy(eased);

        transitionState.raw = raw;
        transitionState.eased = eased;
        transitionState.energy = energy;

        setSharedUniform('uTransition', eased);
        setSharedUniform('uTransitionEnergy', energy);

        if (raw >= 1) {
            settleTransition(nowSeconds);
        }
    }

    const THEME_TO_PRESET = { nebula: 0, marte: 1, aurora: 2, neon: 3, oceano: 0, solar: 1, esmeralda: 2, sakura: 3, glaciar: 0 };
    let lastTheme = null;
    function update(time, delta) {
        const th = document.body.dataset.theme;
        if (th !== lastTheme) {
            const idx = THEME_TO_PRESET[th];
            if (idx !== undefined) {
                if (lastTheme === null) { transitionState.current = idx; setSharedUniform('uFromPreset', idx); setSharedUniform('uToPreset', idx); updatePortalPalette(idx, idx); }
                else beginTransition(idx, time);
            }
            lastTheme = th;
        }
        updateTransition(time);
        const energy = transitionState.energy;
        planetParticles.visible = transitionState.active;
        transitionFilaments.visible = transitionState.active;
        sharedPlanetUniforms.uTime.value = time;
        particleUniforms.uTime.value = time;
        arcMaterial.uniforms.uTime.value = time;
        arcMaterial.uniforms.uTransitionEnergy.value = energy;
        portalUniforms.uTime.value = time;
        portalPlane.visible = transitionState.active;
        if (portalPlane.visible) portalPlane.quaternion.copy(camera.quaternion);
        const fromHasRing = transitionState.active ? Number(transitionState.from === 2) : Number(transitionState.current === 2);
        const toHasRing = transitionState.active ? Number(transitionState.to === 2) : fromHasRing;
        const ringMorph = transitionState.active ? smootherStep(transitionState.eased) : 0;
        ringMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(fromHasRing, toHasRing, ringMorph);
        planetGroup.rotation.x = Math.sin(time * 0.12) * 0.025;
        orbitalArcs.rotation.y = time * 0.018;
        orbitalArcs.rotation.z = -0.28 + Math.sin(time * 0.09) * 0.055;
    }
    function setPixelRatio(pr) {
        particleUniforms.uPixelRatio.value = pr; filamentUniforms.uPixelRatio.value = pr; arcMaterial.uniforms.uPixelRatio.value = pr;
    }
    return { planetGroup, update, setPixelRatio };
})();
ledPlanet.grp.visible = false;   // v14: el planeta LED queda reemplazado por el nuevo estilo

// ---------- v12 · MOVIMIENTO (efecto del video): anillo orbital que se inclina, cometas y código flotante ----------
const motion = (() => {
  const grp = new THREE.Group(); scene.add(grp);
  const col1 = new THREE.Color('#7aa2ff'), col2 = new THREE.Color('#c08bff');
  const readTheme = () => {
    try {
      const cs = getComputedStyle(document.body);
      const a = cs.getPropertyValue('--t1rgb').split(',').map(Number), b = cs.getPropertyValue('--t2rgb').split(',').map(Number);
      if (a.length === 3 && a.every(isFinite)) col1.setRGB(a[0] / 255, a[1] / 255, a[2] / 255, THREE.SRGBColorSpace);
      if (b.length === 3 && b.every(isFinite)) col2.setRGB(b[0] / 255, b[1] / 255, b[2] / 255, THREE.SRGBColorSpace);
    } catch (e) {}
  };
  readTheme();
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();

  // 1) Anillo de partículas alrededor del login (banda gruesa con arcos más brillantes)
  const ringPivot = new THREE.Group(); grp.add(ringPivot);
  const RN = compact ? 1400 : 2600, rPos = new Float32Array(RN * 3), rCol = new Float32Array(RN * 3), rAng = new Float32Array(RN), rRad = new Float32Array(RN);
  for (let i = 0; i < RN; i++) {
    rAng[i] = Math.random() * TAU;
    const g = (Math.random() + Math.random() + Math.random()) / 3 - .5;
    rRad[i] = R * 1.42 + g * 0.42;
    rPos[i * 3 + 1] = (Math.random() - .5) * 0.10 + g * 0.08;
  }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
  rGeo.setAttribute('color', new THREE.BufferAttribute(rCol, 3));
  const rMat = new THREE.PointsMaterial({ size: compact ? 0.05 : 0.045, map: dotTex, vertexColors: true, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
  const ringPts = new THREE.Points(rGeo, rMat); ringPts.frustumCulled = false; ringPivot.add(ringPts);

  // 2) Cometas que salen disparados desde el centro hacia afuera (con estela)
  const CN = compact ? 7 : 12, SEG = 2;
  const cGeo = new THREE.BufferGeometry(), cPos = new Float32Array(CN * SEG * 3), cCol = new Float32Array(CN * SEG * 3);
  cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3)); cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
  const cIdx = []; for (let i = 0; i < CN; i++) cIdx.push(i * 2, i * 2 + 1); cGeo.setIndex(cIdx);
  const cLines = new THREE.LineSegments(cGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
  cLines.frustumCulled = false; grp.add(cLines);
  const heads = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: .16, map: dotTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  const hPos = new Float32Array(CN * 3), hCol = new Float32Array(CN * 3);
  heads.geometry.setAttribute('position', new THREE.BufferAttribute(hPos, 3)); heads.geometry.setAttribute('color', new THREE.BufferAttribute(hCol, 3));
  heads.frustumCulled = false; grp.add(heads);
  const comets = Array.from({ length: CN }, (_, i) => ({ life: -Math.random() * 3 - i * .25, dur: 1, len: 2, dir: new THREE.Vector3(1, 0, 0), r0: R * 1.2 }));
  const spawn = c => {
    const a = Math.random() * TAU;
    c.dir.set(Math.cos(a), Math.sin(a) * .62, .35 + Math.random() * .5).normalize();
    c.r0 = R * (1.1 + Math.random() * .6); c.dur = 1.1 + Math.random() * 1.3; c.life = 0; c.len = 1.4 + Math.random() * 1.8;
  };

  // 3) Código flotante (0x1A, 1010, C3…) que orbita lento y se apaga y enciende
  const WORDS = ['0x1A', '1010', 'C3', '2FA', '0101', 'E4', '0xFF', 'A7', '11', '0x09', '1018', 'B2'];
  const labels = WORDS.slice(0, compact ? 7 : 12).map((w, i) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 48;
    const x = c.getContext('2d'); x.font = '600 26px ui-monospace, Menlo, monospace'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(w, 64, 26);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.scale.set(.62, .23, 1); grp.add(sp);
    return { sp, a: (i / WORDS.length) * TAU + Math.random() * .4, r: R * (1.9 + Math.random() * 1.1), y: (Math.random() - .5) * 3.2, s: (.04 + Math.random() * .05) * (i % 2 ? 1 : -1), ph: Math.random() * TAU };
  });

  let themeT = 0;
  function update(t, dt, k) {
    themeT += dt; if (themeT > 1) { themeT = 0; readTheme(); }
    // Anillo: gira rápido y su inclinación "bambolea" como en el video
    ringPivot.rotation.set(.30 + Math.sin(t * .42) * .14, 0, -.12 + Math.sin(t * .31) * .16);
    const spin = t * .55 * k;
    for (let i = 0; i < RN; i++) {
      const a = rAng[i] + spin * (R * 1.42 / rRad[i]);
      rPos[i * 3] = Math.cos(a) * rRad[i]; rPos[i * 3 + 2] = Math.sin(a) * rRad[i];
      // arcos brillantes que recorren la banda
      const glow = Math.pow(.5 + .5 * Math.cos(a * 2 - t * 1.3), 6);
      const c = glow > .4 ? col2 : col1, b = .35 + glow * 1.2;
      rCol[i * 3] = c.r * b; rCol[i * 3 + 1] = c.g * b; rCol[i * 3 + 2] = c.b * b;
    }
    rGeo.attributes.position.needsUpdate = true; rGeo.attributes.color.needsUpdate = true;
    // Cometas
    comets.forEach((c, i) => {
      c.life += dt * k;
      if (c.life >= c.dur) spawn(c);
      const u = Math.max(0, c.life / c.dur), on = c.life > 0 ? Math.sin(Math.min(1, u) * Math.PI) : 0;
      const d = c.r0 + u * 9, hx = c.dir.x * d, hy = c.dir.y * d, hz = c.dir.z * d * .6;
      const tl = Math.max(c.r0, d - c.len * (.4 + u));
      cPos.set([hx, hy, hz, c.dir.x * tl, c.dir.y * tl, c.dir.z * tl * .6], i * 6);
      cCol.set([col1.r * on * 1.3, col1.g * on * 1.3, col1.b * on * 1.3, 0, 0, 0], i * 6);
      hPos.set([hx, hy, hz], i * 3); hCol.set([col2.r * on, col2.g * on, col2.b * on], i * 3);
    });
    cGeo.attributes.position.needsUpdate = true; cGeo.attributes.color.needsUpdate = true;
    heads.geometry.attributes.position.needsUpdate = true; heads.geometry.attributes.color.needsUpdate = true;
    // Código flotante
    labels.forEach(l => {
      const a = l.a + t * l.s * k;
      l.sp.position.set(Math.cos(a) * l.r, l.y + Math.sin(t * .3 + l.ph) * .25, Math.sin(a) * l.r * .45 - .5);
      l.sp.material.opacity = Math.max(0, Math.sin(t * .5 + l.ph)) * .55;
      l.sp.material.color.copy(col1);
    });
  }
  return { grp, update };
})();
// Este grupo queda como ancla 3D para ciudades, conexiones, satélites y pulsos de Lima.
// ---------- Ciudades y Conexiones (Hub: Lima) ----------
const LIMA = [-12.05, -77.04];
const CITIES = [[40.7, -74], [34, -118], [51.5, -0.1], [40.4, -3.7], [-23.5, -46.6], [30, 31.2], [25.2, 55.3], [19, 73], [35.7, 139.7], [-33.9, 151.2], [55.7, 37.6], [-26.2, 28], [6.5, 3.4]];
const limaPos = ll(...LIMA);
const arcMat = new THREE.LineBasicMaterial({ color: 0x4ea8ff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false });
const pulseGeo = new THREE.SphereGeometry(0.032, 10, 10), pulseMat = new THREE.MeshBasicMaterial({ color: 0xcfe8ff });
const dotGeo = new THREE.SphereGeometry(0.026, 10, 10), dotMat = new THREE.MeshBasicMaterial({ color: 0x7ab8ff });
const pulses = [];

function arc(a, b) {
  const A = ll(...a), B = ll(...b), d = A.distanceTo(B);
  const M = A.clone().add(B).multiplyScalar(0.5).normalize().multiplyScalar(R + 0.34 + d * 0.14);
  const c = new THREE.QuadraticBezierCurve3(A, M, B);
  globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(56)), arcMat));
  const p = new THREE.Mesh(pulseGeo, pulseMat); globe.add(p);
  pulses.push({ c, p, t: Math.random(), s: 0.11 + Math.random() * 0.10 });
}
CITIES.forEach(c => { arc(LIMA, c); const m = new THREE.Mesh(dotGeo, dotMat); m.position.copy(ll(...c, R * 1.005)); globe.add(m); });
[[CITIES[0], CITIES[2]], [CITIES[8], CITIES[9]], [CITIES[6], CITIES[7]], [CITIES[3], CITIES[4]], [CITIES[2], CITIES[5]]].forEach(([a, b]) => arc(a, b));

const hub = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), new THREE.MeshBasicMaterial({ color: 0xeaf4ff }));
hub.position.copy(limaPos.clone().multiplyScalar(1.006)); globe.add(hub);
const hubRing = new THREE.Mesh(new THREE.RingGeometry(0.085, 0.112, 40), new THREE.MeshBasicMaterial({ color: 0x5b8cff, side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
hubRing.position.copy(limaPos.clone().multiplyScalar(1.007)); hubRing.lookAt(limaPos.clone().multiplyScalar(2)); globe.add(hubRing);

// ---------- Satélites Realistas ----------
const kaptonTex = makeKaptonFoilTex();
const solarTex = makeSolarPanelTex();
const foilMat = new THREE.MeshStandardMaterial({ map: kaptonTex, bumpMap: kaptonTex, bumpScale: 0.015, color: 0xd99c2e, metalness: 0.88, roughness: 0.36 });
const carbonMat = new THREE.MeshStandardMaterial({ color: 0x181a22, metalness: 0.55, roughness: 0.5 });
const aluMat = new THREE.MeshStandardMaterial({ color: 0xc2c8d2, metalness: 0.82, roughness: 0.3, side: THREE.DoubleSide });
const solarMat = new THREE.MeshStandardMaterial({ map: solarTex, emissive: 0x24040c, emissiveIntensity: 0.3, metalness: 0.68, roughness: 0.26 });
const whiteRadMat = new THREE.MeshStandardMaterial({ color: 0xc6cbd4, metalness: 0.15, roughness: 0.65 });

const dishPts = [];
for (let i = 0; i <= 12; i++) { const t = i / 12; dishPts.push(new THREE.Vector2(t * 0.13, t * t * 0.058)); }
const parabolicDishGeo = new THREE.LatheGeometry(dishPts, 28);

function makeRealSat() {
  const g = new THREE.Group();
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.28, 8), foilMat);
  bus.rotation.x = Math.PI / 2; g.add(bus);

  const deckF = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.025, 8), carbonMat);
  deckF.rotation.x = Math.PI / 2; deckF.position.z = 0.145; g.add(deckF);
  const deckB = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 8), carbonMat);
  deckB.rotation.x = Math.PI / 2; deckB.position.z = -0.15; g.add(deckB);

  const radTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.18), whiteRadMat);
  radTop.position.set(0, 0.115, 0); g.add(radTop);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.045, 0.07, 14, 1, true), carbonMat);
  nozzle.rotation.x = Math.PI / 2; nozzle.position.z = -0.19; g.add(nozzle);

  [-1, 1].forEach(side => {
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8), aluMat);
    yoke.rotation.z = Math.PI / 2; yoke.position.x = side * 0.16; g.add(yoke);
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.01, 0.21), solarMat); p1.position.x = side * 0.40; g.add(p1);
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.215), aluMat); hinge.position.x = side * 0.565; g.add(hinge);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.01, 0.21), solarMat); p2.position.x = side * 0.72; g.add(p2);
  });

  const dishGrp = new THREE.Group(); dishGrp.position.set(0, 0, 0.17);
  const dish = new THREE.Mesh(parabolicDishGeo, aluMat); dish.rotation.x = Math.PI / 2; dishGrp.add(dish);
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.04, 10), foilMat);
  feed.rotation.x = Math.PI / 2; feed.position.z = 0.095; dishGrp.add(feed);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.125, 6), aluMat);
    strut.position.set(Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0.068);
    strut.lookAt(0, 0, 0.095); strut.rotateX(Math.PI / 2); dishGrp.add(strut);
  }
  g.add(dishGrp);

  const rfMast = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), aluMat);
  rfMast.position.set(0.06, -0.14, 0.08); g.add(rfMast);
  const starTracker = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 0.05, 10), carbonMat);
  starTracker.position.set(-0.075, 0.135, 0.05); starTracker.rotation.z = 0.45; g.add(starTracker);

  const ledRed = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff163c }));
  ledRed.position.set(0.08, 0.13, -0.09); g.add(ledRed);
  const ledWhite = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd2cc }));
  ledWhite.position.set(-0.08, -0.12, -0.09); g.add(ledWhite);

  g.userData = { ledRed, ledWhite };
  g.scale.setScalar(1.22);
  return g;
}

const ORBITS = [
  { r: 3.55, tilt: [0.48, 0, 0.28], sp: 0.21, ph: 0.2 },
  // v11: menos satélites para que la escena no se vea cargada (antes 5)
  { r: 4.55, tilt: [0.85, 0, -0.42], sp: -0.12, ph: 3.4 }
];

const sats = ORBITS.map(o => {
  const grp = new THREE.Group(); grp.rotation.set(...o.tilt); scene.add(grp);
  const pts = [];
  for (let i = 0; i < 128; i++) pts.push(new THREE.Vector3(Math.cos(i / 128 * TAU) * o.r, 0, Math.sin(i / 128 * TAU) * o.r));
  grp.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x5b8cff, transparent: true, opacity: 0.18 })));
  const mesh = makeRealSat(); grp.add(mesh);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  const beam = new THREE.Line(bg, new THREE.LineBasicMaterial({ color: 0x4ea8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.frustumCulled = false; scene.add(beam);
  return { ...o, mesh, beam };
});

// ---------- Cohetes Orbitales ----------
function makeRocket() {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xc8ced8, metalness: 0.35, roughness: 0.46 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x9aa3b2, metalness: 0.8, roughness: 0.3 });
  const darkTile = new THREE.MeshStandardMaterial({ color: 0x171820, metalness: 0.5, roughness: 0.6 });
  const redBand = new THREE.MeshStandardMaterial({ color: 0xe6183a, roughness: 0.42, metalness: 0.25 });

  const nosePts = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14; nosePts.push(new THREE.Vector2(Math.sin(t * Math.PI * 0.5) * 0.11, (1 - t) * 0.38)); }
  const nose = new THREE.Mesh(new THREE.LatheGeometry(nosePts, 24), hullMat);
  nose.rotation.x = Math.PI / 2; nose.position.z = 0.44; g.add(nose);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.112, 0.88, 24), hullMat);
  body.rotation.x = Math.PI / 2; g.add(body);

  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.113, 0.113, 0.08, 24), redBand);
  stripe.rotation.x = Math.PI / 2; stripe.position.z = 0.28; g.add(stripe);

  const inter = new THREE.Mesh(new THREE.CylinderGeometry(0.113, 0.113, 0.14, 24), darkTile);
  inter.rotation.x = Math.PI / 2; inter.position.z = -0.08; g.add(inter);

  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + Math.PI / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.012, 0.065), steelMat);
    fin.position.set(Math.cos(a) * 0.135, Math.sin(a) * 0.135, -0.02); fin.rotation.z = a; g.add(fin);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.09, 0.28), darkTile);
    leg.position.set(Math.cos(a) * 0.12, Math.sin(a) * 0.12, -0.32); leg.rotation.z = a + Math.PI / 2; g.add(leg);
  }

  [[-0.042, -0.028], [0.042, -0.028], [0, 0.045]].forEach(([bx, by]) => {
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.036, 0.09, 14, 1, true), steelMat);
    bell.rotation.x = Math.PI / 2; bell.position.set(bx, by, -0.48); g.add(bell);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd6a6 }));
    core.position.set(bx, by, -0.50); g.add(core);
  });

  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.68, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x3a8cff, transparent: true, opacity: 0.70, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
  );
  flameOuter.rotation.x = -Math.PI / 2; flameOuter.position.z = -0.84; g.add(flameOuter);

  const flameInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.044, 0.38, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4bc, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  flameInner.rotation.x = -Math.PI / 2; flameInner.position.z = -0.70; g.add(flameInner);

  g.userData = { flameOuter, flameInner };
  return g;
}

const glowParticleTex = makeRadialTex([
  [0, 'rgba(255, 224, 180, 0.9)'],
  [0.35, 'rgba(255, 68, 30, 0.65)'],
  [0.75, 'rgba(210, 18, 46, 0.16)'],
  [1, 'rgba(0, 0, 0, 0)']
], 64);

function createRocketRunner(points, speed, scale, startT) {
  const curve = new THREE.CatmullRomCurve3(points, true);
  const mesh = makeRocket(); mesh.scale.setScalar(scale); scene.add(mesh);
  const pCount = 60, pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pCount * 3), 3));
  const trail = new THREE.Points(pGeo, new THREE.PointsMaterial({
    map: glowParticleTex, color: 0x4ea8ff, size: 0.24 * scale,
    transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  trail.frustumCulled = false; scene.add(trail);
  const history = Array.from({ length: pCount }, () => new THREE.Vector3(999, 999, 999));
  return { curve, mesh, trail, history, pCount, t: startT, speed };
}

const rockets = [
  createRocketRunner([
    new THREE.Vector3(-9.5, -2.8, -3.5), new THREE.Vector3(-4.2, 2.4, 2.2),
    new THREE.Vector3(2.8, 4.1, -1.2), new THREE.Vector3(9.8, 1.4, -7.2),
    new THREE.Vector3(4.5, -3.8, -10.5), new THREE.Vector3(-5.0, -4.6, -8.0)
  ], 0.040, 0.88, 0.08),
  createRocketRunner([
    new THREE.Vector3(10.5, -3.6, -6.5), new THREE.Vector3(5.2, -1.2, 1.6),
    new THREE.Vector3(-2.6, -3.4, 2.5), new THREE.Vector3(-10.2, 0.8, -4.8),
    new THREE.Vector3(-3.5, 4.6, -11.5), new THREE.Vector3(6.8, 3.2, -10.0)
  ], 0.032, 0.68, 0.56)
];

// ---------- Astronauta EVA Compacto con NÚCLEO SENSORIAL 3D dentro del Casco ----------
function makeGreenOctopusAstronaut() {
  const g = new THREE.Group();
  const suitWhite = new THREE.MeshStandardMaterial({ color: 0x8a8f98, roughness: 0.86, metalness: 0.04 });
  const suitPanel = new THREE.MeshStandardMaterial({ color: 0x666b74, roughness: 0.88, metalness: 0.10 });
  const carbonJoint = new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.78, metalness: 0.28 });
  const metalRing = new THREE.MeshStandardMaterial({ color: 0x767c88, roughness: 0.48, metalness: 0.62 });
  const missionRed = new THREE.MeshStandardMaterial({ color: 0xb51832, roughness: 0.65, metalness: 0.15 });
  const dimLamp = new THREE.MeshStandardMaterial({ color: 0xc8beb0, emissive: 0x453a2a, emissiveIntensity: 0.45, roughness: 0.5 });
  const dimGreenLed = new THREE.MeshStandardMaterial({ color: 0x18e06c, emissive: 0x0b7a38, emissiveIntensity: 0.8 });
  const dimRed = new THREE.MeshStandardMaterial({ color: 0xcc1834, emissive: 0x680818, emissiveIntensity: 0.75 });

  // Materiales del PULPO VERDE (esmeralda vibrante con toque suave autoiluminado para resaltar contra el espacio rojo)
  const octoSkin = new THREE.MeshStandardMaterial({ color: 0x18e06c, emissive: 0x063d1c, emissiveIntensity: 0.65, roughness: 0.48, metalness: 0.06 });
  const octoSpot = new THREE.MeshStandardMaterial({ color: 0x0b8a42, roughness: 0.6 });
  const octoSucker = new THREE.MeshStandardMaterial({ color: 0x90f5be, roughness: 0.6 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf2f7f4, roughness: 0.35 });
  const eyePupil = new THREE.MeshStandardMaterial({ color: 0x06100a, roughness: 0.1, metalness: 0.4 });
  const eyeSpark = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcfce7,
    roughness: 0.07,
    metalness: 0.06,
    transparent: true,
    opacity: 0.20,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false
  });

  const M = (geo, mat, x = 0, y = 0, z = 0, parent = g) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
  };

  // Torso, abdomen, cinturón y pelvis
  M(new THREE.CapsuleGeometry(0.185, 0.24, 10, 20), suitWhite, 0, 0.44, 0).scale.set(1.06, 1.0, 0.74);
  M(new THREE.CylinderGeometry(0.165, 0.17, 0.11, 20), carbonJoint, 0, 0.22, 0).scale.set(1.02, 1, 0.76);
  M(new THREE.TorusGeometry(0.155, 0.018, 10, 24), metalRing, 0, 0.27, 0).rotation.x = Math.PI / 2;
  M(new THREE.CapsuleGeometry(0.165, 0.09, 8, 18), suitWhite, 0, 0.08, 0).scale.set(1.02, 1, 0.78);
  M(new THREE.TorusGeometry(0.15, 0.025, 10, 24), metalRing, 0, 0.72, 0).rotation.x = Math.PI / 2;

  // Panel pectoral DCM
  const dcm = M(new THREE.BoxGeometry(0.19, 0.13, 0.055), suitPanel, 0, 0.45, 0.155);
  M(new THREE.BoxGeometry(0.15, 0.045, 0.01), carbonJoint, 0, 0.02, 0.028, dcm);
  M(new THREE.BoxGeometry(0.055, 0.014, 0.012), dimGreenLed, -0.035, 0.02, 0.031, dcm);
  M(new THREE.BoxGeometry(0.024, 0.014, 0.012), dimRed, 0.035, 0.02, 0.031, dcm);
  M(new THREE.BoxGeometry(0.14, 0.018, 0.012), missionRed, 0, -0.036, 0.028, dcm);

  // Mochila PLSS
  const plss = new THREE.Group(); plss.position.set(0, 0.42, -0.205); g.add(plss);
  M(new THREE.BoxGeometry(0.34, 0.48, 0.15), suitPanel, 0, 0, 0, plss);
  M(new THREE.BoxGeometry(0.30, 0.10, 0.165), carbonJoint, 0, -0.17, -0.01, plss);
  M(new THREE.CylinderGeometry(0.048, 0.048, 0.34, 14), suitWhite, -0.115, 0.01, -0.055, plss);
  M(new THREE.CylinderGeometry(0.048, 0.048, 0.34, 14), suitWhite, 0.115, 0.01, -0.055, plss);
  M(new THREE.BoxGeometry(0.18, 0.035, 0.02), missionRed, 0, 0.17, -0.075, plss);
  M(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 6), metalRing, 0.14, 0.32, -0.02, plss);
  const packLed = M(new THREE.SphereGeometry(0.013, 8, 8), dimGreenLed, -0.13, 0.24, -0.03, plss);

  // ===== CASCO BURBUJA TRANSPARENTE CON PULPO VERDE 3D ADENTRO =====
  const head = new THREE.Group();
  head.position.set(0, 0.92, 0.01);
  g.add(head);

  const octo = new THREE.Group();
  head.add(octo);

  const mantle = M(new THREE.SphereGeometry(0.118, 24, 18), octoSkin, 0, 0.055, -0.015, octo);
  mantle.scale.set(0.96, 1.12, 1.0);
  mantle.rotation.x = -0.22;
  M(new THREE.SphereGeometry(0.026, 10, 10), octoSpot, -0.055, 0.11, 0.04, octo);
  M(new THREE.SphereGeometry(0.022, 10, 10), octoSpot, 0.06, 0.095, -0.045, octo);
  M(new THREE.SphereGeometry(0.03, 10, 10), octoSpot, 0.01, 0.13, -0.065, octo);

  M(new THREE.SphereGeometry(0.094, 18, 14), octoSkin, 0, -0.02, 0.015, octo);

  // Ojos grandes mirando hacia afuera
  [-1, 1].forEach(s => {
    M(new THREE.SphereGeometry(0.033, 14, 12), eyeWhite, s * 0.052, 0.005, 0.088, octo);
    M(new THREE.SphereGeometry(0.022, 12, 10), eyePupil, s * 0.054, 0.005, 0.109, octo);
    M(new THREE.SphereGeometry(0.007, 8, 8), eyeSpark, s * 0.046, 0.016, 0.125, octo);
    const brow = M(new THREE.TorusGeometry(0.034, 0.008, 8, 14, Math.PI), octoSkin, s * 0.052, 0.01, 0.09, octo);
    brow.rotation.z = s * -0.18;
  });

  // 8 tentáculos verdes enroscándose dentro del casco
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU + Math.PI / 8;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const curlUp = i % 2 === 0 ? 0.025 : -0.035;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.045, -0.055, sa * 0.045),
      new THREE.Vector3(ca * 0.115, -0.115, sa * 0.115),
      new THREE.Vector3(ca * 0.165, -0.085 + curlUp, sa * 0.165),
      new THREE.Vector3(ca * 0.145, -0.015 + curlUp, sa * 0.145)
    ]);
    octo.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.021, 8, false), octoSkin));
    const tipPt = curve.getPoint(1);
    M(new THREE.SphereGeometry(0.019, 8, 8), octoSkin, tipPt.x, tipPt.y, tipPt.z, octo);
    const midPt = curve.getPoint(0.72);
    M(new THREE.SphereGeometry(0.011, 6, 6), octoSucker, midPt.x * 0.94, midPt.y - 0.008, midPt.z * 0.94, octo);
  }

  // Burbuja de cristal + estructura del casco
  M(new THREE.SphereGeometry(0.23, 32, 24), glassDomeMat, 0, 0.01, 0, head);
  const rimFrame = M(new THREE.TorusGeometry(0.23, 0.010, 10, 32), suitPanel, 0, 0.01, 0, head);
  rimFrame.rotation.y = Math.PI / 2;
  M(new THREE.CylinderGeometry(0.155, 0.165, 0.055, 24), carbonJoint, 0, -0.165, 0, head);
  [-1, 1].forEach(s => {
    M(new THREE.BoxGeometry(0.035, 0.05, 0.068), carbonJoint, s * 0.228, 0.01, 0.01, head);
    M(new THREE.CircleGeometry(0.014, 12), dimLamp, s * 0.228, 0.01, 0.046, head);
  });

  // Extremidades articuladas
  const makeLimb = (x, y, z, upL, loL, rUp, rLo, isLeg) => {
    const hip = new THREE.Group(); hip.position.set(x, y, z); g.add(hip);
    M(new THREE.SphereGeometry(rUp * 1.08, 14, 12), carbonJoint, 0, 0, 0, hip);
    M(new THREE.CapsuleGeometry(rUp, upL, 8, 14), suitWhite, 0, -upL / 2 - 0.03, 0, hip);
    M(new THREE.CylinderGeometry(rUp * 1.04, rUp * 1.04, 0.038, 16), missionRed, 0, -upL * 0.42, 0, hip);
    const joint = new THREE.Group(); joint.position.y = -upL - 0.065; hip.add(joint);
    M(new THREE.SphereGeometry(rLo * 1.15, 14, 12), carbonJoint, 0, 0, 0, joint);
    M(new THREE.CapsuleGeometry(rLo, loL, 8, 14), suitWhite, 0, -loL / 2 - 0.03, 0, joint);
    M(new THREE.TorusGeometry(rLo * 1.02, 0.01, 8, 16), metalRing, 0, -loL - 0.02, 0, joint).rotation.x = Math.PI / 2;
    if (isLeg) {
      const boot = new THREE.Group(); boot.position.set(0, -loL - 0.08, 0.035); joint.add(boot);
      M(new THREE.CapsuleGeometry(0.064, 0.11, 8, 12), suitPanel, 0, 0, 0, boot).rotation.x = Math.PI / 2;
      M(new THREE.BoxGeometry(0.135, 0.032, 0.23), carbonJoint, 0, -0.05, 0.01, boot);
    } else {
      M(new THREE.CapsuleGeometry(0.048, 0.055, 8, 12), carbonJoint, 0, -loL - 0.075, 0.01, joint);
    }
    return { hip, joint };
  };

  const armL = makeLimb(-0.245, 0.56, 0, 0.21, 0.19, 0.058, 0.05, false);
  const armR = makeLimb(0.245, 0.56, 0, 0.21, 0.19, 0.058, 0.05, false);
  const legL = makeLimb(-0.10, 0.04, 0, 0.28, 0.27, 0.082, 0.07, true);
  const legR = makeLimb(0.10, 0.04, 0, 0.28, 0.27, 0.082, 0.07, true);

  g.userData = { head, octo, mantle, armL, armR, legL, legR, packLed, octoMats: [octoSkin, octoSpot, octoSucker] };
  g.scale.setScalar(0.55);
  return g;
}

const astro = makeGreenOctopusAstronaut();
scene.add(astro);
window.__mdzLoginAstro = astro;   // v22: solo para poner el pulpo en rojo si falla el acceso
window.__mdzAstroFactory = makeGreenOctopusAstronaut;   // v11: RAFI usa una COPIA; el astronauta del login no cambia

// ---------- Explorador de roca (detalle): camina por el cuerpo del astronauta ----------
const rockBug = (() => {
  const g = new THREE.Group();
  const rockMat  = new THREE.MeshStandardMaterial({ color: 0x7a8092, roughness: 0.92, metalness: 0.08, flatShading: true });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xa4a9b8, roughness: 0.85, metalness: 0.10, flatShading: true });
  const legMat   = new THREE.MeshStandardMaterial({ color: 0x484c5a, roughness: 0.80, metalness: 0.20 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x9aa0b0, roughness: 0.60, metalness: 0.30 });
  const lampMat  = new THREE.MeshBasicMaterial({ color: 0x7aa2ff });
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.03, 0), rockMat);
  body.scale.set(1.25, 0.62, 1.05); g.add(body);
  const plate = new THREE.Mesh(new THREE.IcosahedronGeometry(0.02, 0), plateMat);
  plate.position.set(0, 0.012, -0.004); plate.scale.set(1.1, 0.55, 0.95); g.add(plate);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), lampMat);
  lamp.position.set(0, 0.002, 0.031); g.add(lamp);
  const legs = [];
  for (let i = 0; i < 5; i++) {
    const baseAng = (i / 5) * TAU + 0.31;
    const root = new THREE.Group(); root.rotation.y = baseAng; g.add(root);
    const hip = new THREE.Group(); hip.position.set(0.027, -0.004, 0); root.add(hip);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0045, 0.03, 6), legMat);
    upper.rotation.z = Math.PI / 2; upper.position.x = 0.015; hip.add(upper);
    const knee = new THREE.Group(); knee.position.x = 0.03; knee.rotation.z = 0.7; hip.add(knee);
    knee.add(new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 6), jointMat));
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.003, 0.036, 6), legMat);
    lower.position.y = -0.018; knee.add(lower);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 6, 6), jointMat);
    foot.position.y = -0.036; knee.add(foot);
    legs.push({ root, hip, baseAng, off: i * TAU * 2 / 5 });
  }

  // Superficie aproximada del torso (cápsula elíptica + panel pectoral)
  const sstep = (a, b, v) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
  const surfZ = (x, y) => {
    const ex = Math.min(Math.abs(x) / 0.196, 0.999);
    const torso = 0.137 * Math.sqrt(1 - ex * ex);
    const panel = (1 - sstep(0.085, 0.115, Math.abs(x))) * sstep(0.37, 0.40, y) * (1 - sstep(0.50, 0.53, y));
    return torso + (0.1825 - torso) * panel;
  };
  const surfPt = (u, out) => {
    const x = 0.15 * Math.sin(u * 0.9), y = 0.47 + 0.11 * Math.sin(u * 0.62 + 0.8);
    return out.set(x, y, surfZ(x, y));
  };
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), nrm = new THREE.Vector3(), fwd = new THREE.Vector3(), rgt = new THREE.Vector3();
  const basis = new THREE.Matrix4();

  const update = (w) => {
    const u = w * 0.55;
    surfPt(u, p0); surfPt(u + 0.03, p1);
    const e = 0.004;
    const zx = (surfZ(p0.x + e, p0.y) - surfZ(p0.x - e, p0.y)) / (2 * e);
    const zy = (surfZ(p0.x, p0.y + e) - surfZ(p0.x, p0.y - e)) / (2 * e);
    nrm.set(-zx, -zy, 1).normalize();
    fwd.copy(p1).sub(p0); fwd.addScaledVector(nrm, -fwd.dot(nrm)).normalize();
    rgt.crossVectors(nrm, fwd).normalize();
    basis.makeBasis(rgt, nrm, fwd);
    g.quaternion.setFromRotationMatrix(basis);
    g.position.copy(p0).addScaledVector(nrm, 0.046);
    const ph = u * 15;
    // Latido doble (lub-dub) para halo, luz y cuerpo
    const beat = Math.max(0, Math.sin(w * 4.2)) ** 3 + 0.55 * Math.max(0, Math.sin(w * 4.2 - 1.1)) ** 3;
    halo.scale.setScalar(0.15 + beat * 0.11);
    haloMat.opacity = 0.35 + Math.min(beat, 1) * 0.55;
    lamp.scale.setScalar(1 + beat * 1.1);
    g.scale.setScalar(1.5 * (1 + beat * 0.07));
    legs.forEach(l => {
      const s = Math.sin(ph + l.off);
      l.root.rotation.y = l.baseAng + s * 0.28;
      l.hip.rotation.z = -0.25 + Math.max(0, Math.cos(ph + l.off)) * 0.45;
    });
  };

  const syncLamp = () => {
    try {
      const c = getComputedStyle(document.body).getPropertyValue('--t1').trim();
      if (c) { lampMat.color.set(c); if (typeof haloMat !== 'undefined') haloMat.color.set(c); }
    } catch (e) {}
  };
  syncLamp();
  new MutationObserver(syncLamp).observe(document.body, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  // Halo que palpita para delatar su presencia
  const haloMat = new THREE.SpriteMaterial({
    map: makeRadialTex([[0, 'rgba(255,255,255,1)'], [0.30, 'rgba(255,255,255,.38)'], [1, 'rgba(255,255,255,0)']]),
    color: 0x7aa2ff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(0.15, 0.15, 1); g.add(halo);
  syncLamp();
  g.scale.setScalar(1.5);
  return { group: g, update, halo, haloMat, lamp, syncLamp };
})();
astro.add(rockBug.group);

// ---------- Inactividad: tras 10 s sin escribir, el astronauta se pega a la pantalla ----------
let lastActivity = performance.now(), stick = 0;
const stickVec = new THREE.Vector3(), stickQA = new THREE.Quaternion(), stickQB = new THREE.Quaternion();
const stickTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.22));
{
  const loginCardEl = document.getElementById('login-floating-card');
  const markActive = () => { lastActivity = performance.now(); };
  if (loginCardEl) ['input', 'keydown', 'focusin', 'pointerdown'].forEach(ev => loginCardEl.addEventListener(ev, markActive, { passive: true }));
}

const TETHER_SEG = 26;
const tetherGeo = new THREE.BufferGeometry();
tetherGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((TETHER_SEG + 1) * 3), 3));
const tether = new THREE.Line(tetherGeo, new THREE.LineBasicMaterial({ color: 0xd8b2aa, transparent: true, opacity: 0.42 }));
tether.frustumCulled = false;
scene.add(tether);

// ---------- Sincronización 1:1 del Tamaño del Login con el Planeta ----------
function syncLoginCardToPlanet() {
  if (!card || !document.body.classList.contains('hunter-preauth')) return;
  const dist = camera.position.length();
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const planetPx = innerHeight * (R / Math.sqrt(Math.max(dist * dist - R * R, 0.05))) / Math.tan(vFov * 0.5);
  const mfaOpen = forcedMfaEl && !forcedMfaEl.classList.contains('ui-hidden');
  const baseD = mfaOpen ? 620 : 486;
  const maxScale = (Math.min(innerWidth, innerHeight) * 0.88) / baseD;
  const scale = THREE.MathUtils.clamp((planetPx * 0.98) / baseD, 0.48, Math.max(0.55, maxScale));
  card.style.setProperty('--planet-scale', scale.toFixed(4));
}

// ---------- Interacción ----------
const mouse = { x: 0, y: 0 };
addEventListener('mousemove', e => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = (e.clientY / innerHeight) * 2 - 1;
  if (card && document.body.classList.contains('hunter-preauth')) {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%');
    card.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
    card.style.setProperty('--tilt-y', `${THREE.MathUtils.clamp(mouse.x * 7.5, -8, 8).toFixed(2)}deg`);
    card.style.setProperty('--tilt-x', `${THREE.MathUtils.clamp(-mouse.y * 6.5, -7, 7).toFixed(2)}deg`);
  }
}, { passive: true });

// La rueda del mouse controla el scroll normal de toda la página.
// El zoom orbital queda reservado a la animación ambiental para evitar que
// parezca que solo se desplaza la tarjeta de acceso.

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  targetCamZ = loginCamZ();
  camera.updateProjectionMatrix();
  const nextDpr = getRenderDpr();
  renderer.setPixelRatio(nextDpr);
  renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(nextDpr);
  composer.setSize(innerWidth, innerHeight);
  ctPlanet.setPixelRatio(nextDpr);
  syncLoginCardToPlanet();
}, { passive: true });

// ---------- Loop de Animación ----------
const clock = new THREE.Clock();
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), vMid = new THREE.Vector3(), zero = new THREE.Vector3();
const tetherCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());

function animate() {
  requestAnimationFrame(animate);
  const isPreauth = document.body.classList.contains('hunter-preauth');
  if (window.__mdzLite) { if (!isPreauth || document.hidden) { clock.getDelta(); return; } const __n = performance.now(); if (__n - (animate.__l || 0) < 33) return; animate.__l = __n; }
  const dt = Math.min(clock.getDelta(), 0.04), t = clock.elapsedTime, k = reduce ? 0.3 : 1;

  // Ondas LED + rotación del planeta
  globe.rotation.y += dt * 0.055 * k;
  ledPlanet.uni.uTime.value = t * k;
  ctPlanet.update(t * k, dt);
  motion.grp.visible = isPreauth;
  if (isPreauth) motion.update(t, dt, k);
  ledPlanet.ring.rotation.y -= dt * 0.12 * k;
  ledPlanet.core.material.opacity = 0.72 + Math.sin(t * 1.4) * 0.12;
  // Micro-rotación de las órbitas para dar sensación de energía y profundidad.
  globe.children.forEach(child => {
    if (child.userData && child.userData.orbitIndex !== undefined) {
      const direction = child.userData.orbitIndex === 1 ? -1 : 1;
      child.rotation.z += dt * 0.018 * direction * k;
    }
  });
  globe.updateMatrixWorld(true);

  const pulseCycle = (t * 0.78) % 1;
  hubRing.scale.setScalar(1 + pulseCycle * 2.4);
  hubRing.material.opacity = 0.92 * (1 - pulseCycle);
  pulses.forEach(p => { p.t = (p.t + dt * p.s * k) % 1; p.p.position.copy(p.c.getPoint(p.t)); });

  const sunPulse = 10.7 + Math.sin(t * 1.1) * 0.38;
  distantSunGroup.userData.corona.scale.set(sunPulse, sunPulse, 1);
  if (distantSunGroup.userData.solarHalo) distantSunGroup.userData.solarHalo.rotation.z += dt * 0.12 * k;
  if (distantSunGroup.userData.solarHalo2) distantSunGroup.userData.solarHalo2.rotation.x -= dt * 0.08 * k;
  ringedPlanet.userData.body.rotation.y += dt * 0.04 * k;
  crimsonMoon.rotation.y += dt * 0.06 * k;

  for (let i = 0; i < asteroidCount; i++) {
    const a = asteroidData[i], ang = a.angle + t * a.speed * k;
    dummyObj.position.set(Math.cos(ang) * a.dist, a.yOff + Math.sin(ang * 2) * 0.6, Math.sin(ang) * a.dist - 9.5);
    dummyObj.rotation.set(t * a.rot.x, t * a.rot.y, t * a.rot.z);
    dummyObj.scale.setScalar(a.sc);
    dummyObj.updateMatrix();
    asteroidMesh.setMatrixAt(i, dummyObj.matrix);
  }
  asteroidMesh.instanceMatrix.needsUpdate = true;

  meteors.forEach(m => {
    if (!m.active) {
      m.timer -= dt;
      if (m.timer <= 0) {
        m.active = true; m.life = 0; m.dur = 0.6 + Math.random() * 0.5;
        m.start.set((Math.random() - 0.5) * 44, 10 + Math.random() * 14, -28 - Math.random() * 30);
        m.dir.set((Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 12), -(12 + Math.random() * 10), (Math.random() - 0.5) * 6);
      }
    } else {
      m.life += dt;
      const u = m.life / m.dur;
      if (u >= 1) { m.active = false; m.line.material.opacity = 0; m.timer = 2.5 + Math.random() * 5.5; }
      else {
        const head = v1.copy(m.start).addScaledVector(m.dir, u);
        const tail = v2.copy(m.start).addScaledVector(m.dir, Math.max(0, u - 0.14));
        const pa = m.line.geometry.attributes.position;
        pa.setXYZ(0, head.x, head.y, head.z); pa.setXYZ(1, tail.x, tail.y, tail.z); pa.needsUpdate = true;
        m.line.material.opacity = Math.sin(u * Math.PI) * 0.85;
      }
    }
  });

  const limaW = globe.localToWorld(limaPos.clone()), nrm = limaW.clone().normalize();
  sats.forEach((s, i) => {
    const a = t * s.sp * k + s.ph;
    s.mesh.position.set(Math.cos(a) * s.r, 0, Math.sin(a) * s.r);
    s.mesh.lookAt(zero);
    s.mesh.userData.ledRed.visible = Math.sin(t * 5.5 + i * 2) > 0.1;
    s.mesh.userData.ledWhite.visible = Math.sin(t * 5.5 + i * 2 + Math.PI) > 0.45;
    s.mesh.getWorldPosition(v1);
    const vis = nrm.dot(v2.copy(v1).sub(limaW).normalize());
    const pa = s.beam.geometry.attributes.position;
    pa.setXYZ(0, v1.x, v1.y, v1.z); pa.setXYZ(1, limaW.x, limaW.y, limaW.z); pa.needsUpdate = true;
    s.beam.material.opacity = vis > 0.2 ? 0.30 + 0.36 * Math.sin(t * 6.5 + i) : 0;
  });

  rockets.forEach((rk, i) => {
    rk.t = (rk.t + dt * rk.speed * k) % 1;
    const pos = rk.curve.getPointAt(rk.t), next = rk.curve.getPointAt((rk.t + 0.008) % 1);
    rk.mesh.position.copy(pos); rk.mesh.lookAt(next);
    const flick = 0.85 + 0.32 * Math.sin(t * 36 + i * 7) + Math.random() * 0.15;
    rk.mesh.userData.flameOuter.scale.set(0.95 + Math.random() * 0.12, flick, 0.95 + Math.random() * 0.12);
    rk.mesh.userData.flameInner.scale.set(1, flick * 0.88, 1);
    const exhaustPos = v3.set(0, 0, -0.58).applyMatrix4(rk.mesh.matrixWorld);
    for (let j = rk.pCount - 1; j > 0; j--) rk.history[j].copy(rk.history[j - 1]);
    rk.history[0].copy(exhaustPos);
    const attr = rk.trail.geometry.attributes.position;
    for (let j = 0; j < rk.pCount; j++) attr.setXYZ(j, rk.history[j].x, rk.history[j].y, rk.history[j].z);
    attr.needsUpdate = true;
  });

  // Unidad EVA + núcleo sensorial
  const asp = innerWidth / innerHeight;
  astro.position.set((asp > 1 ? 4.25 : 2.45) + Math.sin(t * 0.36) * 0.22, 1.3 + Math.cos(t * 0.48) * 0.22, 1.55 + Math.sin(t * 0.25) * 0.16);
  astro.rotation.set(0.16 + Math.sin(t * 0.28) * 0.09, -0.52 + Math.sin(t * 0.22 * k) * 0.28, -0.12 + Math.cos(t * 0.24) * 0.10);
  const u = astro.userData, w = t * k;
  u.packLed.visible = Math.sin(w * 4.2) > 0.25;
  u.armL.hip.rotation.set(-0.55 + Math.sin(w * 0.7) * 0.12, 0.15, -0.62 + Math.sin(w * 0.8) * 0.14);
  u.armL.joint.rotation.set(-0.68 + Math.cos(w * 0.9) * 0.12, 0, -0.2);
  u.armR.hip.rotation.set(-0.35 + Math.cos(w * 0.65) * 0.14, -0.18, 0.45 + Math.sin(w * 0.75) * 0.1);
  u.armR.joint.rotation.set(-0.78 + Math.sin(w * 0.85) * 0.1, 0, 0.18);
  u.legL.hip.rotation.set(-0.28 + Math.sin(w * 0.55) * 0.14, 0, -0.06);
  u.legL.joint.rotation.set(0.55 + Math.cos(w * 0.55) * 0.12, 0, 0);
  u.legR.hip.rotation.set(-0.08 + Math.cos(w * 0.55) * 0.14, 0, 0.08);
  u.legR.joint.rotation.set(0.38 + Math.sin(w * 0.55) * 0.12, 0, 0);
  u.head.rotation.set(0.05 + Math.sin(w * 0.4) * 0.06, 0.18 + Math.sin(w * 0.3) * 0.20, 0);
  u.octo.position.y = Math.sin(w * 2.1) * 0.012;
  u.octo.rotation.y = Math.sin(w * 1.15) * 0.18;
  u.mantle.scale.set(0.96 + Math.sin(w * 2.4) * 0.04, 1.12 - Math.sin(w * 2.4) * 0.05, 1.0 + Math.sin(w * 2.4) * 0.04);
  rockBug.update(w);

  astro.localToWorld(v3.set(0, 0.24, -0.24));
  sats[0].mesh.getWorldPosition(v1);
  vMid.copy(v3).add(v1).multiplyScalar(0.5);
  vMid.y -= 0.5 + Math.sin(t * 0.9) * 0.14;
  vMid.z += Math.cos(t * 0.7) * 0.18;
  tetherCurve.v0.copy(v3); tetherCurve.v1.copy(vMid); tetherCurve.v2.copy(v1);
  const tPts = tetherCurve.getPoints(TETHER_SEG);
  const ta = tether.geometry.attributes.position;
  for (let i = 0; i <= TETHER_SEG; i++) ta.setXYZ(i, tPts[i].x, tPts[i].y, tPts[i].z);
  ta.needsUpdate = true;

  const desiredZ = isPreauth ? targetCamZ : Math.max(defaultCamZ() + 0.8, 12.0);
  const breatheZ = reduce ? 0 : Math.sin(t * 0.45) * 0.16;
  const parallaxX = isPreauth ? 0.72 : 0.35;
  const parallaxY = isPreauth ? 0.46 : 0.22;
  camera.position.x += (mouse.x * parallaxX - camera.position.x) * 0.035;
  camera.position.y += (0.35 - mouse.y * parallaxY - camera.position.y) * 0.035;
  camera.position.z += (desiredZ + breatheZ - camera.position.z) * 0.08;
  camera.lookAt(0, 0, 0);

  // ---- El astronauta se pega a la pantalla si nadie escribe en 10 s ----
  {
    const idle = false;
    stick += ((idle ? 1 : 0) - stick) * Math.min(1, dt * (idle ? 1.5 : 3));
    const e = stick * stick * (3 - 2 * stick);
    const base = 0.55;
    if (e > 0.001) {
      camera.updateMatrixWorld();
      const d = 1.9;
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * d;
      const halfW = halfH * camera.aspect;
      stickVec.set(0.56 * halfW, -0.04 * halfH + Math.sin(t * 1.3) * 0.012, -d);
      camera.localToWorld(stickVec);
      astro.position.lerp(stickVec, e);
      stickQA.copy(astro.quaternion);
      stickQB.copy(camera.quaternion).multiply(stickTilt);
      stickQA.slerp(stickQB, e);
      astro.quaternion.copy(stickQA);
      const sc = base * (1 + 0.30 * e);
      astro.scale.set(sc, sc, base * (1 - 0.45 * e));   // aplastado contra el cristal
    } else {
      astro.scale.setScalar(0.55);
    }
  }

  if (isPreauth) syncLoginCardToPlanet();
  composer.render();
}
// Efecto visual: al completar los seis dígitos aparece la llave ornamental.
const hunterTotpInput = document.getElementById('sb-totp-input');
if (hunterTotpInput) {
  const updateAccessKey = () => {
    const complete = /^\d{6}$/.test(hunterTotpInput.value.trim());
    hunterTotpInput.classList.toggle('has-access-key', complete);
    const reveal = document.getElementById('totp-key-reveal');
    if (reveal) reveal.setAttribute('aria-hidden', complete ? 'false' : 'true');
  };
  hunterTotpInput.addEventListener('input', updateAccessKey);
  updateAccessKey();
}

syncLoginCardToPlanet();
animate();
