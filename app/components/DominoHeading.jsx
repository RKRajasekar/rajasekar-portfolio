"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles } from "lucide-react";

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
 * Interactive 3D Domino Lettering Heading.
 * Bold 3D-extruded letters tip sideways like dominoes in a chain reaction
 * and smoothly stand back up (rebuild) on scroll, loop, hover, or click.
 */
export default function DominoHeading({
  eyebrow = "About Me",
  title = "Engineering Scalable Web Experiences",
  subtitle = "Bridging clean frontend craft with reliable backend architecture.",
}) {
  const containerRef = useRef(null);
  const timersRef = useRef([]);
  const isInView = useInView(containerRef, { amount: 0.35 });

  const [toppledMap, setToppledMap] = useState({});
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isWaving, setIsWaving] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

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
      if (totalChars === 0 || reducedMotion) return;
      clearTimers();
      setIsWaving(true);

      const fallStepMs = 36;
      const holdMs = 620;
      const standStepMs = 28;
      const maxSteps = Math.max(startIndex, totalChars - 1 - startIndex);
      const rebuildStartMs = maxSteps * fallStepMs + holdMs;

      for (let i = 0; i < totalChars; i++) {
        const dist = Math.abs(i - startIndex);
        const fallDelay = dist * fallStepMs;
        // Rebuild from the end back to start for a reverse stand-up wave
        const standDelay = rebuildStartMs + (maxSteps - dist) * standStepMs;

        const fallTimer = setTimeout(() => {
          setToppledMap((prev) => ({
            ...prev,
            [i]: i < startIndex ? -1 : 1,
          }));
        }, fallDelay);

        const standTimer = setTimeout(() => {
          setToppledMap((prev) => ({ ...prev, [i]: 0 }));
        }, standDelay);

        timersRef.current.push(fallTimer, standTimer);
      }

      const endTimer = setTimeout(() => {
        setIsWaving(false);
        setToppledMap({});
      }, rebuildStartMs + maxSteps * standStepMs + 380);

      timersRef.current.push(endTimer);
    },
    [totalChars, reducedMotion, clearTimers]
  );

  // Trigger on scroll into view and gently loop topple-and-rebuild while visible
  useEffect(() => {
    if (!isInView || reducedMotion || hoveredIdx !== null) return;

    const initialTimer = setTimeout(() => {
      triggerDominoWave(0);
    }, 260);

    const loopTimer = setInterval(() => {
      triggerDominoWave(0);
    }, 5200);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(loopTimer);
    };
  }, [isInView, reducedMotion, hoveredIdx, triggerDominoWave]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerDominoWave(0);
    }
  };

  return (
    <div ref={containerRef} className="mx-auto mb-14 max-w-5xl text-center">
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

      {/* Accessible Screen Reader Heading + Interactive 3D Domino Lettering */}
      <h2
        aria-label={title}
        onClick={() => triggerDominoWave(0)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        className="mx-auto cursor-pointer px-2 py-3 select-none outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-[#00f5d4]/60"
      >
        <span className="sr-only">{title}</span>

        <span
          aria-hidden="true"
          style={{ perspective: "1000px" }}
          className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 sm:gap-x-5 sm:gap-y-2.5"
        >
          {words.map((wordChars, wIdx) => (
            <span
              key={wIdx}
              className="inline-flex flex-wrap justify-center"
            >
              {wordChars.map(({ char, idx }) => {
                const toppleDir = toppledMap[idx] || 0; // 1 = right, -1 = left, 0 = standing
                const isToppled = toppleDir !== 0;

                // Neighbor knock-on ripple when hovering individual letters
                const forwardDist =
                  hoveredIdx !== null ? idx - hoveredIdx : null;
                const isHoverDirect = forwardDist === 0;
                const isHoverRipple =
                  forwardDist !== null && forwardDist > 0 && forwardDist <= 3;

                let rotateZ = 0;
                let rotateX = 0;
                let rotateY = 0;
                let translateX = 0;
                let translateY = 0;

                if (isToppled) {
                  rotateZ = toppleDir * 72;
                  rotateX = 28;
                  rotateY = toppleDir * -18;
                  translateX = toppleDir * 5;
                  translateY = 10;
                } else if (isHoverDirect) {
                  rotateZ = 48;
                  rotateX = 20;
                  rotateY = -12;
                  translateX = 3;
                  translateY = 5;
                } else if (isHoverRipple) {
                  const decay = 1 - forwardDist * 0.28;
                  rotateZ = 34 * decay;
                  rotateX = 14 * decay;
                  rotateY = -8 * decay;
                  translateY = 3 * decay;
                }

                const isLit = isToppled || isHoverDirect || isHoverRipple;

                return (
                  <motion.span
                    key={idx}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "touch") {
                        clearTimers();
                        setIsWaving(false);
                        setToppledMap({});
                        setHoveredIdx(idx);
                      }
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType !== "touch") setHoveredIdx(null);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerDominoWave(idx);
                    }}
                    animate={{
                      rotateZ,
                      rotateX,
                      rotateY,
                      x: translateX,
                      y: translateY,
                      scale: isHoverDirect ? 1.08 : 1,
                    }}
                    transition={
                      isToppled
                        ? {
                            type: "spring",
                            stiffness: 260,
                            damping: 16,
                            mass: 0.85,
                          }
                        : {
                            type: "spring",
                            stiffness: 210,
                            damping: 15,
                            mass: 0.9,
                          }
                    }
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "78% 88%",
                    }}
                    className="relative inline-block px-[0.5px] text-4xl leading-[1.15] font-black tracking-tight sm:px-[1px] sm:text-5xl md:text-6xl lg:text-[4.25rem] will-change-transform"
                  >
                    {/* Back 3D Extrusion Depth Layer */}
                    <span
                      style={{ transform: "translate3d(-2px, 3px, -6px)" }}
                      className={`pointer-events-none absolute inset-0 transition-colors duration-200 ${
                        isLit ? "text-[#8b5cf6]/80" : "text-purple-900/65"
                      }`}
                    >
                      {char}
                    </span>

                    {/* Mid 3D Cyan Bevel Layer */}
                    <span
                      style={{ transform: "translate3d(-1px, 1.5px, -3px)" }}
                      className={`pointer-events-none absolute inset-0 transition-colors duration-200 ${
                        isLit ? "text-[#00f5d4]/80" : "text-cyan-700/65"
                      }`}
                    >
                      {char}
                    </span>

                    {/* Front Crisp Typographic Glyph */}
                    <span
                      style={{
                        transform: "translateZ(2px)",
                        filter: isLit
                          ? "drop-shadow(0 0 14px rgba(0, 245, 212, 0.55))"
                          : "drop-shadow(0 4px 12px rgba(0, 0, 0, 0.45))",
                      }}
                      className={`relative inline-block bg-gradient-to-b bg-clip-text text-transparent transition-all duration-200 ${
                        isLit
                          ? "from-[#00f5d4] via-sky-200 to-purple-300"
                          : "from-slate-50 via-slate-100 to-cyan-200"
                      }`}
                    >
                      {char}
                    </span>
                  </motion.span>
                );
              })}
            </span>
          ))}
        </span>
      </h2>

      {/* Micro Interactive Hint */}
      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wider text-slate-500">
        <Sparkles
          className={`h-3 w-3 ${
            isWaving ? "animate-pulse text-[#8b5cf6]" : "text-[#00f5d4]"
          }`}
        />
        <span>Sweep or click any letter to topple &amp; rebuild dominoes</span>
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
