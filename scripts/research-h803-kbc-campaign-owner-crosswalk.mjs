import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const batch = 'H803';
const date = '2026-11-26';
const dataRoot = 'data/research/2026-10-25-akb-milestones/';
const chronologyRoot = 'data/research/2026-10-25-member-chronology/';
const eventsPath = dataRoot + 'events.json';
const memberEventsPath = dataRoot + 'member-events.json';
const coveragePath = chronologyRoot + 'member-year-coverage.json';
const priorBudgetPath = chronologyRoot + 'member-year-priority-budget-h802.json';
const ownerPath = chronologyRoot + 'member-event-crosswalk-reconciliation-h803.json';
const budgetPath = chronologyRoot + 'member-year-priority-budget-h803.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const eventId = 'akb-2007-kbc-canal-city-campaign-live-index-lead';
const radioEventId = 'akb-2007-kbc-radio-festa-daimaru-public-broadcast';
const topic = 'kbc_water_green_fukuoka_campaign_2007-08-04';
const sourceIds = ['AKB15-S521', 'AKB15-S522'];
const claimIds = ['AKB15-C505', 'AKB15-C506', 'AKB15-C598'];
const rowIds = [
  'akb15-member-2007-kbc-radio-bb56fd47f677',
  'akb15-member-2007-kbc-radio-g3-watanabe-mayu',
  'akb15-member-2007-kbc-radio-d97b20b602bd',
  'akb15-member-2007-kbc-radio-b74d55ad9b06',
];
const outRoot = 'output/h803';
const preRoot = outRoot + '/prewrite-2026-11-26';
const touched = [
  'scripts/research-h803-kbc-campaign-owner-crosswalk.mjs', validatorPath,
  eventsPath, memberEventsPath, coveragePath, priorBudgetPath, matrixPath, summaryPath,
  'output/r15/research-validation.json', 'output/h802/r15-current-after-h802.json',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  'output/h802/postwrite-2026-11-26/manifest.json',
];

fs.mkdirSync(path.join(root, preRoot), { recursive: true });
const preManifestPath = preRoot + '/manifest.json';
if (!fs.existsSync(path.join(root, preManifestPath))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: sha(file) });
  }
  write(preManifestPath, { id: 'H803-prewrite', created_at: date, file_count: files.length, files });
} else {
  const pre = read(preManifestPath);
  assert(pre.id === 'H803-prewrite', 'Unexpected H803 prewrite manifest exists.');
  for (const item of pre.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && fs.statSync(archived).size === item.bytes && sha(archived) === item.sha256,
      'H803 prewrite SHA mismatch: ' + item.path);
  }
}

const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const coverage = read(coveragePath);
const priorBudget = read(priorBudgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
assert(priorBudget.id === 'H802' && priorBudget.known_member_year_rows.total_rows === 1377 &&
  priorBudget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1511 &&
  priorBudget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 2959,
  'H803 expected the sealed H802 owner budget; stop on drift.');
assert(summary.latest_research_batch === 'H802' && summary.latest_batch_member_event_rows_added === 43 &&
  matrix.research_budget_checkpoints.length === 59 && !matrix.research_budget_checkpoints.some((x) => x.id === batch) &&
  coverage.counts.known_verified_member_year_records === 1377 && coverage.counts.verified_member_year_denominator === null,
  'H803 baseline changed or is already partially applied.');
assert(memberEvents.length === 6306 && events.length === 1665 && !fs.existsSync(path.join(root, ownerPath)) &&
  !fs.existsSync(path.join(root, budgetPath)), 'H803 data counts or artifact IDs already changed.');

const campaign = events.find((x) => x.id === eventId);
const radio = events.find((x) => x.id === radioEventId);
assert(campaign && radio && campaign.event_date === '2007-08-04' && radio.event_date === '2007-08-04' &&
  campaign.member_ids.length === 12 && campaign.member_names_ja.length === 12 &&
  radio.member_ids.length === 4 && radio.member_names_ja.length === 4,
  'H803 expected the existing 12-name campaign event and four-name radio subevent.');
assert(!campaign.member_owner_topic_group && !radio.member_owner_topic_group,
  'H803 owner metadata already exists; inspect before applying.');

const rows = rowIds.map((id) => memberEvents.find((x) => x.id === id));
assert(rows.every(Boolean) && new Set(rows.map((x) => x.member_id)).size === 4 &&
  rows.every((x) => x.related_event_id === radioEventId && x.topic_group === topic && x.member_year_counted === true &&
    x.source_ids.join('|') === 'AKB15-S521|AKB15-S522' && x.claim_ids.includes('AKB15-C598')),
  'H803 expected the four existing radio-gain owner rows for the shared campaign topic.');
assert(rows.every((x) => !x.related_event_ids?.includes(eventId) && !x.claim_ids.includes('AKB15-C506')),
  'H803 crosslinks appear already applied; inspect instead of duplicating.');
const sourceRosterIds = new Set(campaign.member_ids);
assert(rows.every((x) => sourceRosterIds.has(x.member_id) && coverage.member_years.some((y) => y.member_id === x.member_id && y.year === 2007 && y.counted_topic_ids.includes(topic))),
  'The four radio guests must already be source-named campaign identities with the topic credited once to their 2007 row.');

const relatedByOwner = memberEvents.filter((x) => x.member_year_counted === true &&
  (x.related_event_id === eventId || x.related_event_ids?.includes(eventId)));
assert(relatedByOwner.length === 8 && new Set(relatedByOwner.map((x) => x.member_id)).size === 8,
  'H803 prewrite expects eight direct counted owner links on the campaign event.');
const topicOwnersBefore = memberEvents.filter((x) => x.topic_group === topic && x.member_year_counted === true);
assert(topicOwnersBefore.length === 12 && new Set(topicOwnersBefore.map((x) => x.member_id)).size === 12,
  'H803 must not add owners or duplicate the already-counted twelve-member shared topic.');

const changedRows = [];
for (const row of rows) {
  row.related_event_ids = [...new Set([...(row.related_event_ids || []), row.related_event_id, eventId])];
  row.related_event_ids.sort((a, b) => a.localeCompare(b));
  row.claim_ids = [...new Set([...row.claim_ids, 'AKB15-C506'])];
  row.claim_ids.sort((a, b) => a.localeCompare(b));
  row.scope_note += ' H803 crosswalk: the same already-counted campaign-day topic also links to the central KBC campaign event AKB15-C506; this adds no second member-year credit and does not claim a Canal City subevent cast.';
  changedRows.push(row.id);
}

campaign.member_owner_topic_group = topic;
campaign.member_owner_count = 12;
campaign.member_owner_count_basis = '12 unique existing member-year owners across this overall campaign record and its linked radio subevent; not a complete per-activity cast.';
radio.member_owner_topic_group = topic;
radio.member_owner_count = 4;
radio.member_owner_count_basis = 'Four source-named public radio guests; the broader campaign-day topic remains shared and is counted once per member-year.';

const owner = {
  schema: 1,
  id: 'H803-2007-kbc-campaign-event-crosswalk-reconciliation',
  created_at: date,
  status: 'verified_existing_shared_topic_event_link_reconciliation_research_only',
  campaign_event_id: eventId,
  radio_subevent_id: radioEventId,
  topic_group: topic,
  source_ids: sourceIds,
  claim_ids: claimIds,
  direct_campaign_owner_rows_before: 8,
  linked_unique_campaign_owners_after: 12,
  central_campaign_name_count: 12,
  radio_guest_name_count: 4,
  existing_member_event_rows_updated: changedRows.length,
  new_member_event_rows: 0,
  member_year_rows_added: 0,
  new_sources: 0,
  new_claims: 0,
  new_central_events: 0,
  new_event_families: 0,
  member_year_topic_assignments_added: 0,
  member_year_gap_reduction: { minimum: 0, preferred: 0 },
  full_member_year_denominator: null,
  unique_event_family_need: null,
  overall_completion_percentage: null,
  runtime_changed: false,
  runtime_verified: false,
  crosswalk_rows: changedRows.map((id) => {
    const row = memberEvents.find((x) => x.id === id);
    return { row_id: id, member_id: row.member_id, member_name_ja: row.member_name_ja,
      primary_event_id_preserved: row.related_event_id, related_event_ids_after: row.related_event_ids,
      claim_ids_after: row.claim_ids, topic_group: row.topic_group, member_year_counted: row.member_year_counted };
  }),
  interpretation: 'AKB15-S522 indexed contemporaneous report contains 12 source-name spellings that map to existing member IDs and a four-person radio guest segment. Four existing radio owner rows already carried the same KBC campaign-day topic; H803 adds the campaign event link and its roster claim to those rows. Twelve unique people remain one shared topic per member-year. This is a crosswalk repair, not four new events or owner credits.',
  identity_limits: ['Two additional source spellings in the 14-name overall report remain unresolved and are not mapped.',
    'Event roster is one fan-contributor report; individual assignments to each activity remain unknown except the four named radio guests.',
    'The recorded 2007 date is a one-date activity presence point, not a continuous membership interval.'],
  playability: 'research_only; optional regional-media paths may be designed from the existing event family, but there is no new runtime trigger or player attendance/access claim.',
  prewrite_manifest: preManifestPath,
  validation: { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false },
};

const budget = structuredClone(priorBudget);
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_existing_kbc_campaign_owner_crosswalk_reconciliation_research_only';
budget.sources = { ...budget.sources, kbc_campaign_owner_crosswalk_reconciliation: ownerPath };
budget.newly_added_sources = 0;
budget.newly_added_claims = 0;
budget.newly_added_events = 0;
budget.newly_added_member_event_rows = 0;
budget.newly_added_member_year_rows = 0;
budget.updated_existing_member_event_rows = changedRows.length;
budget.reused_group_events = 2;
budget.playable_events_added = 0;
budget.runtime_changed = false;
budget.next_entry = 'H803只修復KBC同日 campaign／radio 子事件的既有owner crosslink，沒有新增topic credit；下一步由有最低目標缺額且事件候選池未封閉的年份，挑一項已存在且可來源對到成員的作品或實績作topic去重。避免重開2005–2008已封閉group-event候選池。';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

const checkpoint = {
  id: batch, as_of: date,
  title: '2007 KBC campaign／radio子事件owner crosswalk reconciliation',
  scope: 'Link four already-counted radio guest owner rows to the existing 12-name campaign event and shared topic; add no new owner/topic credit.',
  report: 'docs/research/akb-2007-kbc-campaign-event-crosswalk-reconciliation-h803.md',
  qa_report: 'docs/qa/h803-report.md',
  machine_inventory: ownerPath, priority_budget: budgetPath,
  generator: 'scripts/research-h803-kbc-campaign-owner-crosswalk.mjs',
  prewrite_manifest: preManifestPath,
  event_id: eventId, linked_subevent_id: radioEventId,
  sources_added: 0, claims_added: 0, central_events_added: 0, central_events_updated: 2,
  new_event_families: 0, reused_event_families: 2,
  new_member_event_rows: 0, updated_member_event_rows: changedRows.length, new_member_year_rows: 0,
  member_year_topic_assignments_added: 0, minimum_assignment_slot_reduction: 0,
  preferred_assignment_slot_reduction: 0, playable_events_added: 0,
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  runtime_verified: false,
  validation_result: 'Pending the single permitted R15 research validator.',
};
matrix.research_budget_checkpoints.push(checkpoint);

summary.date = date;
summary.latest_research_batch = batch;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 0, claims_added: 0, group_event_records_updated: 2, group_events_added: 0,
  member_event_rows_added: 0, member_event_rows_updated: changedRows.length, member_year_rows_added: 0,
  minimum_slots_reduced: 0, preferred_slots_reduced: 0, runtime_moments_added: 0, playable_events_added: 0,
};
summary.h803 = {
  existing_member_event_rows_updated: changedRows.length, unique_existing_topic_owners: 12,
  new_member_event_rows: 0, new_member_year_rows: 0, new_sources: 0, new_claims: 0,
  new_central_events: 0, new_event_families: 0, member_year_topic_assignments_added: 0,
  minimum_assignment_slots_reduced: 0, preferred_assignment_slots_reduced: 0,
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null,
  runtime_changed: false, runtime_verified: false, playable_events_added: 0,
  validation_status: 'pending_single_permitted_R15_research_validator',
};

write(eventsPath, events);
write(memberEventsPath, memberEvents);
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);
write(summaryPath, summary);
console.log(JSON.stringify({
  id: batch, updated: { campaign_events: 2, existing_member_event_rows: changedRows.length },
  added: { sources: 0, claims: 0, central_events: 0, member_event_rows: 0, member_year_rows: 0, topic_assignments: 0 },
  unique_campaign_owners: 12, topic_group_rows_before_after: [12, memberEvents.filter((x) => x.topic_group === topic && x.member_year_counted === true).length],
  minimum_gap_delta: 0, preferred_gap_delta: 0, runtime_verified: false,
  matrix_checkpoints: matrix.research_budget_checkpoints.length,
}, null, 2));
