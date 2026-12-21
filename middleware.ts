import { NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: ['/admin/:path*', '/admin', '/api/admin/:path*']
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public authentication endpoints only
  if (
    pathname === '/admin/login' ||
    pathname.startsWith('/admin/login/') ||
    pathname === '/api/admin/auth/login'
  ) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get('sk_admin_session')?.value;
  const looksLikeSession = sessionCookie && sessionCookie.includes('.') && sessionCookie.length >= 32;

  if (!looksLikeSession) {
    if (pathname.startsWith('/api/admin/')) {
      return NextResponse.json({ error: 'Authentication required. Please sign in to the administrator dashboard.' }, { status: 401 });
    }
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
