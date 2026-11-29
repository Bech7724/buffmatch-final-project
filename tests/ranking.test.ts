import test from 'node:test';
import assert from 'node:assert/strict';
import { rankClubs, type Club } from '../lib/ranking';

const club = (id: string, interests: string[], goals: string[] = [], activity: string[] = [], commitment: string | null = null): Club => ({
  id, name: id, description: 'A student organization.', category: 'Community',
  interestTags: interests, goalTags: goals, activityTags: activity,
  commitmentLevel: commitment, officialUrl: 'https://www.colorado.edu/test',
  sourceUrl: 'https://www.colorado.edu/test', lastVerifiedAt: '2026-11-29', isVerified: true,
  meetingDetails: null, contactEmail: null,
});

test('ranking ignores duplicate selections and never assumes unknown commitment', () => {
  const match = rankClubs([club('a', ['music'])], { interests: ['music', 'music'], goals: [], activity: null, commitment: 'low' });
  assert.equal(match[0].score, 3);
  assert.equal(match.length, 1);
});

test('ranking returns no invented matches for unrelated preferences', () => {
  assert.deepEqual(rankClubs([club('a', ['music'])], { interests: ['badminton'], goals: [], activity: null, commitment: null }), []);
});

test('ranking does not replace selected interests with goal-only clubs', () => {
  const result = rankClubs([club('outdoor', ['outdoors']), club('other', ['music'], ['make friends'])], { interests: ['outdoors'], goals: ['make friends'], activity: null, commitment: null });
  assert.deepEqual(result.map(match => match.club.id), ['outdoor']);
});

test('ranking explanation names a catalog-backed goal without awkward grammar', () => {
  const result = rankClubs([club('a', ['music'], ['Connect'])], { interests: ['music'], goals: ['Connect'], activity: null, commitment: null });
  assert.match(result[0].reason, /goal: Connect/);
  assert.doesNotMatch(result[0].reason, /goal to Connect/);
});

test('ranking rewards supported interests and goals, returns at most three, and breaks ties stably', () => {
  const result = rankClubs([
    club('z', ['music']), club('a', ['music'], ['make friends']), club('b', ['music']),
    club('irrelevant', ['sports']), club('extra', ['music']),
  ], { interests: ['music'], goals: ['make friends'], activity: null, commitment: null });
  assert.deepEqual(result.map(match => match.club.id), ['a', 'b', 'extra']);
  assert.deepEqual(result.map(match => match.score), [5, 3, 3]);
  assert.match(result[0].reason, /music/);
});
