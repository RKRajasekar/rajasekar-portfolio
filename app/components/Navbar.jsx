"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Menu, X, Sparkles } from "lucide-react";
import { personalInfo } from "@/data/portfolio";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Timeline", href: "#timeline" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const sections = navLinks.map((l) => l.href.replace("#", ""));
      let current = "";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140 && rect.bottom >= 140) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "glass-nav py-3 shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
          : "bg-transparent py-5"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, "#home")}
          className="group flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-50"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-[#00f5d4]/20 to-[#8b5cf6]/20 text-sm font-black text-[#00f5d4] shadow-[0_0_20px_rgba(0,245,212,0.2)] transition-transform duration-300 group-hover:scale-105">
            {personalInfo.shortLogo}
          </span>
          <span className="hidden sm:inline">
            Rajasekar <span className="text-gradient">RK</span>
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-slate-900/45 px-2 py-1.5 backdrop-blur-md md:flex">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.replace("#", "");
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#00f5d4]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full border border-cyan-400/25 bg-cyan-400/10"
                  />
                )}
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Desktop Resume CTA + Mobile Menu Trigger */}
        <div className="flex items-center gap-3">
          <a
            href={personalInfo.resumePath}
            download={personalInfo.resumeFileName}
            className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-[#00f5d4] to-sky-400 px-4 py-2 text-sm font-bold text-[#050816] shadow-[0_0_22px_rgba(0,245,212,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_30px_rgba(0,245,212,0.55)] sm:inline-flex"
          >
            <Download className="h-4 w-4" />
            Download Resume
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-slate-900/60 text-slate-200 backdrop-blur-md transition hover:border-cyan-400/40 hover:text-[#00f5d4] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-white/10 bg-[#050816]/95 backdrop-blur-xl md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="flex items-center justify-between rounded-xl border border-transparent px-4 py-3 text-base font-medium text-slate-200 transition hover:border-cyan-400/20 hover:bg-white/5 hover:text-[#00f5d4]"
                >
                  <span>{link.label}</span>
                  <Sparkles className="h-3.5 w-3.5 opacity-40" />
                </a>
              ))}
              <a
                href={personalInfo.resumePath}
                download={personalInfo.resumeFileName}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00f5d4] to-sky-400 px-5 py-3 text-sm font-bold text-[#050816] shadow-[0_0_20px_rgba(0,245,212,0.3)]"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
