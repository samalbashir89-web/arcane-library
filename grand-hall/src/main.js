import * as THREE from 'three';
import { SplatMesh, SparkRenderer } from '@sparkjsdev/spark';

// ---- device profile (splat budgets: computer ≤5M, phone 1–2M, Quest ≤1M) ----
const touch = matchMedia('(pointer:coarse)').matches;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowEnd = touch || (navigator.hardwareConcurrency || 8) <= 4;

const st = document.getElementById('st');
const bar = document.querySelector('#bar i');
const go = document.getElementById('go');
document.getElementById('how').textContent = touch
  ? 'Drag to look · joystick to walk'
  : 'Drag to look · W A S D or arrows to walk';

// ---- renderer (no MSAA: it costs and does not help splats) ----
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  st.textContent = 'This device could not start 3D graphics.';
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, lowEnd ? 1.25 : 1.5));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07080b);
const spark = new SparkRenderer({ renderer, lodSplatScale: lowEnd ? 0.5 : 1.0 });
scene.add(spark);

// ---- player rig: always move localFrame, never the camera (same rig works in VR later) ----
// Start pose = Atlas's first view (fov from fy=742.5 at 720px tall)
const EYE = 1.42;
const localFrame = new THREE.Group();
scene.add(localFrame);
const camera = new THREE.PerspectiveCamera(
  2 * Math.atan(360 / 742.5) * 180 / Math.PI, innerWidth / innerHeight, 0.05, 200);
localFrame.add(camera);
const q0 = new THREE.Quaternion(0.11366, 0.31405, -0.03888, 0.94178);
const e0 = new THREE.Euler().setFromQuaternion(q0, 'YXZ');
let yaw = e0.y, pitch = e0.x;
const home = new THREE.Vector3(0, EYE, 0);
localFrame.position.copy(home);

// Walkable area until the collider mesh exists: a circle around the start
// (keeps the player where the generated hall holds together).
const WALK_RADIUS = 4;

// ---- world ----
let world;
(async () => {
  try {
    // The world ships as 2 base64 text parts (the host only serves text types).
    const PARTS = ['./worlds/grand-hall-v1.part0.txt', './worlds/grand-hall-v1.part1.txt'];
    const total = 43493060;
    const texts = [];
    let got = 0;
    for (const url of PARTS) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(url + ' HTTP ' + res.status);
      const reader = res.body.getReader();
      const chunks = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        bar.style.width = Math.min(95, (100 * got / total) | 0) + '%';
        st.textContent = `Opening the hall… ${(got * 0.75 / 1048576) | 0} of 31 MB`;
      }
      texts.push(await new Blob(chunks).text());
    }
    st.textContent = 'Building the hall…';
    const bin = atob(texts.join(''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    world = new SplatMesh({ fileBytes: bytes, fileType: 'spz', fileName: 'grand-hall-v1.spz', lod: true });
    scene.add(world);
    await world.initialized;
    bar.style.width = '100%';
    st.textContent = 'The hall is ready.';
    go.disabled = false;
    go.focus();
  } catch (e) {
    console.error(e);
    st.textContent = 'The hall could not load. Please refresh.';
  }
})();

go.onclick = () => {
  const intro = document.getElementById('intro');
  intro.classList.add('out');
  setTimeout(() => intro.remove(), 1300);
};

// ---- input: keyboard ----
const keys = {};
const km = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
addEventListener('keydown', e => { if (km[e.code]) { keys[km[e.code]] = 1; e.preventDefault(); } });
addEventListener('keyup', e => { if (km[e.code]) keys[km[e.code]] = 0; });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });

// ---- input: drag to look (mouse + touch) ----
const cv = renderer.domElement;
let look = null;
cv.addEventListener('pointerdown', e => { look = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (!look || e.pointerId !== look.id) return;
  const s = touch ? 0.006 : 0.004;
  yaw -= (e.clientX - look.x) * s;
  pitch = Math.max(-1.1, Math.min(0.6, pitch - (e.clientY - look.y) * s));
  look.x = e.clientX; look.y = e.clientY;
});
const endLook = e => { if (look && e.pointerId === look.id) look = null; };
cv.addEventListener('pointerup', endLook);
cv.addEventListener('pointercancel', endLook);

// ---- input: touch joystick (deadzone 0.15) ----
const stickEl = document.getElementById('stick'), knob = stickEl.querySelector('i');
const joy = { x: 0, y: 0, id: null };
stickEl.addEventListener('pointerdown', e => { joy.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); moveStick(e); });
stickEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) moveStick(e); });
const endStick = () => { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
stickEl.addEventListener('pointerup', endStick);
stickEl.addEventListener('pointercancel', endStick);
function moveStick(e) {
  const r = stickEl.getBoundingClientRect();
  let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
  let dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  knob.style.transform = `translate(${dx * 35}px,${dy * 35}px)`;
  const dz = Math.hypot(dx, dy) < 0.15;
  joy.x = dz ? 0 : dx; joy.y = dz ? 0 : -dy;
}

// ---- loop ----
const fw = new THREE.Vector3(), rt = new THREE.Vector3(), mv = new THREE.Vector3();
const clock = new THREE.Clock();
let walked = 0;
const SPEED = 1.4; // m/s, a calm walking pace

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  localFrame.rotation.set(0, yaw, 0);
  camera.rotation.set(pitch, 0, 0);

  fw.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  rt.set(-fw.z, 0, fw.x);
  let f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) + joy.y;
  let s = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + joy.x;
  mv.set(0, 0, 0).addScaledVector(fw, f).addScaledVector(rt, s);
  if (mv.lengthSq() > 1) mv.normalize();
  const step = SPEED * dt;
  localFrame.position.addScaledVector(mv, step);

  const off = localFrame.position.clone().sub(home); off.y = 0;
  if (off.length() > WALK_RADIUS) {
    off.setLength(WALK_RADIUS);
    localFrame.position.x = home.x + off.x;
    localFrame.position.z = home.z + off.z;
  }
  // gentle head-bob while walking (off with reduce-motion)
  walked += mv.length() * step;
  localFrame.position.y = EYE + (reduceMotion ? 0 : Math.sin(walked * 7) * 0.015 * Math.min(1, mv.length()));

  renderer.render(scene, camera);
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// for tests
window.__hall = { renderer, scene, camera, localFrame, get ready() { return !!world && !go.disabled; } };
