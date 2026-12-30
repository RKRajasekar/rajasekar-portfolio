"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo, useSyncExternalStore } from "react";
import { Award } from "lucide-react";

const GLITCH_CHARS = "!<>-_\\/[]{}—=+*^?#01";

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

function seededRand(seed) {
  const x = Math.sin(seed * 91.73 + 17.31) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Interactive 3D Glitch Text Heading.
 * Locks all 3D chromatic shadows, clip-path slices, and scanlines per word so
 * responsive line-wrapping never desynchronizes across screen sizes.
 */
export default function GlitchHeading({
  title = "Certifications & Credentials",
  showIcon = true,
}) {
  const headingRef = useRef(null);
  const tapTimerRef = useRef(null);

  const [isActive, setIsActive] = useState(false);
  const [cursorNormX, setCursorNormX] = useState(0.5);
  const [glitchTick, setGlitchTick] = useState(0);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  // Split title into words with global character indices so every word wraps
  // identically across shadow, main, slice, and scanline layers.
  const { words, totalChars } = useMemo(() => {
    let running = 0;
    const list = title.split(" ").map((word) => {
      const chars = Array.from(word).map((ch) => {
        const globalIdx = running;
        running += 1;
        return { ch, globalIdx };
      });
      return { word, chars };
    });
    return { words: list, totalChars: Math.max(1, running) };
  }, [title]);

  // Run crisp 65ms glitch frames only while actively hovered/tapped
  useEffect(() => {
    if (!isActive || reducedMotion) return;
    const interval = setInterval(() => {
      setGlitchTick((t) => (t + 1) % 1000);
    }, 65);
    return () => clearInterval(interval);
  }, [isActive, reducedMotion]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      if (e.pointerType === "touch" || !headingRef.current || reducedMotion) {
        return;
      }
      const rect = headingRef.current.getBoundingClientRect();
      const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      setCursorNormX(nx);
      if (!isActive) setIsActive(true);
    },
    [isActive, reducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    setIsActive(false);
    setGlitchTick(0);
  }, []);

  const handleTapGlitch = useCallback(() => {
    if (reducedMotion) return;
    setIsActive(true);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      setIsActive(false);
      setGlitchTick(0);
    }, 680);
  }, [reducedMotion]);

  const glitching = isActive && !reducedMotion;

  const slice1Offset = glitching
    ? (seededRand(glitchTick * 3 + 1) - 0.5) * 14
    : 0;
  const slice2Offset = glitching
    ? (seededRand(glitchTick * 3 + 2) - 0.5) * 16
    : 0;
  const slice1Top = glitching ? Math.floor(seededRand(glitchTick + 7) * 55) : 0;
  const slice2Top = glitching ? 45 + Math.floor(seededRand(glitchTick + 19) * 40) : 0;
  const tiltY = glitching ? (cursorNormX - 0.5) * 10 : 0;

  return (
    <div className="mx-auto mb-10 flex max-w-5xl flex-col items-center text-center">
      <div
        ref={headingRef}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch" && !reducedMotion) setIsActive(true);
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleTapGlitch}
        style={{ perspective: "900px" }}
        className="relative inline-flex max-w-full cursor-pointer flex-wrap items-center justify-center gap-2.5 px-3 py-2 select-none sm:gap-4"
      >
        {showIcon && (
          <Award
            className={`h-7 w-7 shrink-0 transition-transform duration-150 sm:h-9 sm:w-9 md:h-11 md:w-11 ${
              glitching
                ? "scale-110 text-[#7A5C35] drop-shadow-[0_4px_12px_rgba(184,151,104,0.45)]"
                : "text-[#7A5C35]"
            }`}
          />
        )}

        {/* Accessible Heading with Word-Locked Multi-Layer Glitch */}
        <h3
          aria-label={title}
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${tiltY}deg)`,
          }}
          className="relative max-w-full text-2xl leading-[1.15] font-extrabold tracking-tight text-[#111827] transition-transform duration-150 min-[375px]:text-3xl sm:text-5xl md:text-6xl lg:text-[4.25rem]"
        >
          <span className="sr-only">{title}</span>

          <span
            aria-hidden="true"
            className="inline-flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-1"
          >
            {words.map((wordObj, wIdx) => (
              <span
                key={`${wordObj.word}-${wIdx}`}
                style={{ transformStyle: "preserve-3d" }}
                className="relative inline-block whitespace-nowrap"
              >
                {/* Resting / Active 3D Chromatic Depth Shadows (locked inside this word) */}
                <span
                  style={{
                    transform: glitching
                      ? `translate3d(${-4 + slice1Offset * 0.3}px, 1.5px, -6px)`
                      : "translate3d(-1.5px, 1.5px, -4px)",
                  }}
                  className={`pointer-events-none absolute inset-0 transition-all duration-75 ${
                    glitching ? "text-[#B89768]/85" : "text-[#B89768]/40"
                  }`}
                >
                  {wordObj.word}
                </span>

                <span
                  style={{
                    transform: glitching
                      ? `translate3d(${4 + slice2Offset * 0.3}px, -1.5px, -8px)`
                      : "translate3d(1.5px, -1px, -6px)",
                  }}
                  className={`pointer-events-none absolute inset-0 transition-all duration-75 ${
                    glitching ? "text-[#3B483B]/75" : "text-[#9CA3AF]/45"
                  }`}
                >
                  {wordObj.word}
                </span>

                {/* Main Crisp Word Layer (scrambled chars occupy fixed slot so width never shifts) */}
                <span
                  style={{ transform: "translateZ(4px)" }}
                  className="relative inline-block text-[#111827]"
                >
                  {wordObj.chars.map(({ ch, globalIdx }) => {
                    if (!glitching) {
                      return <span key={globalIdx}>{ch}</span>;
                    }
                    const charNorm =
                      globalIdx / Math.max(1, totalChars - 1);
                    const nearCursor = Math.abs(charNorm - cursorNormX) < 0.22;
                    const r = seededRand(glitchTick * 31 + globalIdx * 7);
                    const shouldScramble = nearCursor && r > 0.78;
                    const displayChar = shouldScramble
                      ? GLITCH_CHARS[Math.floor(r * GLITCH_CHARS.length)]
                      : ch;
                    const jitterY = nearCursor && r > 0.65 ? (r - 0.5) * 4 : 0;

                    return (
                      <span
                        key={globalIdx}
                        style={{
                          transform: jitterY
                            ? `translateY(${jitterY}px)`
                            : undefined,
                        }}
                        className="relative inline-block"
                      >
                        {/* Reserve original glyph box so scrambled glyphs never shift width */}
                        <span className={shouldScramble ? "invisible" : ""}>
                          {ch}
                        </span>
                        {shouldScramble && (
                          <span className="absolute inset-0 flex items-center justify-center text-[#7A5C35]">
                            {displayChar}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </span>

                {/* Active Horizontal Clip-Path Slices + Scanline Flicker */}
                {glitching && (
                  <>
                    <span
                      style={{
                        clipPath: `inset(${slice1Top}% 0 ${Math.max(
                          5,
                          82 - slice1Top
                        )}% 0)`,
                        transform: `translate3d(${slice1Offset}px, 0, 8px)`,
                      }}
                      className="pointer-events-none absolute inset-0 text-[#B89768]"
                    >
                      {wordObj.word}
                    </span>
                    <span
                      style={{
                        clipPath: `inset(${slice2Top}% 0 ${Math.max(
                          2,
                          85 - slice2Top
                        )}% 0)`,
                        transform: `translate3d(${slice2Offset}px, 0, 10px)`,
                      }}
                      className="pointer-events-none absolute inset-0 text-[#3B483B]"
                    >
                      {wordObj.word}
                    </span>
                    <span
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(0deg, rgba(184,151,104,0.16) 0px, rgba(184,151,104,0.16) 1px, transparent 1px, transparent 4px)",
                      }}
                      className="pointer-events-none absolute inset-0 opacity-75"
                    />
                  </>
                )}
              </span>
            ))}
          </span>
        </h3>
      </div>

      <p className="mt-2 text-[11px] font-medium tracking-wider text-[#6B7280]">
        Hover or tap heading for glitch pulse
      </p>

      <div className="mx-auto mt-3.5 h-1 w-16 rounded-full bg-gradient-to-r from-[#B89768] to-[#7A5C35]" />
    </div>
  );
}
