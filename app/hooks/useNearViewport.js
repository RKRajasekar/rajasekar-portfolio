"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tracks whether an element is near or inside the viewport so heavy canvases,
 * WebGL scenes, and offscreen physics loops wait until scrolled close and
 * pause automatically when offscreen.
 */
export function useNearViewport({
  rootMargin = "350px 0px",
  threshold = 0.01,
  once = false,
} = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold, once]);

  return [ref, inView];
}
