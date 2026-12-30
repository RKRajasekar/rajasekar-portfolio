"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

function seededUnit(seed) {
  const x = Math.sin(seed * 19.31 + 47.17) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Interactive 3D Text Scatter Heading.
 * Letters dynamically scatter in 3D space away from the cursor (or on tap)
 * and reassemble smoothly with weighty spring physics.
 */
export default function ScatterHeading({
  eyebrow = "Journey",
  title = "Experience & Education",
  subtitle = "Internships, academic foundation, and industry certifications shaping my engineering craft.",
}) {
  const stageRef = useRef(null);
  const charRefs = useRef([]);
  const tapTimerRef = useRef(null);

  const [charCenters, setCharCenters] = useState([]);
  const [pointer, setPointer] = useState(null);
  const [tapBurstCenter, setTapBurstCenter] = useState(null);

  const { words } = useMemo(() => {
    let idx = 0;
    const list = title.split(" ").map((word) => {
      const chars = Array.from(word).map((char) => {
        const currentIdx = idx;
        idx += 1;
        return {
          char,
          idx: currentIdx,
          seedRotX: (seededUnit(currentIdx + 1) - 0.5) * 70,
          seedRotY: (seededUnit(currentIdx + 101) - 0.5) * 85,
          seedRotZ: (seededUnit(currentIdx + 201) - 0.5) * 56,
          seedZ: 28 + seededUnit(currentIdx + 301) * 85,
          seedSpread: 0.8 + seededUnit(currentIdx + 401) * 0.55,
        };
      });
      return chars;
    });
    return { words: list };
  }, [title]);

  const measureCharPositions = useCallback(() => {
    if (!stageRef.current) return;
    const stageRect = stageRef.current.getBoundingClientRect();
    const centers = charRefs.current.map((el) => {
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left - stageRect.left + rect.width / 2,
        y: rect.top - stageRect.top + rect.height / 2,
      };
    });
    setCharCenters(centers);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let measured = false;
    let observer = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !measured) {
            measured = true;
            measureCharPositions();
            observer.disconnect();
          }
        },
        { rootMargin: "300px 0px", threshold: 0.01 }
      );
      observer.observe(stage);
    }

    const onResize = () => {
      if (measured) measureCharPositions();
    };
    window.addEventListener("resize", onResize);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", onResize);
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, [measureCharPositions, title]);

  const handlePointerMove = (e) => {
    if (e.pointerType === "touch" || !stageRef.current) return;
    if (charCenters.length === 0) measureCharPositions();
    const rect = stageRef.current.getBoundingClientRect();
    setPointer({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handlePointerLeave = () => {
    setPointer(null);
  };

  const handleTapScatter = (e) => {
    if (!stageRef.current) return;
    if (charCenters.length === 0) measureCharPositions();
    const rect = stageRef.current.getBoundingClientRect();
    setTapBurstCenter({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });

    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      setTapBurstCenter(null);
    }, 680);
  };

  const activeSource = tapBurstCenter || pointer;

  return (
    <div className="mx-auto mb-14 max-w-5xl text-center">
      {eyebrow && (
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D4D8CE] bg-[#E6E8E2] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#3B483B]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#3B483B]" />
          {eyebrow}
        </motion.span>
      )}

      <h2
        ref={stageRef}
        aria-label={title}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleTapScatter}
        style={{ perspective: "900px" }}
        className="mx-auto cursor-pointer px-2 py-2 text-[1.85rem] font-extrabold tracking-tight text-[#111827] select-none min-[375px]:text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem]"
      >
        <span className="sr-only">{title}</span>

        <span
          aria-hidden="true"
          style={{ transformStyle: "preserve-3d" }}
          className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:gap-x-4"
        >
          {words.map((wordChars, wIdx) => (
            <span key={wIdx} className="inline-flex">
              {wordChars.map((item) => {
                let offsetX = 0;
                let offsetY = 0;
                let offsetZ = 0;
                let rotX = 0;
                let rotY = 0;
                let rotZ = 0;
                let scale = 1;
                let scattered = false;

                const center = charCenters[item.idx];
                if (activeSource && center) {
                  const dx = center.x - activeSource.x;
                  const dy = center.y - activeSource.y;
                  const dist = Math.hypot(dx, dy);
                  const scatterRadius = tapBurstCenter ? 240 : 155;

                  if (dist < scatterRadius) {
                    scattered = true;
                    const force = Math.pow(1 - dist / scatterRadius, 1.15);
                    const angle = Math.atan2(dy, dx);
                    const push = force * (tapBurstCenter ? 78 : 54) * item.seedSpread;

                    offsetX = Math.cos(angle) * push;
                    offsetY = Math.sin(angle) * push - force * 12;
                    offsetZ = force * item.seedZ;
                    rotX = force * item.seedRotX;
                    rotY = force * item.seedRotY;
                    rotZ = force * item.seedRotZ;
                    scale = 1 + force * 0.16;
                  }
                }

                return (
                  <motion.span
                    key={item.idx}
                    ref={(el) => {
                      charRefs.current[item.idx] = el;
                    }}
                    animate={{
                      x: offsetX,
                      y: offsetY,
                      z: offsetZ,
                      rotateX: rotX,
                      rotateY: rotY,
                      rotateZ: rotZ,
                      scale,
                    }}
                    transition={
                      scattered
                        ? {
                            type: "spring",
                            stiffness: 310,
                            damping: 20,
                            mass: 0.65,
                          }
                        : {
                            type: "spring",
                            stiffness: 155,
                            damping: 15,
                            mass: 1.15,
                          }
                    }
                    style={{
                      transformStyle: "preserve-3d",
                      textShadow: scattered
                        ? item.idx % 2 === 0
                          ? "0 6px 18px rgba(184, 151, 104, 0.55)"
                          : "0 6px 18px rgba(59, 72, 59, 0.35)"
                        : "none",
                    }}
                    className={`inline-block will-change-transform transition-colors duration-200 ${
                      scattered
                        ? item.idx % 2 === 0
                          ? "text-[#7A5C35]"
                          : "text-[#3B483B]"
                        : "text-[#111827]"
                    }`}
                  >
                    {item.char}
                  </motion.span>
                );
              })}
            </span>
          ))}
        </span>
      </h2>

      {/* Micro Interactive Hint */}
      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wider text-[#6B7280]">
        <Sparkles className="h-3 w-3 text-[#7A5C35]" />
        <span>Hover or tap letters to scatter in 3D</span>
      </div>

      <div className="mx-auto mt-3.5 h-1 w-16 rounded-full bg-gradient-to-r from-[#B89768] to-[#7A5C35]" />

      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
