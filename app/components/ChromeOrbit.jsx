"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useDeviceCapabilities } from "@/app/hooks/useDeviceCapabilities";
import { useNearViewport } from "@/app/hooks/useNearViewport";
import WebGLErrorBoundary from "@/app/components/ui/WebGLErrorBoundary";

const ChromeOrbitWebGL = dynamic(() => import("./ChromeOrbitWebGL"), {
  ssr: false,
});

const KINETIC_RINGS = [
  {
    id: 1,
    sizeClass: "h-[212px] w-[212px] min-[375px]:h-[244px] min-[375px]:w-[244px] sm:h-[320px] sm:w-[320px] lg:h-[360px] lg:w-[360px]",
    trackClass: "h-[230px] w-[230px] min-[375px]:h-[264px] min-[375px]:w-[264px] sm:h-[344px] sm:w-[344px] lg:h-[388px] lg:w-[388px]",
    variant: "silver",
    gyroAnim: "chrome-gyro-1 14s linear infinite",
    haloDuration: "18s",
    orbColor: "#F3DFB9",
  },
  {
    id: 2,
    sizeClass: "h-[168px] w-[168px] min-[375px]:h-[194px] min-[375px]:w-[194px] sm:h-[254px] sm:w-[254px] lg:h-[286px] lg:w-[286px]",
    trackClass: "h-[184px] w-[184px] min-[375px]:h-[212px] min-[375px]:w-[212px] sm:h-[276px] sm:w-[276px] lg:h-[310px] lg:w-[310px]",
    variant: "champagne",
    gyroAnim: "chrome-gyro-2 11.5s linear infinite",
    haloDuration: "14s",
    orbColor: "#FFFFFF",
  },
  {
    id: 3,
    sizeClass: "h-[126px] w-[126px] min-[375px]:h-[144px] min-[375px]:w-[144px] sm:h-[190px] sm:w-[190px] lg:h-[216px] lg:w-[216px]",
    trackClass: "h-[140px] w-[140px] min-[375px]:h-[160px] min-[375px]:w-[160px] sm:h-[210px] sm:w-[210px] lg:h-[238px] lg:w-[238px]",
    variant: "silver",
    gyroAnim: "chrome-gyro-3 9.5s linear infinite",
    haloDuration: "11s",
    orbColor: "#E6B972",
  },
  {
    id: 4,
    sizeClass: "h-[86px] w-[86px] min-[375px]:h-[98px] min-[375px]:w-[98px] sm:h-[132px] sm:w-[132px] lg:h-[150px] lg:w-[150px]",
    trackClass: "h-[100px] w-[100px] min-[375px]:h-[114px] min-[375px]:w-[114px] sm:h-[150px] sm:w-[150px] lg:h-[170px] lg:w-[170px]",
    variant: "champagne",
    gyroAnim: "chrome-gyro-4 7.8s linear infinite",
    haloDuration: "9s",
    orbColor: "#F8FAFC",
  },
];

/**
 * Pure GPU-Composited CSS 3D + SVG Chrome Orbit.
 * Renders at locked 60fps from millisecond 0 with zero Canvas2D/WebGL context init stalls,
 * seamlessly handing off to Three.js WebGL after first user interaction.
 */
function KineticChromeOrbitStage({ isHalo, parallax }) {
  return (
    <div
      aria-hidden="true"
      style={{
        perspective: "980px",
        animation: "chrome-float 4.2s ease-in-out infinite",
      }}
      className="relative flex h-full w-full items-center justify-center"
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${isHalo ? 6 : parallax.y * -10}deg) rotateY(${
            parallax.x * 12
          }deg)`,
        }}
        className="relative flex h-full w-full items-center justify-center transition-transform duration-300 ease-out"
      >
        {KINETIC_RINGS.map((ring) => {
          const isSilver = ring.variant === "silver";
          return (
            <React.Fragment key={ring.id}>
              {/* Polished Silver / Champagne Brushed Metallic Ring */}
              <div
                style={{
                  transformStyle: "preserve-3d",
                  animation: isHalo
                    ? `chrome-halo-spin ${ring.haloDuration} linear infinite`
                    : ring.gyroAnim,
                  background: isSilver
                    ? "conic-gradient(from 35deg, #F8FAFC 0deg, #94A3B8 68deg, #FFFFFF 142deg, #64748B 220deg, #E2E8F0 296deg, #F8FAFC 360deg)"
                    : "conic-gradient(from 35deg, #FFFDF8 0deg, #B89768 72deg, #F3E6D3 150deg, #7A5C35 225deg, #E6CFA8 302deg, #FFFDF8 360deg)",
                  WebkitMask:
                    "radial-gradient(farthest-side, transparent calc(100% - 7px), #000 calc(100% - 6px))",
                  mask: "radial-gradient(farthest-side, transparent calc(100% - 7px), #000 calc(100% - 6px))",
                  boxShadow: isSilver
                    ? "inset 0 1px 2px rgba(255,255,255,0.9), 0 8px 24px rgba(17,24,39,0.08)"
                    : "inset 0 1px 2px rgba(255,250,240,0.9), 0 8px 24px rgba(122,92,53,0.12)",
                }}
                className={`absolute rounded-full transition-all duration-700 will-change-transform ${ring.sizeClass}`}
              />

              {/* Delicate Metallic Orbit Track + Sphere */}
              <div
                style={{
                  transformStyle: "preserve-3d",
                  animation: isHalo
                    ? `chrome-halo-spin ${ring.haloDuration} linear infinite`
                    : ring.gyroAnim,
                }}
                className={`pointer-events-none absolute rounded-full border border-[#C4B293]/45 transition-all duration-700 will-change-transform ${ring.trackClass}`}
              >
                <span
                  style={{
                    background: `radial-gradient(circle at 32% 32%, #FFFFFF, ${ring.orbColor} 65%, #9A784A 100%)`,
                  }}
                  className="absolute top-1/2 -right-1.5 h-2.5 w-2.5 -translate-y-1/2 rounded-full shadow-[0_2px_8px_rgba(122,92,53,0.35)]"
                />
              </div>
            </React.Fragment>
          );
        })}

        {/* Luminous Metallic Core Sphere with Amber-Gold Warmth */}
        <div
          style={{
            background:
              "radial-gradient(circle at 32% 30%, #FFFDF8 0%, #F5E6CC 38%, #D49B42 78%, #7A5C35 100%)",
          }}
          className={`relative z-10 h-14 w-14 rounded-full shadow-[0_0_38px_rgba(212,168,98,0.52),inset_0_2px_6px_rgba(255,255,255,0.85)] transition-transform duration-500 sm:h-16 sm:w-16 ${
            isHalo ? "scale-110" : "scale-100"
          }`}
        />
      </div>
    </div>
  );
}

export default function ChromeOrbit() {
  const { mounted, isMobile, prefersReducedMotion, hasWebGL } =
    useDeviceCapabilities();
  const [containerRef, isVisible] = useNearViewport({
    rootMargin: "200px 0px",
    once: false,
  });
  const [isHalo, setIsHalo] = useState(false);
  const [enableWebGL, setEnableWebGL] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const containerElemRef = useRef(null);

  // Upgrade to Three.js WebGL cleanly only on explicit click/key or desktop pointer enter,
  // avoiding touchstart/wheel mid-scroll freezes on mobile devices.
  useEffect(() => {
    if (!mounted || !hasWebGL || prefersReducedMotion || enableWebGL) return;

    const triggerUpgrade = () => setEnableWebGL(true);
    const el = containerElemRef.current;
    if (el) {
      el.addEventListener("pointerdown", triggerUpgrade, { once: true, passive: true });
      if (!isMobile) {
        el.addEventListener("pointerenter", triggerUpgrade, { once: true, passive: true });
      }
    }
    window.addEventListener("keydown", triggerUpgrade, { once: true, passive: true });

    return () => {
      if (el) {
        el.removeEventListener("pointerdown", triggerUpgrade);
        el.removeEventListener("pointerenter", triggerUpgrade);
      }
      window.removeEventListener("keydown", triggerUpgrade);
    };
  }, [mounted, isMobile, hasWebGL, prefersReducedMotion, enableWebGL]);

  const toggleHalo = () => {
    setIsHalo((prev) => !prev);
  };

  const handlePointerMove = (e) => {
    if (!containerElemRef.current || e.pointerType === "touch" || webglReady) return;
    const rect = containerElemRef.current.getBoundingClientRect();
    setParallax({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: -((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  };

  const handlePointerLeave = () => {
    if (!webglReady) setParallax({ x: 0, y: 0 });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleHalo();
    }
  };

  return (
    <WebGLErrorBoundary
      fallback={<KineticChromeOrbitStage isHalo={isHalo} parallax={parallax} />}
    >
      <div
        ref={(el) => {
          containerRef.current = el;
          containerElemRef.current = el;
        }}
        role="button"
        tabIndex={0}
        aria-pressed={isHalo}
        aria-label="Interactive Chrome Orbit — click to swing into halo"
        onClick={toggleHalo}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
        className="relative h-full w-full cursor-pointer select-none focus:outline-none focus-visible:rounded-3xl focus-visible:ring-2 focus-visible:ring-[#B89768]/50"
      >
        {/* Warm Amber-Gold Ambient Studio Halo Behind Core (zero blur filter) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 left-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-700 min-[375px]:h-72 min-[375px]:w-72 sm:h-96 sm:w-96 ${
            isHalo
              ? "scale-110 bg-[radial-gradient(circle,rgba(218,175,104,0.34)_0%,rgba(229,224,213,0.16)_42%,transparent_72%)]"
              : "scale-100 bg-[radial-gradient(circle,rgba(212,168,98,0.22)_0%,rgba(226,232,240,0.18)_42%,transparent_72%)]"
          }`}
        />

        {/* Faint Contact Shadow / Warm Caustics Against Ivory Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 h-9 w-48 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(122,92,53,0.14)_0%,rgba(17,24,39,0.05)_48%,transparent_75%)] sm:bottom-4 sm:h-10 sm:w-72"
        />

        {/* Instant 60fps CSS 3D Chrome Orbit Stage (zero GPU context stall on boot) */}
        {!webglReady && (
          <KineticChromeOrbitStage isHalo={isHalo} parallax={parallax} />
        )}

        {/* Progressive Three.js WebGL Upgrade mounted after interaction */}
        {enableWebGL && hasWebGL && !prefersReducedMotion && (
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              webglReady ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <ChromeOrbitWebGL
              isHalo={isHalo}
              isMobile={isMobile}
              isVisible={isVisible}
              onReady={() => setWebglReady(true)}
            />
          </div>
        )}
      </div>
    </WebGLErrorBoundary>
  );
}
