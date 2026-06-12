import { NextResponse } from 'next/server';
import { createRequestId } from '@/utils/logger';

interface ApiMeta {
  requestId: string;
  timestamp: string;
}

interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: ApiMeta;
}

interface ApiErrorDetail {
  field?: string;
  message: string;
}

interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
  meta: ApiMeta;
}

export function getRequestId(request?: Request): string {
  return request?.headers.get('x-request-id') ?? createRequestId();
}

function buildMeta(requestId: string): ApiMeta {
  return {
    requestId,
    timestamp: new Date().toISOString(),
  };
}

export function apiSuccess<T>(data: T, requestId?: string, status = 200) {
  const id = requestId ?? createRequestId();
  const body: ApiSuccessResponse<T> = {
    success: true,
    data,
    meta: buildMeta(id),
  };

  return NextResponse.json(body, {
    status,
    headers: { 'X-Request-Id': id },
  });
}

export function apiError(
  code: string,
  message: string,
  status = 400,
  details?: ApiErrorDetail[],
  requestId?: string,
) {
  const id = requestId ?? createRequestId();
  const body: ApiErrorResponse = {
    success: false,
    error: { code, message, details },
    meta: buildMeta(id),
  };

  return NextResponse.json(body, {
    status,
    headers: { 'X-Request-Id': id },
  });
}

export function validationError(details: ApiErrorDetail[], requestId?: string) {
  return apiError('VALIDATION_ERROR', 'Payload inválido', 400, details, requestId);
}

export function unauthorizedError(message = 'Não autorizado', requestId?: string) {
  return apiError('UNAUTHORIZED', message, 401, undefined, requestId);
}

export function internalError(message = 'Erro interno do servidor', requestId?: string) {
  return apiError('INTERNAL_ERROR', message, 500, undefined, requestId);
}

export function rateLimitError(retryAfterSeconds: number, requestId?: string) {
  const id = requestId ?? createRequestId();
  const body: ApiErrorResponse = {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Limite de requisições excedido. Tente novamente em breve.',
    },
    meta: buildMeta(id),
  };

  return NextResponse.json(body, {
    status: 429,
    headers: {
      'X-Request-Id': id,
      'Retry-After': String(retryAfterSeconds),
    },
  });
}
