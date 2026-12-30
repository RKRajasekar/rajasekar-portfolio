"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import GravityLettersHeading from "./GravityLettersHeading";
import { useNearViewport } from "@/app/hooks/useNearViewport";
import { personalInfo } from "@/data/portfolio";

const GlobeCanvas = dynamic(() => import("./canvas/GlobeCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-36 w-36 animate-pulse rounded-full bg-gradient-to-tr from-[#00f5d4]/15 to-[#8b5cf6]/15 blur-xl" />
    </div>
  ),
});

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [globeTriggerRef, shouldLoadGlobe] = useNearViewport({
    rootMargin: "450px 0px",
    once: true,
  });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!formData.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!formData.subject.trim() || formData.subject.trim().length < 3) {
      nextErrors.subject = "Please enter a subject (at least 3 characters).";
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters long.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      setToast({
        type: "error",
        message: "Please fix the highlighted fields before sending.",
      });
      return;
    }

    const envKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
    const accessKey =
      envKey && envKey !== "your_web3forms_access_key_here"
        ? envKey
        : "dd6cb7d1-254d-4a64-bc1a-fa879bfc36d5";

    setIsSubmitting(true);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: `[Portfolio] ${formData.subject.trim()}`,
          message: formData.message.trim(),
          from_name: "Rajasekar RK Portfolio",
          replyto: formData.email.trim(),
          botcheck: "",
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setToast({
          type: "success",
          message: "Message Sent Successfully! I'll reply to your email soon.",
        });
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setToast({
          type: "error",
          message:
            result.message || "Something went wrong. Please try again later.",
        });
      }
    } catch {
      setToast({
        type: "error",
        message:
          "Network error while sending message. Please check your connection.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-x-clip border-t border-[#111827]/8 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <GravityLettersHeading
          eyebrow="Get In Touch"
          title="Let's Build Something Together"
          subtitle="Have a project, internship, or full-time role in mind? Send a message directly to my Gmail inbox."
        />

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Side: Interactive 3D Globe + Direct Details + Socials */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="glass-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div ref={globeTriggerRef} className="relative h-60 w-full sm:h-64">
                {shouldLoadGlobe ? (
                  <GlobeCanvas />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <div className="h-36 w-36 rounded-full border border-[#B89768]/35 bg-gradient-to-tr from-[#E6D5B8]/30 to-[#E6E8E2]/30" />
                  </div>
                )}
                <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#111827]/10 bg-[#FAF9F6]/90 px-3 py-1 text-[10px] font-medium tracking-wider text-[#6B7280]">
                  Interactive 3D Globe • Drag to explore
                </span>
              </div>

              <div className="mt-6 space-y-3.5">
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#111827]/8 bg-[#FAF9F6]/80 p-3.5 transition hover:border-[#B89768] hover:bg-white"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8C7AE] bg-[#F5EFE3] text-[#7A5C35]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Direct Gmail
                    </p>
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {personalInfo.email}
                    </p>
                  </div>
                </a>

                <a
                  href={`tel:${personalInfo.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#111827]/8 bg-[#FAF9F6]/80 p-3.5 transition hover:border-[#B89768] hover:bg-white"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4D8CE] bg-[#E6E8E2] text-[#3B483B]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Phone
                    </p>
                    <p className="text-sm font-semibold text-[#111827]">
                      {personalInfo.phone}
                    </p>
                  </div>
                </a>

                <div className="flex items-center gap-3.5 rounded-2xl border border-[#111827]/8 bg-[#FAF9F6]/80 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8C7AE] bg-[#F5EFE3] text-[#7A5C35]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Location
                    </p>
                    <p className="text-sm font-semibold text-[#111827]">
                      {personalInfo.location}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="mt-7 flex items-center justify-between border-t border-[#111827]/10 pt-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Social Profiles
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href={personalInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/80 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
                >
                  <GitHubIcon className="h-4 w-4" />
                </a>
                <a
                  href={personalInfo.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/80 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
                <a
                  href={`mailto:${personalInfo.email}`}
                  aria-label="Email"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/80 text-[#374151] transition hover:-translate-y-0.5 hover:border-[#B89768] hover:text-[#111827]"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Side: Web3Forms Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-7"
          >
            <h3 className="text-2xl font-bold text-[#111827]">
              Send a Direct Message
            </h3>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Messages submitted here go straight to my personal Gmail inbox.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#374151]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    aria-invalid={!!errors.name}
                    className={`w-full rounded-xl border bg-white/85 px-4 py-3 text-base text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:ring-2 sm:text-sm ${
                      errors.name
                        ? "border-rose-500/70 focus:ring-rose-500/20"
                        : "border-[#E5E7EB] focus:border-[#B89768] focus:ring-[#B89768]/20"
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-600">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#374151]"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="you@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                    aria-invalid={!!errors.email}
                    className={`w-full rounded-xl border bg-white/85 px-4 py-3 text-base text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:ring-2 sm:text-sm ${
                      errors.email
                        ? "border-rose-500/70 focus:ring-rose-500/20"
                        : "border-[#E5E7EB] focus:border-[#B89768] focus:ring-[#B89768]/20"
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-600">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#374151]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="Full Stack Developer Opportunity / Project Inquiry"
                  value={formData.subject}
                  onChange={handleChange}
                  aria-invalid={!!errors.subject}
                  className={`w-full rounded-xl border bg-white/85 px-4 py-3 text-base text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:ring-2 sm:text-sm ${
                    errors.subject
                      ? "border-rose-500/70 focus:ring-rose-500/20"
                      : "border-[#E5E7EB] focus:border-[#B89768] focus:ring-[#B89768]/20"
                  }`}
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#374151]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder="Tell me about your project, timeline, or role..."
                  value={formData.message}
                  onChange={handleChange}
                  aria-invalid={!!errors.message}
                  className={`w-full resize-y rounded-xl border bg-white/85 px-4 py-3 text-base text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:ring-2 sm:text-sm ${
                    errors.message
                      ? "border-rose-500/70 focus:ring-rose-500/20"
                      : "border-[#E5E7EB] focus:border-[#B89768] focus:ring-[#B89768]/20"
                  }`}
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-600">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#111827] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] shadow-[0_10px_28px_rgba(17,24,39,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Animated Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            role="status"
            aria-live="polite"
            className={`fixed right-4 bottom-4 left-4 z-50 flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-xl backdrop-blur-xl sm:right-5 sm:bottom-5 sm:left-auto ${
              toast.type === "success"
                ? "border-emerald-500/30 bg-emerald-50/95 text-emerald-950"
                : "border-rose-500/30 bg-rose-50/95 text-rose-950"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            )}
            <p className="text-sm font-medium">{toast.message}</p>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
              className="ml-2 rounded-lg p-1 text-[#4B5563] transition hover:bg-black/5 hover:text-[#111827]"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
