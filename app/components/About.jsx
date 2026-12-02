"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { GraduationCap, Code2, Sparkles, Download } from "lucide-react";
import SectionHeading from "./ui/SectionHeading";
import TiltCard from "./ui/TiltCard";
import { personalInfo } from "@/data/portfolio";

export default function About() {
  return (
    <section
      id="about"
      className="relative border-t border-white/5 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About Me"
          title="Engineering Scalable Web Experiences"
          subtitle="Bridging clean frontend craft with reliable backend architecture."
        />

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Profile Card with 3D Tilt */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <TiltCard maxTilt={7} className="glass-card overflow-hidden rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-6 rounded-full bg-gradient-to-tr from-[#00f5d4] via-sky-400 to-[#8b5cf6] p-[3px] shadow-[0_0_40px_rgba(0,245,212,0.28)]">
                  <div className="relative h-48 w-48 overflow-hidden rounded-full bg-[#050816] sm:h-56 sm:w-56">
                    <Image
                      src={personalInfo.profileImage}
                      alt={personalInfo.name}
                      fill
                      sizes="(max-width: 640px) 192px, 224px"
                      className="object-cover"
                      priority
                    />
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-slate-50">
                  {personalInfo.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#00f5d4]">
                  {personalInfo.role}
                </p>

                <div className="mt-6 grid w-full grid-cols-2 gap-3 text-left">
                  {personalInfo.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-1 text-xs font-bold text-slate-100 sm:text-sm">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <a
                  href={personalInfo.resumePath}
                  download={personalInfo.resumeFileName}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-[#00f5d4] transition hover:bg-cyan-400/20"
                >
                  <Download className="h-4 w-4" />
                  Download Resume PDF
                </a>
              </div>
            </TiltCard>
          </motion.div>

          {/* Right: Bio, Academic Badge & Strengths */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="space-y-7 lg:col-span-7"
          >
            <div className="glass-card rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-center gap-2.5 text-lg font-bold text-slate-50">
                <Code2 className="h-5 w-5 text-[#00f5d4]" />
                <span>Career Objective &amp; Bio</span>
              </div>
              <div className="space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {personalInfo.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Academic Snapshot */}
            <div className="glass-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/15 text-purple-300">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-100">
                  Bachelor of Engineering — Computer Science &amp; Engineering
                </h4>
                <p className="text-sm text-slate-400">
                  Ponjesly College of Engineering • 2022 – 2026 •{" "}
                  <span className="font-semibold text-[#00f5d4]">CGPA: 8.0</span>
                </p>
              </div>
            </div>

            {/* Key Strengths */}
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-300">
                <Sparkles className="h-4 w-4 text-[#00f5d4]" />
                Core Strengths
              </div>
              <div className="flex flex-wrap gap-2.5">
                {personalInfo.strengths.map((strength) => (
                  <span
                    key={strength}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-[#00f5d4] sm:text-sm"
                  >
                    {strength}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
