import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const today = '2026-11-26';
const dataDir = 'data/research/2026-10-25-akb-milestones';
const readJson = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const writeJson = (p, v) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, JSON.stringify(v, null, 2) + '\n', 'utf8'); };
const sourcePath = dataDir + '/sources.json';
const eventsPath = dataDir + '/events.json';
const sources = readJson(sourcePath);
const events = readJson(eventsPath);
const rows = readJson(dataDir + '/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
const parentId = 'akb-2013-dareka-ten-site-visits-2013-03-11';
const siteEvents = events.filter((x) => x.id.startsWith('akb-2013-dareka-visit-') && x.id !== 'akb-2013-dareka-visit-photo-gallery-and-mv-archive' && x.member_names_ja?.length === 6);
const parent = events.find((x) => x.id === parentId);
const sourceIds = ['AKB15-S986', 'AKB15-S987'];
if (!parent || siteEvents.length !== 10 || parent.member_names_ja.length !== 60 || siteEvents.some((x) => x.member_identity_crosswalk)) throw new Error('Expected the 60-name parent and ten unmodified six-name visit records.');
if (matrix.research_design_notes.some((x) => x.id === 'H811')) throw new Error('H811 matrix note already exists.');
if (existsSync(resolve(root, dataDir + '/akb-2013-dareka-name-identity-crosswalk-audit-h811.json'))) throw new Error('H811 audit already exists; refusing to overwrite it.');

const exactMatches = (name) => coverage.members.filter((x) => x.name_ja === name);
const ownerRows = rows.filter((x) => siteEvents.some((event) => event.id === x.related_event_id));
const sourceRosterPairs = new Set(siteEvents.flatMap((event) => event.member_names_ja.flatMap((name) => {
  const matches = exactMatches(name);
  return matches.length === 1 ? [event.id + '|' + name + '|' + matches[0].id] : [];
})));
const badOwnerNames = ownerRows.filter((row) => {
  const match = exactMatches(row.member_name_ja);
  return match.length !== 1 || match[0].id !== row.member_id || !sourceRosterPairs.has(row.related_event_id + '|' + row.member_name_ja + '|' + row.member_id);
});
if (badOwnerNames.length) throw new Error('Existing site-visit member-event rows contain identity mismatches; preserve them and escalate separately.');
const namedSources = sources.filter((x) => sourceIds.includes(x.id));
if (namedSources.length !== 2) throw new Error('Expected both the contemporaneous ORICON and official retrospective sources.');
const archiveDir = 'output/h811/prewrite-' + today;
if (existsSync(resolve(root, archiveDir + '/manifest.json'))) throw new Error('H811 prewrite manifest already exists; refusing to overwrite the prior checkpoint.');

const archivePaths = [eventsPath, sourcePath, dataDir + '/claims.json', dataDir + '/member-events.json', 'data/research/2026-10-25-member-chronology/member-year-coverage.json', matrixPath, 'scripts/validate-r15-research.mjs', 'output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md'];
const archiveFiles = archivePaths.map((path) => {
  const target = resolve(root, path);
  if (!existsSync(target)) throw new Error('Missing prewrite input: ' + path);
  const bytes = readFileSync(target);
  const backup = resolve(root, archiveDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backup), { recursive: true });
  copyFileSync(target, backup);
  return { path, archive_name: path.replaceAll('/', '__'), bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson(archiveDir + '/manifest.json', { id: 'H811-prewrite-manifest', created_at: today, file_count: archiveFiles.length, files: archiveFiles });

const mapNames = (event, locationResolver) => {
  const entries = event.member_names_ja.map((name) => {
    const matches = exactMatches(name);
    if (matches.length > 1) throw new Error(event.id + ': ambiguous exact identity for ' + name);
    const matched = matches[0] ?? null;
    const relatedLocation = locationResolver(name);
    if (!relatedLocation) throw new Error(event.id + ': no location event for source name ' + name);
    return {
      source_name_ja: name,
      member_id: matched?.id ?? null,
      identity_status: matched ? 'unique_exact_name_match_to_existing_identity_record' : 'name_only_no_unique_existing_identity_record',
      location_event_id: relatedLocation.id,
      source_ids: relatedLocation.source_ids.filter((id) => sourceIds.includes(id)),
    };
  });
  const knownIds = entries.map((x) => x.member_id).filter(Boolean);
  if (new Set(knownIds).size !== knownIds.length) throw new Error(event.id + ': repeated canonical identity in this source roster.');
  const existing = new Set(event.member_ids);
  const mapped = new Set(knownIds);
  if (existing.size !== mapped.size || [...existing].some((id) => !mapped.has(id))) throw new Error(event.id + ': existing resolved member ID set differs from exact-name crosswalk.');
  return { schema: 'member-name-identity-crosswalk-v1', alignment: 'Use entries by source_name_ja. member_ids is the compact set of resolved IDs and is not position-aligned to member_names_ja when any source name is unresolved.', entries };
};

const childForName = (name) => {
  const matches = siteEvents.filter((event) => event.member_names_ja.includes(name));
  return matches.length === 1 ? matches[0] : null;
};
const auditRecords = [];
for (const event of [parent, ...siteEvents]) {
  const crosswalk = mapNames(event, event.id === parentId ? childForName : () => event);
  event.member_identity_crosswalk = crosswalk;
  event.member_ids_alignment = crosswalk.alignment;
  if (!event.scope_note.includes('H811')) event.scope_note += ' H811 adds an explicit source-name-to-identity crosswalk. Use member_identity_crosswalk.entries by source_name_ja; member_ids is a compact resolved-ID set, not a positional partner for the full name array when a source-named identity is unresolved.';
  auditRecords.push({
    event_id: event.id,
    source_names: event.member_names_ja.length,
    resolved_ids: crosswalk.entries.filter((x) => x.member_id).length,
    name_only_entries: crosswalk.entries.filter((x) => !x.member_id).map((x) => ({ source_name_ja: x.source_name_ja, location_event_id: x.location_event_id })),
    set_matches_existing_member_ids: true,
  });
}
const ownerGroups = new Map();
for (const row of ownerRows) {
  const key = row.related_event_id + '|' + row.member_id + '|' + row.member_name_ja;
  ownerGroups.set(key, (ownerGroups.get(key) ?? 0) + 1);
}
const duplicateOwnerGroups = [...ownerGroups].filter(([, count]) => count > 1).map(([key, count]) => {
  const [event_id, member_id, member_name_ja] = key.split('|');
  return { event_id, member_id, member_name_ja, row_count: count };
});
writeJson(eventsPath, events);

for (const source of namedSources) {
  source.retrieved_at = today;
  source.last_retrieval_attempt_at = today;
  source.current_retrieval_status = 'directly_reopened_2026-11-26';
  const line = source.id === 'AKB15-S986'
    ? ' H811 directly reopened the full contemporaneous ORICON report on 2026-11-26; it gives six named people for each of ten locations and lists the location-specific roster.'
    : ' H811 directly reopened the official project retrospective on 2026-11-26; it confirms six names per location, the ten school/community venues and four separate free theater events. Its original publication timestamp remains unknown.';
  if (!source.observed_via.includes('H811 directly reopened')) source.observed_via += line;
}
writeJson(sourcePath, sources);

const audit = {
  id: 'H811-2013-dareka-ten-location-name-identity-crosswalk',
  as_of: today,
  status: 'crosswalk_integrity_repair_not_playable',
  source_ids: sourceIds,
  parent_event_id: parentId,
  location_event_ids: siteEvents.map((x) => x.id),
  event_audits: auditRecords,
  totals: {
    event_records_with_explicit_crosswalk: auditRecords.length,
    source_name_references: auditRecords.reduce((n, x) => n + x.source_names, 0),
    resolved_identity_references: auditRecords.reduce((n, x) => n + x.resolved_ids, 0),
    name_only_references: auditRecords.reduce((n, x) => n + x.name_only_entries.length, 0),
    unique_source_names_across_ten_locations: new Set(siteEvents.flatMap((x) => x.member_names_ja)).size,
    unique_resolved_visitors: new Set(siteEvents.flatMap((x) => x.member_identity_crosswalk.entries.map((r) => r.member_id).filter(Boolean))).size,
    existing_location_owner_rows: ownerRows.length,
    owner_rows_with_exact_roster_and_identity_match: ownerRows.length - badOwnerNames.length,
    unique_owner_member_ids: new Set(ownerRows.map((x) => x.member_id)).size,
    duplicate_owner_link_groups: duplicateOwnerGroups,
    source_name_arrays_changed: false,
    member_id_sets_changed: false,
    member_event_rows_added: 0,
    member_year_rows_added: 0,
    topic_credits_added: 0,
    new_sources: 0,
    new_claims: 0,
    new_events: 0,
    playable_events_added: 0,
    acceptance_rows_added: 0,
    runtime_changed: false,
  },
  policy: 'These lists cover AKB48 Group visits; they do not convert every visitor into an AKB48 main-group member-year, and an official venue roster is not proof of any player attending. The one source-named 松井玲奈 remains name-only because the current identity registry has no unique exact-name record. Do not zip compact member_ids against all source names.',
};
writeJson(dataDir + '/akb-2013-dareka-name-identity-crosswalk-audit-h811.json', audit);

matrix.research_design_notes.push({
  id: 'H811', as_of: today, title: '2013「誰かのために」十地訪問：明示姓名與成員身份交叉表',
  status: 'data_integrity_repair_not_playable',
  artifact: 'docs/research/akb-2013-dareka-name-identity-crosswalk-audit-h811.md',
  machine_graph: dataDir + '/akb-2013-dareka-name-identity-crosswalk-audit-h811.json',
  existing_event_id: parentId, sources: sourceIds,
  sources_added: 0, claims_added: 0, events_added: 0, member_identity_crosswalks_added: auditRecords.length,
  member_event_rows_added: 0, member_year_rows_added: 0, topic_credit_rows_added: 0,
  playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false,
});
writeJson(matrixPath, matrix);

console.log(JSON.stringify({ id: 'H811', status: audit.status, roster_records: auditRecords.length, references: audit.totals.source_name_references, exact_identity_references: audit.totals.resolved_identity_references, unresolved_references: audit.totals.name_only_references, unique_resolved_visitors: audit.totals.unique_resolved_visitors, existing_owner_rows: ownerRows.length, new_topic_credits: 0, runtime_changed: false }, null, 2));
