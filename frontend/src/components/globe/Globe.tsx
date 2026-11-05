import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface GlobeProps {
  /** Called once the user "enters" (clicks the globe). */
  onEnter?: () => void;
}

const RADIUS = 1.6;

/**
 * Photorealistic textured Earth.
 * - Equirectangular daymap on a sphere
 * - Soft atmosphere glow (fresnel shader)
 * - Auto-rotates, drag to spin, click to enter the map.
 */
export function Globe({ onEnter }: GlobeProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // ---- Scene / camera / renderer ----
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Rotating group for the earth.
    const group = new THREE.Group();
    group.rotation.x = 0.35; // slight tilt toward viewer
    scene.add(group);

    // ---- Lighting ----
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(-2, 1.5, 3);
    scene.add(sun);

    // ---- Earth sphere ----
    const earthGeo = new THREE.SphereGeometry(RADIUS, 96, 96);
    const earthMat = new THREE.MeshPhongMaterial({
      color: 0x99aabb,
      shininess: 8,
      specular: new THREE.Color(0x223344),
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    group.add(earth);

    // Load texture (non-blocking; sphere shows base color until ready).
    const loader = new THREE.TextureLoader();
    loader.load('/earth-daymap.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      earthMat.map = tex;
      earthMat.color.set(0xffffff);
      earthMat.needsUpdate = true;
    });

    // ---- Atmosphere glow ----
    const glowGeo = new THREE.SphereGeometry(RADIUS * 1.18, 96, 96);
    const glowMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(0x3b82f6) } },
      vertexShader: `
        varying float vIntensity;
        void main() {
          vec3 vNormal = normalize(normalMatrix * normal);
          vIntensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying float vIntensity;
        uniform vec3 uColor;
        void main() {
          gl_FragColor = vec4(uColor, 1.0) * vIntensity;
        }
      `,
    });
    scene.add(new THREE.Mesh(glowGeo, glowMat));

    // ---- Starfield (subtle depth) ----
    const starCount = 800;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 30 + Math.random() * 30;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
      starPos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      starPos[i * 3 + 2] = r * Math.cos(p);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.6 }),
    );
    scene.add(stars);

    // ---- Interaction ----
    let raf = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0.0022; // idle auto-rotate
    let velY = 0;
    let downX = 0;
    let downY = 0;
    let moved = false;

    renderer.domElement.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lastX = downX = e.clientX;
      lastY = downY = e.clientY;
      velX = velY = 0;
      renderer.domElement.style.cursor = 'grabbing';
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 6) moved = true;
      group.rotation.y += dx * 0.005;
      group.rotation.x += dy * 0.005;
      group.rotation.x = Math.max(-1.2, Math.min(1.2, group.rotation.x));
      velX = dx * 0.0008;
      velY = dy * 0.0008;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dragging && !moved) onEnterRef.current?.();
      dragging = false;
      if (Math.abs(velX) < 0.0004) velX = 0.0022;
      renderer.domElement.style.cursor = 'grab';
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // ---- Animation ----
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!dragging) {
        group.rotation.y += velX;
        group.rotation.x += velY;
        velX += (0.0022 - velX) * 0.02;
        velY *= 0.95;
        // ease tilt back toward the rest tilt
        group.rotation.x += (0.35 - group.rotation.x) * 0.01;
      }
      stars.rotation.y += 0.0002;
      renderer.render(scene, camera);
    };
    animate();

    // ---- Resize ----
    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ---- Cleanup ----
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      starGeo.dispose();
      if (earthMat.map) earthMat.map.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" />;
}
