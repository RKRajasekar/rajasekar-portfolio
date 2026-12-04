import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#050816] px-4 text-center text-slate-100">
      <div className="glass-card max-w-md rounded-3xl p-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00f5d4]">
          Error 404
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-50">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          The route you requested doesn&apos;t exist. Head back to the main portfolio to explore projects, skills, and contact details.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#00f5d4] to-sky-400 px-6 py-3 text-sm font-bold text-[#050816] shadow-[0_0_24px_rgba(0,245,212,0.3)] transition hover:-translate-y-0.5"
        >
          Back to Portfolio
        </Link>
      </div>
    </main>
  );
}
