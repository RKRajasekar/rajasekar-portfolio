"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layers, Server, Database, Wrench } from "lucide-react";
import SectionHeading from "./ui/SectionHeading";
import TiltCard from "./ui/TiltCard";
import { skillCategories } from "@/data/portfolio";

const categoryIcons = {
  frontend: Layers,
  backend: Server,
  databases: Database,
  tools: Wrench,
};

export default function Skills() {
  const [selectedTab, setSelectedTab] = useState("all");

  const visibleCategories =
    selectedTab === "all"
      ? skillCategories
      : skillCategories.filter((cat) => cat.id === selectedTab);

  return (
    <section
      id="skills"
      className="relative border-t border-white/5 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Tech Stack"
          title="Interactive Skills & Capabilities"
          subtitle="Explore my core technologies across Frontend, Backend, Databases, and Developer Tools."
        />

        {/* Category Filter Tabs */}
        <div className="mb-12 flex flex-wrap items-center justify-center gap-2.5">
          {[
            { id: "all", label: "All Stacks" },
            ...skillCategories.map((c) => ({ id: c.id, label: c.label })),
          ].map((tab) => {
            const active = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTab(tab.id)}
                className={`relative cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "text-[#050816]"
                    : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-400/40 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skills-tab-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#00f5d4] to-sky-400 shadow-[0_0_20px_rgba(0,245,212,0.4)]"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 3D Tilt Category Cards */}
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {visibleCategories.map((category, idx) => {
              const Icon = categoryIcons[category.id] || Layers;
              const isCyan = category.accent === "cyan";

              return (
                <motion.div
                  key={category.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                >
                  <TiltCard
                    maxTilt={6}
                    className="glass-card rounded-3xl p-6 sm:p-8"
                  >
                    <div className="mb-6 flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                            isCyan
                              ? "border-cyan-400/30 bg-cyan-400/10 text-[#00f5d4]"
                              : "border-purple-400/30 bg-purple-500/15 text-purple-300"
                          }`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-50">
                            {category.label}
                          </h3>
                          <p className="text-xs text-slate-400 sm:text-sm">
                            {category.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Skill Badges Grid */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {category.skills.map((skill, sIdx) => (
                        <motion.div
                          key={skill.name}
                          whileHover={{ y: -3, scale: 1.015 }}
                          transition={{ type: "spring", stiffness: 350, damping: 22 }}
                          className="group rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 transition-colors hover:border-cyan-400/35 hover:bg-white/[0.06]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-100 group-hover:text-[#00f5d4]">
                              {skill.name}
                            </span>
                            <span className="rounded-md border border-white/10 bg-[#050816]/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              {skill.tag}
                            </span>
                          </div>
                          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: skill.level }}
                              viewport={{ once: true, amount: 0.4 }}
                              transition={{
                                duration: 0.85,
                                delay: sIdx * 0.06,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className={`h-full rounded-full ${
                                isCyan
                                  ? "bg-gradient-to-r from-[#00f5d4] to-sky-400"
                                  : "bg-gradient-to-r from-[#8b5cf6] to-[#00f5d4]"
                              }`}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
