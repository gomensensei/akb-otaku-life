import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const path = resolve(root, 'scripts/validate-r15-research.mjs');
let source = readFileSync(path, 'utf8');
const replacements = [
  ['explicitlyCounted.length === 1163', 'explicitlyCounted.length === 1183'],
  ['countedBefore2026.length === 1053', 'countedBefore2026.length === 1073'],
  ["member_name_ja === '前田敦子').length === 41", "member_name_ja === '前田敦子').length === 42"],
  ["member_name_ja === '大島優子').length === 36", "member_name_ja === '大島優子').length === 37"],
  ["member_name_ja === '板野友美').length === 35", "member_name_ja === '板野友美').length === 36"],
  ["member_name_ja === '大島麻衣').length === 11", "member_name_ja === '大島麻衣').length === 12"],
  ["member_name_ja === '柏木由紀').length === 38", "member_name_ja === '柏木由紀').length === 39"],
  ["member_name_ja === '小野恵令奈').length === 15", "member_name_ja === '小野恵令奈').length === 16"],
  ["member_name_ja === '秋元才加').length === 17", "member_name_ja === '秋元才加').length === 18"],
  ["member_name_ja === '渡辺麻友').length === 15", "member_name_ja === '渡辺麻友').length === 16"],
  ['coverage.cohorts[0].member_event_candidate_record_count === 347', 'coverage.cohorts[0].member_event_candidate_record_count === 352'],
  ['coverage.cohorts[1].member_event_candidate_record_count === 264', 'coverage.cohorts[1].member_event_candidate_record_count === 268'],
  ['coverage.cohorts[2].member_event_candidate_record_count === 147', 'coverage.cohorts[2].member_event_candidate_record_count === 149'],
  ['coverage.cohorts[3].member_event_candidate_record_count === 53', 'coverage.cohorts[3].member_event_candidate_record_count === 55'],
  ['coverage.cohorts[4].member_event_candidate_record_count === 45', 'coverage.cohorts[4].member_event_candidate_record_count === 51'],
  ['coverage.counts.source_member_event_candidate_rows === 1359', 'coverage.counts.source_member_event_candidate_rows === 1379'],
  ['coverage.counts.known_verified_member_year_records === 399', 'coverage.counts.known_verified_member_year_records === 404'],
  ['coverage.counts.member_years_below_assigned_topic_target === 237', 'coverage.counts.member_years_below_assigned_topic_target === 242'],
  ['coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 295', 'coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 299'],
  ['historyMatrix.counts.rows === 97', 'historyMatrix.counts.rows === 98'],
  ['historyMatrix.counts.checks === 96', 'historyMatrix.counts.checks === 97'],
  ['historyMatrix.counts.gap === 80', 'historyMatrix.counts.gap === 81'],
  ['member_years_below_assigned_topic_target <= 238', 'member_years_below_assigned_topic_target <= 243'],
  ['H94 coverage totals must reflect its ten topics while preserving the unknown full denominator', 'H94 historical assertions must remain compatible with later H98 additions while preserving the unknown full denominator'],
  ['H95 must add no member year while preserving its research acceptance gap', 'H95 historical assertions must remain compatible with later H98 additions while preserving the unknown full denominator'],
  ['H96/H97 must add no member-year denominator and retain the research matrix gaps', 'H96/H97/H98 must preserve an unknown full denominator and retain the research matrix gaps'],
];

for (const [before, after] of replacements) {
  if (source.includes(before)) source = source.replaceAll(before, after);
  else if (!source.includes(after)) throw new Error(`Expected validation text not found: ${before}`);
}
writeFileSync(path, source, 'utf8');
console.log(JSON.stringify({ validator: 'scripts/validate-r15-research.mjs', expectation_updates: replacements.length }, null, 2));
