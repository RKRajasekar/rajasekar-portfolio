"use client";

import React, { useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Float } from "@react-three/drei";
import * as THREE from "three";
import { useDeviceCapabilities } from "@/app/hooks/useDeviceCapabilities";
import WebGLErrorBoundary from "@/app/components/ui/WebGLErrorBoundary";

const RING_CONFIGS = [
  {
    radius: 1.94,
    tube: 0.056,
    initialRot: [0.82, 0.28, 0.14],
    gyroSpeed: [0.34, 0.24, 0.12],
    haloTilt: [-1.06, 0.0, 0.0],
    color: "#f1f5f9", // Polished silver
    emissive: "#94a3b8",
    emissiveIntensity: 0.06,
    trackRadius: 2.08,
    orbSize: 0.065,
    orbColor: "#e6cfa8",
    orbSpeed: 0.72,
  },
  {
    radius: 1.54,
    tube: 0.05,
    initialRot: [-0.68, 1.02, -0.32],
    gyroSpeed: [-0.28, 0.44, -0.18],
    haloTilt: [-1.06, 0.0, 0.0],
    color: "#e6d8c3", // Warm champagne chrome
    emissive: "#b89768",
    emissiveIntensity: 0.1,
    trackRadius: 1.66,
    orbSize: 0.055,
    orbColor: "#f8fafc",
    orbSpeed: -0.95,
  },
  {
    radius: 1.16,
    tube: 0.045,
    initialRot: [0.44, -0.75, 0.66],
    gyroSpeed: [0.48, -0.34, 0.26],
    haloTilt: [-1.06, 0.0, 0.0],
    color: "#f8fafc", // Mirror studio silver
    emissive: "#cbd5e1",
    emissiveIntensity: 0.06,
    trackRadius: 1.28,
    orbSize: 0.048,
    orbColor: "#d4a862",
    orbSpeed: 1.18,
  },
  {
    radius: 0.8,
    tube: 0.04,
    initialRot: [-0.88, -0.44, 0.92],
    gyroSpeed: [-0.56, -0.38, 0.42],
    haloTilt: [-1.06, 0.0, 0.0],
    color: "#dfd0b8", // Champagne bronze chrome
    emissive: "#a68352",
    emissiveIntensity: 0.12,
    trackRadius: 0.91,
    orbSize: 0.04,
    orbColor: "#f1f5f9",
    orbSpeed: -1.45,
  },
];

function wrapAngleNearest(current, target) {
  const twoPi = Math.PI * 2;
  const diff = ((target - current + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  return current + diff;
}

function GyroscopeRings({ isHalo, simplified }) {
  const masterRef = useRef(null);
  const ringRefs = useRef([]);
  const trackRefs = useRef([]);
  const coreGlowRef = useRef(null);

  const segmentsRadial = simplified ? 20 : 32;
  const segmentsTubular = simplified ? 72 : 128;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (masterRef.current) {
      const targetParallaxX = isHalo ? 0.14 : -state.pointer.y * 0.22;
      const targetParallaxY = isHalo ? state.pointer.x * 0.2 : state.pointer.x * 0.3;
      masterRef.current.rotation.x = THREE.MathUtils.damp(
        masterRef.current.rotation.x,
        targetParallaxX,
        4.5,
        dt
      );
      masterRef.current.rotation.y = THREE.MathUtils.damp(
        masterRef.current.rotation.y,
        targetParallaxY,
        4.5,
        dt
      );
    }

    RING_CONFIGS.forEach((cfg, idx) => {
      const mesh = ringRefs.current[idx];
      const track = trackRefs.current[idx];
      if (!mesh) return;

      if (isHalo) {
        const nearestX = wrapAngleNearest(mesh.rotation.x, cfg.haloTilt[0]);
        const nearestY = wrapAngleNearest(mesh.rotation.y, cfg.haloTilt[1]);
        mesh.rotation.x = THREE.MathUtils.damp(mesh.rotation.x, nearestX, 5.2, dt);
        mesh.rotation.y = THREE.MathUtils.damp(mesh.rotation.y, nearestY, 5.2, dt);
        mesh.rotation.z += dt * (0.4 + idx * 0.1);
      } else {
        mesh.rotation.x += cfg.gyroSpeed[0] * dt;
        mesh.rotation.y += cfg.gyroSpeed[1] * dt;
        mesh.rotation.z += cfg.gyroSpeed[2] * dt;
      }

      if (track) {
        track.rotation.x = mesh.rotation.x;
        track.rotation.y = mesh.rotation.y;
        track.rotation.z += dt * cfg.orbSpeed;
      }
    });

    if (coreGlowRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.06;
      coreGlowRef.current.scale.setScalar(isHalo ? pulse * 1.12 : pulse);
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.14} floatIntensity={0.4}>
      <group ref={masterRef}>
        {/* Nested Silver & Champagne Chrome Gyroscope Rings */}
        {RING_CONFIGS.map((cfg, idx) => (
          <React.Fragment key={idx}>
            <mesh
              ref={(el) => {
                ringRefs.current[idx] = el;
              }}
              rotation={cfg.initialRot}
            >
              <torusGeometry
                args={[cfg.radius, cfg.tube, segmentsRadial, segmentsTubular]}
              />
              <meshPhysicalMaterial
                color={cfg.color}
                emissive={cfg.emissive}
                emissiveIntensity={
                  isHalo ? cfg.emissiveIntensity * 1.4 : cfg.emissiveIntensity
                }
                metalness={0.98}
                roughness={0.07}
                clearcoat={1}
                clearcoatRoughness={0.05}
                envMapIntensity={1.55}
              />
            </mesh>

            {/* Delicate Fine Metallic Circular Track + Orbiting Sphere */}
            <group
              ref={(el) => {
                trackRefs.current[idx] = el;
              }}
              rotation={cfg.initialRot}
            >
              <mesh>
                <torusGeometry
                  args={[cfg.trackRadius, 0.007, 10, simplified ? 48 : 96]}
                />
                <meshStandardMaterial
                  color="#c4b293"
                  metalness={0.92}
                  roughness={0.22}
                  transparent
                  opacity={0.55}
                />
              </mesh>
              <mesh position={[cfg.trackRadius, 0, 0]}>
                <sphereGeometry args={[cfg.orbSize, 16, 16]} />
                <meshPhysicalMaterial
                  color={cfg.orbColor}
                  emissive="#d4a862"
                  emissiveIntensity={0.28}
                  metalness={0.95}
                  roughness={0.08}
                  clearcoat={1}
                />
              </mesh>
            </group>
          </React.Fragment>
        ))}

        {/* Luminous Central Metallic Sphere with Warm Amber-Gold Core Glow */}
        <mesh>
          <sphereGeometry
            args={[0.35, simplified ? 24 : 48, simplified ? 24 : 48]}
          />
          <meshPhysicalMaterial
            color="#f5e6cc"
            emissive="#d49b42"
            emissiveIntensity={isHalo ? 0.65 : 0.45}
            metalness={0.96}
            roughness={0.06}
            clearcoat={1}
            envMapIntensity={1.7}
          />
        </mesh>

        {/* Soft Translucent Amber-Gold Aura Shell */}
        <mesh ref={coreGlowRef}>
          <sphereGeometry args={[0.46, 24, 24]} />
          <meshBasicMaterial
            color="#eab354"
            transparent
            opacity={isHalo ? 0.24 : 0.16}
            depthWrite={false}
          />
        </mesh>
      </group>
    </Float>
  );
}

function ChromeOrbitFallback({ isHalo, onToggle }) {
  const ringSizes = [270, 216, 164, 114];
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label="Toggle Chrome Orbit halo alignment"
      className="relative flex h-full w-full cursor-pointer items-center justify-center focus:outline-none"
    >
      <div className="relative flex h-72 w-72 items-center justify-center">
        <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(212,168,98,0.28),transparent_68%)] blur-2xl" />
        {ringSizes.map((size, idx) => (
          <div
            key={size}
            style={{
              width: size,
              height: size,
              transform: isHalo
                ? "rotateX(64deg) scale(1.04)"
                : `rotateX(${42 + idx * 14}deg) rotateY(${(idx % 2 === 0 ? 1 : -1) * (24 + idx * 12)}deg)`,
            }}
            className="absolute rounded-full border-[3px] border-[#C9BFA9] shadow-[0_8px_24px_rgba(17,24,39,0.08)] transition-transform duration-700"
          />
        ))}
        <div className="h-14 w-14 rounded-full bg-gradient-to-br from-[#FAF9F6] via-[#E5C896] to-[#B89768] shadow-[0_0_32px_rgba(212,168,98,0.55)]" />
      </div>
    </button>
  );
}

export default function ChromeOrbit() {
  const { mounted, isMobile, prefersReducedMotion, hasWebGL } =
    useDeviceCapabilities();
  const [isHalo, setIsHalo] = useState(false);

  const toggleHalo = () => setIsHalo((prev) => !prev);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleHalo();
    }
  };

  if (!mounted || !hasWebGL || prefersReducedMotion) {
    return <ChromeOrbitFallback isHalo={isHalo} onToggle={toggleHalo} />;
  }

  return (
    <WebGLErrorBoundary
      fallback={<ChromeOrbitFallback isHalo={isHalo} onToggle={toggleHalo} />}
    >
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isHalo}
        aria-label="Interactive Chrome Orbit — click to swing into halo"
        onClick={toggleHalo}
        onKeyDown={handleKeyDown}
        className="relative h-full w-full cursor-pointer select-none focus:outline-none focus-visible:rounded-3xl focus-visible:ring-2 focus-visible:ring-[#B89768]/50"
      >
        {/* Warm Amber-Gold Ambient Studio Halo Behind Core */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-700 sm:h-72 sm:w-72 ${
            isHalo
              ? "scale-110 bg-[radial-gradient(circle,rgba(218,175,104,0.34),rgba(229,224,213,0.18),transparent_70%)]"
              : "scale-100 bg-[radial-gradient(circle,rgba(212,168,98,0.22),rgba(226,232,240,0.2),transparent_70%)]"
          }`}
        />

        {/* Faint Contact Shadow / Warm Caustics Against Ivory Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-1/2 h-7 w-48 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(122,92,53,0.16)_0%,rgba(17,24,39,0.06)_45%,transparent_75%)] blur-md sm:w-64"
        />

        <Canvas
          camera={{ position: [0, 0, isMobile ? 6.2 : 5.35], fov: 44 }}
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.75} color="#faf9f6" />
          <pointLight position={[5, 5, 5]} intensity={1.8} color="#fff7ed" />
          <pointLight position={[0, 0, 2.2]} intensity={1.4} color="#f3c46b" />
          <pointLight position={[-5, -3, 4]} intensity={1.1} color="#e2e8f0" />
          <directionalLight position={[2, 6, 4]} intensity={1.8} color="#ffffff" />

          {/* Natural Studio Daylight & Champagne Reflections */}
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={4.2}
              color="#ffffff"
              position={[0, 6, 3]}
              scale={[12, 3, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={3.0}
              color="#f3dfc1"
              position={[6, 2, 2]}
              scale={[5, 8, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.8}
              color="#e2e8f0"
              position={[-6, -1, 3]}
              scale={[5, 8, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={2.2}
              color="#d4a862"
              position={[0, -5, 1]}
              scale={[7, 7, 1]}
              target={[0, 0, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            <GyroscopeRings isHalo={isHalo} simplified={isMobile} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
