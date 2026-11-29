import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../app/api/finder/route';

test('finder rejects malformed JSON bodies and null payloads', async () => {
  const malformed = await POST(new Request('http://localhost/api/finder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad' }));
  assert.equal(malformed.status, 400);
  const nullPayload = await POST(new Request('http://localhost/api/finder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: 'null' }));
  assert.equal(nullPayload.status, 400);
});

test('finder rejects empty requests and keeps browsing available without credentials', async () => {
  const bad = await POST(new Request('http://localhost/api/finder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: '' }) }));
  assert.equal(bad.status, 400);
  const previous = process.env.CLASS_API_KEY;
  process.env.CLASS_API_KEY = '';
  try {
    const response = await POST(new Request('http://localhost/api/finder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: 'hiking', history: [] }) }));
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.mode, 'baseline');
    assert.equal(Array.isArray(data.matches), true);
  } finally { if (previous === undefined) delete process.env.CLASS_API_KEY; else process.env.CLASS_API_KEY = previous; }
});
