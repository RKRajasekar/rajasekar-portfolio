"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  GraduationCap,
  MapPin,
  Calendar,
  Award,
} from "lucide-react";
import SectionHeading from "./ui/SectionHeading";
import { timelineItems, certifications } from "@/data/portfolio";

export default function Timeline() {
  return (
    <section
      id="timeline"
      className="relative border-t border-white/5 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Journey"
          title="Experience & Education"
          subtitle="Internships, academic foundation, and industry certifications shaping my engineering craft."
        />

        {/* Vertical Animated Timeline */}
        <div className="relative mx-auto max-w-4xl">
          {/* Center / Left Line */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-5 w-[2px] bg-gradient-to-b from-[#00f5d4]/70 via-[#8b5cf6]/50 to-transparent md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-10">
            {timelineItems.map((item, idx) => {
              const isExperience = item.type === "experience";
              const Icon = isExperience ? Briefcase : GraduationCap;
              const isLeft = idx % 2 === 0;

              return (
                <motion.div
                  key={`${item.title}-${idx}`}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`relative flex flex-col md:flex-row ${
                    isLeft ? "md:justify-start" : "md:justify-end"
                  }`}
                >
                  {/* Timeline Node Icon */}
                  <div
                    className={`absolute top-6 left-5 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-2 bg-[#050816] shadow-[0_0_20px_rgba(0,245,212,0.35)] md:left-1/2 ${
                      isExperience
                        ? "border-[#00f5d4] text-[#00f5d4]"
                        : "border-[#8b5cf6] text-purple-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Card */}
                  <div
                    className={`ml-14 md:ml-0 md:w-[45%] ${
                      isLeft ? "md:pr-2" : "md:pl-2"
                    }`}
                  >
                    <div className="glass-card rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/35">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                            isExperience
                              ? "border-cyan-400/30 bg-cyan-400/10 text-[#00f5d4]"
                              : "border-purple-400/30 bg-purple-500/15 text-purple-300"
                          }`}
                        >
                          {isExperience ? "Work Experience" : "Education"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                          <Calendar className="h-3.5 w-3.5 text-[#00f5d4]" />
                          {item.period}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-50 sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-sky-300">
                        {item.organization}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5" />
                        {item.location}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {item.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Certifications Strip */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="mt-20"
        >
          <div className="mb-6 flex items-center justify-center gap-2 text-lg font-bold text-slate-100">
            <Award className="h-5 w-5 text-[#00f5d4]" />
            <span>Certifications &amp; Credentials</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert, idx) => (
              <motion.div
                key={cert.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06, duration: 0.4 }}
                className="glass-card flex items-center justify-between gap-4 rounded-2xl p-4 transition hover:border-cyan-400/35"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-100">
                    {cert.title}
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-400">{cert.issuer}</p>
                </div>
                <span className="shrink-0 rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-semibold text-[#00f5d4]">
                  {cert.date}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
