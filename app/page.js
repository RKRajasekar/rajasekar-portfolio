import React from "react";
import dynamic from "next/dynamic";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";

// Split below-the-fold client chunks while preserving full SSR HTML for zero CLS & SEO
const About = dynamic(() => import("./components/About"));
const Skills = dynamic(() => import("./components/Skills"));
const Projects = dynamic(() => import("./components/Projects"));
const Timeline = dynamic(() => import("./components/Timeline"));
const Contact = dynamic(() => import("./components/Contact"));
const Footer = dynamic(() => import("./components/Footer"));

export default function Home() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#FAF9F6] text-[#111827]">
      {/* Subtle Studio Paper Grid & Warm Natural Ambient Lighting */}
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none fixed inset-0 z-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(214,193,157,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(230,232,226,0.35),transparent_55%)]"
      />

      {/* Sticky Glassmorphic Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10 flex-1 overflow-x-clip">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Timeline />
        <Contact />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
