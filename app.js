import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';



// const STORAGE_KEY = 'cumple_universo_3d_v5';
// const OPENED_KEY = 'cumple_universo_3d_opened_v5';
function loadState() {}
function saveState() {}

const DEFAULT_QUALITIES = [
  { id: 'q1', emoji: '💛', quality: 'Empatía', message: 'Tienes un corazón capaz de sentir lo que otros callan. Que este nuevo año te devuelva multiplicado todo el cariño que siembras.' },
  { id: 'q2', emoji: '🎨', quality: 'Creatividad', message: 'Transformas lo cotidiano en algo luminoso y memorable. Nunca dejes de imaginar nuevos mundos.' },
  { id: 'q3', emoji: '🦁', quality: 'Valentía', message: 'Avanzas con firmeza incluso cuando el cielo parece nublado. Tu coraje inspira a quienes te rodean.' },
  { id: 'q4', emoji: '☀️', quality: 'Alegría', message: 'Tu risa cambia el clima de cualquier lugar. Que hoy tengas motivos reales y profundos para celebrar.' },
  { id: 'q5', emoji: '🎁', quality: 'Generosidad', message: 'Compartes tu tiempo, tu escucha y tu luz sin medidas. El universo es más cálido por tu generosidad.' },
  { id: 'q6', emoji: '🦉', quality: 'Sabiduría', message: 'Sabes leer entre líneas y ofrecer palabras que calman y orientan.' },
  { id: 'q7', emoji: '⚓', quality: 'Lealtad', message: 'Eres un refugio seguro en los días difíciles. Quienes te conocen saben que pueden contar contigo.' },
  { id: 'q8', emoji: '🌱', quality: 'Resiliencia', message: 'Cada desafío te ha hecho más fuerte y más lúcida. Floreces incluso en terrenos exigentes.' },
  { id: 'q9', emoji: '✨', quality: 'Luz propia', message: 'No necesitas competir con ninguna estrella: tu brillo es auténtico e irrepetible.' },
  { id: 'q10', emoji: '🧭', quality: 'Curiosidad', message: 'Sigues haciendo preguntas valientes y descubriendo horizontes. Que nunca se apague tu asombro.' }
];

const PALETTES = [
  [0xff6b9d, 0x9d6bff],
  [0x5ce1e6, 0x0284c7],
  [0xf6c453, 0xd97706],
  [0x34d399, 0x059669],
  [0xfb7185, 0xbe185d]
];

const state = {
  name: 'kristoffer',
  dedication: 'Que cada estrella que hoy se enciende te recuerde lo extraordinario que eres.',
  qualities: DEFAULT_QUALITIES.map((d) => ({ ...d })),
  openedIds: new Set(),
  isExploded: false,
  isOpening: false,
  soundEnabled: false,
  currentModalIndex: -1,
  currentModalIndex: -1,
  finaleStage: 'idle'
};

// DOM
const container = document.getElementById('scene-container');
const labelsLayer = document.getElementById('labels-layer');
const heroOverlay = document.getElementById('hero-overlay');
const birthdayNameEl = document.getElementById('birthday-name');
const birthdayDedicationEl = document.getElementById('birthday-dedication');
const progressCounter = document.getElementById('progress-counter');

const btnOpenGift = document.getElementById('btn-open-gift');
const btnReexplode = document.getElementById('btn-reexplode');
const btnCameraReset = document.getElementById('btn-camera-reset');
const btnCloseUniverse = document.getElementById('btn-close-universe');
const btnSound = document.getElementById('btn-sound');
const btnCustomize = document.getElementById('btn-customize');

const noteModal = document.getElementById('note-modal');
const modalEmoji = document.getElementById('modal-emoji');
const modalQuality = document.getElementById('modal-quality');
const modalMessage = document.getElementById('modal-message');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnPrevNote = document.getElementById('btn-prev-note');
const btnNextNote = document.getElementById('btn-next-note');

const customizeDrawer = document.getElementById('customize-drawer');
const btnCloseCustomize = document.getElementById('btn-close-customize');
const inputName = document.getElementById('input-name');
const inputDedication = document.getElementById('input-dedication');
const newEmoji = document.getElementById('new-emoji');
const newQuality = document.getElementById('new-quality');
const newMessage = document.getElementById('new-message');
const btnAddQuality = document.getElementById('btn-add-quality');
const formFeedback = document.getElementById('form-feedback');
const notesList = document.getElementById('notes-list');
const notesCount = document.getElementById('notes-count');
const btnResetDefaults = document.getElementById('btn-reset-defaults');
const btnResetOpened = document.getElementById('btn-reset-opened');
const btnSaveApply = document.getElementById('btn-save-apply');

// Audio Web Audio API

// cancion dedicada
const music = new Audio('./musica/cancion.mp3');
music.loop = true;
music.volume = 0.5;
music.addEventListener('error', () => {
  console.error('No se pudo cargar la canción:', music.src);
});
let musicStarted = false;
//sonido interactivo

let audioCtx = null;
function playChime(mode = 'explosion') {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const freqs = mode === 'explosion' ? [440, 554.37, 659.25, 880, 1108.73] : [659.25, 880, 1318.5];
    freqs.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.65);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.7);
      
    });
  } catch {
    // Ignorar si el navegador bloquea el audio
  }
}

// // Persistencia
// function loadState() {
//   try {
//     const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
//     if (saved) {
//       if (saved.name) state.name = saved.name;
//       if (saved.dedication) state.dedication = saved.dedication;
//       if (Array.isArray(saved.qualities) && saved.qualities.length) state.qualities = saved.qualities;
//     }
//     const opened = JSON.parse(localStorage.getItem(OPENED_KEY) || '[]');
//     if (Array.isArray(opened)) state.openedIds = new Set(opened);
//   } catch {
//     // Usar valores por defecto
//   }
// }

// function saveState() {
//   try {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify({
//       name: state.name,
//       dedication: state.dedication,
//       qualities: state.qualities
//     }));
//     localStorage.setItem(OPENED_KEY, JSON.stringify([...state.openedIds]));
//   } catch {
//     // Ignorar errores de cuota
//   }
// }

function updateHUD() {
  birthdayNameEl.textContent = state.name;
  birthdayDedicationEl.textContent = state.dedication;
  progressCounter.textContent = `${state.openedIds.size} / ${state.qualities.length} cualidades abiertas`;
  const showExplodedControls = state.isExploded;
  btnReexplode.classList.toggle('hidden', !showExplodedControls);
  btnCameraReset.classList.toggle('hidden', !showExplodedControls);
  btnCloseUniverse.classList.toggle('hidden', !showExplodedControls);
}

// Textura procedural de seda/tela para el regalo
function createSilkTexture(baseHex, accentHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.5, accentHex);
  grad.addColorStop(1, baseHex);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);

  // Micro-fibras de seda
  g.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  for (let y = 0; y < 256; y += 4) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y + Math.sin(y * 0.1) * 3);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Escena Three.js
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050816, 0.012);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 250);
camera.position.set(0, 2.2, 11.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 5;
controls.maxDistance = 26;

// Iluminación dinámica
const ambientLight = new THREE.AmbientLight(0x8fa8ff, 0.55);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
keyLight.position.set(8, 12, 9);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0xff6b9d, 14, 30);
rimLight.position.set(-7, -3, 6);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xf6c453, 0, 22);
coreLight.position.set(0, 0.5, 0);
scene.add(coreLight);

// Nebulosa volumétrica (ShaderMaterial)
const nebulaGeo = new THREE.SphereGeometry(65, 48, 48);
const nebulaMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    uTime: { value: 0 }
  },
  vertexShader: `
    varying vec3 vPos;
    void main() {
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    varying vec3 vPos;

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }

    void main() {
      vec3 dir = normalize(vPos);
      float n = noise(dir * 3.2 + uTime * 0.03) * 0.65 + noise(dir * 7.0 - uTime * 0.02) * 0.35;
      vec3 c1 = vec3(0.03, 0.04, 0.11);
      vec3 c2 = vec3(0.38, 0.16, 0.58);
      vec3 c3 = vec3(0.85, 0.25, 0.48);
      vec3 col = mix(c1, c2, smoothstep(0.38, 0.78, n));
      col = mix(col, c3, smoothstep(0.66, 0.96, n) * 0.55);
      gl_FragColor = vec4(col, 1.0);
    }
  `
});
scene.add(new THREE.Mesh(nebulaGeo, nebulaMat));

// Estrellas y polvo cósmico
function createStarField(count, radiusMin, radiusMax, size, opacity) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const tmpColor = new THREE.Color();
  const starPalette = [0xffffff, 0xffe9b5, 0xc7e5ff, 0xffc6df];

  for (let i = 0; i < count; i++) {
    const r = radiusMin + Math.random() * (radiusMax - radiusMin);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    tmpColor.setHex(starPalette[Math.floor(Math.random() * starPalette.length)]);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false
  });
  return new THREE.Points(geo, mat);
}

const starsFar = createStarField(2600, 22, 58, 0.16, 0.9);
const cosmicDust = createStarField(900, 4, 18, 0.08, 0.55);
scene.add(starsFar, cosmicDust);

// Regalo principal 3D
const heroGiftGroup = new THREE.Group();
const silkBodyTex = createSilkTexture('#5b21b6', '#9d6bff');
const silkLidTex = createSilkTexture('#be185d', '#ff6b9d');
const goldMat = new THREE.MeshStandardMaterial({
  color: 0xf6c453,
  metalness: 0.85,
  roughness: 0.22
});

const baseMesh = new THREE.Mesh(
  new THREE.BoxGeometry(2.6, 2.1, 2.6),
  new THREE.MeshStandardMaterial({ map: silkBodyTex, roughness: 0.42, metalness: 0.12 })
);
baseMesh.castShadow = true;
baseMesh.receiveShadow = true;
heroGiftGroup.add(baseMesh);

// Listones en la base
const ribbonV = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.14, 2.66), goldMat);
const ribbonH = new THREE.Mesh(new THREE.BoxGeometry(2.66, 2.14, 0.42), goldMat);
heroGiftGroup.add(ribbonV, ribbonH);

// Tapa con física de destape
const lidGroup = new THREE.Group();
lidGroup.position.set(0, 1.18, 0);
const lidMesh = new THREE.Mesh(
  new THREE.BoxGeometry(2.85, 0.58, 2.85),
  new THREE.MeshStandardMaterial({ map: silkLidTex, roughness: 0.35, metalness: 0.15 })
);
lidMesh.castShadow = true;
lidGroup.add(lidMesh);

const lidRibbon1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 2.9), goldMat);
const lidRibbon2 = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.62, 0.46), goldMat);
lidGroup.add(lidRibbon1, lidRibbon2);

// Lazo superior
for (const side of [-1, 1]) {
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.14, 16, 32), goldMat);
  bow.position.set(side * 0.42, 0.52, 0);
  bow.rotation.y = side * 0.45;
  lidGroup.add(bow);
}
heroGiftGroup.add(lidGroup);
scene.add(heroGiftGroup);

// Partículas de explosión
let burstPoints = null;
let burstVelocities = null;
let burstLife = 0;

function triggerParticleBurst() {
  if (burstPoints) {
    scene.remove(burstPoints);
    burstPoints.geometry.dispose();
    burstPoints.material.dispose();
  }
  const count = 420;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  burstVelocities = new Float32Array(count * 3);
  const color = new THREE.Color();
  const palette = [0xf6c453, 0xff6b9d, 0x9d6bff, 0x5ce1e6, 0xffffff];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0.6;
    positions[i * 3 + 2] = 0;

    const dir = new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() - 0.35,
      Math.random() - 0.5
    ).normalize();
    const speed = 3.5 + Math.random() * 9.5;
    burstVelocities[i * 3] = dir.x * speed;
    burstVelocities[i * 3 + 1] = dir.y * speed;
    burstVelocities[i * 3 + 2] = dir.z * speed;

    color.setHex(palette[Math.floor(Math.random() * palette.length)]);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.24,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    depthWrite: false
  });
  burstPoints = new THREE.Points(geo, mat);
  burstLife = 1.0;
  scene.add(burstPoints);
}

// Mini regalos 3D flotantes + etiquetas DOM
const miniGiftsGroup = new THREE.Group();
scene.add(miniGiftsGroup);
let miniGiftEntries = [];

function clearMiniGifts() {
  for (const entry of miniGiftEntries) {
    entry.tag.remove();
  }
  miniGiftsGroup.clear();
  miniGiftEntries = [];
  labelsLayer.innerHTML = '';
}

function buildMiniGifts() {
  clearMiniGifts();
  const total = state.qualities.length;

  state.qualities.forEach((item, index) => {
    const [hexA] = PALETTES[index % PALETTES.length];
    const g = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.95, 0.95),
      new THREE.MeshStandardMaterial({
        color: hexA,
        roughness: 0.35,
        metalness: 0.2,
        emissive: hexA,
        emissiveIntensity: state.openedIds.has(item.id) ? 0.35 : 0.12
      })
    );
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.98, 0.98), goldMat);
    g.add(box, ribbon);

    const angle = (index / total) * Math.PI * 2;
    const radius = index % 2 === 0 ? 5.2 : 7.4;
    const targetPos = new THREE.Vector3(
      Math.cos(angle) * radius,
      (Math.random() - 0.5) * 3.8,
      Math.sin(angle) * radius
    );

    g.position.set(0, 0.6, 0);
    g.userData.qualityIndex = index;
    miniGiftsGroup.add(g);

    const tag = document.createElement('button');
    tag.type = 'button';
    tag.className = 'gift-tag' + (state.openedIds.has(item.id) ? ' opened' : '');
    tag.textContent = `${item.emoji} ${item.quality}`;
    tag.addEventListener('click', () => openNoteModal(index));
    labelsLayer.appendChild(tag);

    miniGiftEntries.push({
      group: g,
      box,
      item,
      index,
      tag,
      targetPos,
      phase: Math.random() * Math.PI * 2,
      progress: 0
    });
  });
}

// Raycaster para clic directo en regalos 3D
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (!state.isExploded && !state.isOpening) {
    const hits = raycaster.intersectObjects(heroGiftGroup.children, true);
    if (hits.length > 0) startGiftExplosion();
    return;
  }

  const miniBoxes = miniGiftEntries.map((entry) => entry.box);
  const hits = raycaster.intersectObjects(miniBoxes, false);
  if (hits.length > 0) {
    const hitMesh = hits[0].object;
    const found = miniGiftEntries.find((entry) => entry.box === hitMesh);
    if (found) openNoteModal(found.index);
  }
});

let lidAnimProgress = 0;

function startGiftExplosion() {
  if (state.isOpening) return;
  state.isOpening = true;
  lidAnimProgress = 0;
  coreLight.intensity = 18;
  if (!musicStarted) {
  musicStarted = true;
  state.soundEnabled = true;
  btnSound.textContent = '🔊 Sonido: ON';
  music.play().catch((err) => console.error('play falló:', err));
}

  playChime('explosion');
  triggerParticleBurst();

  setTimeout(() => {
    state.isExploded = true;
    state.isOpening = false;
    heroGiftGroup.visible = false;
    heroOverlay.classList.add('hidden-scene');
    if (state.openedIds.size >= state.qualities.length) {
    state.openedIds.clear();
    saveState();
  }
    buildMiniGifts();
    updateHUD();
  }, 560);
}

function resetUniverse() {
  cleanupFinale();
  state.isExploded = false;
  state.isOpening = false;
  lidAnimProgress = 0;
  coreLight.intensity = 0;
  lidGroup.position.set(0, 1.18, 0);
  lidGroup.rotation.set(0, 0, 0);
  heroGiftGroup.visible = true;
  heroOverlay.classList.remove('hidden-scene');
  clearMiniGifts();
  camera.position.set(0, 2.2, 11.5);
  controls.target.set(0, 0, 0);
  updateHUD();
}

// Modal de lectura
function openNoteModal(index) {
  if (state.finaleStage !== 'idle') return;
  if (!state.qualities.length) return;
  const len = state.qualities.length;
  const safeIndex = ((index % len) + len) % len;
  state.currentModalIndex = safeIndex;
  const item = state.qualities[safeIndex];

  state.openedIds.add(item.id);
  saveState();
  updateHUD();

  const entry = miniGiftEntries[safeIndex];
  if (entry) {
    entry.tag.classList.add('opened');
    entry.box.material.emissiveIntensity = 0.35;
  }

  modalEmoji.textContent = item.emoji || '✨';
  modalQuality.textContent = item.quality;
  modalMessage.textContent = item.message;
  noteModal.classList.remove('hidden');
  playChime('open');
}

function closeNoteModal() {
  noteModal.classList.add('hidden');
  checkFinale();
}

// Panel de personalización
function renderNotesList() {
  notesCount.textContent = state.qualities.length;
  notesList.innerHTML = '';

  state.qualities.forEach((q, idx) => {
    const row = document.createElement('div');
    row.className = 'note-item';
    row.innerHTML = `
      <div>
        <p class="note-item__title">${q.emoji} ${q.quality}</p>
        <p class="note-item__msg">${q.message}</p>
      </div>
      <button type="button" class="btn-delete" data-idx="${idx}">Eliminar</button>
    `;
    notesList.appendChild(row);
  });

  notesList.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.qualities.length <= 1) {
        formFeedback.textContent = 'Debe quedar al menos una cualidad.';
        formFeedback.classList.remove('hidden');
        return;
      }
      state.qualities.splice(Number(btn.dataset.idx), 1);
      formFeedback.classList.add('hidden');
      renderNotesList();
    });
  });
}

function openCustomize() {
  inputName.value = state.name;
  inputDedication.value = state.dedication;
  formFeedback.classList.add('hidden');
  renderNotesList();
  customizeDrawer.classList.remove('hidden');
}

function closeCustomize() {
  customizeDrawer.classList.add('hidden');
}

// Eventos UI de botones 
btnOpenGift.addEventListener('click', startGiftExplosion);
btnReexplode.addEventListener('click', () => {
   if (state.finaleStage !== 'idle') return;
  triggerParticleBurst();
  playChime('explosion');
  buildMiniGifts();
});
btnCameraReset.addEventListener('click', () => {
  camera.position.set(0, 2.2, 11.5);
  controls.target.set(0, 0, 0);
});
btnCloseUniverse.addEventListener('click', resetUniverse);

btnSound.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  btnSound.textContent = state.soundEnabled ? '🔊 Sonido: ON' : '🔇 Sonido: OFF';
  if (state.soundEnabled) {
    music.play().catch(() => {});
    playChime('open');
  } else {
    music.pause();
  }
});

btnCloseModal.addEventListener('click', closeNoteModal);
noteModal.addEventListener('click', (e) => {
  if (e.target === noteModal) closeNoteModal();
});
btnPrevNote.addEventListener('click', () => openNoteModal(state.currentModalIndex - 1));
btnNextNote.addEventListener('click', () => openNoteModal(state.currentModalIndex + 1));

btnCustomize.addEventListener('click', openCustomize);
btnCloseCustomize.addEventListener('click', closeCustomize);
customizeDrawer.addEventListener('click', (e) => {
  if (e.target === customizeDrawer) closeCustomize();
});

btnAddQuality.addEventListener('click', () => {
  const emoji = (newEmoji.value || '✨').trim();
  const quality = newQuality.value.trim();
  const message = newMessage.value.trim();
  if (!quality || !message) {
    formFeedback.textContent = 'Completa la cualidad y su mensaje.';
    formFeedback.classList.remove('hidden');
    return;
  }
  formFeedback.classList.add('hidden');
  state.qualities.push({
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    emoji,
    quality,
    message
  });
  newQuality.value = '';
  newMessage.value = '';
  renderNotesList();
});

btnResetDefaults.addEventListener('click', () => {
  state.qualities = DEFAULT_QUALITIES.map((d) => ({ ...d }));
  renderNotesList();
});

btnResetOpened.addEventListener('click', () => {
  state.openedIds.clear();
  saveState();
  updateHUD();
  if (state.isExploded) buildMiniGifts();
});

btnSaveApply.addEventListener('click', () => {
  const name = inputName.value.trim();
  const dedication = inputDedication.value.trim();
  if (name) state.name = name;
  if (dedication) state.dedication = dedication;
  saveState();
  updateHUD();
  closeCustomize();
  if (state.isExploded) buildMiniGifts();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});



// ================= FINAL: METEORITO =================
const METEOR_START = new THREE.Vector3(-30, 18, -34);
const METEOR_END = new THREE.Vector3(0, 0.6, 0);
const METEOR_DURATION = 2.4;   // segundos de vuelo
const TRAIL_COUNT = 160;       // partículas de la estela

let meteorT = 0;               // progreso del vuelo: 0 → 1
let shake = 0;                 // intensidad del temblor
let shockwave = null;
let finaleTimer = null;
let typingTimer = null;

// Textura de resplandor dibujada con canvas
function createGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 240, 200, 1)');
  grad.addColorStop(0.3, 'rgba(255, 140, 40, 0.7)');
  grad.addColorStop(1, 'rgba(255, 60, 0, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// 1) La roca: una esfera de 20 caras (icosaedro) deformada
const rockGeo = new THREE.IcosahedronGeometry(1.1, 1);
const rp = rockGeo.attributes.position;
for (let i = 0; i < rp.count; i++) {
  const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
  const k = 0.9 + 0.22 * Math.sin(x * 3.1 + z * 1.7) * Math.cos(y * 2.7 + x * 1.3);
  rp.setXYZ(i, x * k, y * k, z * k);
}
const meteorRock = new THREE.Mesh(
  rockGeo,
  new THREE.MeshStandardMaterial({
    color: 0x4a3328, roughness: 0.95,
    emissive: 0xff4d00, emissiveIntensity: 0.8,
    flatShading: true
  })
);

// 2) El resplandor: un sprite que siempre mira a la cámara
const meteorGlow = new THREE.Sprite(new THREE.SpriteMaterial({
  map: createGlowTexture(),
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  transparent: true
}));
meteorGlow.scale.set(6, 6, 1);

// 3) Luz naranja que ilumina lo que el meteorito va pasando
const meteorLight = new THREE.PointLight(0xff7a2a, 30, 30);

// 4) Todo junto en un grupo para moverlo como una sola pieza
const meteorGroup = new THREE.Group();
meteorGroup.add(meteorRock, meteorGlow, meteorLight);
meteorGroup.visible = false;
scene.add(meteorGroup);

// 5) La estela: puntos que se quedan atrás y se van apagando
const trailPos = new Float32Array(TRAIL_COUNT * 3);
const trailCol = new Float32Array(TRAIL_COUNT * 3);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
const trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({
  size: 0.45, vertexColors: true, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false
}));
trail.frustumCulled = false;
trail.visible = false;
scene.add(trail);
let trailHead = 0;


// logica del final del meteoro 
const finaleModal = document.getElementById('finale-modal');
const finaleText = document.getElementById('finale-text');
const btnFinaleClose = document.getElementById('btn-finale-close');
const flashEl = document.getElementById('flash');

// Cambia este texto por el tuyo. \n\n separa los párrafos.
function buildFinaleMessage() {
  return `${state.name}, mientras el universo estallaba entendí algo: ninguna de las diez cualidades que abriste alcanza para describirte.

Eres de esas personas que, sin darse cuenta, hacen que los demás se sientan mejor. Tu forma de escuchar, de reírte y de quedarte cuando hace falta no se aprende: se nace con ella.

Gracias por todo lo que eres y por todo lo que das. Ojalá este nuevo año te devuelva, multiplicado, todo el cariño que siembras.

Feliz cumpleaños mi toff. TE AMOOOOOOO!!!! 💛`;
}

function typeText(el, text, speed = 20) {
  clearInterval(typingTimer);
  el.textContent = '';
  let i = 0;
  typingTimer = setInterval(() => {
    i++;
    el.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(typingTimer);
  }, speed);
}

// ¿Ya abrió todas?
function checkFinale() {
  if (
    state.finaleStage === 'idle' &&
    state.isExploded &&
    state.openedIds.size >= state.qualities.length
  ) {
    startMeteor();
  }
}

function startMeteor() {
  state.finaleStage = 'meteor';
  meteorT = 0;
  trailHead = 0;
  trailCol.fill(0);
  meteorGroup.position.copy(METEOR_START);
  meteorGroup.visible = true;
  trail.visible = true;
  playChime('explosion');
}

function detonate() {
  state.finaleStage = 'blast';
  meteorGroup.visible = false;
  trail.visible = false;

  triggerParticleBurst();     // reutilizamos tu explosión de partículas
  coreLight.intensity = 80;   // luz fuerte en el centro
  shake = 1;                  // temblor de pantalla
  playChime('explosion');

  // Destello blanco
  flashEl.classList.add('on');
  requestAnimationFrame(() => requestAnimationFrame(() => flashEl.classList.remove('on')));

  // Onda expansiva: un anillo que crece
  shockwave = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 1, 64),
    new THREE.MeshBasicMaterial({
      color: 0xffb36b, transparent: true, opacity: 0.9,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  shockwave.position.copy(METEOR_END);
  shockwave.lookAt(camera.position);
  scene.add(shockwave);

  // Cada mini regalo sale disparado desde el centro
  for (const entry of miniGiftEntries) {
    entry.tag.style.display = 'none';
    entry.blastDir = entry.group.position.clone().sub(METEOR_END).normalize();
    entry.blastSpeed = 14 + Math.random() * 12;
  }

  finaleTimer = setTimeout(showFinale, 2200);
}

function showFinale() {
  state.finaleStage = 'done';
  finaleModal.classList.remove('hidden');
  typeText(finaleText, buildFinaleMessage());
}

function cleanupFinale() {
  clearTimeout(finaleTimer);
  clearInterval(typingTimer);
  state.finaleStage = 'idle';
  meteorGroup.visible = false;
  trail.visible = false;
  if (shockwave) {
    scene.remove(shockwave);
    shockwave.geometry.dispose();
    shockwave.material.dispose();
    shockwave = null;
  }
  shake = 0;
  renderer.domElement.style.transform = '';
  finaleModal.classList.add('hidden');
}

// Se llama en cada cuadro desde animate()
function updateFinale(dt) {
  if (state.finaleStage === 'meteor') {
    meteorT = Math.min(1, meteorT + dt / METEOR_DURATION);
    const e = meteorT * meteorT;                 // acelera al caer
    meteorGroup.position.lerpVectors(METEOR_START, METEOR_END, e);
    meteorGroup.scale.setScalar(0.6 + e * 1.4);  // se ve más grande al acercarse
    meteorRock.rotation.x += dt * 3;
    meteorRock.rotation.y += dt * 2;

    // Nace una partícula de estela en la posición actual
    trailPos[trailHead * 3]     = meteorGroup.position.x + (Math.random() - 0.5) * 0.5;
    trailPos[trailHead * 3 + 1] = meteorGroup.position.y + (Math.random() - 0.5) * 0.5;
    trailPos[trailHead * 3 + 2] = meteorGroup.position.z + (Math.random() - 0.5) * 0.5;
    trailHead = (trailHead + 1) % TRAIL_COUNT;

    // Las más viejas se apagan
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const age = (trailHead - i + TRAIL_COUNT) % TRAIL_COUNT;
      const b = 1 - age / TRAIL_COUNT;
      trailCol[i * 3] = b;
      trailCol[i * 3 + 1] = b * 0.45;
      trailCol[i * 3 + 2] = b * 0.1;
    }
    trailGeo.attributes.position.needsUpdate = true;
    trailGeo.attributes.color.needsUpdate = true;

    if (meteorT >= 1) detonate();
  }

  if (state.finaleStage === 'blast' || state.finaleStage === 'done') {
    coreLight.intensity = Math.max(0, coreLight.intensity - dt * 45);
  }

  if (shockwave) {
    shockwave.scale.addScalar(dt * 40);
    shockwave.material.opacity -= dt * 0.8;
    if (shockwave.material.opacity <= 0) {
      scene.remove(shockwave);
      shockwave.geometry.dispose();
      shockwave.material.dispose();
      shockwave = null;
    }
  }

  // Temblor: movemos el canvas unos píxeles
  if (shake > 0) {
    const px = shake * 14;
    renderer.domElement.style.transform =
      `translate(${(Math.random() - 0.5) * px}px, ${(Math.random() - 0.5) * px}px)`;
    shake = Math.max(0, shake - dt * 1.4);
    if (shake === 0) renderer.domElement.style.transform = '';
  }
}

btnFinaleClose.addEventListener('click', resetUniverse);


// Loop principal
const clock = new THREE.Clock();
const projVec = new THREE.Vector3();

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  nebulaMat.uniforms.uTime.value = elapsed;
  starsFar.rotation.y += dt * 0.015;
  cosmicDust.rotation.y -= dt * 0.03;

  if (!state.isExploded && heroGiftGroup.visible) {
    heroGiftGroup.position.y = Math.sin(elapsed * 1.6) * 0.25;
    heroGiftGroup.rotation.y += dt * 0.35;
  }

  if (state.isOpening) {
    lidAnimProgress = Math.min(1, lidAnimProgress + dt * 2.4);
    lidGroup.position.y = 1.18 + lidAnimProgress * 3.4;
    lidGroup.rotation.z = -lidAnimProgress * 0.65;
    coreLight.intensity = 18 * (1 - lidAnimProgress * 0.4);
  }

  // Actualizar ráfaga de partículas
  if (burstPoints && burstLife > 0) {
    const posAttr = burstPoints.geometry.getAttribute('position');
    for (let i = 0; i < posAttr.count; i++) {
      posAttr.array[i * 3] += burstVelocities[i * 3] * dt;
      posAttr.array[i * 3 + 1] += burstVelocities[i * 3 + 1] * dt;
      posAttr.array[i * 3 + 2] += burstVelocities[i * 3 + 2] * dt;
      burstVelocities[i * 3] *= 0.96;
      burstVelocities[i * 3 + 1] *= 0.96;
      burstVelocities[i * 3 + 2] *= 0.96;
    }
    posAttr.needsUpdate = true;
    burstLife -= dt * 0.85;
    burstPoints.material.opacity = Math.max(0, burstLife);
  }

  // Actualizar mini regalos 3D y sus etiquetas proyectadas
  if (state.isExploded) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const entry of miniGiftEntries) {
      if (state.finaleStage === 'blast' || state.finaleStage === 'done') {
    entry.group.position.addScaledVector(entry.blastDir, entry.blastSpeed * dt);
    entry.group.scale.multiplyScalar(Math.max(0, 1 - dt * 1.5));
    entry.group.rotation.x += dt * 6;
    continue;
  }

  entry.progress = Math.min(1, entry.progress + dt * 1.8);

      entry.progress = Math.min(1, entry.progress + dt * 1.8);
      const ease = 1 - Math.pow(1 - entry.progress, 3);
      const bobY = Math.sin(elapsed * 1.8 + entry.phase) * 0.32;

      entry.group.position.lerp(
        new THREE.Vector3(entry.targetPos.x, entry.targetPos.y + bobY, entry.targetPos.z),
        0.08 + ease * 0.1
      );
      entry.group.rotation.y += dt * 0.65;
      entry.group.rotation.x += dt * 0.25;

      projVec.copy(entry.group.position).project(camera);
      const visible = projVec.z < 1;
      entry.tag.style.display = visible ? 'block' : 'none';
      if (visible) {
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        entry.tag.style.left = `${sx}px`;
        entry.tag.style.top = `${sy}px`;
      }
    }
  }
  updateFinale(dt);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

loadState();
updateHUD();
animate();