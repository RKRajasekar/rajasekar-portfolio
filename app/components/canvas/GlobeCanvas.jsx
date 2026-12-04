"use client";

import React, { useMemo, useRef, Suspense } from "react";
import Image from "next/image";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useDeviceCapabilities } from "@/app/hooks/useDeviceCapabilities";
import WebGLErrorBoundary from "@/app/components/ui/WebGLErrorBoundary";

function InteractiveGlobe({ simplified = false }) {
  const globeRef = useRef(null);
  const ringRef = useRef(null);

  const nodePositions = useMemo(() => {
    const coords = [
      [0.8, 0.65, 1.0],
      [-0.95, 0.45, 0.9],
      [0.4, -0.85, 1.05],
      [-0.55, -0.6, -1.1],
      [1.05, -0.25, -0.8],
      [0.1, 1.15, -0.65],
    ];
    return coords.map(([x, y, z]) => {
      const vec = new THREE.Vector3(x, y, z).normalize().multiplyScalar(1.44);
      return [vec.x, vec.y, vec.z];
    });
  }, []);

  useFrame((_, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.24;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.28;
    }
  });

  return (
    <group>
      <group ref={globeRef}>
        {/* Wireframe Geodesic Mesh */}
        <mesh>
          <icosahedronGeometry args={[1.42, simplified ? 2 : 3]} />
          <meshBasicMaterial
            color="#00f5d4"
            wireframe
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Glowing Connection Nodes */}
        {nodePositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshBasicMaterial color={idx % 2 === 0 ? "#00f5d4" : "#a855f7"} />
          </mesh>
        ))}
      </group>

      {/* Orbital Ring */}
      <group ref={ringRef} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <mesh>
          <torusGeometry args={[1.85, 0.014, 10, simplified ? 48 : 80]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.55} />
        </mesh>
        <mesh position={[1.85, 0, 0]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color="#00f5d4" />
        </mesh>
      </group>
    </group>
  );
}

function CenterProfileImage() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
    >
      <div className="relative h-[112px] w-[112px] rounded-full bg-gradient-to-tr from-[#00f5d4] via-sky-400 to-[#8b5cf6] p-[2.5px] shadow-[0_0_28px_rgba(0,245,212,0.35)] sm:h-[122px] sm:w-[122px]">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-[#050816]">
          <Image
            src="/images/profile.png"
            alt="Rajasekar RK"
            fill
            sizes="128px"
            className="object-cover"
            priority
          />
        </div>
      </div>
    </div>
  );
}

function GlobeFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative flex h-44 w-44 items-center justify-center">
        <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-tr from-[#00f5d4]/20 to-[#8b5cf6]/20 blur-xl" />
        <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-cyan-400/35 bg-[#0b1124]/90 shadow-[0_0_40px_rgba(0,245,212,0.2)]">
          <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-[#00f5d4]/80">
            <Image
              src="/images/profile.png"
              alt="Rajasekar RK"
              fill
              sizes="112px"
              className="object-cover"
            />
          </div>
          <span className="absolute h-2.5 w-2.5 translate-x-16 -translate-y-8 rounded-full bg-[#00f5d4] shadow-[0_0_10px_#00f5d4]" />
          <span className="absolute h-2 w-2 -translate-x-16 translate-y-8 rounded-full bg-purple-400 shadow-[0_0_10px_#a855f7]" />
        </div>
      </div>
    </div>
  );
}

export default function GlobeCanvas() {
  const { mounted, isMobile, prefersReducedMotion, hasWebGL } =
    useDeviceCapabilities();

  if (!mounted || !hasWebGL || prefersReducedMotion) {
    return <GlobeFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<GlobeFallback />}>
      <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
        {/* Centered Profile Photo Inside the 3D Globe */}
        <CenterProfileImage />

        {/* Transparent 3D WebGL Globe Layer */}
        <div className="relative z-10 h-full w-full">
          <Canvas
            camera={{ position: [0, 0, 4.4], fov: 45 }}
            dpr={isMobile ? [1, 1.25] : [1, 2]}
            gl={{
              antialias: !isMobile,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <ambientLight intensity={0.75} />
            <pointLight position={[4, 4, 4]} intensity={1.6} color="#00f5d4" />
            <pointLight position={[-4, -3, -4]} intensity={1.2} color="#8b5cf6" />

            <Suspense fallback={null}>
              <InteractiveGlobe simplified={isMobile} />
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                autoRotate
                autoRotateSpeed={0.8}
              />
            </Suspense>
          </Canvas>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
