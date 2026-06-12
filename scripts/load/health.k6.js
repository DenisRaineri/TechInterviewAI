import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function loadTest() {
  const response = http.get(`${BASE_URL}/api/health`);

  check(response, {
    'status is 200': (r) => r.status === 200,
    'body has success': (r) => r.json('success') === true,
  });

  sleep(1);
}
