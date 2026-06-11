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
