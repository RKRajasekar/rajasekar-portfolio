"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Disc3,
  X,
  FolderGit2,
  Pause,
  Play,
} from "lucide-react";
import { GitHubIcon } from "./ui/BrandIcons";

const SLOT_OFFSETS = [-2, -1, 0, 1, 2];
const AUTO_ROTATE_INTERVAL_MS = 3000;
const INTERACTION_COOLDOWN_MS = 2200;

function getCircularIndex(index, total) {
  return ((index % total) + total) % total;
}

function getShortestDelta(targetIndex, currentIndex, total) {
  let delta = targetIndex - currentIndex;
  const half = total / 2;
  if (delta > half) delta -= total;
  if (delta < -half) delta += total;
  return delta;
}

function VinylDisc({
  accent = "cyan",
  isSpinning = false,
  peekAmount = "14%",
}) {
  const isCyan = accent !== "purple";

  return (
    <motion.div
      aria-hidden="true"
      animate={{
        x: peekAmount,
        scale: isSpinning ? 0.96 : 0.9,
      }}
      transition={{ type: "spring", stiffness: 230, damping: 24 }}
      className="pointer-events-none absolute top-3 right-0 bottom-3 z-0 aspect-square will-change-transform"
    >
      <motion.div
        animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
        transition={
          isSpinning
            ? { repeat: Infinity, duration: 5, ease: "linear" }
            : { duration: 0.45 }
        }
        style={{
          background:
            "repeating-radial-gradient(circle at center, #080b16 0px, #080b16 2px, #131a30 3px, #050816 4px)",
        }}
        className="relative flex h-full w-full items-center justify-center rounded-full border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.75)] will-change-transform"
      >
        {/* Specular Vinyl Light Sheen */}
        <div
          className="absolute inset-0 rounded-full opacity-40"
          style={{
            background:
              "conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.22) 35deg, transparent 80deg, transparent 190deg, rgba(0,245,212,0.18) 230deg, transparent 275deg)",
          }}
        />

        {/* Custom Accent Center Label */}
        <div
          className={`relative flex h-[36%] w-[36%] items-center justify-center rounded-full border-2 shadow-inner ${
            isCyan
              ? "border-cyan-300/60 bg-gradient-to-br from-[#00f5d4] via-sky-500 to-cyan-700"
              : "border-purple-300/60 bg-gradient-to-br from-[#a855f7] via-violet-600 to-indigo-800"
          }`}
        >
          {/* Center Spindle Hole */}
          <div className="h-3.5 w-3.5 rounded-full border border-white/40 bg-[#050816]" />
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function AlbumRail({ projects = [] }) {
  const total = projects.length;

  // Unbounded virtual index allows seamless infinite circular stepping with zero wrap jumps
  const [{ virtualIndex, direction }, setCarousel] = useState({
    virtualIndex: 0,
    direction: 1,
  });
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInteractionCooldown, setIsInteractionCooldown] = useState(false);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const [expandedProject, setExpandedProject] = useState(null);

  const pointerStartRef = useRef({ x: 0, y: 0, dragging: false });
  const didDragRef = useRef(false);
  const lastWheelRef = useRef(0);
  const cooldownTimerRef = useRef(null);

  const activeIndex = total > 0 ? getCircularIndex(virtualIndex, total) : 0;

  const triggerInteractionCooldown = useCallback(() => {
    setIsInteractionCooldown(true);
    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current);
    }
    cooldownTimerRef.current = setTimeout(() => {
      setIsInteractionCooldown(false);
    }, INTERACTION_COOLDOWN_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
      }
    };
  }, []);

  const isPaused =
    total <= 1 ||
    !autoScrollEnabled ||
    hoveredSlot !== null ||
    isDragging ||
    isInteractionCooldown ||
    expandedProject !== null;

  // Smooth continuous auto-scroll every 3s
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCarousel((prev) => ({
        virtualIndex: prev.virtualIndex + 1,
        direction: 1,
      }));
    }, AUTO_ROTATE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPaused]);

  const stepBy = useCallback(
    (delta, { syncExpanded = false } = {}) => {
      if (total <= 1 || delta === 0) return;
      const nextVirtual = virtualIndex + delta;
      setCarousel({
        virtualIndex: nextVirtual,
        direction: delta > 0 ? 1 : -1,
      });
      if (syncExpanded || expandedProject !== null) {
        setExpandedProject(projects[getCircularIndex(nextVirtual, total)]);
      }
    },
    [total, virtualIndex, projects, expandedProject]
  );

  const handleNext = useCallback(() => {
    triggerInteractionCooldown();
    stepBy(1);
  }, [stepBy, triggerInteractionCooldown]);

  const handlePrev = useCallback(() => {
    triggerInteractionCooldown();
    stepBy(-1);
  }, [stepBy, triggerInteractionCooldown]);

  const handleDotClick = useCallback(
    (targetIdx) => {
      triggerInteractionCooldown();
      const delta = getShortestDelta(targetIdx, activeIndex, total);
      if (delta !== 0) {
        stepBy(delta);
      }
    },
    [activeIndex, total, stepBy, triggerInteractionCooldown]
  );

  const handleWheel = (e) => {
    const isHorizontalTrackpad =
      Math.abs(e.deltaX) > 18 && Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const isShiftWheel = e.shiftKey && Math.abs(e.deltaY) > 18;

    if (isHorizontalTrackpad || isShiftWheel) {
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheelRef.current < 380) return;
      lastWheelRef.current = now;
      const delta = isHorizontalTrackpad ? e.deltaX : e.deltaY;
      if (delta > 0) handleNext();
      else handlePrev();
    }
  };

  const handlePointerDown = (e) => {
    didDragRef.current = false;
    setIsDragging(true);
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      dragging: true,
    };
  };

  const handlePointerUp = (e) => {
    if (!pointerStartRef.current.dragging) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current.dragging = false;
    setIsDragging(false);

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      didDragRef.current = true;
      triggerInteractionCooldown();
      if (dx < 0) {
        stepBy(1);
      } else {
        stepBy(-1);
      }
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current.dragging = false;
    setIsDragging(false);
  };

  const handleSleeveClick = (project, offset) => {
    // Prevent accidental click right after a drag/swipe gesture
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }

    if (offset !== 0) {
      setCarousel((prev) => ({
        virtualIndex: prev.virtualIndex + offset,
        direction: offset > 0 ? 1 : -1,
      }));
      setExpandedProject(project);
      return;
    }

    // Center sleeve toggles the glassmorphic detail panel
    setExpandedProject((prev) => (prev?.id === project.id ? null : project));
  };

  if (total === 0) return null;

  const visibleSlots = total === 1 ? [0] : SLOT_OFFSETS;

  return (
    <div className="w-full">
      {/* Rail Controls, Auto-Scroll Toggle & Progress Bar */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            <Disc3
              className={`h-4 w-4 text-[#00f5d4] ${
                isPaused ? "" : "animate-spin"
              }`}
              style={{ animationDuration: "6s" }}
            />
            <span>
              Track {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => {
                if (expandedProject) setExpandedProject(null);
                setIsInteractionCooldown(false);
                setAutoScrollEnabled((prev) => !prev);
              }}
              aria-label={
                autoScrollEnabled ? "Pause auto-scroll" : "Resume auto-scroll"
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] tracking-wider transition ${
                isPaused
                  ? "border-purple-400/35 bg-purple-500/15 text-purple-200 hover:border-purple-400/60"
                  : "border-cyan-400/35 bg-cyan-400/15 text-[#00f5d4] hover:border-cyan-400/60"
              }`}
            >
              {isPaused ? (
                <>
                  <Pause className="h-2.5 w-2.5" />
                  {autoScrollEnabled ? "Auto-Scroll Paused" : "Auto-Scroll Off"}
                </>
              ) : (
                <>
                  <Play className="h-2.5 w-2.5" />
                  Auto-Scrolling
                </>
              )}
            </button>
            <span className="hidden text-slate-500 md:inline">
              &bull; Drag, scroll, or click a sleeve
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous project sleeve"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-200 backdrop-blur-md transition hover:-translate-x-0.5 hover:border-cyan-400/50 hover:text-[#00f5d4]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next project sleeve"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-slate-900/70 text-slate-200 backdrop-blur-md transition hover:translate-x-0.5 hover:border-cyan-400/50 hover:text-[#00f5d4]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Live Auto-Scroll Progress Track */}
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          {!isPaused && (
            <motion.div
              key={virtualIndex}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: AUTO_ROTATE_INTERVAL_MS / 1000,
                ease: "linear",
              }}
              style={{ transformOrigin: "left center" }}
              className="h-full w-full bg-gradient-to-r from-[#00f5d4] via-sky-400 to-[#8b5cf6]"
            />
          )}
        </div>
      </div>

      {/* Infinite Circular Fanned Album Rail Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={() => {
          setHoveredSlot(null);
          handlePointerCancel();
        }}
        onWheel={handleWheel}
        style={{ perspective: "1500px" }}
        className="relative mx-auto flex min-h-[380px] w-full touch-pan-y items-center justify-center overflow-x-clip py-8 select-none sm:min-h-[460px] lg:min-h-[520px]"
      >
        <div className="relative flex h-[310px] w-full items-center justify-center sm:h-[380px] lg:h-[430px]">
          <AnimatePresence initial={false} mode="popLayout">
            {visibleSlots.map((offset) => {
              const slotVirtualIndex = virtualIndex + offset;
              const projectIdx = getCircularIndex(slotVirtualIndex, total);
              const project = projects[projectIdx];
              const absOffset = Math.abs(offset);
              const isActive = offset === 0;
              const isHovered = hoveredSlot === offset;
              const isCyan = project.accent !== "purple";

              // Fanned 3D perspective geometry
              const translateXPercent = offset * 72;
              const rotateY = isHovered || isActive ? 0 : offset * -14;
              const scale = isHovered
                ? 1.05
                : isActive
                ? 1.03
                : Math.max(0.82, 1 - absOffset * 0.09);
              const zIndex = isHovered ? 40 : isActive ? 30 : 20 - absOffset;
              const opacity = 1;

              // Active centered sleeve keeps its vinyl disc slightly peeking & spinning; hover slides it halfway out
              const vinylPeek = isHovered
                ? "46%"
                : isActive
                ? "34%"
                : "12%";

              const enterXPercent = direction >= 0 ? 195 : -195;
              const exitXPercent = direction >= 0 ? -195 : 195;

              return (
                <motion.div
                  key={slotVirtualIndex}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") setHoveredSlot(offset);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType !== "touch") setHoveredSlot(null);
                  }}
                  onClick={() => handleSleeveClick(project, offset)}
                  initial={{
                    x: `${enterXPercent}%`,
                    rotateY: direction >= 0 ? -30 : 30,
                    scale: 0.78,
                    opacity: 0,
                    z: -120,
                  }}
                  animate={{
                    x: `${translateXPercent}%`,
                    rotateY,
                    scale,
                    opacity,
                    z: isActive ? 45 : -absOffset * 55,
                  }}
                  exit={{
                    x: `${exitXPercent}%`,
                    rotateY: direction >= 0 ? 30 : -30,
                    scale: 0.78,
                    opacity: 0,
                    z: -120,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 195,
                    damping: 25,
                    mass: 0.85,
                  }}
                  style={{
                    zIndex,
                    transformStyle: "preserve-3d",
                  }}
                  className="group absolute w-[280px] cursor-pointer will-change-transform sm:w-[350px] md:w-[390px] lg:w-[420px]"
                >
                  <div className="relative aspect-square w-full">
                    {/* Tucked-In Glossy Vinyl Record */}
                    <VinylDisc
                      accent={project.accent}
                      peekAmount={vinylPeek}
                      isSpinning={isActive || isHovered}
                    />

                    {/* Square Album Sleeve Cover */}
                    <div
                      className={`relative z-10 flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border bg-[#070d1f] shadow-[0_22px_50px_rgba(0,0,0,0.65)] transition-colors duration-300 ${
                        isActive
                          ? isCyan
                            ? "border-[#00f5d4]/65 shadow-[0_20px_50px_rgba(0,245,212,0.2)]"
                            : "border-purple-400/65 shadow-[0_20px_50px_rgba(139,92,246,0.22)]"
                          : "border-white/15 hover:border-cyan-400/40"
                      }`}
                    >
                      {/* Preview Cover Image */}
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        sizes="(max-width: 640px) 280px, (max-width: 1024px) 390px, 420px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        draggable={false}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/90 via-[#050816]/45 to-[#050816]/15" />

                      {/* Top Sleeve Badges */}
                      <div className="relative z-10 flex items-center justify-between gap-2 p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                            isCyan
                              ? "border-cyan-400/35 bg-[#050816]/80 text-[#00f5d4]"
                              : "border-purple-400/35 bg-[#050816]/80 text-purple-300"
                          }`}
                        >
                          <FolderGit2 className="h-3 w-3" />
                          {project.category}
                        </span>
                        <span className="rounded-full border border-white/15 bg-[#050816]/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300 backdrop-blur-md">
                          {project.date}
                        </span>
                      </div>

                      {/* Bottom Sleeve Title & Tech Tags */}
                      <div className="relative z-10 p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                          {project.role}
                        </p>
                        <h3 className="mt-1 line-clamp-2 text-base font-extrabold leading-snug text-slate-50 sm:text-lg">
                          {project.title}
                        </h3>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-white/15 bg-[#050816]/75 px-2 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-sm"
                            >
                              {tag}
                            </span>
                          ))}
                          {project.tags.length > 3 && (
                            <span className="rounded-md border border-white/10 bg-[#050816]/75 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                              +{project.tags.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Dot Indicators & Quick Inspect Hint */}
      <div className="mt-2 flex flex-col items-center gap-2.5">
        <div className="flex items-center justify-center gap-2">
          {projects.map((project, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => handleDotClick(idx)}
                aria-label={`Select ${project.title}`}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-8 bg-gradient-to-r from-[#00f5d4] to-[#8b5cf6]"
                    : "w-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            );
          })}
        </div>
        <p className="text-[11px] font-medium text-slate-500">
          {expandedProject
            ? "Close details below to resume auto-rotation"
            : "Click any sleeve to inspect description, Live Demo & GitHub"}
        </p>
      </div>

      {/* Expanded Glassmorphic Project Detail Panel */}
      <AnimatePresence mode="wait">
        {expandedProject && (
          <motion.div
            key={expandedProject.id}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="glass-card relative mt-8 overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            {/* Close Detail Panel Button */}
            <button
              type="button"
              onClick={() => setExpandedProject(null)}
              aria-label="Close project details"
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition hover:border-cyan-400/40 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
              {/* Left: Framed Preview Thumbnail */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050816] lg:col-span-5">
                <Image
                  src={expandedProject.image}
                  alt={expandedProject.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                  <span className="rounded-full border border-cyan-400/35 bg-[#050816]/85 px-3 py-1 text-[11px] font-semibold text-[#00f5d4] backdrop-blur-md">
                    {expandedProject.category}
                  </span>
                  <span className="rounded-full border border-white/15 bg-[#050816]/85 px-3 py-1 text-[11px] font-medium text-slate-300 backdrop-blur-md">
                    {expandedProject.date}
                  </span>
                </div>
              </div>

              {/* Right: Full Details, Stack Badges & Action Buttons */}
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00f5d4]">
                  {expandedProject.role}
                </p>
                <h3 className="mt-1.5 pr-8 text-2xl font-extrabold text-slate-50 sm:text-3xl">
                  {expandedProject.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {expandedProject.description}
                </p>

                {expandedProject.highlights &&
                  expandedProject.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {expandedProject.highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-400 sm:text-sm"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00f5d4]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                {/* Complete Tech Stack Badges */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {expandedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Working Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                  {expandedProject.liveUrl && expandedProject.liveUrl !== "#" ? (
                    <a
                      href={expandedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00f5d4] to-sky-400 px-5 py-2.5 text-sm font-bold text-[#050816] shadow-[0_0_22px_rgba(0,245,212,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_0_32px_rgba(0,245,212,0.48)]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Live Demo
                    </a>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-slate-500"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Demo Coming Soon
                    </span>
                  )}

                  <a
                    href={expandedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-cyan-400/45 hover:bg-cyan-400/10 hover:text-[#00f5d4]"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    GitHub
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
