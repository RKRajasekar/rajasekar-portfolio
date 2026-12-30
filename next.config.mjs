/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["three"],
  compress: true,
  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
