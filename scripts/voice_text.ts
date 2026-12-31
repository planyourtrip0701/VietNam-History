/** Xuất lời kể của các địa điểm và hành trình thành JSON cho `scripts/build_voice.py`.  node --experimental-strip-types scripts/voice_text.ts <tệp ra> [phần/tổng] */
import { writeFileSync } from 'node:fs';
import { sentences, speakable } from '../src/core/speech.ts';
import { TOURS } from '../src/data/knowledge/tours.ts';
import { SITES } from '../src/data/sites/index.ts';
import { Kit } from '../src/kit/kit.ts';
import { siteStory, tourStory } from '../src/ui/story.ts';
import { storyHash } from './lib/hash.ts';

const [out, share = '0/1'] = process.argv.slice(2), [part, total] = share.split('/').map(Number), stories: Record<string, { hash: string; parts: string[][] }> = {};
const add = (key: string, parts: string[]) => { stories[key] = { hash: storyHash(parts), parts: parts.map((p) => sentences(p).map(speakable)) }; };
SITES.forEach((s, i) => { if (i % total !== part) return; const kit = new Kit(s.id); s.build(kit); kit.settle(s); add(s.id, siteStory(s, kit.spots)); });
if (part === 0) for (const t of TOURS) add(`tour-${t.id}`, tourStory(t));
writeFileSync(out, JSON.stringify(stories));
