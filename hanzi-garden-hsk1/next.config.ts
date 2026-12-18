import type { NextConfig } from 'next'

const config: NextConfig = {
  ...(process.env.GARDEN_STANDALONE === '1' ? { output: 'standalone' } : {}),
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'none'; object-src 'none'; base-uri 'none'; media-src 'self' blob:",
          },
        ],
      },
    ]
  },
}
export default config
