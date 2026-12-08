import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const file = 'config/qa/content-budget-matrix.json';
const matrix = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const key = 'latest_2013_so_long_tv_performance_h887';
if (matrix[key]) throw new Error('H887 content-budget follow-up exists; inspect it instead of writing twice.');
if (matrix.latest_annual_group_core_floor_rebase_h756?.new_year_lower_bounds?.['2013'] !== 9) throw new Error('H756 2013 baseline lower bound drifted; reconcile before applying H887.');
matrix[key] = {
  id: 'H887',
  status: 'research_only_addition_to_existing_2013_group_topic_lower_bound',
  year: 2013,
  baseline_group_topic_lower_bound: 9,
  new_distinct_source_backed_group_topic_families: 1,
  updated_group_topic_lower_bound: 10,
  planning_band: '5-10 optional group/shared topics; this sourced television premiere brings the research lower bound to the band edge, not the runtime card count.',
  event_family_id: 'akb_2013_so_long_first_televised_performance_2013_01_22',
  distinct_from: ['akb-2013-30th-single-release-catalogue', 'akb-2013-so-long-mv-preview-at-request-hour'],
  source_ids: ['AKB15-S2402', 'AKB15-S2403'],
  claim_ids: ['AKB15-C2400', 'AKB15-C2401'],
  report: 'docs/research/akb-2013-so-long-first-televised-performance-h887.md',
  owner_crosswalk: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h887.json',
  runtime_moments_added: 0,
  playable_events_added: 0,
  full_2013_event_denominator: null,
  overall_completion_percent: null,
  runtime_verified: false,
  note: 'This post-H756 addition raises a source-backed research lower bound only. Nikkansports confirms the date/program/first-center fact; a separate contemporary viewer lists sixteen names. Only 篠田麻里子 is linked as an owner in H887. The viewer roster is not an official full cast or evidence of player access/viewing.',
};
matrix.as_of = '2026-11-30';
fs.writeFileSync(path.join(root, file), `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ id: 'H887', baseline: 9, updatedLowerBound: 10, newSourceBackedFamilies: 1, runtimeMoments: 0, denominator: null }, null, 2));
