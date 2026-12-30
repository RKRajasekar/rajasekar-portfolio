"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useAnimationFrame,
  useInView,
  animate,
} from "framer-motion";
import {
  Aperture,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  FolderGit2,
  Pause,
  Play,
  X,
  Maximize2,
} from "lucide-react";
import { GitHubIcon } from "./ui/BrandIcons";

const IDLE_ORBIT_SPEED = 0.26; // radians per second

function ShutterOrbitCard({
  project,
  index,
  total,
  orbitAngleMV,
  openProgressMV,
  rx,
  ry,
  focusedIndex,
  hoveredIndex,
  pointerTilt,
  onHoverChange,
  onSelect,
}) {
  const baseAngle = (Math.PI * 2 * index) / total;
  const isCyan = project.accent !== "purple";
  const activeFocusIndex = hoveredIndex !== null ? hoveredIndex : focusedIndex;
  const hasFocus = activeFocusIndex !== null;
  const isFocused = activeFocusIndex === index;
  const isDimmed = hasFocus && !isFocused;

  // Orbital X position from center
  const x = useTransform([orbitAngleMV, openProgressMV], ([angle, open]) => {
    const theta = baseAngle + angle;
    return Math.cos(theta) * rx * open;
  });

  // Orbital Y position from center
  const y = useTransform([orbitAngleMV, openProgressMV], ([angle, open]) => {
    const theta = baseAngle + angle;
    return Math.sin(theta) * ry * open;
  });

  // Depth-based orbital scale (front = larger, back = smaller)
  const orbitScale = useTransform(
    [orbitAngleMV, openProgressMV],
    ([angle, open]) => {
      if (open < 0.05) return 0.62;
      const theta = baseAngle + angle;
      const depthNorm = (Math.sin(theta) + 1) / 2; // 0 (back) -> 1 (front)
      const naturalScale = 0.78 + depthNorm * 0.24;
      return 0.62 + (naturalScale - 0.62) * open;
    }
  );

  // Spin-open shutter blade rotation twist that unwinds to 0 on open
  const shutterRotate = useTransform(openProgressMV, (open) => {
    return (1 - open) * ((index - (total - 1) / 2) * 22);
  });

  // Drive zIndex natively with MotionValue so orbiting triggers zero React re-renders
  const depthZIndex = useTransform(orbitAngleMV, (angle) => {
    const theta = baseAngle + angle;
    const depthNorm = (Math.sin(theta) + 1) / 2;
    return Math.round(10 + depthNorm * 25);
  });

  const cardZIndex = isFocused ? 60 : isDimmed ? 10 : depthZIndex;

  const tiltX = isFocused ? pointerTilt.y * -9 : 0;
  const tiltY = isFocused ? pointerTilt.x * 11 : 0;

  return (
    <motion.div
      style={{
        x,
        y,
        rotate: shutterRotate,
        scale: orbitScale,
        zIndex: cardZIndex,
        transformPerspective: 1100,
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onHoverChange(index);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") onHoverChange(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project, index);
      }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer will-change-transform"
    >
      <motion.div
        animate={{
          scale: isFocused ? 1.13 : isDimmed ? 0.87 : 1,
          opacity: isDimmed ? 0.48 : 1,
          rotateX: tiltX,
          rotateY: tiltY,
          filter: isDimmed ? "blur(2.5px)" : "blur(0px)",
        }}
        transition={{
          type: "spring",
          stiffness: 240,
          damping: 24,
          mass: 0.8,
        }}
        style={{ transformStyle: "preserve-3d" }}
        className={`group relative w-[240px] overflow-hidden rounded-2xl border bg-[#FAF9F6]/92 backdrop-blur-xl transition-shadow duration-300 sm:w-[275px] lg:w-[300px] ${
          isFocused
            ? isCyan
              ? "border-[#B89768] shadow-[0_24px_60px_rgba(122,92,53,0.22)]"
              : "border-[#3B483B] shadow-[0_24px_60px_rgba(59,72,59,0.22)]"
            : "border-[#111827]/12 shadow-[0_18px_45px_rgba(17,24,39,0.08)] hover:border-[#B89768]/60"
        }`}
      >
        {/* Preview Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#111827]/10 bg-[#F3F1EB]">
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 1024px) 275px, 300px"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/45 via-transparent to-transparent" />

          {/* Top Pills */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                isCyan
                  ? "border-[#D8C7AE] bg-[#FAF9F6] text-[#7A5C35]"
                  : "border-[#D4D8CE] bg-[#E6E8E2] text-[#3B483B]"
              }`}
            >
              <FolderGit2 className="h-2.5 w-2.5" />
              {project.category}
            </span>
            <span className="rounded-full border border-[#111827]/10 bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#1F2937] backdrop-blur-md">
              {project.date}
            </span>
          </div>

          {/* Focus Action Cue */}
          <div
            className={`absolute right-2.5 bottom-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/40 bg-[#111827]/85 text-[#FAF9F6] backdrop-blur-md transition-opacity duration-200 ${
              isFocused ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Card Content */}
        <div className="p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#7A5C35]">
            {project.role}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-extrabold leading-snug text-[#111827] sm:text-base">
            {project.title}
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[#E5E7EB] bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#374151]"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="rounded-md border border-[#E5E7EB] bg-white/80 px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">
                +{project.tags.length - 3}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SpinShutter({ projects = [] }) {
  const total = projects.length;
  const stageRef = useRef(null);
  const mobileDeckRef = useRef(null);
  const isInView = useInView(stageRef, { once: true, amount: 0.25 });
  const isStageVisible = useInView(stageRef, { amount: 0.05 });
  const isMobileVisible = useInView(mobileDeckRef, { amount: 0.05 });

  const orbitAngleMV = useMotionValue(0);
  const openProgressMV = useMotionValue(0);

  const [radii, setRadii] = useState({ rx: 320, ry: 155 });
  const [focusedIndex, setFocusedIndex] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [pointerTilt, setPointerTilt] = useState({ x: 0, y: 0 });
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [mobileIndex, setMobileIndex] = useState(0);

  // Measure container width for responsive elliptical orbit radii
  useEffect(() => {
    const updateSize = () => {
      if (!stageRef.current) return;
      const width = stageRef.current.clientWidth;
      const rx = Math.min(Math.max(width * 0.31, 180), 400);
      const ry = Math.min(Math.max(width * 0.14, 110), 185);
      setRadii({ rx, ry });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Spin-Open Entrance when section scrolls into view
  useEffect(() => {
    if (!isInView) return;

    const openAnim = animate(openProgressMV, 1, {
      duration: 1.15,
      ease: [0.16, 1, 0.3, 1],
    });
    const spinAnim = animate(orbitAngleMV, Math.PI * 0.5, {
      duration: 1.25,
      ease: [0.16, 1, 0.3, 1],
    });

    return () => {
      openAnim.stop();
      spinAnim.stop();
    };
  }, [isInView, openProgressMV, orbitAngleMV]);

  const isOrbitPaused =
    !isInView ||
    !isStageVisible ||
    !autoOrbit ||
    focusedIndex !== null ||
    hoveredIndex !== null ||
    selectedProject !== null;

  // 60fps smooth idle orbit via Framer Motion's animation frame loop
  useAnimationFrame((_, delta) => {
    if (isOrbitPaused || total <= 1) return;
    if (openProgressMV.get() < 0.98) return;
    const dt = Math.min(delta, 50) / 1000;
    orbitAngleMV.set(orbitAngleMV.get() + IDLE_ORBIT_SPEED * dt);
  });

  // Pointer-driven focus pull across the elliptical orbit
  const handleStagePointerMove = useCallback(
    (e) => {
      if (e.pointerType === "touch" || !stageRef.current || total === 0) return;
      if (openProgressMV.get() < 0.7) return;

      const rect = stageRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      setPointerTilt({
        x: Math.max(-1, Math.min(1, dx / (rect.width * 0.5))),
        y: Math.max(-1, Math.min(1, dy / (rect.height * 0.5))),
      });

      // Only activate directional pull once cursor moves beyond inner aperture ring
      const dist = Math.hypot(dx, dy);
      if (dist < 42) {
        if (hoveredIndex === null) setFocusedIndex(null);
        return;
      }

      const currentOrbit = orbitAngleMV.get();
      let closestIdx = 0;
      let closestDist = Infinity;

      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + currentOrbit;
        const cardX = Math.cos(theta) * radii.rx;
        const cardY = Math.sin(theta) * radii.ry;
        const d = Math.hypot(dx - cardX, dy - cardY);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }

      setFocusedIndex(closestIdx);
    },
    [total, radii.rx, radii.ry, orbitAngleMV, openProgressMV, hoveredIndex]
  );

  const handleStagePointerLeave = useCallback(() => {
    setFocusedIndex(null);
    setHoveredIndex(null);
    setPointerTilt({ x: 0, y: 0 });
  }, []);

  // Close modal with Escape key
  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  // Mobile touch-friendly auto-advance when idle and visible
  useEffect(() => {
    if (!autoOrbit || !isMobileVisible || selectedProject !== null || total <= 1) return;
    const timer = setInterval(() => {
      setMobileIndex((prev) => (prev + 1) % total);
    }, 3600);
    return () => clearInterval(timer);
  }, [autoOrbit, isMobileVisible, selectedProject, total]);

  const handleSelectProject = useCallback((project) => {
    setSelectedProject(project);
  }, []);

  const stepSelected = (dir) => {
    if (!selectedProject || total === 0) return;
    const currentIdx = projects.findIndex((p) => p.id === selectedProject.id);
    const nextIdx = (currentIdx + dir + total) % total;
    setSelectedProject(projects[nextIdx]);
  };

  if (total === 0) return null;

  const activeMobileProject = projects[mobileIndex];

  return (
    <div className="w-full">
      {/* Top Status & Controls Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#4B5563]">
          <Aperture
            className={`h-4 w-4 text-[#7A5C35] ${
              isOrbitPaused ? "" : "animate-spin"
            }`}
            style={{ animationDuration: "8s" }}
          />
          <span>Spin Shutter Orbit</span>
          <button
            type="button"
            onClick={() => setAutoOrbit((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] tracking-wider transition ${
              isOrbitPaused
                ? "border-[#D4D8CE] bg-[#E6E8E2] text-[#3B483B] hover:border-[#B89768]"
                : "border-[#B89768]/45 bg-[#F5EFE3] text-[#7A5C35] hover:border-[#7A5C35]"
            }`}
          >
            {isOrbitPaused ? (
              <>
                <Pause className="h-2.5 w-2.5" />
                {autoOrbit ? "Focus Locked" : "Orbit Off"}
              </>
            ) : (
              <>
                <Play className="h-2.5 w-2.5" />
                Orbiting
              </>
            )}
          </button>
        </div>

        <p className="hidden text-xs text-[#6B7280] md:block">
          Point at any direction to pull focus &bull; Click a card to inspect
        </p>
      </div>

      {/* Desktop / Tablet: 3D Elliptical Spin Shutter Orbit */}
      <div
        ref={stageRef}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        className="relative hidden min-h-[600px] w-full items-center justify-center overflow-hidden rounded-3xl border border-[#111827]/10 bg-white/50 shadow-[inset_0_0_50px_rgba(184,151,104,0.06)] backdrop-blur-sm md:flex lg:min-h-[650px]"
      >
        {/* Optical Aperture Backdrop Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div
            style={{
              width: radii.rx * 2.05,
              height: radii.ry * 2.05,
            }}
            className="rounded-full border border-dashed border-[#B89768]/35"
          />
          <div
            style={{
              width: radii.rx * 1.45,
              height: radii.ry * 1.45,
            }}
            className="absolute rounded-full border border-[#111827]/10"
          />
          {/* Center Lens Core */}
          <div className="absolute flex h-24 w-24 items-center justify-center rounded-full border border-[#B89768]/35 bg-[#FAF9F6]/90 shadow-[0_12px_36px_rgba(184,151,104,0.16)]">
            <Aperture className="h-9 w-9 text-[#7A5C35]/75" />
          </div>
        </div>

        {/* Orbiting Project Shutter Cards */}
        {projects.map((project, idx) => (
          <ShutterOrbitCard
            key={project.id}
            project={project}
            index={idx}
            total={total}
            orbitAngleMV={orbitAngleMV}
            openProgressMV={openProgressMV}
            rx={radii.rx}
            ry={radii.ry}
            focusedIndex={focusedIndex}
            hoveredIndex={hoveredIndex}
            pointerTilt={pointerTilt}
            onHoverChange={setHoveredIndex}
            onSelect={handleSelectProject}
          />
        ))}
      </div>

      {/* Mobile: Touch-Friendly Spin Shutter Deck */}
      <div ref={mobileDeckRef} className="md:hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card overflow-hidden rounded-3xl p-4"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMobileProject.id}
              initial={{ opacity: 0, x: 28, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -28, scale: 0.96 }}
              transition={{ duration: 0.28 }}
              onClick={() => handleSelectProject(activeMobileProject)}
              className="cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#111827]/10 bg-[#F3F1EB]">
                <Image
                  src={activeMobileProject.image}
                  alt={activeMobileProject.title}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/45 via-transparent to-transparent" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#D8C7AE] bg-[#FAF9F6]/90 px-2.5 py-0.5 text-[10px] font-bold text-[#7A5C35]">
                    {activeMobileProject.category}
                  </span>
                  <span className="rounded-full border border-[#111827]/10 bg-[#FAF9F6]/90 px-2.5 py-0.5 text-[10px] text-[#1F2937]">
                    {activeMobileProject.date}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7A5C35]">
                  {activeMobileProject.role}
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[#111827]">
                  {activeMobileProject.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                  {activeMobileProject.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeMobileProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 text-[10px] font-medium text-[#374151]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Mobile Controls */}
          <div className="mt-5 flex items-center justify-between border-t border-[#111827]/10 pt-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() =>
                  setMobileIndex((prev) => (prev - 1 + total) % total)
                }
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] transition hover:border-[#B89768]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => setMobileIndex((prev) => (prev + 1) % total)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] transition hover:border-[#B89768]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleSelectProject(activeMobileProject)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-semibold text-[#FAF9F6]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Open Details
            </button>
          </div>
        </motion.div>
      </div>

      {/* Quick Selector Strip Below Orbit */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {projects.map((project, idx) => {
          const active =
            hoveredIndex === idx ||
            focusedIndex === idx ||
            selectedProject?.id === project.id;
          return (
            <button
              key={project.id}
              type="button"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => {
                setMobileIndex(idx);
                handleSelectProject(project);
              }}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[#111827] bg-[#111827] text-[#FAF9F6] shadow-sm"
                  : "border-[#E5E7EB] bg-white/80 text-[#374151] hover:border-[#B89768] hover:text-[#111827]"
              }`}
            >
              {String(idx + 1).padStart(2, "0")}.{" "}
              {project.title.split("–")[0].split("-")[0].trim()}
            </button>
          );
        })}
      </div>

      {/* Glassmorphic Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/35 p-4 backdrop-blur-md"
          >
            <motion.div
              key={selectedProject.id}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-3xl p-5 sm:p-8"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-3.5 right-3.5 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#374151] transition hover:border-[#B89768] hover:text-[#111827] sm:top-4 sm:right-4"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
                {/* Preview Thumbnail */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#111827]/10 bg-[#F3F1EB] lg:col-span-5">
                  <Image
                    src={selectedProject.image}
                    alt={selectedProject.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/50 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <span className="rounded-full border border-[#D8C7AE] bg-[#FAF9F6]/90 px-3 py-1 text-[11px] font-semibold text-[#7A5C35]">
                      {selectedProject.category}
                    </span>
                    <span className="rounded-full border border-[#111827]/10 bg-[#FAF9F6]/90 px-3 py-1 text-[11px] text-[#1F2937]">
                      {selectedProject.date}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C35]">
                    {selectedProject.role}
                  </p>
                  <h3 className="mt-1.5 pr-8 text-2xl font-extrabold text-[#111827] sm:text-3xl">
                    {selectedProject.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#374151] sm:text-base">
                    {selectedProject.description}
                  </p>

                  {selectedProject.highlights &&
                    selectedProject.highlights.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {selectedProject.highlights.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5C35]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                  <div className="mt-5 flex flex-wrap gap-2">
                    {selectedProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#1F2937]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Working Action Buttons + Modal Track Nav */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#111827]/10 pt-5">
                    <div className="flex flex-wrap items-center gap-3">
                      {selectedProject.liveUrl &&
                      selectedProject.liveUrl !== "#" ? (
                        <a
                          href={selectedProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] px-5 py-2.5 text-sm font-semibold text-[#FAF9F6] shadow-[0_8px_22px_rgba(17,24,39,0.16)] transition hover:-translate-y-0.5 hover:bg-[#1F2937]"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Live Demo
                        </a>
                      ) : (
                        <span
                          aria-disabled="true"
                          className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F3F1EB] px-5 py-2.5 text-sm font-semibold text-[#9CA3AF]"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Demo Coming Soon
                        </span>
                      )}

                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] transition hover:-translate-y-0.5 hover:border-[#B89768]"
                      >
                        <GitHubIcon className="h-4 w-4" />
                        GitHub
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepSelected(-1)}
                        aria-label="Previous project in modal"
                        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:border-[#B89768] hover:text-[#111827]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepSelected(1)}
                        aria-label="Next project in modal"
                        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#374151] transition hover:border-[#B89768] hover:text-[#111827]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
