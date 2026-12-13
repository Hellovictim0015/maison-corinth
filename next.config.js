/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  experimental: { serverComponentsExternalPackages: ['mysql2'] },
  // Uploaded images live in ./uploads (project root), never in /public.
  // They are served through an API route under a clean /uploads/... URL.
  async rewrites() {
    return [{ source: '/uploads/:name', destination: '/api/uploads/:name' }];
  },
};
module.exports = nextConfig;
