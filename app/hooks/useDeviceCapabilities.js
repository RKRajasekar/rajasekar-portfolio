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
    const checkWebGL = () => {
      try {
        const canvas = document.createElement("canvas");
        return !!(
          window.WebGLRenderingContext &&
          (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
        );
      } catch {
        return false;
      }
    };

    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const touchQuery = window.matchMedia("(pointer: coarse)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setCapabilities({
        mounted: true,
        isMobile: mobileQuery.matches,
        isTouch: touchQuery.matches,
        prefersReducedMotion: motionQuery.matches,
        hasWebGL: checkWebGL(),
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
