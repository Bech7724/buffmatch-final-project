import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { validateCatalog } from '../lib/catalog';
import { decodeGeneratedPng } from '../lib/image';

// Run manually for ONE verified club at a time. Never put student text in art prompts.
async function main() {
  const id = process.argv.find(arg => arg.startsWith('--club='))?.slice('--club='.length);
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error('Usage: npm run generate:art -- --club=verified-club-id');
  const key = process.env.CLASS_API_KEY;
  if (!key) throw new Error('CLASS_API_KEY is missing; configure gitignored .env.local');
  const catalogPath = path.join(process.cwd(), 'data', 'clubs.json');
  const clubs = validateCatalog(JSON.parse(await readFile(catalogPath, 'utf8')));
  const club = clubs.find(entry => entry.id === id);
  if (!club) throw new Error('Unknown verified club ID');
  const asset = `/art/${id}-v1.png`;
  if (club.imagePath === asset) { console.log(`Cached illustration already recorded for ${id}`); return; }
  const prompt = `Editorial illustration for a student-created university club discovery app, square composition, warm cream background, deep charcoal lines, restrained mustard-gold and forest-green accents, cut-paper printmaking feel, no words, no logos, no CU Boulder marks. Depict the activity of a club named ${club.name}: ${club.description}. Do not depict real identifiable people.`;
  const base = process.env.CLASS_IMAGE_BASE_URL || 'http://dobolyi.com:9006/v1';
  const response = await fetch(`${base.replace(/\/$/, '')}/images/generations`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: 'black-forest-labs/FLUX.2-klein-4B', prompt, n: 1, size: '512x512', response_format: 'b64_json' }), signal: AbortSignal.timeout(90000)
  });
  if (!response.ok) throw new Error(`Image provider returned HTTP ${response.status}`);
  const png = decodeGeneratedPng(await response.json());
  const outDir = path.join(process.cwd(), 'public', 'art');
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, `${id}-v1.png`), png, { flag: 'wx' });
  club.imagePath = asset;
  await writeFile(catalogPath, JSON.stringify(clubs, null, 2) + '\n', 'utf8');
  console.log(`Saved AI-generated illustration for ${id}. Review it before committing.`);
}
main().catch(error => { console.error(error instanceof Error ? error.message : 'Image generation failed'); process.exitCode = 1; });
