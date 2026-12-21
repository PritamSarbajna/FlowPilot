
import {
  safeFetchHtml,
  safeFetchResource,
} from './src/services/safeFetch.service.js';

const tests = [
  {
    name: 'HTML redirect',
    run: () => safeFetchHtml('http://example.com'),
  },
  {
    name: 'Resource redirect',
    run: () => safeFetchResource('http://example.com'),
  },
];

for (const test of tests) {
  console.log(`\n========== ${test.name} ==========`);

  try {
    const result = await test.run();

    console.log({
      url: result.url,
      status: result.status,
      result: result.result || 'HTML fetch successful',
      contentType: result.contentType,
      reason: result.reason,
    });
  } catch (error) {
    console.error('FAILED:', error.message);
  }
}
