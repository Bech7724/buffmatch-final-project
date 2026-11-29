import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFinderResponse, lexicalCandidates } from '../lib/finder';
import type { Club } from '../lib/ranking';
const c = (id: string, description: string): Club => ({ id, name: id, description, category: 'Club', interestTags: id === 'outdoor' ? ['outdoors'] : ['music'], goalTags: ['make friends'], activityTags: [], commitmentLevel: null, officialUrl: 'https://www.colorado.edu/', sourceUrl: 'https://www.colorado.edu/', lastVerifiedAt: '2026-11-29', isVerified: true, meetingDetails: null, contactEmail: null });
const clubs = [c('outdoor', 'An outdoor club for hikers.'), c('music', 'Students meet people while playing in music ensembles.')];
test('retrieval finds catalog records without inventing new clubs', () => {
  assert.equal(lexicalCandidates(clubs, 'I love hiking outdoors')[0]?.id, 'outdoor');
  assert.deepEqual(lexicalCandidates(clubs, 'I want to meet people who love the outdoors').map(c => c.id), ['outdoor']);
});
test('response validation rejects fabricated and duplicate IDs', () => {
  assert.throws(() => validateFinderResponse('{"matches":[{"club_id":"fake","why_it_fits":"Test"}],"follow_up":null}', clubs), /unknown/i);
  assert.throws(() => validateFinderResponse('{"matches":[{"club_id":"outdoor","why_it_fits":"A"},{"club_id":"outdoor","why_it_fits":"B"}],"follow_up":null}', clubs), /duplicate/i);
  assert.deepEqual(validateFinderResponse('{"matches":[{"club_id":"music","why_it_fits":"You like music."}],"follow_up":null}', clubs).matches, [{ id: 'music', whyItFits: 'You like music.' }]);
});
