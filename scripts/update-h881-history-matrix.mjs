import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = 'config/qa/history-interaction-matrix.json';
const matrix = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
if (matrix.rows.some((row) => row.id === 'H881')) throw new Error('H881 history-matrix row already exists; inspect before editing.');
if (matrix.rows.length !== 659 || matrix.counts.rows !== 659 || matrix.counts.checks !== 657 ||
    matrix.counts.reference_study_only !== 41 || matrix.counts.code_wired_unverified !== 25 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error(`H881 history-matrix baseline drift: ${JSON.stringify(matrix.counts)}`);
}

matrix.rows.push({
  id: 'H881',
  subject: '2014 大島優子卒業公演：同期as-run記錄與1–7期／神8 shared owners',
  year_range: '2014-06-09',
  source_ids: ['AKB15-S76', 'AKB15-S2400'],
  claim_ids: ['AKB15-C84', 'AKB15-C2396'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '官方2014-06-08公佈翌日卒業公演的計劃出演名單；6月9日21:58同期觀演報告記錄已舉行的as-run歌單及出演者。六名既有低於底線人年獲一個shared group-performance topic；大島優子本人因既有告別topic已涵蓋球場與劇場序列而不重複加點。同期報告具名六人於曲目／留言段，仍標為觀演者來源，不冒稱官方完整cast ledger。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '只新增歷史研究資料：AKB15-S2400／C2396、六筆as-run member-events及H881 owner crosswalk。共用單一2014-06-09公演family，不能把六名演出者、不同歌曲或留言各自拆成多個事件。H865有效union確認2014 priority deficit 12列／40槽降至10列／34槽，柏木由紀與峯岸みなみ跨過指定floor；known-row 775／1,413至777／1,413。沒有新moment、玩法、玩家到場或私人互動；runtime及playable matrix不變。',
  evidence: [
    'AKB15-S76', 'AKB15-S2400', 'AKB15-C84', 'AKB15-C2396',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2014-oshima-final-theater-graduation-2014-06-09',
    'data/research/2026-10-25-akb-milestones/member-events.json#H881-six-as-run-member-event-records',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h881.json',
    'output/h881/h865-opportunity-scan.json',
    'docs/research/akb-2014-oshima-graduation-final-theater-group-owner-crosswalk-h881.md',
    'docs/qa/h881-oshima-final-theater-owner-static-acceptance.md',
    'https://cdn.akb48.co.jp/news/detailpage/16454',
    'https://akb48.blog.fc2.com/blog-entry-12743.html',
  ],
  known_member_year_rows_reconciled: 6,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 34,
  canonical_identity_matches: 6,
  owner_assignments_added: 6,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 6,
  preferred_deficit_slots_reduced: 6,
  floor_crossings: ['柏木由紀 7/8→8/8', '峯岸みなみ 4/5→5/5'],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  validation_status: 'H881 deterministic source reconciler write and read-only rerun passed; H865 source-bounded annual union recomputed from 1,413 known rows. Static research and matrix accounting only; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation was run.',
  validation_diff: 'docs/qa/h881-oshima-final-theater-owner-static-acceptance.md',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.length - 2) {
  throw new Error(`H881 matrix count mismatch: ${matrix.counts.rows}/${matrix.counts.checks}/${matrix.rows.length}`);
}
matrix.date = '2026-11-30';
fs.writeFileSync(path.join(root, file), JSON.stringify(matrix, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ rows: matrix.counts.rows, checks: matrix.counts.checks, reference_study_only: matrix.counts.reference_study_only, code_wired_unverified: matrix.counts.code_wired_unverified, runtime_verified_contracts: matrix.counts.runtime_verified_contracts }, null, 2));
