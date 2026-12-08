import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceFile = 'config/qa/content-budget-matrix.json';
const outputFile = 'output/h924/content-budget-matrix-h924.json';
const entryKey = 'latest_2006_full_year_inventory_h924';
const sourcePath = path.join(root, sourceFile);
const matrix = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
if (matrix[entryKey]) throw new Error('Refusing to replace existing H924 matrix entry.');

const entry = {
  id: 'H924',
  status: 'bounded_full_year_inventory_complete_for_currently_indexed_evidence',
  year: 2006,
  report: 'docs/research/akb-2006-full-year-inventory-h924.md',
  acceptance: 'docs/qa/h924-2006-full-year-static-acceptance.md',
  machine_inventory: 'output/h924/annual-inventory-2006-v1.json',
  postwrite_manifest: 'output/h924/postwrite-2026-12-01/manifest.json',
  verification_command: 'node scripts/audit-h924-2006-annual-inventory.mjs --verify-existing; node scripts/finalize-h924-postwrite-manifest.mjs --verify-existing',
  annual_scope: 'same_complete_calendar_year_before_and_after_2009_all_currently_indexed_member_years_individual_work_and_group_shared_topics_together',
  known_canonical_member_year_rows: 38,
  known_canonical_members: 38,
  cohort_rows: { '1期': 20, '1.5期': 1, '2期': 17 },
  dated_source_backed_member_event_rows: 368,
  member_event_rows_counted_in_current_annual_topic_ledger: 304,
  member_event_rows_preserved_but_not_counted: 64,
  member_event_source_claim_relations: '367/368; one unclaimed non-counted departure row preserved',
  member_event_rows_with_resolving_central_event_link: '367/368; one non-counted departure row has no central link',
  member_event_rows_matching_canonical_2006_year_after_identity_resolution: '351/368; 17 Team B candidate introduction records remain uncounted point-only',
  counted_member_event_owner_years_without_canonical_row: 0,
  group_event_ledger_records_with_2006_date_strings: 156,
  group_event_records_with_resolved_source_claim_relation: '141/156; 15 early rows preserve source-only raw exceptions',
  unique_member_year_topic_ids: 38,
  member_year_topic_assignments: 301,
  known_rows_meeting_nonmandatory_reference: '37/38',
  known_rows_below_reference: '1/38; 上村彩子 2/5, retain three slots without forced fill',
  h865_2006_early_cohort_underfloor: '1 row /3 slots (上村彩子)',
  h865_known_rows_meeting_reference_after_h924: '918/1413 (65.0%) unchanged; known-row lower bound only',
  known_member_year_denominator_complete: false,
  group_event_family_distinct_denominator: null,
  existing_group_runtime_event_families_h665: '17 conservative; 16 under alternate anniversary grouping; optional search pool 0; this describes runtime subset only',
  overall_completion_percent: null,
  new_runtime_cards_in_h924: 0,
  new_canonical_sources_claims_events_member_events_member_year_rows_shared_owner_links: '0/0/0/0/0/0',
  runtime_verified: false,
  annual_closeouts_2005_2026_after_h924: '20/22 full calendar years complete (2006–2025); 2026 YTD through 2026-12-01 requested separately; 2005 and full-year 2026 remain open',
  next_year: null,
  next_scope: '2026 YTD inventory through inclusive cutoff 2026-12-01; preserve full-year 2005 as a separate gap',
  note: 'H924 closes 2006 against currently indexed evidence. Reuse H900\'s four eligible Jan-Feb group-context owner credits for 宇佐美友紀 without implying personal participation. Preserve 上村彩子\'s short documented activity window and 17 Team B candidate-name rows as point-only. H665 covers 17 deduplicated runtime families, but the full 156-row group ledger has no complete family denominator; do not open redundant optional searches or claim historical completeness.',
};

const updated = { [entryKey]: entry, ...matrix };
fs.writeFileSync(sourcePath, JSON.stringify(updated, null, 2) + '\n', 'utf8');
fs.mkdirSync(path.dirname(path.join(root, outputFile)), { recursive: true });
fs.writeFileSync(path.join(root, outputFile), JSON.stringify(updated, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H924_matrix_entry_written', source: sourceFile, snapshot: outputFile, key: entryKey }, null, 2));
