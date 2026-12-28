/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  // Leaderboard + game hidden: direct URL bhi home pe jaye. Wapas on karne ke liye ye block hata do.
  async redirects() {
    return ["/leaderboard", "/play", "/game-rules", "/game/:path*"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    }));
  },
};

export default nextConfig;