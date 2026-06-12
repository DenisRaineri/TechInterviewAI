import { NextRequest } from 'next/server';
import { ZodError } from 'zod';
import {
  apiError,
  apiSuccess,
  getRequestId,
  internalError,
  rateLimitError,
  validationError,
} from '@/utils/api-response';
import { handleAuthError } from '@/features/auth/auth.middleware';
import { logger } from '@/utils/logger';
import { recordApiMetric } from '@/utils/metrics';
import { checkRateLimit, getClientKey, isAiAction } from '@/utils/rate-limit';

type RouteHandler = (
  request: NextRequest,
  context?: { params: Promise<Record<string, string>> },
) => Promise<Response>;

export function withApiHandler(action: string, handler: RouteHandler): RouteHandler {
  return async (request, context) => {
    const requestId = getRequestId(request);
    const start = Date.now();

    if (action !== 'health.check') {
      const rateLimit = checkRateLimit(getClientKey(request, action), isAiAction(action));
      if (!rateLimit.allowed) {
        recordApiMetric({ action, durationMs: 0, statusCode: 429 });
        return rateLimitError(rateLimit.retryAfterSeconds, requestId);
      }
    }

    try {
      const response = await handler(request, context);
      const durationMs = Date.now() - start;

      recordApiMetric({ action, durationMs, statusCode: response.status });

      logger.info(`${action} completed`, {
        requestId,
        action,
        durationMs: Date.now() - start,
        status: String(response.status),
      });

      return response;
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));

        logger.warn(`${action} validation failed`, {
          requestId,
          action,
          durationMs: Date.now() - start,
          status: '400',
        });

        return validationError(details, requestId);
      }

      const authError = handleAuthError(error);
      const durationMs = Date.now() - start;

      recordApiMetric({ action, durationMs, statusCode: authError.statusCode });

      logger.error(`${action} failed`, {
        requestId,
        action,
        durationMs: Date.now() - start,
        status: String(authError.statusCode),
        metadata: { code: authError.code },
      });

      if (authError.statusCode >= 500) {
        return internalError(authError.message, requestId);
      }

      return apiError(authError.code, authError.message, authError.statusCode, undefined, requestId);
    }
  };
}

export { apiSuccess, apiError, getRequestId };
