"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useDeviceCapabilities } from "@/app/hooks/useDeviceCapabilities";

export default function CursorGlow() {
  const { mounted, isTouch, prefersReducedMotion } = useDeviceCapabilities();
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const springX = useSpring(mouseX, { stiffness: 180, damping: 28, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 180, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (!mounted || isTouch || prefersReducedMotion) return;

    const handleMove = (e) => {
      if (!visible) setVisible(true);
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [mounted, isTouch, prefersReducedMotion, mouseX, mouseY, visible]);

  if (!mounted || isTouch || prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          background:
            "radial-gradient(circle, rgba(184,151,104,0.14) 0%, rgba(214,209,198,0.08) 42%, rgba(250,249,246,0) 70%)",
        }}
        className="h-[420px] w-[420px] rounded-full blur-xl will-change-transform"
      />
    </motion.div>
  );
}
