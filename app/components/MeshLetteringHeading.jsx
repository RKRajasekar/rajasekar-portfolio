"use client";

import React, { useEffect, useRef, useState } from "react";
import { Award } from "lucide-react";

/**
 * Mesh Lettering ("Cut from silk that ripples in a slow breeze and billows at your touch").
 * High-DPI 60fps Canvas silk-ribbon mesh deformation with tangent skewing,
 * travelling breeze folds, metallic champagne crest sheen, and touch/cursor billow physics.
 */
export default function MeshLetteringHeading({
  title = "Certifications & Credentials",
  showIcon = true,
}) {
  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  const isVisibleRef = useRef(false);
  const pointerRef = useRef({
    active: false,
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    strength: 0,
    targetStrength: 0,
  });
  const ripplesRef = useRef([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let hasBuilt = false;

    // Offscreen crisp rasterized headline source + subtle silk weave sheen
    const sourceCanvas = document.createElement("canvas");
    const sourceCtx = sourceCanvas.getContext("2d");

    const buildTextSource = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(64, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Extra vertical bleed padding inside offscreen canvas so silk ripples never clip
      sourceCanvas.width = Math.floor(width * dpr);
      sourceCanvas.height = Math.floor(height * dpr);
      if (!sourceCtx) return;

      sourceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sourceCtx.clearRect(0, 0, width, height);

      const fontSize =
        width < 360
          ? 24
          : width < 480
          ? 30
          : width < 768
          ? 46
          : width < 1024
          ? 58
          : 66;
      const lineHeight = Math.round(fontSize * 1.18);
      const computedFont = getComputedStyle(stage).fontFamily || "sans-serif";

      sourceCtx.font = `800 ${fontSize}px ${computedFont}`;
      sourceCtx.textAlign = "center";
      sourceCtx.textBaseline = "middle";

      // Word wrap cleanly within horizontal margin
      const words = title.split(" ");
      const lines = [];
      let currentLine = "";
      const maxTextWidth = width - 24;

      for (const word of words) {
        const candidate = currentLine ? `${currentLine} ${word}` : word;
        if (sourceCtx.measureText(candidate).width > maxTextWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = candidate;
        }
      }
      if (currentLine) lines.push(currentLine);

      // Subtle silk charcoal-to-bronze metallic ink gradient
      const textGrad = sourceCtx.createLinearGradient(0, 0, width, height);
      textGrad.addColorStop(0, "#111827");
      textGrad.addColorStop(0.55, "#1F2937");
      textGrad.addColorStop(1, "#7A5C35");
      sourceCtx.fillStyle = textGrad;

      const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        sourceCtx.fillText(line, width / 2, startY + idx * lineHeight);
      });

      hasBuilt = true;
    };

    const resizeObserver = new ResizeObserver(() => {
      if (hasBuilt) buildTextSource();
    });
    resizeObserver.observe(stage);

    const startTime = performance.now();
    let lastTime = startTime;

    const stopLoop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const renderSilkFrame = (now) => {
      if (!isVisibleRef.current || !hasBuilt) {
        animId = 0;
        return;
      }
      animId = requestAnimationFrame(renderSilkFrame);

      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const t = (now - startTime) * 0.001;

      ctx.clearRect(0, 0, width, height);

      if (reducedMotion) {
        ctx.drawImage(
          sourceCanvas,
          0,
          0,
          sourceCanvas.width,
          sourceCanvas.height,
          0,
          0,
          width,
          height
        );
        return;
      }

      // Smooth pointer billow state
      const ptr = pointerRef.current;
      const ease = 1 - Math.exp(-8 * dt);
      ptr.x += (ptr.targetX - ptr.x) * ease;
      ptr.y += (ptr.targetY - ptr.y) * ease;
      ptr.strength += (ptr.targetStrength - ptr.strength) * ease;

      // Update active tap/click billows
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += dt;
        if (ripples[i].age > 1.8) {
          ripples.splice(i, 1);
        }
      }

      // Subdivide headline into fluid vertical silk strips deformed smoothly along X & Y
      const cols = width < 480 ? 38 : 64;
      const stripW = width / cols;
      const srcStripW = sourceCanvas.width / cols;

      const breezeAmp = width < 480 ? 3.2 : 4.8;
      const centerX = ptr.x * width;

      for (let i = 0; i < cols; i++) {
        const u = (i + 0.5) / cols;
        const x = i * stripW;

        // 1. Slow silk breeze (two layered traveling cloth waves)
        const breezeWave =
          Math.sin(u * 7.2 - t * 1.45) * breezeAmp +
          Math.cos(u * 13.5 - t * 0.85) * (breezeAmp * 0.38);

        // Derivative for authentic silk tangent shear/tilt
        const slopeBreeze =
          (Math.cos(u * 7.2 - t * 1.45) * 7.2 * breezeAmp -
            Math.sin(u * 13.5 - t * 0.85) * 13.5 * breezeAmp * 0.38) /
          width;

        // 2. Touch/hover radial billow lift & outward fabric spread
        let billowLift = 0;
        let billowSpreadX = 0;
        let billowScale = 1;
        let foldSheen = Math.sin(u * 7.2 - t * 1.45) * 0.5 + 0.5;

        if (ptr.strength > 0.01) {
          const distPx = x + stripW * 0.5 - centerX;
          const sigma = width < 480 ? 75 : 125;
          const gauss = Math.exp(-(distPx * distPx) / (2 * sigma * sigma));
          const waveFactor = 0.75 + 0.25 * Math.sin(t * 5.5 - Math.abs(distPx) * 0.03);
          const puff = ptr.strength * gauss * waveFactor;

          billowLift -= puff * (width < 480 ? 8.5 : 13.0);
          billowSpreadX += (distPx / sigma) * puff * 4.2;
          billowScale += puff * 0.085;
          foldSheen = Math.min(1, foldSheen + puff * 0.55);
        }

        // 3. Expanding silk billow rings from tap/click
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const distPx = x + stripW * 0.5 - rp.x * width;
          const waveFront = rp.age * (width < 480 ? 220 : 340);
          const band = Math.exp(-Math.pow((Math.abs(distPx) - waveFront) / 52, 2));
          const decay = Math.exp(-rp.age * 1.8);
          const lift = band * decay * Math.sin(rp.age * 9.0) * 11.5;
          billowLift -= lift;
          billowScale += Math.max(0, band * decay * 0.06);
          foldSheen = Math.min(1, foldSheen + band * decay * 0.45);
        }

        const totalY = breezeWave + billowLift;
        const skewY = Math.max(-0.22, Math.min(0.22, slopeBreeze * 1.25));

        ctx.save();
        // Transform around vertical centerline of each strip so cloth scales/billows cleanly
        ctx.translate(x + stripW * 0.5 + billowSpreadX, height * 0.5 + totalY);
        ctx.transform(1, skewY, 0, billowScale, 0, 0);
        ctx.translate(-(x + stripW * 0.5), -(height * 0.5));

        // Slight overlap (1.15px) prevents subpixel seams between adjacent strips
        ctx.drawImage(
          sourceCanvas,
          i * srcStripW,
          0,
          srcStripW,
          sourceCanvas.height,
          x - 0.5,
          0,
          stripW + 1.15,
          height
        );

        // Subtle silk light-play glint across raised folds
        if (foldSheen > 0.62) {
          ctx.globalCompositeOperation = "source-atop";
          const glintAlpha = (foldSheen - 0.62) * 0.34;
          ctx.fillStyle = `rgba(255, 250, 240, ${glintAlpha.toFixed(3)})`;
          ctx.fillRect(x - 0.5, 0, stripW + 1.15, height);
        }

        ctx.restore();
      }
    };

    const startLoop = () => {
      if (!animId && isVisibleRef.current) {
        lastTime = performance.now();
        animId = requestAnimationFrame(renderSilkFrame);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!hasBuilt) buildTextSource();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "250px 0px", threshold: 0.01 }
    );
    observer.observe(wrapper);

    return () => {
      observer.disconnect();
      stopLoop();
      resizeObserver.disconnect();
    };
  }, [title, reducedMotion]);

  const updatePointer = (e) => {
    if (!stageRef.current || e.pointerType === "touch") return;
    const rect = stageRef.current.getBoundingClientRect();
    pointerRef.current.targetX = Math.min(
      Math.max((e.clientX - rect.left) / rect.width, 0),
      1
    );
    pointerRef.current.targetY = Math.min(
      Math.max((e.clientY - rect.top) / rect.height, 0),
      1
    );
    pointerRef.current.targetStrength = 1;
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.targetStrength = 0;
    pointerRef.current.active = false;
  };

  const handleTouchOrClick = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    pointerRef.current.targetX = nx;
    pointerRef.current.targetY = ny;
    pointerRef.current.targetStrength = 0.9;
    ripplesRef.current.push({ x: nx, y: ny, age: 0 });
    if (e.pointerType === "touch" || !pointerRef.current.active) {
      setTimeout(() => {
        if (!pointerRef.current.active) {
          pointerRef.current.targetStrength = 0;
        }
      }, 450);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="mx-auto mb-10 flex max-w-5xl flex-col items-center text-center"
    >
      <div className="inline-flex max-w-full items-center justify-center gap-2.5 px-3 sm:gap-4">
        {showIcon && (
          <Award
            aria-hidden="true"
            className="hidden h-8 w-8 shrink-0 text-[#7A5C35] sm:block sm:h-10 sm:w-10"
          />
        )}

        <div
          ref={stageRef}
          onPointerEnter={updatePointer}
          onPointerMove={updatePointer}
          onPointerLeave={handlePointerLeave}
          onClick={handleTouchOrClick}
          role="img"
          aria-label={title}
          className="relative min-w-0 max-w-full touch-pan-y cursor-pointer select-none px-2 py-4 sm:py-5"
        >
          {/* Hidden sizing block ensures exact height with zero CLS and generous wave padding */}
          <h3
            aria-hidden="true"
            className="invisible max-w-full text-2xl leading-[1.18] font-extrabold tracking-tight min-[375px]:text-3xl sm:text-5xl md:text-6xl lg:text-[4.15rem]"
          >
            {title}
          </h3>
          <span className="sr-only">{title}</span>

          {/* Animated Silk Mesh Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        </div>
      </div>

      <p className="mt-1 text-[11px] font-medium tracking-wider text-[#6B7280]">
        Move or tap silk headline to billow
      </p>

      <div className="mx-auto mt-3.5 h-1 w-16 rounded-full bg-gradient-to-r from-[#B89768] to-[#7A5C35]" />
    </div>
  );
}
