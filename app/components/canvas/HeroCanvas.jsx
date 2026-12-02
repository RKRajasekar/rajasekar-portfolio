"use client";

import React, { useMemo, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useDeviceCapabilities } from "@/app/hooks/useDeviceCapabilities";
import WebGLErrorBoundary from "@/app/components/ui/WebGLErrorBoundary";

function seededValue(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function Starfield({ count = 900 }) {
  const pointsRef = useRef(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#00f5d4"),
      new THREE.Color("#38bdf8"),
      new THREE.Color("#8b5cf6"),
      new THREE.Color("#e2e8f0"),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 3.5 + seededValue(i + 1) * 7.5;
      const theta = seededValue(i + count + 1) * Math.PI * 2;
      const phi = Math.acos(2 * seededValue(i + count * 2 + 1) - 1);

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = radius * Math.cos(phi);

      const c = palette[i % palette.length];
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.035;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.16,
      0.04
    );
    pointsRef.current.rotation.z = THREE.MathUtils.lerp(
      pointsRef.current.rotation.z,
      -state.pointer.x * 0.12,
      0.04
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.038}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function TechCore({ simplified = false }) {
  const groupRef = useRef(null);
  const outerWireRef = useRef(null);
  const innerCoreRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.45,
        0.04
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.3,
        0.04
      );
    }

    if (outerWireRef.current) {
      outerWireRef.current.rotation.y += delta * 0.22;
      outerWireRef.current.rotation.x += delta * 0.1;
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * 0.35;
      innerCoreRef.current.rotation.z += delta * 0.18;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.42;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.32;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.35} floatIntensity={0.65}>
      <group ref={groupRef}>
        {/* Inner Glowing Crystal Core */}
        <mesh ref={innerCoreRef}>
          <octahedronGeometry args={[0.92, 0]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive="#8b5cf6"
            emissiveIntensity={0.65}
            metalness={0.85}
            roughness={0.18}
            flatShading
          />
        </mesh>

        {/* Translucent Cyan Energy Shell */}
        <mesh scale={1.15}>
          <icosahedronGeometry args={[1.05, simplified ? 0 : 1]} />
          <meshStandardMaterial
            color="#00f5d4"
            emissive="#00f5d4"
            emissiveIntensity={0.28}
            transparent
            opacity={0.14}
            roughness={0.15}
            metalness={0.6}
          />
        </mesh>

        {/* Outer Geometric Wireframe Cage */}
        <mesh ref={outerWireRef}>
          <icosahedronGeometry args={[1.42, simplified ? 0 : 1]} />
          <meshBasicMaterial
            color="#00f5d4"
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* Orbiting Ring 1 + Satellite Node */}
        <group ref={ring1Ref} rotation={[Math.PI / 3, 0.3, 0]}>
          <mesh>
            <torusGeometry args={[1.95, 0.015, 12, simplified ? 48 : 96]} />
            <meshBasicMaterial color="#00f5d4" transparent opacity={0.45} />
          </mesh>
          <mesh position={[1.95, 0, 0]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshBasicMaterial color="#00f5d4" />
          </mesh>
        </group>

        {/* Orbiting Ring 2 + Satellite Node */}
        <group ref={ring2Ref} rotation={[-Math.PI / 4, -0.45, 0.4]}>
          <mesh>
            <torusGeometry args={[2.25, 0.014, 12, simplified ? 48 : 96]} />
            <meshBasicMaterial color="#a855f7" transparent opacity={0.45} />
          </mesh>
          <mesh position={[-2.25, 0, 0]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshBasicMaterial color="#a855f7" />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function HeroFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative flex h-60 w-60 items-center justify-center sm:h-72 sm:w-72">
        <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-tr from-[#00f5d4]/20 via-sky-500/15 to-[#8b5cf6]/25 blur-2xl" />
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-cyan-400/30 bg-[#0b1124]/80 shadow-[0_0_50px_rgba(0,245,212,0.2)]">
          <div className="h-28 w-28 rotate-45 rounded-2xl border border-purple-400/40 bg-gradient-to-br from-cyan-400/20 to-purple-500/20 shadow-[0_0_30px_rgba(139,92,246,0.25)]" />
        </div>
      </div>
    </div>
  );
}

export default function HeroCanvas() {
  const { mounted, isMobile, prefersReducedMotion, hasWebGL } =
    useDeviceCapabilities();

  if (!mounted) {
    return <HeroFallback />;
  }

  if (!hasWebGL || prefersReducedMotion) {
    return <HeroFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<HeroFallback />}>
      <div className="h-full w-full cursor-grab active:cursor-grabbing">
        <Canvas
          camera={{ position: [0, 0, isMobile ? 6.2 : 5.6], fov: 45 }}
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.6} />
          <pointLight position={[5, 5, 5]} intensity={1.8} color="#00f5d4" />
          <pointLight position={[-5, -4, -5]} intensity={1.4} color="#8b5cf6" />

          <Suspense fallback={null}>
            <Starfield count={isMobile ? 280 : 950} />
            <TechCore simplified={isMobile} />
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              autoRotate
              autoRotateSpeed={0.55}
              maxPolarAngle={Math.PI * 0.75}
              minPolarAngle={Math.PI * 0.25}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
