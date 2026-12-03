"use client";

import React from "react";
import { motion } from "framer-motion";
import { Award } from "lucide-react";
import ScatterHeading from "./ScatterHeading";
import Timeline3DRing from "./Timeline3DRing";
import { timelineItems, certifications } from "@/data/portfolio";

export default function Timeline() {
  return (
    <section
      id="timeline"
      className="relative border-t border-white/5 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScatterHeading
          eyebrow="Journey"
          title="Experience & Education"
          subtitle="Internships, academic foundation, and industry certifications shaping my engineering craft."
        />

        {/* Interactive 3D Rotating Card Ring */}
        <Timeline3DRing items={timelineItems} />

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
