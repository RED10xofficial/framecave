/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['shared'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'framecave-uploads.r2.cloudflarestorage.com',
      },
    ],
  },
}

module.exports = nextConfig

// Enables local dev (`next dev`) to access Cloudflare bindings via the OpenNext adapter.
const { initOpenNextCloudflareForDev } = require('@opennextjs/cloudflare')
initOpenNextCloudflareForDev()
