"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useNearViewport } from "@/app/hooks/useNearViewport";

/**
 * 10 interlocking polygonal shards forming a complete 0%-100% partition
 * so every letter of "FEATURED PROJECTS" aligns seamlessly when assembled.
 */
const SHARDS = [
  {
    id: 0,
    polygon: "polygon(0% 0%, 22% 0%, 18% 46%, 0% 52%)",
    svgPoints: "0,0 22,0 18,46 0,52",
    cx: 0.1,
    cy: 0.24,
    scatter: { x: -95, y: -68, rotate: -22 },
    burst: { x: -130, y: 45, rotate: -38 },
  },
  {
    id: 1,
    polygon: "polygon(22% 0%, 45% 0%, 36% 56%, 18% 46%)",
    svgPoints: "22,0 45,0 36,56 18,46",
    cx: 0.3,
    cy: 0.25,
    scatter: { x: -38, y: -92, rotate: 15 },
    burst: { x: -55, y: -60, rotate: 28 },
  },
  {
    id: 2,
    polygon: "polygon(45% 0%, 66% 0%, 54% 43%, 36% 56%)",
    svgPoints: "45,0 66,0 54,43 36,56",
    cx: 0.5,
    cy: 0.24,
    scatter: { x: 12, y: -105, rotate: -14 },
    burst: { x: 8, y: -85, rotate: -26 },
  },
  {
    id: 3,
    polygon: "polygon(66% 0%, 84% 0%, 74% 55%, 54% 43%)",
    svgPoints: "66,0 84,0 74,55 54,43",
    cx: 0.7,
    cy: 0.25,
    scatter: { x: 52, y: -88, rotate: 19 },
    burst: { x: 65, y: -55, rotate: 34 },
  },
  {
    id: 4,
    polygon: "polygon(84% 0%, 100% 0%, 100% 52%, 88% 46%, 74% 55%)",
    svgPoints: "84,0 100,0 100,52 88,46 74,55",
    cx: 0.9,
    cy: 0.26,
    scatter: { x: 105, y: -64, rotate: 24 },
    burst: { x: 135, y: 40, rotate: 42 },
  },
  {
    id: 5,
    polygon: "polygon(0% 52%, 18% 46%, 15% 100%, 0% 100%)",
    svgPoints: "0,52 18,46 15,100 0,100",
    cx: 0.08,
    cy: 0.75,
    scatter: { x: -105, y: 74, rotate: 18 },
    burst: { x: -125, y: 120, rotate: -34 },
  },
  {
    id: 6,
    polygon: "polygon(18% 46%, 36% 56%, 38% 100%, 15% 100%)",
    svgPoints: "18,46 36,56 38,100 15,100",
    cx: 0.27,
    cy: 0.76,
    scatter: { x: -42, y: 95, rotate: -17 },
    burst: { x: -60, y: 140, rotate: 29 },
  },
  {
    id: 7,
    polygon: "polygon(36% 56%, 54% 43%, 60% 100%, 38% 100%)",
    svgPoints: "36,56 54,43 60,100 38,100",
    cx: 0.47,
    cy: 0.75,
    scatter: { x: 8, y: 105, rotate: 12 },
    burst: { x: 10, y: 155, rotate: -22 },
  },
  {
    id: 8,
    polygon: "polygon(54% 43%, 74% 55%, 80% 100%, 60% 100%)",
    svgPoints: "54,43 74,55 80,100 60,100",
    cx: 0.67,
    cy: 0.75,
    scatter: { x: 48, y: 92, rotate: -19 },
    burst: { x: 62, y: 145, rotate: 31 },
  },
  {
    id: 9,
    polygon: "polygon(74% 55%, 88% 46%, 100% 52%, 100% 100%, 80% 100%)",
    svgPoints: "74,55 88,46 100,52 100,100 80,100",
    cx: 0.89,
    cy: 0.76,
    scatter: { x: 102, y: 78, rotate: -25 },
    burst: { x: 132, y: 125, rotate: 40 },
  },
];

const CRACK_PATHS = [
  "M 22 0 L 18 46 L 15 100",
  "M 45 0 L 36 56 L 38 100",
  "M 66 0 L 54 43 L 60 100",
  "M 84 0 L 74 55 L 80 100",
  "M 0 52 L 18 46 L 36 56 L 54 43 L 74 55 L 88 46 L 100 52",
];

export default function ShatterHeading({
  eyebrow = "Portfolio",
  title = "FEATURED PROJECTS",
  subtitle = "Full-stack web applications and responsive interfaces engineered with the MERN stack, Next.js, and modern databases.",
}) {
  const containerRef = useRef(null);
  const titleBoxRef = useRef(null);
  const timersRef = useRef([]);

  const isInView = useInView(containerRef, { once: true, amount: 0.35 });
  const [shardMountRef, shouldMountShards] = useNearViewport({
    rootMargin: "450px 0px",
    once: true,
  });
  const [cursorNorm, setCursorNorm] = useState(null);
  const [shatterState, setShatterState] = useState("idle"); // 'idle' | 'shattered'

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!titleBoxRef.current || e.pointerType === "touch") return;
    const rect = titleBoxRef.current.getBoundingClientRect();
    const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    setCursorNorm({ x, y });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setCursorNorm(null);
  }, []);

  const triggerShatter = useCallback(() => {
    if (shatterState === "shattered") return;
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];

    setShatterState("shattered");

    const reassembleTimer = setTimeout(() => {
      setShatterState("idle");
    }, 920);

    timersRef.current.push(reassembleTimer);
  }, [shatterState]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerShatter();
    }
  };

  return (
    <div ref={containerRef} className="mx-auto mb-14 max-w-4xl text-center">
      {/* Eyebrow Badge */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.5 }}
        className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4D8CE] bg-[#E6E8E2] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#3B483B]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#3B483B]" />
        {eyebrow}
      </motion.div>

      {/* Interactive Glass Shard Headline */}
      <div
        ref={(el) => {
          titleBoxRef.current = el;
          shardMountRef.current = el;
        }}
        role="button"
        tabIndex={0}
        aria-label={`${title} — click to shatter and reassemble glass shards`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={triggerShatter}
        onKeyDown={handleKeyDown}
        className="group relative mx-auto inline-block w-full max-w-3xl cursor-pointer select-none overflow-hidden px-3 py-4 outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-[#B89768]/60"
      >
        {/* Glowing Hairline Crack Network Underneath */}
        {shouldMountShards && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
              shatterState === "shattered"
                ? "opacity-100"
                : cursorNorm
                ? "opacity-85"
                : "opacity-0"
            }`}
          >
            <defs>
              <linearGradient id="crackGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#B89768" />
                <stop offset="50%" stopColor="#7A5C35" />
                <stop offset="100%" stopColor="#111827" />
              </linearGradient>
            </defs>
            {CRACK_PATHS.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke="url(#crackGlowGrad)"
                strokeWidth="0.45"
                vectorEffect="non-scaling-stroke"
                style={{
                  filter: "drop-shadow(0 0 4px rgba(184,151,104,0.6))",
                }}
              />
            ))}
          </svg>
        )}

        {/* Base Layout Sizing Layer (visible before shard overlay mounts near viewport) */}
        <h2
          aria-hidden="true"
          className={`${
            shouldMountShards ? "invisible" : ""
          } bg-gradient-to-r from-[#111827] via-[#1F2937] to-[#7A5C35] bg-clip-text text-[1.65rem] font-black tracking-[0.06em] text-transparent uppercase min-[375px]:text-3xl sm:text-5xl sm:tracking-[0.08em] md:text-6xl`}
        >
          {title}
        </h2>
        <span className="sr-only">{title}</span>

        {/* 10 Polygonal Glass Shards (mounted lazily as section approaches viewport) */}
        {shouldMountShards && SHARDS.map((shard) => {
          // Compute cursor crack repulsion
          let hoverX = 0;
          let hoverY = 0;
          let hoverRotate = 0;
          let nearCursor = false;

          if (cursorNorm && shatterState === "idle" && isInView) {
            const dx = shard.cx - cursorNorm.x;
            const dy = shard.cy - cursorNorm.y;
            const dist = Math.hypot(dx, dy);
            const radius = 0.42;

            if (dist < radius) {
              nearCursor = true;
              const force = (1 - dist / radius) * 14;
              const angle = Math.atan2(dy, dx);
              hoverX = Math.cos(angle) * force;
              hoverY = Math.sin(angle) * (force * 0.85);
              hoverRotate = (dx >= 0 ? 1 : -1) * (1 - dist / radius) * 5.5;
            }
          }

          let target = {
            x: hoverX,
            y: hoverY,
            rotate: hoverRotate,
            scale: nearCursor ? 1.025 : 1,
            opacity: 1,
          };

          if (!isInView) {
            target = {
              x: shard.scatter.x,
              y: shard.scatter.y,
              rotate: shard.scatter.rotate,
              scale: 0.85,
              opacity: 0,
            };
          } else if (shatterState === "shattered") {
            target = {
              x: shard.burst.x,
              y: shard.burst.y,
              rotate: shard.burst.rotate,
              scale: 0.9,
              opacity: 0.72,
            };
          }

          return (
            <motion.div
              key={shard.id}
              aria-hidden="true"
              initial={{
                x: shard.scatter.x,
                y: shard.scatter.y,
                rotate: shard.scatter.rotate,
                scale: 0.85,
                opacity: 0,
              }}
              animate={target}
              transition={
                shatterState === "shattered"
                  ? {
                      duration: 0.52,
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : {
                      type: "spring",
                      stiffness: cursorNorm ? 260 : 140,
                      damping: cursorNorm ? 18 : 17,
                      mass: 0.85,
                    }
              }
              style={{ clipPath: shard.polygon }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center px-3 py-4 will-change-transform"
            >
              {/* Frosted Glass Backing Tint */}
              <div
                className={`absolute inset-0 transition-opacity duration-200 ${
                  nearCursor || shatterState === "shattered"
                    ? "bg-gradient-to-br from-[#E8DFCE]/45 via-white/40 to-[#D6D3CD]/35 opacity-100"
                    : "bg-gradient-to-br from-white/20 via-transparent to-[#E8DFCE]/20 opacity-65"
                }`}
              />

              {/* Headline Text Layer Inside This Shard */}
              <span className="relative z-10 bg-gradient-to-r from-[#111827] via-[#1F2937] to-[#7A5C35] bg-clip-text text-[1.65rem] font-black tracking-[0.06em] text-transparent uppercase drop-shadow-[0_4px_14px_rgba(17,24,39,0.08)] min-[375px]:text-3xl sm:text-5xl sm:tracking-[0.08em] md:text-6xl">
                {title}
              </span>

              {/* Champagne / Charcoal Glass Edge Glint */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={`absolute inset-0 z-20 h-full w-full transition-opacity duration-200 ${
                  nearCursor || shatterState === "shattered"
                    ? "opacity-90"
                    : "opacity-30"
                }`}
              >
                <polygon
                  points={shard.svgPoints}
                  fill="none"
                  stroke={shard.id % 2 === 0 ? "rgba(184,151,104,0.55)" : "rgba(17,24,39,0.22)"}
                  strokeWidth="0.6"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </motion.div>
          );
        })}
      </div>

      {/* Subtle Interactive Hint + Divider + Subtitle */}
      <div className="mt-1 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wider text-[#6B7280]">
        <Sparkles className="h-3 w-3 text-[#7A5C35]" />
        <span>Hover to crack &bull; Click to shatter</span>
      </div>

      <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-[#B89768] to-[#7A5C35]" />

      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
