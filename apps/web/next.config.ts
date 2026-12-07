import type { NextConfig } from 'next';
const config: NextConfig = {
  async rewrites() {
    const apiUrl = process.env.API_URL?.trim();
    if (process.env.VERCEL === '1' && !apiUrl) {
      throw new Error('Set API_URL to the deployed NestJS project URL in Vercel.');
    }
    const base = new URL(apiUrl || 'http://127.0.0.1:4000');
    if (process.env.VERCEL === '1' && base.protocol !== 'https:') {
      throw new Error('API_URL must use HTTPS on Vercel.');
    }
    return [{ source: '/api/:path*', destination: base.href.replace(/\/$/, '') + '/:path*' }];
  },
};
export default config;
