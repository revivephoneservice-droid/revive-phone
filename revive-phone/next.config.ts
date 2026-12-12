import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ilounge.ua',
        pathname: '/files/**',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
        pathname: '/**', // Разрешаем все пути для этого домена
      },
      {
        protocol: "https",
        hostname: "ndzgqwnoryuytaxmfotx.supabase.co",
        pathname: "/storage/v1/object/public/product-images/**",
      },
    ],
  },
  reactCompiler: true,
};

export default nextConfig;