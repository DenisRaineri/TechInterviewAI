import { describe, expect, it, beforeEach } from 'vitest';
import {
  checkRateLimit,
  getClientKey,
  isAiAction,
  resetRateLimits,
} from '@/utils/rate-limit';

describe('rate limit', () => {
  beforeEach(() => {
    resetRateLimits();
    process.env.RATE_LIMIT_MAX_REQUESTS = '3';
    process.env.RATE_LIMIT_WINDOW_MS = '60000';
    process.env.RATE_LIMIT_AI_MAX_REQUESTS = '2';
  });

  it('identifies AI actions', () => {
    expect(isAiAction('studyPlan.create')).toBe(true);
    expect(isAiAction('health.check')).toBe(false);
  });

  it('allows requests within limit', () => {
    const key = '127.0.0.1:test';
    expect(checkRateLimit(key, false).allowed).toBe(true);
    expect(checkRateLimit(key, false).allowed).toBe(true);
    expect(checkRateLimit(key, false).allowed).toBe(true);
  });

  it('blocks requests over limit', () => {
    const key = '127.0.0.1:test';
    checkRateLimit(key, false);
    checkRateLimit(key, false);
    checkRateLimit(key, false);
    const result = checkRateLimit(key, false);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('builds client key from request', () => {
    const request = new Request('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '203.0.113.1, 70.41.3.18' },
    });
    expect(getClientKey(request, 'jobs.list')).toBe('203.0.113.1:jobs.list');
  });
});
