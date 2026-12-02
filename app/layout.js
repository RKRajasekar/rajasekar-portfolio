import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import ScrollProgress from "./components/ui/ScrollProgress";
import CursorGlow from "./components/ui/CursorGlow";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

const siteUrl = "https://rajasekar-portfolio-three.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Rajasekar RK | MERN Full Stack Developer & 3D Web Designer",
    template: "%s | Rajasekar RK",
  },
  description:
    "Interactive 3D Developer Portfolio of Rajasekar RK — MERN Full Stack Developer specializing in React.js, Next.js, Node.js, Express, MongoDB, PostgreSQL, and Three.js.",
  keywords: [
    "Rajasekar RK",
    "MERN Full Stack Developer",
    "Next.js Developer",
    "React.js Developer",
    "Three.js Portfolio",
    "Full Stack Web Developer",
    "Nagercoil",
    "Ponjesly College of Engineering",
  ],
  authors: [{ name: "Rajasekar RK", url: siteUrl }],
  creator: "Rajasekar RK",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Rajasekar RK | MERN Full Stack Developer & 3D Web Designer",
    description:
      "Explore interactive 3D visuals, full-stack MERN & Next.js projects, skills, and engineering timeline of Rajasekar RK.",
    siteName: "Rajasekar RK Portfolio",
    images: [
      {
        url: "/images/profile.png",
        width: 800,
        height: 800,
        alt: "Rajasekar RK - MERN Full Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rajasekar RK | MERN Full Stack Developer",
    description:
      "Interactive 3D Developer Portfolio featuring Next.js, React, Node.js, MongoDB, and Three.js builds.",
    images: ["/images/profile.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} dark scroll-smooth`}
    >
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="min-h-screen bg-[#050816] text-slate-100 antialiased selection:bg-[#00f5d4]/30 selection:text-[#00f5d4]">
        <ScrollProgress />
        <CursorGlow />
        {children}
      </body>
    </html>
  );
}
