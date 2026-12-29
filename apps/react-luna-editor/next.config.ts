import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Next says of a page that reads a cookie that it is not to be stored, and
  // Firefox puts back nothing of what was typed in one of those.
  headers: async () => [
    {
      source: '/hydrated',
      headers: [{ key: 'Cache-Control', value: 'no-cache' }],
    },
  ],
}

export default nextConfig
