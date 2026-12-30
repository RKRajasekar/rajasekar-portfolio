"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

function subscribeReducedMotion(callback) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

/**
 * ShaderCard with a lightweight 60fps procedural luminous rising flame canvas.
 * Palette: deep obsidian -> electric violet -> glowing cyan -> blue-white core.
 */
export default function ShaderCard({
  children,
  index = 0,
  className = "",
}) {
  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isVisibleRef = useRef(true);

  const [hovered, setHovered] = useState(false);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  // Smooth 3D Hover Tilt
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const smoothX = useSpring(mouseX, { stiffness: 250, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 250, damping: 24 });
  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-7, 7]);

  // Pause flame loop when offscreen
  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isSmallScreen = window.innerWidth < 768;
    const w = isSmallScreen ? 40 : 56;
    const h = isSmallScreen ? 28 : 40;
    canvas.width = w;
    canvas.height = h;

    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;

    // Precompute row & column falloff profiles outside the animation loop
    const vArr = new Float32Array(h);
    const oneMinusVPow = new Float32Array(h);
    const oneMinusVEdge = new Float32Array(h);
    for (let py = 0; py < h; py++) {
      const v = 1 - py / (h - 1);
      vArr[py] = v;
      oneMinusVPow[py] = Math.pow(1 - v, 1.35) * 0.78 - v * 0.45;
      oneMinusVEdge[py] = 1 - v * 0.55;
    }

    const uArr = new Float32Array(w);
    const edgeArr = new Float32Array(w);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      uArr[px] = u;
      edgeArr[px] = Math.pow(Math.abs(u - 0.5) * 2, 1.35) * 0.32;
    }

    let animId = 0;
    let time = index * 1.7;
    let lastFrame = performance.now();
    let hasDrawnOnce = false;
    const frameIntervalMs = isSmallScreen ? 44 : 28;

    const stopLoop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const renderFlame = (now) => {
      if (!isVisibleRef.current) {
        animId = 0;
        return;
      }
      animId = requestAnimationFrame(renderFlame);

      if (reducedMotion && hasDrawnOnce) {
        stopLoop();
        return;
      }

      const elapsed = now - lastFrame;
      if (hasDrawnOnce && elapsed < frameIntervalMs) return;
      lastFrame = now;
      hasDrawnOnce = true;

      const hoverBoost = isHoveredRef.current ? 1.0 : 0.0;
      const dt = Math.min(elapsed, 50) * 0.001;
      time += dt * (1.25 + hoverBoost * 1.15);
      const scale = 0.95 + hoverBoost * 0.32;

      for (let py = 0; py < h; py++) {
        const v = vArr[py];
        const rowBase = oneMinusVPow[py];
        const rowEdge = oneMinusVEdge[py];
        const waveV = Math.sin(v * 5.0 - time * 2.4) * 1.4;

        for (let px = 0; px < w; px++) {
          const u = uArr[px];
          const n1 = Math.sin(u * 8.5 + waveV + time * 0.7);
          const n2 = Math.cos(u * 13.0 - v * 6.5 + time * 3.1);
          const n3 = Math.sin((u + v) * 17.0 - time * 4.2);
          const turbulence = (n1 * 0.5 + n2 * 0.32 + n3 * 0.18 + 1) * 0.5;

          const baseProfile = rowBase + edgeArr[px] * rowEdge;
          const rawFlame = (baseProfile + turbulence * 0.42) * scale;
          const flame = rawFlame < 0 ? 0 : rawFlame > 1.25 ? 1.25 : rawFlame;

          let r = 250;
          let g = 249;
          let b = 246;
          let a = 0;

          if (flame > 0.18) {
            const t = Math.min(1, (flame - 0.18) / 0.85);
            if (t < 0.45) {
              const k = t / 0.45;
              r = 212 - k * 28;
              g = 216 - k * 65;
              b = 206 - k * 102;
              a = 70 + k * 85;
            } else if (t < 0.8) {
              const k = (t - 0.45) / 0.35;
              r = 184 + k * 28;
              g = 151 + k * 17;
              b = 104 - k * 6;
              a = 155 + k * 60;
            } else {
              const k = (t - 0.8) / 0.2;
              r = 212 + k * 33;
              g = 168 + k * 62;
              b = 98 + k * 106;
              a = 215 + k * 35;
            }
          }

          const offset = (py * w + px) * 4;
          data[offset] = Math.round(r);
          data[offset + 1] = Math.round(g);
          data[offset + 2] = Math.round(b);
          data[offset + 3] = Math.round(a);
        }
      }

      ctx.putImageData(imgData, 0, 0);
    };

    const startLoop = () => {
      if (!animId) {
        lastFrame = performance.now();
        animId = requestAnimationFrame(renderFlame);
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
    observer.observe(card);

    return () => {
      observer.disconnect();
      stopLoop();
    };
  }, [index, reducedMotion]);

  const handlePointerMove = (e) => {
    if (e.pointerType === "touch" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set(Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1));
    mouseY.set(Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1));
  };

  const handlePointerEnter = (e) => {
    if (e.pointerType === "touch") return;
    isHoveredRef.current = true;
    setHovered(true);
  };

  const handlePointerLeave = () => {
    isHoveredRef.current = false;
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: "1000px" }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className={`group relative h-full overflow-hidden rounded-2xl p-[1.5px] transition-shadow duration-300 will-change-transform ${
          hovered
            ? "shadow-[0_16px_40px_rgba(122,92,53,0.16),0_6px_18px_rgba(17,24,39,0.06)]"
            : "shadow-[0_10px_28px_rgba(17,24,39,0.06)]"
        } ${className}`}
      >
        {/* Luminous Rising Flame Shader Backdrop */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full scale-110 transition-opacity duration-300 blur-[10px] ${
            hovered ? "opacity-90" : "opacity-55"
          }`}
        />

        {/* Subtle Glowing Border Gradient */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-2xl border transition-colors duration-300 ${
            hovered ? "border-[#B89768]/80" : "border-[#111827]/10"
          }`}
        />

        {/* Studio Ivory Glass Surface Keeping Text 100% Sharp */}
        <div className="relative z-10 flex h-full w-full items-center justify-between gap-4 rounded-[14px] bg-[#FAF9F6]/88 p-4 backdrop-blur-md transition-colors duration-300 group-hover:bg-white/85">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
