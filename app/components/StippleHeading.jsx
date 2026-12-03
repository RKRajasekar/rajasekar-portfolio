"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const MARBLED_PALETTE = [
  [0, 245, 212],   // Neon Cyan (#00f5d4)
  [56, 189, 248],  // Electric Sky (#38bdf8)
  [139, 92, 246],  // Neon Violet (#8b5cf6)
  [226, 232, 240], // Silver Ink (#e2e8f0)
];

function sampleMarbledColor(x, y, time, dispNorm) {
  const swirl =
    Math.sin(x * 0.018 + time * 0.75 + Math.cos(y * 0.028 - time * 0.45) * 1.8) +
    Math.cos((x - y) * 0.015 - time * 0.55);
  const t = ((swirl + 2) / 4 + dispNorm * 0.35) % 1;
  const scaled = Math.max(0, Math.min(0.999, t)) * (MARBLED_PALETTE.length - 1);
  const i = Math.floor(scaled);
  const f = scaled - i;
  const c1 = MARBLED_PALETTE[i];
  const c2 = MARBLED_PALETTE[(i + 1) % MARBLED_PALETTE.length];

  const r = Math.round(c1[0] + (c2[0] - c1[0]) * f);
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * f);
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * f);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Interactive Stipple Type Headline rendered on a high-DPI HTML5 Canvas
 * with marbled-ink fluid swirls and particle scatter physics.
 */
export default function StippleHeading({
  eyebrow = "Tech Stack",
  title = "Interactive Skills & Capabilities",
  subtitle = "Explore my core technologies across Frontend, Backend, Databases, and Developer Tools.",
}) {
  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const pointerRef = useRef({
    active: false,
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
  });
  const isVisibleRef = useRef(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Pause animation loop when offscreen for optimal 60fps page performance
  useEffect(() => {
    if (!wrapperRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;

    const buildParticles = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(72, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Offscreen text rasterizer to sample text pixels cleanly
      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) return;

      const fontSize =
        width < 480 ? 30 : width < 768 ? 48 : width < 1024 ? 60 : 68;
      const lineHeight = Math.round(fontSize * 1.16);
      const computedFont = getComputedStyle(stage).fontFamily || "sans-serif";

      offCtx.clearRect(0, 0, width, height);
      offCtx.fillStyle = "#ffffff";
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";
      offCtx.font = `800 ${fontSize}px ${computedFont}`;

      // Word-wrap cleanly to match responsive headline lines
      const words = title.split(" ");
      const lines = [];
      let currentLine = "";
      const maxTextWidth = width - 24;

      for (const word of words) {
        const candidate = currentLine ? `${currentLine} ${word}` : word;
        if (offCtx.measureText(candidate).width > maxTextWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = candidate;
        }
      }
      if (currentLine) lines.push(currentLine);

      const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        offCtx.fillText(line, width / 2, startY + idx * lineHeight);
      });

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const step = 2;
      const sampled = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imageData[(y * width + x) * 4 + 3];
          if (alpha > 95) {
            const jitter = ((x * 13 + y * 7) % 10) / 10;
            const jx = x + (jitter - 0.5) * 0.85;
            const jy = y + (((x * 7 + y * 19) % 10) / 10 - 0.5) * 0.85;
            sampled.push({
              homeX: jx,
              homeY: jy,
              x: jx,
              y: jy,
              vx: 0,
              vy: 0,
              radius: 1.0 + jitter * 0.35,
            });
          }
        }
      }

      particlesRef.current = sampled;
    };

    buildParticles();

    const resizeObserver = new ResizeObserver(() => {
      buildParticles();
    });
    resizeObserver.observe(stage);

    const startTime = performance.now();

    const renderFrame = (now) => {
      animId = requestAnimationFrame(renderFrame);
      if (!isVisibleRef.current) return;

      const time = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      const ptr = pointerRef.current;
      const stirRadius = width < 640 ? 70 : 96;
      const particles = particlesRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion && ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const dist = Math.hypot(dx, dy);

          if (dist < stirRadius && dist > 0.001) {
            const proximity = 1 - dist / stirRadius;
            const nx = dx / dist;
            const ny = dy / dist;

            // Tangential fluid vortex + outward stipple scatter + pointer momentum
            const vortex = proximity * 3.4;
            const scatter = proximity * 2.8;
            p.vx += (-ny * vortex + nx * scatter + ptr.vx * proximity * 0.22);
            p.vy += (nx * vortex + ny * scatter + ptr.vy * proximity * 0.22);
          }
        }

        if (!reducedMotion) {
          // Spring pull back toward home letter pixels
          const homeDx = p.homeX - p.x;
          const homeDy = p.homeY - p.y;
          p.vx += homeDx * 0.068;
          p.vy += homeDy * 0.068;

          p.vx *= 0.84;
          p.vy *= 0.84;

          p.x += p.vx;
          p.y += p.vy;
        }

        const displacement = Math.hypot(p.homeX - p.x, p.homeY - p.y);
        const dispNorm = Math.min(1, displacement / 45);
        const drawSize = p.radius * (1.85 + dispNorm * 0.45);

        ctx.fillStyle = sampleMarbledColor(p.homeX, p.homeY, time, dispNorm);
        ctx.fillRect(
          p.x - drawSize * 0.5,
          p.y - drawSize * 0.5,
          drawSize,
          drawSize
        );
      }

      // Dampen stored pointer velocity between frames
      ptr.vx *= 0.78;
      ptr.vy *= 0.78;
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [title, reducedMotion]);

  const handlePointerMove = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ptr = pointerRef.current;

    if (ptr.active) {
      ptr.vx = Math.max(-24, Math.min(24, x - ptr.x));
      ptr.vy = Math.max(-24, Math.min(24, y - ptr.y));
    }
    ptr.x = x;
    ptr.y = y;
    ptr.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleTapRipple = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const ptr = pointerRef.current;
    ptr.x = e.clientX - rect.left;
    ptr.y = e.clientY - rect.top;
    ptr.vx = 12;
    ptr.vy = -8;
    ptr.active = true;
    setTimeout(() => {
      ptr.active = false;
    }, 350);
  };

  return (
    <div ref={wrapperRef} className="mx-auto mb-14 max-w-6xl text-center">
      {eyebrow && (
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#00f5d4]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#00f5d4] shadow-[0_0_8px_#00f5d4]" />
          {eyebrow}
        </motion.span>
      )}

      {/* Zero-CLS Sizing Container + Interactive Marbled-Ink Stipple Canvas */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleTapRipple}
        role="img"
        aria-label={title}
        className="relative mx-auto w-full max-w-5xl cursor-crosshair select-none py-2"
      >
        <h2
          aria-hidden="true"
          className="invisible px-3 text-[1.875rem] leading-[1.16] font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-[4.25rem]"
        >
          {title}
        </h2>
        <span className="sr-only">{title}</span>

        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>

      {/* Micro Hint */}
      <div className="mt-1 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wider text-slate-500">
        <Sparkles className="h-3 w-3 text-[#00f5d4]" />
        <span>Stir cursor through ink to scatter stipple dots</span>
      </div>

      <div className="mx-auto mt-3.5 h-1 w-16 rounded-full bg-gradient-to-r from-[#00f5d4] to-[#8b5cf6] shadow-[0_0_14px_rgba(0,245,212,0.45)]" />

      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
