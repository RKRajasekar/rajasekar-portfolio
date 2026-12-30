import React from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Timeline from "./components/Timeline";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#FAF9F6] text-[#111827]">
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
