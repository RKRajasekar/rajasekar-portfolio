"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useSyncExternalStore,
} from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useAnimationFrame,
  useInView,
  animate,
} from "framer-motion";
import {
  Briefcase,
  GraduationCap,
  MapPin,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Orbit,
} from "lucide-react";

const AUTO_ROTATE_DEG_PER_SEC = 18;
const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function getShortestRingTarget(currentAngleDeg, targetCardIndex, total) {
  const stepDeg = 360 / total;
  const desiredBase = -targetCardIndex * stepDeg;
  const k = Math.round((currentAngleDeg - desiredBase) / 360);
  return desiredBase + k * 360;
}

function RingMilestoneCard({
  item,
  index,
  total,
  ringAngleMV,
  radiusX,
  radiusZ,
  isFront,
  isHovered,
  onHoverChange,
  onSelect,
}) {
  const baseAngleDeg = (360 / total) * index;
  const isExperience = item.type === "experience";
  const Icon = isExperience ? Briefcase : GraduationCap;

  const x = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    return Math.sin(rad) * radiusX;
  });

  const y = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    return -Math.cos(rad) * 14;
  });

  const z = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    return Math.cos(rad) * radiusZ;
  });

  const rotateY = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    return Math.sin(rad) * 26;
  });

  const scale = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    const depthNorm = (Math.cos(rad) + 1) / 2;
    return 0.78 + depthNorm * 0.24;
  });

  const opacity = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    const depthNorm = (Math.cos(rad) + 1) / 2;
    return 0.58 + depthNorm * 0.42;
  });

  const filter = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    const depthNorm = (Math.cos(rad) + 1) / 2;
    const blur = Math.max(0, (1 - depthNorm) * 1.9);
    return `blur(${blur.toFixed(2)}px)`;
  });

  const zIndex = useTransform(ringAngleMV, (angleDeg) => {
    const rad = ((baseAngleDeg + angleDeg) * Math.PI) / 180;
    const depthNorm = (Math.cos(rad) + 1) / 2;
    return Math.round(10 + depthNorm * 30);
  });

  return (
    <motion.div
      style={{
        x,
        y,
        z,
        rotateY,
        scale,
        opacity,
        filter: isHovered || isFront ? "blur(0px)" : filter,
        zIndex: isHovered ? 50 : zIndex,
        transformStyle: "preserve-3d",
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onHoverChange(index);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") onHoverChange(null);
      }}
      onClick={() => onSelect(index)}
      className="absolute top-1/2 left-1/2 w-[275px] -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none will-change-transform sm:w-[340px] md:w-[380px]"
    >
      <div
        className={`glass-card relative overflow-hidden rounded-3xl border p-5 transition-all duration-300 sm:p-6 ${
          isFront || isHovered
            ? isExperience
              ? "border-[#B89768] shadow-[0_20px_50px_rgba(122,92,53,0.14)]"
              : "border-[#3B483B]/70 shadow-[0_20px_50px_rgba(59,72,59,0.14)]"
            : "border-[#111827]/10 shadow-[0_14px_36px_rgba(17,24,39,0.06)] hover:border-[#B89768]/60"
        }`}
      >
        {/* Top Glowing Accent Strip */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-[2px] ${
            isExperience
              ? "bg-gradient-to-r from-transparent via-[#B89768] to-transparent"
              : "bg-gradient-to-r from-transparent via-[#3B483B] to-transparent"
          } ${isFront || isHovered ? "opacity-100" : "opacity-35"}`}
        />

        {/* Header Row: Emblem + Badge + Period */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                isExperience
                  ? "border-[#D8C7AE] bg-[#F5EFE3] text-[#7A5C35]"
                  : "border-[#D4D8CE] bg-[#E6E8E2] text-[#3B483B]"
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${
                isExperience
                  ? "border-[#D8C7AE] bg-[#F5EFE3] text-[#7A5C35]"
                  : "border-[#D4D8CE] bg-[#E6E8E2] text-[#3B483B]"
              }`}
            >
              {isExperience ? "Work Experience" : "Education"}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563]">
            <Calendar className="h-3.5 w-3.5 text-[#7A5C35]" />
            {item.period}
          </span>
        </div>

        {/* Title, Organization & Location */}
        <h3 className="text-base font-bold text-[#111827] sm:text-xl">
          {item.title}
        </h3>
        <p className="mt-1 text-xs font-semibold text-[#7A5C35] sm:text-sm">
          {item.organization}
        </p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#6B7280]">
          <MapPin className="h-3.5 w-3.5" />
          {item.location}
        </p>

        {/* Description */}
        <p className="mt-3 text-xs leading-relaxed text-[#374151] sm:text-sm">
          {item.description}
        </p>

        {/* Tech Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-[#E5E7EB] bg-white/90 px-2.5 py-1 text-[10px] font-medium text-[#374151] sm:text-[11px]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Timeline3DRing({ items = [] }) {
  const total = items.length;
  const stageRef = useRef(null);
  const ringAngleMV = useMotionValue(0);
  const activeAnimRef = useRef(null);
  const isStageInView = useInView(stageRef, { amount: 0.05 });

  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const [radii, setRadii] = useState({ rx: 320, rz: 190 });
  const [frontIndex, setFrontIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const dragRef = useRef({ active: false, lastX: 0, startX: 0, moved: false });

  // Responsive 3D ring radii
  useEffect(() => {
    const updateRadii = () => {
      if (!stageRef.current) return;
      const w = stageRef.current.clientWidth;
      if (w < 640) {
        setRadii({ rx: Math.max(125, w * 0.34), rz: 115 });
      } else if (w < 1024) {
        setRadii({ rx: Math.min(285, w * 0.32), rz: 170 });
      } else {
        setRadii({ rx: Math.min(345, w * 0.31), rz: 205 });
      }
    };

    updateRadii();
    window.addEventListener("resize", updateRadii);
    return () => window.removeEventListener("resize", updateRadii);
  }, []);

  // Track which card is currently closest to front center (0 deg)
  useEffect(() => {
    if (total === 0) return;

    const updateFront = (angleDeg) => {
      let bestIdx = 0;
      let bestCos = -Infinity;
      for (let i = 0; i < total; i++) {
        const rad = (((360 / total) * i + angleDeg) * Math.PI) / 180;
        const c = Math.cos(rad);
        if (c > bestCos) {
          bestCos = c;
          bestIdx = i;
        }
      }
      setFrontIndex((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    updateFront(ringAngleMV.get());
    const unsub = ringAngleMV.on("change", updateFront);
    return () => unsub();
  }, [total, ringAngleMV]);

  useEffect(() => {
    return () => {
      if (activeAnimRef.current) activeAnimRef.current.stop();
    };
  }, []);

  const isPaused =
    !isStageInView ||
    total <= 1 ||
    !autoRotate ||
    hoveredIndex !== null ||
    isDragging ||
    isTransitioning;

  // 60fps smooth continuous 3D auto-rotation
  useAnimationFrame((_, delta) => {
    if (isPaused) return;
    const dt = Math.min(delta, 50) / 1000;
    ringAngleMV.set(ringAngleMV.get() - AUTO_ROTATE_DEG_PER_SEC * dt);
  });

  const rotateToIndex = useCallback(
    (targetIndex) => {
      if (total <= 1) return;
      if (activeAnimRef.current) activeAnimRef.current.stop();

      const normalized = ((targetIndex % total) + total) % total;
      const targetAngle = getShortestRingTarget(
        ringAngleMV.get(),
        normalized,
        total
      );

      setIsTransitioning(true);
      activeAnimRef.current = animate(ringAngleMV, targetAngle, {
        type: "spring",
        stiffness: 135,
        damping: 22,
        mass: 0.9,
        onComplete: () => setIsTransitioning(false),
      });
    },
    [total, ringAngleMV]
  );

  const handlePrev = () => rotateToIndex(frontIndex - 1);
  const handleNext = () => rotateToIndex(frontIndex + 1);

  const handleCardSelect = (idx) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    rotateToIndex(idx);
  };

  // Horizontal drag / touch-swipe to spin the 3D ring manually
  const handlePointerDown = (e) => {
    if (activeAnimRef.current) {
      activeAnimRef.current.stop();
      setIsTransitioning(false);
    }
    setIsDragging(true);
    dragRef.current = {
      active: true,
      lastX: e.clientX,
      startX: e.clientX,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    if (Math.abs(e.clientX - dragRef.current.startX) > 6) {
      dragRef.current.moved = true;
    }
    ringAngleMV.set(ringAngleMV.get() + dx * 0.42);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
  };

  if (total === 0) return null;

  return (
    <div className="mx-auto max-w-6xl">
      {/* Top 3D Ring Controls & Status Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#4B5563]">
          <Orbit
            className={`h-4 w-4 text-[#7A5C35] ${
              isPaused ? "" : "animate-spin"
            }`}
            style={{ animationDuration: "8s" }}
          />
          <span>
            Milestone {String(frontIndex + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] tracking-wider transition ${
              isPaused
                ? "border-[#D4D8CE] bg-[#E6E8E2] text-[#3B483B] hover:border-[#B89768]"
                : "border-[#D8C7AE] bg-[#F5EFE3] text-[#7A5C35] hover:border-[#7A5C35]"
            }`}
          >
            {isPaused ? (
              <>
                <Pause className="h-2.5 w-2.5" />
                {autoRotate ? "Reading" : "Paused"}
              </>
            ) : (
              <>
                <Play className="h-2.5 w-2.5" />
                3D Orbit
              </>
            )}
          </button>
        </div>

        <p className="hidden text-xs text-[#6B7280] md:block">
          Hover a card to pause &bull; Drag or click any card to rotate front
        </p>
      </div>

      {/* 3D Circular Ring Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{ perspective: "1400px" }}
        className="relative mx-auto flex min-h-[450px] w-full touch-pan-y items-center justify-center overflow-x-clip py-6 cursor-grab active:cursor-grabbing sm:min-h-[470px]"
      >
        {/* Glowing Champagne Circular Base Ring / Halo */}
        <div
          aria-hidden="true"
          style={{
            perspective: "1200px",
            transformStyle: "preserve-3d",
          }}
          className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center sm:bottom-6"
        >
          <div
            style={{
              width: radii.rx * 2.15,
              height: radii.rx * 2.15,
              transform: "rotateX(77deg)",
            }}
            className="rounded-full border border-[#B89768]/45 bg-gradient-to-tr from-[#E8DEC8]/25 via-transparent to-[#E6E8E2]/30 shadow-[0_0_50px_rgba(184,151,104,0.18)]"
          />
          <div
            style={{
              width: radii.rx * 1.65,
              height: radii.rx * 1.65,
              transform: "rotateX(77deg)",
            }}
            className="absolute rounded-full border border-dashed border-[#7A5C35]/25"
          />
        </div>

        {/* Rotating 3D Cards Stage */}
        <div
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-[390px] w-full sm:h-[400px]"
        >
          {mounted &&
            items.map((item, idx) => (
              <RingMilestoneCard
                key={`${item.title}-${idx}`}
                item={item}
                index={idx}
                total={total}
                ringAngleMV={ringAngleMV}
                radiusX={radii.rx}
                radiusZ={radii.rz}
                isFront={frontIndex === idx}
                isHovered={hoveredIndex === idx}
                onHoverChange={setHoveredIndex}
                onSelect={handleCardSelect}
              />
            ))}
        </div>
      </div>

      {/* Bottom Arrow Controls & Dot Indicators */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Rotate ring to previous milestone"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white/85 text-[#374151] backdrop-blur-md transition hover:-translate-x-0.5 hover:border-[#B89768] hover:text-[#111827]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-0.5">
          {items.map((item, idx) => {
            const active = frontIndex === idx;
            return (
              <button
                key={`${item.title}-dot`}
                type="button"
                onClick={() => rotateToIndex(idx)}
                aria-label={`Rotate to ${item.title}`}
                className="flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-full px-1"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all duration-300 ${
                    active
                      ? "w-8 bg-gradient-to-r from-[#B89768] to-[#7A5C35]"
                      : "w-2.5 bg-[#D1D5DB] hover:bg-[#9CA3AF]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Rotate ring to next milestone"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white/85 text-[#374151] backdrop-blur-md transition hover:translate-x-0.5 hover:border-[#B89768] hover:text-[#111827]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
