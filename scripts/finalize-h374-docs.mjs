import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const update = (file, oldText, newText) => {
  const path = resolve(root, file);
  const text = readFileSync(path, 'utf8');
  if (!text.includes(oldText)) throw new Error(`Missing expected text in ${file}: ${oldText.slice(0, 80)}`);
  writeFileSync(path, text.replace(oldText, newText), 'utf8');
};
update('PROGRESS.md', '研究validator預期**380項**', '指定研究validator **380/380 PASS**');
update('TASKS.md', '研究validator待跑；未改runtime', '指定研究validator **380/380 PASS**；未改runtime');
update('CODEX_HANDOFF.md', '指定研究validator待跑（預期380項）', '指定研究validator **380/380 PASS**');
update('DEBUG_HANDOFF.md', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — pending H374 run (expected 380 checks).', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 380 passed, 0 failed.');
update('README.md', '指定研究validator待跑（預期380項）', '指定研究validator **380/380 PASS**');
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
if (summary.latest_research_batch !== 'H374' || summary.research_validation?.passed !== 380 || summary.research_validation?.failed !== 0) throw new Error('H374 validation summary is not PASS.');
summary.latest_batch = 'H374 adds a non-mandatory, uncounted secondary-source candidate for 高橋みなみ’s 2006 POP JAM theater interview and a separate 2025 archival retrospective event; no 2006 date-specific access or runtime is established.';
summary.latest_batch_note = 'H374 adds a secondary-source, uncounted 2006 POP JAM interview candidate for 高橋みなみ and a separate 2025 retrospective group event. Exact original broadcast date, primary footage, regional access, and player viewing remain unknown; no member-year or runtime change.';
summary.latest_batch_source_note = 'S1498 is a 2025 TOWER RECORDS ONLINE announcement preserved from its search result; S1499 is a 2025 TVでた蔵 program-guide transcript preserved from its search result. Both original pages returned cache miss, and the 2006 POP JAM footage was not retrieved.';
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('Finalized H374 validation and current handoff status.');
