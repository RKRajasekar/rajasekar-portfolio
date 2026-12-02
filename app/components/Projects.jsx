"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ExternalLink, CheckCircle2, FolderGit2 } from "lucide-react";
import { GitHubIcon } from "./ui/BrandIcons";
import SectionHeading from "./ui/SectionHeading";
import TiltCard from "./ui/TiltCard";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section
      id="projects"
      className="relative border-t border-white/5 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Portfolio"
          title="Featured Projects"
          subtitle="Full-stack web applications and responsive interfaces engineered with the MERN stack, Next.js, and modern databases."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {projects.map((project, index) => {
            const hasLiveDemo =
              Boolean(project.liveUrl) && project.liveUrl !== "#";
            const isCyan = project.accent !== "purple";

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: (index % 2) * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <TiltCard
                  maxTilt={6}
                  className="glass-card group flex flex-col overflow-hidden rounded-3xl transition-colors duration-300 hover:border-cyan-400/35"
                >
                  {/* Project Preview Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#050816]">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-[#050816]/25 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${
                          isCyan
                            ? "border-cyan-400/35 bg-[#050816]/75 text-[#00f5d4]"
                            : "border-purple-400/35 bg-[#050816]/75 text-purple-300"
                        }`}
                      >
                        <FolderGit2 className="h-3.5 w-3.5" />
                        {project.category}
                      </span>
                      <span className="rounded-full border border-white/15 bg-[#050816]/75 px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur-md">
                        {project.date}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {project.role}
                      </p>
                      <h3 className="mt-1.5 text-xl font-bold text-slate-50 transition-colors group-hover:text-[#00f5d4] sm:text-2xl">
                        {project.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {project.description}
                      </p>

                      {project.highlights && project.highlights.length > 0 && (
                        <ul className="mt-4 space-y-2">
                          {project.highlights.map((item, idx) => (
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

                      {/* Tech Stack Tags */}
                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                      {hasLiveDemo ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00f5d4] to-sky-400 px-4 py-2.5 text-sm font-bold text-[#050816] shadow-[0_0_20px_rgba(0,245,212,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_0_28px_rgba(0,245,212,0.45)]"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Live Demo
                        </a>
                      ) : (
                        <span
                          aria-disabled="true"
                          className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-slate-500"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Demo Coming Soon
                        </span>
                      )}

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-cyan-400/45 hover:bg-cyan-400/10 hover:text-[#00f5d4]"
                      >
                        <GitHubIcon className="h-4 w-4" />
                        GitHub
                      </a>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
