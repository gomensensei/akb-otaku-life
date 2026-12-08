import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = 'config/qa/history-interaction-matrix.json';
const matrix = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
if (matrix.rows.some((row) => row.id === 'H883')) throw new Error('H883 history-matrix row already exists; inspect before editing.');
if (matrix.rows.length !== 661 || matrix.counts.rows !== 661 || matrix.counts.checks !== 659 || matrix.counts.reference_study_only !== 43 || matrix.counts.code_wired_unverified !== 25 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error(`H883 history-matrix baseline drift: ${JSON.stringify(matrix.counts)}`);
}

matrix.rows.push({
  id: 'H883',
  subject: '2017渡辺麻友畢業演唱會：兩名具名曲目出演者shared owner補聯',
  year_range: '2017-10-31',
  source_ids: ['AKB15-S1782'],
  claim_ids: ['AKB15-C2398'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '直接開啟ORICON 2017-10-31 21:50同日報道，於M06「ポニーテールとシュシュ」具名歌單核對大家志津香、宮崎美穂；M07以「同上」重用同一名單。沿用既有整場畢業concert及其topic；只替兩個已有2017活動年且低於5題材floor的人年補同一個團體題材。渡辺麻友本人已有整場演唱會topic，不重複加點。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '只用同日媒體具名as-run歌單證據，新增大家志津香3/5→4/5、宮崎美穂1/5→2/5兩筆member-event／owner link；0新central event、member-year、runtime moment或playable content。M06及M07是一場演唱會家族，不拆為兩個owner topic；不將歌單擴成官方完整出演名單。',
  evidence: [
    'AKB15-S1782', 'AKB15-C2398',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2017-mayu-graduation-concert-completed-2017-10-31',
    'data/research/2026-10-25-akb-milestones/member-events.json#H883-two-underfloor-group-owners',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h883.json',
    'output/h883/h865-opportunity-scan.json',
    'docs/research/akb-2017-mayu-graduation-concert-owner-crosswalk-h883.md',
    'docs/qa/h883-mayu-concert-owner-static-acceptance.md',
    'https://www.oricon.co.jp/news/2099912/full/',
  ],
  known_member_year_rows_reconciled: 2,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 2,
  canonical_identity_matches: 2,
  owner_assignments_added: 2,
  same_family_duplicates_prevented: 1,
  minimum_deficit_slots_reduced: 2,
  preferred_deficit_slots_reduced: 2,
  floor_crossings: [],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  validation_status: 'H883 reconciler write and read-only rerun passed; H865 effective owner-topic union recomputed against 1,413 currently known rows. Static research accounting only; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation was run.',
  validation_diff: 'docs/qa/h883-mayu-concert-owner-static-acceptance.md',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.length - 2) throw new Error(`H883 matrix count mismatch: ${matrix.counts.rows}/${matrix.counts.checks}/${matrix.rows.length}`);
matrix.date = '2026-11-30';
fs.writeFileSync(path.join(root, file), JSON.stringify(matrix, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ rows: matrix.counts.rows, checks: matrix.counts.checks, reference_study_only: matrix.counts.reference_study_only, code_wired_unverified: matrix.counts.code_wired_unverified, runtime_verified_contracts: matrix.counts.runtime_verified_contracts }, null, 2));
