/**
 * Projects Showcase Data
 * ----------------------
 * Add, edit, or reorder your portfolio projects here.
 * Place project preview screenshots inside `public/images/` and reference them as `/images/filename.png`.
 */

export const projects = [
  {
    id: "nextbus",
    title: "NextBus – Premium Bus & Cab Booking Platform",
    role: "Full Stack / Frontend Lead",
    category: "Full Stack Web App",
    date: "2026",
    image: "/images/nextbus.png",
    description:
      "Premium bus and cab booking platform featuring real-time route search, interactive seat selection, digital ticket booking, travel offers, and live trip tracking.",
    highlights: [
      "Dynamic route search & filtering across government and private fleets",
      "Interactive seat selection layout with instant digital ticket generation",
      "Dedicated 'My Tickets' dashboard with travel offers & live trip status",
    ],
    tags: ["Next.js", "React.js", "Material UI", "JavaScript", "Responsive UI"],
    liveUrl: "https://nextbus-eta.vercel.app/",
    githubUrl: "https://github.com/RKRajasekar",
    accent: "cyan",
  },
  {
    id: "king-barbar-shop",
    title: "King Barbar Shop – Luxury Salon Booking Platform",
    role: "Full Stack Developer",
    category: "Full Stack Web App",
    date: "2026",
    image: "/images/king_barbar_shop.png",
    description:
      "Modern, full-stack luxury barber and salon booking platform where clients explore services, browse master hairstyles, and book appointments with strict authentication.",
    highlights: [
      "Client authentication & protected reservation workflows",
      "PostgreSQL database schema powered by Prisma ORM and Express REST APIs",
      "Real-time appointment scheduling with custom date & time pickers",
    ],
    tags: ["React.js", "Node.js", "Express", "PostgreSQL", "Prisma", "Material UI"],
    liveUrl: "https://king-barbar-shop-p6zi.vercel.app/",
    githubUrl: "https://github.com/RKRajasekar/king-barbar-shop",
    accent: "purple",
  },
  {
    id: "snap-tech",
    title: "Snap Tech – Full Stack E-Commerce Platform",
    role: "MERN Stack Developer",
    category: "MERN E-Commerce",
    date: "May 2026",
    image: "/images/snap_tech.png",
    description:
      "Full-stack MERN e-commerce storefront integrating a responsive React frontend with a secure Node.js/Express backend, MongoDB product catalog, and cart management.",
    highlights: [
      "End-to-end MERN architecture (MongoDB, Express.js, React, Node.js)",
      "Secure user authentication and seamless REST API integration",
      "Dynamic product filtering, cart management, and responsive UI",
    ],
    tags: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "MUI"],
    liveUrl: "https://snaptech24.duckdns.org/",
    githubUrl: "https://github.com/RKRajasekar",
    accent: "cyan",
  },
  {
    id: "home-decor",
    title: "Interactive Home Decor E-Commerce Interface",
    role: "Frontend Developer",
    category: "Frontend UI/UX",
    date: "2025",
    image: "/images/home_decor.png",
    description:
      "Responsive furniture & home decor e-commerce interface engineered for high performance, refined typography, smooth transitions, and intuitive product discovery.",
    highlights: [
      "Modern furniture storefront with dynamic category filtering",
      "Fluid client-side routing and micro-interaction transitions",
      "Pixel-crafted responsive layout for mobile, tablet, and desktop",
    ],
    tags: ["React.js", "Tailwind CSS", "JavaScript", "HTML5", "CSS3"],
    liveUrl: "", // Leave empty or "#" if not deployed yet
    githubUrl: "https://github.com/RKRajasekar",
    accent: "purple",
  },
];
