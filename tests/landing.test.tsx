import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import BuffMatch from '../app/BuffMatch';

test('landing page communicates purpose and offers quiz and browse actions', () => {
  const html = renderToStaticMarkup(<BuffMatch clubs={[]} />);
  assert.match(html, /Find your people/);
  assert.match(html, /Find my clubs/i);
  assert.match(html, /Explore clubs/i);
  assert.match(html, /student-created/i);
});
