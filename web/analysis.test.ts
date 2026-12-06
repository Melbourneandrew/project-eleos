import assert from 'node:assert/strict';
import test from 'node:test';
import { submitAnalysis } from './analysis';

void test('posts once on explicit submit and renders only the public response fields', async () => {
  let calls = 0;
  const result = await submitAnalysis('hello', (path, init) => {
    calls++;
    assert.equal(path, '/api/analyze');
    assert.equal(init?.method, 'POST');
    assert.equal(init?.body, '{"text":"hello"}');
    return Promise.resolve(Response.json({ sentiment: 'Mixed', flagged: false, private: true }));
  });
  assert.equal(calls, 1);
  assert.deepEqual(result, {
    result: '\n  "sentiment": "Mixed",\n  "flagged": false\n',
    error: '',
  });
});
void test('preserves rate-limit copy without retrying', async () => {
  const result = await submitAnalysis('x', () =>
    Promise.resolve(new Response(null, { status: 429 })),
  );
  assert.match(result.error, /request limit/);
});
void test('rejects invalid analysis and handles network or provider failures', async () => {
  for (const request of [
    () => Promise.resolve(Response.json({ sentiment: 'Other', flagged: 0 })),
    () => Promise.resolve(new Response('{')),
    () => Promise.resolve(new Response(null, { status: 503 })),
    () => Promise.reject(new Error('private')),
  ])
    assert.deepEqual(await submitAnalysis('x', request), {
      result: '',
      error: 'Analysis is temporarily unavailable.',
    });
});
