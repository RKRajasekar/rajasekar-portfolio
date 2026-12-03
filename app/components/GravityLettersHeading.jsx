"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

function seededNoise(seed) {
  const x = Math.sin(seed * 17.13 + 91.7) * 43758.5453;
  return x - Math.floor(x);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(px - projX, py - projY);
}

/**
 * Gravity Letters (3D Glyph Sand) Heading.
 * Renders the headline as 3D-shaded sand/glyph particles on a high-DPI canvas.
 * Dragging/swiping slices particles loose under gravity; after a brief pause,
 * fallen sand pours back up like a reverse hourglass into crisp lettering.
 */
export default function GravityLettersHeading({
  eyebrow = "Get In Touch",
  title = "Let's Build Something Together",
  subtitle = "Have a project, internship, or full-time role in mind? Send a message directly to my Gmail inbox.",
}) {
  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  const particlesRef = useRef([]);
  const trailRef = useRef([]);
  const pointerRef = useRef({
    isDown: false,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    moved: false,
  });
  const lastSliceTimeRef = useRef(0);
  const isVisibleRef = useRef(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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

    const buildGlyphSand = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(120, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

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

      // Anchor text cleanly in upper region so fallen sand has a visible bottom tray
      const fallTray = width < 640 ? 44 : 56;
      const textAreaCenterY = (height - fallTray) / 2 + 4;
      const startY = textAreaCenterY - ((lines.length - 1) * lineHeight) / 2;

      lines.forEach((line, idx) => {
        offCtx.fillText(line, width / 2, startY + idx * lineHeight);
      });

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const step = 2;
      const sand = [];
      let seedCounter = 1;

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4;
          const alpha = imageData[idx + 3];
          if (alpha > 95) {
            const topY = Math.max(0, y - step);
            const botY = Math.min(height - 1, y + step);
            const topAlpha = imageData[(topY * width + x) * 4 + 3];
            const botAlpha = imageData[(botY * width + x) * 4 + 3];

            let color = "#38bdf8"; // mid electric sky/cyan
            let shadowColor = "rgba(15, 23, 42, 0.85)";
            if (topAlpha < 95) {
              color = seededNoise(seedCounter) > 0.45 ? "#e2e8f0" : "#00f5d4";
              shadowColor = "rgba(0, 245, 212, 0.35)";
            } else if (botAlpha < 95) {
              color = "#8b5cf6";
              shadowColor = "rgba(49, 46, 129, 0.9)";
            } else if ((y / lineHeight) % 1 < 0.45) {
              color = "#00f5d4";
            }

            const n1 = seededNoise(seedCounter + 11);
            const n2 = seededNoise(seedCounter + 37);
            const jx = x + (n1 - 0.5) * 0.85;
            const jy = y + (n2 - 0.5) * 0.85;
            seedCounter += 1;

            sand.push({
              homeX: jx,
              homeY: jy,
              x: jx,
              y: jy,
              vx: 0,
              vy: 0,
              state: "home", // 'home' | 'falling' | 'settled' | 'pouring'
              pourAt: 0,
              color,
              shadowColor,
              size: 1.45 + n1 * 0.45,
              pileHeight: n2 * 8,
              jitter: n1,
            });
          }
        }
      }

      particlesRef.current = sand;
    };

    buildGlyphSand();

    const resizeObserver = new ResizeObserver(() => {
      buildGlyphSand();
    });
    resizeObserver.observe(stage);

    let lastTime = performance.now();

    const renderFrame = (now) => {
      animId = requestAnimationFrame(renderFrame);
      const rawDt = now - lastTime;
      lastTime = now;

      if (!isVisibleRef.current) return;

      const dtScale = Math.min(rawDt / 16.667, 2.2);
      ctx.clearRect(0, 0, width, height);

      const floorY = height - 6;
      const timeSinceSlice = now - lastSliceTimeRef.current;
      const shouldPourBack =
        !pointerRef.current.isDown &&
        lastSliceTimeRef.current > 0 &&
        timeSinceSlice > 1650;

      const particles = particlesRef.current;

      // 1. Update & Draw subtle 3D depth shadow for home particles + active sand physics
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion) {
          if (p.state === "falling") {
            p.vy += 0.44 * dtScale;
            p.vx *= Math.pow(0.992, dtScale);
            p.x += p.vx * dtScale;
            p.y += p.vy * dtScale;

            // Keep inside horizontal stage bounds
            if (p.x < 4) {
              p.x = 4;
              p.vx = Math.abs(p.vx) * 0.5;
            } else if (p.x > width - 4) {
              p.x = width - 4;
              p.vx = -Math.abs(p.vx) * 0.5;
            }

            const settleY = floorY - p.pileHeight;
            if (p.y >= settleY) {
              p.y = settleY;
              if (Math.abs(p.vy) > 1.4) {
                // Bounce & scatter slightly on bottom impact
                p.vy = -Math.abs(p.vy) * (0.2 + p.jitter * 0.16);
                p.vx = p.vx * 0.65 + (p.jitter - 0.5) * 2.4;
              } else {
                p.vy = 0;
                p.vx *= 0.72;
                if (Math.abs(p.vx) < 0.15) {
                  p.vx = 0;
                  p.state = "settled";
                }
              }
            }

            if (shouldPourBack && now >= p.pourAt) {
              p.state = "pouring";
            }
          } else if (p.state === "settled") {
            if (shouldPourBack && now >= p.pourAt) {
              p.state = "pouring";
              p.vy = -1.2 - p.jitter * 1.4;
            }
          } else if (p.state === "pouring") {
            const dx = p.homeX - p.x;
            const dy = p.homeY - p.y;
            const dist = Math.hypot(dx, dy);

            // Reverse-hourglass organic lift with subtle horizontal curl
            const swirlX = Math.sin(now * 0.008 + p.homeY * 0.1) * Math.min(1.6, dist * 0.04);
            p.vx = p.vx * Math.pow(0.82, dtScale) + (dx * 0.095 + swirlX * 0.15) * dtScale;
            p.vy = p.vy * Math.pow(0.82, dtScale) + dy * 0.095 * dtScale;

            p.x += p.vx * dtScale;
            p.y += p.vy * dtScale;

            if (dist < 1.1 && Math.hypot(p.vx, p.vy) < 0.75) {
              p.x = p.homeX;
              p.y = p.homeY;
              p.vx = 0;
              p.vy = 0;
              p.state = "home";
            }
          }
        }

        // Subtle 3D extruded shadow layer for resting particles
        if (p.state === "home") {
          ctx.fillStyle = p.shadowColor;
          ctx.fillRect(p.x + 1.0, p.y + 1.8, p.size, p.size);
        }

        ctx.fillStyle = p.color;
        ctx.fillRect(
          p.x - p.size * 0.5,
          p.y - p.size * 0.5,
          p.size,
          p.size
        );
      }

      // 2. Render Glowing Slash / Slice Trail
      const trail = trailRef.current;
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 0.055 * dtScale;
        if (trail[i].life <= 0) {
          trail.splice(i, 1);
        }
      }

      if (trail.length > 1) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowColor = "#00f5d4";
        ctx.shadowBlur = 16;

        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const alpha = Math.max(0, Math.min(1, p1.life));

          ctx.strokeStyle = `rgba(0, 245, 212, ${alpha * 0.9})`;
          ctx.lineWidth = Math.max(1.2, alpha * 4.5);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
          ctx.lineWidth = Math.max(0.6, alpha * 1.6);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [title, reducedMotion]);

  const severAlongSegment = (x1, y1, x2, y2) => {
    if (reducedMotion) return;
    const now = performance.now();
    lastSliceTimeRef.current = now;

    const sliceRadius = 22;
    const dirX = x2 - x1;
    const dirY = y2 - y1;
    const segLen = Math.hypot(dirX, dirY) || 1;
    const normX = dirX / segLen;
    const normY = dirY / segLen;

    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.state !== "home") continue;

      const d = distToSegment(p.x, p.y, x1, y1, x2, y2);
      if (d <= sliceRadius) {
        const force = 1 - d / sliceRadius;
        p.state = "falling";
        p.vx = normX * 2.2 * force + (p.jitter - 0.5) * 3.4;
        p.vy = normY * 1.1 * force - 0.8 + p.jitter * 1.5;
        p.pourAt = now + 1650 + p.jitter * 450;
      }
    }
  };

  const getLocalCoords = (e) => {
    const rect = stageRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    if (!stageRef.current) return;
    const { x, y } = getLocalCoords(e);
    pointerRef.current = {
      isDown: true,
      startX: x,
      startY: y,
      x,
      y,
      moved: false,
    };
    trailRef.current.push({ x, y, life: 1 });
  };

  const handlePointerMove = (e) => {
    if (!stageRef.current) return;
    const { x, y } = getLocalCoords(e);
    const ptr = pointerRef.current;

    // Slice when dragging, touching, or sweeping across with primary button / touch
    if (ptr.isDown || e.pointerType === "touch") {
      const prevX = ptr.isDown ? ptr.x : x;
      const prevY = ptr.isDown ? ptr.y : y;
      if (Math.hypot(x - ptr.startX, y - ptr.startY) > 4) {
        ptr.moved = true;
      }
      ptr.x = x;
      ptr.y = y;
      trailRef.current.push({ x, y, life: 1 });
      if (trailRef.current.length > 24) {
        trailRef.current.shift();
      }
      severAlongSegment(prevX, prevY, x, y);
    }
  };

  const handlePointerUp = (e) => {
    if (!stageRef.current) return;
    const ptr = pointerRef.current;
    if (ptr.isDown && !ptr.moved) {
      // Single click or tap performs a diagonal slash across the clicked point
      const { x, y } = getLocalCoords(e);
      const sx1 = x - 34;
      const sy1 = y - 24;
      const sx2 = x + 34;
      const sy2 = y + 24;
      trailRef.current.push({ x: sx1, y: sy1, life: 1 });
      trailRef.current.push({ x: sx2, y: sy2, life: 1 });
      severAlongSegment(sx1, sy1, sx2, sy2);
    }
    ptr.isDown = false;
  };

  const handlePointerLeave = () => {
    pointerRef.current.isDown = false;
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

      {/* Zero-CLS Stage Container with Dedicated Bottom Sand Tray */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerLeave}
        onPointerLeave={handlePointerLeave}
        role="img"
        aria-label={title}
        className="relative mx-auto w-full max-w-5xl touch-none cursor-crosshair select-none pt-2 pb-14 sm:pb-16"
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

      {/* Subtle Interactive Hint */}
      <div className="mt-1 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wider text-slate-500">
        <Sparkles className="h-3 w-3 text-[#00f5d4]" />
        <span>Drag or tap to slice sand letters &bull; Reverse hourglass rebuilds</span>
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
