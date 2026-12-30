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
    const speed = isDeleting ? 42 : 78;

    const timer = setTimeout(() => {
      if (!isDeleting && typedText.length < currentRole.length) {
        setTypedText(currentRole.slice(0, typedText.length + 1));
      } else if (!isDeleting && typedText.length === currentRole.length) {
        setTimeout(() => setIsDeleting(true), 1500);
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
      className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16 sm:pt-28"
    >
      {/* Subtle Studio Ivory Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#E8DEC8]/35 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-1/4 h-96 w-96 rounded-full bg-[#E6E8E2]/45 blur-[140px]"
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left: Typography & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6"
        >
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, duration: 0.5 }}
            className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#D4D8CE] bg-[#E6E8E2] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#3B483B]"
          >
            <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" />
            Available for Full Stack Roles
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl font-extrabold tracking-tight text-[#111827] sm:text-5xl md:text-6xl"
          >
            Hi, I&apos;m{" "}
            <span className="text-gradient block sm:inline">
              {personalInfo.name}
            </span>
          </motion.h1>

          {/* Animated Typing Role in Crisp Monospace */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.6 }}
            className="mt-4 flex min-h-[2.4rem] items-center font-mono text-lg font-semibold text-[#1F2937] sm:text-2xl"
          >
            <span>{typedText}</span>
            <span className="ml-1 inline-block h-6 w-[2.5px] animate-pulse rounded-full bg-[#7A5C35]" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42, duration: 0.6 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-[#374151] sm:text-lg"
          >
            {personalInfo.headlineBio}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.52, duration: 0.6 }}
            className="mt-8 flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row"
          >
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
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65, duration: 0.6 }}
            className="mt-9 flex items-center gap-4"
          >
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
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/75 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
              <a
                href={personalInfo.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/75 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${personalInfo.email}`}
                aria-label="Email"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/75 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </motion.div>

        {/* Right: Interactive Chrome Orbit Gyroscope */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="order-1 relative flex flex-col items-center justify-center lg:order-2 lg:col-span-6"
        >
          <div className="relative h-[330px] w-full sm:h-[420px] lg:h-[520px]">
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
