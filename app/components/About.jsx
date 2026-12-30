"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { GraduationCap, Code2, Sparkles, Download } from "lucide-react";
import DominoHeading from "./DominoHeading";
import TiltCard from "./ui/TiltCard";
import { personalInfo } from "@/data/portfolio";

export default function About() {
  return (
    <section
      id="about"
      className="relative border-t border-[#111827]/8 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DominoHeading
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
                <div className="relative mb-6 rounded-full bg-gradient-to-tr from-[#B89768] via-[#E5D3B3] to-[#7A5C35] p-[3px] shadow-[0_14px_36px_rgba(122,92,53,0.18)]">
                  <div className="relative h-48 w-48 overflow-hidden rounded-full bg-[#FAF9F6] sm:h-56 sm:w-56">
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

                <h3 className="text-2xl font-bold text-[#111827]">
                  {personalInfo.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#7A5C35]">
                  {personalInfo.role}
                </p>

                <div className="mt-6 grid w-full grid-cols-2 gap-3 text-left">
                  {personalInfo.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-[#111827]/8 bg-[#FAF9F6]/80 p-3"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        {item.label}
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#111827] sm:text-sm">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <a
                  href={personalInfo.resumePath}
                  download={personalInfo.resumeFileName}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-5 py-3 text-sm font-semibold text-[#FAF9F6] shadow-[0_8px_22px_rgba(17,24,39,0.14)] transition hover:-translate-y-0.5 hover:bg-[#1F2937]"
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
              <div className="mb-4 flex items-center gap-2.5 text-lg font-bold text-[#111827]">
                <Code2 className="h-5 w-5 text-[#7A5C35]" />
                <span>Career Objective &amp; Bio</span>
              </div>
              <div className="space-y-4 text-sm leading-relaxed text-[#374151] sm:text-base">
                {personalInfo.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Academic Snapshot */}
            <div className="glass-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D4D8CE] bg-[#E6E8E2] text-[#3B483B]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#111827]">
                  Bachelor of Engineering — Computer Science &amp; Engineering
                </h4>
                <p className="text-sm text-[#4B5563]">
                  Ponjesly College of Engineering • 2022 – 2026 •{" "}
                  <span className="font-semibold text-[#7A5C35]">CGPA: 8.0</span>
                </p>
              </div>
            </div>

            {/* Key Strengths */}
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#374151]">
                <Sparkles className="h-4 w-4 text-[#7A5C35]" />
                Core Strengths
              </div>
              <div className="flex flex-wrap gap-2.5">
                {personalInfo.strengths.map((strength) => (
                  <span
                    key={strength}
                    className="rounded-full border border-[#E5E7EB] bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#1F2937] transition hover:border-[#B89768] hover:bg-[#F4EFE4] hover:text-[#111827] sm:text-sm"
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
