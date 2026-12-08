import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const years = Array.from({ length: 22 }, (_, index) => 2005 + index);
const floorPerYear = 5;
const eventsRaw = read('data/research/2026-10-25-akb-milestones/events.json');
const events = Array.isArray(eventsRaw) ? eventsRaw : eventsRaw.events;
const momentsText = readFileSync(resolve(root, 'src/world/akb-moments-v12.ts'), 'utf8');

function classify(row) {
  const value = `${row.kind ?? ''} ${row.id ?? ''}`.toLowerCase();
  if (/handshake|ticket|lottery|admission|entry|fan.?club/.test(value)) return 'fan_access';
  if (/election|senbatsu|janken|vote|request.?hour/.test(value)) return 'selection_and_song_ranking';
  if (/theater|stage|performance|公演/.test(value)) return 'theater_and_stage';
  if (/concert|tour|live|dome|budokan|stadium|festival|expo/.test(value)) return 'concerts_and_tours';
  if (/broadcast|television|\btv\b|radio|interview|press|media|magazine|newspaper|variety/.test(value)) return 'broadcast_and_media';
  if (/graduation|withdraw|audition|member|generation|team|promotion|departure/.test(value)) return 'member_and_generation';
  if (/single|album|release|song|music|chart|sales|oricon|cd|dvd|book|photo/.test(value)) return 'music_and_products';
  if (/regional|local|visit|project|partner|prefecture|sister/.test(value)) return 'regional_and_partnerships';
  return 'other';
}

function evidenceScore(row) {
  const status = String(row.verification_status ?? '').toLowerCase();
  let score = 10;
  if (status.includes('verified') || status.includes('official')) score -= 3;
  if (status.includes('directly opened') || status.includes('directly reviewed')) score -= 2;
  if (status.includes('unknown') || status.includes('unavailable')) score += 2;
  return score;
}

function leadRowsForYear(year) {
  const byClaims = new Map();
  for (const row of events) {
    if (!row.known_since?.startsWith(`${year}-`) || !row.source_ids?.length || !row.claim_ids?.length) continue;
    const key = [...row.claim_ids].sort().join('|');
    const prior = byClaims.get(key);
    if (!prior || evidenceScore(row) < evidenceScore(prior) ||
        (evidenceScore(row) === evidenceScore(prior) && String(row.event_date).localeCompare(String(prior.event_date)) < 0)) {
      byClaims.set(key, row);
    }
  }
  return [...byClaims.values()];
}

function diversify(rows, limit) {
  const categoryOrder = [
    'music_and_products', 'selection_and_song_ranking', 'theater_and_stage',
    'concerts_and_tours', 'broadcast_and_media', 'member_and_generation',
    'fan_access', 'regional_and_partnerships', 'other',
  ];
  const buckets = new Map(categoryOrder.map((category) => [category, []]));
  for (const row of rows) buckets.get(classify(row)).push(row);
  for (const bucket of buckets.values()) bucket.sort((a, b) =>
    evidenceScore(a) - evidenceScore(b) || String(a.event_date).localeCompare(String(b.event_date)) || a.id.localeCompare(b.id));
  const picked = [];
  while (picked.length < limit) {
    let added = false;
    for (const bucket of buckets.values()) {
      const row = bucket.shift();
      if (!row) continue;
      picked.push(row);
      added = true;
      if (picked.length === limit) break;
    }
    if (!added) break;
  }
  return picked;
}

const runtimeByYear = Object.fromEntries(years.map((year) => [year, 0]));
const runtimeCandidates = [];
for (const match of momentsText.matchAll(/\{id:'([^']+)',kind:'([^']+)',available:'([0-9]{4})-[0-9]{2}-[0-9]{2}'/g)) {
  const [, id, kind, availableYear] = match;
  if (runtimeByYear[availableYear] !== undefined) runtimeByYear[availableYear] += 1;
  runtimeCandidates.push({ id, kind, available_year: Number(availableYear) });
}

const yearRows = years.map((year) => {
  const current = runtimeByYear[year];
  const filled = Math.min(floorPerYear, current);
  const gap = Math.max(0, floorPerYear - current);
  const leads = leadRowsForYear(year);
  const target2x = 2 * gap;
  const ceiling3x = 3 * gap;
  const picked = diversify(leads, ceiling3x);
  const shortfall2x = Math.max(0, target2x - picked.length);
  const shortfall3x = Math.max(0, ceiling3x - picked.length);
  return {
    year,
    runtime_moments_by_available_year: current,
    floor_slots: floorPerYear,
    filled_floor_slots: filled,
    remaining_floor_slots: gap,
    empty_runtime_year: current === 0,
    source_claim_linked_distinct_candidate_leads: leads.length,
    candidate_leads_selected_up_to_3x: picked.map((row, index) => ({
      tier: index < target2x ? 'primary_2x_pool' : 'reserve_to_3x_hard_cap',
      id: row.id,
      event_date: row.event_date,
      known_since: row.known_since,
      kind: row.kind,
      coarse_category: classify(row),
      member_names_ja: row.member_names_ja ?? [],
      claim_ids: row.claim_ids,
      source_ids: row.source_ids,
      evidence_status_excerpt: String(row.verification_status ?? '').slice(0, 240),
      existing_playability_note_excerpt: String(row.playability ?? '').slice(0, 180),
    })),
    selected_candidate_leads: picked.length,
    shortfall_vs_2x_target: shortfall2x,
    shortfall_vs_3x_hard_cap: shortfall3x,
  };
});

const kindCounts = new Map();
const eventDateCounts = Object.fromEntries(years.map((year) => [year, 0]));
const playabilityTags = { research_only_prefix: 0, implementation_prefix: 0, other_or_missing: 0 };
const categoryRows = {};
for (const row of events) {
  const kind = row.kind ?? '(missing)';
  kindCounts.set(kind, (kindCounts.get(kind) ?? 0) + 1);
  const eventYear = Number(String(row.event_date ?? '').slice(0, 4));
  if (eventDateCounts[eventYear] !== undefined) eventDateCounts[eventYear] += 1;
  const tag = String(row.playability ?? '');
  if (tag.startsWith('research_only')) playabilityTags.research_only_prefix += 1;
  else if (tag.startsWith('implemented') || tag.startsWith('playable')) playabilityTags.implementation_prefix += 1;
  else playabilityTags.other_or_missing += 1;
  const category = classify(row);
  categoryRows[category] = (categoryRows[category] ?? 0) + 1;
}

const totalGap = yearRows.reduce((sum, row) => sum + row.remaining_floor_slots, 0);
const selectedLeads = yearRows.reduce((sum, row) => sum + row.selected_candidate_leads, 0);
const shortfall2x = yearRows.reduce((sum, row) => sum + row.shortfall_vs_2x_target, 0);
const shortfall3x = yearRows.reduce((sum, row) => sum + row.shortfall_vs_3x_hard_cap, 0);
const totalFilled = yearRows.reduce((sum, row) => sum + row.filled_floor_slots, 0);
const census = {
  id: 'H573',
  as_of: '2026-11-20',
  scope: 'Current runtime moments and an existing source/claim-linked candidate reserve, grouped by player-facing availability year; no event facts promoted or sourced in this planning audit.',
  inputs: {
    group_event_file: 'data/research/2026-10-25-akb-milestones/events.json',
    active_runtime_moment_file: 'src/world/akb-moments-v12.ts',
    group_event_rows: events.length,
    runtime_moment_candidates: runtimeCandidates.length,
    event_rows_with_sources: events.filter((row) => row.source_ids?.length).length,
    event_rows_without_claim_links: events.filter((row) => !row.claim_ids?.length).length,
    distinct_kind_strings: kindCounts.size,
    rows_reusing_a_kind_string: events.length - kindCounts.size,
  },
  runtime_year_floor: {
    years: years.length,
    planning_floor_per_year: floorPerYear,
    total_floor_slots: years.length * floorPerYear,
    filled_slots_by_availability_year_capped_at_floor: totalFilled,
    residual_slots: totalGap,
    coverage_ratio: Number((totalFilled / (years.length * floorPerYear)).toFixed(4)),
    years_at_floor: yearRows.filter((row) => row.remaining_floor_slots === 0).map((row) => row.year),
    empty_years: yearRows.filter((row) => row.empty_runtime_year).map((row) => row.year),
    two_x_candidate_target: 2 * totalGap,
    three_x_hard_ceiling: 3 * totalGap,
    source_claim_linked_candidates_selected_from_existing_corpus: selectedLeads,
    shortfall_vs_two_x_target: shortfall2x,
    shortfall_vs_three_x_hard_ceiling: shortfall3x,
    explicit_search_ceiling: true,
  },
  coarse_primary_event_kind_buckets: categoryRows,
  existing_group_rows_by_event_date_year: eventDateCounts,
  existing_playability_tag_prefix_counts: playabilityTags,
  per_year: yearRows,
  interpretation: [
    'The 1,635 group-event rows are archival rows, not 1,635 distinct playable topics; 1,589 kind strings and 46 repeated kind rows show that kind is mostly descriptive rather than a normalized family key.',
    'Each row gets one rough, exclusive primary category from words in its kind/id string. This is an intake index for human triage, not a verified taxonomy or event-family deduplication.',
    'Current runtime moment candidates are counted by their actual available date, not by event year. Extra cards in one year do not fill another year’s floor.',
    'Candidate leads require a known_since year plus source and claim links, and are deduplicated only by identical claim-id sets. The selected list is a triage queue, not an approved event import; broad rows can still describe one connected arc.',
    'Only the current five-per-year planning floor is counted. Five-to-ten is a content planning band, not a verified historical denominator or a declaration that each year has exactly that many important events.',
    'Do not report this 48/110 slot ratio as overall project completeness. Member-year and normalized group-topic denominators remain unknown.',
  ],
};

if (runtimeCandidates.length !== 83 || events.length !== 1635 || totalGap !== 62 || selectedLeads > 3 * totalGap) {
  throw new Error(`H573 input drift: runtime=${runtimeCandidates.length}, group=${events.length}, gap=${totalGap}, selected=${selectedLeads}`);
}

write('data/research/2026-10-25-akb-milestones/akb-runtime-gap-and-candidate-reserve-h573.json', census);
const matrix = read('config/qa/history-interaction-matrix.json');
matrix.research_budget_checkpoints = (matrix.research_budget_checkpoints ?? []).filter((row) => row.id !== 'H573');
matrix.research_budget_checkpoints.push({
  id: 'H573',
  scope: 'Runtime annual-floor inventory and a capped source/claim-linked candidate reserve; planning only, no historical row or playable event is added.',
  report: 'docs/research/akb-runtime-gap-and-event-budget-h573.md',
  machine_inventory: 'data/research/2026-10-25-akb-milestones/akb-runtime-gap-and-candidate-reserve-h573.json',
  generator: 'scripts/build-h573-event-budget-census.mjs',
  runtime_moment_candidates: runtimeCandidates.length,
  annual_floor_slots: years.length * floorPerYear,
  floor_slots_filled_by_available_year: totalFilled,
  residual_floor_slots: totalGap,
  existing_candidate_leads_selected: selectedLeads,
  candidate_pool_2x: 2 * totalGap,
  candidate_pool_3x_hard_ceiling: 3 * totalGap,
  shortfall_vs_2x: shortfall2x,
  shortfall_vs_3x: shortfall3x,
  empty_runtime_years: census.runtime_year_floor.empty_years,
  playability_status: 'planning_and_candidate_triage_only',
  runtime_verified: false,
  validation_command: 'node scripts/validate-r15-research.mjs',
  validation_result: 'pending',
  validation_scope: 'R15 index and planning-data integrity only; not simulation tests or browser playthrough.',
});
write('config/qa/history-interaction-matrix.json', matrix);

const summary = read('output/r15-summary.json');
summary.latest_planning_checkpoint = 'H573';
summary.latest_planning_checkpoint_note = 'H573 compares the 83 active runtime moments against a 22-year five-per-year planning floor and extracts at most 3x source/claim-linked candidate leads for residual years; it is not historical/runtime completion.';
summary.h573_group_event_rows = events.length;
summary.h573_runtime_moment_candidates = runtimeCandidates.length;
summary.h573_annual_floor_slots = years.length * floorPerYear;
summary.h573_floor_slots_filled_by_available_year = totalFilled;
summary.h573_residual_floor_slots = totalGap;
summary.h573_candidate_pool_2x = 2 * totalGap;
summary.h573_candidate_pool_3x_hard_ceiling = 3 * totalGap;
summary.h573_existing_candidate_leads_selected = selectedLeads;
summary.h573_shortfall_vs_2x = shortfall2x;
summary.h573_shortfall_vs_3x = shortfall3x;
summary.h573_empty_runtime_years = census.runtime_year_floor.empty_years;
summary.h573_sources_added = 0;
summary.h573_claims_added = 0;
summary.h573_group_events_added = 0;
summary.h573_member_event_candidates_added = 0;
summary.h573_runtime_changed = false;
summary.h573_save_changed = false;
summary.h573_replay_changed = false;
summary.h573_validated = false;
summary.h573_validation_passed = null;
summary.h573_validation_failed = null;
summary.h573_validation_scope = 'R15 research-data integrity and frozen-version checks; not gameplay acceptance.';
write('output/r15-summary.json', summary);

console.log(JSON.stringify({
  id: census.id,
  group_event_rows: events.length,
  active_runtime_moment_candidates: runtimeCandidates.length,
  floor_slots: census.runtime_year_floor.total_floor_slots,
  filled_floor_slots: totalFilled,
  residual_slots: totalGap,
  two_x_target: 2 * totalGap,
  three_x_hard_ceiling: 3 * totalGap,
  existing_candidate_leads_selected: selectedLeads,
  shortfall_vs_2x: shortfall2x,
  shortfall_vs_3x: shortfall3x,
  empty_years: census.runtime_year_floor.empty_years,
  output: 'data/research/2026-10-25-akb-milestones/akb-runtime-gap-and-candidate-reserve-h573.json',
}, null, 2));
