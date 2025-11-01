import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Set Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline';
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      font-src 'self' https://fonts.gstatic.com;
      img-src 'self' data: https: blob:;
      connect-src 'self' https://xpwdlclpsdydxpxgcfdh.supabase.co wss://xpwdlclpsdydxpxgcfdh.supabase.co;
    `.replace(/\s{2,}/g, ' ').trim()
  );

  return response;
}

export const config = {
  matcher: '/:path*',
};
