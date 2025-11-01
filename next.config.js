/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // <--- add this line
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https://xpwdlclpsdydxpxgcfdh.supabase.co wss://xpwdlclpsdydxpxgcfdh.supabase.co;",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
