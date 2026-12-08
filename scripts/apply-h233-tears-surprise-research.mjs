import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const batchPath = resolve(root, 'data/research/2026-10-25-akb-milestones/h233-batch.json');
const batch = JSON.parse(readFileSync(batchPath, 'utf8'));
if (batch.batch_id !== 'H233') throw new Error('Unexpected research batch identifier.');

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  group_events: 'data/research/2026-10-25-akb-milestones/events.json',
  member_events: 'data/research/2026-10-25-akb-milestones/member-events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};

function readJson(path) {
  return JSON.parse(readFileSync(resolve(root, path), 'utf8'));
}

function writeJson(path, value) {
  writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
}

const corpus = {};
for (const key of ['sources', 'claims', 'group_events', 'member_events']) {
  const existing = readJson(paths[key]);
  const additions = batch[key];
  const idSet = new Set(existing.map((row) => row.id));
  if (additions.some((row) => idSet.has(row.id))) {
    throw new Error('Refusing to duplicate ' + key + ' IDs from H233.');
  }
  if (new Set(additions.map((row) => row.id)).size !== additions.length) {
    throw new Error('Duplicate IDs inside H233 ' + key + ' batch.');
  }
  corpus[key] = existing;
}

const matrix = readJson(paths.matrix);
if (matrix.rows.some((row) => row.id === 'H233')) {
  throw new Error('Refusing to duplicate H233 matrix row.');
}
const existingSources = new Set(corpus.sources.map((row) => row.id));
const batchSources = new Set(batch.sources.map((row) => row.id));
const allSources = new Set([...existingSources, ...batchSources]);
const existingClaims = new Set(corpus.claims.map((row) => row.id));
const batchClaims = new Set(batch.claims.map((row) => row.id));
const allClaims = new Set([...existingClaims, ...batchClaims]);
for (const claim of batch.claims) {
  if (claim.source_ids.some((id) => !allSources.has(id))) {
    throw new Error('Unresolved source ID in claim ' + claim.id);
  }
}
for (const row of batch.sources) {
  if (row.claims.some((id) => !allClaims.has(id))) {
    throw new Error('Unresolved claim ID in source ' + row.id);
  }
}
for (const event of batch.group_events) {
  if (event.source_ids.some((id) => !allSources.has(id)) || event.claim_ids.some((id) => !allClaims.has(id))) {
    throw new Error('Unresolved provenance in event ' + event.id);
  }
}
for (const event of batch.member_events) {
  if (event.source_ids.some((id) => !allSources.has(id)) || event.claim_ids.some((id) => !allClaims.has(id))) {
    throw new Error('Unresolved provenance in member topic ' + event.id);
  }
}
if (batch.member_events.some((row) => row.event_date !== '2009-06-28' || row.member_year_counted !== true)) {
  throw new Error('H233 member rows must remain date-limited to the sourced 2009 event.');
}

for (const key of ['sources', 'claims', 'group_events', 'member_events']) {
  writeJson(paths[key], corpus[key].concat(batch[key]));
}
matrix.rows.push({
  id: 'H233',
  subject: '2009年《涙サプライズ！》商品與手機配信、五城市握手會、東京完成活動及劇場盤路線',
  year_range: '2009',
  claim_ids: batch.claims.map((row) => row.id),
  claim_source: paths.claims,
  research_status: 'Official product and event rules verified; Tokyo completion supported by contemporaneous report and official post-event note with differing attendance estimates; Osaka route supported only by one search-indexed attendee account whose full page timed out; Season 2 TV route is announced schedule plus current catalogue, not an as-aired log. Player location, service availability and individual access remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the June 24 product release, feature-phone distribution windows, product birthday-message bonus, five-city regular-edition schedule, theater-edition venue-specific routes, completed Tokyo event, one-person Osaka account, and Season 2 media announcement distinct. Preserve the approximately 5,000 official and 6,000 Mynavi Yomiuriland estimates without reconciling them. Do not assert Sapporo, Nagoya or Fukuoka completion; do not import the inaccessible Osaka account roster or crowd estimate; keep the twelve Tokyo names as one shared public topic and the official minimal health notice attributed. Player choices require compatible local media, ticket route, travel money, schedule/leave and actual exposure; no spend-to-affection rule, no invented odds, no private member response, and no save/replay/runtime behavior is implied.',
  evidence: [
    ...batch.sources.map((row) => paths.sources + '#' + row.id),
    ...batch.claims.map((row) => paths.claims + '#' + row.id),
    ...batch.group_events.map((row) => paths.group_events + '#' + row.id),
    ...batch.member_events.map((row) => paths.member_events + '#' + row.id),
    'docs/research/akb-2009-tears-surprise-release-and-fan-access-h233.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds 12 sources, 8 claims, 8 group-event records and 12 shared Tokyo participant topic rows. Adds no unique member-year because each named participant already has a verified 2009 member-year. Research-only; runtime, saves, replay and frozen 0.11 remain unchanged.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
writeJson(paths.matrix, matrix);

const summary = readJson(paths.summary);
const implementation = summary.implementation;
implementation.source_count = 1251;
implementation.claim_count = 1241;
implementation.early_group_event_research_rows = 1006;
implementation.early_member_event_candidates = 3720;
implementation.known_verified_member_year_records = 955;
implementation.verified_member_year_denominator = null;
implementation.history_matrix_checks = 233;
implementation.history_matrix_gap = 217;
implementation.history_matrix_partial = 16;
implementation.history_matrix_reference_study_only = 1;
implementation.current_history_matrix = { ...matrix.counts };
implementation.latest_research_batch = 'H233';
implementation.latest_batch_sources_added = 12;
implementation.latest_batch_claims_added = 8;
implementation.latest_batch_group_events_added = 8;
implementation.latest_batch_member_event_rows_added = 12;
implementation.latest_batch_new_member_years_added = 0;
implementation.latest_batch_runtime_changed = false;
implementation.latest_research_batch_note = 'H233 researches 涙サプライズ！ product editions and 2009 feature-phone release windows, birthday-message DVD bonus, five-city regular-edition schedule, theater-edition venue routes, the completed Tokyo event and its unreconciled official/press attendance estimates, one Osaka indexed attendee account, and the announced ネ申テレビ Season 2 media route. Adds 12 sources, 8 claims, 8 group events and 12 shared member topic rows; no new unique member-year. All research-only; runtime/save/replay/frozen 0.11 unchanged.';
implementation.latest = implementation.latest_research_batch_note;
implementation.h233_sources_added = 12;
implementation.h233_claims_added = 8;
implementation.h233_group_events_added = 8;
implementation.h233_member_event_rows_added = 12;
implementation.h233_new_member_years_added = 0;
implementation.h233_runtime_changed = false;
writeJson(paths.summary, summary);

console.log(JSON.stringify({
  batch: batch.batch_id,
  added: {
    sources: batch.sources.length,
    claims: batch.claims.length,
    group_events: batch.group_events.length,
    member_events: batch.member_events.length,
  },
  counts: {
    sources: 1251,
    claims: 1241,
    group_events: 1006,
    member_events: 3720,
    verified_member_years: 955,
    history_matrix: matrix.counts,
  },
}, null, 2));
