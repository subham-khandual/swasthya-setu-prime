import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
  },
};

const baseUrl = __ENV.BASE_URL || 'http://localhost:2001';

export default function () {
  const response = http.get(`${baseUrl}/`);
  check(response, {
    'API root responds successfully': (res) => res.status === 200,
  });
  sleep(1);
}
