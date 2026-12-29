const OrbitControls = THREE.OrbitControls;
// Build the scene after the document (and loader) has parsed
window.addEventListener('DOMContentLoaded', function () {

  // =========================================================================
  // 1. REAL SPI CAMPUS STOPS & INFRASTRUCTURE METADATA
  // =========================================================================
  const STOPS = window.SPI_STOPS;
  let currentLight = 'day'; // declared at top to avoid TDZ errors in early helpers

  // =========================================================================
  // 2. THREE.JS SCENE, RENDERER & CAMERA SETUP
  // =========================================================================
  const canvas = document.getElementById('scene');
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth <= 768;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile || window.devicePixelRatio < 2,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = isMobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcde2f2);
  scene.fog = new THREE.FogExp2(0xd4e5f0, 0.00285); // Seamless aerial horizon haze — hides ground edge completely!

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, isMobile ? 3.5 : 2.5, 2200);
  camera.position.set(...STOPS[0].pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...STOPS[0].target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.435; // keep camera comfortably above ground & roofs
  controls.minDistance = 24;               // prevent zooming inside trees or railway sleepers
  controls.maxDistance = 480;
  controls.update();

  // =========================================================================
  // 3. PROCEDURAL TEXTURES (Red Brick, Concrete, Grass, Asphalt, Signage)
  // =========================================================================
  function makeBrickTexture(base = '#9e4736', mortar = '#d2c2b2', repeatX = 4, repeatY = 2) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, c.width, c.height);
    const rows = 8, cols = 8;
    const bw = c.width / cols, bh = c.height / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw / 2);
      for (let col = -1; col <= cols; col++) {
        const shade = (Math.random() - 0.5) * 18;
        ctx.fillStyle = shadeColor(base, shade);
        ctx.fillRect(col * bw + offset + 1.5, r * bh + 1.5, bw - 3, bh - 3);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function shadeColor(hex, delta) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + delta));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + delta * 0.7));
    const b = Math.min(255, Math.max(0, (num & 255) + delta * 0.6));
    return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
  }

  function makeConcreteTexture(base = '#e6e0d6', grain = 10, repeatX = 2, repeatY = 2) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const d = (Math.random() - 0.5) * grain * 2;
      ctx.fillStyle = shadeColor(base, d);
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
    // Subtle weathered architectural vertical streak lines
    ctx.fillStyle = 'rgba(80,72,62,0.04)';
    for (let s = 0; s < 18; s++) {
      ctx.fillRect(Math.random() * 256, 0, 1 + Math.random() * 2.5, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeAsphaltTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#383d44';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4200; i++) {
      const v = 42 + Math.floor(Math.random() * 36);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.8, 1.8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGrassTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4c7c3e';
    ctx.fillRect(0, 0, 256, 256);
    // Soft organic colour variation patches
    for (let p = 0; p < 28; p++) {
      const px = Math.random() * 256, py = Math.random() * 256, r = 18 + Math.random() * 36;
      ctx.fillStyle = p % 2 === 0 ? 'rgba(62,108,48,0.18)' : 'rgba(98,142,68,0.16)';
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const g = 96 + Math.floor(Math.random() * 52);
      ctx.fillStyle = `rgb(${54 + Math.floor(Math.random() * 30)}, ${g}, ${40 + Math.floor(Math.random() * 22)})`;
      ctx.fillRect(x, y, 2, 2 + Math.random() * 2.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(20, 20);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSignTexture(title, sub = '', bg = '#7d281c', fg = '#fff7ed', w = 512, h = 96, subFg = '#fde68a') {
    const scale = 2; // 2x HiDPI crisp rendering for every campus nameplate!
    const c = document.createElement('canvas');
    c.width = w * scale; c.height = h * scale;
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);

    // Subtle premium glossy vertical gradient over the base color
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0.0, bg);
    bgGrad.addColorStop(1.0, bg);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
    const sheen = ctx.createLinearGradient(0, 0, 0, h);
    sheen.addColorStop(0.0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.48, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.52, 'rgba(0,0,0,0.05)');
    sheen.addColorStop(1.0, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Premium double architectural border
    ctx.strokeStyle = 'rgba(255,248,225,0.72)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = 'rgba(255,248,225,0.28)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(8.5, 8.5, w - 17, h - 17);

    // Auto-fit crisp text with subtle shadow (never clips or overflows!)
    const maxW = w - 34;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1.5;

    const fitFont = (text, startPx, minPx, weight, family) => {
      let sz = startPx;
      while (sz > minPx) {
        ctx.font = `${weight} ${sz}px ${family}`;
        if (ctx.measureText(text).width <= maxW) break;
        sz -= 2;
      }
      return sz;
    };

    const fontFam = '"Segoe UI", "Hind Siliguri", Arial, sans-serif';
    ctx.fillStyle = fg;
    if (sub) {
      fitFont(title, Math.round(h * 0.36), 14, '700', fontFam);
      ctx.fillText(title, w / 2, h * 0.37);
      fitFont(sub, Math.round(h * 0.21), 10, '600', fontFam);
      ctx.fillStyle = subFg;
      ctx.fillText(sub, w / 2, h * 0.72);
    } else {
      fitFont(title, Math.round(h * 0.44), 14, '700', fontFam);
      ctx.fillText(title, w / 2, h / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function makeWindowTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#4f7fa3');
    g.addColorStop(0.45, '#2b4d68');
    g.addColorStop(1, '#1a2d3d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    // Soft diagonal sky sheen reflection
    ctx.fillStyle = 'rgba(220,240,255,0.18)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(54, 0); ctx.lineTo(0, 74); ctx.closePath(); ctx.fill();
    // Thin dark architectural mullions (frame + crossbars)
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6; ctx.strokeRect(3, 3, 122, 122);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(128, 56); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePaverTexture(palette, cols, rows, grout = 'rgba(72,66,58,0.42)', repeatX = 12, repeatY = 2) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, 512, 512);
    const tw = 512 / cols, th = 512 / rows;
    const gap = Math.max(2, Math.floor(Math.min(tw, th) * 0.065));
    let seed = 137;
    const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let ry = 0; ry < rows; ry++) {
      const offset = (ry % 2) * (tw * 0.5);
      for (let cx = -1; cx <= cols; cx++) {
        const px = cx * tw + offset + gap * 0.5;
        const py = ry * th + gap * 0.5;
        const base = palette[Math.floor(r() * palette.length)];
        ctx.fillStyle = base;
        ctx.fillRect(px, py, tw - gap, th - gap);
        // Subtle bevel highlight & shadow for real 3D tile relief
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(px, py, tw - gap, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        ctx.fillRect(px, py + th - gap - 2, tw - gap, 2);
        // Fine natural stone/brick speckle grain
        for (let s = 0; s < 14; s++) {
          ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
          ctx.fillRect(px + r() * (tw - gap), py + r() * (th - gap), 2, 2);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeWaterRippleTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2f7f96';
    ctx.fillRect(0, 0, 512, 512);
    // Soft dappled light patches for natural water depth variation
    for (let i = 0; i < 65; i++) {
      const gx = Math.random() * 512, gy = Math.random() * 512, r = 24 + Math.random() * 64;
      const rg = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(130,210,226,0.16)' : 'rgba(14,58,76,0.18)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
    }
    // Crisp layered wind ripples & sunlit highlights
    for (let i = 0; i < 680; i++) {
      const y = Math.random() * 512;
      const x = Math.random() * 512;
      const w = 16 + Math.random() * 52;
      const h = 1.4 + Math.random() * 1.8;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(220,245,255,0.28)' : (i % 3 === 1 ? 'rgba(140,210,230,0.18)' : 'rgba(10,44,60,0.22)');
      ctx.fillRect(x, y, w, h);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePondDepthTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    // Deep center teal-blue transitioning to sunlit shallow green-aqua near all 4 banks
    const rg = ctx.createRadialGradient(256, 256, 40, 256, 256, 310);
    rg.addColorStop(0.0, '#0f506b');
    rg.addColorStop(0.55, '#196e88');
    rg.addColorStop(0.84, '#2a8f94');
    rg.addColorStop(1.0, '#499d8b');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 512, 512);
    // Darker ambient occlusion edge shadow right against the sunken concrete walls
    const edge = 28;
    const topG = ctx.createLinearGradient(0, 0, 0, edge);
    topG.addColorStop(0, 'rgba(5,22,30,0.62)'); topG.addColorStop(1, 'rgba(5,22,30,0)');
    ctx.fillStyle = topG; ctx.fillRect(0, 0, 512, edge);
    const botG = ctx.createLinearGradient(0, 512, 0, 512 - edge);
    botG.addColorStop(0, 'rgba(5,22,30,0.62)'); botG.addColorStop(1, 'rgba(5,22,30,0)');
    ctx.fillStyle = botG; ctx.fillRect(0, 512 - edge, 512, edge);
    const leftG = ctx.createLinearGradient(0, 0, edge, 0);
    leftG.addColorStop(0, 'rgba(5,22,30,0.58)'); leftG.addColorStop(1, 'rgba(5,22,30,0)');
    ctx.fillStyle = leftG; ctx.fillRect(0, 0, edge, 512);
    const rightG = ctx.createLinearGradient(512, 0, 512 - edge, 0);
    rightG.addColorStop(0, 'rgba(5,22,30,0.58)'); rightG.addColorStop(1, 'rgba(5,22,30,0)');
    ctx.fillStyle = rightG; ctx.fillRect(512 - edge, 0, edge, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSkyDomeTexture(mode = 'day') {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    if (mode === 'evening') {
      g.addColorStop(0.0, '#1f2d56');
      g.addColorStop(0.28, '#66527f');
      g.addColorStop(0.45, '#d98a6c');
      g.addColorStop(0.53, '#f0b688');
      g.addColorStop(1.0, '#d99b7a');
    } else if (mode === 'night') {
      g.addColorStop(0.0, '#040914');
      g.addColorStop(0.35, '#0b1629');
      g.addColorStop(0.52, '#172740');
      g.addColorStop(1.0, '#0a121f');
    } else if (mode === 'cloudy') {
      g.addColorStop(0.0, '#5a6e7e');
      g.addColorStop(0.32, '#8699a8');
      g.addColorStop(0.50, '#b5c3cd');
      g.addColorStop(1.0, '#96a5b0');
    } else {
      g.addColorStop(0.0, '#1e6cc4');
      g.addColorStop(0.24, '#4e9be0');
      g.addColorStop(0.43, '#97c9f0');
      g.addColorStop(0.53, '#e2f0fa');
      g.addColorStop(1.0, '#cfe0eb');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);

    // Soft painted wispy clouds (natural aerial depth — zero chunky 3D blobs!)
    if (mode !== 'night') {
      const cloudCol = mode === 'evening' ? '255,205,165' : mode === 'cloudy' ? '228,235,240' : '255,255,255';
      const alphaBase = mode === 'cloudy' ? 0.42 : mode === 'evening' ? 0.28 : 0.34;
      for (let i = 0; i < 65; i++) {
        const cx = Math.random() * 1024;
        const cy = 70 + Math.random() * 185;
        const rw = 48 + Math.random() * 120;
        const rh = 6 + Math.random() * 18;
        const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw);
        cg.addColorStop(0, `rgba(${cloudCol},${alphaBase})`);
        cg.addColorStop(0.55, `rgba(${cloudCol},${alphaBase * 0.45})`);
        cg.addColorStop(1, `rgba(${cloudCol},0)`);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, rh / rw);
        ctx.beginPath(); ctx.arc(0, 0, rw, 0, Math.PI * 2);
        ctx.fillStyle = cg; ctx.fill();
        ctx.restore();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGlowTexture(inner = '#fffde7', mid = 'rgba(255,235,160,0.45)') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0.0, inner);
    g.addColorStop(0.18, inner);
    g.addColorStop(0.42, mid);
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeMoonTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fillStyle = '#f3f1e6'; ctx.fill();
    // Subtle lunar craters
    [[92, 98, 22], [156, 118, 28], [116, 168, 16], [164, 78, 14], [84, 152, 12]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(175,172,162,0.35)'; ctx.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const brickMat = new THREE.MeshStandardMaterial({ map: makeBrickTexture('#9d4434', '#cdbdac', 4, 2), roughness: 0.86 });
  const brickDarkMat = new THREE.MeshStandardMaterial({ map: makeBrickTexture('#7b3428', '#b8a898', 3, 2), roughness: 0.88 });
  const brickSoftMat = new THREE.MeshStandardMaterial({ map: makeBrickTexture('#b86852', '#dcd0c2', 3, 2), roughness: 0.84 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: makeConcreteTexture('#e8e2d8', 9, 2, 2), roughness: 0.8 });
  const concreteGreyMat = new THREE.MeshStandardMaterial({ map: makeConcreteTexture('#c4beb4', 11, 2, 2), roughness: 0.84 });
  const roofSlabMat = new THREE.MeshStandardMaterial({ map: makeConcreteTexture('#938f88', 13, 3, 3), roughness: 0.9 });
  const whiteMat = new THREE.MeshStandardMaterial({ map: makeConcreteTexture('#f5f4f0', 5, 2, 2), roughness: 0.68 });
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: makeAsphaltTexture(), roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
  const walkwayMat = new THREE.MeshStandardMaterial({
    map: makePaverTexture(['#b66850', '#ab5e48', '#c0735b', '#a45742'], 6, 12, 'rgba(65,48,38,0.52)', 10, 1.5),
    roughness: 0.84, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.72 });
  const windowMat = new THREE.MeshStandardMaterial({
    map: makeWindowTexture(),
    emissive: 0xffb35c,
    emissiveIntensity: 0.0,
    roughness: 0.14,
    metalness: 0.62
  });
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffcc66,
    emissiveIntensity: 0.0,
    roughness: 0.2
  });
  const redAccentMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.65 });

  // =========================================================================
  // 4. LIGHTING & SKY SYSTEM
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xd8ecff, 0x566844, 1.12);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.72);
  sunLight.position.set(-78, 108, -62);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 420;
  sunLight.shadow.camera.left = -210;
  sunLight.shadow.camera.right = 210;
  sunLight.shadow.camera.top = 220;
  sunLight.shadow.camera.bottom = -180;
  sunLight.shadow.bias = -0.0003;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xa3cbe8, 0.45);
  rimLight.position.set(95, 48, 95);
  scene.add(rimLight);

  // Real Sky Dome textures for Day / Evening / Night / Cloudy
  const skyTexDay = makeSkyDomeTexture('day');
  const skyTexEvening = makeSkyDomeTexture('evening');
  const skyTexNight = makeSkyDomeTexture('night');
  const skyTexCloudy = makeSkyDomeTexture('cloudy');
  const skyDomeMat = new THREE.MeshBasicMaterial({ map: skyTexDay, side: THREE.BackSide, fog: false, depthWrite: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1550, 48, 24), skyDomeMat);
  scene.add(skyDome);

  // Real Glowing Sun (visible in Day & golden-low in Evening)
  const sunGroup = new THREE.Group();
  const sunDiscMesh = new THREE.Mesh(
    new THREE.SphereGeometry(28, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfffde6, fog: false })
  );
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeGlowTexture('#fffce0', 'rgba(255,220,130,0.45)'), transparent: true, fog: false, depthWrite: false })
  );
  sunHalo.scale.set(220, 220, 1);
  sunGroup.add(sunDiscMesh, sunHalo);
  sunGroup.position.set(-480, 440, -760);
  scene.add(sunGroup);

  // Real Glowing Moon (visible in Night sky alongside stars!)
  const moonGroup = new THREE.Group();
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(26, 24, 24),
    new THREE.MeshBasicMaterial({ map: makeMoonTexture(), fog: false })
  );
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeGlowTexture('#f2f6ff', 'rgba(170,205,255,0.32)'), transparent: true, fog: false, depthWrite: false })
  );
  moonHalo.scale.set(170, 170, 1);
  moonGroup.add(moonDisc, moonHalo);
  moonGroup.position.set(420, 390, -720);
  moonGroup.visible = false;
  scene.add(moonGroup);

  // Subtle stars for night mode
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    const r = 260 + Math.random() * 140;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 20;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, transparent: true, opacity: 0.0 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  const lampLights = [];

  // =========================================================================
  // 5. GROUND, ROADS, WALKWAYS & BOUNDARY WALL
  // =========================================================================
  // Vast CIRCULAR ground plane (no square corners ever!) with polygonOffset to prevent Z-fighting
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(1500, 64),
    new THREE.MeshStandardMaterial({
      map: makeGrassTexture(),
      roughness: 0.96,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  function addRoad(x, z, w, d, mat = asphaltMat, y = 0.08) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, y, d), mat);
    m.position.set(x, y / 2, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  function addRoadRot(x, z, w, d, angle, mat = asphaltMat, y = 0.12) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, y, d), mat);
    m.position.set(x, y / 2, z);
    m.rotation.y = angle;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  // Surma River — in FRONT of the main gate: gate -> Technical Road ->
  // shops & trees -> river (user's numbered map, screen-north up)
  // Surma River — REAL sunken flowing river with animated ripples, stone embankment walls casting shadows,
  // wet darker shoreline margin, and drifting Bangladeshi wooden boats (নৌকা)!
  const riverRippleTex = makeWaterRippleTexture();
  riverRippleTex.repeat.set(36, 3);
  const riverMat = new THREE.MeshStandardMaterial({
    map: riverRippleTex,
    color: 0x76bdd1,
    emissive: 0x0b3a4a,
    emissiveIntensity: 0.24,
    roughness: 0.16,
    metalness: 0.1
  });
  const river = new THREE.Mesh(new THREE.BoxGeometry(2800, 0.22, 62), riverMat);
  river.position.set(0, -0.02, 158);
  river.receiveShadow = true;
  scene.add(river);
  // Raised sloped concrete/brick retaining embankment walls on BOTH banks (gives immediate sunken river depth!)
  const embDarkMat = new THREE.MeshStandardMaterial({ color: 0x7a6e5d, roughness: 0.94 });
  const embTopMat = new THREE.MeshStandardMaterial({ color: 0xb5aa96, roughness: 0.88 });
  const wetSandMat = new THREE.MeshStandardMaterial({ color: 0x7d7158, roughness: 0.72 });
  const riverBank = new THREE.Mesh(new THREE.BoxGeometry(2800, 1.5, 4.4), embDarkMat);
  riverBank.position.set(0, 0.65, 126.5); riverBank.castShadow = true; riverBank.receiveShadow = true;
  const riverBankCap = new THREE.Mesh(new THREE.BoxGeometry(2800, 0.25, 4.8), embTopMat);
  riverBankCap.position.set(0, 1.48, 126.5); riverBankCap.receiveShadow = true;
  scene.add(riverBank, riverBankCap);
  // Subtle dark wet waterline margin along both river shores
  [129.0, 187.5].forEach(sz => {
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(2800, 2.8), wetSandMat);
    wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.10, sz); wet.receiveShadow = true;
    scene.add(wet);
  });
  // Sloped sandy riverbank char on the south (Sheikhghat) side + raised concrete bank edge along Sheikhghat Rd
  const sandBank = new THREE.Mesh(new THREE.PlaneGeometry(2800, 24),
    new THREE.MeshStandardMaterial({ color: 0xc2b290, roughness: 0.96 }));
  sandBank.rotation.x = -Math.PI / 2;
  sandBank.position.set(0, 0.07, 199.5); sandBank.receiveShadow = true;
  const southEmb = new THREE.Mesh(new THREE.BoxGeometry(2800, 1.35, 3.0), embDarkMat);
  southEmb.position.set(0, 0.58, 211.5); southEmb.castShadow = true; southEmb.receiveShadow = true;
  scene.add(sandBank, southEmb);

  // Subtle white shore-foam shimmer strips along north & south river banks
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xdff2f8, transparent: true, opacity: 0.35 });
  [128.4, 188.2].forEach(fz => {
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(2800, 0.75), foamMat);
    foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.115, fz);
    scene.add(foam);
  });

  // Live drifting Bangladeshi wooden boats (নৌকা) gliding gently along the Surma River!
  const riverBoats = [];
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x4a3121, roughness: 0.85 });
  const canopyCols = [0x15803d, 0x1d4ed8, 0xb45309, 0x991b1b, 0x0f766e];
  for (let bi = 0; bi < 8; bi++) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.95, 2.8), hullMat);
    hull.position.y = 0.48; hull.castShadow = true;
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.4, 4), hullMat);
    bow.rotation.z = -Math.PI / 2; bow.position.set(7.3, 0.62, 0);
    const stern = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 4), hullMat);
    stern.rotation.z = Math.PI / 2; stern.position.set(-7.2, 0.62, 0);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 4.8, 10, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: canopyCols[bi % canopyCols.length], roughness: 0.85 }));
    canopy.rotation.z = Math.PI / 2; canopy.position.set(0, 1.0, 0); canopy.castShadow = true;
    boat.add(hull, bow, stern, canopy);
    const laneZ = bi % 2 === 0 ? 144 + (bi % 3) * 3 : 168 + (bi % 3) * 3;
    const dir = bi % 2 === 0 ? 1 : -1;
    boat.rotation.y = dir === 1 ? 0 : Math.PI;
    const startX = -460 + bi * 130;
    boat.position.set(startX, 0.08, laneZ);
    scene.add(boat);
    riverBoats.push({ g: boat, dir, speed: 3.4 + (bi % 3) * 0.9, laneZ, phase: bi * 1.6 });
  }

  // 1–2 km Surrounding Sylhet Map Context (BARAIKANDI, KHOJARKHALA, BOROIKANDI, SHEIKHGHAT & KAZIR BAZAR)
  // Built with fast InstancedMesh so 550+ houses & 450+ distant trees render at silky 60fps!
  (function buildSurroundingSylhet() {
    addRoad(0, 108, 1800, 13, asphaltMat, 0.09);     // Technical Road extended east-west
    addRoad(0, 224, 1800, 12, asphaltMat, 0.09);     // Sheikhghat–Kazirbazar Rd across the river
    addRoad(240, 390, 10, 340, asphaltMat, 0.09);    // Nobab Rd branching south-east
    addRoad(-128, 360, 12, 340, asphaltMat, 0.09);   // Kazir Bazar Bridge road continuing south

    let seed = 4072;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    function makeCityFacadeTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f2f0ec';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle floor slab lines + realistic window rows
      for (let r = 0; r < 5; r++) {
        const y = 10 + r * 50;
        // Horizontal cornice/slab shadow line
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(0, y + 38, 256, 4);
        // 4 windows per floor
        for (let col = 0; col < 4; col++) {
          const x = 14 + col * 60;
          // Subtle window recess + sky-tinted glass
          ctx.fillStyle = '#243a4d';
          ctx.fillRect(x, y + 6, 36, 26);
          ctx.fillStyle = 'rgba(180,220,245,0.22)';
          ctx.fillRect(x + 2, y + 8, 16, 10);
          // Thin sill/lintel
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.fillRect(x - 2, y + 32, 40, 3);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    }

    const citySideMat = new THREE.MeshStandardMaterial({ map: makeCityFacadeTexture(), roughness: 0.85 });
    const cityRoofMat = new THREE.MeshStandardMaterial({ color: 0xbcb6ac, roughness: 0.92 });
    const bGeo = new THREE.BoxGeometry(1, 1, 1);
    // 6-face material array: real windowed facades on all 4 sides, matte concrete roof on top!
    const bMats = [citySideMat, citySideMat, cityRoofMat, cityRoofMat, citySideMat, citySideMat];
    const bColors = [0xe8e2d8, 0xd8d0c2, 0xc97b63, 0xdccbb8, 0xb8cad8, 0xf0ede6, 0xba7a68, 0xc2d1dc];
    const maxB = 1600;
    const bMesh = new THREE.InstancedMesh(bGeo, bMats, maxB);
    bMesh.receiveShadow = true;

    // Contrasting rooftop parapet/cap + tiny stairwell box via InstancedMesh (zero FPS cost!)
    const capGeo = new THREE.BoxGeometry(1.06, 0.08, 1.06);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    const capCols = [0x8c877f, 0x8f4d3c, 0x5c7080, 0xa89f92, 0x6b655e];
    const capMesh = new THREE.InstancedMesh(capGeo, capMat, maxB);

    const stairGeo = new THREE.BoxGeometry(0.32, 0.16, 0.32);
    const stairMesh = new THREE.InstancedMesh(stairGeo, capMat, maxB);

    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    let bIdx = 0;

    function tryHouse(x, z, minH, maxH, minW, maxW) {
      if (bIdx >= maxB) return;
      if (x > -148 && x < 142 && z > -216 && z < 118) return;
      if (z > 118 && z < 214) return;
      if (Math.abs(x + 128) < 16) return;
      if (Math.abs(z + 3) < 12) return; // keep infinite railway corridor clear!
      if (Math.abs(z - 224) < 14 || Math.abs(z - 108) < 14) return;
      if (x > 226 && x < 254 && z > 220) return;
      if (x < -120 && x > -480 && z > -2 && z < 32) return; // keep west parallel Khojarkhola road clear!
      if (Math.abs(x + 470) < 18) return; // keep far-west north-south junction road clear!
      const w = minW + rnd() * (maxW - minW);
      const d = minW + rnd() * (maxW - minW);
      const h = minH + rnd() * (maxH - minH);
      const rotY = Math.floor(rnd() * 4) * (Math.PI / 2) + (rnd() - 0.5) * 0.08;
      dummy.position.set(x, h / 2, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      bMesh.setMatrixAt(bIdx, dummy.matrix);
      tmpCol.setHex(bColors[Math.floor(rnd() * bColors.length)]);
      bMesh.setColorAt(bIdx, tmpCol);

      // Roof overhang / parapet cap
      dummy.position.set(x, h + 0.35, z);
      dummy.scale.set(w, 9, d);
      dummy.updateMatrix();
      capMesh.setMatrixAt(bIdx, dummy.matrix);
      tmpCol.setHex(capCols[Math.floor(rnd() * capCols.length)]);
      capMesh.setColorAt(bIdx, tmpCol);

      // Rooftop stairwell / overhead tank penthouse
      dummy.position.set(x + (rnd() - 0.5) * w * 0.32, h + 1.4, z + (rnd() - 0.5) * d * 0.32);
      dummy.scale.set(w, 12, d);
      dummy.updateMatrix();
      stairMesh.setMatrixAt(bIdx, dummy.matrix);
      tmpCol.setHex(bColors[Math.floor(rnd() * bColors.length)]);
      stairMesh.setColorAt(bIdx, tmpCol);
      bIdx++;
    }

    // Inner neighborhoods (detailed density matching Google Maps)
    for (let i = 0; i < 320; i++) tryHouse(-620 + rnd() * 1240, 236 + rnd() * 420, 5, 20, 11, 24);
    for (let i = 0; i < 240; i++) tryHouse(-680 + rnd() * 520, -480 + rnd() * 570, 4.5, 17, 10, 22);
    for (let i = 0; i < 220; i++) tryHouse(152 + rnd() * 560, -480 + rnd() * 570, 4, 15, 10, 21);
    for (let i = 0; i < 220; i++) tryHouse(-520 + rnd() * 1040, -680 + rnd() * 460, 4, 14, 10, 20);
    // Outer distant Sylhet city ring fading naturally into horizon haze!
    for (let i = 0; i < 650; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = 540 + rnd() * 440;
      tryHouse(Math.cos(ang) * rad, Math.sin(ang) * rad, 4, 16, 12, 26);
    }
    bMesh.count = bIdx; capMesh.count = bIdx; stairMesh.count = bIdx;
    bMesh.instanceMatrix.needsUpdate = true;
    capMesh.instanceMatrix.needsUpdate = true;
    stairMesh.instanceMatrix.needsUpdate = true;
    if (bMesh.instanceColor) bMesh.instanceColor.needsUpdate = true;
    if (capMesh.instanceColor) capMesh.instanceColor.needsUpdate = true;
    if (stairMesh.instanceColor) stairMesh.instanceColor.needsUpdate = true;
    scene.add(bMesh, capMesh, stairMesh);

    const tGeo = new THREE.IcosahedronGeometry(1, 0);
    const tMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, flatShading: true });
    const tCols = [0x2d5e31, 0x356c36, 0x26522b, 0x3e753b, 0x457d40];
    const maxT = 1400;
    const tMesh = new THREE.InstancedMesh(tGeo, tMat, maxT);
    let tIdx = 0;
    for (let i = 0; i < 2000 && tIdx < maxT; i++) {
      const tx = -980 + rnd() * 1960;
      const tz = -960 + rnd() * 1920;
      if (tx > -148 && tx < 142 && tz > -216 && tz < 118) continue;
      if (tz > 112 && tz < 216) continue;
      if (Math.abs(tx + 128) < 16 || Math.abs(tz + 3) < 11 || Math.abs(tz - 224) < 14 || Math.abs(tz - 108) < 14) continue;
      if (tx < -120 && tx > -480 && tz > -2 && tz < 32) continue;
      if (Math.abs(tx + 470) < 18) continue;
      const sc = 4.8 + rnd() * 6.5;
      dummy.position.set(tx, sc * 0.72, tz);
      dummy.rotation.set(0, rnd() * Math.PI, 0);
      dummy.scale.set(sc * 1.15, sc * 0.85, sc * 1.15);
      dummy.updateMatrix();
      tMesh.setMatrixAt(tIdx, dummy.matrix);
      tmpCol.setHex(tCols[Math.floor(rnd() * tCols.length)]);
      tMesh.setColorAt(tIdx, tmpCol);
      tIdx++;
    }
    tMesh.count = tIdx;
    tMesh.instanceMatrix.needsUpdate = true;
    if (tMesh.instanceColor) tMesh.instanceColor.needsUpdate = true;
    scene.add(tMesh);
  })();
  const riverSign = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.4),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('সুরমা নদী', 'মেইন গেটের সামনে', '#0c4a63', '#e0f2fe', 560, 96) }));
  riverSign.position.set(-34, 2.6, 127); riverSign.rotation.y = Math.PI;
  scene.add(riverSign);

  // Kazir Bazar Bridge road — curves along the WEST side, over the river
  // Kazir Bazar Bridge road matching the user's exact red-line Google Maps drawing:
  // North from bridge -> bends WEST running PARALLEL right beside/south of the yellow railway
  // past Khojarkhola Square -> splits into the far-west north-south road crossing the railway!
  // Remove old sharp 90° turning pad — replaced by a SILKY CURVED flyover ramp straight into Khojarkhola road!
  const bridgePts = [
    [-214, 14], [-230, 14], [-310, 14], [-390, 14], [-468, 14],
    [-470, -120], [-470, -340], [-470, -650], [-470, -1050], [-470, -1420]
  ];
  // South road continues cleanly south from where the gentle 124m south flyover ramp lands (z=362)
  addRoad(-128, 466, 14, 208, asphaltMat, 0.09);
  // (Extra road crossing the Surma River at x=-470 removed per user request!)
  for (let i = 0; i < bridgePts.length - 1; i++) {
    const [x1, z1] = bridgePts[i], [x2, z2] = bridgePts[i + 1];
    const len = Math.hypot(x2 - x1, z2 - z1) + 2;
    addRoadRot((x1 + x2) / 2, (z1 + z2) / 2, 14, len, Math.atan2(x2 - x1, z2 - z1));
  }

  // Iconic Real Sylhet Kazir Bazar FLYOVER Arch Bridge (কাজীরবাজার ব্রিজ)
  // Stays HIGH cleanly over BOTH Technical Road (z=108) and Sheikhghat–Kazirbazar Rd (z=224)
  // with full underpass clearance (~5.8m) before sloping gently down to ground level!
  (function buildKazirBazarBridge() {
    const bg = new THREE.Group();
    bg.position.set(-128, 0, 158); // world z: Technical Rd (SPI front road) = local -50, Sheikhghat Rd = local +66
    const deckY = 11.8; // Tall dramatic flyover bridge — ~11m clear height over SPI front road!
    const bSpan = 160;  // local z = -80 (well north of Technical Rd) .. +80 (well south of Sheikhghat Rd)
    const archSpan = 74; // iconic arch centered over Surma River
    const bWidth = 17.5;
    const archWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.55 });
    const bAsphMat = new THREE.MeshStandardMaterial({ color: 0x363b42, roughness: 0.88 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.3, metalness: 0.8 });
    const yellowLine = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });

    // Full-length tall elevated flyover deck (passes high over BOTH underpass roads!)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(bWidth, 1.25, bSpan), concreteMat);
    deck.position.y = deckY; deck.castShadow = true; deck.receiveShadow = true;
    const deckRoad = new THREE.Mesh(new THREE.BoxGeometry(bWidth - 3.6, 0.14, bSpan), bAsphMat);
    deckRoad.position.y = deckY + 0.65; deckRoad.receiveShadow = true;
    bg.add(deck, deckRoad);

    // NORTH RAMP: Silky-smooth sweeping CURVED flyover ramp (real highway geometry!)
    // Curves gracefully WEST from the bridge deck (-128, 11.8, 78) straight into Khojarkhola road (-216, 0.09, 14)!
    const northCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, deckY, -bSpan / 2),       // world (-128, 11.8, 78)
      new THREE.Vector3(-3, deckY * 0.80, -104),     // world (-131, 9.4, 54)
      new THREE.Vector3(-14, deckY * 0.52, -126),    // world (-142, 6.1, 32)
      new THREE.Vector3(-36, deckY * 0.25, -139),    // world (-164, 2.9, 19)
      new THREE.Vector3(-64, deckY * 0.06, -144),    // world (-192, 0.7, 14)
      new THREE.Vector3(-90, 0.09, -144)             // world (-218, 0.09, 14) flush into west road!
    ]);
    const segs = 22;
    for (let i = 0; i < segs; i++) {
      const p0 = northCurve.getPoint(i / segs);
      const p1 = northCurve.getPoint((i + 1) / segs);
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      const segVec = p1.clone().sub(p0);
      const segLen = segVec.length() + 0.55; // tiny overlap hides seams cleanly
      const yaw = Math.atan2(segVec.x, segVec.z);
      const horiz = Math.hypot(segVec.x, segVec.z);
      const pitch = -Math.atan2(segVec.y, horiz);

      const sg = new THREE.Group();
      sg.position.copy(mid);
      sg.rotation.order = 'YXZ';
      sg.rotation.y = yaw;
      sg.rotation.x = pitch;

      const rSlab = new THREE.Mesh(new THREE.BoxGeometry(bWidth - 0.6, 1.15, segLen), concreteMat);
      rSlab.castShadow = true; rSlab.receiveShadow = true;
      const rAsph = new THREE.Mesh(new THREE.BoxGeometry(bWidth - 3.6, 0.14, segLen + 0.2), bAsphMat);
      rAsph.position.y = 0.6;
      const rMed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, segLen), concreteGreyMat);
      rMed.position.y = 0.92;
      sg.add(rSlab, rAsph, rMed);
      [-bWidth / 2 + 0.9, bWidth / 2 - 0.9].forEach(sx => {
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, segLen), archWhiteMat);
        rRail.position.set(sx, 1.0, 0);
        sg.add(rRail);
      });
      bg.add(sg);

      // Support piers underneath the elevated curved ramp section
      if (i === 5 || i === 11) {
        const pH = mid.y - 0.4;
        if (pH > 1.8) {
          const pCol = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, pH, 12), concreteMat);
          pCol.position.set(mid.x, pH / 2, mid.z); pCol.castShadow = true;
          bg.add(pCol);
        }
      }
    }

    // SOUTH RAMP: Long gentle highway-grade descent (124m, ~5.4° slope — super realistic!)
    const rampLen = 124;
    const pTopS = new THREE.Vector3(0, deckY, bSpan / 2);
    const pBotS = new THREE.Vector3(0, 0.08, bSpan / 2 + rampLen);
    const midS = pTopS.clone().add(pBotS).multiplyScalar(0.5);
    const lenS = pBotS.clone().sub(pTopS).length();
    const rgS = new THREE.Group();
    rgS.position.copy(midS);
    rgS.rotation.x = Math.atan2(deckY - 0.08, rampLen);
    const rampS = new THREE.Mesh(new THREE.BoxGeometry(bWidth - 0.4, 1.25, lenS), concreteMat);
    rampS.castShadow = true; rampS.receiveShadow = true;
    const rRoadS = new THREE.Mesh(new THREE.BoxGeometry(bWidth - 3.6, 0.14, lenS + 0.4), bAsphMat);
    rRoadS.position.y = 0.62;
    const rMedS = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, lenS), concreteGreyMat);
    rMedS.position.y = 0.98;
    rgS.add(rampS, rRoadS, rMedS);
    [-bWidth / 2 + 0.9, bWidth / 2 - 0.9].forEach(sx => {
      const rRailS = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.95, lenS), archWhiteMat);
      rRailS.position.set(sx, 1.05, 0);
      rgS.add(rRailS);
    });
    bg.add(rgS);
    // Support piers underneath the long gentle south ramp
    [0.28, 0.56].forEach(f => {
      const pz = bSpan / 2 + rampLen * f;
      const pH = deckY * (1 - f) - 0.3;
      if (pH > 1.5) {
        [-5.2, 5.2].forEach(px => {
          const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, pH, 12), concreteMat);
          pCol.position.set(px, pH / 2, pz); pCol.castShadow = true;
          bg.add(pCol);
        });
      }
    });

    // Central concrete divider median + yellow dashed lane lines
    const median = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, bSpan), concreteGreyMat);
    median.position.y = deckY + 0.98; bg.add(median);
    [-3.5, 3.5].forEach(lx => {
      for (let lz = -bSpan / 2 + 4; lz <= bSpan / 2 - 4; lz += 10) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 4.2), yellowLine);
        dash.position.set(lx, deckY + 0.69, lz); bg.add(dash);
      }
    });

    // Side pedestrian sidewalks + crisp white safety railings along full flyover deck
    [-bWidth / 2 + 0.9, bWidth / 2 - 0.9].forEach(sx => {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, bSpan), concreteGreyMat);
      walk.position.set(sx, deckY + 0.68, 0);
      const railX = sx > 0 ? bWidth / 2 - 0.18 : -bWidth / 2 + 0.18;
      const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, bSpan), archWhiteMat);
      rTop.position.set(railX, deckY + 1.88, 0);
      const rMid = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, bSpan), archWhiteMat);
      rMid.position.set(railX, deckY + 1.35, 0);
      bg.add(walk, rTop, rMid);
      for (let pz = -bSpan / 2; pz <= bSpan / 2; pz += 6.2) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.24), archWhiteMat);
        post.position.set(railX, deckY + 1.28, pz); bg.add(post);
      }
    });

    // Twin tall flyover concrete piers (positioned cleanly CLEAR of both underpass roads: -50 & +66!)
    [-72, -36, 0, 36, 52, 74].forEach(pz => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(bWidth + 0.4, 0.9, 3.6), concreteGreyMat);
      cap.position.set(0, 0.55, pz); bg.add(cap);
      [-5.4, 5.4].forEach(px => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, deckY - 0.2, 14), concreteMat);
        col.position.set(px, (deckY - 0.2) / 2, pz); col.castShadow = true;
        bg.add(col);
      });
    });

    // (Overhead arch ribs & vertical cables removed per user request for a clean modern concrete flyover!)

    // Sleek flyover streetlamps along both sides
    [-bWidth / 2 + 0.25, bWidth / 2 - 0.25].forEach(lx => {
      [-58, -36, -14, 14, 36, 58].forEach(lz => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.4, 8), metalMat);
        pole.position.set(lx, deckY + 3.3, lz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), lampBulbMat);
        bulb.position.set(lx, deckY + 6.05, lz);
        bg.add(pole, bulb);
      });
    });
    scene.add(bg);
  })();

  // Technical Road — runs EAST-WEST right beside/in front of the main gate
  // (Duplicate tilted Technical Road removed — using the single crisp straight 1800m Technical Road at z=108!)
  const techSign = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.8),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('টেকনিক্যাল রোড', 'মেইন গেটের পাশ দিয়ে', '#1f2937', '#fef3c7', 560, 96) }));
  techSign.position.set(-52, 2.4, 100); techSign.rotation.y = Math.PI;
  scene.add(techSign);

  // Shops in front of the gate, across Technical Road (library/pharmacy/
  // stationery/tea stall as labelled on the user's map), trees, then river
  const shopDefs = [
    [-62, 'আনিকা লাইব্রেরি', '#7d281c'], [-34, 'মুক্তি ফার্মেসি', '#0f766e'],
    [-6, 'স্টেশনারি দোকান', '#1e3a5f'], [24, 'বইয়ের দোকান', '#7c4a12'],
    [52, 'চায়ের দোকান', '#5b2a6e'], [80, 'SPI টি স্টল', '#14532d']
  ];
  shopDefs.forEach(([sx, sname, scol], i) => {
    const shop = new THREE.Group();
    shop.position.set(sx, 0, 120);
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 11),
      [concreteMat, brickSoftMat, whiteMat][i % 3]);
    sBody.position.y = 2.6; sBody.castShadow = true; sBody.receiveShadow = true;
    shop.add(sBody);
    const sRoof = new THREE.Mesh(new THREE.BoxGeometry(25.4, 0.45, 12.4), roofSlabMat);
    sRoof.position.y = 5.45;
    shop.add(sRoof);
    const sSign = new THREE.Mesh(new THREE.PlaneGeometry(15, 1.9),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(sname, '', scol, '#fff7ed', 560, 84) }));
    sSign.position.set(0, 4.3, -5.58); sSign.rotation.y = Math.PI;
    shop.add(sSign);
    for (let wx = -8; wx <= 8; wx += 5.3) {
      const sWin = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), windowMat);
      sWin.position.set(wx, 1.7, -5.58); sWin.rotation.y = Math.PI;
      shop.add(sWin);
    }
    const sAwning = new THREE.Mesh(new THREE.BoxGeometry(22, 0.16, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x2e7d3c, roughness: 0.8 }));
    sAwning.position.set(0, 3.15, -6.8); sAwning.rotation.x = -0.3;
    shop.add(sAwning);
    scene.add(shop);
  });

  // Campus internal roads — drive NORTH from main gate (1) between old
  // hall/pana (west) and playground (east), over the railway (5) to Gate-2 (6)
  addRoad(10, 48.25, 9, 95.5, asphaltMat, 0.11);    // Main drive: gate z=96 -> stops cleanly at railway line south edge (z=0.5)
  // STRAIGHT road from Gate-2 (6) all the way north to the Computer
  // Building (10) — one unbroken line at x=10, passing west of the
  // academic building (moved right/east + straight, so there is
  // much more space on its right/west side) and west of the pond.
  // Academic-front & ALL internal campus roads north of the railway line —
  // rich terracotta red-brick pavers matching the canteen walkway (user preferred color!)
  const acadRoadMat = new THREE.MeshStandardMaterial({
    map: makePaverTexture(['#b66850', '#ab5e48', '#c0735b', '#a45742'], 8, 4, 'rgba(65,48,38,0.52)', 16, 1.2),
    roughness: 0.84, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
  const acadRoadMatV = new THREE.MeshStandardMaterial({
    map: makePaverTexture(['#b66850', '#ab5e48', '#c0735b', '#a45742'], 4, 8, 'rgba(65,48,38,0.52)', 1.2, 18),
    roughness: 0.84, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
  addRoad(10, -67.0, 6.8, 121.0, acadRoadMatV, 0.13); // Starts flush at railway north edge (z=-6.5) -> CST avenue (z=-127.5), zero gap!
  addRoad(30, -32, 86, 5.5, acadRoadMat, 0.12);       // Gate-2 / academic front road
  addRoad(-11.5, -67.8, 41, 5.5, acadRoadMat, 0.12);  // west segment, ends at straight road (x=9)
  addRoad(58.5, -67.8, 91.0, 5.8, acadRoadMat, 0.145); // lifted cleanly to match CST avenue (zero corner flicker!)
  addRoad(-38, -70, 5.5, 66, acadRoadMatV, 0.12);     // West road: teachers' quarters side
  addRoad(2, 2.8, 44, 3.6, walkwayMat, 0.14);      // Continuous brick crosswalk lifted cleanly above asphalt (zero flicker!)
  addRoad(-76, -108, 84, 4.2, walkwayMat, 0.08);  // North walkway (hostels/quarters)
  // Road around the pond (8): north segment (south above; the straight
  // Gate-2 -> Computer Building road forms the west side)
  // (CST east connector merged into the single unified CST avenue below to eliminate Z-fighting!)
  addRoad(-52, -70, 5.5, 86, acadRoadMatV, 0.12);     // Road beside water tank -> teachers' quarters
  addRoad(18, -147.0, 110, 5, walkwayMat, 0.09);  // Path to big playground (9)

  // Campus Perimeter Boundary Wall (brick pillars + iron grill)
  function addWallSegment(x1, z1, x2, z2) {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const group = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.5, len), concreteMat);
    base.position.set(0, 0.75, 0);
    base.castShadow = true; base.receiveShadow = true;
    group.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, len), brickDarkMat);
    top.position.set(0, 1.64, 0);
    group.add(top);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, len), metalMat);
    rail.position.set(0, 2.25, 0);
    group.add(rail);
    const pillars = Math.max(2, Math.floor(len / 12));
    for (let i = 0; i <= pillars; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.0, 1.1), brickMat);
      p.position.set(0, 1.5, -len / 2 + (i / pillars) * len);
      p.castShadow = true;
      group.add(p);
    }
    group.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    group.rotation.y = angle;
    scene.add(group);
  }
  // Boundary follows the ACTUAL AREA SHAPE from the map — NOT square/
  // rectangular (user): the west side curves with the bridge road, the
  // south-west and south-east corners are cut diagonally, the north-west
  // and north-east corners slope in, and the east side steps in and out
  // around the hostel/mosque/playground. Gaps at the main gate (south,
  // between the first and last points) and where the railway (5) crosses
  // the west and east boundary.
  const BOUNDARY_PTS = [
    [3.8, 95], [-86, 95], [-104, 84], [-112, 58], [-115, 22], [-116, 4],
    [-117, -10], [-122, -46], [-130, -80], [-118, -114], [-96, -136],
    [-44, -196], [40, -202], [92, -190], [134, -152], [146, -108],
    [146, -70], [134, -12], [116, 4], [108, 50], [104, 82], [96, 95], [17.2, 95]
  ];
  // Flat ground polygon in an arbitrary (non-rectangular) outline
  function addGroundPolygon(pts, y, mat) {
    const shape = new THREE.Shape();
    pts.forEach(([px, pz], i) => {
      if (i === 0) shape.moveTo(px, -pz); else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  function pointInBoundary(x, z) {
    let inside = false;
    for (let i = 0, j = BOUNDARY_PTS.length - 1; i < BOUNDARY_PTS.length; j = i++) {
      const [xi, zi] = BOUNDARY_PTS[i], [xj, zj] = BOUNDARY_PTS[j];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }
  // Campus ground inside the boundary outline (slightly lighter grass,
  // so the real area shape reads against the outside ground)
  const campusGrassTex = makeGrassTexture();
  campusGrassTex.repeat.set(0.055, 0.055);
  addGroundPolygon(BOUNDARY_PTS, 0.03,
    new THREE.MeshStandardMaterial({ map: campusGrassTex, color: 0xe2eecb, roughness: 0.96 }));
  for (let i = 0; i < BOUNDARY_PTS.length - 1; i++) {
    const [x1, z1] = BOUNDARY_PTS[i], [x2, z2] = BOUNDARY_PTS[i + 1];
    if (z1 === 4 && z2 === -10) continue;   // railway crossing, west side
    if (z1 === -12 && z2 === 4) continue;   // railway crossing, east side
    addWallSegment(x1, z1, x2, z2);
  }

  // =========================================================================
  // 6. MAIN GATE (গেট-১) & GATE-2 (গেট-২) — 100% Unified Real SPI Design!
  // Left crest: Official BD Govt Seal (bd-govt-logo.png)
  // Right crest: Sylhet Polytechnic Institute Seal (logo-gate2.png)
  // =========================================================================
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xc7ccd4, roughness: 0.35, metalness: 0.7 });
  const g2WhiteMat = new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.78 });
  const g2CreamMat = new THREE.MeshStandardMaterial({ color: 0xe3dfd6, roughness: 0.84 });
  const g2CurbMat = new THREE.MeshStandardMaterial({ color: 0xd9b84c, roughness: 0.86 });

  function loadSquareLogoMat(src) {
    const lc = document.createElement('canvas');
    lc.width = 512; lc.height = 512;
    const lctx = lc.getContext('2d');
    lctx.fillStyle = '#ffffff'; lctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(lc);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
    const img = new Image();
    img.onload = function () {
      const sc = Math.min(480 / img.width, 480 / img.height);
      const dw = img.width * sc, dh = img.height * sc;
      lctx.fillStyle = '#ffffff'; lctx.fillRect(0, 0, 512, 512);
      lctx.drawImage(img, (512 - dw) / 2, (512 - dh) / 2, dw, dh);
      tex.needsUpdate = true;
    };
    img.src = src;
    return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  }

  const bdEmbMat = loadSquareLogoMat('bd-govt-logo.png');  // LEFT logo (real Govt of BD seal!)
  const g2LogoMat = loadSquareLogoMat('logo-gate2.png');   // RIGHT logo (real SPI crest!)

  // Shared crisp white lintel signboard texture with bold BLACK Bengali lettering
  const sharedGateCanvas = document.createElement('canvas');
  sharedGateCanvas.width = 1536; sharedGateCanvas.height = 200;
  const sgCtx = sharedGateCanvas.getContext('2d');
  sgCtx.fillStyle = '#f0eee8'; sgCtx.fillRect(0, 0, 1536, 200);
  sgCtx.fillStyle = '#111827';
  sgCtx.textAlign = 'center'; sgCtx.textBaseline = 'middle';
  let sgFont = 94;
  sgCtx.font = 'bold ' + sgFont + 'px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  while (sgCtx.measureText('সিলেট সরকারি পলিটেকনিক ইনস্টিটিউট').width > 1100 && sgFont > 42) {
    sgFont -= 4;
    sgCtx.font = 'bold ' + sgFont + 'px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  }
  sgCtx.fillText('সিলেট সরকারি পলিটেকনিক ইনস্টিটিউট', 768, 102);
  const sharedGateSignTex = new THREE.CanvasTexture(sharedGateCanvas);
  sharedGateSignTex.colorSpace = THREE.SRGBColorSpace;

  // English signboard texture for the inside/back view of Gate-2
  const engGateCanvas = document.createElement('canvas');
  engGateCanvas.width = 1536; engGateCanvas.height = 200;
  const egCtx = engGateCanvas.getContext('2d');
  egCtx.fillStyle = '#f0eee8'; egCtx.fillRect(0, 0, 1536, 200);
  egCtx.fillStyle = '#111827';
  egCtx.textAlign = 'center'; egCtx.textBaseline = 'middle';
  let egFont = 56;
  egCtx.font = 'bold ' + egFont + 'px "Segoe UI", Arial, sans-serif';
  while (egCtx.measureText('SYLHET GOVT. POLYTECHNIC INSTITUTE').width > 1100 && egFont > 30) {
    egFont -= 2;
    egCtx.font = 'bold ' + egFont + 'px "Segoe UI", Arial, sans-serif';
  }
  egCtx.fillText('SYLHET GOVT. POLYTECHNIC INSTITUTE', 768, 102);
  const engGateSignTex = new THREE.CanvasTexture(engGateCanvas);
  engGateSignTex.colorSpace = THREE.SRGBColorSpace;

  function buildGateLeaf(w) {
    const leaf = new THREE.Group();
    const frameT = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 0.12), silverMat);
    frameT.position.y = 3.1; leaf.add(frameT);
    const frameB = frameT.clone(); frameB.position.y = 0.25; leaf.add(frameB);
    for (let by = 0.55; by <= 2.9; by += 0.38) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.08), silverMat);
      bar.position.y = by; leaf.add(bar);
    }
    [-w / 2 + 0.1, 0, w / 2 - 0.1].forEach(vx => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 0.1), silverMat);
      vBar.position.set(vx, 1.68, 0); leaf.add(vBar);
    });
    return leaf;
  }

  function buildUnifiedCampusGate(x, z, options = {}) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    // Thick clean white rectangular concrete pillars with subtle mid-seam
    [-5.85, 5.85].forEach(px => {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.35, 5.2, 2.75), g2WhiteMat);
      lower.position.set(px, 2.6, 0); lower.castShadow = true; lower.receiveShadow = true;
      const seam = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.12, 2.82), g2CreamMat);
      seam.position.set(px, 5.22, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.9, 2.75), g2WhiteMat);
      upper.position.set(px, 6.2, 0); upper.castShadow = true;
      g.add(lower, seam, upper);
    });
    // Clean flat white lintel beam spanning both pillars
    const beam = new THREE.Mesh(new THREE.BoxGeometry(14.1, 2.1, 2.75), g2WhiteMat);
    beam.position.y = 8.18; beam.castShadow = true;
    const topLip = new THREE.Mesh(new THREE.BoxGeometry(14.3, 0.18, 2.9), g2CreamMat);
    topLip.position.y = 9.28;
    g.add(beam, topLip);
    // Signboards: front (+z) always Bengali; back (-z) English on Gate-2 (inside view)
    const signF = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 1.92), new THREE.MeshBasicMaterial({ map: sharedGateSignTex }));
    signF.position.set(0, 8.18, 1.4);
    const signB = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 1.92),
      new THREE.MeshBasicMaterial({ map: options.englishBack ? engGateSignTex : sharedGateSignTex }));
    signB.position.set(0, 8.18, -1.4); signB.rotation.y = Math.PI;
    g.add(signF, signB);
    // Circular emblems: LEFT = BD Govt Seal, RIGHT = SPI Crest (front + back!)
    [-5.85, 5.85].forEach((lx, idx) => {
      [1, -1].forEach(side => {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 28), whiteMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(lx, 8.18, side * 1.43);
        g.add(ring);
        const embMat = side === 1 ? (idx === 0 ? bdEmbMat : g2LogoMat) : (idx === 0 ? g2LogoMat : bdEmbMat);
        const emb = new THREE.Mesh(new THREE.CircleGeometry(0.72, 28), embMat);
        emb.position.set(lx, 8.18, side * 1.48);
        if (side < 0) emb.rotation.y = Math.PI;
        g.add(emb);
      });
    });
    // Paved threshold + yellow-cream curbs sized cleanly to options.threshLen (never spills onto Technical Rd!)
    const tLen = options.threshLen || 12.0;
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.14, tLen), concreteGreyMat);
    threshold.position.set(0, 0.07, tLen / 2 + 0.4); threshold.receiveShadow = true;
    g.add(threshold);
    [-4.85, 4.85].forEach(cx => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, tLen), g2CurbMat);
      curb.position.set(cx, 0.12, tLen / 2 + 0.4); curb.receiveShadow = true;
      g.add(curb);
    });
    // Open slatted white pergola rafters under the lintel
    for (let sx = -4.2; sx <= 4.2; sx += 1.4) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, 2.7), g2WhiteMat);
      slat.position.set(sx, 6.98, 0); slat.castShadow = true;
      g.add(slat);
    }
    // Silver slatted metal gate leaves — BOTH swung open symmetrically so entrance is never half-blocked!
    const leafR = buildGateLeaf(4.5); leafR.position.set(4.6, 0, 0.2); leafR.rotation.y = 1.25;
    leafR.children.forEach(ch => { ch.position.x -= 2.25; }); g.add(leafR);
    const leafL = buildGateLeaf(4.5); leafL.position.set(-4.6, 0, 0.2); leafL.rotation.y = -1.25;
    leafL.children.forEach(ch => { ch.position.x += 2.25; }); g.add(leafL);
    // Colourful triangular flags & low green bushes lining approach
    const flagCols = [0xdc2626, 0x2563eb, 0xfacc15, 0x16a34a];
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x3b8c2a, roughness: 0.9 });
    [-6.2, 6.2].forEach((fx, side) => {
      if (!options.noFrontBushes) {
        for (let fi = 0; fi < 4; fi++) {
          const fz = 3.2 + fi * 2.2;
          const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 6), metalMat);
          fPole.position.set(fx, 1.1, fz); g.add(fPole);
          const flag = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.25, 3),
            new THREE.MeshStandardMaterial({ color: flagCols[(fi + side) % 4], roughness: 0.85 }));
          flag.position.set(fx + (side === 0 ? -0.35 : 0.35), 1.65, fz);
          flag.rotation.z = side === 0 ? 0.5 : -0.5; g.add(flag);
          const bush = new THREE.Mesh(new THREE.SphereGeometry(0.85 + (fi % 2) * 0.25, 9, 7), bushMat);
          bush.position.set(fx + (side === 0 ? -1.4 : 1.4), 0.72, fz); bush.castShadow = true; g.add(bush);
        }
      }
    });
    if (options.guardRoom) {
      const guard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 4.0), concreteMat);
      guard.position.set(8.6, 1.6, -1.6); guard.castShadow = true;
      const guardRoof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.38, 4.8), brickDarkMat);
      guardRoof.position.set(8.6, 3.35, -1.6);
      g.add(guard, guardRoof);
    }
    if (options.sideWall) {
      const g2SideWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.2, 0.45), g2WhiteMat);
      g2SideWall.position.set(-12.2, 1.1, 0); g2SideWall.castShadow = true;
      g.add(g2SideWall);
    }
    if (options.posters) {
      const noticeWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, 7.5), concreteMat);
      noticeWall.position.set(9.6, 1.7, -2.5); noticeWall.castShadow = true;
      g.add(noticeWall);
      ['#ffffff', '#dbeafe', '#fef3c7', '#dcfce7', '#ffffff', '#fee2e2'].forEach((pc, pi) => {
        const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(pc), roughness: 0.9 }));
        poster.position.set(9.38, 1.9, -5.4 + pi * 1.18); poster.rotation.y = -Math.PI / 2;
        g.add(poster);
        const pHead = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.4), redAccentMat);
        pHead.position.set(9.37, 2.68, -5.4 + pi * 1.18); pHead.rotation.y = -Math.PI / 2;
        g.add(pHead);
      });
    }
    scene.add(g);
    return g;
  }

  // Build BOTH Gate-1 and Gate-2 identically!
  const gateGroup = buildUnifiedCampusGate(10, 95, { guardRoom: true, threshLen: 5.5, noFrontBushes: true });
  const gate2 = buildUnifiedCampusGate(10, -28.0, { sideWall: true, posters: true, threshLen: 14.0, englishBack: true });

  // Extensive shallow waterlogging / wetland strips flanking the railway line before Gate-2 & academic area
  (function buildRailwayWetland() {
    const mudMat = new THREE.MeshStandardMaterial({ color: 0x5c5340, roughness: 0.96 });
    const wetWaterMat = new THREE.MeshStandardMaterial({
      color: 0x326962, roughness: 0.22, metalness: 0.26, transparent: true, opacity: 0.9
    });
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x3b6e2e, roughness: 0.92 });
    const padMatW = new THREE.MeshStandardMaterial({ color: 0x4b8a42, roughness: 0.78 });
    // Waterlogging strips ONLY on the north side of the railway (before Gate-2 & academic area — none on the south/right side!)
    [
      [-52, -10.8, 102, 8.2],   // West strip (north of railway, cleanly before Gate-2)
      [48, -10.8, 60, 8.2]      // East strip (north of railway, cleanly before power station & academic)
    ].forEach(([wx, wz, ww, wd]) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(ww + 1.8, 0.08, wd + 1.6), mudMat);
      bank.position.set(wx, 0.02, wz); bank.receiveShadow = true;
      const water = new THREE.Mesh(new THREE.PlaneGeometry(ww, wd), wetWaterMat);
      water.rotation.x = -Math.PI / 2; water.position.set(wx, 0.095, wz);
      scene.add(bank, water);
      // Scattered reed tufts & dense water-hyacinth/lily patches
      const count = Math.floor(ww / 4.2);
      for (let i = 0; i < count; i++) {
        const rx = wx - ww / 2 + 2.2 + i * 4.0;
        const rz = wz + ((i % 3) - 1) * (wd * 0.32);
        const reed = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.05 + (i % 3) * 0.25, 5), reedMat);
        reed.position.set(rx, 0.5, rz);
        scene.add(reed);
        const patch = new THREE.Mesh(new THREE.CircleGeometry(0.9 + (i % 3) * 0.32, 8), padMatW);
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(rx + 1.1, 0.115, rz + ((i % 2) ? 0.8 : -0.8));
        scene.add(patch);
      }
    });
  })();
  // Green hedges lining the tree-lined drive inside the gate
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2e7d3c, roughness: 0.9 });
  [4.5, 15.5].forEach(hx => {
    for (let hz = 88; hz >= 10; hz -= 8) {
      if (hx > 10 && hz >= 14 && hz <= 42) continue; // building 4 frontage: small gate flush with the road, no hedge/gap
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 6.5), hedgeMat);
      hedge.position.set(hx, 0.55, hz);
      hedge.castShadow = true;
      scene.add(hedge);
    }
  });

  // =========================================================================
  // 7. SHAHEED MINAR (সিলেট পলিটেকনিক ইনস্টিটিউট শহিদ মিনার — রিয়েল ছবির মতো)
  // =========================================================================
  const smGroup = new THREE.Group();
  smGroup.position.set(18.4, 0.42, -74.5); // raised onto the enlarged pond's SW embankment corner
  smGroup.rotation.y = -0.82; // angled cleanly along the pond's SW corner diagonal
  smGroup.scale.setScalar(0.62); // slightly larger presence
  const smConcreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.88 });
  const smConcreteTop = new THREE.MeshStandardMaterial({ color: 0xd4d8dc, roughness: 0.84 });
  const smBlueTrim = new THREE.MeshStandardMaterial({ color: 0x6b92b8, roughness: 0.72 });
  const smPoleRedMat = new THREE.MeshStandardMaterial({ color: 0x9e231b, roughness: 0.5, metalness: 0.35 });
  // Wide pale-concrete plaza with crisp white stone curb ring
  const smPlaza = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.5, 0.24, 36), smConcreteTop);
  smPlaza.position.y = 0.12; smPlaza.receiveShadow = true;
  smGroup.add(smPlaza);
  const smCurb = new THREE.Mesh(new THREE.TorusGeometry(7.35, 0.2, 8, 36), whiteMat);
  smCurb.rotation.x = Math.PI / 2; smCurb.position.y = 0.22;
  smGroup.add(smCurb);
  // Main concrete altar platform (বেদি)
  const smBase = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.35, 5.2), smConcreteMat);
  smBase.position.set(0, 0.8, -0.8); smBase.castShadow = true; smBase.receiveShadow = true;
  smGroup.add(smBase);
  const smDeck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.16, 5.3), smConcreteTop);
  smDeck.position.set(0, 1.52, -0.8); smDeck.receiveShadow = true;
  smGroup.add(smDeck);
  // 4 wide front concrete stairs (center) + sloped wing flanks on left & right (real photo)
  for (let si = 0; si < 4; si++) {
    const stH = 0.34, stY = 0.24 + si * stH + stH / 2, stZ = 2.65 - si * 0.42;
    const step = new THREE.Mesh(new THREE.BoxGeometry(7.6, stH, 0.46), (si % 2 === 0) ? smConcreteTop : smConcreteMat);
    step.position.set(0, stY, stZ); step.receiveShadow = true;
    smGroup.add(step);
  }
  [-4.75, 4.75].forEach(wx => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.25, 1.9), smConcreteMat);
    wing.position.set(wx, 0.72, 1.9); wing.castShadow = true; wing.receiveShadow = true;
    smGroup.add(wing);
  });
  // Helper: crisp white modernist rectangular portal frame with blue inner recess & vertical grille bars
  function buildMinarPortal(px, pz, pw, ph, rotY, hasRedSun) {
    const pg = new THREE.Group();
    pg.position.set(px, 1.6, pz);
    pg.rotation.y = rotY;
    // Left & right thick white pillars
    [-pw / 2 + 0.32, pw / 2 - 0.32].forEach(lx => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.64, ph, 0.68), whiteMat);
      pil.position.set(lx, ph / 2, 0); pil.castShadow = true;
      pg.add(pil);
    });
    // Top crown beam
    const topB = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.18, 0.65, 0.76), whiteMat);
    topB.position.set(0, ph + 0.28, 0); topB.castShadow = true;
    pg.add(topB);
    // Light-blue inner recess frame strips
    const blueTop = new THREE.Mesh(new THREE.BoxGeometry(pw - 1.1, 0.24, 0.56), smBlueTrim);
    blueTop.position.set(0, ph - 0.1, 0);
    pg.add(blueTop);
    [-pw / 2 + 0.68, pw / 2 - 0.68].forEach(bx => {
      const bSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, ph, 0.56), smBlueTrim);
      bSide.position.set(bx, ph / 2, 0);
      pg.add(bSide);
    });
    // Vertical inner grille bars
    const innerW = pw - 1.5;
    const barCount = Math.max(4, Math.round(innerW / 0.36));
    for (let bi = 0; bi < barCount; bi++) {
      const bx = -innerW / 2 + (bi + 0.5) * (innerW / barCount);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, ph - 0.3, 0.08), metalMat);
      bar.position.set(bx, ph / 2, 0);
      pg.add(bar);
    }
    // Center cross-beam + iconic red circular Sun emblem on the main portal (real photo)
    if (hasRedSun) {
      const midBeam = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.6, 0.95, 0.58), whiteMat);
      midBeam.position.set(0, ph * 0.58, 0); midBeam.castShadow = true;
      pg.add(midBeam);
      const sun = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 24), redAccentMat);
      sun.rotation.x = Math.PI / 2;
      sun.position.set(0, ph * 0.58, 0.32);
      pg.add(sun);
    }
    smGroup.add(pg);
  }
  // Tall center portal + two shorter flanking portals (exact SPI Shahid Minar silhouette)
  buildMinarPortal(0, -1.6, 3.6, 7.6, 0, true);
  buildMinarPortal(-3.4, -0.7, 2.75, 5.2, 0.28, false);
  buildMinarPortal(3.4, -0.7, 2.75, 5.2, -0.28, false);
  // Iconic round grey concrete flagpole pedestal RIGHT IN FRONT CENTER (real photo!)
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 1.55, 28), smConcreteMat);
  drum.position.set(0, 0.88, 4.65); drum.castShadow = true; drum.receiveShadow = true;
  const drumTop = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, 0.12, 28), smConcreteTop);
  drumTop.position.set(0, 1.68, 4.65);
  smGroup.add(drum, drumTop);
  // Tall red-painted metal flagpole rising straight from the center of the round drum
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 11.8, 10), smPoleRedMat);
  flagPole.position.set(0, 7.5, 4.65); flagPole.castShadow = true;
  const flagMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 0.06), new THREE.MeshStandardMaterial({ color: 0x006a4e, roughness: 0.8 }));
  flagMesh.position.set(1.65, 12.1, 4.65);
  const flagDot = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.09, 20), new THREE.MeshStandardMaterial({ color: 0xf42a41, roughness: 0.7 }));
  flagDot.rotation.x = Math.PI / 2;
  flagDot.position.set(1.5, 12.1, 4.65);
  smGroup.add(flagPole, flagMesh, flagDot);
  const smSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.9),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('শহিদ মিনার', '', '#7d281c', '#fff7ed', 420, 70) }));
  smSign.position.set(0, 0.95, 6.6);
  smGroup.add(smSign);
  scene.add(smGroup);

  // =========================================================================
  // 8. LARGE CAMPUS POND (বিশাল পুকুর — দক্ষিণ-পশ্চিম কোণে শহিদ মিনার)
  // =========================================================================
  const pondGroup = new THREE.Group();
  // Pond made a bit BIGGER and a bit LONGER (user): scale up, length
  // stretched north-south, centre shifted east/north so the west bank
  // stays clear of the straight road and the south bank clear of the
  // academic-front road and Shahid Minar plaza.
  pondGroup.position.set(56.5, 0, -96.2); // MASSIVE enlarged pond (77m x 50m embankment, 69.4m x 44m water)
  pondGroup.scale.set(1.24, 1.25, 1.00);
  // Sunken retaining embankment walls + raised coping rim around the pond (gives REAL 3D depth!)
  const pondBankMat = new THREE.MeshStandardMaterial({ color: 0xd9d1bf, roughness: 0.92 });
  const pondInnerWallMat = new THREE.MeshStandardMaterial({ color: 0x5c5b53, roughness: 0.96 });
  const pondCopingMat = new THREE.MeshStandardMaterial({ color: 0xeae3d3, roughness: 0.85 });
  const pondBank = new THREE.Mesh(new THREE.BoxGeometry(62, 0.34, 50), pondBankMat);
  pondBank.position.y = 0.17; pondBank.receiveShadow = true;
  pondGroup.add(pondBank);
  // 4-sided raised stone curb & sunken dark inner wall framing the 56x44 water basin
  [
    [0, -22.8, 59.2, 1.6], [0, 22.8, 59.2, 1.6],
    [-28.8, 0, 1.6, 44.0], [28.8, 0, 1.6, 44.0]
  ].forEach(([wx, wz, ww, wd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.92, wd), pondInnerWallMat);
    wall.position.set(wx, 0.46, wz); wall.castShadow = true; wall.receiveShadow = true;
    const coping = new THREE.Mesh(new THREE.BoxGeometry(ww + (ww > wd ? 0.25 : 0.3), 0.16, wd + (wd > ww ? 0.25 : 0.3)), pondCopingMat);
    coping.position.set(wx, 0.94, wz); coping.castShadow = true; coping.receiveShadow = true;
    pondGroup.add(wall, coping);
  });
  // Layer 1: Static shallow-to-deep radial gradient water bed (turquoise edges -> deep teal center + wall AO shadow)
  const pondDepthTex = makePondDepthTexture();
  const pondDepthMat = new THREE.MeshStandardMaterial({
    map: pondDepthTex,
    color: 0xffffff,
    emissive: 0x0b3a4a,
    emissiveIntensity: 0.26,
    roughness: 0.18,
    metalness: 0.08
  });
  const pondDepthPlane = new THREE.Mesh(new THREE.PlaneGeometry(56.2, 44.2), pondDepthMat);
  pondDepthPlane.rotation.x = -Math.PI / 2;
  pondDepthPlane.position.y = 0.42;
  pondDepthPlane.receiveShadow = true;
  pondGroup.add(pondDepthPlane);
  // Layer 2: Animated shimmering ripple overlay with low metalness so it NEVER turns flat black!
  const pondGeo = new THREE.PlaneGeometry(56, 44, 14, 14);
  const pondRippleTex = makeWaterRippleTexture();
  const pondMat = new THREE.MeshStandardMaterial({
    map: pondRippleTex,
    color: 0x9fd8e8,
    emissive: 0x0e4658,
    emissiveIntensity: 0.2,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.48
  });
  const pondWater = new THREE.Mesh(pondGeo, pondMat);
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.48;
  pondWater.receiveShadow = true;
  pondGroup.add(pondWater);
  // Stepped ghat (south bank, facing the main academic building)
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(14, 0.25, 2.2), concreteMat);
    step.position.set(0, 0.88 - i * 0.14, 22.5 - i * 1.1);
    step.receiveShadow = true;
    pondGroup.add(step);
  }
  // Lotus pads
  const padGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.05, 14, 1, false, 0.2, Math.PI * 1.85);
  const padMat = new THREE.MeshStandardMaterial({ color: 0x2f8c49, roughness: 0.65 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 });
  [[-18, -12], [-14, -8], [-20, 10], [16, -14], [20, 12], [-4, 15], [8, -16], [22, -2]].forEach(([lx, lz], i) => {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(lx, 0.53, lz);
    pad.rotation.y = i * 1.2;
    pad.scale.setScalar(0.8 + (i % 3) * 0.22);
    pondGroup.add(pad);
    if (i % 2 === 0) {
      const flower = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.35, 7), lotusMat);
      flower.rotation.x = Math.PI;
      flower.position.set(lx, 0.68, lz);
      pondGroup.add(flower);
    }
  });
  // (Two brick blocks removed from inside the pond per user request)
  // Brick ghat on the north-east bank: platform + low brick benches (photo)
  const ghatPlat = new THREE.Mesh(new THREE.BoxGeometry(11, 0.55, 5.5), concreteMat);
  ghatPlat.position.set(23, 0.55, -20.5); ghatPlat.receiveShadow = true;
  pondGroup.add(ghatPlat);
  [[19.2, -22.6], [26.8, -22.6]].forEach(([bx, bz]) => {
    const gBench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 1.15), brickDarkMat);
    gBench.position.set(bx, 1.35, bz); gBench.castShadow = true;
    const gBenchTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 1.35), concreteMat);
    gBenchTop.position.set(bx, 2.05, bz);
    pondGroup.add(gBench, gBenchTop);
  });
  for (let i = 0; i < 3; i++) {
    const gStep = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.28, 1.5), brickMat);
    gStep.position.set(23, 0.62 - i * 0.2, -17.6 + i * 0.9);
    pondGroup.add(gStep);
  }
  // NO flower beds on the pond banks (user): the flower lines run
  // along the BUILDINGS instead — academic building on the south,
  // computer building on the north (built with those buildings below).
  // The pond side is road/path only, flush with the water (below).
  // Helper: neat small stepped ghat with low brick side walls & white coping caps
  function addPondGhat(x, z, rotY, width = 9.0) {
    const gg = new THREE.Group();
    gg.position.set(x, 0, z);
    gg.rotation.y = rotY;
    for (let i = 0; i < 4; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(width, 0.24, 1.8), concreteMat);
      step.position.set(0, 0.86 - i * 0.14, 0.8 - i * 1.0);
      step.receiveShadow = true;
      gg.add(step);
    }
    [-width / 2 - 0.52, width / 2 + 0.52].forEach(wx => {
      const gWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 3.4), brickMat);
      gWall.position.set(wx, 0.78, 0.4); gWall.castShadow = true;
      const gCap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 3.65), whiteMat);
      gCap.position.set(wx, 1.46, 0.4);
      gg.add(gWall, gCap);
    });
    pondGroup.add(gg);
  }
  // Centered small ghats/steps on ALL 4 sides of the pond!
  addPondGhat(0, 22.0, 0, 12.0);                 // South center (Academic Building side)
  addPondGhat(0, -22.0, Math.PI, 9.0);           // North center (Computer Building side)
  addPondGhat(-28.0, 0, -Math.PI / 2, 8.5);      // West center (straight road / Girls' Hostel side)
  addPondGhat(28.0, 0, Math.PI / 2, 8.5);        // East center (Jame Mosque side)

  // Sleek double-bar railing at the water edge (split cleanly around both south & north ghats)
  const railMat2 = metalMat;
  [
    [-17.8, -23.2, 21.5, 0.16], [17.8, -23.2, 21.5, 0.16],
    [-18.8, 24.2, 19.4, 0.16], [18.8, 24.2, 19.4, 0.16]
  ].forEach(([rx, rz, rw, rd]) => {
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.1, rd), railMat2);
    railTop.position.set(rx, 1.05, rz);
    const railMid = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.07, rd * 0.8), railMat2);
    railMid.position.set(rx, 0.62, rz);
    pondGroup.add(railTop, railMid);
    let postIdx = 0;
    const xStart = rx - rw / 2 + 0.4, xEnd = rx + rw / 2 - 0.4;
    for (let bx = xStart; bx <= xEnd + 0.1; bx += 4.8) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.08, 0.16),
        (postIdx++ % 2 === 0) ? redAccentMat : whiteMat);
      post.position.set(Math.min(bx, xEnd), 0.54, rz);
      pondGroup.add(post);
    }
  });
  scene.add(pondGroup);

  // Pond perimeter paths + warm sandy-terracotta lakeside promenades on BOTH south (Academic) & north (CST) banks
  const pondPathMat = new THREE.MeshStandardMaterial({
    map: makePaverTexture(['#e8dcc2', '#dfd2b6', '#efe4cc', '#d6c8ab'], 4, 8, 'rgba(92,80,62,0.44)', 1, 10),
    roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
  const stonePromMat = new THREE.MeshStandardMaterial({
    map: makePaverTexture(['#cda982', '#c49f77', '#d6b58f', '#b9936d'], 6, 6, 'rgba(78,56,38,0.48)', 14, 1.4),
    roughness: 0.84, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
  const westPromMat = new THREE.MeshStandardMaterial({
    map: makePaverTexture(['#cda982', '#c49f77', '#d6b58f', '#b9936d'], 4, 8, 'rgba(78,56,38,0.48)', 1.4, 10),
    roughness: 0.84, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
  // Clean unified warm terracotta/stone WEST lakeside promenade (replaces old dark asphalt patch — matches north & south banks!)
  addRoad(15.8, -101.0, 5.2, 46.5, westPromMat, 0.15);   // west lakeside promenade (z=-77.75 to -124.25), zero flicker!
  addRoad(59.0, -71.6, 72.0, 2.8, stonePromMat, 0.15);   // south warm terracotta lakeside promenade
  addRoad(56.5, -121.2, 77.0, 2.7, stonePromMat, 0.15);  // north terracotta lakeside promenade
  addRoad(57.5, -124.8, 96.0, 5.0, acadRoadMat, 0.145);  // Single unified pale-concrete CST avenue (zero Z-fighting!)
  addRoad(96.6, -96.2, 3.2, 51.0, pondPathMat, 0.16);    // east path (mosque/hostel side)

  // Students visibly walking around the pond path (animated figures)
  const pondStudents = [];
  const shirtCols = [0x2563eb, 0xd93829, 0x16a34a, 0xf59e0b, 0x7c3aed, 0x0e7490, 0xe754a8, 0xf8fafc];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x9a6a4a, roughness: 0.8 });
  const trouserMat = new THREE.MeshStandardMaterial({ color: 0x2b3440, roughness: 0.9 });
  for (let i = 0; i < 18; i++) {
    const stu = new THREE.Group();
    const shirt = new THREE.MeshStandardMaterial({ color: shirtCols[i % shirtCols.length], roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.3), shirt);
    torso.position.y = 1.18; torso.castShadow = true;
    stu.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), skinMat);
    head.position.y = 1.78; head.castShadow = true;
    stu.add(head);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.2),
      new THREE.MeshStandardMaterial({ color: shirtCols[(i + 3) % shirtCols.length], roughness: 0.9 }));
    pack.position.set(0, 1.22, -0.26);
    stu.add(pack);
    const limbs = [];
    [-0.14, 0.14].forEach(lx => {
      const leg = new THREE.Group();
      leg.position.set(lx, 0.86, 0);
      const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.86, 0.2), trouserMat);
      legMesh.position.y = -0.43;
      leg.add(legMesh);
      stu.add(leg);
      limbs.push(leg);
    });
    [-0.34, 0.34].forEach(ax => {
      const arm = new THREE.Group();
      arm.position.set(ax, 1.46, 0);
      const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 0.16), shirt);
      armMesh.position.y = -0.3;
      arm.add(armMesh);
      stu.add(arm);
      limbs.push(arm);
    });
    stu.scale.setScalar(1.45);
    scene.add(stu);
    pondStudents.push({
      g: stu, limbs, offset: (i / 18) * 209 + (i % 3) * 2.5,
      speed: (i % 2 ? -1 : 1) * (2.6 + (i % 4) * 0.35), phase: i * 1.7
    });
  }
  // Clean waypoint loop around the pond promenade — skirts smoothly around the Shahid Minar plaza
  const pondLoopPts = [
    [23.5, -71.6], [96.6, -71.6], [96.6, -121.2], [16.2, -121.2],
    [16.2, -82.0], [11.8, -81.2], [11.8, -71.6]
  ];
  const pondLoopSegs = [];
  let pondLoopPer = 0;
  for (let i = 0; i < pondLoopPts.length; i++) {
    const a = pondLoopPts[i], b = pondLoopPts[(i + 1) % pondLoopPts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    pondLoopSegs.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], len, start: pondLoopPer, heading: Math.atan2(b[0] - a[0], b[1] - a[1]) });
    pondLoopPer += len;
  }
  function updatePondStudents(t) {
    if (typeof currentLight !== 'undefined' && currentLight === 'night') return;
    pondStudents.forEach(st => {
      let u = (st.offset + t * st.speed) % pondLoopPer;
      if (u < 0) u += pondLoopPer;
      let seg = pondLoopSegs[0];
      for (let i = 0; i < pondLoopSegs.length; i++) {
        if (u < pondLoopSegs[i].start + pondLoopSegs[i].len) { seg = pondLoopSegs[i]; break; }
      }
      const f = (u - seg.start) / seg.len;
      const baseHeading = seg.heading;
      const perpX = Math.cos(baseHeading);
      const perpZ = -Math.sin(baseHeading);
      const sideShift = st.speed >= 0 ? 0.72 : -0.72; // opposite walkers pass cleanly side-by-side!
      const x = seg.ax + (seg.bx - seg.ax) * f + perpX * sideShift;
      const z = seg.az + (seg.bz - seg.az) * f + perpZ * sideShift;
      let heading = baseHeading;
      if (st.speed < 0) heading += Math.PI;
      const swing = Math.sin(t * 7 + st.phase) * 0.55;
      st.g.position.set(x, Math.abs(Math.sin(t * 7 + st.phase)) * 0.07, z);
      st.g.rotation.y = heading;
      st.limbs[0].rotation.x = swing;
      st.limbs[1].rotation.x = -swing;
      st.limbs[2].rotation.x = -swing * 0.8;
      st.limbs[3].rotation.x = swing * 0.8;
    });
  }
  updatePondStudents(0);

  // =========================================================================
  // 9. HELPER: MUZHARUL ISLAM RED-BRICK + CONCRETE LOUVER BUILDING
  // =========================================================================
  function addWindowBand(parent, width, y, z, side = 1, count = 6, height = 1.65) {
    const winW = (width - 3) / count * 0.72;
    const spacing = (width - 3) / count;
    for (let i = 0; i < count; i++) {
      const x = -(width - 3) / 2 + spacing * (i + 0.5);
      const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(winW, height), windowMat);
      wMesh.position.set(x, y, z + side * 0.08);
      if (side < 0) wMesh.rotation.y = Math.PI;
      parent.add(wMesh);
      // Vertical concrete sun-breaker louver fin
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, height + 0.5, 0.65), concreteMat);
      fin.position.set(x + winW / 2 + 0.14, y, z + side * 0.26);
      parent.add(fin);
    }
  }

  function addSideWindowBand(parent, depth, y, x, side = 1, count = 8, height = 1.65) {
    const winD = (depth - 3) / count * 0.7;
    const spacing = (depth - 3) / count;
    for (let i = 0; i < count; i++) {
      const z = -(depth - 3) / 2 + spacing * (i + 0.5);
      const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(winD, height), windowMat);
      wMesh.position.set(x + side * 0.08, y, z);
      wMesh.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      parent.add(wMesh);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.65, height + 0.5, 0.22), concreteMat);
      fin.position.set(x + side * 0.26, y, z + winD / 2 + 0.14);
      parent.add(fin);
    }
  }

  function buildModernBlock({ x, z, w, d, floors = 3, floorH = 4.2, mat = brickMat, label = '' }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const totalH = floors * floorH;
    // Plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.9, d + 1.4), concreteGreyMat);
    plinth.position.y = 0.45; plinth.receiveShadow = true;
    g.add(plinth);
    // Main body
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, totalH, d), mat);
    body.position.y = 0.9 + totalH / 2; body.castShadow = true; body.receiveShadow = true;
    g.add(body);
    // Floor slab bands + window louvers
    for (let f = 0; f < floors; f++) {
      const fy = 0.9 + f * floorH;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.4, d + 1.1), concreteMat);
      slab.position.y = fy + floorH; slab.castShadow = true;
      g.add(slab);
      const wy = fy + floorH * 0.54;
      addSideWindowBand(g, d, wy, w / 2, 1, Math.max(3, Math.floor(d / 4.2)));
      addSideWindowBand(g, d, wy, -w / 2, -1, Math.max(3, Math.floor(d / 4.2)));
      addWindowBand(g, w, wy, d / 2, 1, Math.max(2, Math.floor(w / 4.2)));
      addWindowBand(g, w, wy, -d / 2, -1, Math.max(2, Math.floor(w / 4.2)));
    }
    // Roof parapet
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 0.45, d + 1.6), roofSlabMat);
    roof.position.y = 0.9 + totalH + 0.25;
    g.add(roof);
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.9, d + 0.4), concreteGreyMat);
    parapet.position.y = 0.9 + totalH + 0.7;
    g.add(parapet);
    // Realistic matte black cylindrical rooftop water tank (PUST style)
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 1.9, 14),
      new THREE.MeshStandardMaterial({ color: 0x1f2428, roughness: 0.65, metalness: 0.15 })
    );
    tank.position.set(0, 0.9 + totalH + 1.8, -d * 0.28);
    tank.castShadow = true;
    g.add(tank);

    if (label) {
      const signW = Math.min(w * 0.55, 22);
      const signH = 2.6;
      const signSub = (label === 'Academic Building') ? 'Sylhet Govt. Polytechnic Institute' : '';
      const signBg = (label === 'Academic Building') ? '#0f2744' : '#1f2937';
      const tex = makeSignTexture(label, signSub, signBg, '#ffffff', 768, 128, '#cbd5e1');
      const signGroup = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(signW + 0.5, signH + 0.45, 0.28), metalMat);
      frame.castShadow = true;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.z = 0.16;
      const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), new THREE.MeshBasicMaterial({ map: tex }));
      faceBack.position.z = -0.16;
      faceBack.rotation.y = Math.PI;
      // Twin steel mounting posts anchored cleanly to the roof parapet
      [-signW * 0.32, signW * 0.32].forEach(px => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 0.24), metalMat);
        leg.position.set(px, -signH / 2 - 1.1, 0);
        signGroup.add(leg);
      });
      signGroup.add(frame, face, faceBack);
      // Raised cleanly ABOVE all parapets, roof ridges & vertical facade fins (ZERO clipping!)
      signGroup.position.set(0, 0.9 + totalH + 3.45, -d / 2 - 1.05);
      signGroup.rotation.y = Math.PI;
      g.add(signGroup);
    }
    scene.add(g);
    return g;
  }

  // Main 3-Storied Academic & Admin Building (মূল ভবন)
  const acad = buildModernBlock({ x: 51, z: -48, w: 72, d: 24, floors: 3, floorH: 4.4, mat: whiteMat, label: 'Academic Building' });
  acad.rotation.y = 0; // STRAIGHT (user): parallel to the pond promenade, generous gap to pond
  // (South portico marked X removed per user request)
  // Red SPI letters in a planter behind the railing, against the building face
  const spiPlanter = new THREE.Mesh(new THREE.BoxGeometry(9, 0.9, 1.4), brickDarkMat);
  spiPlanter.position.set(-31.5, 0.45, -13.35); // far west end, clear of the right-side entrance gate
  acad.add(spiPlanter);
  const spiLetters = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.2),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('SPI', '', '#ffffff', '#c0271d', 420, 110), transparent: false }));
  spiLetters.position.set(-31.5, 2.0, -14.1); spiLetters.rotation.y = Math.PI;
  acad.add(spiLetters);
  // Photo details: crisp white vertical fins with subtle blue architectural side-accents,
  // deep projecting horizontal floor slabs, and parapet fin walls (matching real campus photo)
  const finMat = new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.78 });
  const finBlueMat = new THREE.MeshStandardMaterial({ color: 0x3b6ea5, roughness: 0.78 });
  for (let fx = -35; fx <= 35; fx += 5) {
    [12.45, -12.45].forEach(fz => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.82, 14.4, 1.45), finMat);
      fin.position.set(fx, 8.0, fz); fin.castShadow = true;
      acad.add(fin);
      const blueSide = new THREE.Mesh(new THREE.BoxGeometry(0.86, 14.2, 0.55), finBlueMat);
      blueSide.position.set(fx, 8.0, fz > 0 ? fz - 0.35 : fz + 0.35);
      acad.add(blueSide);
      const pBlock = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.55, 1.65), finMat);
      pBlock.position.set(fx, 15.25, fz > 0 ? 11.75 : -11.75);
      acad.add(pBlock);
    });
  }
  [5.2, 9.6, 14.0].forEach(sy => {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(72.4, 0.42, 1.35), finMat);
    ledge.position.set(0, sy, -12.35); ledge.castShadow = true;
    acad.add(ledge);
  });
  const stairTower = new THREE.Group();
  stairTower.position.set(-32.5, 0, 0); // west end, clear of the straight road (building now straight)
  const stBody = new THREE.Mesh(new THREE.BoxGeometry(9, 19.5, 15), finMat);
  stBody.position.y = 9.75; stBody.castShadow = true; stBody.receiveShadow = true;
  stairTower.add(stBody);
  const stRoof = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.55, 17.5), concreteGreyMat);
  stRoof.position.y = 19.9; stRoof.castShadow = true;
  stairTower.add(stRoof);
  for (let f = 0; f < 4; f++) {
    [7.58, -7.58].forEach(wz => {
      const stWin = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), windowMat);
      stWin.position.set(0, 3.6 + f * 4.4, wz);
      if (wz < 0) stWin.rotation.y = Math.PI;
      stairTower.add(stWin);
    });
  }
  acad.add(stairTower);
  // (Old dark-brick tower at x=-40, z=-42 removed per user's X mark)

  // Computer & Electromedical Building (C) — clean flat facade (no front veranda),
  // one entrance gate on the left (west) side, and a matching Academic-style
  // pale-concrete avenue + lakeside promenade between CST and the pond!
  const cst = buildModernBlock({ x: 36, z: -137.0, w: 50, d: 15, floors: 2, floorH: 4.6, mat: concreteMat, label: '১০ · কম্পিউটার ভবন' });
  const cstStrip = new THREE.Mesh(new THREE.BoxGeometry(38, 1.7, 5), concreteGreyMat);
  cstStrip.position.set(0, 11.9, 0); cstStrip.castShadow = true;
  cst.add(cstStrip);
  const cstSign = new THREE.Mesh(
    new THREE.PlaneGeometry(10.6, 1.6),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('১০ · কম্পিউটার ভবন', 'Computer Building · CST & EMT', '#1e3a5f', '#e0f2fe', 540, 92) })
  );
  cstSign.position.set(0, 9.22, 7.92); // cleanly below & forward of concrete cornice overhang
  cst.add(cstSign);

  // Single entrance gate on the LEFT (west) side (local x = -17.5, south wall at local z = +7.5)
  const cstGateX = -17.5;
  const cstAccentMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.72 });
  const cstCurbMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.84 });
  const cstRailRedMat = new THREE.MeshStandardMaterial({ color: 0xa93424, roughness: 0.72 });
  const cstGatePath = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 3.2), cstCurbMat);
  cstGatePath.position.set(cstGateX, 0.09, 8.8); cstGatePath.receiveShadow = true;
  cst.add(cstGatePath);
  const cstDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.6, 0.35), whiteMat);
  cstDoorFrame.position.set(cstGateX, 2.3, 7.56); cstDoorFrame.castShadow = true;
  cst.add(cstDoorFrame);
  const cstDoor = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.1, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x1c2b33, roughness: 0.55 }));
  cstDoor.position.set(cstGateX, 2.05, 7.6);
  cst.add(cstDoor);
  const cstDoorSplit = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.1, 0.44), whiteMat);
  cstDoorSplit.position.set(cstGateX, 2.05, 7.6);
  cst.add(cstDoorSplit);
  const cstStep = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 1.0), concreteMat);
  cstStep.position.set(cstGateX, 0.14, 8.1); cstStep.receiveShadow = true;
  cst.add(cstStep);
  [cstGateX - 2.6, cstGateX + 2.6].forEach(px => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.6, 0.7), whiteMat);
    pil.position.set(px, 1.8, 9.4); pil.castShadow = true;
    cst.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.96), cstAccentMat);
    cap.position.set(px, 3.75, 9.4); cap.castShadow = true;
    cst.add(cap);
  });
  const cstGateBeam = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.55, 0.62), whiteMat);
  cstGateBeam.position.set(cstGateX, 4.15, 9.4); cstGateBeam.castShadow = true;
  cst.add(cstGateBeam);
  const cstGateSign = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.92),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('প্রবেশ · কম্পিউটার ভবন', '', '#1e3a5f', '#e0f2fe', 520, 88) }));
  cstGateSign.position.set(cstGateX, 4.15, 9.74);
  cst.add(cstGateSign);
  [[cstGateX - 2.25, 1, 1.05], [cstGateX + 2.25, -1, -1.05]].forEach(([hx, dir, rot]) => {
    const hinge = new THREE.Group();
    hinge.position.set(hx, 0, 9.4);
    hinge.rotation.y = rot;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.85, 0.07), metalMat);
    leaf.position.set(dir * 1.08, 1.08, 0); leaf.castShadow = true;
    hinge.add(leaf);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.15, 0.1), cstAccentMat);
    bar.position.set(dir * 1.08, 2.0, 0);
    hinge.add(bar);
    cst.add(hinge);
  });

  // Red-and-white balustrade railing along CST front (local z=9.4, world z=-112.1), matching Academic Building
  [[-25, -20.2], [-14.8, 25]].forEach(([rx0, rx1]) => {
    const rLen = rx1 - rx0, rCx = (rx0 + rx1) / 2;
    const rBase = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.62, 0.48), cstRailRedMat);
    rBase.position.set(rCx, 0.31, 9.4); rBase.castShadow = true;
    const rTop = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.22, 0.44), redAccentMat);
    rTop.position.set(rCx, 1.24, 9.4);
    cst.add(rBase, rTop);
  });
  const cstBalGeo = new THREE.BoxGeometry(0.13, 0.52, 0.13);
  for (let bx = -24.6; bx <= 24.6; bx += 0.8) {
    if (bx > cstGateX - 2.8 && bx < cstGateX + 2.8) continue;
    const bal = new THREE.Mesh(cstBalGeo, whiteMat);
    bal.position.set(bx, 0.88, 9.4);
    cst.add(bal);
  }
  for (let px = -25; px <= 25; px += 8.3) {
    if (Math.abs(px - cstGateX) < 3.0) continue;
    const rPost = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.5, 0.52), whiteMat);
    rPost.position.set(px, 0.75, 9.4); rPost.castShadow = true;
    cst.add(rPost);
  }

  // Flower line ALONG THE BUILDING (local z=8.35, world z=-113.15), skipping left gate
  const cstBedGreenMat = new THREE.MeshStandardMaterial({ color: 0x2e7d3c, roughness: 0.9 });
  const cstFlowerMat = new THREE.MeshStandardMaterial({ color: 0xd6336c, roughness: 0.85 });
  const cstFlowerMat2 = new THREE.MeshStandardMaterial({ color: 0xe85d8a, roughness: 0.85 });
  [-10, -2, 6, 14, 21.5].forEach(fx => {
    const fLen = (fx > 18) ? 5.6 : 7.0;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(fLen, 0.46, 1.35), brickDarkMat);
    edge.position.set(fx, 0.23, 8.35); edge.castShadow = true;
    cst.add(edge);
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(fLen - 0.35, 0.75, 1.05), cstBedGreenMat);
    hedge.position.set(fx, 0.8, 8.35); hedge.castShadow = true;
    cst.add(hedge);
    for (let bi = 0; bi < 5; bi++) {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 6),
        (bi % 2 === 0) ? cstFlowerMat : cstFlowerMat2);
      bloom.scale.y = 0.72;
      bloom.position.set(fx - fLen / 2 + 0.65 + bi * ((fLen - 1.3) / 4), 1.32, 8.35 + ((bi % 3) - 1) * 0.26);
      cst.add(bloom);
    }
  });

  // CST AVENUE & LAKESIDE PROMENADE DETAILS (matching Academic Building road!)
  // Concrete slab joints + edge curbs on the pale-concrete avenue (world z=-109.3 -> cst local z=+12.2)
  const cstJointMat = new THREE.MeshStandardMaterial({ color: 0x8c8880, roughness: 0.95 });
  for (let sx = -24; sx <= 38; sx += 5.5) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 4.95), cstJointMat);
    j.position.set(sx, 0.18, 12.2);
    cst.add(j);
  }
  [9.72, 14.68].forEach(lz => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(66.5, 0.16, 0.2), cstCurbMat);
    curb.position.set(7.5, 0.09, lz);
    cst.add(curb);
  });
  // Dark-brick water-edge border on the north terracotta promenade (world z=-104.2 -> local z=+17.3)
  const cstPBorder = new THREE.Mesh(new THREE.BoxGeometry(56.0, 0.22, 0.24), brickDarkMat);
  cstPBorder.position.set(10.2, 0.11, 17.25); cstPBorder.receiveShadow = true;
  cst.add(cstPBorder);
  // Coral-terracotta slatted benches with dark-green legs on the north lakeside promenade
  const cstBenchMat = new THREE.MeshStandardMaterial({ color: 0xd97360, roughness: 0.72 });
  const cstLegMat = new THREE.MeshStandardMaterial({ color: 0x165336, roughness: 0.7 });
  [-8, 10, 26].forEach(bx => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0.15, 16.45);
    [-1.4, 1.4].forEach(px => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.85), cstLegMat);
      leg.position.set(px, 0.28, 0); leg.castShadow = true; bg.add(leg);
    });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.92), cstBenchMat);
    seat.position.set(0, 0.58, 0); seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.52, 0.1), cstBenchMat);
    back.position.set(0, 1.04, 0.38); back.rotation.x = 0.15; back.castShadow = true;
    [-1.3, 1.3].forEach(px => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.08), cstLegMat);
      post.position.set(px, 0.88, 0.38); bg.add(post);
    });
    bg.add(seat, back);
    cst.add(bg);
  });
  // Bronze-brown lamp posts with white-and-green campus banners along the north pond edge
  const cstPoleMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.72, metalness: 0.25 });
  const cstBanMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85, side: THREE.DoubleSide });
  const cstStrMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85, side: THREE.DoubleSide });
  [-14, 2, 18, 32].forEach(lx => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.5, 10), brickDarkMat);
    plinth.position.set(lx, 0.4, 16.85);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.4, 10), cstPoleMat);
    pole.position.set(lx, 3.25, 16.85); pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.1), cstPoleMat);
    arm.position.set(lx, 5.85, 16.32);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 10), cstPoleMat);
    cap.position.set(lx, 5.82, 15.82);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), lampBulbMat);
    bulb.position.set(lx, 5.56, 15.82);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.9), cstBanMat);
    banner.position.set(lx + 0.6, 4.15, 16.85);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.36), cstStrMat);
    stripe.position.set(lx + 0.6, 3.36, 16.84);
    cst.add(plinth, pole, arm, cap, bulb, banner, stripe);
  });

  // Jame Mosque — pushed further back inside expanded east boundary wall, facing west toward the pond
  const mosque = new THREE.Group();
  mosque.position.set(131.5, 0, -95);
  mosque.rotation.y = Math.PI; // entrance faces west toward the pond
  const turqMat = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.8 }); // low white mosque (photo)
  const mHall = new THREE.Mesh(new THREE.BoxGeometry(17, 4.6, 13), turqMat);
  mHall.position.y = 2.3; mHall.castShadow = true; mHall.receiveShadow = true;
  mosque.add(mHall);
  const mRoof = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.5, 14.4), concreteGreyMat);
  mRoof.position.y = 4.85; mRoof.castShadow = true;
  mosque.add(mRoof);
  const mRoof2 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.45, 9), whiteMat);
  mRoof2.position.y = 5.35;
  mosque.add(mRoof2);
  // Shallow-arched entrance facade (east, facing pond): 3 dark doors + arches
  [-4.6, 0, 4.6].forEach(dz => {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x17352f, roughness: 0.7 }));
    door.position.set(8.56, 1.7, dz); door.rotation.y = Math.PI / 2;
    mosque.add(door);
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.18, 18, 1, false, 0, Math.PI), brickDarkMat);
    arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2;
    arch.position.set(8.56, 3.35, dz);
    mosque.add(arch);
  });
  const archPanel = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.6, 11.5), whiteMat);
  archPanel.position.set(8.65, 2.8, 0); archPanel.castShadow = true;
  mosque.add(archPanel);
  const archTrim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.35, 11.8),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.7 }));
  archTrim.position.set(8.72, 5.6, 0);
  mosque.add(archTrim);
  const mEntryDoor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 3.8),
    new THREE.MeshStandardMaterial({ color: 0x17352f, roughness: 0.7 }));
  mEntryDoor.position.set(8.8, 1.85, 0);
  mosque.add(mEntryDoor);
  const mSign = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 1.15),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('সিলেট পলিটেকনিক ইনস্টিটিউট জামে মসজিদ', '', '#0f766e', '#ffffff', 640, 76) }));
  mSign.position.set(9.28, 4.18, 0); mSign.rotation.y = Math.PI / 2;
  mosque.add(mSign);
  // Corrugated lean-to verandas north & south
  [-1, 1].forEach(side => {
    const lean = new THREE.Mesh(new THREE.BoxGeometry(15, 0.18, 3.4),
      new THREE.MeshStandardMaterial({ color: 0x9aa5ad, roughness: 0.6, metalness: 0.35 }));
    lean.position.set(0, 3.3, side * 8.0);
    lean.rotation.x = side * 0.32;
    lean.castShadow = true;
    mosque.add(lean);
  });
  // Small loudspeaker pole behind (no minaret/dome in photos)
  const spPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 8.5, 8), metalMat);
  spPole.position.set(-7.5, 4.25, -5.5);
  const speaker = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 12), whiteMat);
  speaker.rotation.z = -Math.PI / 2.4;
  speaker.position.set(-7.0, 8.4, -5.5);
  mosque.add(spPole, speaker);
  // Low white boundary wall + grille gate
  [[0, -9.5, 21, 0.35], [0, 9.5, 21, 0.35], [-10.5, 0, 0.35, 19.5]].forEach(([wx, wz, ww, wd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 1.15, wd), whiteMat);
    wall.position.set(wx, 0.58, wz); wall.castShadow = true;
    mosque.add(wall);
  });
  [[10.5, -6, 0.35, 7], [10.5, 6, 0.35, 7]].forEach(([wx, wz, ww, wd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, 1.15, wd), whiteMat);
    wall.position.set(wx, 0.58, wz);
    mosque.add(wall);
  });
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 4.6), metalMat);
  grille.position.set(10.5, 0.75, 0);
  mosque.add(grille);
  scene.add(mosque);

  // Clean paved entrance walkway from the pond's east path directly to the Mosque gate
  const mPathMat = new THREE.MeshStandardMaterial({
    map: makePaverTexture(['#ece6d8', '#e3dccb', '#f2ede1', '#dbd3c1'], 8, 4, 'rgba(105,96,82,0.42)', 6, 1.6),
    roughness: 0.78, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
  addRoad(108.8, -95.0, 25.0, 5.2, mPathMat, 0.14); // connects east pond path (x=96.6) to mosque grille gate (x=121.0)
  [-97.65, -92.35].forEach(cz => {
    const mCurb = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.2, 0.22), brickDarkMat);
    mCurb.position.set(108.8, 0.1, cz); mCurb.receiveShadow = true;
    scene.add(mCurb);
  });

  // Cycle Stand — 1-storey building on the east (left) side of the Academic Building
  // inside the expanded east boundary, facing north onto the academic avenue.
  const cycleStand = new THREE.Group();
  cycleStand.position.set(98.5, 0, -56.0);
  const csWallMat = new THREE.MeshStandardMaterial({ color: 0xebe7de, roughness: 0.85 });
  const csTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.72 });
  const csFloorMat = new THREE.MeshStandardMaterial({ color: 0xb8b4ac, roughness: 0.92 });
  // Raised concrete floor slab
  const csFloor = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.3, 18.6), csFloorMat);
  csFloor.position.y = 0.15; csFloor.receiveShadow = true;
  cycleStand.add(csFloor);
  // Back (south), east & west solid walls (1-storey enclosed building)
  const csBack = new THREE.Mesh(new THREE.BoxGeometry(15.0, 4.1, 0.55), csWallMat);
  csBack.position.set(0, 2.2, 9.0); csBack.castShadow = true; csBack.receiveShadow = true;
  const csEast = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.1, 18.4), csWallMat);
  csEast.position.set(7.25, 2.2, 0); csEast.castShadow = true; csEast.receiveShadow = true;
  const csWest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.1, 18.4), csWallMat);
  csWest.position.set(-7.25, 2.2, 0); csWest.castShadow = true; csWest.receiveShadow = true;
  cycleStand.add(csBack, csEast, csWest);
  // Low brick wainscot trim around the lower exterior walls
  const csBaseB = new THREE.Mesh(new THREE.BoxGeometry(15.15, 0.95, 0.62), brickMat);
  csBaseB.position.set(0, 0.62, 9.0);
  const csBaseE = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 18.55), brickMat);
  csBaseE.position.set(7.25, 0.62, 0);
  const csBaseW = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 18.55), brickMat);
  csBaseW.position.set(-7.25, 0.62, 0);
  cycleStand.add(csBaseB, csBaseE, csBaseW);
  // Side ventilation windows (east & west)
  [-5, 0, 5].forEach(wz => {
    const winE = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.5), windowMat);
    winE.position.set(7.55, 2.55, wz); winE.rotation.y = Math.PI / 2;
    const winW = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.5), windowMat);
    winW.position.set(-7.55, 2.55, wz); winW.rotation.y = -Math.PI / 2;
    cycleStand.add(winE, winW);
  });
  // Front (north) open-bay columns facing the academic avenue & pond
  [-7.1, -2.4, 2.4, 7.1].forEach(px => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 4.1, 0.62), whiteMat);
    col.position.set(px, 2.2, -9.0); col.castShadow = true;
    cycleStand.add(col);
  });
  // Front lintel beam + flat concrete roof slab + crisp parapet with blue accent stripe
  const csRoof = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.45, 19.6), concreteGreyMat);
  csRoof.position.y = 4.45; csRoof.castShadow = true; csRoof.receiveShadow = true;
  const csParapet = new THREE.Mesh(new THREE.BoxGeometry(16.1, 0.65, 19.7), whiteMat);
  csParapet.position.y = 4.95; csParapet.castShadow = true;
  const csStripe = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.25, 19.8), csTrimMat);
  csStripe.position.y = 4.55;
  cycleStand.add(csRoof, csParapet, csStripe);
  // Parked bicycles inside the 1-storey stand
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 6; i++) {
      const bike = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 1.7),
        new THREE.MeshStandardMaterial({ color: [0xd93829, 0x2563eb, 0x16a34a, 0x334155][i % 4], roughness: 0.5 }));
      bike.position.set(-4.6 + i * 1.8, 0.8, r === 0 ? -3.0 : 3.2);
      cycleStand.add(bike);
    }
  }
  // Signboards on north (avenue-facing) and west (academic-facing) fascia
  const csSignTex = makeSignTexture('সাইকেল স্ট্যান্ড', 'CYCLE STAND', '#1e3a5f', '#e0f2fe', 480, 82);
  const csSignN = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.35), new THREE.MeshBasicMaterial({ map: csSignTex }));
  csSignN.position.set(0, 4.95, -9.95); csSignN.rotation.y = Math.PI;
  const csSignW = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.25), new THREE.MeshBasicMaterial({ map: csSignTex }));
  csSignW.position.set(-8.12, 4.95, 0); csSignW.rotation.y = -Math.PI / 2;
  cycleStand.add(csSignN, csSignW);
  scene.add(cycleStand);

  // Academic building front, exactly as the user's real photo: NO
  // veranda/canopy in front of the building — the open road runs
  // directly along it, and on the building side there is only the low
  // red-and-white railing (red plinth, dense white balusters, red top
  // rail, white posts), the pink flower line behind it against the
  // building face (user: flowers with the building, road with the
  // pond), and bougainvillea spilling over the railing in
  // clusters. A colourful alpana circle is painted on the road, and
  // lamp posts with banners stand on the pond side. The road runs east
  // with the academic building on the right to the cycle stand at its
  // far end; turning left (north) there, the mosque is a little ahead.
  const frontRoad = new THREE.Group();
  frontRoad.position.set(51, 0, -48); // same pivot as the academic building (north face local z=-12, world z=-48)
  frontRoad.rotation.y = 0; // straight with the building (user) — no tilt
  const railRedMat = new THREE.MeshStandardMaterial({ color: 0xa93424, roughness: 0.72 });
  const curbStoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.84 });

  // Entrance gates into the building (local x=22 alpana end, x=-24.5 SPI sign end)
  const gateXs = [22, -24.5], gateHalf = 2.5;
  // Red-and-white balustrade railing at local z=-15.2 (world z=-51.2)
  [[-36, -27], [-22, 19.5], [24.5, 36]].forEach(([rx0, rx1]) => {
    const rLen = rx1 - rx0, rCx = (rx0 + rx1) / 2;
    const railBase = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.68, 0.56), railRedMat);
    railBase.position.set(rCx, 0.34, -15.2); railBase.castShadow = true; railBase.receiveShadow = true;
    frontRoad.add(railBase);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.24, 0.52), redAccentMat);
    railTop.position.set(rCx, 1.32, -15.2); railTop.castShadow = true;
    frontRoad.add(railTop);
  });
  const balusterGeo = new THREE.BoxGeometry(0.14, 0.56, 0.14);
  for (let bx = -35.6; bx <= 35.6; bx += 0.8) {
    if (gateXs.some(gx => bx > gx - gateHalf - 0.2 && bx < gx + gateHalf + 0.2)) continue;
    const bal = new THREE.Mesh(balusterGeo, whiteMat);
    bal.position.set(bx, 0.94, -15.2);
    frontRoad.add(bal);
  }
  for (let px = -36; px <= 36; px += 9) {
    if (gateXs.some(gx => Math.abs(px - gx) < gateHalf + 0.3)) continue;
    const rPost = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.62, 0.58), whiteMat);
    rPost.position.set(px, 0.81, -15.2); rPost.castShadow = true;
    frontRoad.add(rPost);
    const rCap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.7), redAccentMat);
    rCap.position.set(px, 1.68, -15.2);
    frontRoad.add(rCap);
  }

  // Lush flower line ALONG THE BUILDING (local z=-13.8, world z=-49.8)
  const bedGreenMat = new THREE.MeshStandardMaterial({ color: 0x2e7d3c, roughness: 0.9 });
  const bedFlowerMat = new THREE.MeshStandardMaterial({ color: 0xd6336c, roughness: 0.82 });
  const bedFlowerMat2 = new THREE.MeshStandardMaterial({ color: 0xf06292, roughness: 0.82 });
  [[-20, 7.4], [-12, 7.4], [-4, 7.4], [4, 7.4], [12, 7.4], [16.8, 4.6], [28.2, 7.4]].forEach(([fx, fLen]) => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(fLen, 0.48, 1.7), brickDarkMat);
    edge.position.set(fx, 0.24, -13.8); edge.castShadow = true;
    frontRoad.add(edge);
    const edgeCap = new THREE.Mesh(new THREE.BoxGeometry(fLen + 0.1, 0.09, 1.82), curbStoneMat);
    edgeCap.position.set(fx, 0.52, -13.8);
    frontRoad.add(edgeCap);
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(fLen - 0.4, 0.82, 1.32), bedGreenMat);
    hedge.position.set(fx, 0.88, -13.8); hedge.castShadow = true;
    frontRoad.add(hedge);
    for (let bi = 0; bi < 6; bi++) {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.52, 9, 7),
        (bi % 2 === 0) ? bedFlowerMat : bedFlowerMat2);
      bloom.scale.y = 0.72;
      bloom.position.set(fx - fLen / 2 + 0.7 + bi * ((fLen - 1.4) / 5), 1.42, -13.8 + ((bi % 3) - 1) * 0.32);
      frontRoad.add(bloom);
    }
  });

  // Iconic tall curved metal trellis arches covered in lush pink bougainvillea (real photo)
  const bougGreenMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.88 });
  const bougPinkMat = new THREE.MeshStandardMaterial({ color: 0xe94e9b, roughness: 0.78 });
  const bougPinkMat2 = new THREE.MeshStandardMaterial({ color: 0xd6336c, roughness: 0.78 });
  const trellisMat = new THREE.MeshStandardMaterial({ color: 0x2c3e35, roughness: 0.6, metalness: 0.4 });
  [-12, 6].forEach((ax, ai) => {
    const archG = new THREE.Group();
    archG.position.set(ax, 0, -14.8);
    [-2.1, 2.1].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), trellisMat);
      leg.position.set(lx, 1.8, 0); archG.add(leg);
    });
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.065, 8, 20, Math.PI), trellisMat);
    hoop.position.set(0, 3.6, 0); archG.add(hoop);
    for (let k = 0; k <= 10; k++) {
      const ang = (k / 10) * Math.PI;
      const bx = Math.cos(ang) * 2.25;
      const by = 3.3 + Math.sin(ang) * 2.15;
      const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.95 + (k % 2) * 0.25, 10, 8), bougGreenMat);
      foliage.scale.set(1.1, 0.85, 1.15);
      foliage.position.set(bx, by, ((k % 3) - 1) * 0.35);
      foliage.castShadow = true;
      archG.add(foliage);
      for (let b = 0; b < 3; b++) {
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6),
          ((k + b + ai) % 2 === 0) ? bougPinkMat : bougPinkMat2);
        bloom.position.set(bx + (b - 1) * 0.45, by + (b % 2) * 0.32 - 0.12, -0.55 + (b % 2) * 0.3);
        archG.add(bloom);
      }
    }
    frontRoad.add(archG);
  });
  [27.5].forEach(gx => {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 9), bougGreenMat);
    bush.scale.set(1.3, 0.82, 0.9);
    bush.position.set(gx, 1.85, -14.85); bush.castShadow = true;
    frontRoad.add(bush);
    for (let fi = 0; fi < 8; fi++) {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6),
        (fi % 2 === 0) ? bougPinkMat : bougPinkMat2);
      bloom.position.set(gx - 1.6 + fi * 0.45, 2.25 - Math.abs(fi - 3.5) * 0.18, -15.55);
      frontRoad.add(bloom);
    }
  });

  // Entrance gates into the academic building
  function buildEntryGate(gx) {
    const entryGatePath = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 5.2), curbStoneMat);
    entryGatePath.position.set(gx, 0.09, -14.5); entryGatePath.receiveShadow = true;
    frontRoad.add(entryGatePath);
    [gx - gateHalf, gx + gateHalf].forEach(px => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 3.4, 0.72), whiteMat);
      pillar.position.set(px, 1.7, -15.2); pillar.castShadow = true;
      frontRoad.add(pillar);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 1.0), redAccentMat);
      cap.position.set(px, 3.57, -15.2); cap.castShadow = true;
      frontRoad.add(cap);
    });
    const entryGateBeam = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.55, 0.6), whiteMat);
    entryGateBeam.position.set(gx, 4.02, -15.2); entryGateBeam.castShadow = true;
    frontRoad.add(entryGateBeam);
    const entryGateSign = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 0.95),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('প্রবেশ · একাডেমিক ভবন', '', '#7d281c', '#fff7ed', 560, 92) }));
    entryGateSign.position.set(gx, 4.02, -15.52); entryGateSign.rotation.y = Math.PI;
    frontRoad.add(entryGateSign);
    [[gx - gateHalf + 0.35, 1, -1.05], [gx + gateHalf - 0.35, -1, 1.05]].forEach(([hx, dir, rot]) => {
      const hinge = new THREE.Group();
      hinge.position.set(hx, 0, -15.2);
      hinge.rotation.y = rot;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.85, 0.07), metalMat);
      leaf.position.set(dir * 1.13, 1.08, 0); leaf.castShadow = true;
      hinge.add(leaf);
      const leafBar = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.16, 0.1), redAccentMat);
      leafBar.position.set(dir * 1.13, 2.02, 0);
      hinge.add(leafBar);
      frontRoad.add(hinge);
    });
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.3, 5.1, 0.35), whiteMat);
    doorFrame.position.set(gx, 2.55, -12.05); doorFrame.castShadow = true;
    frontRoad.add(doorFrame);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x1c2b33, roughness: 0.55 });
    const entryDoor = new THREE.Mesh(new THREE.BoxGeometry(3.45, 4.55, 0.4), doorMat);
    entryDoor.position.set(gx, 2.28, -12.1);
    frontRoad.add(entryDoor);
    const doorSplit = new THREE.Mesh(new THREE.BoxGeometry(0.13, 4.55, 0.44), whiteMat);
    doorSplit.position.set(gx, 2.28, -12.1);
    frontRoad.add(doorSplit);
    const doorStep = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.26, 1.1), concreteMat);
    doorStep.position.set(gx, 0.13, -12.75); doorStep.receiveShadow = true;
    frontRoad.add(doorStep);
  }
  gateXs.forEach(buildEntryGate);

  // PREMIUM AVENUE & LAKESIDE PROMENADE DETAILS (matching real SPI photos)
  const bldgWalkway = new THREE.Mesh(new THREE.BoxGeometry(72, 0.16, 1.35), curbStoneMat);
  bldgWalkway.position.set(0, 0.08, -16.15); bldgWalkway.receiveShadow = true;
  frontRoad.add(bldgWalkway);
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x8c8880, roughness: 0.95 });
  for (let sx = -36; sx <= 35; sx += 5.5) {
    const joint = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 5.75), jointMat);
    joint.position.set(sx, 0.135, -19.8);
    frontRoad.add(joint);
  }
  [-16.92, -22.68].forEach(lz => {
    const edgeCurb = new THREE.Mesh(new THREE.BoxGeometry(74.0, 0.16, 0.2), curbStoneMat);
    edgeCurb.position.set(-1.0, 0.09, lz);
    frontRoad.add(edgeCurb);
  });
  const pBorder = new THREE.Mesh(new THREE.BoxGeometry(53.0, 0.22, 0.24), brickDarkMat);
  pBorder.position.set(-2.5, 0.11, -25.58); pBorder.receiveShadow = true;
  frontRoad.add(pBorder);

  // Iconic 8-point colourful Alpana circles (near Shahid Minar west end + east gate)
  const alpCanvas = document.createElement('canvas');
  alpCanvas.width = 256; alpCanvas.height = 256;
  const alpCtx = alpCanvas.getContext('2d');
  const alpCols = ['#d93829', '#f59e0b', '#16a34a', '#2563eb', '#d6336c', '#0e7490', '#ea580c', '#7c3aed'];
  alpCtx.translate(128, 128);
  alpCtx.strokeStyle = '#ffffff'; alpCtx.lineWidth = 5;
  alpCtx.beginPath(); alpCtx.arc(0, 0, 118, 0, Math.PI * 2); alpCtx.stroke();
  alpCtx.beginPath(); alpCtx.arc(0, 0, 96, 0, Math.PI * 2); alpCtx.stroke();
  for (let pi = 0; pi < 8; pi++) {
    alpCtx.save();
    alpCtx.rotate((pi / 8) * Math.PI * 2);
    alpCtx.fillStyle = alpCols[pi % alpCols.length];
    alpCtx.beginPath();
    alpCtx.moveTo(0, -94); alpCtx.lineTo(22, -28); alpCtx.lineTo(-22, -28);
    alpCtx.closePath(); alpCtx.fill();
    alpCtx.strokeStyle = '#ffffff'; alpCtx.lineWidth = 3; alpCtx.stroke();
    alpCtx.restore();
  }
  alpCtx.fillStyle = '#f59e0b';
  alpCtx.beginPath(); alpCtx.arc(0, 0, 28, 0, Math.PI * 2); alpCtx.fill();
  alpCtx.fillStyle = '#d93829';
  alpCtx.beginPath(); alpCtx.arc(0, 0, 14, 0, Math.PI * 2); alpCtx.fill();
  const alpTex = new THREE.CanvasTexture(alpCanvas);
  [-21.5, 22].forEach(ax => {
    const alpana = new THREE.Mesh(new THREE.CircleGeometry(2.45, 44),
      new THREE.MeshBasicMaterial({ map: alpTex, transparent: true }));
    alpana.rotation.x = -Math.PI / 2;
    alpana.position.set(ax, 0.145, -19.8);
    frontRoad.add(alpana);
  });

  // Colourful campus chalk road art ("DEPARTMENT OF ELECTRICAL" + glowing lightbulb, real photo)
  const chalkCanvas = document.createElement('canvas');
  chalkCanvas.width = 512; chalkCanvas.height = 256;
  const chCtx = chalkCanvas.getContext('2d');
  chCtx.clearRect(0, 0, 512, 256);
  chCtx.textAlign = 'center';
  chCtx.font = 'bold 34px sans-serif';
  chCtx.fillStyle = '#facc15'; chCtx.fillText('DEPARTMENT', 210, 92);
  chCtx.font = 'bold 26px sans-serif';
  chCtx.fillStyle = '#38bdf8'; chCtx.fillText('OF', 210, 128);
  chCtx.font = 'bold 40px sans-serif';
  chCtx.fillStyle = '#f43f5e'; chCtx.fillText('ELECTRICAL', 210, 174);
  chCtx.fillStyle = '#fde047';
  chCtx.beginPath(); chCtx.arc(425, 122, 42, 0, Math.PI * 2); chCtx.fill();
  chCtx.fillStyle = '#ec4899';
  chCtx.beginPath(); chCtx.moveTo(418, 96); chCtx.lineTo(436, 120); chCtx.lineTo(422, 124); chCtx.lineTo(434, 150); chCtx.lineTo(410, 122); chCtx.lineTo(424, 118); chCtx.closePath(); chCtx.fill();
  chCtx.fillStyle = '#60a5fa';
  chCtx.fillRect(408, 162, 34, 18);
  chCtx.strokeStyle = '#f43f5e'; chCtx.lineWidth = 4;
  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2;
    chCtx.beginPath(); chCtx.moveTo(425 + Math.cos(a) * 48, 122 + Math.sin(a) * 48);
    chCtx.lineTo(425 + Math.cos(a) * 62, 122 + Math.sin(a) * 62); chCtx.stroke();
  }
  const chalkArt = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(chalkCanvas), transparent: true }));
  chalkArt.rotation.x = -Math.PI / 2;
  chalkArt.position.set(4, 0.145, -19.8);
  frontRoad.add(chalkArt);

  // Coral-terracotta slatted benches with dark-green legs (real photo)
  const coralBenchMat = new THREE.MeshStandardMaterial({ color: 0xd97360, roughness: 0.72 });
  const legGreenMat = new THREE.MeshStandardMaterial({ color: 0x165336, roughness: 0.7 });
  [-21, 9.5, 19.5].forEach(bx => {
    const benchG = new THREE.Group();
    benchG.position.set(bx, 0.15, -24.75);
    [-1.4, 1.4].forEach(px => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.85), legGreenMat);
      leg.position.set(px, 0.28, 0); leg.castShadow = true;
      benchG.add(leg);
    });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.92), coralBenchMat);
    seat.position.set(0, 0.58, 0); seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.52, 0.1), coralBenchMat);
    back.position.set(0, 1.04, -0.38); back.rotation.x = -0.15; back.castShadow = true;
    [-1.3, 1.3].forEach(px => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.08), legGreenMat);
      post.position.set(px, 0.88, -0.38);
      benchG.add(post);
    });
    benchG.add(seat, back);
    frontRoad.add(benchG);
  });

  // Ornamental planter pots flanking South Ghat + festive triangular campus flags
  [-12.5, 2.9].forEach(px => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.45, 0.72, 12), brickMat);
    pot.position.set(px, 0.52, -25.1); pot.castShadow = true;
    const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 0.12, 12), whiteMat);
    potRim.position.set(px, 0.88, -25.1);
    const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), bedGreenMat);
    shrub.position.set(px, 1.32, -25.1); shrub.castShadow = true;
    const topBloom = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), bedFlowerMat2);
    topBloom.position.set(px, 1.88, -25.1);
    frontRoad.add(pot, potRim, shrub, topBloom);
  });
  [[-16.5, 0x2563eb], [-15.8, 0xeab308], [6.2, 0xdc2626], [6.9, 0xeab308]].forEach(([fx, fcol]) => {
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.1, 6), metalMat);
    fp.position.set(fx, 1.15, -23.1);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 4), new THREE.MeshStandardMaterial({ color: fcol, roughness: 0.8 }));
    fl.position.set(fx, 1.65, -23.1); fl.rotation.z = 0.25;
    frontRoad.add(fp, fl);
  });

  // Rustic bronze-brown lamp posts with iconic white-and-green campus banners
  const poleBrownMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.72, metalness: 0.25 });
  const bannerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85, side: THREE.DoubleSide });
  const bannerStripeMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85, side: THREE.DoubleSide });
  [-25, -14.5, 4.5, 14.5, 24.5].forEach(lx => {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.55, 10), brickDarkMat);
    plinth.position.set(lx, 0.42, -25.15);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 5.5, 10), poleBrownMat);
    pole.position.set(lx, 3.3, -25.15); pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.15), poleBrownMat);
    arm.position.set(lx, 5.9, -24.6);
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.24, 10), poleBrownMat);
    lanternCap.position.set(lx, 5.87, -24.08);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lampBulbMat);
    bulb.position.set(lx, 5.6, -24.08);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), bannerMat);
    banner.position.set(lx + 0.62, 4.2, -25.15);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.38), bannerStripeMat);
    stripe.position.set(lx + 0.62, 3.38, -25.14);
    frontRoad.add(plinth, pole, arm, lanternCap, bulb, banner, stripe);
  });
  scene.add(frontRoad);

  // Power sub-station (পাওয়ার সাব-স্টেশন) — the building marked "1"
  // north of the railway, east of the academic building (user). Fenced
  // gravel yard: control building, transformer bank, gantry + cables.
  (function buildPowerSubstation() {
    const g = new THREE.Group();
    g.position.set(121, 0, -30); // moved east near railway inside expanded east boundary wall
    const gravelMat = new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.98 });
    const tankMatPS = new THREE.MeshStandardMaterial({ color: 0x46524e, roughness: 0.55, metalness: 0.45 });
    const steelPS = new THREE.MeshStandardMaterial({ color: 0x6b7680, roughness: 0.4, metalness: 0.7 });
    const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xe8e2d6, roughness: 0.35 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x1c2126, roughness: 0.6 });
    function psBox(w, h, d, mat, x, y, z) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
      g.add(m); return m;
    }
    function cable(x1, y1, z1, x2, y2, z2) {
      const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2);
      const len = a.distanceTo(b);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len, 6), cableMat);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
      g.add(m);
    }
    // Gravel yard
    const yard = new THREE.Mesh(new THREE.BoxGeometry(25.4, 0.18, 17.4), gravelMat);
    yard.position.y = 0.09; yard.receiveShadow = true;
    g.add(yard);
    // Control building (west side of the yard), sign facing the railway
    psBox(9, 4.6, 11, concreteMat, -7, 2.3, 0);
    psBox(10, 0.4, 12, roofSlabMat, -7, 4.8, 0);
    psBox(2.0, 3.2, 0.24, metalMat, -9.2, 1.7, 5.56);          // door, south face
    [-6.2, -3.8].forEach(wx => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), windowMat);
      win.position.set(wx, 2.5, 5.57);
      g.add(win);
    });
    const psSign = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.45),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('পাওয়ার সাব-স্টেশন', 'POWER SUB-STATION', '#7c2d12', '#fff7ed', 640, 104) }));
    psSign.position.set(-7, 3.85, 5.62);
    g.add(psSign);
    // Transformer bank: three tanks with cooling fins + bushings
    [1, 5.5, 10].forEach(tx => {
      psBox(3.4, 0.5, 4.2, concreteGreyMat, tx, 0.25, -1.5);   // concrete pad
      psBox(3.0, 2.9, 3.6, tankMatPS, tx, 1.95, -1.5);         // tank
      psBox(3.3, 0.3, 3.9, steelPS, tx, 3.55, -1.5);           // lid
      [-1.85, 1.85].forEach(fx => psBox(0.28, 2.3, 3.2, tankMatPS, tx + fx, 1.85, -1.5)); // fins
      const conservator = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 12), tankMatPS);
      conservator.rotation.z = Math.PI / 2;
      conservator.position.set(tx, 4.35, -3.1); conservator.castShadow = true;
      g.add(conservator);
      [-0.95, 0, 0.95].forEach(bx => {
        const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 1.5, 8), porcelainMat);
        bush.position.set(tx + bx, 4.4, -0.7); bush.castShadow = true;
        g.add(bush);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), steelPS);
        cap.position.set(tx + bx, 5.2, -0.7);
        g.add(cap);
      });
    });
    // Gantry frames (north + south) with cross beams and insulator strings
    [-6.8, 4.6].forEach(gz => {
      [-0.5, 11.5].forEach(gx => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 9.2, 8), steelPS);
        pole.position.set(gx, 4.6, gz); pole.castShadow = true;
        g.add(pole);
        cable(gx, 8.6, gz, gx + (gx < 5 ? -1.6 : 1.6), 0.2, gz + (gz < 0 ? -1.2 : 1.2)); // guy wire
      });
      psBox(13.4, 0.32, 0.32, steelPS, 5.5, 9.1, gz);
      [1, 5.5, 10].forEach(ix => {
        const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.1, 8), porcelainMat);
        ins.position.set(ix, 8.4, gz);
        g.add(ins);
      });
    });
    // Overhead cables: gantry -> transformer bushings -> gantry, and anchored to physical steel utility poles
    [1, 5.5, 10].forEach(tx => {
      cable(tx, 7.9, -6.8, tx, 5.25, -0.7);
      cable(tx, 5.25, -0.7, tx, 7.9, 4.6);
    });
    const addSubPole = (px, pz, ph = 10.6) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, ph, 8), steelPS);
      p.position.set(px, ph / 2, pz); p.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.65, 8), porcelainMat);
      cap.position.set(px, ph + 0.15, pz);
      g.add(p, cap);
    };
    addSubPole(-4, -13, 10.5);
    addSubPole(15, -13, 10.5);
    addSubPole(5.5, 12, 10.2);
    cable(1, 9.1, -6.8, -4, 10.5, -13);   // incoming line, north-west pole
    cable(10, 9.1, -6.8, 15, 10.5, -13);  // incoming line, north-east pole
    cable(5.5, 9.1, 4.6, 5.5, 10.2, 12);  // outgoing line, south utility pole
    // Perimeter fence: posts, rails, mesh panels; gate gap on the south-west
    const meshMat = new THREE.MeshStandardMaterial({
      color: 0x9aa5ad, roughness: 0.5, metalness: 0.5, transparent: true, opacity: 0.3, side: THREE.DoubleSide
    });
    function fenceRun(x1, z1, x2, z2) {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const ang = Math.atan2(x2 - x1, z2 - z1);
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.1), meshMat);
      panel.position.set((x1 + x2) / 2, 1.25, (z1 + z2) / 2);
      panel.rotation.y = ang + Math.PI / 2;
      g.add(panel);
      const rail = psBox(0.09, 0.09, len, steelPS, (x1 + x2) / 2, 2.35, (z1 + z2) / 2);
      rail.rotation.y = ang;
      const posts = Math.max(2, Math.round(len / 3.1));
      for (let i = 0; i <= posts; i++) {
        const px = x1 + (x2 - x1) * (i / posts), pz = z1 + (z2 - z1) * (i / posts);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.5, 6), steelPS);
        post.position.set(px, 1.25, pz);
        g.add(post);
      }
    }
    fenceRun(-12.5, -8.5, 12.5, -8.5);   // north
    fenceRun(-12.5, -8.5, -12.5, 8.5);   // west
    fenceRun(12.5, -8.5, 12.5, 8.5);     // east
    fenceRun(-12.5, 8.5, -10.5, 8.5);    // south, west of gate
    fenceRun(-5.5, 8.5, 12.5, 8.5);      // south, east of gate (gate gap -10.5..-5.5)
    const warnSign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('সতর্কতা · উচ্চ ভোল্টেজ', 'DANGER · HIGH VOLTAGE', '#facc15', '#1c1917', 640, 104, '#7c2d12') }));
    warnSign.position.set(4, 1.55, 8.58);
    g.add(warnSign);
    scene.add(g);
  })();

  function makePlaygroundGrassTex(repeatX = 6, repeatY = 4) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#3f8a3d' : '#4a9845';
      ctx.fillRect(i * 64, 0, 64, 256);
    }
    for (let i = 0; i < 2400; i++) {
      const gx = Math.random() * 256, gy = Math.random() * 256;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(130,210,105,0.22)' : 'rgba(28,72,26,0.2)';
      ctx.fillRect(gx, gy, 2, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Main Playground (প্রধান খেলার মাঠ — lush mown striped grass)
  const pgGroup = new THREE.Group();
  pgGroup.position.set(60, 0.06, 68); // 3 = playground, east of the drive
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(62, 44),
    new THREE.MeshStandardMaterial({ map: makePlaygroundGrassTex(3, 2), roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  turf.rotation.x = -Math.PI / 2; turf.receiveShadow = true;
  pgGroup.add(turf);
  // Field boundary lines
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
  const lTop = new THREE.Mesh(new THREE.PlaneGeometry(54, 0.35), lineMat); lTop.rotation.x = -Math.PI / 2; lTop.position.set(0, 0.03, -19);
  const lBot = lTop.clone(); lBot.position.z = 19;
  const lLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 38.35), lineMat); lLeft.rotation.x = -Math.PI / 2; lLeft.position.set(-27, 0.03, 0);
  const lRight = lLeft.clone(); lRight.position.x = 27;
  const midLine = lLeft.clone(); midLine.position.x = 0;
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.5, 32), lineMat);
  centerCircle.rotation.x = -Math.PI / 2; centerCircle.position.y = 0.03;
  // Cricket pitch
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshStandardMaterial({ color: 0xc2a878, roughness: 0.95 }));
  pitch.rotation.x = -Math.PI / 2; pitch.position.y = 0.02;
  pgGroup.add(lTop, lBot, lLeft, lRight, midLine, centerCircle, pitch);
  // Goalposts
  [-27, 27].forEach((gx) => {
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.8, 8), whiteMat); p1.position.set(gx, 1.4, -3.5);
    const p2 = p1.clone(); p2.position.z = 3.5;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.2, 8), whiteMat);
    bar.rotation.x = Math.PI / 2; bar.position.set(gx, 2.8, 0);
    pgGroup.add(p1, p2, bar);
  });
  // Field sign (brown muddy patches replaced with full lush green grass)
  const pgSign = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.7),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('৩ · খেলার মাঠ', '', '#14532d', '#ffffff', 480, 80) }));
  pgSign.position.set(-26, 2.2, 20); pgSign.rotation.y = Math.PI;
  pgGroup.add(pgSign);
  scene.add(pgGroup);

  // Hostels: Surma Chhatrabas, Adarsha Chhatrabas, Girls' Hostel
  (function buildSurmaHostel() {
    const g = new THREE.Group();
    g.position.set(104.0, 0, -136.0); // 11 = Surma Chhatrabas right at the NE corner of the pond, inside east boundary
    g.rotation.y = -0.32; // slightly angled toward the pond's NE corner diagonal
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(32, 0.9, 21), concreteGreyMat);
    plinth.position.y = 0.45; plinth.receiveShadow = true;
    g.add(plinth);
    // Stepped modernist massing: blocks of 4-5 storeys at varied heights/depths
    const masses = [
      [-10.5, 0, 10, 18, 17.5], [-3, 1.2, 9, 15.5, 19.5], [4.5, 0, 9, 18, 18.2],
      [11.5, 1.6, 7, 14.5, 15.8], [0, -3.5, 26, 9, 13.5]
    ];
    masses.forEach(([mx, mz, mw, md, mh]) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), brickMat);
      body.position.set(mx, 0.9 + mh / 2, mz);
      body.castShadow = true; body.receiveShadow = true;
      g.add(body);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(mw + 0.9, 0.45, md + 0.9), brickDarkMat);
      roof.position.set(mx, 0.9 + mh + 0.22, mz);
      g.add(roof);
    });
    // Rooftop structures (stair/lift rooms) like the photo
    [[-7, -2, 6, 5, 2.6], [5, -3, 7, 5.5, 2.2], [12, 0, 4.5, 4, 1.8]].forEach(([rx, rz, rw, rd, rh], i) => {
      const topY = [20.4, 19.1, 16.7][i];
      const hut = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), brickSoftMat);
      hut.position.set(rx, topY + rh / 2, rz); hut.castShadow = true;
      const hutRoof = new THREE.Mesh(new THREE.BoxGeometry(rw + 1.4, 0.35, rd + 1.4), concreteMat);
      hutRoof.position.set(rx, topY + rh + 0.18, rz);
      g.add(hut, hutRoof);
    });
    // Recessed balcony/window bays on the pond-facing (south) front
    const bayDark = new THREE.MeshStandardMaterial({ color: 0x2b1d18, roughness: 0.9 });
    [-11, -4, 3, 10].forEach(bx => {
      for (let f = 0; f < 4; f++) {
        const by = 3.4 + f * 4.1;
        const bay = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.1, 0.5), bayDark);
        bay.position.set(bx, by, 9.15);
        g.add(bay);
        const bayWin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.2), windowMat);
        bayWin.position.set(bx, by + 0.15, 9.44);
        g.add(bayWin);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.32, 1.15), concreteMat);
        slab.position.set(bx, by - 1.72, 9.35);
        g.add(slab);
      }
    });
    // Name on the side (west) wall, as in the photo
    const sideSign = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.3),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('১১ · সুরমা ছাত্রাবাস', 'SURMA CHHATRABAS', '#7d2e20', '#ffffff', 640, 110) }));
    sideSign.position.set(-15.65, 8.5, 0); sideSign.rotation.y = -Math.PI / 2;
    g.add(sideSign);
    const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.9),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('সুরমা ছাত্রাবাস', '', '#7d2e20', '#ffffff', 560, 88) }));
    frontSign.position.set(0, 18.6, 9.35);
    g.add(frontSign);
    scene.add(g);
  })();
  buildModernBlock({ x: -72, z: -124, w: 34, d: 14, floors: 3, floorH: 3.7, mat: whiteMat, label: 'আদর্শ ছাত্রাবাস' });
  // Girls' Hostel (গার্লস হোস্টেল) — at the spot marked "2" (user):
  // south of the Computer Building (C, moved right), west of the pond,
  // beside the straight Gate-2 road (Shahid Minar now at the pond's
  // south-west corner road junction).
  // FRONT FACES THE POND (user): the whole block is turned 90° so its
  // long front facade (portico, name sign, gate) faces EAST across the
  // straight road to the pond; the long axis now runs north-south.
  (function buildGirlsHostel() {
    const girlsMat = new THREE.MeshStandardMaterial({ color: 0xf3d9cf, roughness: 0.85 });
    const g = buildModernBlock({ x: -6, z: -116, w: 22, d: 13, floors: 2, floorH: 3.5, mat: girlsMat, label: 'গার্লস হোস্টেল' });
    g.rotation.y = Math.PI / 2; // local front (+z) -> east (+x), toward the pond
    const portico = new THREE.Mesh(new THREE.BoxGeometry(8.0, 3.4, 2.6), whiteMat);
    portico.position.set(0, 1.7, 7.6); portico.castShadow = true; portico.receiveShadow = true;
    g.add(portico);
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.36, 3.4), brickSoftMat);
    porticoRoof.position.set(0, 3.58, 7.6); porticoRoof.castShadow = true;
    g.add(porticoRoof);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x4a2c2a, roughness: 0.7 }));
    door.position.set(0, 1.48, 8.93);
    g.add(door);
    const ghSign = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.55),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('গার্লস হোস্টেল', 'GIRLS HOSTEL · ছাত্রী হোস্টেল', '#8a3b4a', '#ffffff', 600, 96) }));
    ghSign.position.set(0, 6.95, 7.38);
    g.add(ghSign);
    function ghWall(w, d, x, z) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, d), concreteMat);
      wall.position.set(x, 0.55, z); wall.castShadow = true; wall.receiveShadow = true;
      g.add(wall);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.18, d + 0.16), brickSoftMat);
      cap.position.set(x, 1.18, z);
      g.add(cap);
    }
    ghWall(25.0, 0.42, 0, -9.2);
    ghWall(0.42, 18.4, -12.5, 0);
    ghWall(0.42, 18.4, 12.5, 0);
    ghWall(9.8, 0.42, -7.6, 9.2);
    ghWall(9.8, 0.42, 7.6, 9.2);
    [-2.8, 2.8].forEach(gx => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.75), brickSoftMat);
      post.position.set(gx, 1.1, 9.2); post.castShadow = true;
      g.add(post);
    });
    // Clean walkway stopping flush at the west edge of the straight road (never cuts across the road or white line!)
    const pathPond = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 3.6), walkwayMat);
    pathPond.position.set(0, 0.07, 11.0); pathPond.receiveShadow = true;
    g.add(pathPond);
  })();

  // Teachers & Staff Quarters — Muzharul Islam red-brick 4-storey blocks (real photo)
  // Solid stepped red-brick end walls, deep recessed balcony bays, rooftop stair boxes,
  // ground-floor framed openings, diagonal lawn walkway & two small red-brick utility huts.
  (function buildTeachersQuarters() {
    const qBrick = new THREE.MeshStandardMaterial({ color: 0xb15c42, roughness: 0.92 });
    const qBrickDark = new THREE.MeshStandardMaterial({ color: 0x8f442f, roughness: 0.94 });
    const qBayDark = new THREE.MeshStandardMaterial({ color: 0x241a16, roughness: 0.92 });
    const qConc = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, roughness: 0.85 });
    const qRail = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.78 });

    function buildQuarterBlock(qx, qz, qw, qd, rotY = 0) {
      const g = new THREE.Group();
      g.position.set(qx, 0, qz);
      g.rotation.y = rotY;
      const h = 14.4;
      // Core mass
      const core = new THREE.Mesh(new THREE.BoxGeometry(qw, h, qd), qBrick);
      core.position.y = h / 2; core.castShadow = true; core.receiveShadow = true;
      g.add(core);
      // Solid stepped vertical red-brick end walls (windowless faces matching real photo)
      [-qw / 2 + 0.1, qw / 2 - 0.1].forEach(ex => {
        const massA = new THREE.Mesh(new THREE.BoxGeometry(1.4, h + 0.2, qd * 0.56), qBrick);
        massA.position.set(ex, h / 2 + 0.1, -qd * 0.23); massA.castShadow = true; massA.receiveShadow = true;
        const massB = new THREE.Mesh(new THREE.BoxGeometry(1.8, h + 0.2, qd * 0.48), qBrickDark);
        massB.position.set(ex, h / 2 + 0.1, qd * 0.27); massB.castShadow = true; massB.receiveShadow = true;
        g.add(massA, massB);
        // Ground-floor recessed pale-framed opening at base of brick end wall
        const gfFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 3.0), qConc);
        gfFrame.position.set(ex + (ex > 0 ? 0.92 : -0.92), 1.35, qd * 0.27);
        const gfOpen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.85, 2.55), qBayDark);
        gfOpen.position.set(ex + (ex > 0 ? 0.93 : -0.93), 1.3, qd * 0.27);
        g.add(gfFrame, gfOpen);
      });
      // Deep recessed 4-storey balcony / stairwell bays along the front & back long faces
      [qd / 2 + 0.08, -qd / 2 - 0.08].forEach(fz => {
        const dir = fz > 0 ? 1 : -1;
        for (let bx = -qw / 2 + 5.2; bx <= qw / 2 - 4.8; bx += 7.4) {
          // Dark recessed bay slot
          const recess = new THREE.Mesh(new THREE.BoxGeometry(4.4, h - 1.2, 0.5), qBayDark);
          recess.position.set(bx, h / 2 - 0.2, fz);
          g.add(recess);
          // Brick dividing piers flanking each bay
          [-2.45, 2.45].forEach(px => {
            const pier = new THREE.Mesh(new THREE.BoxGeometry(0.95, h + 0.15, 1.05), qBrickDark);
            pier.position.set(bx + px, h / 2, fz + dir * 0.25); pier.castShadow = true;
            g.add(pier);
          });
          // Floor slabs + slim balcony railings across all 4 storeys
          for (let fl = 0; fl < 4; fl++) {
            const fy = 0.8 + fl * 3.45;
            const slab = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 0.95), qConc);
            slab.position.set(bx, fy, fz + dir * 0.22);
            const rail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 0.12), qRail);
            rail.position.set(bx, fy + 1.05, fz + dir * 0.55);
            g.add(slab, rail);
          }
        }
      });
      // Flat brick parapet roof + small rooftop stairwell head box
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(qw + 1.6, 0.75, qd + 1.2), qBrickDark);
      parapet.position.y = h + 0.35; parapet.castShadow = true;
      const stairHead = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 4.2), qConc);
      stairHead.position.set(-qw * 0.22, h + 1.45, -qd * 0.12); stairHead.castShadow = true;
      g.add(parapet, stairHead);
      scene.add(g);
    }

    // Row of iconic red-brick Teachers' Quarters blocks behind/west of the Water Tank
    buildQuarterBlock(-76, -88, 30, 14);
    buildQuarterBlock(-76, -67, 30, 14);
    buildQuarterBlock(-78, -45, 28, 14);
    // Additional Teachers' Quarters filling the green lawn between the west road & Water Tank Tower (user)
    buildQuarterBlock(-20, -51, 26, 13);
    buildQuarterBlock(-22, -84, 24, 13);
    buildModernBlock({ x: -104, z: -36, w: 16, d: 26, floors: 2, floorH: 3.5, mat: concreteMat, label: 'কর্মচারী কোয়ার্টার' });

    // Diagonal/straight concrete walkway across the green lawn in front of the quarters (real photo)
    const qPath = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 62), qConc);
    qPath.position.set(-57, 0.06, -67); qPath.rotation.y = 0.08; qPath.receiveShadow = true;
    scene.add(qPath);

    // Small low red-brick pump/guard house on the lawn foreground (real photo left)
    const hut = new THREE.Group();
    hut.position.set(-50, 0, -76);
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.0, 4.0), qBrick);
    hBody.position.y = 1.5; hBody.castShadow = true; hBody.receiveShadow = true;
    const hRoof = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.38, 4.7), qBrickDark);
    hRoof.position.y = 3.15; hRoof.castShadow = true;
    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.18), qBayDark);
    hDoor.position.set(1.2, 1.0, 2.02);
    hut.add(hBody, hRoof, hDoor);
    scene.add(hut);

    // Taller narrow red-brick utility/sub-structure box on the lawn (real photo right)
    const util = new THREE.Group();
    util.position.set(-56, 0, -52);
    const uBody = new THREE.Mesh(new THREE.BoxGeometry(6.2, 6.8, 5.4), qBrick);
    uBody.position.y = 3.4; uBody.castShadow = true; uBody.receiveShadow = true;
    const uTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 3.2), qBrickDark);
    uTop.position.set(1.2, 7.6, -0.6); uTop.castShadow = true;
    const uCap = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.3, 5.8), qConc);
    uCap.position.y = 6.95;
    const uWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 1.4), qBayDark);
    uWin.position.set(3.12, 2.1, 1.0);
    util.add(uBody, uTop, uCap, uWin);
    scene.add(util);
  })();
  (function buildPrimarySchool() {
    const g = new THREE.Group();
    g.position.set(114, 0, 58); // pink primary school beyond the playground
    const body = new THREE.Mesh(new THREE.BoxGeometry(15, 4.2, 38),
      new THREE.MeshStandardMaterial({ color: 0xe3a7ad, roughness: 0.88 }));
    body.position.y = 2.1; body.castShadow = true; body.receiveShadow = true;
    g.add(body);
    // Rusty pitched roof
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-9.5, 0); roofShape.lineTo(9.5, 0); roofShape.lineTo(0, 3.6); roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 40, bevelEnabled: false });
    const roof = new THREE.Mesh(roofGeo,
      new THREE.MeshStandardMaterial({ color: 0x8a5a48, roughness: 0.95 }));
    roof.position.set(0, 4.2, -20); roof.castShadow = true;
    g.add(roof);
    // Veranda columns facing the field (west)
    for (let vz = -17; vz <= 17; vz += 4.25) {
      const vcol = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.9, 8), whiteMat);
      vcol.position.set(-8.6, 1.95, vz);
      g.add(vcol);
      const vwin = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), windowMat);
      vwin.position.set(-7.56, 2.2, vz + 2); vwin.rotation.y = -Math.PI / 2;
      g.add(vwin);
    }
    const verandaRoof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 39),
      new THREE.MeshStandardMaterial({ color: 0x9a6a52, roughness: 0.95 }));
    verandaRoof.position.set(-8.8, 4.05, 0); verandaRoof.rotation.z = 0.18;
    g.add(verandaRoof);
    const psSign = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.7),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('প্রাইমারি স্কুল', '', '#8a3b4a', '#ffffff', 500, 80) }));
    psSign.position.set(-8.75, 3.35, 0); psSign.rotation.y = -Math.PI / 2;
    g.add(psSign);
    scene.add(g);
  })();

  // Surrounding context from the map: Technical School south across the road,
  // Sports/Fitness Heaven south-east, Khojarkhola school south-west outside,
  // dense residential blocks west.
  buildModernBlock({ x: -162, z: 62, w: 44, d: 20, floors: 3, floorH: 3.8, mat: brickSoftMat, label: 'সিলেট টেকনিক্যাল স্কুল অ্যান্ড কলেজ' });
  // Removed boxed Khojarkhola primary school (x=138, z=-30); Power Sub-station moved into this area inside the east boundary.
  // West of the curved bridge road the map is mostly green/tree cover —
  // no invented residential blocks there (user correction 2026-12-29).
  const houseMats = [concreteMat, brickSoftMat, whiteMat, concreteGreyMat];
  let houseSeed = 7;
  const rnd = () => { houseSeed = (houseSeed * 16807) % 2147483647; return houseSeed / 2147483647; };
  // Dense housing east / south-east (Khojarkhola side) — strictly outside expanded east boundary
  for (let i = 0; i < 34; i++) {
    const hx = 154 + rnd() * 62, hz = -95 + rnd() * 185;
    const hw = 10 + rnd() * 8, hd = 9 + rnd() * 7, hh = 3.5 + rnd() * 5;
    const house = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), houseMats[(i + 1) % 4]);
    house.position.set(hx, hh / 2, hz);
    house.castShadow = true;
    scene.add(house);
  }

  // =========================================================================
  // 10B. USER'S NUMBERED PLACES: 2 OLD HALL, PANA, 4 REGIONAL OFFICE, 5 RAILWAY
  // =========================================================================
  // West side between Technical Road and the railway, per the user's
  // satellite map: curved bridge road on the far west, then OPEN GREEN
  // FIELD — only a small L-shaped building at its north-west corner and
  // the U-shaped old hall (2) at the south-west. No other blocks.
  addGroundPolygon(
    [[-84, 93], [-102, 82], [-110, 56], [-113, 20], [-114, 3], [4, 3], [4, 93]],
    0.05, new THREE.MeshStandardMaterial({ color: 0x5d8a4a, roughness: 0.96 }));
  // Mottled worn patches on the open field, as in the satellite view
  [[-96, 30, 26, 18], [-88, 70, 26, 14], [-30, 14, 22, 10]].forEach(([px, pz, pw, pd]) => {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd),
      new THREE.MeshStandardMaterial({ color: 0x6f9455, roughness: 0.97 }));
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(px, 0.07, pz);
    patch.receiveShadow = true;
    scene.add(patch);
  });
  // Small L-shaped building at the field's north-west corner (satellite):
  // low weathered block, brown roof; name not legible on the map.
  const lBldg = new THREE.Group();
  lBldg.position.set(-58, 0, 10);
  const lMat = new THREE.MeshStandardMaterial({ color: 0xb3a58c, roughness: 0.92 });
  const lRoofMat = new THREE.MeshStandardMaterial({ color: 0x6e5a44, roughness: 0.95 });
  [[0, 0, 30, 9], [-10.5, 3.5, 9, 16]].forEach(([wx, wz, ww, wd]) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(ww, 4.6, wd), lMat);
    wing.position.set(wx, 2.3, wz); wing.castShadow = true; wing.receiveShadow = true;
    lBldg.add(wing);
    const wRoof = new THREE.Mesh(new THREE.BoxGeometry(ww + 1.1, 0.45, wd + 1.1), lRoofMat);
    wRoof.position.set(wx, 4.85, wz); wRoof.castShadow = true;
    lBldg.add(wRoof);
  });
  for (let wx = -12; wx <= 12; wx += 6) {
    const lWin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), windowMat);
    lWin.position.set(wx, 2.3, 4.56);
    lBldg.add(lWin);
  }
  scene.add(lBldg);
  // Narrow light path from the L building east to the entrance drive
  addRoad(-24, 12, 58, 2.6, walkwayMat, 0.09);

  // 2 = Old hall (পুরাতন হল) — U-shaped old building west of the drive,
  // wings on the north, west and south, courtyard OPENING EAST toward
  // the entrance road, as in the user's Google Maps satellite photo
  const oldHall = new THREE.Group();
  oldHall.position.set(-40, 0, 76);
  const ohMat = new THREE.MeshStandardMaterial({ color: 0xb8a88e, roughness: 0.92 });
  const ohRoofMat = new THREE.MeshStandardMaterial({ color: 0x7a6a55, roughness: 0.95 });
  [[0, -13, 66, 11], [0, 13, 66, 11], [-28, 0, 11, 37]].forEach(([wx, wz, ww, wd]) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(ww, 6.4, wd), ohMat);
    wing.position.set(wx, 3.2, wz); wing.castShadow = true; wing.receiveShadow = true;
    oldHall.add(wing);
    const wRoof = new THREE.Mesh(new THREE.BoxGeometry(ww + 1.2, 0.5, wd + 1.2), ohRoofMat);
    wRoof.position.set(wx, 6.65, wz); wRoof.castShadow = true;
    oldHall.add(wRoof);
  });
  // Dark courtyard inside the U, opening east to the entrance road
  const ohCourt = new THREE.Mesh(new THREE.PlaneGeometry(46, 15),
    new THREE.MeshStandardMaterial({ color: 0x3d4a38, roughness: 0.95 }));
  ohCourt.rotation.x = -Math.PI / 2; ohCourt.position.set(8, 0.22, 0);
  oldHall.add(ohCourt);
  // Inner courtyard doors & windows (clearly visible inside the U on ALL 3 wings!)
  const ohDoorMat = new THREE.MeshStandardMaterial({ color: 0x4a3324, roughness: 0.78 });
  const ohFrameMat = new THREE.MeshStandardMaterial({ color: 0xdfd6c5, roughness: 0.85 });
  const ohWinDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e2c33, roughness: 0.45 });
  function addOhDoor(x, z, rotY) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.0, 0.14), ohFrameMat);
    f.position.set(x, 1.5, z); f.rotation.y = rotY;
    const d = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.75, 0.18), ohDoorMat);
    d.position.set(x, 1.38, z); d.rotation.y = rotY;
    oldHall.add(f, d);
  }
  function addOhWin(x, y, z, rotY, w = 2.0, h = 1.6) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.28, 0.14), ohFrameMat);
    f.position.set(x, y, z); f.rotation.y = rotY;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), ohWinDarkMat);
    pane.position.set(x, y, z); pane.rotation.y = rotY;
    oldHall.add(f, pane);
  }
  // North & South courtyard inner walls (z = -7.45 & z = +7.45): alternating doors + windows on ground floor, windows on 1st floor
  for (let wx = -18; wx <= 28; wx += 7.5) {
    const isDoor = Math.abs(Math.round((wx + 18) / 7.5)) % 2 === 0;
    if (isDoor) {
      addOhDoor(wx, -7.45, 0);          // North inner face (faces +z into courtyard)
      addOhDoor(wx, 7.45, Math.PI);     // South inner face (faces -z into courtyard)
    } else {
      addOhWin(wx, 2.2, -7.45, 0);
      addOhWin(wx, 2.2, 7.45, Math.PI);
    }
    // Upper floor windows facing courtyard
    addOhWin(wx, 4.75, -7.45, 0);
    addOhWin(wx, 4.75, 7.45, Math.PI);
  }
  // West courtyard inner wall (x = -22.45, facing east into courtyard)
  [-4.5, 0, 4.5].forEach((wz, idx) => {
    if (idx === 1) addOhDoor(-22.45, wz, Math.PI / 2);
    else addOhWin(-22.45, 2.2, wz, Math.PI / 2, 1.9, 1.55);
    addOhWin(-22.45, 4.75, wz, Math.PI / 2, 1.9, 1.55);
  });
  // Outer walls: ONLY a few sparse weathered windows (as requested!)
  [-18, 0, 18].forEach(wx => {
    addOhWin(wx, 3.6, 18.56, 0, 2.1, 1.5);          // Outer south wall (3 windows)
    addOhWin(wx, 3.6, -18.56, Math.PI, 2.1, 1.5);   // Outer north wall (3 windows)
  });
  [-10, 10].forEach(wz => {
    addOhWin(-33.56, 3.6, wz, -Math.PI / 2, 2.0, 1.5); // Outer west wall (2 windows)
  });
  const ohSign = new THREE.Mesh(new THREE.PlaneGeometry(15, 1.9),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('২ · পুরাতন হল', '', '#5b4632', '#fff7ed', 520, 84) }));
  ohSign.position.set(0, 5.4, 18.62);
  oldHall.add(ohSign);
  scene.add(oldHall);

  // Vision Library and Stationery (ভিশন লাইব্রেরি অ্যান্ড স্টেশনারি) — user's red-marked spot
  // directly west of the main drive, opposite Building 4 & Canteen, right south of the railway!
  (function buildVisionLibrary() {
    const g = new THREE.Group();
    g.position.set(-7.5, 0, 12.0);
    g.rotation.y = Math.PI; // front (+z) faces north (-z) directly toward the railway line!
    g.scale.setScalar(0.52); // compact half-size library & stationery shop
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.78 });
    const trimBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 });
    const trimRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.45, 13.6), concreteGreyMat);
    plinth.position.y = 0.22; plinth.receiveShadow = true;
    const body = new THREE.Mesh(new THREE.BoxGeometry(18.0, 5.2, 11.4), wallMat);
    body.position.y = 3.0; body.castShadow = true; body.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(19.0, 0.45, 12.6), roofSlabMat);
    roof.position.y = 5.8; roof.castShadow = true;
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(19.1, 0.55, 12.7), trimBlue);
    parapet.position.y = 6.2;
    g.add(plinth, body, roof, parapet);
    // Glass display windows + central double glass door facing the railway line (zero Z-fighting!)
    [-5.6, 5.6].forEach(wx => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(4.7, 3.0, 0.12), trimBlue);
      frame.position.set(wx, 2.55, 5.68);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.7), windowMat);
      win.position.set(wx, 2.55, 5.82); // cleanly in front of frame front face (5.74)
      g.add(frame, win);
    });
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 0.18), trimRed);
    doorFrame.position.set(0, 2.25, 5.68);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3), windowMat);
    door.position.set(0, 2.2, 5.84);
    g.add(doorFrame, door);
    // Projecting front shop awning canopy (lowered slightly so signboard is 100% readable)
    const awning = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.22, 3.1), trimBlue);
    awning.position.set(0, 4.02, 7.0); awning.rotation.x = 0.22; awning.castShadow = true;
    g.add(awning);
    // Prominent signboard
    const vlSign = new THREE.Mesh(new THREE.PlaneGeometry(16.4, 1.55),
      new THREE.MeshBasicMaterial({ map: makeSignTexture('Vision Library and Stationery', 'ভিশন লাইব্রেরি অ্যান্ড স্টেশনারি', '#1e3a8a', '#ffffff', 720, 96, '#fde68a') }));
    vlSign.position.set(0, 5.18, 5.92);
    g.add(vlSign);
    // Brick apron walkway connecting front door straight to the main drive (east)
    const apron = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.14, 12.2), walkwayMat);
    apron.position.set(0, 0.07, 11.4); apron.receiveShadow = true;
    g.add(apron);
    scene.add(g);
  })();

  // Grass field beside the old hall — like a field, ONLY grass (user):
  // no pana/water-hyacinth, no water. Mown stripes + grass tufts.
  const grassFieldTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#5f9448' : '#6da354';
      g.fillRect(i * 32, 0, 32, 128);
    }
    for (let i = 0; i < 1400; i++) {
      const gr = 105 + Math.floor(Math.random() * 55);
      g.fillStyle = `rgb(${60 + Math.floor(Math.random() * 30)}, ${gr}, ${45 + Math.floor(Math.random() * 22)})`;
      g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2 + Math.random() * 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(0.045, 0.045);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  addGroundPolygon(
    [[-72, 25], [-64, 20], [-16, 20], [-8, 26], [-8, 51], [-16, 56], [-64, 56], [-72, 50]],
    0.09, new THREE.MeshStandardMaterial({ map: grassFieldTex, roughness: 0.96 }));
  const tuftMats = [0x4a7c3a, 0x5c8f45, 0x6da354].map(c =>
    new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
  let tuftSeed = 13;
  const trnd2 = () => { tuftSeed = (tuftSeed * 16807) % 2147483647; return tuftSeed / 2147483647; };
  for (let i = 0; i < 110; i++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.55 + trnd2() * 0.7, 0.55 + trnd2() * 0.6, 7),
      tuftMats[i % 3]);
    tuft.position.set(-68 + trnd2() * 56, 0.32, 24 + trnd2() * 28);
    scene.add(tuft);
  }
  // Grass field signboard mounted on two clean posts slightly clear of Old Hall wall (zero Z-fighting!)
  const grassSign = new THREE.Mesh(new THREE.PlaneGeometry(15, 1.85),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('ঘাসের মাঠ', 'মাঠের মতো — শুধু ঘাস', '#2e5d33', '#e7f6df', 560, 92) }));
  grassSign.position.set(-20, 2.1, 54.0); grassSign.rotation.y = Math.PI;
  [-25.5, -14.5].forEach(px => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.0, 8), metalMat);
    p.position.set(px, 1.0, 54.12);
    scene.add(p);
  });
  scene.add(grassSign);

  // 4 = Academic/office building named as written above it on the map:
  // কারিগরি আঞ্চলিক কার্যালয় (Government office), north of the playground.
  // Rebuilt from the user's photos: long white/light-blue 3-storey front
  // facing the entrance drive (west), brown vertical strips between dark
  // window bays, tall white columns forming a deep central portico with a
  // red-tiled porch, pale green flat roof with parapet + rooftop room,
  // red-brick south end wall. Per the user: the building comes right
  // forward to the road — no gap and no trees in front, just a small
  // white arched gate then the building; long big canteen on its left
  // with a good gap between, playground to the south/right.
  const regional = new THREE.Group();
  regional.position.set(27, 0, 29); // gate stays anchored at world x=15.7; building pushed +7m back (east)
  const regBldg = new THREE.Group();
  regBldg.position.set(7.0, 0, 0);
  regional.add(regBldg);
  const regWallMat = new THREE.MeshStandardMaterial({ color: 0xe4edf1, roughness: 0.78 });
  const regBandMat = new THREE.MeshStandardMaterial({ color: 0xc3d5de, roughness: 0.8 });
  const regStripMat = new THREE.MeshStandardMaterial({ color: 0x95573f, roughness: 0.88 });
  const regRoofMat = new THREE.MeshStandardMaterial({ color: 0xa9cbb6, roughness: 0.85 });
  const regDarkMat = new THREE.MeshStandardMaterial({ color: 0x27333d, roughness: 0.9 });
  const regHedgeMat = new THREE.MeshStandardMaterial({ color: 0x2e6b34, roughness: 0.95 });
  function regBox(w, h, d, mat, x, y, z, target = regional) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    target.add(m); return m;
  }
  const bBox = (w, h, d, mat, x, y, z) => regBox(w, h, d, mat, x, y, z, regBldg);
  // Plinth + main body (3 storeys) — pushed +7m back inside regBldg
  bBox(17.8, 0.75, 25.8, concreteGreyMat, 0, 0.38, 0);
  bBox(16, 11.4, 24, regWallMat, 0, 6.45, 0);
  // Floor bands + cornice + pale green roof with parapet
  [4.55, 8.35].forEach(by => bBox(16.35, 0.38, 24.35, regBandMat, 0, by, 0));
  bBox(17.1, 0.62, 25.1, whiteMat, 0, 12.42, 0);
  bBox(16.7, 0.34, 24.7, regRoofMat, 0, 12.9, 0);
  [[-8.15, 0, 0.45, 24.7], [8.15, 0, 0.45, 24.7], [0, -12.15, 16.7, 0.45], [0, 12.15, 16.7, 0.45]]
    .forEach(([px, pz, pw, pd]) => bBox(pw, 0.85, pd, whiteMat, px, 13.45, pz));
  // Rooftop room, black water tank and AC boxes (as in the photo)
  bBox(7, 2.5, 8.5, whiteMat, 2.6, 14.3, -5.5);
  bBox(7.8, 0.35, 9.3, concreteGreyMat, 2.6, 15.72, -5.5);
  const regTank = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.1, 18),
    new THREE.MeshStandardMaterial({ color: 0x22282e, roughness: 0.7 }));
  regTank.position.set(-3.4, 14.1, 7.6); regTank.castShadow = true;
  regBldg.add(regTank);
  [[-4.5, -8.5], [4.8, 3.5], [-1.5, 10]].forEach(([ax, az]) =>
    bBox(1.7, 1.0, 1.1, concreteGreyMat, ax, 13.55, az));
  // Name board on the roof parapet, facing the drive
  const regSign = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 1.85),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('৪ · কারিগরি আঞ্চলিক কার্যালয়', 'Government office', '#2e5a74', '#ffffff', 760, 104) }));
  regSign.position.set(-8.54, 14.15, 0); regSign.rotation.y = -Math.PI / 2;
  regBldg.add(regSign);
  bBox(0.3, 2.1, 15, whiteMat, -8.3, 14.1, 0);

  // Front (west) facade: brown vertical strips + dark window bays
  const bayZ = [-10, -6.7, -3.3, 0, 3.3, 6.7, 10];
  [-11.65, -8.35, -5, -1.65, 1.65, 5, 8.35, 11.65].forEach(sz =>
    bBox(0.4, 11.4, 0.95, regStripMat, -8.12, 6.45, sz));
  function regWindow(x, y, z, rotY, w = 2.05, h = 1.95) {
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.34, h + 0.34), whiteMat);
    frame.position.set(x, y, z); frame.rotation.y = rotY;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), windowMat);
    const off = 0.07;
    glass.position.set(x + Math.sin(rotY) * off, y, z + Math.cos(rotY) * off);
    glass.rotation.y = rotY;
    const mullion = new THREE.Mesh(new THREE.PlaneGeometry(0.09, h), whiteMat);
    mullion.position.set(x + Math.sin(rotY) * (off + 0.02), y, z + Math.cos(rotY) * (off + 0.02));
    mullion.rotation.y = rotY;
    regBldg.add(frame, glass, mullion);
  }
  [2.75, 6.55, 10.35].forEach((wy, f) => {
    bayZ.forEach(bz => {
      if (bz === 0 && f < 2) return; // deep portico opening
      regWindow(-8.28, wy, bz, -Math.PI / 2);
    });
  });
  // Deep central portico: recessed dark entrance, red-tiled porch,
  // four tall white columns carrying the top slab (photo)
  bBox(0.6, 7.7, 6.4, regDarkMat, -8.05, 4.55, 0);
  const regDoor = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), windowMat);
  regDoor.position.set(-8.42, 2.55, 0); regDoor.rotation.y = -Math.PI / 2;
  regBldg.add(regDoor);
  bBox(0.18, 3.7, 0.16, whiteMat, -8.45, 2.55, 0);
  const regDoorSign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.95),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('কারিগরি আঞ্চলিক কার্যালয়', '', '#2e5a74', '#ffffff', 640, 84) }));
  regDoorSign.position.set(-8.42, 5.15, 0); regDoorSign.rotation.y = -Math.PI / 2;
  regBldg.add(regDoorSign);
  bBox(2.8, 0.28, 11.6, new THREE.MeshStandardMaterial({ color: 0xb5533c, roughness: 0.85 }), -9.4, 0.88, 0);
  bBox(0.7, 0.35, 6.5, concreteGreyMat, -10.9, 0.18, 0); // step onto courtyard
  [-4.9, -1.65, 1.65, 4.9].forEach(cz => {
    bBox(0.85, 11.4, 0.85, whiteMat, -10.85, 6.45, cz);
    bBox(1.15, 0.5, 1.15, regBandMat, -10.85, 12.0, cz);   // capital
    bBox(1.15, 0.65, 1.15, regBandMat, -10.85, 1.05, cz);  // base
  });
  bBox(3.6, 0.6, 11.9, whiteMat, -9.55, 12.42, 0); // portico top slab
  // South end wall: full red brick with a few windows (photo)
  bBox(16.5, 11.4, 0.65, brickMat, 0, 6.45, 12.12);
  [2.75, 6.55, 10.35].forEach(wy => [-4.6, 0, 4.6].forEach(wx =>
    regWindow(wx, wy, 12.5, 0, 1.8, 1.8)));
  // North end wall (toward the canteen) + east back facade
  [-4.6, 0, 4.6].forEach(wx => [2.75, 6.55, 10.35].forEach(wy =>
    regWindow(wx, wy, -12.12, Math.PI, 1.8, 1.8)));
  [-11.65, 11.65].forEach(sz => bBox(0.4, 11.4, 0.95, regStripMat, 8.12, 6.45, sz));
  [2.75, 6.55, 10.35].forEach(wy => bayZ.forEach(bz =>
    regWindow(8.28, wy, bz, Math.PI / 2)));
  bBox(0.5, 3.4, 2.2, regDarkMat, 8.15, 2.4, 0); // back door

  // Expanded front courtyard between the original gate (x=-11.3) and pushed-back building portico (x=-3.85)
  const regLawn = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 26.5),
    new THREE.MeshStandardMaterial({ color: 0x4e7d43, roughness: 0.96 }));
  regLawn.rotation.x = -Math.PI / 2; regLawn.position.set(-6.2, 0.1, 0);
  regLawn.receiveShadow = true;
  regional.add(regLawn);
  regBox(8.2, 0.16, 3.6, walkwayMat, -7.4, 0.16, 0); // straight paved walk from gate to portico
  [-8.6, 8.6].forEach(hz => {
    regBox(0.9, 0.95, 6.5, regHedgeMat, -9.2, 0.55, hz);
  });
  const regFlowerMats = [0xd6336c, 0xe754a8, 0xf59e0b].map(c =>
    new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  [-6.2, 6.2].forEach((fz, fi) => {
    regBox(1.8, 0.4, 2.2, new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.95 }), -8.6, 0.28, fz);
    for (let i = 0; i < 6; i++) {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.34, 9, 7), regFlowerMats[(i + fi) % 3]);
      bloom.position.set(-9.2 + (i % 3) * 0.6, 0.68, fz - 0.55 + Math.floor(i / 3) * 1.1);
      regional.add(bloom);
    }
  });
  // Boundary wall (stays at original x=-11.3) with extended side walls reaching back to the building!
  const regWallMat2 = new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.9 });
  [[-11.3, -7.9, 0.55, 10.6], [-11.3, 7.9, 0.55, 10.6],
  [-6.2, -13.2, 10.4, 0.55], [-6.2, 13.2, 10.4, 0.55]].forEach(([wx, wz, ww, wd]) => {
    regBox(ww, 1.95, wd, regWallMat2, wx, 0.98, wz);
    regBox(ww + 0.22, 0.24, wd + 0.22, concreteGreyMat, wx, 2.06, wz);
  });
  [-13.2, -2.6, 2.6, 13.2].forEach(pz => regBox(0.95, 2.6, 0.95, whiteMat, -11.3, 1.3, pz));
  [-2.6, 2.6].forEach(gz => {
    regBox(1.0, 3.6, 1.0, whiteMat, -11.3, 1.8, gz);
    regBox(1.3, 0.4, 1.3, regBandMat, -11.3, 3.75, gz);
  });
  const regArch = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.36, 10, 24, Math.PI), whiteMat);
  regArch.rotation.y = Math.PI / 2;
  regArch.position.set(-11.3, 3.9, 0); regArch.castShadow = true;
  regional.add(regArch);
  const regGateSign = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.75),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('কারিগরি আঞ্চলিক কার্যালয়', '', '#2e5a74', '#ffffff', 640, 84) }));
  regGateSign.position.set(-11.85, 3.15, 0); regGateSign.rotation.y = -Math.PI / 2;
  regional.add(regGateSign);
  [-1.3, 1.3].forEach((gz, gi) => {
    const leaf = regBox(0.14, 2.2, 2.4, metalMat, -11.3, 1.2, gz);
    leaf.rotation.y = gi === 0 ? 0.85 : -0.85; // gates swung open
  });
  // Flagpole in the garden
  const regPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 8.6, 8), metalMat);
  regPole.position.set(-10.2, 4.3, -5.2);
  const regFlag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 2.3),
    new THREE.MeshStandardMaterial({ color: 0x006a4e, roughness: 0.8 }));
  regFlag.position.set(-10.2, 7.8, -4.0);
  const regFlagDot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 16), redAccentMat);
  regFlagDot.rotation.z = Math.PI / 2; regFlagDot.position.set(-10.2, 7.8, -4.05);
  regional.add(regPole, regFlag, regFlagDot);
  scene.add(regional);

  // ক্যান্টিন (Canteen) — on the left (north) side of building 4, long
  // and bigger as the user asked. FLIPPED per the user: the seating
  // (paved terrace with umbrella tables), veranda, counter and sign
  // face the RAILWAY (north), not the building beside it. The local
  // geometry below is built facing +z; rotating the group 180 degrees
  // turns that front to -z (railway side), and the group sits further
  // south so the terrace lands between the canteen and the tracks.
  const canteen = new THREE.Group();
  canteen.position.set(33, 0, 11.1); // body x 19.5..46.5, z 6.8..15.4; terrace z 0.9..4.7 by the railway (ballast edge z=0.8)
  canteen.rotation.y = Math.PI; // front (veranda/seating) -> railway side
  const canWallMat = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.88 });
  const canRoofMat = new THREE.MeshStandardMaterial({ color: 0xa8503c, roughness: 0.82 });
  const canTrimMat = new THREE.MeshStandardMaterial({ color: 0x2e7d3c, roughness: 0.8 });
  function canBox(w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    canteen.add(m); return m;
  }
  canBox(27.8, 0.65, 8.6, brickMat, 0, 0.33, 0);            // brick plinth
  canBox(27, 4.0, 7.0, canWallMat, 0, 2.65, -0.4);         // long walls
  canBox(27.3, 0.5, 7.3, brickSoftMat, 0, 0.95, -0.4);     // brick base band
  [-13.2, -6.6, 0, 6.6, 13.2].forEach(px => canBox(0.7, 4.0, 0.7, brickMat, px, 2.65, 3.15));
  // Pitched tin roof: two long slabs + ridge + gable ends
  [-1, 1].forEach(side => {
    const slab = canBox(28.8, 0.22, 5.7, canRoofMat, 0, 6.0, side * 2.1 - 0.4);
    slab.rotation.x = side * 0.58;
  });
  canBox(28.9, 0.34, 0.7, brickDarkMat, 0, 7.45, -0.4);    // ridge cap
  [-13.55, 13.55].forEach(gx => {
    const gShape = new THREE.Shape();
    gShape.moveTo(-3.6, 0); gShape.lineTo(3.6, 0); gShape.lineTo(0, 2.7); gShape.closePath();
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(gShape),
      new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.88, side: THREE.DoubleSide }));
    gable.rotation.y = Math.PI / 2;
    gable.position.set(gx, 4.65, -0.4);
    canteen.add(gable);
  });
  // Long front veranda (local +z; flipped to face the railway)
  const canAwning = canBox(27.4, 0.18, 3.4, canTrimMat, 0, 4.6, 4.9);
  canAwning.rotation.x = 0.16;
  [-12.6, -6.3, 0, 6.3, 12.6].forEach(px => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.3, 8), whiteMat);
    col.position.set(px, 2.15, 6.3); col.castShadow = true;
    canteen.add(col);
  });
  canBox(27.4, 0.22, 3.6, concreteGreyMat, 0, 0.72, 5.0);  // veranda floor
  // Signboard on the veranda fascia + door + windows + serving counter
  const canSign = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 1.5),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('ক্যান্টিন', 'চা · নাস্তা · খাবার', '#14532d', '#ffffff', 680, 116) }));
  canSign.position.set(0, 4.0, 6.62);
  canteen.add(canSign);
  canBox(13.9, 1.7, 0.22, whiteMat, 0, 4.0, 6.45);
  canBox(2.4, 3.4, 0.3, regDarkMat, -9.5, 2.35, 3.15);     // door
  [-4.5, 0.5, 5.5, 10.5].forEach(wx => {
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.0), whiteMat);
    frame.position.set(wx, 2.85, 3.14);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), windowMat);
    glass.position.set(wx, 2.85, 3.2);
    canteen.add(frame, glass);
  });
  canBox(8, 0.24, 1.1, walkwayMat, 5, 1.6, 3.7);           // serving counter shelf
  // Crates + water drum by the counter
  canBox(1.1, 0.8, 1.1, walkwayMat, 12.2, 1.15, 4.2);
  canBox(0.9, 0.7, 0.9, canTrimMat, 12.1, 1.9, 4.2);
  const canDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.5, 14),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 }));
  canDrum.position.set(-12.2, 1.45, 4.2); canDrum.castShadow = true;
  canteen.add(canDrum);
  // Paved seating terrace on the railway side of the canteen (local
  // +z, flipped north), umbrella tables on it; short path to the drive
  const canTerrace = new THREE.Mesh(new THREE.BoxGeometry(28, 0.14, 3.8), walkwayMat);
  canTerrace.position.set(0, 0.07, 8.3); canTerrace.receiveShadow = true;
  canteen.add(canTerrace);
  const canPath = new THREE.Mesh(new THREE.BoxGeometry(8, 0.14, 3.4), walkwayMat);
  canPath.position.set(18, 0.07, 8.3); canPath.receiveShadow = true; // flipped: world x 11..19, z 2.8 — terrace west end to the drive
  canteen.add(canPath);
  [[-9, 8.3], [0, 8.3], [9, 8.3]].forEach(([tx, tz], ti) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.1, 8), metalMat);
    pole.position.set(tx, 1.55, tz);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.0, 10),
      new THREE.MeshStandardMaterial({ color: [0xd93829, 0x2e7d3c, 0xf59e0b][ti], roughness: 0.85 }));
    shade.position.set(tx, 3.35, tz); shade.castShadow = true;
    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.16, 14), whiteMat);
    table.position.set(tx, 1.05, tz); table.castShadow = true;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.0, 8), metalMat);
    leg.position.set(tx, 0.5, tz);
    canteen.add(pole, shade, table, leg);
    [-1.55, 1.55].forEach(bx => canBox(0.55, 0.5, 2.2, walkwayMat, tx + bx, 0.45, tz));
  });
  // Shrubs at the canteen corners
  [[-14.6, 4.6], [14.6, 4.6], [-14.6, -2.6], [14.6, -2.6]].forEach(([sx, sz]) => {
    const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), regHedgeMat);
    shrub.position.set(sx, 0.75, sz); shrub.scale.set(1.2, 0.75, 0.8); shrub.castShadow = true;
    canteen.add(shrub);
  });
  scene.add(canteen);

  // The small building south of the railway (marked with a cross by the
  // user) is REMOVED — open grass and trees there now, opposite the
  // power sub-station on the north side of the tracks.

  // 5 = Railway line (রেললাইন) — INFINITE east-west tracks stretching to both horizons (±1400m)!
  const railGroup = new THREE.Group();
  railGroup.position.z = -3; // just north of the canteen
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(2800, 0.42, 7.6),
    new THREE.MeshStandardMaterial({ color: 0x9c968c, roughness: 0.98 }));
  ballast.position.set(0, 0.21, 0); ballast.receiveShadow = true;
  railGroup.add(ballast);
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.95 });
  const sleeperGeo = new THREE.BoxGeometry(1.5, 0.22, 4.6);
  const sleeperCount = 860;
  const sleeperInst = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const slDummy = new THREE.Object3D();
  for (let si = 0; si < sleeperCount; si++) {
    slDummy.position.set(-1330 + si * 3.1, 0.5, 0);
    slDummy.updateMatrix();
    sleeperInst.setMatrixAt(si, slDummy.matrix);
  }
  sleeperInst.instanceMatrix.needsUpdate = true;
  railGroup.add(sleeperInst);
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.28, metalness: 0.85 });
  [-1.35, 1.35].forEach(rz => {
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(2800, 0.3, 0.34), steelMat);
    railBar.position.set(0, 0.74, rz);
    railGroup.add(railBar);
  });
  // Smooth continuous level crossing connecting south asphalt road & north brick Gate-2 road seamlessly
  const crossingMat = new THREE.MeshStandardMaterial({ color: 0x7c766d, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const crossing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.22, 8.2), crossingMat);
  crossing.position.set(10, 0.52, 0); crossing.receiveShadow = true;
  railGroup.add(crossing);
  // Subtle sloped concrete approach ramps on BOTH sides (eliminates sharp step & grass gap)
  const rampS = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 4.2), crossingMat);
  rampS.position.set(10, 0.34, 5.8); rampS.rotation.x = 0.10; rampS.receiveShadow = true;
  const rampN = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 4.2), crossingMat);
  rampN.position.set(10, 0.34, -5.8); rampN.rotation.x = -0.10; rampN.receiveShadow = true;
  railGroup.add(rampS, rampN);
  // Continuous yellow safety edge curbs across the crossing
  [-4.4, 4.4].forEach(cxOff => {
    const cEdge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 8.2), new THREE.MeshStandardMaterial({ color: 0xd9b84a, roughness: 0.78 }));
    cEdge.position.set(10 + cxOff, 0.62, 0);
    railGroup.add(cEdge);
  });
  [[3.4, 5.4], [16.6, -5.4]].forEach(([cx2, cz2]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.6, 8), metalMat);
    post.position.set(cx2, 2.3, cz2);
    railGroup.add(post);
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.34, 0.12), whiteMat);
    crossA.position.set(cx2, 4.5, cz2); crossA.rotation.z = 0.6;
    const crossB = crossA.clone(); crossB.rotation.z = -0.6;
    railGroup.add(crossA, crossB);
    const sigLamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), redAccentMat);
    sigLamp.position.set(cx2, 3.7, cz2);
    railGroup.add(sigLamp);
  });
  const railSign = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.8),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('৫ · রেললাইন', '', '#1f2937', '#fef3c7', 500, 84) }));
  railSign.position.set(34, 2.4, 6.2); railSign.rotation.y = Math.PI;
  railGroup.add(railSign);
  scene.add(railGroup);

  // =========================================================================
  // 10C. 9 BIG PLAYGROUND (north of Computer Bldg — lush mown green grass!)
  // =========================================================================
  const bigField = new THREE.Group();
  bigField.position.set(18, 0.06, -172); // 9 = big green grass playground
  const bigTurf = new THREE.Mesh(new THREE.PlaneGeometry(98, 54),
    new THREE.MeshStandardMaterial({ map: makePlaygroundGrassTex(4, 2), roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  bigTurf.rotation.x = -Math.PI / 2; bigTurf.receiveShadow = true;
  bigField.add(bigTurf);
  const bfLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const bfTop = new THREE.Mesh(new THREE.PlaneGeometry(88, 0.4), bfLineMat);
  bfTop.rotation.x = -Math.PI / 2; bfTop.position.set(0, 0.03, -23);
  const bfBot = bfTop.clone(); bfBot.position.z = 23;
  const bfLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 46.4), bfLineMat);
  bfLeft.rotation.x = -Math.PI / 2; bfLeft.position.set(-44, 0.03, 0);
  const bfRight = bfLeft.clone(); bfRight.position.x = 44;
  const bfMid = bfLeft.clone(); bfMid.position.x = 0;
  const bfCircle = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.55, 36), bfLineMat);
  bfCircle.rotation.x = -Math.PI / 2; bfCircle.position.y = 0.03;
  const bfPitch = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xcbb27f, roughness: 0.95 }));
  bfPitch.rotation.x = -Math.PI / 2; bfPitch.position.y = 0.02;
  bigField.add(bfTop, bfBot, bfLeft, bfRight, bfMid, bfCircle, bfPitch);
  [-44, 44].forEach(gx => {
    const gp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.0, 8), whiteMat);
    gp1.position.set(gx, 1.5, -3.8);
    const gp2 = gp1.clone(); gp2.position.z = 3.8;
    const gbar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 7.8, 8), whiteMat);
    gbar.rotation.x = Math.PI / 2; gbar.position.set(gx, 3.0, 0);
    bigField.add(gp1, gp2, gbar);
  });
  const bfSign = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.0),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('৯ · বড় খেলার মাঠ', '', '#7c5a24', '#fff7ed', 520, 84) }));
  bfSign.position.set(-38, 2.4, 26);
  bigField.add(bfSign);
  scene.add(bigField);

  // Iconic Brutalist Concrete Water Tank Tower (real photo) — right in the user's marked "Tank" spot
  // Features weathered brown-grey vertical piers, deep central channel, cantilevered side beams,
  // and white weathered square tank head framed by the rising fins.
  const tankGroup = new THREE.Group();
  tankGroup.position.set(-1.0, 0, -78.5);
  const tankPierMat = new THREE.MeshStandardMaterial({ color: 0x6f5a4a, roughness: 0.92 });
  const tankPierDark = new THREE.MeshStandardMaterial({ color: 0x4c3c31, roughness: 0.94 });
  const tankHeadMat = new THREE.MeshStandardMaterial({ color: 0xd9d6ce, roughness: 0.88 });
  const tankLouverMat = new THREE.MeshStandardMaterial({ color: 0x1d1714, roughness: 0.9 });
  // Paved perimeter base
  const tYard = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.24, 11.4), tankHeadMat);
  tYard.position.y = 0.12; tYard.receiveShadow = true;
  tankGroup.add(tYard);
  [[0, 5.6, 11.4, 0.35], [0, -5.6, 11.4, 0.35], [5.6, 0, 0.35, 11.4], [-5.6, 0, 0.35, 11.4]].forEach(([cx, cz, cw, cd]) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.5, cd), tankPierDark);
    curb.position.set(cx, 0.25, cz); curb.castShadow = true;
    tankGroup.add(curb);
  });
  const tPlinth = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.85, 9.4), tankHeadMat);
  tPlinth.position.y = 0.52; tPlinth.receiveShadow = true;
  tankGroup.add(tPlinth);
  // Recessed dark inner shaft behind the vertical piers
  const tInner = new THREE.Mesh(new THREE.BoxGeometry(5.6, 23.0, 5.6), tankLouverMat);
  tInner.position.y = 12.4;
  tankGroup.add(tInner);
  // 4 massive weathered concrete corner piers + narrow twin vertical fins (deep slot down each face)
  [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]].forEach(([px, pz]) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 29.8, 2.6), tankPierMat);
    pier.position.set(px, 15.6, pz); pier.castShadow = true; pier.receiveShadow = true;
    tankGroup.add(pier);
  });
  // Rising slim dark-concrete fins framing the white square tank head (real photo)
  [-1.4, 1.4].forEach(p => {
    [4.35, -4.35].forEach(s => {
      const finZ = new THREE.Mesh(new THREE.BoxGeometry(0.65, 30.2, 0.72), tankPierDark);
      finZ.position.set(p, 15.8, s); finZ.castShadow = true;
      tankGroup.add(finZ);
      const finX = new THREE.Mesh(new THREE.BoxGeometry(0.72, 30.2, 0.65), tankPierDark);
      finX.position.set(s, 15.8, p); finX.castShadow = true;
      tankGroup.add(finX);
    });
  });
  // Iconic protruding cantilevered concrete corbel beams sticking out below the tank head (real photo!)
  const corbelX = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.35, 2.1), tankPierDark);
  corbelX.position.set(0, 22.8, 0); corbelX.castShadow = true;
  const corbelZ = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 12.2), tankPierDark);
  corbelZ.position.set(0, 22.8, 0); corbelZ.castShadow = true;
  tankGroup.add(corbelX, corbelZ);
  // Horizontal collar slab beneath the tank head
  const tBand = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.85, 9.2), tankPierMat);
  tBand.position.y = 23.9; tBand.castShadow = true;
  tankGroup.add(tBand);
  // Weathered off-white square concrete water tank head at top
  const tankHead = new THREE.Mesh(new THREE.BoxGeometry(8.6, 5.4, 8.6), tankHeadMat);
  tankHead.position.y = 27.1; tankHead.castShadow = true;
  tankGroup.add(tankHead);
  const tankRim = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.52, 9.1), tankPierDark);
  tankRim.position.y = 30.05;
  tankGroup.add(tankRim);
  // Small landscaped corner shrubs at base
  const tShrubMat = new THREE.MeshStandardMaterial({ color: 0x2e7d3c, roughness: 0.9 });
  [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8]].forEach(([sx, sz]) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.65, 9, 7), tShrubMat);
    sh.position.set(sx, 0.62, sz); sh.castShadow = true;
    tankGroup.add(sh);
  });
  const tankSign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.25),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('পানির ট্যাংকি', '', '#4c3c31', '#fff7ed', 460, 80) }));
  tankSign.position.set(4.56, 27.1, 0); tankSign.rotation.y = Math.PI / 2;
  tankGroup.add(tankSign);

  // Compact iconic rooftop mast + SINGLE-LINE letters:
  // Daytime = crisp SOLID BRUSHED STEEL; Evening/Night = glowing RED LED neon!
  const steelAngleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.8 });
  const frameY = 30.3;
  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 0.32, 16), steelAngleMat);
  mastBase.position.set(0, frameY + 0.16, 0);
  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 4.6, 12), steelAngleMat);
  mastPole.position.set(0, frameY + 2.4, 0); mastPole.castShadow = true;

  const signText = 'Sylhet Govt. Polytechnic Institute';
  const signPlaneW = 15.6;
  // Daytime texture: crisp solid brushed-steel / metallic silver letters with dark bevel edge
  const steelCanvas = document.createElement('canvas');
  steelCanvas.width = 2048; steelCanvas.height = 192;
  const stCtx = steelCanvas.getContext('2d');
  stCtx.clearRect(0, 0, 2048, 192);
  stCtx.textAlign = 'center'; stCtx.textBaseline = 'middle';
  stCtx.font = 'bold 94px "Segoe UI", Arial, sans-serif';
  // Size crossbar cleanly to the exact rendered text width (no protruding ends)
  const barW = Math.max(8, (stCtx.measureText(signText).width / 2048) * signPlaneW - 0.35);
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(barW, 0.14, 0.14), steelAngleMat);
  crossBar.position.set(0, frameY + 4.82, 0);
  tankGroup.add(mastBase, mastPole, crossBar);
  stCtx.lineWidth = 10; stCtx.strokeStyle = '#1e293b';
  stCtx.strokeText(signText, 1024, 98);
  const sg = stCtx.createLinearGradient(0, 56, 0, 140);
  sg.addColorStop(0.0, '#f8fafc');
  sg.addColorStop(0.45, '#cbd5e1');
  sg.addColorStop(0.55, '#94a3b8');
  sg.addColorStop(1.0, '#e2e8f0');
  stCtx.fillStyle = sg;
  stCtx.fillText(signText, 1024, 98);
  const tankSteelTex = new THREE.CanvasTexture(steelCanvas);
  tankSteelTex.colorSpace = THREE.SRGBColorSpace;

  // Night/Evening texture: vivid glowing RED neon LED letters
  const neonCanvas = document.createElement('canvas');
  neonCanvas.width = 2048; neonCanvas.height = 192;
  const nCtx = neonCanvas.getContext('2d');
  nCtx.clearRect(0, 0, 2048, 192);
  nCtx.textAlign = 'center'; nCtx.textBaseline = 'middle';
  nCtx.font = 'bold 94px "Segoe UI", Arial, sans-serif';
  nCtx.shadowColor = '#ff1e1e'; nCtx.shadowBlur = 26;
  nCtx.fillStyle = '#ff2b2b';
  nCtx.fillText(signText, 1024, 98);
  nCtx.shadowBlur = 0;
  nCtx.fillStyle = '#ff6b6b';
  nCtx.fillText(signText, 1024, 98);
  const tankGlowTex = new THREE.CanvasTexture(neonCanvas);
  tankGlowTex.colorSpace = THREE.SRGBColorSpace;

  const tankNeonMat = new THREE.MeshBasicMaterial({
    map: tankSteelTex, transparent: true, alphaTest: 0.08, toneMapped: false
  });

  // Double-sided compact single-line letters perched cleanly atop the central mast
  const signLettersF = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 1.65), tankNeonMat);
  signLettersF.position.set(0, frameY + 5.42, 0.12);
  const signLettersB = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 1.65), tankNeonMat);
  signLettersB.position.set(0, frameY + 5.42, -0.12);
  signLettersB.rotation.y = Math.PI;
  tankGroup.add(signLettersF, signLettersB);

  const tankBeaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const tankBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), tankBeaconMat);
  tankBeacon.position.set(0, frameY + 6.45, 0);
  tankGroup.add(tankBeacon);
  scene.add(tankGroup);

  // =========================================================================
  // 11. LUSH SYLHET VEGETATION (Mango, Jackfruit, Coconut & Betelnut Palms)
  // =========================================================================
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d4230, roughness: 0.97 });
  const trunkDarkMat = new THREE.MeshStandardMaterial({ color: 0x4a3428, roughness: 0.97 });
  // Natural green palette — varied tones so no two canopies read the same
  const foliageMats = [0x2e6b34, 0x3a7d3c, 0x27602f, 0x478a42, 0x356f3a, 0x548c46, 0x2f7040]
    .map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: true }));
  const palmMats = [0x3f8a44, 0x357a3c, 0x4c9a4a]
    .map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true }));
  // Shared geometries (keeps the many trees cheap to render)
  const canopyGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.42, 1, 7);
  const branchGeo = new THREE.CylinderGeometry(0.05, 0.13, 1, 5);
  const frondGeo = new THREE.ConeGeometry(0.34, 1, 5);
  const coconutGeo = new THREE.SphereGeometry(0.17, 7, 6);
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x6d7a35, roughness: 0.85 });

  function addMangoTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const h = (3.0 + Math.random() * 2.2) * scale;       // varied heights
    const lean = (Math.random() - 0.5) * 0.09;
    // Tapered trunk, slightly leaning, with a root flare
    const trunk = new THREE.Mesh(trunkGeo, Math.random() > 0.5 ? trunkMat : trunkDarkMat);
    trunk.scale.set(scale, h, scale);
    trunk.position.y = h / 2; trunk.rotation.z = lean; trunk.castShadow = true;
    g.add(trunk);
    const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * scale, 0.62 * scale, 0.55 * scale, 7), trunkDarkMat);
    flare.position.y = 0.26 * scale;
    g.add(flare);
    // Visible branches reaching up into the canopy
    const branches = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < branches; i++) {
      const bl = (1.6 + Math.random() * 1.5) * scale;
      const br = new THREE.Mesh(branchGeo, trunkDarkMat);
      br.scale.set(scale, bl, scale);
      const ang = (i / branches) * Math.PI * 2 + Math.random() * 0.9;
      br.position.set(Math.cos(ang) * 0.55 * scale, h * 0.82, Math.sin(ang) * 0.55 * scale);
      br.rotation.set(Math.sin(ang) * 0.62, 0, -Math.cos(ang) * 0.62);
      br.castShadow = true;
      g.add(br);
    }
    // Irregular canopy: cluster of offset blobs, varied size/tone/shape
    const baseMat = Math.floor(Math.random() * foliageMats.length);
    const crownR = (2.3 + Math.random() * 1.1) * scale;
    const blobs = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < blobs; i++) {
      const r = crownR * (i === 0 ? 0.92 : 0.48 + Math.random() * 0.42);
      const blob = new THREE.Mesh(canopyGeo, foliageMats[(baseMat + i) % foliageMats.length]);
      const ang = Math.random() * Math.PI * 2;
      const dist = i === 0 ? 0 : crownR * (0.35 + Math.random() * 0.55);
      blob.position.set(
        Math.cos(ang) * dist + lean * h * 1.6,
        h + crownR * (0.55 + Math.random() * 0.5) - (i === 0 ? 0 : Math.random() * 0.7 * scale),
        Math.sin(ang) * dist);
      blob.scale.set(r * (0.9 + Math.random() * 0.45), r * (0.62 + Math.random() * 0.35), r * (0.9 + Math.random() * 0.45));
      blob.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      blob.castShadow = true;
      g.add(blob);
    }
    g.position.set(x, 0, z);
    g.rotation.y = Math.random() * Math.PI * 2;
    scene.add(g);
  }

  function addPalmTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const h = (7.0 + Math.random() * 3.6) * scale;
    const leanA = Math.random() * Math.PI * 2;
    const leanAmt = 0.35 + Math.random() * 0.8;
    // Gently curving segmented trunk (stacked, offset rings)
    const segs = 6;
    let px = 0, pz = 0;
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      px = Math.cos(leanA) * leanAmt * t * t * scale;
      pz = Math.sin(leanA) * leanAmt * t * t * scale;
      const seg = new THREE.Mesh(trunkGeo, i % 2 ? trunkMat : trunkDarkMat);
      const segH = h / segs + 0.12;
      seg.scale.set(scale * (1 - t * 0.45), segH, scale * (1 - t * 0.45));
      seg.position.set(px, (i + 0.5) * (h / segs), pz);
      seg.rotation.set(Math.sin(leanA) * leanAmt * 0.16 * t, 0, -Math.cos(leanA) * leanAmt * 0.16 * t);
      seg.castShadow = true;
      g.add(seg);
    }
    const topX = Math.cos(leanA) * leanAmt * scale, topZ = Math.sin(leanA) * leanAmt * scale;
    // Crown shaft + coconuts
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.34 * scale, 0.9 * scale, 7), palmMats[1]);
    shaft.position.set(topX, h + 0.3 * scale, topZ);
    g.add(shaft);
    for (let i = 0; i < 5; i++) {
      const nut = new THREE.Mesh(coconutGeo, coconutMat);
      const a = (i / 5) * Math.PI * 2;
      nut.scale.setScalar(scale);
      nut.position.set(topX + Math.cos(a) * 0.3 * scale, h - 0.05 * scale, topZ + Math.sin(a) * 0.3 * scale);
      g.add(nut);
    }
    // Drooping fronds: flattened, tapered, varied length and angle
    const fronds = 8 + Math.floor(Math.random() * 3);
    for (let i = 0; i < fronds; i++) {
      const len = (3.4 + Math.random() * 1.5) * scale;
      const frond = new THREE.Mesh(frondGeo, palmMats[i % palmMats.length]);
      frond.scale.set(scale * 1.5, len, scale * 0.32);
      const holder = new THREE.Group();
      holder.position.set(topX, h + 0.65 * scale, topZ);
      holder.rotation.y = (i / fronds) * Math.PI * 2 + Math.random() * 0.35;
      frond.position.y = len / 2;
      frond.rotation.x = 0; // holder tilts the frond outward/down
      holder.add(frond);
      holder.rotation.x = 0; holder.rotation.z = 0;
      // tilt outward around the axis perpendicular to its heading
      holder.rotateX(0.85 + Math.random() * 0.55);
      frond.castShadow = true;
      g.add(holder);
    }
    g.position.set(x, 0, z);
    scene.add(g);
  }

  // Dense tree cover (mango/jackfruit/coconut/betelnut) — scatter with
  // building/pond/playground/road exclusions, deterministic seed.
  const EXCL = [
    [11, -64, 91, -32], [-48, -52, -32, -32], [14, -128, 104, -66], [70, -110, 146, -78], [3, -130, 17, -8],
    [88, -68, 110, -44], [68, -25, 96, -5], [-50, -94, -10, -70], [-98, -86, -54, -26],
    [-22, -127, 9, -105], [-98, -102, -24, -86], [14, 12, 96, 92], [-76, 16, -4, 60],
    [-76, 58, -4, 96], [14, -2, 96, 26], [-114, 4, -78, 94], [-76, 4, -40, 34], [2, -18, 18, 98],
    [-135, -8, 120, 8], [-116, -202, 100, -194], [-140, 96, 140, 190], [-142, -90, -118, 205],
    [-34, -196, 72, -136], [7, -148, 65, -124], [8, -128, 64, -102], [84, -149, 123, -122], [64, -136, 102, -110],
    [-92, -122, -52, -102], [-72, -54, -52, -34], [-14, -104, 74, -54], [14, 14, 46, 44],
    [-36, -94, -7, -74], [-36, -60, -4, -42], [-22, 8, 2, 36], [106, -40, 136, -19] // keep ALL buildings, doors & yards clear of random trees
  ];
  const inExcl = (x, z) => EXCL.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  let treeSeed = 31;
  const trnd = () => { treeSeed = (treeSeed * 16807) % 2147483647; return treeSeed / 2147483647; };
  let planted = 0, guardN = 0;
  while (planted < 150 && guardN++ < 1900) {
    const tx = -114 + trnd() * 208, tz = -182 + trnd() * 274;
    if (inExcl(tx, tz) || !pointInBoundary(tx, tz)) continue;
    if (Math.abs(tx - 10) < 8 || Math.abs(tz - 108) < 11 || Math.abs(tz + 3) < 7) continue; // never plant trees inside roads!
    if (planted % 4 === 0) addPalmTree(tx, tz, 0.9 + trnd() * 0.35);
    else addMangoTree(tx, tz, 0.9 + trnd() * 0.45);
    planted++;
  }
  // Tree line along the west edge by the curved bridge road (map)
  [[-110, 16], [-111, 34], [-110, 52], [-106, 68], [-96, 82], [-104, 8], [-84, 6]].forEach(([tx, tz]) => addMangoTree(tx, tz, 1.15));
  // Pond perimeter palms (kept clear of massive pond edges & avenues)
  [[18.2, -87.5], [18.2, -102], [107.5, -84], [107.5, -108], [107.5, -74], [105.0, -121]].forEach(([tx, tz]) => addPalmTree(tx, tz, 1.0));
  // Gate avenue + east road shade trees
  [[2, 84], [18, 84], [2, 64], [18, 44], [2, 24]].forEach(([tx, tz]) => addMangoTree(tx, tz, 1.0)); // none in front of building 4 (user)
  [[44, 24], [48, 34]].forEach(([tx, tz]) => addMangoTree(tx, tz, 1.05)); // behind building 4, east side
  // Dense tree strip along the railway (5), south of Gate-2
  for (let tx = -108; tx <= 92; tx += 13) {
    if (tx > -2 && tx < 24) continue;
    if (tx > 14 && tx < 54) continue; // long canteen along the south side
    addMangoTree(tx, 8.5, 1.05);
    if (tx + 6 < 104 || tx + 6 > 138) addMangoTree(tx + 6, -8.5, 0.95); // keep moved power sub-station yard clear
  }
  // Shade trees flanking the Computer Building (clear of the new wide concrete avenue!)
  // Shade trees kept cleanly clear of the Computer Building roof footprint!
  [[2, -130], [69, -131], [69, -142]].forEach(([tx, tz]) => addMangoTree(tx, tz, 1.15));
  // Open grass where the crossed-out building south of the railway was removed
  [[70, 22], [84, 28], [62, 34]].forEach(([tx, tz]) => addMangoTree(tx, tz, 1.1));
  // Trees in front of the gate: between shops and river, and by the road
  for (let tx = -96; tx <= 104; tx += 15) addMangoTree(tx, 127, 1.05);
  // Move the tree at [-100, 120] out of the red-marked roadside Mosque spot!
  [[-78, 120], [96, 120], [-114, 120], [104, 120]].forEach(([tx, tz]) => addMangoTree(tx, tz, 1.0)); // clear of Technical Road & riverside mosque!

  // Campus Street Lamps (glow warmly in evening/night)
  function addStreetLamp(x, z) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 5.2, 6), metalMat);
    pole.position.set(x, 2.6, z);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), lampBulbMat);
    bulb.position.set(x, 5.3, z);
    scene.add(pole, bulb);
  }
  // Place ALL streetlamps cleanly along the EDGES/SIDES of the roads (never in the middle of the road!)
  [
    [4.8, 86], [15.2, 86], [4.8, 60], [15.2, 60], [4.8, 32], [15.2, 32],
    [4.8, -10], [15.2, -10], [4.8, 101], [15.2, 101],
    [-41.5, -56], [-41.5, -80], [16.5, 5.4]
  ].forEach(([lx, lz]) => addStreetLamp(lx, lz));

  // A few key local point lights for evening/night atmosphere
  [[10, 6, 90], [82, 6, -79], [18, 7, -24], [30, 6, -72]].forEach(([lx, ly, lz]) => {
    const pl = new THREE.PointLight(0xffb86c, 0, 58, 1.5);
    pl.position.set(lx, ly, lz);
    scene.add(pl);
    lampLights.push(pl);
  });

  // =========================================================================
  // 12. RAIN PARTICLES (Sylhet Monsoon Toggle)
  // =========================================================================
  const rainCount = 1600;
  const rainGeo = new THREE.BufferGeometry();
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 240;
    rainPositions[i * 3 + 1] = Math.random() * 90;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 200;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0xcbe8ff, size: 0.45, transparent: true, opacity: 0.7 });
  const rain = new THREE.Points(rainGeo, rainMat);
  rain.visible = false;
  scene.add(rain);

  // =========================================================================
  // 13. LIGHTING PRESETS
  // =========================================================================
  // currentLight is declared at top of DOMContentLoaded to avoid TDZ errors
  let isRaining = false;

  function applyAtmosphere() {
    const presets = {
      day: { bg: 0x88b9dc, fog: 0x9bc4de, fd: 0.0011, sunC: 0xfff5e4, sunI: 1.55, hemiI: 0.95, win: 0.0, lamp: 0.0, pl: 0.0, star: 0.0, exp: 1.08, pos: [-70, 95, -55] },
      evening: { bg: 0xd99b7a, fog: 0xd99b7a, fd: 0.00125, sunC: 0xffa66b, sunI: 1.32, hemiI: 0.62, win: 0.85, lamp: 1.8, pl: 2.2, star: 0.25, exp: 1.0, pos: [-110, 26, -30] },
      night: { bg: 0x0b1526, fog: 0x0e1828, fd: 0.0017, sunC: 0x8db4ff, sunI: 0.36, hemiI: 0.26, win: 1.15, lamp: 2.6, pl: 3.4, star: 0.95, exp: 0.88, pos: [60, 85, -45] },
      cloudy: { bg: 0x7c8b96, fog: 0x8fa0ad, fd: 0.0018, sunC: 0xdbe7f0, sunI: 0.78, hemiI: 0.92, win: 0.22, lamp: 0.3, pl: 0.4, star: 0.0, exp: 0.94, pos: [-40, 110, -20] }
    };
    const p = presets[currentLight] || presets.day;
    scene.background.setHex(isRaining && currentLight === 'day' ? 0x566875 : p.bg);
    // Dynamic real sky dome + glowing Sun / Night Moon switching!
    skyDome.visible = true;
    if (isRaining && currentLight === 'day') {
      skyDomeMat.map = skyTexCloudy;
      sunGroup.visible = false; moonGroup.visible = false;
    } else if (currentLight === 'night') {
      skyDomeMat.map = skyTexNight;
      sunGroup.visible = false; moonGroup.visible = true;
    } else if (currentLight === 'evening') {
      skyDomeMat.map = skyTexEvening;
      sunGroup.visible = true; sunGroup.position.set(-540, 130, -820);
      sunDiscMesh.material.color.setHex(0xffb454);
      moonGroup.visible = false;
    } else if (currentLight === 'cloudy') {
      skyDomeMat.map = skyTexCloudy;
      sunGroup.visible = false; moonGroup.visible = false;
    } else {
      skyDomeMat.map = skyTexDay;
      sunGroup.visible = true; sunGroup.position.set(-480, 440, -760);
      sunDiscMesh.material.color.setHex(0xfffde6);
      moonGroup.visible = false;
    }
    skyDomeMat.needsUpdate = true;
    // Water Tank rooftop text: crisp SOLID BRUSHED STEEL in Day/Cloudy, glowing RED neon in Evening/Night!
    if (typeof tankNeonMat !== 'undefined') {
      tankNeonMat.map = (currentLight === 'night' || currentLight === 'evening') ? tankGlowTex : tankSteelTex;
      tankNeonMat.needsUpdate = true;
    }
    // Hide all walking students inside the campus at night
    const showStudents = currentLight !== 'night';
    if (typeof pondStudents !== 'undefined') pondStudents.forEach(st => st.g.visible = showStudents);
    if (typeof roadStudents !== 'undefined') roadStudents.forEach(st => st.g.visible = showStudents);
    // Turn ON bright car & motorcycle headlights/taillights & road beams in Evening & Night!
    const carLightsOn = currentLight === 'night' || currentLight === 'evening';
    if (typeof vehicleNightGlows !== 'undefined') vehicleNightGlows.forEach(ng => ng.visible = carLightsOn);
    if (typeof headLightMat !== 'undefined') headLightMat.color.setHex(carLightsOn ? 0xfffff0 : 0xe2e8f0);
    if (typeof tailLightMat !== 'undefined') tailLightMat.color.setHex(carLightsOn ? 0xff2b2b : 0x991b1b);
    scene.fog.color.setHex(isRaining && currentLight === 'day' ? 0x627482 : p.fog);
    scene.fog.density = isRaining ? p.fd + 0.0022 : p.fd;
    sunLight.color.setHex(p.sunC);
    sunLight.intensity = isRaining ? p.sunI * 0.65 : p.sunI;
    sunLight.position.set(...p.pos);
    hemiLight.intensity = isRaining ? p.hemiI * 0.85 : p.hemiI;
    windowMat.emissiveIntensity = p.win;
    lampBulbMat.emissiveIntensity = p.lamp;
    lampLights.forEach(l => l.intensity = p.pl);
    starMat.opacity = isRaining ? 0.0 : p.star;
    renderer.toneMappingExposure = p.exp;
    rain.visible = isRaining;
  }

  // =========================================================================
  // 14. 2D INTERACTIVE MINI-MAP (Live Camera Radar)
  // =========================================================================
  const mmCanvas = document.getElementById('minimap');
  const mmCtx = mmCanvas.getContext('2d');
  const MM = { minX: -185, maxX: 185, minZ: -200, maxZ: 202 };

  function worldToMM(x, z) {
    const px = ((x - MM.minX) / (MM.maxX - MM.minX)) * mmCanvas.width;
    const py = ((z - MM.minZ) / (MM.maxZ - MM.minZ)) * mmCanvas.height;
    return [px, py];
  }

  function mmPoly(pts, color, fill = true) {
    mmCtx.beginPath();
    pts.forEach(([x, z], i) => {
      const [px, py] = worldToMM(x, z);
      if (i === 0) mmCtx.moveTo(px, py); else mmCtx.lineTo(px, py);
    });
    mmCtx.closePath();
    if (fill) { mmCtx.fillStyle = color; mmCtx.fill(); }
    else { mmCtx.strokeStyle = color; mmCtx.lineWidth = 1.2; mmCtx.stroke(); }
  }

  function mmRect(x, z, w, d, color) {
    const [px, py] = worldToMM(x - w / 2, z - d / 2);
    const pw = (w / (MM.maxX - MM.minX)) * mmCanvas.width;
    const pd = (d / (MM.maxZ - MM.minZ)) * mmCanvas.height;
    mmCtx.fillStyle = color;
    mmCtx.fillRect(px, py, pw, pd);
  }

  function drawMiniMap() {
    const W = mmCanvas.width, H = mmCanvas.height;
    mmCtx.clearRect(0, 0, W, H);

    // Rich modern terrain base + subtle cartographic grid
    const bgGrad = mmCtx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#1d3627');
    bgGrad.addColorStop(1, '#15291e');
    mmCtx.fillStyle = bgGrad;
    mmCtx.fillRect(0, 0, W, H);
    mmCtx.strokeStyle = 'rgba(255,255,255,0.045)';
    mmCtx.lineWidth = 0.75;
    for (let gx = 20; gx < W; gx += 20) {
      mmCtx.beginPath(); mmCtx.moveTo(gx, 0); mmCtx.lineTo(gx, H); mmCtx.stroke();
    }
    for (let gy = 20; gy < H; gy += 20) {
      mmCtx.beginPath(); mmCtx.moveTo(0, gy); mmCtx.lineTo(W, gy); mmCtx.stroke();
    }

    // Helper for subtle crisp building drop-shadow
    const mmBldg = (wx, wz, ww, wd, col, stroke = null) => {
      mmCtx.save();
      mmCtx.shadowColor = 'rgba(0,0,0,0.38)';
      mmCtx.shadowBlur = 2.5;
      mmCtx.shadowOffsetX = 1;
      mmCtx.shadowOffsetY = 1.2;
      mmRect(wx, wz, ww, wd, col);
      mmCtx.restore();
      if (stroke) {
        const [x1, y1] = worldToMM(wx - ww / 2, wz - wd / 2);
        const [x2, y2] = worldToMM(wx + ww / 2, wz + wd / 2);
        mmCtx.strokeStyle = stroke; mmCtx.lineWidth = 0.8;
        mmCtx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      }
    };

    // Surma River with rich depth gradient
    const [, rvTop] = worldToMM(0, 128);
    const [, rvBot] = worldToMM(0, 188);
    const rvGrad = mmCtx.createLinearGradient(0, rvTop, 0, rvBot);
    rvGrad.addColorStop(0.0, '#0f5c80');
    rvGrad.addColorStop(0.5, '#1981a8');
    rvGrad.addColorStop(1.0, '#0d4f70');
    mmRect(0, 158, 380, 60, rvGrad);
    mmRect(0, 128, 380, 3, '#b5aa96'); // river bank wall
    mmCtx.fillStyle = 'rgba(224,242,254,0.92)';
    mmCtx.font = 'bold 8.5px "Segoe UI", sans-serif';
    const [rvx, rvy] = worldToMM(-26, 158);
    mmCtx.fillText('সুরমা নদী', rvx, rvy + 3);

    // Outer Technical Road & Shops
    mmRect(8, 120, 180, 11, '#c98a5a'); // Shops in front of gate
    mmRect(0, 108, 360, 13, '#334155'); // Technical Road
    mmCtx.save();
    mmCtx.setLineDash([4, 4]);
    mmCtx.strokeStyle = 'rgba(255,255,255,0.45)'; mmCtx.lineWidth = 0.9;
    const [tlx, tly] = worldToMM(-180, 108);
    const [trx, tryy] = worldToMM(180, 108);
    mmCtx.beginPath(); mmCtx.moveTo(tlx, tly); mmCtx.lineTo(trx, tryy); mmCtx.stroke();
    mmCtx.restore();

    // Kazir Bazar Flyover Bridge curving into west road
    mmCtx.strokeStyle = '#94a3b8';
    mmCtx.lineWidth = 5.5;
    mmCtx.lineCap = 'round';
    mmCtx.beginPath();
    [[-128, 206], [-128, 108], [-128, 58], [-130, 14], [-139, -24], [-153, -54]].forEach(([x, z], i) => {
      const [px, py] = worldToMM(x, z);
      if (i === 0) mmCtx.moveTo(px, py); else mmCtx.lineTo(px, py);
    });
    mmCtx.stroke();
    mmCtx.strokeStyle = '#e2e8f0';
    mmCtx.lineWidth = 0.8;
    mmCtx.stroke();

    // Campus perimeter lawn & glowing boundary wall
    mmPoly(BOUNDARY_PTS, 'rgba(90,148,74,0.48)');
    mmPoly(BOUNDARY_PTS, 'rgba(241,245,249,0.78)', false);

    // West green field & inner open lawns
    mmPoly([[-84, 93], [-102, 82], [-110, 56], [-113, 20], [-114, 3], [4, 3], [4, 93]], '#4f7d41');
    mmRect(60, 68, 62, 44, '#4e843d');    // 3 Playground east of drive
    mmPoly([[-72, 25], [-64, 20], [-16, 20], [-8, 26], [-8, 51], [-16, 56], [-64, 56], [-72, 50]], '#5c9449');
    mmRect(18, -172, 98, 54, '#4e843d');  // 9 Big green grass playground

    // Roads: dark asphalt south of railway, warm terracotta brick INSIDE campus north of railway!
    mmRect(10, 48.25, 9, 95.5, '#334155');       // Main Gate Drive (south of railway)
    mmRect(10, -67.0, 6.8, 121.0, '#b66850');    // Gate-2 -> CST Avenue (brick paver)
    mmRect(30, -32, 86, 5.5, '#b66850');         // Gate-2 / Academic front (brick paver)
    mmRect(-11.5, -67.8, 41, 5.5, '#b66850');    // West academic link (brick paver)
    mmRect(58.5, -67.8, 91.0, 5.8, '#b66850');   // Academic Avenue (brick paver)
    mmRect(57.5, -124.8, 96.0, 5.0, '#b66850');  // CST North Avenue (brick paver)
    mmRect(-38, -70, 5.5, 66, '#b66850');        // Teachers' quarters road
    mmRect(-52, -70, 5.5, 86, '#b66850');        // Water tank road

    // Realistic sunken campus pond (teal radial gradient + crisp stone coping rim)
    const [px1, py1] = worldToMM(56.5 - 38.5, -96.2 - 25.0);
    const [px2, py2] = worldToMM(56.5 + 38.5, -96.2 + 25.0);
    const pCx = (px1 + px2) / 2, pCy = (py1 + py2) / 2;
    const pGrad = mmCtx.createRadialGradient(pCx, pCy, 2, pCx, pCy, Math.max(px2 - px1, py2 - py1) * 0.6);
    pGrad.addColorStop(0.0, '#0f506b');
    pGrad.addColorStop(0.7, '#1d768f');
    pGrad.addColorStop(1.0, '#3e998e');
    mmRect(56.5, -96.2, 77.0, 50.0, pGrad);
    mmCtx.strokeStyle = '#e6dfd0'; mmCtx.lineWidth = 1.6;
    mmCtx.strokeRect(px1, py1, px2 - px1, py2 - py1);
    mmRect(15.8, -101.0, 5.2, 46.5, '#cda982');  // West promenade
    mmRect(59.0, -71.6, 72.0, 2.8, '#cda982');   // South promenade
    mmRect(56.5, -121.2, 77.0, 2.7, '#cda982');  // North promenade
    mmRect(96.6, -96.2, 3.2, 51.0, '#e8dcc2');   // East path
    mmRect(108.8, -95.0, 25.0, 5.2, '#ece6d8');  // Mosque walkway

    // Railway line (continuous across map)
    mmRect(-8, -3, 360, 7, '#a8a29e');
    mmCtx.strokeStyle = '#334155'; mmCtx.lineWidth = 0.9;
    [-1.35, 1.35].forEach(rz => {
      const [rx1, ry1] = worldToMM(-180, rz);
      const [rx2, ry2] = worldToMM(180, rz);
      mmCtx.beginPath(); mmCtx.moveTo(rx1, ry1); mmCtx.lineTo(rx2, ry2); mmCtx.stroke();
    });

    // Buildings with crisp miniature shadows
    mmBldg(51, -48, 72, 24, '#f8fafc', '#475569');   // Academic Building
    mmBldg(36, -137.0, 50, 15, '#e2e8f0', '#475569');// Computer Building
    mmBldg(131.5, -95, 17, 13, '#f8fafc', '#0f766e');// Campus Jame Mosque
    mmBldg(98.5, -56.0, 15, 18.5, '#2563eb');        // Cycle Stand
    mmBldg(104.0, -136.0, 30, 19, '#9d4434');        // Surma Chhatrabas
    mmBldg(-6, -116, 13, 22, '#f4b6c6');             // Girls' Hostel
    mmBldg(-1.0, -78.5, 10.5, 10.5, '#6b4c3b');      // Water Tank Tower
    mmBldg(-76, -88, 32, 14, '#96422e');             // Teachers' Quarters
    mmBldg(-76, -68, 32, 14, '#96422e');
    mmBldg(-80, -46, 28, 14, '#96422e');
    mmBldg(-20, -51, 26, 13, '#96422e');
    mmBldg(-22, -84, 24, 13, '#96422e');
    mmBldg(-72, -124, 34, 14, '#e2e8f0');            // Adarsha Hostel
    mmBldg(121, -30, 25, 17, '#eab308');             // Power Sub-station (inside boundary)
    mmBldg(-40, 76, 66, 30, '#b8a88e');              // Old Hall
    mmRect(-30, 76, 46, 15, '#3d4a38');              // Old Hall courtyard
    mmBldg(34, 29, 16, 24, '#e4edf1', '#2e5a74');    // Regional Technical Office (pushed back)
    mmBldg(33, 11.3, 27, 8, '#e8b04b');              // Canteen
    mmRect(33, 2.8, 28, 3.8, '#f5d9a0');             // Canteen seating terrace
    mmBldg(-7.5, 12.0, 9.5, 6.2, '#1d4ed8');         // Vision Library
    mmBldg(-58, 10, 30, 9, '#8a7558');
    mmBldg(-68.5, 13.5, 9, 16, '#8a7558');
    mmBldg(-158, 62, 44, 20, '#94a3b8');             // Technical School
    mmBldg(-102, 118, 18, 14, '#0f766e');            // Riverside 3-storey Jame Mosque
    mmRect(18.4, -74.5, 8.6, 8.6, '#ef4444');        // Shahid Minar
    mmRect(10, 95, 18, 5, '#e2e8f0');                // Main Gate-1
    mmRect(10, -28, 14, 4.5, '#e2e8f0');             // Gate-2

    // Live camera FOV cone + glowing gold radar dot
    const [cx, cy] = worldToMM(camera.position.x, camera.position.z);
    const [tx, ty] = worldToMM(controls.target.x, controls.target.z);
    const ang = Math.atan2(ty - cy, tx - cx);
    const coneLen = Math.min(34, Math.hypot(tx - cx, ty - cy));
    mmCtx.save();
    mmCtx.fillStyle = 'rgba(250, 204, 21, 0.22)';
    mmCtx.beginPath();
    mmCtx.moveTo(cx, cy);
    mmCtx.arc(cx, cy, coneLen, ang - 0.36, ang + 0.36);
    mmCtx.closePath();
    mmCtx.fill();
    mmCtx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    mmCtx.lineWidth = 1.2;
    mmCtx.beginPath(); mmCtx.moveTo(cx, cy); mmCtx.lineTo(tx, ty); mmCtx.stroke();
    mmCtx.fillStyle = 'rgba(250, 204, 21, 0.32)';
    mmCtx.beginPath(); mmCtx.arc(cx, cy, 7.5, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.fillStyle = '#facc15';
    mmCtx.beginPath(); mmCtx.arc(cx, cy, 3.8, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.strokeStyle = '#0f172a'; mmCtx.lineWidth = 1.2; mmCtx.stroke();
    mmCtx.restore();

    // Sleek compass pill badge (N ↑)
    mmCtx.save();
    mmCtx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    mmCtx.beginPath();
    mmCtx.roundRect(W - 34, 6, 28, 16, 8);
    mmCtx.fill();
    mmCtx.strokeStyle = 'rgba(255,255,255,0.22)'; mmCtx.lineWidth = 0.8; mmCtx.stroke();
    mmCtx.fillStyle = '#f8fafc';
    mmCtx.font = 'bold 9.5px "Segoe UI", sans-serif';
    mmCtx.fillText('N ↑', W - 28, 17.5);
    mmCtx.restore();
  }

  mmCanvas.addEventListener('click', (e) => {
    const rect = mmCanvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const wx = MM.minX + nx * (MM.maxX - MM.minX);
    const wz = MM.minZ + ny * (MM.maxZ - MM.minZ);
    let best = 0, bestD = Infinity;
    STOPS.forEach((s, i) => {
      if (i === 0) return;
      const d = Math.hypot(wx - s.target[0], wz - s.target[2]);
      if (d < bestD) { bestD = d; best = i; }
    });
    goToStop(best, false);
  });

  // =========================================================================
  // 15. TOUR ENGINE, WALK MODE & UI CONTROLS
  // =========================================================================
  const placesEl = document.getElementById('places');
  const capEl = document.getElementById('cap');
  const capTitle = document.getElementById('capTitle');
  const capSub = document.getElementById('capSub');
  const spotInfoTitle = document.getElementById('spotInfoTitle');
  const spotInfoDesc = document.getElementById('spotInfoDesc');
  const btnTour = document.getElementById('btnTour');
  const btnRain = document.getElementById('btnRain');
  const btnCine = document.getElementById('btnCine');
  const btnWalk = document.getElementById('btnWalk');
  const btnMap = document.getElementById('btnMap');
  const btnInfo = document.getElementById('btnInfo');
  const minimapWrap = document.getElementById('minimap-wrap');
  const infoPanel = document.getElementById('infoPanel');

  let activeStop = 0;
  let tourPlaying = true;
  let walkMode = false;
  let cineMode = false;
  let isTransitioning = false;
  let transStart = 0;
  const transDur = 1800;
  const startPos = new THREE.Vector3();
  const startTarget = new THREE.Vector3();
  const endPos = new THREE.Vector3();
  const endTarget = new THREE.Vector3();
  let tourTimer = 0;
  const tourDwell = 6.2;

  const placeBtns = STOPS.map((s, idx) => {
    const b = document.createElement('button');
    b.className = 'pill' + (idx === 0 ? ' on' : '');
    b.textContent = s.name;
    b.addEventListener('click', () => {
      if (walkMode) toggleWalk(false);
      goToStop(idx, false);
    });
    placesEl.appendChild(b);
    return b;
  });

  function updateCaptionAndInfo(idx) {
    const s = STOPS[idx];
    capTitle.textContent = s.name;
    capSub.textContent = s.sub;
    capEl.classList.remove('empty');
    spotInfoTitle.textContent = s.name;
    spotInfoDesc.textContent = s.desc;
    placeBtns.forEach((b, i) => b.classList.toggle('on', i === idx));
  }

  // Responsive camera distance scaling for portrait/mobile screens so ALL 22 stops fit cleanly with margin
  function getResponsivePos(basePos, baseTarget) {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    if (aspect >= 1.0) return basePos.slice();
    const scale = Math.min(2.05, Math.max(1.22, 1.05 / aspect));
    const dx = basePos[0] - baseTarget[0];
    const dy = basePos[1] - baseTarget[1];
    const dz = basePos[2] - baseTarget[2];
    return [
      baseTarget[0] + dx * scale,
      baseTarget[1] + Math.max(dy * (scale * 0.92), dy + 6),
      baseTarget[2] + dz * scale
    ];
  }
  function goToStop(idx, fromAuto = false) {
    activeStop = idx;
    if (!fromAuto) tourTimer = 0;
    const s = STOPS[idx];
    const rPos = getResponsivePos(s.pos, s.target);
    startPos.copy(camera.position);
    startTarget.copy(controls.target);
    endPos.set(...rPos);
    endTarget.set(...s.target);
    transStart = performance.now();
    isTransitioning = true;
    updateCaptionAndInfo(idx);
  }

  btnTour.addEventListener('click', () => {
    tourPlaying = !tourPlaying;
    btnTour.textContent = tourPlaying ? '⏸ থামাও' : '▶ ট্যুর চালাও';
    btnTour.classList.toggle('on', tourPlaying);
    if (tourPlaying) {
      tourTimer = 0;
      updateCaptionAndInfo(activeStop);
    }
    capEl.classList.toggle('empty', !tourPlaying);
  });

  // Mutually exclusive weather & lighting modes (selecting one cleanly clears all others!)
  const lightBtns = document.querySelectorAll('[data-light]');
  lightBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentLight = btn.dataset.light;
      isRaining = false;
      btnRain.classList.remove('on');
      lightBtns.forEach(b => b.classList.toggle('on', b === btn));
      applyAtmosphere();
    });
  });

  btnRain.addEventListener('click', () => {
    isRaining = !isRaining;
    if (isRaining) {
      currentLight = 'day';
      lightBtns.forEach(b => b.classList.remove('on'));
    } else {
      currentLight = 'day';
      lightBtns.forEach(b => b.classList.toggle('on', b.dataset.light === 'day'));
    }
    btnRain.classList.toggle('on', isRaining);
    applyAtmosphere();
  });

  function toggleCine(state) {
    cineMode = typeof state === 'boolean' ? state : !cineMode;
    document.body.classList.toggle('cine', cineMode);
    btnCine.classList.toggle('on', cineMode);
  }
  btnCine.addEventListener('click', () => toggleCine());
  document.getElementById('cine-exit').addEventListener('click', () => toggleCine(false));

  let walkYaw = 0;
  function toggleWalk(state) {
    walkMode = typeof state === 'boolean' ? state : !walkMode;
    document.body.classList.toggle('walking', walkMode);
    btnWalk.classList.toggle('on', walkMode);
    if (walkMode) {
      tourPlaying = false;
      isTransitioning = false;
      btnTour.textContent = '▶ ট্যুর চালাও';
      btnTour.classList.remove('on');
      // Temporarily relax OrbitControls distance/polar clamps so walk camera NEVER snaps backwards or tilts!
      controls.minDistance = 1;
      controls.maxPolarAngle = Math.PI * 0.55;
      // Clear eye-level street view well inside Main Gate (past signboard!) facing north up the drive
      camera.position.set(10, 2.3, 76);
      walkYaw = Math.PI;
      controls.target.set(10 + Math.sin(walkYaw) * 12, 2.1, 76 + Math.cos(walkYaw) * 12);
      camera.lookAt(controls.target);
      capTitle.textContent = 'হাঁটার মোড (Street Level)';
      capSub.textContent = 'W/A/S/D বা নিচের তীর বাটন ব্যবহার করুন';
      capEl.classList.remove('empty');
    } else {
      controls.minDistance = 24;
      controls.maxPolarAngle = Math.PI * 0.435;
      goToStop(activeStop, false);
    }
  }
  btnWalk.addEventListener('click', () => toggleWalk());

  btnMap.addEventListener('click', () => {
    const hidden = minimapWrap.classList.toggle('hidden');
    btnMap.classList.toggle('on', !hidden);
  });

  btnInfo.addEventListener('click', () => {
    const hidden = infoPanel.classList.toggle('hidden');
    btnInfo.classList.toggle('on', !hidden);
  });
  document.getElementById('closeInfo').addEventListener('click', () => {
    infoPanel.classList.add('hidden');
    btnInfo.classList.remove('on');
  });

  // Walk keyboard & D-pad controls
  const keys = { w: false, a: false, s: false, d: false };
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') keys.w = true;
    if (k === 's' || k === 'arrowdown') keys.s = true;
    if (k === 'a' || k === 'arrowleft') keys.a = true;
    if (k === 'd' || k === 'arrowright') keys.d = true;
    if (k === ' ' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); btnTour.click(); }
    if (k === 'm') btnMap.click();
    if (k === 'r') btnRain.click();
    if (k === 'c') toggleCine();
    if (k === 'escape' && cineMode) toggleCine(false);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') keys.w = false;
    if (k === 's' || k === 'arrowdown') keys.s = false;
    if (k === 'a' || k === 'arrowleft') keys.a = false;
    if (k === 'd' || k === 'arrowright') keys.d = false;
  });

  document.querySelectorAll('#pad button').forEach((btn) => {
    const k = btn.dataset.k;
    const down = (e) => { e.preventDefault(); keys[k] = true; btn.classList.add('pressed'); };
    const up = (e) => { e.preventDefault(); keys[k] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  });

  // Stop auto-transition on manual drag
  controls.addEventListener('start', () => {
    isTransitioning = false;
    tourTimer = 0;
  });

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // =========================================================================
  // 16. ANIMATION LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  const pondBaseY = pondGeo.attributes.position.array.slice();

  // Animated students walking along ALL major campus roads (Main Drive, Academic Ave, West Quarters, CST Ave, Mosque path)
  // Strict collision-free separated lanes for ALL walking students (never colliding head-on or with bikes!)
  const roadPaths = [
    { ax: 6.5, az: 98, bx: 6.5, bz: -124, speed: 3.1 },      // Main Drive west footpath (northbound)
    { ax: 13.5, az: -124, bx: 13.5, bz: 98, speed: 2.9 },    // Main Drive east footpath (southbound)
    { ax: 14, az: -66.1, bx: 96, bz: -66.1, speed: 2.7 },    // Academic Ave south side (eastbound)
    { ax: 96, az: -69.5, bx: 14, bz: -69.5, speed: 2.6 },    // Academic Ave north side (westbound)
    { ax: -36.1, az: -38, bx: -36.1, bz: -102, speed: 2.4 }, // West Teachers' Quarters east lane
    { ax: -39.5, az: -102, bx: -39.5, bz: -38, speed: 2.3 }, // West Teachers' Quarters west lane
    { ax: -36, az: -66.2, bx: 6, bz: -66.2, speed: 2.5 },    // West Academic connecting road (south lane)
    { ax: 14, az: -123.3, bx: 98, bz: -123.3, speed: 2.5 },  // CST North Avenue (eastbound)
    { ax: 98, az: -126.3, bx: 14, bz: -126.3, speed: 2.4 }   // CST North Avenue (westbound)
  ];
  const roadStudents = [];
  for (let i = 0; i < 20; i++) {
    const p = roadPaths[i % roadPaths.length];
    const stu = new THREE.Group();
    const shirt = new THREE.MeshStandardMaterial({ color: shirtCols[(i * 3) % shirtCols.length], roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.3), shirt);
    torso.position.y = 1.18; torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), skinMat);
    head.position.y = 1.78; head.castShadow = true;
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.52, 0.18),
      new THREE.MeshStandardMaterial({ color: shirtCols[(i + 2) % shirtCols.length], roughness: 0.9 }));
    pack.position.set(0, 1.18, -0.24);
    stu.add(torso, head, pack);
    const limbs = [];
    [-0.14, 0.14].forEach(lx => {
      const leg = new THREE.Group(); leg.position.set(lx, 0.82, 0);
      const lm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.2), trouserMat);
      lm.position.y = -0.39; leg.add(lm); stu.add(leg); limbs.push(leg);
    });
    [-0.33, 0.33].forEach(ax => {
      const arm = new THREE.Group(); arm.position.set(ax, 1.46, 0);
      const am = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 0.16), shirt);
      am.position.y = -0.3; arm.add(am); stu.add(arm); limbs.push(arm);
    });
    stu.scale.setScalar(1.42);
    scene.add(stu);
    const len = Math.hypot(p.bx - p.ax, p.bz - p.az);
    roadStudents.push({
      g: stu, limbs, p, len,
      heading: Math.atan2(p.bx - p.ax, p.bz - p.az),
      offset: ((i * 0.37) % 1) * len,
      speed: p.speed * (0.9 + (i % 3) * 0.1),
      phase: i * 1.4
    });
  }
  function updateRoadStudents(t) {
    if (typeof currentLight !== 'undefined' && currentLight === 'night') return;
    roadStudents.forEach(st => {
      const u = (st.offset + t * st.speed) % st.len;
      const f = u / st.len;
      const x = st.p.ax + (st.p.bx - st.p.ax) * f;
      const z = st.p.az + (st.p.bz - st.p.az) * f;
      const swing = Math.sin(t * 7.2 + st.phase) * 0.55;
      st.g.position.set(x, 0.11 + Math.abs(Math.sin(t * 7.2 + st.phase)) * 0.06, z);
      st.g.rotation.y = st.heading;
      st.limbs[0].rotation.x = swing; st.limbs[1].rotation.x = -swing;
      st.limbs[2].rotation.x = -swing * 0.8; st.limbs[3].rotation.x = swing * 0.8;
    });
  }
  updateRoadStudents(0);

  // Grand 3-storey Riverside Jame Mosque — north bank of Surma River beside Kazir Bazar Flyover!
  (function buildRiversideMosque() {
    const g = new THREE.Group();
    g.position.set(-99, 0, 120.0);
    const mWhite = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.72 });
    const mTeal = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 });
    const mGold = new THREE.MeshStandardMaterial({ color: 0xd9a62e, roughness: 0.35, metalness: 0.65 });
    const mDoor = new THREE.MeshStandardMaterial({ color: 0x134e4a, roughness: 0.7 });

    // Raised plinth + grand 3-storey white prayer hall
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.55, 12.2), concreteGreyMat);
    plinth.position.y = 0.28; plinth.receiveShadow = true;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(20.4, 10.2, 10.6), mWhite);
    hall.position.y = 5.65; hall.castShadow = true; hall.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.5, 11.6), concreteGreyMat);
    roof.position.y = 11.0; roof.castShadow = true;
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.75, 11.8), mWhite);
    parapet.position.y = 11.5;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(21.7, 0.32, 11.9), mTeal);
    trim.position.y = 11.15;
    // Clean horizontal floor band ledges between 1st, 2nd & 3rd storeys
    [3.9, 7.3].forEach(by => {
      const band = new THREE.Mesh(new THREE.BoxGeometry(20.9, 0.24, 11.1), mTeal);
      band.position.y = by; g.add(band);
    });
    g.add(plinth, hall, roof, parapet, trim);

    // 3-storey rows of doors & windows facing north (Technical Road) & south (Surma River)
    [-6.5, -2.2, 2.2, 6.5].forEach(dx => {
      [5.35, -5.35].forEach(fz => {
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.0, 0.16), mDoor);
        door.position.set(dx, 2.05, fz);
        const win2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.85, 0.16), windowMat);
        win2.position.set(dx, 5.55, fz);
        const win3 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.85, 0.16), windowMat);
        win3.position.set(dx, 8.95, fz);
        g.add(door, win2, win3);
      });
    });

    // Larger central drum + majestic white dome + golden finial
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 2.0, 24), mWhite);
    drum.position.y = 12.25; drum.castShadow = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mWhite);
    dome.position.y = 13.25; dome.castShadow = true;
    const domeRing = new THREE.Mesh(new THREE.TorusGeometry(4.22, 0.2, 8, 28), mTeal);
    domeRing.rotation.x = Math.PI / 2; domeRing.position.y = 13.25;
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 2.4, 8), mGold);
    finial.position.y = 18.4;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), mGold);
    orb.position.y = 17.85;
    g.add(drum, dome, domeRing, finial, orb);

    // Tall stately white minaret rising gracefully beside Kazir Bazar Flyover
    const mBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.8, 2.5), mWhite);
    mBase.position.set(-10.4, 1.4, -3.8); mBase.castShadow = true;
    const mShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.12, 19.5, 16), mWhite);
    mShaft.position.set(-10.4, 12.2, -3.8); mShaft.castShadow = true;
    const mBalc1 = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.38, 0.6, 16), mTeal);
    mBalc1.position.set(-10.4, 13.5, -3.8);
    const mBalc2 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.28, 0.55, 16), mTeal);
    mBalc2.position.set(-10.4, 19.2, -3.8);
    const mCap = new THREE.Mesh(new THREE.ConeGeometry(1.02, 3.0, 16), mTeal);
    mCap.position.set(-10.4, 23.2, -3.8);
    const mSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.8, 6), mGold);
    mSpire.position.set(-10.4, 25.2, -3.8);
    g.add(mBase, mShaft, mBalc1, mBalc2, mCap, mSpire);

    scene.add(g);
  })();

  // Clear any stray tree near the Technical Road / Main Drive / Khojarkhola Road
  function isRoadBlocked(x, z) {
    if (Math.abs(x - 10) < 7.5 && z > -130 && z < 115) return true; // Main drive + straight road
    if (Math.abs(z - 108) < 11) return true; // Technical Road
    if (Math.abs(z - 224) < 11) return true; // Sheikhghat Rd
    if (Math.abs(z + 3) < 7) return true;    // Railway
    if (x < -120 && x > -480 && Math.abs(z - 14) < 10) return true; // Khojarkhola Rd
    return false;
  }

  // Crisp continuous WHITE center divider + edge shoulder lines on ALL major roads (matching the Flyover Bridge!)
  (function addRealRoadMarkings() {
    const lineWMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6f8, roughness: 0.58, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    });
    function addRoadStripe(x, z, w, d, y = 0.18) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), lineWMat);
      m.position.set(x, y, z); scene.add(m);
    }
    // 1. Technical Road (z = 108, full 1800m stretch): solid white center + both edges!
    addRoadStripe(0, 108, 1800, 0.42);
    addRoadStripe(0, 102.1, 1800, 0.3);
    addRoadStripe(0, 113.9, 1800, 0.3);
    // 2. Sheikhghat–Kazirbazar Road (z = 224, full 1800m stretch)
    addRoadStripe(0, 224, 1800, 0.42);
    addRoadStripe(0, 218.6, 1800, 0.3);
    addRoadStripe(0, 229.4, 1800, 0.3);
    // 3. South continuation of Kazir Bazar Bridge road (x = -128, z = 362..570)
    addRoadStripe(-128, 466, 0.42, 208);
    addRoadStripe(-134.4, 466, 0.3, 208);
    addRoadStripe(-121.6, 466, 0.3, 208);
    // 4. West Khojarkhola Road (z = 14, x = -214..-470)
    addRoadStripe(-342, 14, 256, 0.4);
    addRoadStripe(-342, 7.6, 256, 0.28);
    addRoadStripe(-342, 20.4, 256, 0.28);
    // 5. Far-west North-South road (x = -470, z = 14..-1420)
    addRoadStripe(-470, -703, 0.4, 1434);
    addRoadStripe(-476.4, -703, 0.28, 1434);
    addRoadStripe(-463.6, -703, 0.28, 1434);
    // 6. Main Gate Drive (x = 10, z = 9..94 & z = -124..-18)
    addRoadStripe(10, 51, 0.28, 84, 0.19);
    addRoadStripe(5.9, 51, 0.2, 84, 0.19);
    addRoadStripe(14.1, 51, 0.2, 84, 0.19);
    // (No highway white center stripe inside the tiled campus north of Gate-2 / railway line)
  })();

  // Live Animated Cars & Motorcycles cruising on Technical Rd, Sheikhghat Rd & Kazir Bazar Flyover!
  const vehicles = [];
  const carColors = [0xdc2626, 0x2563eb, 0xf8fafc, 0xf59e0b, 0x16a34a, 0x475569, 0x0ea5e9, 0x991b1b];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const glassCarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.7 });
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, toneMapped: false });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: 0x991b1b, toneMapped: false });
  const vehicleNightGlows = [];
  function makeLightBeamTex(colorStr) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, colorStr);
    g.addColorStop(0.35, colorStr.replace('0.55', '0.26'));
    g.addColorStop(1.0, 'rgba(255,250,210,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(46, 0); ctx.lineTo(82, 0);
    ctx.lineTo(126, 256); ctx.lineTo(2, 256);
    ctx.closePath();
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const beamMat = new THREE.MeshBasicMaterial({
    map: makeLightBeamTex('rgba(255,248,196,0.55)'),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const tailGlowMat = new THREE.MeshBasicMaterial({
    map: makeLightBeamTex('rgba(255,48,48,0.45)'),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const hlBulbGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfff8c5, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const tlBulbGlowMat = new THREE.MeshBasicMaterial({
    color: 0xff2b2b, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false
  });

  function makeCarMesh(hex) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35, metalness: 0.45 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 4.6), bodyMat);
    body.position.y = 0.72; body.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.72, 2.35), bodyMat);
    cabin.position.set(0, 1.42, -0.2); cabin.castShadow = true;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 2.1), glassCarMat);
    win.position.set(0, 1.42, -0.2);
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.12), headLightMat); hlL.position.set(-0.68, 0.72, 2.32);
    const hlR = hlL.clone(); hlR.position.x = 0.68;
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.12), tailLightMat); tlL.position.set(-0.68, 0.74, -2.32);
    const tlR = tlL.clone(); tlR.position.x = 0.68;
    // Night/Evening glowing headlight cones on the road + taillight halos
    const nightGrp = new THREE.Group();
    [-0.68, 0.68].forEach(lx => {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 12.5), beamMat);
      beam.rotation.x = -Math.PI / 2; beam.position.set(lx, 0.18, 8.6);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), hlBulbGlowMat);
      bulb.position.set(lx, 0.72, 2.42);
      const tGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.6), tailGlowMat);
      tGlow.rotation.x = -Math.PI / 2; tGlow.rotation.z = Math.PI; tGlow.position.set(lx, 0.20, -4.1);
      const tBulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), tlBulbGlowMat);
      tBulb.position.set(lx, 0.74, -2.40);
      nightGrp.add(beam, bulb, tGlow, tBulb);
    });
    nightGrp.visible = (typeof currentLight !== 'undefined') && (currentLight === 'night' || currentLight === 'evening');
    vehicleNightGlows.push(nightGrp);
    [[-0.95, 1.35], [0.95, 1.35], [-0.95, -1.35], [0.95, -1.35]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10), tireMat);
      w.rotation.z = Math.PI / 2; w.position.set(wx, 0.38, wz); g.add(w);
    });
    g.add(body, cabin, win, hlL, hlR, tlL, tlR, nightGrp);
    return g;
  }

  function makeBikeMesh(hex) {
    const g = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.4, metalness: 0.5 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 1.9), bMat);
    frame.position.y = 0.65;
    const rider = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.85, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85 }));
    rider.position.set(0, 1.35, -0.1);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3 }));
    head.position.set(0, 1.95, -0.05);
    const bHl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.1), headLightMat); bHl.position.set(0, 0.92, 0.96);
    const bTl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.1), tailLightMat); bTl.position.set(0, 0.78, -0.96);
    const nightGrp = new THREE.Group();
    const bBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 8.5), beamMat);
    bBeam.rotation.x = -Math.PI / 2; bBeam.position.set(0, 0.18, 5.2);
    const bBulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), hlBulbGlowMat); bBulb.position.set(0, 0.92, 1.05);
    const bTGlow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), tlBulbGlowMat); bTGlow.position.set(0, 0.78, -1.04);
    nightGrp.add(bBeam, bBulb, bTGlow);
    nightGrp.visible = (typeof currentLight !== 'undefined') && (currentLight === 'night' || currentLight === 'evening');
    vehicleNightGlows.push(nightGrp);
    [-0.75, 0.75].forEach(wz => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10), tireMat);
      w.rotation.z = Math.PI / 2; w.position.set(0, 0.32, wz); g.add(w);
    });
    g.add(frame, rider, head, bHl, bTl, nightGrp);
    return g;
  }

  const trafficLanes = [
    { ax: -860, az: 105.0, bx: 860, bz: 105.0, y: 0.12, speed: 12, count: 9, bikeRatio: 0.4 },  // Technical Rd eastbound (all the way into mist!)
    { ax: 860, az: 111.0, bx: -860, bz: 111.0, y: 0.12, speed: 11, count: 9, bikeRatio: 0.35 }, // Technical Rd westbound
    { ax: -860, az: 221.0, bx: 860, bz: 221.0, y: 0.12, speed: 10.5, count: 8, bikeRatio: 0.3 },// Sheikhghat Rd eastbound
    { ax: 860, az: 227.0, bx: -860, bz: 227.0, y: 0.12, speed: 10, count: 8, bikeRatio: 0.35 },  // Sheikhghat Rd westbound
    // (Kazir Bazar Flyover traffic now runs along full continuous 3D CatmullRom curves below!)
    // (Campus Main Gate Drive is pedestrian-only — no motorcycles inside campus!)
    { ax: -225, az: 10.6, bx: -468, bz: 10.6, y: 0.12, speed: 9.5, count: 3, bikeRatio: 0.5 }    // Khojarkhola Rd westbound lane
  ];
  trafficLanes.forEach((lane, li) => {
    const len = Math.hypot(lane.bx - lane.ax, lane.bz - lane.az);
    const heading = Math.atan2(lane.bx - lane.ax, lane.bz - lane.az);
    for (let i = 0; i < lane.count; i++) {
      const isBike = ((i + li) % 10) / 10 < lane.bikeRatio;
      const mesh = isBike
        ? makeBikeMesh(carColors[(i * 3 + li) % carColors.length])
        : makeCarMesh(carColors[(i * 2 + li * 3) % carColors.length]);
      mesh.rotation.y = heading;
      scene.add(mesh);
      vehicles.push({ mesh, lane, len, offset: (i / lane.count) * len, speed: lane.speed * (0.9 + (i % 3) * 0.1) });
    }
  });

  // Continuous 3D Flyover Traffic Curves: ground road -> UP ramp -> OVER bridge -> DOWN curved ramp -> ground road!
  const flyoverPtsBase = [
    new THREE.Vector3(-128, 0.12, 560),
    new THREE.Vector3(-128, 0.12, 362),  // Bottom of south ramp
    new THREE.Vector3(-128, 6.0, 300),   // Mid south ramp
    new THREE.Vector3(-128, 12.5, 238),  // Top of south ramp (deck)
    new THREE.Vector3(-128, 12.5, 158),  // Center of river bridge deck
    new THREE.Vector3(-128, 12.5, 78),   // Top of north ramp (deck)
    new THREE.Vector3(-131, 10.1, 54),   // Curved north ramp point 1
    new THREE.Vector3(-142, 6.8, 32),    // Curved north ramp point 2
    new THREE.Vector3(-164, 3.6, 19),    // Curved north ramp point 3
    new THREE.Vector3(-192, 1.35, 14),   // Curved north ramp point 4
    new THREE.Vector3(-218, 0.12, 14),   // Flush onto Khojarkhola west road!
    new THREE.Vector3(-465, 0.12, 14)    // Far west junction
  ];
  const flyCurveN = new THREE.CatmullRomCurve3(flyoverPtsBase);
  const flyCurveS = new THREE.CatmullRomCurve3(flyoverPtsBase.slice().reverse());
  const flyVehicles = [];
  [
    { curve: flyCurveN, laneOffset: -3.6, count: 6, speed: 0.015 }, // South -> UP Bridge -> Curved Ramp -> West road
    { curve: flyCurveS, laneOffset: 3.6, count: 6, speed: 0.014 }   // West road -> UP Curved Ramp -> Bridge -> South road
  ].forEach((fc, ci) => {
    for (let i = 0; i < fc.count; i++) {
      const isBike = (i % 4 === 1);
      const mesh = isBike
        ? makeBikeMesh(carColors[(i * 3 + ci) % carColors.length])
        : makeCarMesh(carColors[(i * 2 + ci * 3 + 1) % carColors.length]);
      scene.add(mesh);
      flyVehicles.push({
        mesh, curve: fc.curve, offset: i / fc.count,
        speed: fc.speed * (0.92 + (i % 3) * 0.08),
        laneOffset: fc.laneOffset
      });
    }
  });

  function updateTraffic(t) {
    vehicles.forEach(v => {
      const f = ((v.offset + t * v.speed) % v.len) / v.len;
      const x = v.lane.ax + (v.lane.bx - v.lane.ax) * f;
      const z = v.lane.az + (v.lane.bz - v.lane.az) * f;
      v.mesh.position.set(x, v.lane.y, z);
    });
    // Smooth continuous 3D flyover cars/bikes climbing ramps, curving & descending onto ground roads!
    const upVec = new THREE.Vector3(0, 1, 0);
    flyVehicles.forEach(fv => {
      const u = (fv.offset + t * fv.speed) % 1;
      const pt = fv.curve.getPointAt(u);
      const tan = fv.curve.getTangentAt(u).normalize();
      const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
      pt.addScaledVector(right, fv.laneOffset);
      fv.mesh.position.copy(pt);
      fv.mesh.rotation.order = 'YXZ';
      fv.mesh.rotation.y = Math.atan2(tan.x, tan.z);
      fv.mesh.rotation.x = -Math.asin(Math.max(-0.9, Math.min(0.9, tan.y)));
    });
  }
  updateTraffic(0);

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Dynamic near-plane keeps mobile GPU depth precision rock-solid (eliminates Z-fighting flicker!)
    if (!walkMode) {
      const camDist = camera.position.distanceTo(controls.target);
      const targetNear = Math.max(isMobile ? 3.5 : 2.5, Math.min(28, camDist * (isMobile ? 0.065 : 0.03)));
      if (Math.abs(camera.near - targetNear) > 0.35) {
        camera.near = targetNear;
        camera.updateProjectionMatrix();
      }
    } else if (camera.near !== 1.2) {
      camera.near = 1.2;
      camera.updateProjectionMatrix();
    }

    // Gentle pond water ripple
    const pa = pondGeo.attributes.position.array;
    const amp = isRaining ? 0.14 : 0.06;
    for (let i = 0; i < pa.length; i += 3) {
      pa[i + 2] = pondBaseY[i + 2] + Math.sin(t * 1.8 + pa[i] * 0.25 + pa[i + 1] * 0.22) * amp;
    }
    pondGeo.attributes.position.needsUpdate = true;

    // Flag gentle wave
    flagMesh.rotation.y = Math.sin(t * 2.4) * 0.09;

    // Students walking around the pond path
    updatePondStudents(t);
    updateRoadStudents(t);
    updateTraffic(t);
    // Gentle blinking red aviation warning beacon on top of the Water Tank Tower sign
    if (typeof tankBeaconMat !== 'undefined') {
      const blink = Math.sin(t * 3.8) > 0.25;
      tankBeaconMat.color.setHex(blink ? 0xff2a2a : 0x551111);
    }
    // Flowing Surma River current ripples & gently bobbing drifting wooden boats (নৌকা)
    riverRippleTex.offset.x = -(t * 0.032) % 1;
    riverBoats.forEach(b => {
      b.g.position.x += b.dir * b.speed * 0.016;
      if (b.g.position.x > 680) b.g.position.x = -680;
      if (b.g.position.x < -680) b.g.position.x = 680;
      b.g.position.y = 0.08 + Math.sin(t * 2.1 + b.phase) * 0.08;
      b.g.rotation.z = Math.sin(t * 1.6 + b.phase) * 0.025;
    });
    // Gentle animated water ripples on the campus pond
    pondRippleTex.offset.x = (t * 0.014) % 1;
    pondRippleTex.offset.y = Math.sin(t * 0.35) * 0.04;

    // Rain animation
    if (isRaining) {
      const ra = rainGeo.attributes.position.array;
      for (let i = 0; i < ra.length; i += 3) {
        ra[i + 1] -= dt * 78;
        ra[i] += dt * 6;
        if (ra[i + 1] < 0) {
          ra[i + 1] = 85 + Math.random() * 15;
          ra[i] = (Math.random() - 0.5) * 240;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;
    }

    // Smooth camera transition
    if (isTransitioning) {
      const u = Math.min((performance.now() - transStart) / transDur, 1);
      const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      camera.position.lerpVectors(startPos, endPos, e);
      controls.target.lerpVectors(startTarget, endTarget, e);
      if (u >= 1) isTransitioning = false;
    } else if (walkMode) {
      const moveSpeed = 16 * dt;
      const turnSpeed = 1.9 * dt;
      if (keys.a) walkYaw += turnSpeed;
      if (keys.d) walkYaw -= turnSpeed;
      const dir = new THREE.Vector3(Math.sin(walkYaw), 0, Math.cos(walkYaw));
      if (keys.w) camera.position.addScaledVector(dir, moveSpeed);
      if (keys.s) camera.position.addScaledVector(dir, -moveSpeed);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -115, 95);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -182, 93);
      camera.position.y = 2.3;
      controls.target.set(camera.position.x + dir.x * 12, 2.1, camera.position.z + dir.z * 12);
    } else if (tourPlaying) {
      // Gentle orbital drift while dwelling
      tourTimer += dt;
      const angle = dt * 0.06;
      const rel = camera.position.clone().sub(controls.target);
      rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      camera.position.copy(controls.target).add(rel);
      if (tourTimer >= tourDwell) {
        tourTimer = 0;
        goToStop((activeStop + 1) % STOPS.length, true);
      }
    }

    // Keep camera safely above ground & outside major buildings during orbit/tilt
    if (!walkMode) {
      if (camera.position.y < 3.6) camera.position.y = 3.6;
      const keepOutBoxes = [
        [14, -61, 88, -35, 16],     // Academic Building
        [10, -146, 62, -128, 13],   // Computer Building
        [25, 16, 44, 42, 16],       // Regional Office
        [-74, 60, -6, 92, 13],      // Old Hall
        [-17, -127, 5, -105, 10],   // Girls' Hostel
        [88, -146, 120, -126, 19],  // Surma Chhatrabas
        [120, -105, 143, -85, 8],   // Campus Jame Mosque
        [90, -66, 107, -46, 7]      // Cycle Stand
      ];
      for (let i = 0; i < keepOutBoxes.length; i++) {
        const [x1, z1, x2, z2, maxY] = keepOutBoxes[i];
        if (camera.position.x > x1 && camera.position.x < x2 && camera.position.z > z1 && camera.position.z < z2 && camera.position.y < maxY) {
          camera.position.y = maxY;
        }
      }
    }
    if (walkMode) {
      camera.lookAt(controls.target);
    } else {
      controls.update();
    }
    renderer.render(scene, camera);
    if (++frameCount % 5 === 0) drawMiniMap();
  }

  // Boot immediately after first rendered frame (no artificial delay)
  let frameCount = 0;
  window.__SPI_READY__ = true;
  // Auto-collapse mini-map on small mobile screens so it never crowds the header
  if (isMobile && minimapWrap) {
    minimapWrap.classList.add('hidden');
    if (btnMap) btnMap.classList.remove('on');
  }
  // Apply responsive framing immediately on initial load for narrow mobile screens
  if (window.innerWidth < window.innerHeight) {
    const initPos = getResponsivePos(STOPS[0].pos, STOPS[0].target);
    camera.position.set(...initPos);
    controls.update();
  }
  applyAtmosphere();
  updateCaptionAndInfo(0);
  drawMiniMap();
  animate();
  requestAnimationFrame(() => document.getElementById('loader').classList.add('hide'));
});
