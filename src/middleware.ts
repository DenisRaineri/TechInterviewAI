import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify, createRemoteJWKSet } from 'jose';
import { AUTH_COOKIES } from '@/features/auth/auth-cookies';

const publicRoutes = ['/login', '/register', '/forgot-password'];
const authApiRoutes = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/confirm',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/refresh',
  '/api/health',
  '/api/dev/',
];

function getJwksUrl(): string | null {
  const region = process.env.NEXT_PUBLIC_COGNITO_REGION ?? process.env.AWS_REGION;
  const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID ?? process.env.COGNITO_USER_POOL_ID;

  if (!region || !userPoolId) return null;

  return `https://cognito-idp.${region}.amazonaws.com/${userPoolId}/.well-known/jwks.json`;
}

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJwks() {
  const url = getJwksUrl();
  if (!url) return null;
  if (!jwks) jwks = createRemoteJWKSet(new URL(url));
  return jwks;
}

async function isValidToken(token: string): Promise<boolean> {
  // Mock auth: verify locally with HS256 secret (no Cognito required)
  if (process.env.MOCK_AUTH === 'true') {
    const secret = process.env.JWT_SECRET;
    if (!secret) return false;
    try {
      await jwtVerify(token, new TextEncoder().encode(secret));
      return true;
    } catch {
      return false;
    }
  }

  const region = process.env.NEXT_PUBLIC_COGNITO_REGION ?? process.env.AWS_REGION;
  const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID ?? process.env.COGNITO_USER_POOL_ID;
  const jwksSet = getJwks();

  if (!region || !userPoolId || !jwksSet) return false;

  try {
    await jwtVerify(token, jwksSet, {
      issuer: `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`,
      algorithms: ['RS256'],
    });
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (authApiRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(AUTH_COOKIES.accessToken)?.value;
  const isAuthenticated = accessToken ? await isValidToken(accessToken) : false;

  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));
  const isDashboardRoute = pathname.startsWith('/dashboard');

  if (isDashboardRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isPublicRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (pathname === '/') {
    return NextResponse.redirect(
      new URL(isAuthenticated ? '/dashboard' : '/login', request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/login', '/register', '/forgot-password'],
};
