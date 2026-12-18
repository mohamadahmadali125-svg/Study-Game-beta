(()=>{
'use strict';

const RARITY_DEF = window.SGCore?.RARITY_DEF || {
  common: { label: 'عادي', color: '#94a3b8' },
  uncommon: { label: 'غير شائع', color: '#22c55e' },
  rare: { label: 'نادر', color: '#3b82f6' },
  epic: { label: 'ملحمي', color: '#a855f7' },
  legendary: { label: 'أسطوري', color: '#ec4899' },
  mythic: { label: 'ميثيك', color: '#ef4444' }
};
const MAX_UPGRADE_LV = window.SGCore?.MAX_UPGRADE_LV || 5;
const isPeerOnline = p => window.SGCore?.isPeerCurrentlyOnline
  ? window.SGCore.isPeerCurrentlyOnline(p)
  : Boolean(p && p.isOnline === true && Number(p.lastSeen || 0) > 0 && (Date.now() - Number(p.lastSeen)) < 90000);

const outfits = [
  ['تيشرت دراسة رديء', 'pubg_default', '#6b7280', '#4b5563', '#9ca3af', 'common', 'free', 0, true],
  ['بدلة الفرعون الذهبية', 'pharaoh', '#171a24', '#eab308', '#3b82f6', 'mythic', 'uc', 800, false],
  ['S17 Dragon Monarch', 'armor', '#7f1d1d', '#fbbf24', '#fde047', 'mythic', 'crate', 0, false],
  ['S19 Frozen Monarch', 'armor', '#0ea5e9', '#e0f2fe', '#ffffff', 'mythic', 'crate', 0, false]
].map((d, i) => ({
  id: 'o' + (i + 1), name: d[0], kind: 'outfits', style: d[1], color: d[2], color2: d[3],
  accent: d[4], rarity: d[5], source: d[6], price: d[7], owned: d[8], lv: 1
}));

const heads = [
  ['بدون غطاء', 'none', '#000', '#000', '#000', 'common', 'free', 0, true],
  ['تاج الغازي', 'crown', '#f4c34f', '#b45309', '#38bdf8', 'mythic', 'crate', 0, false]
].map((d, i) => ({
  id: 'h' + i, name: d[0], kind: 'head', style: d[1], color: d[2], color2: d[3],
  accent: d[4], rarity: d[5], source: d[6], price: d[7], owned: d[8], lv: 1
}));

const pants = [
  ['بنطال رديء', 'pants', '#52525b', '#3f3f46', 'common', 'free', 0, true]
].map((d, i) => ({
  id: 'p' + i, name: d[0], kind: 'pants', style: d[1], color: d[2], accent: d[3],
  rarity: d[4], source: d[5], price: d[6], owned: d[7], lv: 1
}));

const shoes = [
  ['حذاء أساسي', 'sneakers', '#cbd5e1', '#94a3b8', 'common', 'free', 0, true]
].map((d, i) => ({
  id: 's' + i, name: d[0], kind: 'shoes', style: d[1], color: d[2], accent: d[3],
  rarity: d[4], source: d[5], price: d[6], owned: d[7], lv: 1
}));

const accs = [
  ['بدون إكسسوار', 'none', '#000', '#000', 'common', 'free', 0, true],
  ['نظارة المختبر', 'glasses', '#67e8f9', '#0f172a', 'rare', 'bp', 1500, false]
].map((d, i) => ({
  id: 'a' + i, name: d[0], kind: 'accessories', style: d[1], color: d[2], accent: d[3],
  rarity: d[4], source: d[5], price: d[6], owned: d[7], lv: 1
}));

const weapons = [
  ['M416 Default', 'AR', 35, 'common', 'free', 0, true, '#1e293b', '#0f172a', '#38bdf8'],
  ['M416 Glacier', 'AR', 38, 'mythic', 'crate', 0, false, '#e0f2fe', '#7dd3fc', '#ffffff'],
  ['AWM Dragon', 'Sniper', 65, 'mythic', 'crate', 0, false, '#7f1d1d', '#f4c34f', '#fde047']
].map((d, i) => ({
  id: 'w' + (i + 1), name: d[0], kind: 'weaponSkins', type: d[1], dmg: d[2],
  rarity: d[3], source: d[4], price: d[5], owned: d[6], color: d[7], color2: d[8], accent: d[9], lv: 1
}));

const attachments = [
  { id: 'at_suppressor', name: 'كاتم صوت', slot: 'muzzle', rarity: 'epic', source: 'bp', price: 2400, owned: false, bonus: 4 }
];

const gears = [
  { id: 'g_bag1', name: 'حقيبة Lv.1', kind: 'bag', level: 1, rarity: 'common', source: 'bp', price: 800, owned: true, bonus: 1 },
  { id: 'g_helmet3', name: 'خوذة Lv.3', kind: 'helmet', level: 3, rarity: 'epic', source: 'silver', price: 3800, owned: false, bonus: 6 }
];

window.SGCharacterData = { outfits, heads, pants, shoes, accs, weapons, attachments, gears };

const thumbCache = new Map();
function getThumb(item) {
  if (!item) return '';
  const key = `${item.kind || 'item'}|${item.id || ''}|${item.lv || 1}`;
  if (thumbCache.has(key)) return thumbCache.get(key);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const rar = RARITY_DEF[item.rarity] || RARITY_DEF.common;

  ctx.fillStyle = '#0d1826';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = rar.color;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 118, 118);

  ctx.fillStyle = item.color || '#38bdf8';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(30, 26, 68, 56, 12) : ctx.rect(30, 26, 68, 56);
  ctx.fill();

  ctx.fillStyle = item.accent || '#f4c34f';
  ctx.fillRect(42, 92, 44, 8);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px Tahoma, Arial';
  ctx.textAlign = 'center';
  ctx.fillText(String(item.name || '').slice(0, 16), 64, 116);

  const url = c.toDataURL();
  thumbCache.set(key, url);
  return url;
}

function drawCurrencyThumb(cur, amt) {
  const key = `cur_${cur}_${amt}`;
  if (thumbCache.has(key)) return thumbCache.get(key);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071320';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#f4c34f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffe08b';
  ctx.font = 'bold 18px Tahoma, Arial';
  ctx.textAlign = 'center';
  ctx.fillText(String(cur || '').toUpperCase(), 64, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Tahoma, Arial';
  ctx.fillText('+' + amt, 64, 84);
  const url = c.toDataURL();
  thumbCache.set(key, url);
  return url;
}

let yaw = 0.25;
let dragging = false;
let lastX = 0;
let lobbyScene = null;
let lobbyComp = null;
let renderers = [];
let gltfTemplate = null;
let gltfLoading = false;

function buildFallbackCharacter(outfitId) {
  const THREE = window.THREE;
  const g = new THREE.Group();
  const st = window.st || {};
  const wardrobe = st.sgWardrobe || outfits;
  const equipped = st.sgEquipped || {};
  const eq = wardrobe.find(x => x.id === (outfitId || equipped.outfits)) || outfits[0];
  const lv = eq.lv || 1;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: eq.color || '#6b7280',
    roughness: 0.45,
    metalness: 0.25 + (lv - 1) * 0.12
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: eq.accent || '#f4c34f',
    emissive: eq.rarity === 'mythic' ? (eq.color2 || '#f4c34f') : '#000000',
    emissiveIntensity: eq.rarity === 'mythic' ? 0.35 : 0,
    roughness: 0.35,
    metalness: 0.6
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: st.sgAppearance?.skin || '#e8b288',
    roughness: 0.65
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 1.0, 18), bodyMat);
  torso.position.y = 1.1;
  g.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 18), accentMat);
  belt.position.y = 0.66;
  g.add(belt);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 18), skinMat);
  head.position.y = 1.82;
  g.add(head);

  const headItem = wardrobe.find(x => x.id === equipped.head);
  if (headItem && headItem.style === 'crown') {
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.18, 6), accentMat);
    crown.position.y = 2.08;
    g.add(crown);
  }

  return g;
}

function applyCharacterStyle(group, outfitId) {
  const st = window.st || {};
  const wardrobe = st.sgWardrobe || outfits;
  const eq = wardrobe.find(x => x.id === (outfitId || st.sgEquipped?.outfits)) || outfits[0];
  const lv = eq.lv || 1;
  group.traverse(obj => {
    if (!obj.isMesh || !obj.material) return;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (mat && mat.color) {
      const tint = new window.THREE.Color(eq.color || '#6b7280');
      mat.color.lerp(tint, 0.35);
      if ('metalness' in mat) mat.metalness = Math.min(0.95, 0.2 + (lv - 1) * 0.12);
    }
  });
}

function buildCharacter(outfitId) {
  const THREE = window.THREE;
  if (!THREE) return null;
  if (gltfTemplate) {
    const clone = gltfTemplate.clone(true);
    applyCharacterStyle(clone, outfitId);
    return clone;
  }
  return buildFallbackCharacter(outfitId);
}

function ensureGltfLoaded() {
  if (gltfLoading || gltfTemplate || !window.THREE) return;
  const Loader = window.THREE.GLTFLoader || window.GLTFLoader;
  if (typeof Loader !== 'function') return;
  gltfLoading = true;
  const loader = new Loader();
  loader.load(
    './character.glb',
    gltf => {
      gltfTemplate = gltf.scene || gltf;
      const box = new window.THREE.Box3().setFromObject(gltfTemplate);
      const size = new window.THREE.Vector3();
      box.getSize(size);
      const height = size.y || 1;
      const scale = 1.95 / height;
      gltfTemplate.scale.setScalar(scale);
      const center = new window.THREE.Vector3();
      box.getCenter(center);
      gltfTemplate.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      gltfLoading = false;
      rebuildAll();
    },
    undefined,
    () => {
      gltfLoading = false;
    }
  );
}

function syncCompanionInLobby() {
  if (!lobbyScene || !window.THREE) return;
  if (lobbyComp) {
    lobbyScene.remove(lobbyComp);
    lobbyComp = null;
  }
  const cf = window.st?.companionFriend;
  if (cf && isPeerOnline(cf)) {
    lobbyComp = buildCharacter(cf.outfitId);
    if (lobbyComp) {
      lobbyComp.position.set(0.88, 0, -0.15);
      lobbyScene.add(lobbyComp);
    }
  }
}

function setupStage(canvas, kind = 'lobby') {
  const THREE = window.THREE;
  if (!THREE || !canvas) return;
  const existing = renderers.find(x => x.canvas === canvas);
  if (existing) return existing;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const w = canvas.clientWidth || 300;
  const h = canvas.clientHeight || 240;
  const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 50);

  scene.add(new THREE.AmbientLight(0xffffff, 1.15));
  const dir = new THREE.DirectionalLight(0xffe9a6, 1.35);
  dir.position.set(2, 4, 3);
  scene.add(dir);

  camera.position.set(0, 1.25, 3.9);
  camera.lookAt(0, 1.0, 0);

  const charGroup = buildCharacter();
  if (charGroup) scene.add(charGroup);

  const entry = { canvas, renderer, scene, camera, charGroup, kind };
  renderers.push(entry);

  if (kind === 'lobby') {
    lobbyScene = scene;
    syncCompanionInLobby();
  }

  canvas.addEventListener('pointerdown', e => {
    dragging = true;
    lastX = e.clientX;
  });
  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    yaw += (e.clientX - lastX) * 0.012;
    lastX = e.clientX;
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  ensureGltfLoaded();
  return entry;
}

function rebuildAll() {
  renderers = renderers.filter(x => x.canvas && x.canvas.isConnected);
  renderers.forEach(entry => {
    if (entry.charGroup) entry.scene.remove(entry.charGroup);
    entry.charGroup = buildCharacter();
    if (entry.charGroup) {
      entry.charGroup.rotation.y = yaw;
      entry.scene.add(entry.charGroup);
    }
  });
  syncCompanionInLobby();
}

let loopStarted = false;
function renderLoop() {
  loopStarted = true;
  requestAnimationFrame(renderLoop);
  renderers = renderers.filter(x => x.canvas && x.canvas.isConnected);
  renderers.forEach(({ canvas, renderer, scene, camera, charGroup }) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w && h && (canvas.width !== w || canvas.height !== h)) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (charGroup) charGroup.rotation.y = yaw;
    renderer.render(scene, camera);
  });
}

function initLobbyCanvas() {
  const lobbyCanvas = document.getElementById('sgCharCanvas');
  if (lobbyCanvas) setupStage(lobbyCanvas, 'lobby');
  if (!loopStarted && window.THREE) renderLoop();
}

window.charEngine = { rebuild: rebuildAll };
window.syncCompanionInLobby = syncCompanionInLobby;
window.SGChar3D = { getThumb, drawCurrencyThumb, setupStage, MAX_UPGRADE_LV };

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLobbyCanvas);
} else {
  initLobbyCanvas();
}
})();
