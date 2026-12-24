/** Every story step (src/stories.js) points at a real pin or event, in order, and fits the card. */
import { STORIES, pinForStep } from '../src/stories.js';
import { EVENT_PINS } from '../src/globe-event-pins.js';
import { events } from '../src/events.js';

let failed = 0;
const fail = (m) => {
  failed += 1;
  console.error(`FAIL: ${m}`);
};
const ids = new Set();
let steps = 0;
for (const s of STORIES) {
  if (!/^[a-z0-9-]+$/.test(s.id) || ids.has(s.id)) fail(`${s.id}: ids are unique, lower case and hyphenated`);
  ids.add(s.id);
  if (!s.title || !s.blurb || !s.icon || !['globe', 'timeline'].includes(s.on)) fail(`${s.id}: needs a title, blurb, icon and "on"`);
  if (s.steps.length < 5) fail(`${s.id}: a story has at least five steps`);
  let last = -Infinity;
  s.steps.forEach((step, i) => {
    steps += 1;
    const tag = `${s.id} step ${i + 1} (${step.at})`;
    if (!step.title || !step.text) fail(`${tag}: needs a title and text`);
    if (step.title?.length > 42) fail(`${tag}: title too long (${step.title.length})`);
    if (step.text?.length > 340) fail(`${tag}: text too long for a phone (${step.text.length})`);
    const found = s.on === 'timeline' ? events.find((e) => e.title === step.at) : pinForStep(step, EVENT_PINS);
    if (!found) return fail(`${tag}: not found`);
    const year = step.year ?? found.year;
    if (s.on === 'globe' && (year < -3000 || year > 2025)) fail(`${tag}: the globe covers 3000 BCE to 2025`);
    if (s.on === 'globe' && !(step.alt > 0.2 && step.alt < 3)) fail(`${tag}: needs a camera height`);
    if (year < last) fail(`${tag}: out of order`);
    last = year;
    return null;
  });
}
if (failed) process.exit(1);
console.log(`✓ stories: ${STORIES.length} stories, ${steps} steps, all resolve`);
