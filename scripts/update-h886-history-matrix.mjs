import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = 'config/qa/history-interaction-matrix.json';
const matrix = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
if (matrix.rows.some((row) => row.id === 'H886')) throw new Error('H886 row exists; inspect before changing it.');
if (matrix.rows.length !== 664 || matrix.counts.rows !== 664 || matrix.counts.checks !== 662 || matrix.counts.reference_study_only !== 45 || matrix.counts.code_wired_unverified !== 26 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error(`H886 history-matrix baseline drift: ${JSON.stringify(matrix.counts)}`);
}
matrix.rows.push({
  id: 'H886',
  subject: '2014 AKB全国ツアー年內完結公告：小嶋陽菜具名發言owner link',
  year_range: '2014-08-18',
  source_ids: ['AKB15-S1597', 'AKB15-S1598'],
  claim_ids: ['AKB15-C1626', 'AKB15-C1627'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '沿用既有ORICON同期報道與官方巡演日程。ORICON於東京ドームAKB單獨公演報道公布餘下23處／32場、年內完成目標，並具名歸屬小嶋陽菜及高橋みなみ公開發言；官方日程只證明預定路線，不當作as-run。僅替H865仍underfloor的1期／歷代神8小嶋陽菜增加一個獨立8月公告topic。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'one candidate event family manually reviewed; two named source placements canonicalized; only Kojima receives owner credit (effective 6/8→7/8). No new source, claim, central event, member-year row or runtime moment; no floor crossed. Keep August route announcement separate from December actual completion and from future scheduled stops.',
  evidence: [
    'AKB15-S1597', 'AKB15-C1626', 'AKB15-S1598', 'AKB15-C1627',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2014-nonaka-tour-twenty-three-remaining-schedule',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h886-tour-route-kojima-d49b6f930135',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h886.json',
    'output/h886/h865-opportunity-scan.json',
    'output/h886/central-roster-opportunity-scan.json',
    'docs/research/akb-2014-tour-remaining-route-kojima-owner-h886.md',
    'docs/qa/h886-2014-tour-route-owner-static-acceptance.md',
  ],
  known_member_year_rows_reconciled: 1,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 2,
  canonical_identity_matches: 2,
  owner_assignments_added: 1,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 1,
  preferred_deficit_slots_reduced: 1,
  floor_crossings: [],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  validation_status: 'H886 owner reconciliation write/read-only rerun; H865 and H880 refreshed with H886 crosswalk included. Static research accounting only; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation was run.',
  validation_diff: 'docs/qa/h886-2014-tour-route-owner-static-acceptance.md',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.length - 2) throw new Error('H886 history-matrix counters disagree with row list.');
matrix.date = '2026-11-30';
fs.writeFileSync(path.join(root, file), `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ rows: matrix.counts.rows, checks: matrix.counts.checks, referenceStudyOnly: matrix.counts.reference_study_only, codeWired: matrix.counts.code_wired_unverified, runtimeVerified: matrix.counts.runtime_verified_contracts }, null, 2));
