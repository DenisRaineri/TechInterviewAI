import { cookies } from 'next/headers';
import { getServerEnv } from '@/lib/env';

export const AUTH_COOKIES = {
  accessToken: 'ip_access_token',
  refreshToken: 'ip_refresh_token',
  idToken: 'ip_id_token',
} as const;

export async function setAuthCookies(tokens: {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number;
}) {
  const env = getServerEnv();
  const cookieStore = await cookies();
  const isProduction = env.NODE_ENV === 'production';

  cookieStore.set(AUTH_COOKIES.accessToken, tokens.accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: tokens.expiresIn,
  });

  cookieStore.set(AUTH_COOKIES.idToken, tokens.idToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: tokens.expiresIn,
  });

  cookieStore.set(AUTH_COOKIES.refreshToken, tokens.refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: env.REFRESH_TOKEN_MAX_AGE,
  });
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIES.accessToken);
  cookieStore.delete(AUTH_COOKIES.idToken);
  cookieStore.delete(AUTH_COOKIES.refreshToken);
}

export async function getAccessTokenFromCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIES.accessToken)?.value;
}

export async function getRefreshTokenFromCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIES.refreshToken)?.value;
}
