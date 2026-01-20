/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@jibli/ui', '@jibli/sdk'],
  experimental: {
    serverComponentsExternalPackages: ['@supabase/supabase-js'],
  },
}

module.exports = nextConfig
