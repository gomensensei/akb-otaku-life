import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json');
const coverage = JSON.parse(fs.readFileSync(file, 'utf8'));
const names = ['太田有紀', '小濱心音'];

for (const name of names) {
  const member = coverage.members.find((row) => row.name_ja === name);
  const year = coverage.member_years.find((row) => row.member_id === member?.id && row.year === 2022);
  if (!year || year.counted_topic_count !== 3 || year.counted_topic_ids.length !== 3 || !year.counted_topic_ids.includes('17th_generation_theater_stage_debut')) {
    throw new Error(`H478 counted-topic data is not in the expected post-apply state for ${name}.`);
  }
  if (year.required_topic_count !== 2 || year.target_is_mandatory !== false) {
    throw new Error(`H478 must preserve the existing non-mandatory two-topic reference for ${name}.`);
  }
  year.reference_topic_count = year.required_topic_count;
}

fs.writeFileSync(file, `${JSON.stringify(coverage, null, 2)}\n`, 'utf8');
console.log('Restored the two H478 2022 reference counts to their non-mandatory baseline of 2; retained three counted topics each.');
