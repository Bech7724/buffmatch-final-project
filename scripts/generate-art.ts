import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import path from 'node:path';
import { validateCatalog } from '../lib/catalog';
import { decodeGeneratedPng } from '../lib/image';
import type { Club } from '../lib/ranking';
import { artPrompt, IMAGE_SIZE, PROMPT_VERSION } from './art-prompts';

// Run manually: one club (--club=<id>) or every club still missing art (--all), one request at a time.
// Never put student text in art prompts. Existing files are never overwritten.
async function generate(club: Club, key: string, overwrite: boolean): Promise<string> {
  const prompt = artPrompt(club);
  const base = process.env.CLASS_IMAGE_BASE_URL || 'http://dobolyi.com:9006/v1';
  const response = await fetch(`${base.replace(/\/$/, '')}/images/generations`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: 'black-forest-labs/FLUX.2-klein-4B', prompt, n: 1, size: IMAGE_SIZE, response_format: 'b64_json' }), signal: AbortSignal.timeout(90000)
  });
  if (!response.ok) throw new Error(`Image provider returned HTTP ${response.status}`);
  const png = decodeGeneratedPng(await response.json());
  const outDir = path.join(process.cwd(), 'public', 'art');
  await mkdir(outDir, { recursive: true });
  // The server returns uncompressed PNGs (~1.2 MB). WebP at quality 85 is ~20 KB with no visible difference.
  const webp = await sharp(png).webp({ quality: 85 }).toBuffer();
  const file = `${club.id}-${PROMPT_VERSION}.webp`;
  // --all never overwrites; --club=<id> is an explicit redo of one image, so it may replace that file.
  await writeFile(path.join(outDir, file), webp, { flag: overwrite ? 'w' : 'wx' });
  return `/art/${file}`;
}

async function main() {
  const all = process.argv.includes('--all');
  const id = process.argv.find(arg => arg.startsWith('--club='))?.slice('--club='.length);
  if (!all && (!id || !/^[a-z0-9-]+$/.test(id))) throw new Error('Usage: npm run generate:art -- --club=verified-club-id   or   npm run generate:art -- --all');
  const key = process.env.CLASS_API_KEY;
  if (!key) throw new Error('CLASS_API_KEY is missing; configure gitignored .env.local');
  const catalogPath = path.join(process.cwd(), 'data', 'clubs.json');
  const clubs = validateCatalog(JSON.parse(await readFile(catalogPath, 'utf8')));
  const current = (club: Club) => club.imagePath === `/art/${club.id}-${PROMPT_VERSION}.webp`;
  const targets = all ? clubs.filter(club => !current(club)) : clubs.filter(club => club.id === id);
  if (!targets.length) { console.log(all ? `Every club already has a ${PROMPT_VERSION} illustration.` : 'Unknown verified club ID'); if (!all) process.exitCode = 1; return; }
  let saved = 0; const failed: string[] = [];
  for (const [i, club] of targets.entries()) {
    const started = Date.now();
    try {
      club.imagePath = await generate(club, key, !all);
      // Save after each image so an interrupted run keeps its progress.
      await writeFile(catalogPath, JSON.stringify(clubs, null, 2) + '\n', 'utf8');
      saved++;
      console.log(`[${i + 1}/${targets.length}] saved ${club.id} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
    } catch (error) {
      failed.push(club.id);
      console.log(`[${i + 1}/${targets.length}] FAILED ${club.id}: ${error instanceof Error ? error.message : 'unknown error'}`);
    }
  }
  console.log(`Done: ${saved} saved, ${failed.length} failed${failed.length ? ` (${failed.join(', ')})` : ''}. Review the images in public/art before committing.`);
  if (failed.length) process.exitCode = 1;
}
main().catch(error => { console.error(error instanceof Error ? error.message : 'Image generation failed'); process.exitCode = 1; });
