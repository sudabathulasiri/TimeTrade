import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * SceneBackground
 * A fixed, full-viewport WebGL scene behind the whole page: one elegant
 * clock, lit with an environment map for real reflections, with a slow
 * cinematic camera that drifts to a different vantage point roughly where
 * each section sits on the page. Restraint over ornamentation — one
 * signature object, refined materials, and a lot of empty space.
 */

const PALETTE = {
  accent: 0xc45c1a,
  accent2: 0xe8834a,
  text: 0x1c1a17,
  cream: 0xfaf7f1,
  brass: 0xcfa15a,
};

// Minimal orbiting tokens standing in for the service categories —
// thin metal discs, no cartoon emoji, labeled in clean small caps.
const TOKENS = [
  { label: 'Coding', radius: 8.2, speed: 0.05, tilt: 0.22, phase: 0.0 },
  { label: 'Music', radius: 9.6, speed: -0.04, tilt: -0.32, phase: 2.3 },
  { label: 'Design', radius: 7.1, speed: 0.06, tilt: 0.4, phase: 4.1 },
  { label: 'Writing', radius: 10.6, speed: -0.035, tilt: 0.1, phase: 1.4 },
];

const WAYPOINTS = [
  { id: null, fallbackT: 0, pos: [0, 0.2, 34], fov: 34, offsetX: 8.5 },
  { id: 'how-it-works', fallbackT: 0.16, pos: [13, 3, 17], fov: 42, offsetX: 0 },
  { id: 'credits', fallbackT: 0.34, pos: [5, -1.5, 10], fov: 46, offsetX: 0 },
  { id: 'categories', fallbackT: 0.53, pos: [-14, 4, 19], fov: 42, offsetX: 0 },
  { id: 'stats', fallbackT: 0.7, pos: [0, 12, 36], fov: 32, offsetX: 0 },
  { id: 'testimonials', fallbackT: 0.86, pos: [-6, -2, 18], fov: 40, offsetX: 0 },
  { id: 'cta', fallbackT: 1, pos: [0, 0.4, 34], fov: 34, offsetX: 8.5 },
];

function makeTokenSprite(label) {
  const size = 320;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const cx = size / 2, cy = size / 2, r = size * 0.42;
  const grad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
  grad.addColorStop(0, 'rgba(250,247,241,0.95)');
  grad.addColorStop(1, 'rgba(207,161,90,0.85)');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(28,26,23,0.35)';
  ctx.stroke();

  ctx.fillStyle = 'rgba(28,26,23,0.82)';
  ctx.font = '600 30px "Syne", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.toUpperCase(), cx, cy);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false })
  );
  sprite.scale.set(1.9, 1.9, 1);
  return sprite;
}

function makeDialTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2, cy = size / 2, r = size * 0.49;

  // Base radial sunburst — warm cream center fading to a slightly deeper
  // brushed edge, so the face reads as a real dial rather than flat color.
  const base = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
  base.addColorStop(0, '#f6efe0');
  base.addColorStop(0.55, '#ede0c8');
  base.addColorStop(1, '#ddccA8');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = base;
  ctx.fill();

  // Fine guilloché-style concentric rings for a machined, premium texture.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 60; i++) {
    const rad = r * (0.06 + (i / 60) * 0.92);
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(196,92,26,0.05)' : 'rgba(28,26,23,0.035)';
    ctx.lineWidth = i % 5 === 0 ? 1.4 : 0.7;
    ctx.stroke();
  }
  // Sunburst spokes, very faint, catch the light like a brushed dial.
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.08, cy + Math.sin(a) * r * 0.08);
    ctx.lineTo(cx + Math.cos(a) * r * 0.97, cy + Math.sin(a) * r * 0.97);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  // Soft vignette so the outer edge of the dial recedes slightly.
  const vignette = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(28,26,23,0.12)');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = vignette;
  ctx.fill();

  // Wordmark, small and restrained, near the 6 o'clock position.
  ctx.fillStyle = 'rgba(28,26,23,0.5)';
  ctx.font = '600 22px "Syne", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(cx, cy + r * 0.42);
  ctx.letterSpacing = '4px';
  ctx.fillText('TIMETRADE', 0, 0);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeShadowSprite() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(20,16,10,0.38)');
  grad.addColorStop(0.6, 'rgba(20,16,10,0.14)');
  grad.addColorStop(1, 'rgba(20,16,10,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.7 })
  );
  sprite.scale.set(15, 15, 1);
  sprite.position.set(-0.6, -0.9, -3.4);
  return sprite;
}

function buildClock() {
  const group = new THREE.Group();

  // ── Bezel: two-tone brass outer ring + slender accent groove ──
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(6.4, 0.24, 48, 160),
    new THREE.MeshPhysicalMaterial({
      color: PALETTE.brass, metalness: 1, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.25,
    })
  );
  group.add(rim);

  const groove = new THREE.Mesh(
    new THREE.TorusGeometry(6.02, 0.045, 24, 160),
    new THREE.MeshPhysicalMaterial({
      color: PALETTE.accent, metalness: 0.85, roughness: 0.3, clearcoat: 0.5,
    })
  );
  groove.position.z = 0.02;
  group.add(groove);

  // ── Dial: canvas-baked texture instead of flat color for a real premium face ──
  const dialTexture = makeDialTexture();
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(5.9, 128),
    new THREE.MeshPhysicalMaterial({
      map: dialTexture, roughness: 0.55, metalness: 0.05, clearcoat: 0.15, side: THREE.DoubleSide,
    })
  );
  face.position.z = -0.3;
  group.add(face);

  // A slender secondary ring set slightly behind the face, for quiet depth
  // rather than visible "machinery" — just enough parallax to read as alive.
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.6, 0.025, 16, 120),
    new THREE.MeshPhysicalMaterial({ color: PALETTE.accent2, metalness: 0.9, roughness: 0.3 })
  );
  innerRing.position.z = -0.5;
  group.add(innerRing);

  // ── Hour markers: faceted diamond studs on the quarters, slender tapered
  // batons on the rest — catches light with real facets instead of flat boxes ──
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const isQuarter = i % 3 === 0;
    const r = 5.2;
    let mark;
    if (isQuarter) {
      mark = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshPhysicalMaterial({
          color: PALETTE.accent, metalness: 0.75, roughness: 0.18, clearcoat: 0.7, clearcoatRoughness: 0.15,
        })
      );
      mark.scale.set(1, 1.5, 0.55);
    } else {
      mark = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.05, 0.5, 8),
        new THREE.MeshPhysicalMaterial({ color: PALETTE.text, metalness: 0.65, roughness: 0.3 })
      );
    }
    mark.position.set(Math.sin(a) * r, Math.cos(a) * r, 0.08);
    mark.rotation.z = -a;
    group.add(mark);
  }

  // ── Hands: tapered cylinders (wide at the pivot, fine at the tip) so they
  // catch specular highlights like a real polished blued-steel hand ──
  const hourHand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.15, 3.0, 16),
    new THREE.MeshPhysicalMaterial({ color: PALETTE.text, metalness: 0.75, roughness: 0.22, clearcoat: 0.4 })
  );
  hourHand.geometry.rotateX(Math.PI);
  hourHand.geometry.translate(0, 1.3, 0);

  const minuteHand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.11, 4.4, 16),
    new THREE.MeshPhysicalMaterial({ color: PALETTE.text, metalness: 0.75, roughness: 0.18, clearcoat: 0.5 })
  );
  minuteHand.geometry.rotateX(Math.PI);
  minuteHand.geometry.translate(0, 1.9, 0);
  minuteHand.position.z = 0.12;

  const secondHand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 4.9, 12),
    new THREE.MeshPhysicalMaterial({ color: PALETTE.accent, metalness: 0.85, roughness: 0.15, clearcoat: 0.6 })
  );
  secondHand.geometry.translate(0, 2.0, 0);
  secondHand.geometry.rotateX(-Math.PI / 2);
  secondHand.position.z = 0.22;
  // Small counterweight tail, like a real chronograph second hand.
  const secondTail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.9, 12),
    new THREE.MeshPhysicalMaterial({ color: PALETTE.accent, metalness: 0.85, roughness: 0.15 })
  );
  secondTail.geometry.translate(0, -0.55, 0);
  secondTail.geometry.rotateX(-Math.PI / 2);
  secondTail.position.z = 0.22;

  // ── Jeweled pivot: brass collar + small gem-like accent cap ──
  const pivotCollar = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 24),
    new THREE.MeshPhysicalMaterial({ color: PALETTE.brass, metalness: 0.95, roughness: 0.2 })
  );
  pivotCollar.position.z = 0.26;
  const pivotGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshPhysicalMaterial({ color: PALETTE.accent, metalness: 0.6, roughness: 0.1, clearcoat: 0.9 })
  );
  pivotGem.position.z = 0.42;

  group.add(hourHand, minuteHand, secondHand, secondTail, pivotCollar, pivotGem);
  group.userData.hourHand = hourHand;
  group.userData.minuteHand = minuteHand;
  group.userData.secondHand = secondHand;
  group.userData.secondTail = secondTail;
  group.userData.innerRing = innerRing;

  // ── Crystal: a faint domed glass disc in front of everything, using real
  // transmission so it picks up genuine environment reflections — the detail
  // that makes it read as "watch glass" instead of a flat illustration ──
  const crystal = new THREE.Mesh(
    new THREE.SphereGeometry(9.4, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.14),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transmission: 0.96, roughness: 0.06, thickness: 0.4,
      ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.5,
    })
  );
  crystal.rotation.x = Math.PI;
  crystal.position.z = 0.65;
  group.add(crystal);

  // ── Contact shadow: soft blurred ellipse behind/below the clock to ground it ──
  group.add(makeShadowSprite());

  return group;
}

function buildDust(count = 90) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 70;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 46;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 55;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xcfa15a, size: 0.05, transparent: true, opacity: 0.28, sizeAttenuation: true,
  });
  return new THREE.Points(geometry, material);
}

function lerpVec(a, b, u) {
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}

function easeInOutCubic(u) {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function sampleWaypoints(waypoints, t) {
  let i = 0;
  while (i < waypoints.length - 2 && t > waypoints[i + 1].t) i++;
  const a = waypoints[i];
  const b = waypoints[i + 1] || a;
  const span = b.t - a.t || 1;
  const u = easeInOutCubic(Math.min(Math.max((t - a.t) / span, 0), 1));
  return {
    pos: lerpVec(a.pos, b.pos, u),
    fov: a.fov + (b.fov - a.fov) * u,
    offsetX: a.offsetX + (b.offsetX - a.offsetX) * u,
  };
}

export default function SceneBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 0.2, 34);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.82;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.opacity = '0';
    renderer.domElement.style.transition = 'opacity 1.1s ease';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { renderer.domElement.style.opacity = '1'; });
    });

    // Environment map for real metallic reflections — the single biggest
    // lever for making the clock read as "premium" instead of "plastic".
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    const key = new THREE.DirectionalLight(0xfff3e6, 1.9);
    key.position.set(6, 9, 8);
    scene.add(key);
    const fill = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(fill);
    const warmRim = new THREE.PointLight(0xe8834a, 1.4, 40);
    warmRim.position.set(-9, -3, -4);
    scene.add(warmRim);

    const clockGroup = buildClock();
    scene.add(clockGroup);

    const tokenPivots = TOKENS.map((token) => {
      const pivot = new THREE.Group();
      const sprite = makeTokenSprite(token.label);
      sprite.position.set(token.radius, 0, 0);
      pivot.add(sprite);
      pivot.rotation.z = token.phase;
      pivot.rotation.x = token.tilt;
      scene.add(pivot);
      return { pivot, token };
    });

    const dust = buildDust();
    scene.add(dust);

    // Bloom keeps a soft, warm glow on the brass/accent highlights without
    // washing the scene out — subtle, not a lens-flare effect.
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight), 0.24, 0.6, 0.88
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    let waypoints = WAYPOINTS.map((w) => ({ ...w, t: w.fallbackT }));
    const resolveWaypoints = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      waypoints = WAYPOINTS.map((w) => {
        if (!w.id) return { ...w, t: 0 };
        const el = document.getElementById(w.id);
        const t = el ? Math.min(Math.max(el.offsetTop / docHeight, 0), 1) : w.fallbackT;
        return { ...w, t };
      });
      waypoints[waypoints.length - 1].t = 1;
      waypoints.sort((a, b) => a.t - b.t);
    };
    resolveWaypoints();
    const resolveTimer = setTimeout(resolveWaypoints, 500);

    let scrollT = 0;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollT = docHeight > 0 ? window.scrollY / docHeight : 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const mouse = { x: 0, y: 0 };
    const onMouseMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', onMouseMove);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
      resolveWaypoints();
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let raf;
    const smoothed = { pos: [0, 0.2, 34], fov: 34, offsetX: 8.5 };

    const animate = () => {
      const dt = clock.getDelta();
      const t = clock.getElapsedTime();

      const sample = sampleWaypoints(waypoints, scrollT);
      // Slow, cinematic follow — the lower the factor, the more the camera
      // trails behind the scroll position instead of snapping to it.
      smoothed.pos = lerpVec(smoothed.pos, sample.pos, 0.025);
      smoothed.fov += (sample.fov - smoothed.fov) * 0.025;

      // The clock starts offset to the right in the hero, slides to center
      // through the middle sections, then eases back out to the side for
      // the closing CTA — mirroring the hero's composition as a bookend.
      smoothed.offsetX += (sample.offsetX - smoothed.offsetX) * 0.045;
      clockGroup.position.x = smoothed.offsetX;
      tokenPivots.forEach(({ pivot }) => { pivot.position.x = smoothed.offsetX; });

      camera.position.set(
        smoothed.pos[0] + mouse.x * 0.5,
        smoothed.pos[1] - mouse.y * 0.3,
        smoothed.pos[2]
      );
      camera.fov = smoothed.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(0, 0.4, 0);

      clockGroup.userData.secondHand.rotation.z = -t * 0.6;
      clockGroup.userData.secondTail.rotation.z = -t * 0.6;
      clockGroup.userData.minuteHand.rotation.z = -scrollT * Math.PI * 2;
      clockGroup.userData.hourHand.rotation.z = -scrollT * (Math.PI / 6);
      clockGroup.userData.innerRing.rotation.z += dt * 0.06;
      clockGroup.rotation.y = Math.sin(t * 0.08) * 0.06;

      tokenPivots.forEach(({ pivot, token }) => {
        pivot.rotation.z += dt * token.speed;
      });

      dust.rotation.y += dt * 0.006;

      composer.render();
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      clearTimeout(resolveTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}