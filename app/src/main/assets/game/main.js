import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* Edit these five hex codes to change the skin tone button. */
const SKIN_TONES = ['#f6dcc8', '#efc9ae', '#d9a982', '#b8815a', '#7d5232'];
const SKIN_NAMES = ['Porcelain', 'Fair', 'Olive', 'Tan', 'Deep'];
const ROSE_TONE = new THREE.Color(0xc0735c);
const DEEP_ROSE = new THREE.Color(0xb26850);

const POSES = ['idle', 'tpose', 'hips', 'recline'];
const POSE_LABELS = {
  idle: 'Pose: Idle',
  tpose: 'Pose: T-pose',
  hips: 'Pose: Hands on hips',
  recline: 'Pose: Reclining',
};

const $ = (id) => document.getElementById(id);

const state = {
  skin: 0,
  hair: true,
  tPose: false,
  pose: 'idle',
  spin: true,
  paused: false,
  hidden: false,
};

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0d12);
scene.fog = new THREE.Fog(0x0b0d12, 5.5, 12);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 40);

/* ---------------------------- lights ---------------------------- */
scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x141018, 0.62));

const key = new THREE.DirectionalLight(0xfff1e2, 2.15);
key.position.set(2.4, 3.6, 3.1);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 12;
key.shadow.camera.left = -2;
key.shadow.camera.right = 2;
key.shadow.camera.top = 3;
key.shadow.camera.bottom = -1;
key.shadow.bias = -0.0012;
scene.add(key);

const rim = new THREE.DirectionalLight(0x9fc5e8, 1.55);
rim.position.set(-2.8, 2.2, -2.6);
scene.add(rim);

const fill = new THREE.DirectionalLight(0xffd9b0, 0.55);
fill.position.set(-1.6, 1.4, 2.2);
scene.add(fill);

/* ---------------------------- stage ---------------------------- */
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(2.6, 64),
  new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.92, metalness: 0.04 }),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const ring = new THREE.Mesh(
  new THREE.RingGeometry(0.62, 0.66, 72),
  new THREE.MeshBasicMaterial({ color: 0xe9b77c, transparent: true, opacity: 0.34, side: THREE.DoubleSide }),
);
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.002;
scene.add(ring);

/* --------------------------- materials --------------------------- */
const skinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(SKIN_TONES[0]), roughness: 0.62, metalness: 0.02 });
const nippleMat = new THREE.MeshStandardMaterial({ color: 0xd08a74, roughness: 0.6 });
const vulvaMat = new THREE.MeshStandardMaterial({ color: 0xc08571, roughness: 0.55 });
const lipMat = new THREE.MeshStandardMaterial({ color: 0xc2705f, roughness: 0.45 });
const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f2ec, roughness: 0.35 });
const irisMat = new THREE.MeshStandardMaterial({ color: 0x40301f, roughness: 0.3 });
const hairMat = new THREE.MeshStandardMaterial({ color: 0x2f2016, roughness: 0.72, metalness: 0.06 });

/* --------------------------- character --------------------------- */
const root = new THREE.Group();
/* The skeleton is modelled with the pelvis at 0.92; dropping the root plants the soles on the pad. */
root.position.y = -0.09;
scene.add(root);

const body = new THREE.Group();
root.add(body);

function mesh(geo, mat, parent, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function lathe(profile, mat, parent, segs) {
  const pts = profile.map((p) => new THREE.Vector2(p[0], p[1]));
  const g = new THREE.LatheGeometry(pts, segs || 40);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/* pelvis + hips */
const pelvis = new THREE.Group();
pelvis.position.y = 0.92;
body.add(pelvis);

lathe([
  [0.001, -0.17], [0.075, -0.16], [0.126, -0.11], [0.152, -0.03],
  [0.152, 0.03], [0.138, 0.09], [0.118, 0.13],
], skinMat, pelvis, 44);

mesh(new THREE.SphereGeometry(0.093, 26, 18), skinMat, pelvis, -0.068, -0.045, -0.075).scale.set(1.02, 1.12, 0.82);
mesh(new THREE.SphereGeometry(0.093, 26, 18), skinMat, pelvis, 0.068, -0.045, -0.075).scale.set(1.02, 1.12, 0.82);

const mons = mesh(new THREE.SphereGeometry(0.075, 24, 16), skinMat, pelvis, 0, -0.07, 0.075);
mons.scale.set(1.15, 0.9, 0.7);

/* vulva: soft crease under the mound so the base mesh reads as fully nude */
const vulva = mesh(new THREE.SphereGeometry(0.032, 20, 14), vulvaMat, pelvis, 0, -0.135, 0.09);
vulva.scale.set(0.95, 1.3, 0.55);

/* torso */
const torsoPivot = new THREE.Group();
torsoPivot.position.y = 1.03;
body.add(torsoPivot);

const torso = lathe([
  [0.108, 0], [0.118, 0.05], [0.126, 0.11], [0.142, 0.18],
  [0.158, 0.25], [0.166, 0.31], [0.152, 0.355], [0.108, 0.385], [0.062, 0.4],
], skinMat, torsoPivot, 46);
torso.scale.z = 0.82;

const navel = mesh(new THREE.SphereGeometry(0.022, 14, 10), skinMat, torsoPivot, 0, 0.13, 0.104);
navel.scale.set(1, 1.15, 0.5);

const chestPivot = new THREE.Group();
chestPivot.position.y = 0.27;
torsoPivot.add(chestPivot);

[-1, 1].forEach((side) => {
  const b = mesh(new THREE.SphereGeometry(0.086, 26, 20), skinMat, chestPivot, side * 0.083, 0.008, 0.108);
  b.scale.set(1.02, 0.95, 0.88);
  b.rotation.z = side * -0.1;
  const n = mesh(new THREE.SphereGeometry(0.021, 16, 12), nippleMat, chestPivot, side * 0.086, 0.006, 0.182);
  n.scale.set(1, 1, 0.6);
});

/* shoulders + arms */
function buildArm(side) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.172, 0.085, 0);
  chestPivot.add(shoulder);

  mesh(new THREE.SphereGeometry(0.055, 20, 14), skinMat, shoulder, 0, 0, 0).scale.set(1, 1, 0.9);

  const upper = mesh(new THREE.CapsuleGeometry(0.042, 0.2, 10, 18), skinMat, shoulder, 0, -0.14, 0);
  upper.scale.set(1, 1, 0.94);

  const elbow = new THREE.Group();
  elbow.position.y = -0.27;
  shoulder.add(elbow);
  mesh(new THREE.SphereGeometry(0.04, 16, 12), skinMat, elbow, 0, 0, 0);

  const fore = mesh(new THREE.CapsuleGeometry(0.034, 0.19, 10, 16), skinMat, elbow, 0, -0.13, 0);
  fore.scale.set(1, 1, 0.92);

  const hand = mesh(new THREE.CapsuleGeometry(0.034, 0.075, 8, 14), skinMat, elbow, 0, -0.265, 0.004);
  hand.scale.set(1.1, 1, 0.55);

  return { shoulder, elbow };
}

const armL = buildArm(1);
const armR = buildArm(-1);

/* neck + head */
const neck = mesh(new THREE.CylinderGeometry(0.047, 0.056, 0.075, 20), skinMat, chestPivot, 0, 0.135, -0.004);

const headPivot = new THREE.Group();
headPivot.position.y = 0.17;
chestPivot.add(headPivot);

const head = mesh(new THREE.SphereGeometry(0.098, 30, 24), skinMat, headPivot, 0, 0.055, 0);
head.scale.set(0.92, 1.1, 0.98);

const jaw = mesh(new THREE.SphereGeometry(0.07, 22, 16), skinMat, headPivot, 0, -0.005, 0.012);
jaw.scale.set(0.92, 0.9, 0.92);

/* face */
[-1, 1].forEach((side) => {
  const eye = mesh(new THREE.SphereGeometry(0.0195, 16, 12), eyeWhiteMat, headPivot, side * 0.034, 0.055, 0.083);
  eye.scale.set(1.25, 0.92, 0.6);
  mesh(new THREE.SphereGeometry(0.0092, 12, 10), irisMat, headPivot, side * 0.034, 0.055, 0.092);
  const brow = mesh(new THREE.CapsuleGeometry(0.0055, 0.032, 6, 8), hairMat, headPivot, side * 0.035, 0.085, 0.085);
  brow.rotation.z = Math.PI / 2;
  brow.rotation.y = side * 0.12;
});

const nose = mesh(new THREE.CapsuleGeometry(0.011, 0.026, 6, 10), skinMat, headPivot, 0, 0.032, 0.093);
nose.rotation.x = 0.32;

const lips = mesh(new THREE.SphereGeometry(0.019, 14, 10), lipMat, headPivot, 0, -0.005, 0.086);
lips.scale.set(1.5, 0.62, 0.5);

[-1, 1].forEach((side) => {
  mesh(new THREE.SphereGeometry(0.024, 12, 10), skinMat, headPivot, side * 0.088, 0.04, 0.005).scale.set(0.5, 1.15, 0.9);
});

/* hair */
const hair = new THREE.Group();
headPivot.add(hair);

const cap = mesh(new THREE.SphereGeometry(0.105, 30, 22, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat, hair, 0, 0.062, -0.004);
cap.scale.set(0.98, 1.12, 1.04);

const backHair = mesh(new THREE.CapsuleGeometry(0.083, 0.2, 10, 18), hairMat, hair, 0, -0.03, -0.052);
backHair.scale.set(1, 1, 0.72);

[-1, 1].forEach((side) => {
  const strand = mesh(new THREE.CapsuleGeometry(0.03, 0.16, 8, 12), hairMat, hair, side * 0.082, -0.02, 0.012);
  strand.scale.set(0.9, 1, 0.7);
});

/* legs */
function buildLeg(side) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.083, -0.045, 0);
  pelvis.add(hip);

  const thigh = mesh(new THREE.CapsuleGeometry(0.072, 0.31, 12, 20), skinMat, hip, 0, -0.2, 0);
  thigh.scale.set(1, 1, 0.94);

  const knee = new THREE.Group();
  knee.position.y = -0.4;
  hip.add(knee);
  mesh(new THREE.SphereGeometry(0.058, 18, 12), skinMat, knee, 0, 0, 0.004).scale.set(0.95, 1, 0.95);

  const shin = mesh(new THREE.CapsuleGeometry(0.048, 0.28, 10, 18), skinMat, knee, 0, -0.17, 0);
  shin.scale.set(1, 1, 0.9);

  mesh(new THREE.SphereGeometry(0.042, 14, 10), skinMat, knee, 0, -0.31, 0.002).scale.set(0.95, 1, 1);

  const foot = mesh(new THREE.CapsuleGeometry(0.042, 0.12, 8, 14), skinMat, knee, 0, -0.34, 0.048);
  foot.rotation.x = Math.PI / 2;
  foot.scale.set(1, 1, 0.62);

  return { hip, knee };
}

const legL = buildLeg(1);
const legR = buildLeg(-1);

/* every pose is a target set the frame lerps towards */
const poseTargets = {
  idle: { armZ: 0.14, elbowZ: 0.24, hipZ: 0.018, kneeX: 0.02, rootX: 0, rootY: -0.09, armX: 0.05 },
  tpose: { armZ: 1.55, elbowZ: 0.0, hipZ: 0.07, kneeX: 0.0, rootX: 0, rootY: -0.09, armX: 0.0 },
  hips: { armZ: 0.2, elbowZ: 1.3, hipZ: 0.1, kneeX: 0.05, rootX: 0, rootY: -0.09, armX: 0.16 },
  recline: { armZ: 0.34, elbowZ: 1.0, hipZ: 0.18, kneeX: 0.55, rootX: -0.95, rootY: -0.35, armX: 0.3 },
};

const poseMix = {
  armZ: poseTargets.idle.armZ,
  elbowZ: poseTargets.idle.elbowZ,
  hipZ: poseTargets.idle.hipZ,
  kneeX: poseTargets.idle.kneeX,
  rootX: 0,
  rootY: -0.09,
  armX: 0.05,
};

let idleTime = 0;

/* --------------------------- orbit camera --------------------------- */
const TARGET_Y = 0.85;
const HOME_ORBIT = { theta: 0.42, phi: 1.34 };

function homeRadius() {
  return window.innerHeight > window.innerWidth ? 2.55 : 2.35;
}

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, TARGET_Y, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.09;
controls.rotateSpeed = 0.85;
controls.zoomSpeed = 0.9;
controls.minDistance = 1.15;
controls.maxDistance = 5.2;
controls.minPolarAngle = 0.55;
controls.maxPolarAngle = 1.72;
controls.enablePan = false;
controls.autoRotateSpeed = 1.7;
controls.autoRotate = state.spin;
/* one finger orbits, two fingers pinch-zoom */
controls.touches.ONE = THREE.TOUCH.ROTATE;
controls.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;

const CAMERA_PRESETS = {
  front: { theta: 0.0, phi: 1.46, radius: 2.5, ty: TARGET_Y },
  bust: { theta: 0.18, phi: 1.5, radius: 1.2, ty: 1.34 },
  rear: { theta: Math.PI, phi: 1.4, radius: 2.45, ty: TARGET_Y },
};

/* Puts the camera at a known orbit position and lets the controls take over from there. */
function placeCamera(theta, phi, radius, ty) {
  const sp = Math.sin(phi);
  controls.target.set(0, ty, 0);
  camera.position.set(
    radius * sp * Math.sin(theta),
    ty + radius * Math.cos(phi),
    radius * sp * Math.cos(theta),
  );
  camera.lookAt(controls.target);
  controls.update();
}

function resetView() {
  placeCamera(HOME_ORBIT.theta, HOME_ORBIT.phi, homeRadius(), TARGET_Y);
  hideHint();
  markPreset('full');
}

function setCameraPreset(name) {
  const preset = CAMERA_PRESETS[name];
  if (!preset) {
    resetView();
    return;
  }
  placeCamera(preset.theta, preset.phi, preset.radius, preset.ty);
  hideHint();
  markPreset(name);
}

function markPreset(name) {
  ['front', 'bust', 'rear', 'full'].forEach((id) => {
    const btn = $('cam' + id.charAt(0).toUpperCase() + id.slice(1));
    if (btn) btn.classList.toggle('on', id === name);
  });
}

canvas.addEventListener('pointerdown', hideHint);

/* --------------------------- ui --------------------------- */
const btnSkin = $('btnSkin');
const btnHair = $('btnHair');
const btnPose = $('btnPose');
const btnSpin = $('btnSpin');
const skinDot = $('skinDot');
const skinLabel = $('skinLabel');

let hintHandle = 0;

function hintTimer() {
  hintHandle = setTimeout(hideHint, 4200);
}

function hideHint() {
  clearTimeout(hintHandle);
  const h = $('hint');
  if (h) h.classList.add('gone');
}

function applySkin() {
  const hex = SKIN_TONES[state.skin];
  skinMat.color.set(hex);
  nippleMat.color.set(hex).lerp(ROSE_TONE, 0.5);
  vulvaMat.color.set(hex).lerp(DEEP_ROSE, 0.55);
  skinDot.style.background = hex;
  skinLabel.textContent = 'Skin: ' + SKIN_NAMES[state.skin];
}

function applyHair() {
  hair.visible = state.hair;
  btnHair.classList.toggle('on', state.hair);
}

function applyPose() {
  if (!POSES.includes(state.pose)) state.pose = 'idle';
  state.tPose = state.pose === 'tpose';
  btnPose.textContent = POSE_LABELS[state.pose];
  btnPose.classList.toggle('on', state.pose !== 'idle');
}

function applySpin() {
  controls.autoRotate = state.spin;
  btnSpin.classList.toggle('on', state.spin);
}

function syncUi() {
  applySkin();
  applyHair();
  applyPose();
  applySpin();
  markPreset('full');
}

function persist() {
  try {
    localStorage.setItem('characterSettings', JSON.stringify(state));
  } catch (err) { /* storage full or blocked */ }
  try {
    if (window.Android && window.Android.saveSettings) {
      window.Android.saveSettings(JSON.stringify(state));
    }
  } catch (err) { /* bridge missing */ }
}

function setPose(name) {
  state.pose = POSES.includes(name) ? name : 'idle';
  applyPose();
  persist();
}

btnSkin.addEventListener('click', () => {
  state.skin = (state.skin + 1) % SKIN_TONES.length;
  applySkin();
  persist();
});

btnHair.addEventListener('click', () => {
  state.hair = !state.hair;
  applyHair();
  persist();
});

btnPose.addEventListener('click', () => {
  const next = POSES[(POSES.indexOf(state.pose) + 1) % POSES.length];
  setPose(next);
});

btnSpin.addEventListener('click', () => {
  state.spin = !state.spin;
  applySpin();
  persist();
});

$('btnReset').addEventListener('click', resetView);
$('camFront').addEventListener('click', () => setCameraPreset('front'));
$('camBust').addEventListener('click', () => setCameraPreset('bust'));
$('camRear').addEventListener('click', () => setCameraPreset('rear'));
$('camFull').addEventListener('click', resetView);

function setPaused(value) {
  state.paused = value;
  $('pause').classList.toggle('hidden', !value);
  try {
    if (window.Android && window.Android.onPausedChanged) window.Android.onPausedChanged(value);
  } catch (err) { /* bridge missing */ }
}

$('btnResume').addEventListener('click', () => setPaused(false));
$('btnExit').addEventListener('click', () => {
  if (window.Android && window.Android.requestExit) {
    window.Android.requestExit();
  } else {
    setPaused(false);
  }
});

window.arinHandleBack = () => {
  if (state.paused) {
    if (window.Android && window.Android.requestExit) window.Android.requestExit();
  } else {
    setPaused(true);
  }
};

document.addEventListener('visibilitychange', () => {
  state.hidden = document.hidden;
  lastTime = performance.now();
  if (document.hidden && !state.paused) setPaused(true);
});

window.arinApplySettings = () => {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem('characterSettings') || 'null');
  } catch (err) { stored = null; }

  if (stored && typeof stored === 'object') {
    state.skin = Math.abs(parseInt(stored.skin, 10) || 0) % SKIN_TONES.length;
    state.hair = stored.hair !== false;
    state.pose = POSES.includes(stored.pose) ? stored.pose : (stored.tPose === true ? 'tpose' : 'idle');
    state.spin = stored.spin !== false;
  } else if (window.Android && window.Android.getSettings) {
    try {
      const s = JSON.parse(window.Android.getSettings());
      state.skin = Math.abs(parseInt(s.skin, 10) || 0) % SKIN_TONES.length;
      state.hair = s.hair !== false;
      state.pose = s.tpose === true ? 'tpose' : 'idle';
      state.spin = s.spin !== false;
    } catch (err) { /* keep defaults */ }
  }
  syncUi();
  if (state.spin) controls.autoRotate = true;
};

/* --------------------------- loop --------------------------- */
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);

  const stamp = typeof now === 'number' ? now : performance.now();
  let dt = (stamp - lastTime) / 1000;
  lastTime = stamp;
  if (state.hidden) return;
  dt = Math.min(Math.max(dt, 0), 0.05);

  if (state.paused) {
    renderer.render(scene, camera);
    return;
  }

  idleTime += dt;

  const target = poseTargets[state.pose] || poseTargets.idle;
  const mix = Math.min(1, dt * 6);
  poseMix.armZ += (target.armZ - poseMix.armZ) * mix;
  poseMix.elbowZ += (target.elbowZ - poseMix.elbowZ) * mix;
  poseMix.hipZ += (target.hipZ - poseMix.hipZ) * mix;
  poseMix.kneeX += (target.kneeX - poseMix.kneeX) * mix;
  poseMix.rootX += (target.rootX - poseMix.rootX) * mix;
  poseMix.rootY += (target.rootY - poseMix.rootY) * mix;
  poseMix.armX += (target.armX - poseMix.armX) * mix;

  const idleAmp = state.pose === 'idle' ? 1 : 0.28;
  const breathe = Math.sin(idleTime * 1.55) * 0.5 + 0.5;
  const sway = Math.sin(idleTime * 0.72);
  const slow = Math.sin(idleTime * 0.42);

  /* +X arm needs a positive roll to swing outwards; the -X arm mirrors it. */
  const armZ = poseMix.armZ + Math.sin(idleTime * 1.15) * 0.03 * idleAmp;

  armL.shoulder.rotation.z = armZ;
  armR.shoulder.rotation.z = -armZ;
  armL.shoulder.rotation.x = poseMix.armX + Math.sin(idleTime * 0.9) * 0.02 * idleAmp;
  armR.shoulder.rotation.x = poseMix.armX - Math.sin(idleTime * 0.9) * 0.02 * idleAmp;

  armL.elbow.rotation.z = -poseMix.elbowZ;
  armR.elbow.rotation.z = poseMix.elbowZ;

  chestPivot.scale.setScalar(1 + breathe * 0.012);
  chestPivot.position.y = 0.27 + breathe * 0.004;
  torso.scale.x = 1 + breathe * 0.006;
  torso.scale.y = 1 + breathe * 0.004;

  root.rotation.z = sway * 0.011 * idleAmp;
  root.rotation.x = poseMix.rootX;
  root.position.x = sway * 0.006 * idleAmp;
  root.position.y = poseMix.rootY;
  body.rotation.y = slow * 0.06 * idleAmp;

  legL.hip.rotation.z = -poseMix.hipZ;
  legR.hip.rotation.z = poseMix.hipZ;
  legL.knee.rotation.x = poseMix.kneeX;
  legR.knee.rotation.x = poseMix.kneeX;

  headPivot.rotation.y = Math.sin(idleTime * 0.47) * 0.2 * idleAmp;
  headPivot.rotation.x = Math.sin(idleTime * 0.31) * 0.05 * idleAmp;
  headPivot.rotation.z = Math.sin(idleTime * 0.61) * 0.025 * idleAmp;

  controls.update(dt);
  renderer.render(scene, camera);
}

/* --------------------------- boot --------------------------- */
function layout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  controls.target.set(0, TARGET_Y, 0);
  const dist = camera.position.distanceTo(controls.target);
  if (!Number.isFinite(dist) || dist < 0.01) {
    resetView();
  } else {
    controls.update();
  }
}

window.addEventListener('resize', layout);
window.addEventListener('orientationchange', () => setTimeout(layout, 220));

let booted = false;

function boot() {
  if (booted) return;
  booted = true;
  syncUi();
  resetView();
  layout();
  lastTime = performance.now();
  requestAnimationFrame(animate);
  hintTimer();

  requestAnimationFrame(() => {
    const loader = $('loader');
    if (loader) {
      loader.classList.add('done');
      setTimeout(() => {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
      }, 520);
    }
  });
}

function fatal(err) {
  const msg = $('fatalMsg');
  if (msg) msg.textContent = 'Could not start the 3D viewer: ' + (err && err.message ? err.message : err);
  const f = $('fatal');
  if (f) f.classList.remove('hidden');
  const loader = $('loader');
  if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
  window.arinReady = false;
}

function launch() {
  try {
    boot();
    window.arinReady = true;
    window.viewer = { scene, camera, renderer, controls, state, SKIN_TONES, resetView, setCameraPreset, setPose };
  } catch (err) {
    fatal(err);
  }
}

window.arinDispose = () => {
  try {
    controls.dispose();
    renderer.dispose();
  } catch (err) { /* already gone */ }
};

/* 18+ gate: shown once, remembered after the first tap */
function gateConfirmed() {
  try {
    return localStorage.getItem('ageOk') === '1';
  } catch (err) {
    return false;
  }
}

const gate = $('gate');
const btnAge = $('btnAge');

if (btnAge) {
  btnAge.addEventListener('click', () => {
    try {
      localStorage.setItem('ageOk', '1');
    } catch (err) { /* storage blocked */ }
    window.arinPending = false;
    if (gate) gate.classList.add('hidden');
    launch();
  });
}

if (gateConfirmed()) {
  if (gate) gate.classList.add('hidden');
  launch();
} else {
  window.arinPending = true;
  if (gate) gate.classList.remove('hidden');
  layout();
}
