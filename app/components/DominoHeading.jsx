"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles } from "lucide-react";

/**
 * Interactive 3D Domino Lettering Heading.
 * Triggers a sequential topple-and-rebuild wave on scroll, click, or hover sweep.
 */
export default function DominoHeading({
  eyebrow = "About Me",
  title = "Engineering Scalable Web Experiences",
  subtitle = "Bridging clean frontend craft with reliable backend architecture.",
}) {
  const containerRef = useRef(null);
  const timersRef = useRef([]);
  const isInView = useInView(containerRef, { once: true, amount: 0.4 });

  const [toppledMap, setToppledMap] = useState({});
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isWaving, setIsWaving] = useState(false);

  // Split title into words + global non-space character indices for clean wrapping
  const { words, totalChars } = useMemo(() => {
    let runningIndex = 0;
    const wordList = title.split(" ").map((word) => {
      const chars = Array.from(word).map((char) => {
        const idx = runningIndex;
        runningIndex += 1;
        return { char, idx };
      });
      return chars;
    });
    return { words: wordList, totalChars: runningIndex };
  }, [title]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const triggerDominoWave = useCallback(
    (startIndex = 0) => {
      if (totalChars === 0) return;
      clearTimers();
      setIsWaving(true);

      const stepMs = 28;
      const holdMs = 460;
      const maxSteps = Math.max(startIndex, totalChars - 1 - startIndex);

      for (let i = 0; i < totalChars; i++) {
        const dist = Math.abs(i - startIndex);
        const fallDelay = dist * stepMs;
        const standDelay = maxSteps * stepMs + holdMs + dist * 22;

        const fallTimer = setTimeout(() => {
          setToppledMap((prev) => ({ ...prev, [i]: true }));
        }, fallDelay);

        const standTimer = setTimeout(() => {
          setToppledMap((prev) => ({ ...prev, [i]: false }));
        }, standDelay);

        timersRef.current.push(fallTimer, standTimer);
      }

      const endTimer = setTimeout(() => {
        setIsWaving(false);
        setToppledMap({});
      }, maxSteps * stepMs + holdMs + maxSteps * 22 + 320);

      timersRef.current.push(endTimer);
    },
    [totalChars, clearTimers]
  );

  // Auto-trigger sequential domino wave once when scrolled into view
  useEffect(() => {
    if (!isInView) return;
    const initTimer = setTimeout(() => {
      triggerDominoWave(0);
    }, 180);
    return () => clearTimeout(initTimer);
  }, [isInView, triggerDominoWave]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerDominoWave(0);
    }
  };

  return (
    <div ref={containerRef} className="mx-auto mb-14 max-w-4xl text-center">
      {eyebrow && (
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#00f5d4]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#00f5d4] shadow-[0_0_8px_#00f5d4]" />
          {eyebrow}
        </motion.span>
      )}

      {/* Accessible Screen Reader Heading + Interactive 3D Domino Block Grid */}
      <h2
        aria-label={title}
        onClick={() => triggerDominoWave(0)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        className="mx-auto cursor-pointer select-none outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-[#00f5d4]/60"
      >
        <span className="sr-only">{title}</span>

        <span
          aria-hidden="true"
          style={{ perspective: "950px" }}
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 sm:gap-x-4 sm:gap-y-3"
        >
          {words.map((wordChars, wIdx) => (
            <span
              key={wIdx}
              className="inline-flex flex-wrap justify-center gap-[3px] sm:gap-1"
            >
              {wordChars.map(({ char, idx }) => {
                const isToppled = Boolean(toppledMap[idx]);
                const hoverDist =
                  hoveredIdx !== null ? Math.abs(idx - hoveredIdx) : null;
                const isHoverDirect = hoverDist === 0;
                const isHoverNeighbor = hoverDist !== null && hoverDist <= 2 && hoverDist > 0;

                const rotateX = isToppled
                  ? 62
                  : isHoverDirect
                  ? 38
                  : isHoverNeighbor
                  ? 18 / hoverDist
                  : 0;
                const rotateY = isToppled
                  ? 14
                  : isHoverDirect
                  ? 14
                  : isHoverNeighbor
                  ? 6 / hoverDist
                  : 0;
                const translateY = isToppled ? 6 : isHoverDirect ? 3 : 0;
                const isLit = isToppled || isHoverDirect || isHoverNeighbor;

                return (
                  <motion.span
                    key={idx}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "touch") setHoveredIdx(idx);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType !== "touch") setHoveredIdx(null);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerDominoWave(idx);
                    }}
                    animate={{
                      rotateX,
                      rotateY,
                      y: translateY,
                      scale: isHoverDirect ? 1.08 : isToppled ? 0.96 : 1,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: isToppled ? 230 : 270,
                      damping: isToppled ? 17 : 18,
                      mass: 0.75,
                    }}
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "bottom center",
                    }}
                    className="relative inline-flex h-9 min-w-[21px] items-center justify-center px-1 text-xl font-extrabold tracking-tight sm:h-12 sm:min-w-[30px] sm:px-2 sm:text-4xl md:h-14 md:min-w-[34px] md:text-5xl"
                  >
                    {/* Extruded 3D Back Depth Plate */}
                    <span
                      style={{ transform: "translateZ(-6px)" }}
                      className={`pointer-events-none absolute inset-0 rounded-lg border transition-colors duration-200 ${
                        isLit
                          ? "border-[#8b5cf6]/70 bg-[#8b5cf6]/25"
                          : "border-cyan-400/20 bg-[#0b1124]"
                      }`}
                    />

                    {/* Neon Side/Bottom Domino Edge Rim */}
                    <span
                      style={{ transform: "translateZ(-3px)" }}
                      className={`pointer-events-none absolute inset-x-0 bottom-0 h-1.5 rounded-b-lg transition-opacity duration-200 ${
                        isLit
                          ? "bg-gradient-to-r from-[#00f5d4] to-[#8b5cf6] opacity-95"
                          : "bg-cyan-400/30 opacity-50"
                      }`}
                    />

                    {/* Front Glassmorphic Domino Tile Face */}
                    <span
                      style={{ transform: "translateZ(2px)" }}
                      className={`relative flex h-full w-full items-center justify-center rounded-lg border px-1 backdrop-blur-md transition-all duration-200 ${
                        isLit
                          ? "border-[#00f5d4]/75 bg-[#0d1633]/95 shadow-[0_8px_24px_rgba(0,245,212,0.3)]"
                          : "border-white/10 bg-[#0b1124]/85 shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
                      }`}
                    >
                      <span
                        className={`bg-gradient-to-b bg-clip-text text-transparent ${
                          isLit
                            ? "from-[#00f5d4] via-sky-300 to-purple-300"
                            : "from-slate-50 via-slate-100 to-cyan-200"
                        }`}
                      >
                        {char}
                      </span>
                    </span>
                  </motion.span>
                );
              })}
            </span>
          ))}
        </span>
      </h2>

      {/* Micro Interactive Hint */}
      <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wider text-slate-500">
        <Sparkles
          className={`h-3 w-3 ${
            isWaving ? "animate-pulse text-[#8b5cf6]" : "text-[#00f5d4]"
          }`}
        />
        <span>Sweep or click any letter to trigger domino wave</span>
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
