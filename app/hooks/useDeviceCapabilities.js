"use client";

import { useState, useEffect } from "react";

export function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState({
    mounted: false,
    isMobile: false,
    isTouch: false,
    prefersReducedMotion: false,
    hasWebGL: true,
  });

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const touchQuery = window.matchMedia("(pointer: coarse)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Lightweight check without spawning a throwaway WebGL context on the main thread;
    // WebGLErrorBoundary handles context-creation failures gracefully if GPU is unavailable.
    const hasWebGL = typeof window.WebGLRenderingContext !== "undefined";

    const update = () => {
      setCapabilities({
        mounted: true,
        isMobile: mobileQuery.matches,
        isTouch: touchQuery.matches,
        prefersReducedMotion: motionQuery.matches,
        hasWebGL,
      });
    };

    update();

    mobileQuery.addEventListener("change", update);
    touchQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);

    return () => {
      mobileQuery.removeEventListener("change", update);
      touchQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  return capabilities;
}
