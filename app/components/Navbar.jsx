"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Menu, X, ArrowUpRight } from "lucide-react";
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
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const nextScrolled = window.scrollY > 24;
        setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Observe sections asynchronously via IntersectionObserver (zero forced reflow)
    let observer = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id);
              break;
            }
          }
        },
        { rootMargin: "-140px 0px -65% 0px", threshold: 0.01 }
      );

      for (const l of navLinks) {
        const el = document.getElementById(l.href.replace("#", ""));
        if (el) observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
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
          ? "glass-nav py-3 shadow-[0_6px_28px_rgba(17,24,39,0.06)]"
          : "bg-transparent py-5"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, "#home")}
          className="group flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#111827]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-xs font-black tracking-wider text-[#FAF9F6] shadow-[0_6px_18px_rgba(17,24,39,0.16)] transition-transform duration-300 group-hover:scale-105">
            {personalInfo.shortLogo}
          </span>
          <span className="hidden truncate sm:inline">
            Rajasekar <span className="text-gradient">RK</span>
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 rounded-full border border-[#111827]/10 bg-white/70 px-2 py-1.5 shadow-[0_4px_20px_rgba(17,24,39,0.04)] backdrop-blur-md md:flex">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.replace("#", "");
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#111827] font-semibold"
                    : "text-[#374151] hover:text-[#111827]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full border border-[#B89768]/35 bg-[#F3EFE6]"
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
            className="hidden items-center gap-2 rounded-full bg-[#111827] px-4 py-2 text-sm font-semibold text-[#FAF9F6] shadow-[0_8px_22px_rgba(17,24,39,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F2937] sm:inline-flex"
          >
            <Download className="h-4 w-4" />
            Download Resume
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/80 text-[#111827] backdrop-blur-md transition hover:border-[#B89768] md:hidden"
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
            className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-[#111827]/10 bg-[#FAF9F6]/95 backdrop-blur-xl md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="flex items-center justify-between rounded-xl border border-transparent px-4 py-3 text-base font-medium text-[#1F2937] transition hover:border-[#E5E7EB] hover:bg-white/70 hover:text-[#111827]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#9CA3AF]" />
                </a>
              ))}
              <a
                href={personalInfo.resumePath}
                download={personalInfo.resumeFileName}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] px-5 py-3 text-sm font-semibold text-[#FAF9F6] shadow-[0_8px_20px_rgba(17,24,39,0.16)]"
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
