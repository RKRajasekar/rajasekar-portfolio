"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
  Mail,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import { personalInfo } from "@/data/portfolio";

const ChromeOrbit = dynamic(() => import("./ChromeOrbit"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-48 w-48 animate-pulse rounded-full bg-gradient-to-tr from-[#E6D5B8]/40 to-[#E6E8E2]/40 blur-2xl" />
    </div>
  ),
});

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentRole = personalInfo.roles[roleIndex];
    const isComplete = !isDeleting && typedText.length === currentRole.length;
    const speed = isComplete ? 1500 : isDeleting ? 42 : 78;

    const timer = setTimeout(() => {
      if (!isDeleting && typedText.length < currentRole.length) {
        setTypedText(currentRole.slice(0, typedText.length + 1));
      } else if (isComplete) {
        setIsDeleting(true);
      } else if (isDeleting && typedText.length > 0) {
        setTypedText(currentRole.slice(0, typedText.length - 1));
      } else if (isDeleting && typedText.length === 0) {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % personalInfo.roles.length);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, roleIndex]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <section
      id="home"
      className="relative flex min-h-dvh items-center overflow-x-clip pt-20 pb-14 sm:pt-28 sm:pb-16"
    >
      {/* Subtle Studio Ivory Ambient Glows (pure radial gradient, zero filter blur layer) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(232,222,200,0.42)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-1/4 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(230,232,226,0.52)_0%,transparent_70%)]"
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left: Typography & CTAs (opacity:1 from SSR so LCP paints immediately) */}
        <motion.div
          initial={{ y: 14 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6"
        >
          <div className="mb-4 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#D4D8CE] bg-[#E6E8E2] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.11em] text-[#3B483B] sm:mb-5 sm:px-4 sm:text-xs sm:tracking-[0.16em]">
            <ChevronRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
            <span className="truncate">Available for Full Stack Roles</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] min-[375px]:text-4xl sm:text-5xl md:text-6xl">
            Hi, I&apos;m{" "}
            <span className="text-gradient block sm:inline">
              {personalInfo.name}
            </span>
          </h1>

          {/* Animated Typing Role in Crisp Monospace */}
          <div className="mt-3.5 flex min-h-[2.2rem] items-center font-mono text-base font-semibold text-[#1F2937] min-[375px]:text-lg sm:mt-4 sm:min-h-[2.4rem] sm:text-2xl">
            <span>{typedText}</span>
            <span className="ml-1 inline-block h-6 w-[2.5px] animate-pulse rounded-full bg-[#7A5C35]" />
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#374151] sm:text-lg">
            {personalInfo.headlineBio}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => scrollTo("projects")}
              className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111827] px-7 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-[0_10px_26px_rgba(17,24,39,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F2937]"
            >
              View Projects
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo("contact")}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-white/75 px-7 py-3.5 text-sm font-semibold text-[#111827] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B89768] hover:bg-white"
            >
              Contact Me
            </button>
          </div>

          {/* Social Links */}
          <div className="mt-9 flex items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">
              Connect
            </span>
            <div className="h-px w-8 bg-[#E5E7EB]" />
            <div className="flex items-center gap-2.5">
              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/75 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
              <a
                href={personalInfo.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/75 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${personalInfo.email}`}
                aria-label="Email"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/75 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Right: Interactive Chrome Orbit Gyroscope */}
        <motion.div
          initial={{ scale: 0.96 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="order-1 relative flex w-full flex-col items-center justify-center lg:order-2 lg:col-span-6"
        >
          <div className="relative h-[280px] w-full max-w-[340px] min-[375px]:h-[310px] sm:h-[420px] sm:max-w-[460px] lg:h-[520px] lg:max-w-none">
            <ChromeOrbit />
          </div>
          <p className="mt-1 text-center text-[11px] font-medium tracking-wider text-[#6B7280]">
            Interactive Chrome Orbit &middot; Click to swing into halo
          </p>
        </motion.div>
      </div>

      {/* Scroll Down Cue */}
      <button
        type="button"
        onClick={() => scrollTo("about")}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-1.5 text-[#6B7280] transition hover:text-[#111827] md:flex"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4 text-[#7A5C35]" />
        </motion.div>
      </button>
    </section>
  );
}
