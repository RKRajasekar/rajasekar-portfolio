"use client";

import React, { useEffect, useMemo, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const CHROME_RING_CONFIGS = [
  {
    radius: 1.94,
    tube: 0.056,
    initialRot: [0.82, 0.28, 0.14],
    gyroSpeed: [0.34, 0.24, 0.12],
    haloTilt: [-1.06, 0.0, 0.0],
    tint: "#f8fafc",
    matcapType: "silver",
    trackRadius: 2.08,
    orbSize: 0.065,
    orbColor: "#f3dfb9",
    orbSpeed: 0.72,
  },
  {
    radius: 1.54,
    tube: 0.05,
    initialRot: [-0.68, 1.02, -0.32],
    gyroSpeed: [-0.28, 0.44, -0.18],
    haloTilt: [-1.06, 0.0, 0.0],
    tint: "#f3e6d3",
    matcapType: "champagne",
    trackRadius: 1.66,
    orbSize: 0.055,
    orbColor: "#ffffff",
    orbSpeed: -0.95,
  },
  {
    radius: 1.16,
    tube: 0.045,
    initialRot: [0.44, -0.75, 0.66],
    gyroSpeed: [0.48, -0.34, 0.26],
    haloTilt: [-1.06, 0.0, 0.0],
    tint: "#ffffff",
    matcapType: "silver",
    trackRadius: 1.28,
    orbSize: 0.048,
    orbColor: "#e6b972",
    orbSpeed: 1.18,
  },
  {
    radius: 0.8,
    tube: 0.04,
    initialRot: [-0.88, -0.44, 0.92],
    gyroSpeed: [-0.56, -0.38, 0.42],
    haloTilt: [-1.06, 0.0, 0.0],
    tint: "#eadac1",
    matcapType: "champagne",
    trackRadius: 0.91,
    orbSize: 0.04,
    orbColor: "#f8fafc",
    orbSpeed: -1.45,
  },
];

function wrapAngleNearest(current, target) {
  const twoPi = Math.PI * 2;
  const diff = ((target - current + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  return current + diff;
}

function createStudioMatcap(variant) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const cx = size * 0.5;
  const cy = size * 0.5;
  const r = size * 0.5;

  const baseGrad = ctx.createRadialGradient(
    cx - r * 0.24,
    cy - r * 0.28,
    r * 0.06,
    cx,
    cy,
    r
  );

  if (variant === "champagne") {
    baseGrad.addColorStop(0, "#fffdf8");
    baseGrad.addColorStop(0.28, "#f0dfc3");
    baseGrad.addColorStop(0.56, "#b89768");
    baseGrad.addColorStop(0.82, "#594836");
    baseGrad.addColorStop(1, "#e6cfa8");
  } else {
    baseGrad.addColorStop(0, "#ffffff");
    baseGrad.addColorStop(0.28, "#e9edf3");
    baseGrad.addColorStop(0.56, "#94a3b8");
    baseGrad.addColorStop(0.82, "#3b4351");
    baseGrad.addColorStop(1, "#e2e8f0");
  }

  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  const topHighlight = ctx.createRadialGradient(
    cx + r * 0.12,
    cy - r * 0.45,
    2,
    cx + r * 0.12,
    cy - r * 0.45,
    r * 0.42
  );
  topHighlight.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  topHighlight.addColorStop(0.45, "rgba(255, 250, 240, 0.4)");
  topHighlight.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = topHighlight;
  ctx.fillRect(0, 0, size, size);

  const warmBounce = ctx.createRadialGradient(
    cx,
    cy + r * 0.56,
    2,
    cx,
    cy + r * 0.56,
    r * 0.48
  );
  warmBounce.addColorStop(0, "rgba(229, 193, 130, 0.65)");
  warmBounce.addColorStop(1, "rgba(229, 193, 130, 0)");
  ctx.fillStyle = warmBounce;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function GyroscopeRings({ isHalo, simplified }) {
  const floatRef = useRef(null);
  const masterRef = useRef(null);
  const ringRefs = useRef([]);
  const trackRefs = useRef([]);
  const coreGlowRef = useRef(null);

  const matcaps = useMemo(() => {
    const silver = createStudioMatcap("silver");
    const champagne = createStudioMatcap("champagne");
    return { silver, champagne };
  }, []);

  useEffect(() => {
    return () => {
      matcaps.silver.dispose();
      matcaps.champagne.dispose();
    };
  }, [matcaps]);

  const segmentsRadial = simplified ? 16 : 24;
  const segmentsTubular = simplified ? 56 : 88;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (floatRef.current) {
      floatRef.current.position.y = Math.sin(t * 1.6) * 0.13;
      floatRef.current.rotation.z = Math.sin(t * 0.8) * 0.04;
    }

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

    CHROME_RING_CONFIGS.forEach((cfg, idx) => {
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
      const pulse = 1 + Math.sin(t * 2.2) * 0.06;
      coreGlowRef.current.scale.setScalar(isHalo ? pulse * 1.12 : pulse);
    }
  });

  return (
    <group ref={floatRef}>
      <group ref={masterRef}>
        {CHROME_RING_CONFIGS.map((cfg, idx) => (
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
              <meshMatcapMaterial
                matcap={matcaps[cfg.matcapType]}
                color={cfg.tint}
              />
            </mesh>

            <group
              ref={(el) => {
                trackRefs.current[idx] = el;
              }}
              rotation={cfg.initialRot}
            >
              <mesh>
                <torusGeometry
                  args={[cfg.trackRadius, 0.007, 8, simplified ? 44 : 68]}
                />
                <meshBasicMaterial color="#c4b293" transparent opacity={0.58} />
              </mesh>
              <mesh position={[cfg.trackRadius, 0, 0]}>
                <sphereGeometry args={[cfg.orbSize, 12, 12]} />
                <meshMatcapMaterial
                  matcap={matcaps.champagne}
                  color={cfg.orbColor}
                />
              </mesh>
            </group>
          </React.Fragment>
        ))}

        <mesh>
          <sphereGeometry
            args={[0.35, simplified ? 18 : 28, simplified ? 18 : 28]}
          />
          <meshMatcapMaterial matcap={matcaps.champagne} color="#fff0d4" />
        </mesh>

        <mesh ref={coreGlowRef}>
          <sphereGeometry args={[0.46, 16, 16]} />
          <meshBasicMaterial
            color="#eab354"
            transparent
            opacity={isHalo ? 0.28 : 0.18}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function ChromeOrbitWebGL({
  isHalo,
  isMobile,
  isVisible,
  onReady,
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      camera={{ position: [0, 0, isMobile ? 6.2 : 5.35], fov: 44 }}
      dpr={isMobile ? 1 : [1, 1.5]}
      onCreated={() => {
        if (onReady) onReady();
      }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      }}
    >
      <Suspense fallback={null}>
        <GyroscopeRings isHalo={isHalo} simplified={isMobile} />
      </Suspense>
    </Canvas>
  );
}
