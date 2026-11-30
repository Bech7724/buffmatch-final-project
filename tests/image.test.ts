import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeGeneratedPng } from '../lib/image';
const tinyPng = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c636000020000050001a5f645400000000049454e44ae426082', 'hex');
test('image parser accepts a PNG generation response and rejects non-images', () => {
  assert.deepEqual(decodeGeneratedPng({ data: [{ b64_json: tinyPng.toString('base64') }] }), tinyPng);
  assert.throws(() => decodeGeneratedPng({ data: [{ b64_json: Buffer.from('not an image').toString('base64') }] }), /png/i);
});

import { artState } from '../app/ClubArt';
test('art falls back to the labeled placeholder when there is no image or it fails to load', () => {
  assert.deepEqual(artState('/art/x-v1.png', false), { showImage: true, label: 'AI-generated illustration' });
  assert.deepEqual(artState('/art/x-v1.png', true), { showImage: false, label: 'Artwork placeholder' });
  assert.deepEqual(artState(null, false), { showImage: false, label: 'Artwork placeholder' });
});

import { artPrompt, ART_SUBJECTS } from '../scripts/art-prompts';
import catalog from '../data/clubs.json';
test('every club has a hand-written art subject and prompts never include club names (models render them as text)', () => {
  for (const club of catalog) {
    assert.ok(ART_SUBJECTS[club.id], `missing art subject for ${club.id}`);
    assert.ok(!artPrompt(club).includes(club.name), `prompt for ${club.id} contains the club name`);
  }
});
