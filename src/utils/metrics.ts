let metricsEnabled = process.env.METRICS_ENABLED === 'true';

interface ApiMetricInput {
  action: string;
  durationMs: number;
  statusCode: number;
}

export function recordApiMetric(input: ApiMetricInput): void {
  if (!metricsEnabled) return;

  loggerMetric({
    namespace: 'InterviewPilot',
    metricName: 'RequestCount',
    value: 1,
    dimensions: { action: input.action },
  });

  loggerMetric({
    namespace: 'InterviewPilot',
    metricName: 'RequestDuration',
    value: input.durationMs,
    dimensions: { action: input.action },
  });

  if (input.statusCode >= 500) {
    loggerMetric({
      namespace: 'InterviewPilot',
      metricName: 'ErrorCount',
      value: 1,
      dimensions: { action: input.action },
    });
  }
}

function loggerMetric(input: {
  namespace: string;
  metricName: string;
  value: number;
  dimensions: Record<string, string>;
}) {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'metric',
      metric: input,
    }),
  );
}

export function setMetricsEnabled(enabled: boolean): void {
  metricsEnabled = enabled;
}
