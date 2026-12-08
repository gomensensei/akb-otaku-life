import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const basePath = 'output/h925/content-budget-matrix-h925.json';
const prewritePath = 'output/h926/prewrite-2026-12-01/content-budget-matrix-h925.json';
const inventoryPath = 'output/h926/annual-inventory-2005-v1.json';
const outputPath = 'output/h926/content-budget-matrix-h926.json';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const planOnly = process.argv.includes('--plan-only');
const prepare = process.argv.includes('--prepare');
const verifyExisting = process.argv.includes('--verify-existing');
const refresh = process.argv.includes('--refresh-derived-output');

if (!fs.existsSync(path.join(root, inventoryPath))) throw new Error('Build H926 annual inventory first.');
const inventory = read(inventoryPath);
const base = read(basePath);

if (prepare && !fs.existsSync(path.join(root, prewritePath))) {
  fs.mkdirSync(path.dirname(path.join(root, prewritePath)), { recursive: true });
  fs.copyFileSync(path.join(root, basePath), path.join(root, prewritePath));
}
const sourceMatrix = fs.existsSync(path.join(root, prewritePath)) ? read(prewritePath) : base;
if (JSON.stringify(sourceMatrix) !== JSON.stringify(base)) throw new Error('H926 prewrite matrix snapshot no longer matches the sealed H925 matrix.');

const closeoutEntry = {
  id: 'H926',
  status: 'bounded_full_year_inventory_complete_for_currently_indexed_evidence',
  year: 2005,
  report: 'docs/research/akb-2005-full-year-inventory-h926.md',
  acceptance: 'docs/qa/h926-2005-full-year-static-acceptance.md',
  machine_inventory: inventoryPath,
  postwrite_manifest: 'output/h926/postwrite-2026-12-01/manifest.json',
  verification_command: 'node scripts/audit-h926-2005-annual-inventory.mjs --verify-existing; node scripts/finalize-h926-postwrite-manifest.mjs --verify-existing',
  annual_scope: 'same_complete_calendar_year_before_and_after_2009_all_currently_indexed_member_years_individual_work_and_group_shared_topics_together',
  known_canonical_member_year_rows: inventory.inventory_counts.canonical_member_year_rows,
  known_canonical_members: inventory.inventory_counts.unique_canonical_members,
  cohort_rows: inventory.inventory_counts.cohort_rows,
  dated_source_backed_member_event_rows: inventory.inventory_counts.source_backed_member_event_rows,
  member_event_rows_counted_in_current_annual_topic_ledger: inventory.inventory_counts.member_event_rows_counted_in_current_annual_topic_ledger,
  member_event_rows_preserved_but_not_counted: inventory.inventory_counts.member_event_rows_preserved_but_not_counted,
  member_event_source_claim_relations: `${inventory.inventory_counts.member_event_rows_with_resolved_source_claim_overlap}/${inventory.inventory_counts.source_backed_member_event_rows}`,
  member_event_rows_with_resolving_central_event_link: `${inventory.inventory_counts.member_event_rows_with_resolving_central_event_link}/${inventory.inventory_counts.source_backed_member_event_rows}`,
  group_event_ledger_records_with_2005_date_strings: inventory.inventory_counts.group_event_ledger_records_with_2005_date_strings,
  group_event_records_with_resolved_source_claim_relation: `${inventory.inventory_counts.group_event_records_with_resolved_source_claim_relation}/${inventory.inventory_counts.group_event_ledger_records_with_2005_date_strings}`,
  unique_member_year_topic_ids: inventory.inventory_counts.unique_member_year_topic_ids,
  member_year_topic_assignments: inventory.inventory_counts.member_year_topic_assignments,
  known_rows_meeting_nonmandatory_reference: `${inventory.topic_reference_summary.meeting_reference}/${inventory.topic_reference_summary.rows}`,
  known_rows_below_reference: `${inventory.topic_reference_summary.below_reference}/${inventory.topic_reference_summary.rows}; no forced follow-up`,
  h865_2005_priority_underfloor: `${inventory.priority_reference_summary.early_cohort_and_historical_kami8_rows_below_nonmandatory_reference} rows / ${inventory.priority_reference_summary.remaining_nonmandatory_topic_slots} nonmandatory topic slots`,
  h893_a1_shared_stage_season_owner_credits_reused: inventory.supplemental_evidence_note.existing_h893_a1_owner_topic_credits_in_2005,
  h899_hot_fantasy_shared_group_context_credits_reused: inventory.supplemental_evidence_note.existing_h899_hot_fantasy_shared_context_credits_in_2005,
  known_member_year_denominator_complete: false,
  group_event_family_distinct_denominator: null,
  overall_completion_percent: null,
  new_runtime_cards_in_h926: 0,
  new_canonical_sources_claims_events_member_events_member_year_rows_owner_links: '0/0/0/0/0/0/0',
  runtime_verified: false,
  annual_closeout_progress_h926: '21/22 complete-year inventory documents for 2005–2026; 2026 is separately represented by H925 scheduled-event projection through 2026-12-31, not a real as-run year closeout. In the simulation content plan, the scheduled 2026 horizon is included by the owner’s instruction.',
  next_year: null,
  next_scope: 'Shift from archive indexing to a bounded runtime integration review: select one source-verified 2005 group-history event, compare it with the existing early-years runtime cards, then wire only if frozen v0.11 and save/replay compatibility permit.',
  note: 'H926 inventories the current 2005 index only. All twenty known member-year rows are 1期; H893 and H899 overlays are reused as shared group context, never rendered as proof of individual participation. The one uncounted member-event row, the official Chronicle opening/rehearsal distinction, retrospective handshake evidence, and the A1 cross-year period remain source-bounded. Sparse 2005 member-year topic counts are preserved without fabricated follow-up.',
};

const matrix = structuredClone(sourceMatrix);
matrix.latest_2005_full_year_inventory_h926 = closeoutEntry;
matrix.latest_annual_inventory_progress_h926 = {
  scope: '2005-2026',
  completed_full_year_inventory_documents: 21,
  full_year_document_denominator: 22,
  full_year_document_rate_percent: 95.5,
  simulation_horizon_includes_2026_announced_schedule_through: '2026-12-31',
  real_world_2026_as_run_closeout_complete: false,
  official_roster_denominator_complete: false,
  story_event_family_denominator_complete: false,
  overall_game_completion_percent: null,
  note: '21/22 measures full-year research inventory documents only; H925 lets the simulation calendar run through the announced 2026 schedule by user instruction, but does not turn future announcements into real-world as-run facts.',
};

const outputFile = path.join(root, outputPath);
if (verifyExisting) {
  if (!fs.existsSync(outputFile)) throw new Error('Missing H926 matrix snapshot: ' + outputPath);
  if (JSON.stringify(read(outputPath)) !== JSON.stringify(matrix)) throw new Error('Saved H926 matrix differs from the deterministic H925-based reconstruction.');
  console.log(JSON.stringify({ status: 'read_only_reconstruction_matches_saved_matrix', output: outputPath, full_year_inventory_documents: '21/22', overall_completion_percent: null }, null, 2));
  process.exit(0);
}
if (planOnly) {
  console.log(JSON.stringify({ status: 'read_only_matrix_plan', output: outputPath, base_matrix: prewritePath, preserves_h925_snapshot: JSON.stringify(sourceMatrix) === JSON.stringify(base), full_year_inventory_documents: '21/22', modeled_2026_schedule_through: '2026-12-31', runtime_verified: false }, null, 2));
  process.exit(0);
}
if (fs.existsSync(outputFile) && !refresh) throw new Error('Refusing to overwrite ' + outputPath + '; use --refresh-derived-output for this derived snapshot.');
fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, JSON.stringify(matrix, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'derived_matrix_snapshot_written', output: outputPath, full_year_inventory_documents: '21/22', runtime_verified: false }, null, 2));
