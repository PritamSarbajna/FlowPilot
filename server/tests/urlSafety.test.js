import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validatePublicUrl,
  resolvePublicAddresses,
} from '../src/utils/urlSafety.js';

test('validatePublicUrl rejects unsafe, local, private, or malformed URLs', async () => {
  const invalidUrls = [
    '',
    'not-a-url',
    'ftp://93.184.216.34',
    'file:///etc/passwd',
    'https://user:pass@93.184.216.34/',
    'https://93.184.216.34:8443/',
    'http://localhost/',
    'https://api.localhost/',
    'https://service.local/',
    'https://internal.internal/',
    'https://intranet/',
    'http://127.0.0.1/',
    'http://10.0.0.5/',
    'http://192.168.1.10/',
    'http://169.254.169.254/latest/meta-data/',
    'http://[::1]/',
  ];

  for (const input of invalidUrls) {
    await assert.rejects(() => validatePublicUrl(input), Error, `Expected rejection for ${input}`);
  }
});

test('validatePublicUrl accepts public IP URLs and strips fragments', async () => {
  const result = await validatePublicUrl('https://93.184.216.34/docs#intro');
  assert.equal(result.url, 'https://93.184.216.34/docs');
  assert.equal(result.hostname, '93.184.216.34');
});

test('resolvePublicAddresses blocks mapped IPv4 loopback and allows public IPv4', async () => {
  await assert.rejects(() => resolvePublicAddresses('::ffff:127.0.0.1'), /restricted IP/i);
  await assert.rejects(() => resolvePublicAddresses('172.16.0.1'), /restricted IP/i);

  const records = await resolvePublicAddresses('93.184.216.34');
  assert.deepEqual(records, [{ address: '93.184.216.34', family: 4 }]);
});
