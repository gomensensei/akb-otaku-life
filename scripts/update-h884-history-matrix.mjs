import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = 'config/qa/history-interaction-matrix.json';
const matrix = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
if (matrix.rows.some((row) => row.id === 'H884')) throw new Error('H884 history-matrix row already exists; inspect before editing.');
if (matrix.rows.length !== 662 || matrix.counts.rows !== 662 || matrix.counts.checks !== 660 || matrix.counts.reference_study_only !== 44 || matrix.counts.code_wired_unverified !== 25 || matrix.counts.runtime_verified_contracts !== 0) throw new Error(`H884 history-matrix baseline drift: ${JSON.stringify(matrix.counts)}`);

matrix.rows.push({
  id: 'H884',
  subject: '2016高橋みなみ畢業影像發售：五名歷代神8具名出演者共享media-release owner',
  year_range: '2016-07-20',
  source_ids: ['AKB15-S91'],
  claim_ids: ['AKB15-C2399'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '直接開啟AKB48官方DVD目錄，核對2016-07-20發售、Disc 1收錄3月27日横浜演唱會、Disc 2收錄4月8日劇場畢業公演。官方產品說明具名高橋みなみ、前田敦子、大島優子、板野友美、篠田麻里子。只新增一項影像發售topic，補五個現存歷代神8 underfloor 2016人年；不將碟片或歌單拆成多項，也不推購買／觀看。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '同一官方影像商品topic新增5 owner links：高橋4/8→5/8、前田2/8→3/8、大島3/8→4/8、板野2/8→3/8、篠田2/8→3/8；沒有跨floor。新增source0、claim1、member-events5；更新既有release event 1，新增central event／member-year／runtime moment／playable event均0。',
  evidence: [
    'AKB15-S91', 'AKB15-C2399',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2016-takahashi-graduation-video-release-retrospective-2016-07-20',
    'data/research/2026-10-25-akb-milestones/member-events.json#H884-five-historical-kami8-media-release-owners',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h884.json',
    'output/h884/h865-opportunity-scan.json',
    'output/h884/central-roster-opportunity-scan.json',
    'docs/research/akb-2016-takahashi-video-release-five-owner-crosswalk-h884.md',
    'docs/qa/h884-takahashi-video-release-owner-static-acceptance.md',
    'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=310',
  ],
  known_member_year_rows_reconciled: 5,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 5,
  canonical_identity_matches: 5,
  owner_assignments_added: 5,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 5,
  preferred_deficit_slots_reduced: 5,
  floor_crossings: [],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  validation_status: 'H884 reconciler write and read-only rerun passed; H865 effective union recomputed against 1,413 known rows and H880 central-roster source index refreshed without overwriting its historical H880 artifact. Static research accounting only; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation was run.',
  validation_diff: 'docs/qa/h884-takahashi-video-release-owner-static-acceptance.md',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.length - 2) throw new Error(`H884 matrix count mismatch: ${matrix.counts.rows}/${matrix.counts.checks}/${matrix.rows.length}`);
matrix.date = '2026-11-30';
fs.writeFileSync(path.join(root, file), JSON.stringify(matrix, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ rows: matrix.counts.rows, checks: matrix.counts.checks, reference_study_only: matrix.counts.reference_study_only, code_wired_unverified: matrix.counts.code_wired_unverified, runtime_verified_contracts: matrix.counts.runtime_verified_contracts }, null, 2));
