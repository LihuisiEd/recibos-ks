import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PREFIXES = ['/_next', '/public', '/favicon.ico'];
const PUBLIC_EXACT = ['/', '/login', '/api/me'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/api')) return NextResponse.next();

  const isPublic =
    PUBLIC_EXACT.includes(pathname) ||
    PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));

  if (isPublic) return NextResponse.next();

  // Supabase pone cookies que comienzan con "sb-<project-ref>"
  const cookieNames = req.cookies.getAll().map((c) => c.name);
  const hasSession = cookieNames.some((n) => n.startsWith('sb-') || n === 'supabase-auth-token');

  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = ''; // limpio query para evitar bucles
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!.*\\.).*)'], // todo menos archivos estáticos
};
