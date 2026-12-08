import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = 'config/qa/history-interaction-matrix.json';
const matrix = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
if (matrix.rows.some((row) => row.id === 'H882')) throw new Error('H882 history-matrix row already exists; inspect before editing.');
if (matrix.rows.length !== 660 || matrix.counts.rows !== 660 || matrix.counts.checks !== 658 ||
    matrix.counts.reference_study_only !== 42 || matrix.counts.code_wired_unverified !== 25 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error(`H882 history-matrix baseline drift: ${JSON.stringify(matrix.counts)}`);
}

matrix.rows.push({
  id: 'H882',
  subject: '2016高橋みなみ卒業コンサート：同期媒體記錄與4名歷代神8 alumni shared owners',
  year_range: '2016-03-27',
  source_ids: ['AKB15-S1128', 'AKB15-S2401'],
  claim_ids: ['AKB15-C1121', 'AKB15-C2397'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '直接開啟2016-03-27同期ORICON前段報道及22:13日刊スポーツ報道。日刊スポーツ具名報道前田敦子、大島優子、板野友美、篠田麻里子參與畢業演唱會，並記錄「桜の木になろう」及17名畢業生／現役成員終曲。只把4名已有2016活動年及低於8-topic floor的歷代神8 alumni計入共享concert family；高橋みなみ的同場topic已在基礎人年表，不重複加點。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '沿用已存在2016-03-27 concert event及前田敦子既有duet candidate row，將她的as-run credit併入整場shared topic；另新增大島優子、板野友美、篠田麻里子三筆具名同期報道owner。四人各加一個2016 public-work topic，前田1/8→2/8、大島2/8→3/8、板野1/8→2/8、篠田1/8→2/8，沒有人跨floor。member-year新增0；不把「all current members」擴寫成未具名個人出演名單，亦不推玩家到場、私下感受或2016在籍。',
  evidence: [
    'AKB15-S1128', 'AKB15-S2401', 'AKB15-C1121', 'AKB15-C2397',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2016-takahashi-graduation-concert-2016-03-27',
    'data/research/2026-10-25-akb-milestones/member-events.json#H882-four-historical-kami8-owners',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h882.json',
    'output/h882/h865-opportunity-scan.json',
    'docs/research/akb-2016-takahashi-graduation-concert-alumni-owner-crosswalk-h882.md',
    'docs/qa/h882-takahashi-concert-owner-static-acceptance.md',
    'https://www.nikkansports.com/entertainment/akb48/news/1622848.html',
    'https://www.oricon.co.jp/news/2069177/',
  ],
  known_member_year_rows_reconciled: 4,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 4,
  canonical_identity_matches: 4,
  owner_assignments_added: 4,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 4,
  preferred_deficit_slots_reduced: 4,
  floor_crossings: [],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  validation_status: 'H882 deterministic source reconciler write and read-only rerun passed; H865 effective owner-topic union recomputed against 1,413 known rows. Static research accounting only; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation was run.',
  validation_diff: 'docs/qa/h882-takahashi-concert-owner-static-acceptance.md',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.length - 2) {
  throw new Error(`H882 matrix count mismatch: ${matrix.counts.rows}/${matrix.counts.checks}/${matrix.rows.length}`);
}
matrix.date = '2026-11-30';
fs.writeFileSync(path.join(root, file), JSON.stringify(matrix, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ rows: matrix.counts.rows, checks: matrix.counts.checks, reference_study_only: matrix.counts.reference_study_only, code_wired_unverified: matrix.counts.code_wired_unverified, runtime_verified_contracts: matrix.counts.runtime_verified_contracts }, null, 2));
