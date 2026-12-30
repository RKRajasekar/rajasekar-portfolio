"use client";

import React from "react";
import { motion } from "framer-motion";

export default function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto mb-14 max-w-3xl text-center"
    >
      {eyebrow && (
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D4D8CE] bg-[#E6E8E2] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#3B483B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3B483B]" />
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl font-extrabold tracking-tight text-[#111827] min-[375px]:text-3xl sm:text-4xl md:text-5xl">
        {title}
      </h2>
      <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-[#B89768] to-[#7A5C35]" />
      {subtitle && (
        <p className="mt-4 text-sm leading-relaxed text-[#4B5563] sm:text-base">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
