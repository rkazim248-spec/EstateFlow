"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function HeroOrb() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.2, 7.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const root = new THREE.Group();
    root.rotation.set(-0.18, 0.18, 0.08);
    scene.add(root);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 2),
      new THREE.MeshPhysicalMaterial({ color: 0x1a4b49, roughness: 0.24, metalness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.18, transparent: true, opacity: 0.94 }),
    );
    root.add(core);

    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.35, 2)),
      new THREE.LineBasicMaterial({ color: 0x8be2d2, transparent: true, opacity: 0.8 }),
    );
    root.add(wire);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.022, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x72d4c2, transparent: true, opacity: 0.68 }),
    );
    ring.rotation.set(0.7, -0.3, 0.2);
    root.add(ring);

    const ringTwo = ring.clone();
    ringTwo.scale.setScalar(0.72);
    ringTwo.rotation.set(-0.9, 0.5, 0.7);
    ringTwo.material = (ring.material as THREE.MeshBasicMaterial).clone();
    (ringTwo.material as THREE.MeshBasicMaterial).opacity = 0.38;
    root.add(ringTwo);

    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xb6fff0 }),
    );
    pin.position.set(0.58, 0.74, 1.08);
    root.add(pin);

    scene.add(new THREE.HemisphereLight(0xb6fff0, 0x11302f, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 2.8);
    key.position.set(3, 4, 5);
    scene.add(key);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    host.addEventListener("pointermove", onPointerMove, { passive: true });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const render = (time: number) => {
      const seconds = time * 0.001;
      if (!reducedMotion.matches) {
        root.rotation.y += (pointer.x * 0.16 + Math.sin(seconds * 0.45) * 0.06 - root.rotation.y) * 0.025;
        root.rotation.x += (pointer.y * 0.1 - 0.18 - root.rotation.x) * 0.025;
        ring.rotation.z = 0.2 + seconds * 0.16;
        ringTwo.rotation.z = 0.7 - seconds * 0.22;
        root.position.y = Math.sin(seconds * 0.9) * 0.06;
      }
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(render);
    };

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      renderer.dispose();
      core.geometry.dispose();
      (core.material as THREE.Material).dispose();
      wire.geometry.dispose();
      (wire.material as THREE.Material).dispose();
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      (ringTwo.material as THREE.Material).dispose();
      pin.geometry.dispose();
      (pin.material as THREE.Material).dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className="hero-orb" aria-hidden="true" />;
}
