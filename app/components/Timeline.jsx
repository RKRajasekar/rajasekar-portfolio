"use client";

import React from "react";
import { motion } from "framer-motion";
import ScatterHeading from "./ScatterHeading";
import Timeline3DRing from "./Timeline3DRing";
import MeshLetteringHeading from "./MeshLetteringHeading";
import ShaderCard from "./ShaderCard";
import { timelineItems, certifications } from "@/data/portfolio";

export default function Timeline() {
  return (
    <section
      id="timeline"
      className="relative overflow-x-clip border-t border-[#111827]/8 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScatterHeading
          eyebrow="Journey"
          title="Experience & Education"
          subtitle="Internships, academic foundation, and industry certifications shaping my engineering craft."
        />

        {/* Interactive 3D Rotating Card Ring */}
        <Timeline3DRing items={timelineItems} />

        {/* Certifications & Credentials Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="mt-20"
        >
          <MeshLetteringHeading title="Certifications & Credentials" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert, idx) => (
              <motion.div
                key={cert.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06, duration: 0.4 }}
                className="h-full"
              >
                <ShaderCard index={idx}>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#111827]">
                      {cert.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-[#4B5563]">
                      {cert.issuer}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-[#D8C7AE] bg-[#F5EFE3] px-2.5 py-1 text-[11px] font-semibold text-[#7A5C35]">
                    {cert.date}
                  </span>
                </ShaderCard>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
