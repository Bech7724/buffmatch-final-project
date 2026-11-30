import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../app/api/finder/route';

test('finder keeps provider requests server-side and accepts only catalog IDs', async () => {
  const previousKey = process.env.CLASS_API_KEY;
  const previousChat = process.env.CLASS_CHAT_BASE_URL;
  const previousEmbed = process.env.CLASS_EMBED_BASE_URL;
  const previousFetch = globalThis.fetch;
  const calls: { url: string; body: any }[] = [];
  process.env.CLASS_API_KEY = 'test-only-key';
  process.env.CLASS_CHAT_BASE_URL = 'http://localhost:9011/v1';
  process.env.CLASS_EMBED_BASE_URL = 'http://localhost:9012';
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = JSON.parse(String(init?.body));
    calls.push({ url, body });
    assert.equal(init?.headers && (init.headers as Record<string, string>).Authorization, 'Bearer test-only-key');
    if (url.endsWith('/v2/embed')) return Response.json({ embeddings: { float: body.texts.map(() => [1, 0]) } });
    if (url.endsWith('/chat/completions')) return Response.json({ choices: [{ message: { content: JSON.stringify({ matches: [{ club_id: 'alpine-club-at-cu', why_it_fits: 'Matches your interest in outdoor activities.' }], follow_up: null }) } }] });
    throw new Error('Unexpected provider call');
  }) as typeof fetch;
  try {
    const response = await POST(new Request('http://localhost/api/finder', { method: 'POST', body: JSON.stringify({ message: 'I want to go hiking', preferences: { interests: ['Outdoors'], goals: ['Explore'], activities: ['Outdoor Trips','Clinics'], commitments: ['low','medium'], written: 'FICTIONAL_WRITTEN_MARKER' } }) }));
    const data = await response.json();
    assert.equal(data.mode, 'live');
    assert.equal(data.matches.length, 5);
    assert.equal(data.matches[0].id, 'alpine-club-at-cu');
    assert.equal(data.matches[0].kind, 'match');
    assert.ok(data.matches.slice(1).every((match: {kind: string}) => match.kind !== 'match'));
    assert.equal(calls.filter(call => call.body.input_type === 'document').length, 1);
    assert.equal(calls.filter(call => call.body.input_type === 'query').length, 1);
    assert.equal(calls.filter(call => call.url.includes('/chat/completions')).length, 1);
    assert.ok(calls.every(call => !call.url.includes(':9000')));
    assert.ok(calls.find(call => call.body.input_type === 'query')?.body.texts[0].includes('FICTIONAL_WRITTEN_MARKER'));
    const prompt = calls.find(call => call.url.includes('/chat/completions'))?.body.messages.at(-1).content;
    assert.match(prompt, /FICTIONAL_WRITTEN_MARKER/);
    assert.match(prompt, /Outdoor Trips, Clinics/);
  } finally {
    globalThis.fetch = previousFetch;
    for (const [key, value] of [['CLASS_API_KEY', previousKey], ['CLASS_CHAT_BASE_URL', previousChat], ['CLASS_EMBED_BASE_URL', previousEmbed]] as const) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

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
    assert.equal(data.matches.length, 5);
  } finally { if (previous === undefined) delete process.env.CLASS_API_KEY; else process.env.CLASS_API_KEY = previous; }
});


test('no exact Finder fit still returns five catalog alternatives', async () => {
  const previous = process.env.CLASS_API_KEY;
  process.env.CLASS_API_KEY = '';
  try {
    const response = await POST(new Request('http://localhost/api/finder', { method: 'POST', body: JSON.stringify({ message: 'zzzzquantumflorbing' }) }));
    const data = await response.json();
    assert.equal(data.matches.length, 5);
    assert.ok(data.matches.every((x: {kind: string}) => x.kind === 'explore'));
  } finally { if (previous === undefined) delete process.env.CLASS_API_KEY; else process.env.CLASS_API_KEY = previous; }
});
