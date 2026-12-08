import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = 'config/qa/history-interaction-matrix.json';
const matrix = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
if (matrix.rows.some((row) => row.id === 'H887')) throw new Error('H887 matrix row exists; inspect instead of appending twice.');
if (matrix.rows.length !== 665 || matrix.counts.rows !== 665 || matrix.counts.checks !== 663 || matrix.counts.reference_study_only !== 46 || matrix.counts.code_wired_unverified !== 26 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error(`H887 history-matrix baseline drift: ${JSON.stringify(matrix.counts)}`);
}
matrix.rows.push({
  id: 'H887',
  subject: '2013「So long！」首次電視演出與篠田麻里子shared owner',
  year_range: '2013-01-22/2013-01-23',
  source_ids: ['AKB15-S2402', 'AKB15-S2403'],
  claim_ids: ['AKB15-C2400', 'AKB15-C2401'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '日刊スポーツ直接確認2013-01-22「火曜曲！」首次電視演出及渡辺麻友首次擔任表題曲Center；同期一位觀眾網誌列16名演出者。只把一位 underfloor 歷代神8成員篠田麻里子連至既有人年。十四個canonical person identity、渡辺麻友candidate identity及松井玲奈name-only均明示，不擴張official cast。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '新增兩個source／claim、一個group event、一筆member-event／owner link；不新增member-year row或runtime moment。篠田麻里子effective 2013 topics 7/8→8/8並跨floor；把單次電視初披露與2月20日單曲發售、1月24日Request Hour MV preview分開。同期觀眾名單不當官方完整cast或玩家看過證據。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2402',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2403',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2013-so-long-first-televised-performance',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h887-so-long-tv-shinoda-fa184c895afe',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h887.json',
    'output/h887/h865-opportunity-scan.json',
    'config/qa/content-budget-matrix.json#latest_2013_so_long_tv_performance_h887',
    'docs/research/akb-2013-so-long-first-televised-performance-h887.md',
    'docs/qa/h887-so-long-television-performance-owner-static-acceptance.md',
  ],
  known_member_year_rows_reconciled: 1,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 16,
  canonical_person_identity_matches: 14,
  candidate_identity_records: 1,
  name_only_placements: 1,
  owner_assignments_added: 1,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 1,
  floor_crossings: ['akb-person:fa184c895afe@2013'],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  validation_status: 'H887 source/claim/event/member-owner reconciliation and H865 effective union checked; static research accounting only. No build/tests/browser/gameplay/save-load/replay/R15 was run.',
  validation_diff: 'docs/qa/h887-so-long-television-performance-owner-static-acceptance.md',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.length - 2) throw new Error('H887 history-matrix counters disagree with row list.');
matrix.date = '2026-11-30';
fs.writeFileSync(path.join(root, file), `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ rows: matrix.counts.rows, checks: matrix.counts.checks, referenceStudyOnly: matrix.counts.reference_study_only, codeWired: matrix.counts.code_wired_unverified, runtimeVerified: matrix.counts.runtime_verified_contracts }, null, 2));
