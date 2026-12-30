"use client";

import React from "react";
import ShatterHeading from "./ShatterHeading";
import SpinShutter from "./SpinShutter";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section
      id="projects"
      className="cv-auto relative border-t border-[#111827]/8 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <ShatterHeading
          eyebrow="Portfolio"
          title="FEATURED PROJECTS"
          subtitle="Full-stack web applications and responsive interfaces engineered with the MERN stack, Next.js, and modern databases."
        />

        <SpinShutter projects={projects} />
      </div>
    </section>
  );
}
