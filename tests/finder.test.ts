import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFinderResponse, lexicalCandidates } from '../lib/finder';
import type { Club } from '../lib/ranking';
import catalog from '../data/clubs.json';
const c = (id: string, description: string): Club => ({ id, name: id, description, category: 'Club', interestTags: id === 'outdoor' ? ['outdoors'] : ['music'], goalTags: ['make friends'], activityTags: [], commitmentLevel: null, officialUrl: 'https://www.colorado.edu/', sourceUrl: 'https://www.colorado.edu/', lastVerifiedAt: '2026-11-29', isVerified: true, meetingDetails: null, contactEmail: null });
const clubs = [c('outdoor', 'An outdoor club for hikers.'), c('music', 'Students meet people while playing in music ensembles.')];
test('retrieval finds catalog records without inventing new clubs', () => {
  assert.equal(lexicalCandidates(clubs, 'I love hiking outdoors')[0]?.id, 'outdoor');
  assert.deepEqual(lexicalCandidates(clubs, 'I want to meet people who love the outdoors').map(c => c.id), ['outdoor']);
});
test('retrieval ignores incidental substrings and maps volunteering to service', () => {
  const accidental = { ...c('industry', 'An industry association with technical talks.'), interestTags: ['engineering'], goalTags: [] };
  const music = { ...c('choir', 'Students sing together.'), interestTags: ['music'], goalTags: [] };
  const service = { ...c('service', 'Students volunteer in the community.'), interestTags: ['service'], goalTags: ['volunteer'] };
  assert.deepEqual(lexicalCandidates([accidental, music], 'I like music and want to try something new').map(c => c.id), ['choir']);
  const partial = { ...accidental, id: 'department', name: 'Department Club', description: 'A club for departments.' };
  const art = { ...music, id: 'art', name: 'Art Club', interestTags: ['arts'] };
  assert.deepEqual(lexicalCandidates([partial, art], 'I love art').map(c => c.id), ['art']);
  assert.deepEqual(lexicalCandidates([accidental, service], 'I want to meet people through volunteering').map(c => c.id), ['service']);
});

test('starter prompts prioritize directly tagged catalog clubs over broad categories', () => {
  assert.equal(lexicalCandidates(catalog, 'I like music and want to try something new', 1)[0]?.name, 'American Choral Directors Association CU Boulder Student Chapter');
  assert.equal(lexicalCandidates(catalog, 'I want to meet people through volunteering', 1)[0]?.name, 'Circle K International');
});

test('response validation rejects fabricated and duplicate IDs', () => {
  assert.throws(() => validateFinderResponse('{"matches":[{"club_id":"fake","why_it_fits":"Test"}],"follow_up":null}', clubs), /unknown/i);
  assert.throws(() => validateFinderResponse('{"matches":[{"club_id":"outdoor","why_it_fits":"A"},{"club_id":"outdoor","why_it_fits":"B"}],"follow_up":null}', clubs), /duplicate/i);
  assert.deepEqual(validateFinderResponse('{"matches":[{"club_id":"music","why_it_fits":"You like music."}],"follow_up":null}', clubs).matches, [{ id: 'music', whyItFits: 'You like music.' }]);
});

test('an empty model result requires a meaningful clarification', () => {
  assert.throws(() => validateFinderResponse('{"matches":[],"follow_up":null}', clubs), /clarification/);
  assert.throws(() => validateFinderResponse('{"matches":[],"follow_up":"   "}', clubs), /clarification/);
  assert.equal(validateFinderResponse('{"matches":[],"follow_up":"What activity interests you?"}', clubs).followUp, 'What activity interests you?');
});
