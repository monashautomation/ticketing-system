/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@ticketing/db', '@ticketing/shared', '@monashautomation/ui'],
  images: {
    contentDispositionType: 'inline',
  },
};

export default nextConfig;
