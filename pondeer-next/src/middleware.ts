import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

export const config = {
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)',
  ],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // For now, disable server-side redirects and handle auth client-side only
  // This prevents conflicts with client-side authentication state management

  const publicRoutes = [
    '/',
    '/shop',
    '/search',
    '/login',
    '/register',
    '/product',
  ];

  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // Allow all routes to load - authentication will be handled client-side
  const response = NextResponse.next();

  // Check if there's a valid token and add user info to headers if present
  const token = request.cookies.get('auth_token')?.value;
  if (token) {
    const payload = verifyToken(token);
    if (payload) {
      response.headers.set('X-User-Id', payload.userId);
      response.headers.set('X-User-Email', payload.email);
      response.headers.set('X-User-Role', payload.role);
    }
  }

  return response;
}
