import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePreferences, parseSavedIds } from '../lib/storage';
import clubs from '../data/clubs.json';

test('corrupt or stale saved IDs do not break cards or inflate the saved count', () => {
  const id = clubs[0].id;
  assert.deepEqual(parseSavedIds({}, clubs), []);
  assert.deepEqual(parseSavedIds([id, id, 'removed-club', 3], clubs), [id]);
});

test('corrupt preferences recover to safe, catalog-backed values', () => {
  const bad = parsePreferences({}, clubs);
  assert.deepEqual(bad, { interests: [], goals: [], activity: null, commitment: null, written: '' });
  const interest = clubs[0].interestTags[0];
  const goal = clubs[0].goalTags[0];
  const activity = clubs[0].activityTags[0];
  const restored = parsePreferences({ interests: [interest, interest, 'unsupported'], goals: [goal, 'unsupported'], activity, commitment: 'low', written: 'a'.repeat(501) }, clubs);
  assert.deepEqual(restored.interests, [interest]);
  assert.deepEqual(restored.goals, [goal]);
  assert.equal(restored.activity, activity);
  assert.equal(restored.commitment, null);
  assert.equal(restored.written?.length, 500);
});

test('null, arrays and primitive preferences are ignored', () => {
  for (const value of [null, [], 3, 'outdoors']) assert.deepEqual(parsePreferences(value, clubs).interests, []);
});
