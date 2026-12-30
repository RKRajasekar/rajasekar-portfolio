"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useDeviceCapabilities } from "@/app/hooks/useDeviceCapabilities";

/**
 * Generates vertices and unique wireframe edges for a subdivided 3D geodesic icosahedron.
 */
function buildGeodesicMesh(radius = 1.42) {
  const t = (1 + Math.sqrt(5)) / 2;
  const baseVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const baseFaces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const verts = [...baseVerts];
  const midCache = new Map();

  const getMidpoint = (a, b) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    if (midCache.has(key)) return midCache.get(key);
    const va = verts[a];
    const vb = verts[b];
    const mx = (va[0] + vb[0]) * 0.5;
    const my = (va[1] + vb[1]) * 0.5;
    const mz = (va[2] + vb[2]) * 0.5;
    const len = Math.hypot(mx, my, mz) || 1;
    const idx = verts.length;
    verts.push([mx / len, my / len, mz / len]);
    midCache.set(key, idx);
    return idx;
  };

  // Subdivide once (42 vertices, 120 geodesic wireframe edges)
  const subFaces = [];
  for (const [a, b, c] of baseFaces) {
    const ab = getMidpoint(a, b);
    const bc = getMidpoint(b, c);
    const ca = getMidpoint(c, a);
    subFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  }

  const edgeSet = new Set();
  const edges = [];
  const addEdge = (i, j) => {
    const key = i < j ? `${i}_${j}` : `${j}_${i}`;
    if (!edgeSet.has(key)) {
      edgeSet.add(key);
      edges.push([i, j]);
    }
  };

  for (const [a, b, c] of subFaces) {
    addEdge(a, b);
    addEdge(b, c);
    addEdge(c, a);
  }

  const scaledVerts = verts.map(([x, y, z]) => [x * radius, y * radius, z * radius]);
  const nodes = [
    [0.8, 0.65, 1.0],
    [-0.95, 0.45, 0.9],
    [0.4, -0.85, 1.05],
    [-0.55, -0.6, -1.1],
    [1.05, -0.25, -0.8],
    [0.1, 1.15, -0.65],
  ].map(([x, y, z], idx) => {
    const len = Math.hypot(x, y, z);
    const r = radius * 1.02;
    return {
      pos: [(x / len) * r, (y / len) * r, (z / len) * r],
      color: idx % 2 === 0 ? "#B89768" : "#111827",
    };
  });

  return { verts: scaledVerts, edges, nodes };
}

const GEODESIC_MESH = buildGeodesicMesh(1.42);

function CenterProfileImage() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
    >
      <div className="relative h-[108px] w-[108px] rounded-full bg-gradient-to-tr from-[#B89768] via-[#E5D3B3] to-[#7A5C35] p-[2.5px] shadow-[0_12px_30px_rgba(122,92,53,0.22)] sm:h-[120px] sm:w-[120px]">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-[#FAF9F6]">
          <Image
            src="/images/profile.png"
            alt="Rajasekar RK"
            fill
            sizes="128px"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}

export default function GlobeCanvas() {
  const { prefersReducedMotion } = useDeviceCapabilities();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const rotationRef = useRef({ rx: 0.22, ry: 0.4 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const isVisibleRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(200, Math.floor(rect.width));
      height = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let lastTime = performance.now();
    const CAMERA_DIST = 4.4;

    const project = ([x, y, z], rx, ry, cx, cy, scale) => {
      // Rotate Y then X
      const cyRot = Math.cos(ry);
      const syRot = Math.sin(ry);
      const x1 = x * cyRot + z * syRot;
      const z1 = -x * syRot + z * cyRot;

      const cxRot = Math.cos(rx);
      const sxRot = Math.sin(rx);
      const y2 = y * cxRot - z1 * sxRot;
      const z2 = y * sxRot + z1 * cxRot;

      const p = CAMERA_DIST / (CAMERA_DIST - z2);
      return [cx + x1 * scale * p, cy - y2 * scale * p, z2, p];
    };

    const drawFrame = (now) => {
      if (!isVisibleRef.current) {
        animId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      if (!prefersReducedMotion && !dragRef.current.active) {
        rotationRef.current.ry += dt * 0.28;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.26;
      const { rx, ry } = rotationRef.current;

      const projectedVerts = GEODESIC_MESH.verts.map((v) =>
        project(v, rx, ry, cx, cy, scale)
      );

      // Draw geodesic wireframe edges with depth shading
      ctx.lineWidth = 1;
      for (let i = 0; i < GEODESIC_MESH.edges.length; i++) {
        const [aIdx, bIdx] = GEODESIC_MESH.edges[i];
        const a = projectedVerts[aIdx];
        const b = projectedVerts[bIdx];
        const avgZ = (a[2] + b[2]) * 0.5;
        const depthNorm = Math.max(0, Math.min(1, (avgZ + 1.45) / 2.9));

        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.strokeStyle = `rgba(122, 92, 53, ${(0.16 + depthNorm * 0.34).toFixed(2)})`;
        ctx.stroke();
      }

      // Draw orbiting metallic nodes
      for (let i = 0; i < GEODESIC_MESH.nodes.length; i++) {
        const node = GEODESIC_MESH.nodes[i];
        const [nx, ny, nz, np] = project(node.pos, rx, ry, cx, cy, scale);
        const radius = (3.4 + ((nz + 1.45) / 2.9) * 2.0) * np * 0.72;
        ctx.beginPath();
        ctx.arc(nx, ny, Math.max(2, radius), 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.globalAlpha = nz < 0 ? 0.45 : 0.95;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      } else {
        animId = 0;
      }
    };

    const startLoop = () => {
      if (!animId && isVisibleRef.current) {
        lastTime = performance.now();
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 }
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      stopLoop();
      ro.disconnect();
    };
  }, [prefersReducedMotion]);

  // Allow free vertical page scroll on mobile (`touch-pan-y`), while dragging horizontally spins the globe
  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    rotationRef.current.ry += dx * 0.01;
    // Keep vertical tilt responsive on mouse while letting mobile fingers scroll vertically
    if (e.pointerType !== "touch") {
      rotationRef.current.rx = Math.max(
        -0.9,
        Math.min(0.9, rotationRef.current.rx + dy * 0.008)
      );
    }
  };

  const handlePointerEnd = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      className={`relative h-full w-full touch-pan-y select-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Centered Profile Photo Inside the 3D Globe */}
      <CenterProfileImage />

      {/* 60fps Interactive 3D Geodesic Wireframe Canvas (never blocks vertical mobile scrolling) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none relative z-10 h-full w-full"
      />
    </div>
  );
}
