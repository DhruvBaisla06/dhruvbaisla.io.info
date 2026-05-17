import './style.css';
import * as THREE from 'three';
import { gsap } from 'gsap';

// ================================================================
// 1. MATRIX CODE RAIN BACKGROUND
// ================================================================
const codeCanvas = document.getElementById('code-rain');
const codeCtx = codeCanvas.getContext('2d');

function resizeCodeCanvas() {
  codeCanvas.width = window.innerWidth;
  codeCanvas.height = window.innerHeight;
}
resizeCodeCanvas();

const codeChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*(){}[]<>?/\\|~`+-=_アイウエオカキクケコサシスセソ';
const fontSize = 13;
let columns = Math.floor(codeCanvas.width / fontSize);
let drops = Array.from({ length: columns }, () => Math.random() * -100);

function drawCodeRain() {
  codeCtx.fillStyle = 'rgba(2, 2, 5, 0.05)';
  codeCtx.fillRect(0, 0, codeCanvas.width, codeCanvas.height);

  for (let i = 0; i < drops.length; i++) {
    const char = codeChars.charAt(Math.floor(Math.random() * codeChars.length));
    const x = i * fontSize;
    const y = drops[i] * fontSize;

    // Random color between cyan and green
    const r = Math.random();
    if (r > 0.98) {
      codeCtx.fillStyle = '#00f0ff'; // cyan flash
      codeCtx.font = `bold ${fontSize + 2}px "Share Tech Mono"`;
    } else {
      codeCtx.fillStyle = `rgba(0, ${150 + Math.random() * 105}, ${Math.random() * 80}, 0.9)`;
      codeCtx.font = `${fontSize}px "Share Tech Mono"`;
    }

    codeCtx.fillText(char, x, y);

    if (y > codeCanvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i]++;
  }
}

setInterval(drawCodeRain, 33);

// ================================================================
// 2. LIGHTNING EFFECT CANVAS
// ================================================================
const lightningCanvas = document.getElementById('lightning-canvas');
const ltCtx = lightningCanvas.getContext('2d');

function resizeLightningCanvas() {
  lightningCanvas.width = window.innerWidth;
  lightningCanvas.height = window.innerHeight;
}
resizeLightningCanvas();

function drawLightningBolt(x1, y1, x2, y2, segments, spread, width, alpha) {
  ltCtx.beginPath();
  ltCtx.moveTo(x1, y1);

  let prevX = x1, prevY = y1;
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const midX = x1 + (x2 - x1) * t + (Math.random() - 0.5) * spread;
    const midY = y1 + (y2 - y1) * t + (Math.random() - 0.5) * spread * 0.5;
    ltCtx.lineTo(midX, midY);

    // Branch
    if (Math.random() > 0.7 && i < segments - 2) {
      drawLightningBolt(midX, midY, midX + (Math.random() - 0.5) * spread * 2, midY + spread * 0.5, 4, spread * 0.3, width * 0.5, alpha * 0.5);
    }

    prevX = midX;
    prevY = midY;
  }
  ltCtx.lineTo(x2, y2);

  ltCtx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
  ltCtx.lineWidth = width;
  ltCtx.shadowColor = '#00f0ff';
  ltCtx.shadowBlur = 20;
  ltCtx.stroke();

  // White core
  ltCtx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
  ltCtx.lineWidth = width * 0.3;
  ltCtx.stroke();
}

function triggerLightning() {
  ltCtx.clearRect(0, 0, lightningCanvas.width, lightningCanvas.height);

  const numBolts = 1 + Math.floor(Math.random() * 3);
  for (let b = 0; b < numBolts; b++) {
    const startX = Math.random() * lightningCanvas.width;
    const endX = startX + (Math.random() - 0.5) * 400;
    drawLightningBolt(startX, 0, endX, lightningCanvas.height * (0.3 + Math.random() * 0.7), 12, 80, 2, 0.8);
  }

  // Flash effect
  ltCtx.fillStyle = 'rgba(0, 240, 255, 0.03)';
  ltCtx.fillRect(0, 0, lightningCanvas.width, lightningCanvas.height);

  // Fade out
  setTimeout(() => {
    ltCtx.clearRect(0, 0, lightningCanvas.width, lightningCanvas.height);
  }, 100);
}

// Random lightning strikes
function scheduleLightning() {
  triggerLightning();
  setTimeout(scheduleLightning, 2000 + Math.random() * 5000);
}
setTimeout(scheduleLightning, 1000);

// ================================================================
// 3. THREE.JS 360 ENVIRONMENT WITH ROBOT
// ================================================================
const canvas3D = document.getElementById('three-canvas');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020205, 0.015);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 12);

const renderer = new THREE.WebGLRenderer({ canvas: canvas3D, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

// Lights
scene.add(new THREE.AmbientLight(0x111122, 1));

const cyanLight = new THREE.PointLight(0x00f0ff, 3, 60);
cyanLight.position.set(5, 8, 5);
scene.add(cyanLight);

const purpleLight = new THREE.PointLight(0x8a2be2, 3, 60);
purpleLight.position.set(-5, -3, 8);
scene.add(purpleLight);

const greenLight = new THREE.PointLight(0x39ff14, 1.5, 40);
greenLight.position.set(0, -8, 0);
scene.add(greenLight);

// === PARTICLE SYSTEMS ===
// Main particles
function createParticles(count, spread, size, color) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    pos[i] = (Math.random() - 0.5) * spread;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    size, color, transparent: true, opacity: 0.8,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  return new THREE.Points(geo, mat);
}

const particles1 = createParticles(2000, 80, 0.04, 0x00f0ff);
const particles2 = createParticles(1000, 60, 0.06, 0x8a2be2);
const particles3 = createParticles(500, 40, 0.08, 0x39ff14);
scene.add(particles1, particles2, particles3);

// === FLOATING GRID FLOOR ===
const gridHelper = new THREE.GridHelper(60, 60, 0x00f0ff, 0x111133);
gridHelper.position.y = -8;
gridHelper.material.opacity = 0.15;
gridHelper.material.transparent = true;
scene.add(gridHelper);

// === MECH ROBOT ===
const robot = new THREE.Group();

const bodyMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.95, roughness: 0.15 });
const glowMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 2 });
const purpleMat = new THREE.MeshStandardMaterial({ color: 0x8a2be2, emissive: 0x8a2be2, emissiveIntensity: 1.5 });

// Torso
const torso = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 1.2, 2, 2, 2), bodyMat);
robot.add(torso);

// Chest plate glow
const chestGlow = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.05), glowMat);
chestGlow.position.set(0, 0.3, 0.63);
robot.add(chestGlow);

// Core reactor
const reactor = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), glowMat);
reactor.position.set(0, -0.2, 0.65);
robot.add(reactor);

// Head
const headGroup = new THREE.Group();
const head = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.9), bodyMat);
headGroup.add(head);

// Visor
const visor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.05), glowMat);
visor.position.set(0, 0.05, 0.46);
headGroup.add(visor);

// Antenna
const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), glowMat);
antenna.position.set(0.3, 0.55, 0);
headGroup.add(antenna);

const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), purpleMat);
antennaTip.position.set(0.3, 0.8, 0);
headGroup.add(antennaTip);

headGroup.position.y = 1.6;
robot.add(headGroup);

// Arms
function createArm(side) {
  const arm = new THREE.Group();
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), bodyMat);
  arm.add(shoulder);
  
  const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.2, 8), bodyMat);
  upperArm.position.y = -0.7;
  arm.add(upperArm);

  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), glowMat);
  elbow.position.y = -1.3;
  arm.add(elbow);

  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.0, 8), bodyMat);
  forearm.position.y = -1.9;
  arm.add(forearm);

  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.15), purpleMat);
  hand.position.y = -2.5;
  arm.add(hand);

  arm.position.set(side * 1.2, 0.8, 0);
  return arm;
}

const leftArm = createArm(-1);
const rightArm = createArm(1);
robot.add(leftArm, rightArm);

// Legs
function createLeg(side) {
  const leg = new THREE.Group();
  const hip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), bodyMat);
  leg.add(hip);
  
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 1.5, 8), bodyMat);
  upper.position.y = -0.9;
  leg.add(upper);

  const knee = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), glowMat);
  knee.position.y = -1.7;
  leg.add(knee);

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.3, 8), bodyMat);
  lower.position.y = -2.4;
  leg.add(lower);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.5), bodyMat);
  foot.position.set(0, -3.1, 0.1);
  leg.add(foot);

  const footGlow = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, 0.45), purpleMat);
  footGlow.position.set(0, -3.2, 0.1);
  leg.add(footGlow);

  leg.position.set(side * 0.5, -1.2, 0);
  return leg;
}

const leftLeg = createLeg(-1);
const rightLeg = createLeg(1);
robot.add(leftLeg, rightLeg);

// Jetpack
const jetpack = new THREE.Group();
const jetBody = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 1.0, 8), bodyMat);
jetpack.add(jetBody);
const thruster1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.08, 0.3, 8), glowMat);
thruster1.position.set(-0.2, -0.6, 0);
jetpack.add(thruster1);
const thruster2 = thruster1.clone();
thruster2.position.set(0.2, -0.6, 0);
jetpack.add(thruster2);
jetpack.position.set(0, 0, -0.75);
robot.add(jetpack);

// Hovering rings
const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.03, 16, 100), glowMat);
ring1.rotation.x = Math.PI / 2;
ring1.position.y = -3.5;
robot.add(ring1);

const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.02, 16, 100), purpleMat);
ring2.rotation.x = Math.PI / 2;
ring2.position.y = -3.0;
robot.add(ring2);

// Position robot
robot.position.set(5, 1, 0);
scene.add(robot);

// === FLOATING HOLOGRAPHIC SHAPES ===
const shapes = [];
function createHoloShape(geo, x, y, z) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.5,
    wireframe: true, transparent: true, opacity: 0.3
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  shapes.push(mesh);
  return mesh;
}

createHoloShape(new THREE.IcosahedronGeometry(1.5, 1), -8, 3, -5);
createHoloShape(new THREE.OctahedronGeometry(1.2, 0), -6, -4, -8);
createHoloShape(new THREE.TorusKnotGeometry(0.8, 0.25, 100, 16), 8, -3, -6);
createHoloShape(new THREE.DodecahedronGeometry(1.0, 0), 10, 5, -10);
createHoloShape(new THREE.TetrahedronGeometry(1.3, 0), -10, 6, -3);

// === MOUSE TRACKING ===
let mouseX = 0, mouseY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// === SCROLL TRACKING ===
let scrollProgress = 0;

window.addEventListener('scroll', () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = window.scrollY / maxScroll;
});

// === ANIMATION LOOP ===
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  time += 0.016;

  // Particles
  particles1.rotation.y = time * 0.03;
  particles1.rotation.x = time * 0.01;
  particles2.rotation.y = -time * 0.02;
  particles2.rotation.z = time * 0.015;
  particles3.rotation.x = time * 0.025;

  // Robot animation — floats, bobs, rotates
  robot.position.y = 1 + Math.sin(time * 1.5) * 0.5;
  robot.rotation.y = time * 0.3;

  // Robot moves across the scene based on scroll
  robot.position.x = 5 - scrollProgress * 10;
  robot.position.z = -2 + Math.sin(scrollProgress * Math.PI * 2) * 3;

  // Head looks at camera
  headGroup.rotation.y = Math.sin(time * 0.5) * 0.3;

  // Arm idle
  leftArm.rotation.z = Math.sin(time * 1.2) * 0.15;
  rightArm.rotation.z = -Math.sin(time * 1.2) * 0.15;
  leftArm.rotation.x = Math.sin(time * 0.8) * 0.1;
  rightArm.rotation.x = -Math.sin(time * 0.8) * 0.1;

  // Leg movement
  leftLeg.rotation.x = Math.sin(time * 1.5) * 0.1;
  rightLeg.rotation.x = -Math.sin(time * 1.5) * 0.1;

  // Rings
  ring1.rotation.z = time * 0.8;
  ring2.rotation.z = -time * 1.2;

  // Floating shapes
  shapes.forEach((s, i) => {
    s.rotation.x = time * (0.2 + i * 0.1);
    s.rotation.y = time * (0.3 + i * 0.05);
    s.position.y += Math.sin(time * 1.5 + i) * 0.003;
  });

  // Camera reacts to mouse AND scroll
  const targetCamX = mouseX * 3;
  const targetCamY = 3 - mouseY * 2 - scrollProgress * 5;
  const targetCamZ = 12 - scrollProgress * 4;

  camera.position.x += (targetCamX - camera.position.x) * 0.02;
  camera.position.y += (targetCamY - camera.position.y) * 0.02;
  camera.position.z += (targetCamZ - camera.position.z) * 0.02;
  camera.lookAt(0, 0, 0);

  // Lights react
  cyanLight.position.x = Math.sin(time * 0.5) * 8;
  cyanLight.position.z = Math.cos(time * 0.5) * 8;
  purpleLight.position.x = Math.cos(time * 0.3) * 6;
  purpleLight.position.z = Math.sin(time * 0.3) * 6;

  // Grid undulation
  gridHelper.position.y = -8 + Math.sin(time * 0.5) * 0.3;

  renderer.render(scene, camera);
}
animate();

// ================================================================
// 4. GSAP SCROLL-TRIGGERED ANIMATIONS
// ================================================================

// Intersection Observer for scroll reveals
const observerOptions = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = parseFloat(el.dataset.delay) || 0;

      if (el.classList.contains('reveal-left')) {
        gsap.to(el, { opacity: 1, x: 0, rotateY: 0, duration: 1.2, delay, ease: 'power3.out' });
      } else if (el.classList.contains('reveal-right')) {
        gsap.to(el, { opacity: 1, x: 0, rotateY: 0, duration: 1.2, delay, ease: 'power3.out' });
      } else if (el.classList.contains('reveal-up')) {
        gsap.to(el, { opacity: 1, y: 0, scale: 1, duration: 1.0, delay, ease: 'back.out(1.7)' });
      }

      revealObserver.unobserve(el);
    }
  });
}, observerOptions);

document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up').forEach(el => {
  revealObserver.observe(el);
});

// Section entry animations
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const section = entry.target;
      // Trigger lightning on section enter
      triggerLightning();

      // Animate section titles
      const titles = section.querySelectorAll('.thunder-text');
      titles.forEach((t, i) => {
        gsap.fromTo(t,
          { opacity: 0, y: 30, scale: 0.8 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, delay: i * 0.15, ease: 'power4.out' }
        );
      });
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.section').forEach(s => sectionObserver.observe(s));

// ================================================================
// 5. TYPING EFFECT
// ================================================================
const typingTexts = [
  'Co-Founder @ Kritivex Technologies...',
  'Building AI-Powered Education (Eduvex)...',
  'Python | C++ | AI Automation...',
  'Deploying Scalable Web Platforms...',
  'System Ready. Welcome Aboard.',
];

let textIndex = 0, charIndex = 0;
const typingEl = document.getElementById('typing-hero');

function typeWriter() {
  if (!typingEl) return;
  const currentText = typingTexts[textIndex];

  if (charIndex < currentText.length) {
    typingEl.textContent += currentText.charAt(charIndex);
    charIndex++;
    setTimeout(typeWriter, 40 + Math.random() * 40);
  } else {
    setTimeout(() => {
      typingEl.textContent = '';
      charIndex = 0;
      textIndex = (textIndex + 1) % typingTexts.length;
      typeWriter();
    }, 2500);
  }
}
typeWriter();

// ================================================================
// 6. RESIZE HANDLER
// ================================================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  resizeCodeCanvas();
  resizeLightningCanvas();
  columns = Math.floor(codeCanvas.width / fontSize);
});

// ================================================================
// 7. SMOOTH SCROLL FOR NAV
// ================================================================
document.querySelectorAll('.nav-btn, .hero-cta a').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        // Dramatic lightning on navigate
        triggerLightning();
        setTimeout(triggerLightning, 200);
      }
    }
  });
});

console.log('%c⚡ DHRUV BAISLA — EXTREME 3D PORTFOLIO LOADED ⚡', 'color: #00f0ff; font-size: 16px; font-weight: bold; text-shadow: 0 0 10px #00f0ff;');
