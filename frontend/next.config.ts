import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Expose the Go backend URL to the browser
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080',
  },
};

export default nextConfig;
