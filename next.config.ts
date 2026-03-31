import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Allow ngrok and other tunnel domains to serve the app
  allowedDevOrigins: ['*.ngrok-free.app', '*.ngrok.io', '*.ngrok.dev'],
}

export default nextConfig
