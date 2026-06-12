interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function getConfig(isAiRoute: boolean): RateLimitConfig {
  if (isAiRoute) {
    return {
      maxRequests: Number(process.env.RATE_LIMIT_AI_MAX_REQUESTS ?? 10),
      windowMs: Number(process.env.RATE_LIMIT_AI_WINDOW_MS ?? 60_000),
    };
  }

  return {
    maxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 100),
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000),
  };
}

export function getClientKey(request: Request, action: string): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? 'unknown';
  return `${ip}:${action}`;
}

const AI_ACTIONS = new Set([
  'questions.generate',
  'interview.create',
  'jobs.analysis.create',
  'studyPlan.create',
  'interview.evaluate',
  'interview.complete',
  'resume.process',
]);

export function isAiAction(action: string): boolean {
  return AI_ACTIONS.has(action);
}

export function checkRateLimit(key: string, isAiRoute: boolean): RateLimitResult {
  const config = getConfig(isAiRoute);
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + config.windowMs });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      retryAfterSeconds: 0,
    };
  }

  if (bucket.count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }

  bucket.count++;
  return {
    allowed: true,
    remaining: config.maxRequests - bucket.count,
    retryAfterSeconds: 0,
  };
}

export function resetRateLimits(): void {
  buckets.clear();
}
