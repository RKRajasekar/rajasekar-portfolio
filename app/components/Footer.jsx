"use client";

import React from "react";
import { ArrowUp, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import { personalInfo } from "@/data/portfolio";

const footerLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Timeline", href: "#timeline" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative border-t border-[#111827]/10 bg-[#F4F2EC]/90 py-10 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row lg:px-8">
        {/* Brand & Copyright */}
        <div className="text-center md:text-left">
          <p className="text-lg font-extrabold tracking-tight text-[#111827]">
            {personalInfo.name}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            &copy; {currentYear} {personalInfo.name}. Built with Next.js, Three.js &amp; Tailwind CSS.
          </p>
        </div>

        {/* Quick Links */}
        <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-5">
          {footerLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="py-1 text-xs font-medium text-[#4B5563] transition hover:text-[#111827] sm:text-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Socials + Back to Top */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href={personalInfo.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/80 text-[#374151] transition hover:border-[#B89768] hover:text-[#111827]"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>
          <a
            href={personalInfo.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/80 text-[#374151] transition hover:border-[#B89768] hover:text-[#111827]"
          >
            <LinkedInIcon className="h-4 w-4" />
          </a>
          <a
            href={`mailto:${personalInfo.email}`}
            aria-label="Email"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/80 text-[#374151] transition hover:border-[#B89768] hover:text-[#111827]"
          >
            <Mail className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="ml-1 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-semibold text-[#FAF9F6] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1F2937]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </button>
        </div>
      </div>
    </footer>
  );
}
