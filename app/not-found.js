import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 text-center text-[#111827]">
      <div className="glass-card max-w-md rounded-3xl p-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#7A5C35]">
          Error 404
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#111827]">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
          The route you requested doesn&apos;t exist. Head back to the main portfolio to explore projects, skills, and contact details.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-[#111827] px-6 py-3 text-sm font-semibold text-[#FAF9F6] shadow-[0_8px_20px_rgba(17,24,39,0.16)] transition hover:-translate-y-0.5 hover:bg-[#1F2937]"
        >
          Back to Portfolio
        </Link>
      </div>
    </main>
  );
}
