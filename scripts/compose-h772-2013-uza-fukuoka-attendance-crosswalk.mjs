import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const B = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, x) => {
  const file = path.join(root, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(x, null, 2) + '\n', 'utf8');
};
const hashBytes = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const add = (map, key, value) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(value);
};
const replaceBlock = (source, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const i = source.indexOf(start), j = source.indexOf(end);
  return i >= 0 && j >= i ? source.slice(0, i) + block + source.slice(j + end.length).replace(/^\r?\n+/, '') : block + source;
};

const sourceId = 'AKB15-S2330', claimId = 'AKB15-C2327';
const sourcePath = B + 'sources.json', claimPath = B + 'claims.json';
const eventPath = B + 'events.json', memberEventPath = B + 'member-events.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const backupRoot = 'output/h772/prewrite-2026-11-26';
const backupFiles = [sourcePath, claimPath, eventPath, memberEventPath, validatorPath,
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json',
  'output/r15-summary.json', 'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md',
  'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
if (!fs.existsSync(path.join(root, backupRoot, 'manifest.json'))) {
  const manifest = [];
  for (const rel of backupFiles) {
    const bytes = fs.readFileSync(path.join(root, rel));
    const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes);
    manifest.push({ path: rel, sha256: hashBytes(bytes), size: bytes.length });
  }
  write(backupRoot + '/manifest.json', manifest);
}

const coverage = read(C + 'member-year-coverage.json');
const targets = read(C + 'member-year-owner-target-materialization-h753.json');
const baseline = read(C + 'member-year-priority-census-h771.json');
const sources = read(sourcePath), claims = read(claimPath), events = read(eventPath), memberEvents = read(memberEventPath);
if (sources.some((x) => x.id === sourceId) || claims.some((x) => x.id === claimId)) throw new Error('H772 IDs already exist');
const maxSuffix = (rows, prefix) => Math.max(...rows.map((x) => Number(x.id.match(new RegExp(prefix + '(\\d+)$'))?.[1] || 0)));
if (maxSuffix(sources, 'S') + 1 !== 2330 || maxSuffix(claims, 'C') + 1 !== 2327) throw new Error('H772 next source/claim ID drift');

const tenSite = events.find((x) => x.id === 'akb-2013-dareka-ten-site-visits-2013-03-11');
const tenSiteTopic = '2013_03_11_dareka_tohoku_visits_shared_roster';
const tenSiteRows = memberEvents.filter((x) => x.topic_group === tenSiteTopic);
const exactNames = new Map(coverage.members.map((x) => [x.name_ja, x]));
if (!tenSite || tenSite.member_names_ja.length !== 60 || tenSite.member_ids.length !== 59 ||
    tenSiteRows.length !== 59 || tenSiteRows.some((x) => x.member_year_counted !== true)) {
  throw new Error('H772 ten-site duplicate screen no longer matches the verified source-linked roster');
}
const nameCrosswalk = tenSite.member_names_ja.map((name) => ({
  name_ja: name,
  member_id: exactNames.get(name)?.id || null,
  status: !exactNames.has(name) ? 'identity_unmapped' : exactNames.get(name).id.startsWith('akb-candidate:') ? 'candidate_identity' : 'canonical_member_id',
}));
if (nameCrosswalk.filter((x) => x.status === 'identity_unmapped').map((x) => x.name_ja).join('|') !== '松井玲奈' ||
    nameCrosswalk.filter((x) => x.status === 'canonical_member_id').length !== 58 ||
    nameCrosswalk.filter((x) => x.status === 'candidate_identity').length !== 1) {
  throw new Error('H772 exact-name crosswalk changed; do not zip the 60-name and 59-ID arrays');
}

const theater = events.find((x) => x.id === 'akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11');
if (!theater || theater.member_names_ja.length !== 28 || theater.member_ids.length !== 27 ||
    !/not a post-show cast report/i.test(theater.actual_attendance)) throw new Error('H772 theater candidate scope drift');

const fujieId = 'akb-person:e61474d7bdcf', itanoId = 'akb-person:58aae5951bd8';
const scheduledEvent = events.find((x) => x.id === 'akb-2013-uza-fukuoka-event-schedule-and-roster');
const officialSchedule = sources.find((x) => x.id === 'AKB15-S680');
if (!scheduledEvent || !officialSchedule || !scheduledEvent.member_ids.includes(fujieId) ||
    !scheduledEvent.member_ids.includes(itanoId) || scheduledEvent.member_names_ja[scheduledEvent.member_ids.indexOf(fujieId)] !== '藤江れいな' ||
    scheduledEvent.member_names_ja[scheduledEvent.member_ids.indexOf(itanoId)] !== '板野友美') {
  throw new Error('H772 UZA schedule roster identity crosswalk drift');
}
const participantRows = [fujieId, itanoId].map((id) => {
  const rows = memberEvents.filter((x) => x.related_event_id === scheduledEvent.id && x.member_id === id);
  if (rows.length !== 1 || rows[0].member_year_counted !== false) throw new Error('H772 expected one uncounted schedule-only member row for ' + id);
  return rows[0];
});

const source = {
  id: sourceId,
  title: 'Techinsight同期報道：2013-02-11「UZA」九州・マリンメッセ福岡握手会及藤江れいな公開網誌所述配對成員',
  url: 'https://news.livedoor.com/article/detail/7402059/',
  published_at: '2013-02-12T12:30:00+09:00',
  publication_date_status: 'The search index exposes the article dateline as 2013-02-12 12:30 JST; direct page open returned cache miss in this research session.',
  retrieved_at: '2026-11-26',
  source_level: 'B_contemporaneous_secondary_media_report',
  observed_via: 'Direct page open returned cache miss. Current search-index full text exposes the dated Techinsight article and attributes its account to 藤江れいな’s public 2013-02-11 blog: she was paired with 板野友美 at the UZA Fukuoka event. Together with the directly opened official AKB48 lane notice, this supports the event and this named pair only. It is not a complete post-event attendance report. The article also discusses temporary health details; those details are excluded from the gameplay claim.',
  content_sensitivity: 'public_member_work; source article includes a temporary health reference excluded from the game-facing paraphrase',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [claimId],
  retrieval_status: 'search_index_full_text_visible; direct_page_cache_miss',
};
const claim = {
  id: claimId,
  claim: 'Techinsight於2013-02-12 12:30 JST的同期報道回述2013-02-11「UZA」全国握手会在マリンメッセ福岡舉行，並引述藤江れいな當日公開網誌稱自己與板野友美配對。配合AKB48官方2月8日握手lane預告，可將藤江れいな與板野友美這一對列為有活動後同期報道支持的參與者；其餘原定成員仍只作預定名單，不推成全員出席。此claim不把文章提及的健康細節改寫成遊戲事件，也不推玩家購買、入場或握手。',
  source_ids: [sourceId, 'AKB15-S680'],
  event_date: '2013-02-11',
  known_since: '2013-02-12T12:30:00+09:00',
  date_precision: 'event day; the retrospective report date/time is 2013-02-12 12:30 JST',
  verification_status: 'official_advance_lane_notice_crosschecked_with_contemporaneous_media_report_citing_member_blog; two_named_members_only; full_roster_attendance_unknown',
  claim_type: '2013_UZA_FUKUOKA_COMPLETED_EVENT_TWO_MEMBER_PAIR_PRESENCE',
  module: 'REGIONAL_HANDSHAKE_EVENT_AND_DELAYED_FAN_REPORT',
  sensitivity: 'public_member_work; temporary health detail intentionally excluded from player-facing content',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  scope: 'Supports the completed Fukuoka event and the reported 藤江れいな・板野友美 lane pair only. The other names in the official schedule remain planned unless independently confirmed. No player attendance, CD purchase, ticket access or handshake is inferred.',
};
sources.push(source);
claims.push(claim);

scheduledEvent.source_ids = [...new Set([...(scheduledEvent.source_ids || []), sourceId])];
scheduledEvent.claim_ids = [...new Set([...(scheduledEvent.claim_ids || []), claimId])];
scheduledEvent.verification_status = 'Official advance schedule plus a contemporaneous Feb 12 report citing 藤江れいな’s Feb 11 public blog support event completion and the 板野友美・藤江れいな lane pair; no full final attendance roster is established.';
scheduledEvent.actual_attendance = 'The official 16-name list remains a planned roster. A contemporaneous report citing 藤江れいな’s same-day public blog supports this two-member lane pair only; attendance of the other scheduled names remains unconfirmed.';
scheduledEvent.scope_note = 'Separate announcement from completion: the route was announced Feb 6; the two-member completion account became available Feb 12. Do not promote the whole planned roster to confirmed attendance or infer a player visit.';

for (const row of participantRows) {
  row.source_ids = [...new Set([...(row.source_ids || []), sourceId])];
  row.claim_ids = [...new Set([...(row.claim_ids || []), claimId])];
  row.verification_status = 'Official Feb 8 schedule names this person in the Itano/Fujie lane; a contemporaneous Feb 12 report citing 藤江れいな’s Feb 11 public blog supports this named pair at the completed event. Other planned members are not confirmed by this source.';
  row.member_year_counted = true;
  row.kind = 'completed_fukuoka_uza_event_named_lane_pair_presence';
  row.participation_role = 'named in the official lane schedule and in the contemporaneous report of the completed event pair';
  row.completion_confirmation_known_since = claim.known_since;
  row.date_precision = '2013-02-11 event date; official advance notice on Feb 6, with pair-presence report dated Feb 12';
  row.scope_note = 'One shared event topic. This record confirms only the Itano/Fujie pair, not the entire 16-name planned roster, player attendance, ticket purchase or private member-player interaction.';
}
write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
write(memberEventPath, memberEvents);

const coverageById = new Map(coverage.member_years.map((x) => [x.member_id + '@' + x.year, x]));
const targetById = new Map(targets.rows.map((x) => [x.member_year_id, x]));
const owner = new Map();
for (const row of read(C + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) add(owner, row.member_id + '@' + row.year, row.moment_id);
for (const h of ['741', '743', '744', '745']) {
  const input = read(C + 'member-year-candidate-event-reconciliation-h' + h + '.json');
  for (const [i, row] of (input.credits || []).entries()) add(owner, row.member_id + '@' + row.year, row.topic_group || row.member_event_candidate_id || (row.member_event_candidate_ids || []).join('+') || `H${h}:${row.member_id}@${row.year}:${i}`);
}
for (const h of ['747','748','749','750','751','752','757','758','759','760','761','762']) {
  const input = read(C + 'member-year-owner-target-reconciliation-h' + h + '.json');
  const rows = h === '747' ? input.h747_assignments : h === '748' ? input.changed_member_years : (input['h' + h + '_member_year_topic_assignments'] || []);
  for (const [i, row] of rows.entries()) {
    const record = row.member_id ? coverageById.get(row.member_id + '@' + row.year) : coverage.member_years.find((x) => x.year === row.year && x.name_ja === row.member_name_ja);
    if (record) add(owner, record.member_id + '@' + record.year, row.topic_group_id || `H${h}:${record.member_id}@${record.year}:${i}`);
  }
}
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) owner.get(row.member_id + '@' + row.year)?.delete(topic);
for (const h of ['764','765','766','767','768','770']) {
  const input = read(C + 'member-year-overlay-rebase-h' + h + '.json');
  for (const link of input.links || []) add(owner, link.member_id + '@' + link.year, link.topic_id);
}

const calculate = () => {
  const bucketMap = new Map();
  for (const row of coverage.member_years) {
    const target = targetById.get(row.id);
    if (!target) throw new Error('Missing target: ' + row.id);
    const count = row.counted_topic_count + (owner.get(row.member_id + '@' + row.year)?.size || 0);
    const key = row.year + '|' + target.tier;
    if (!bucketMap.has(key)) bucketMap.set(key, { year: row.year, tier: target.tier, known_rows: 0, minimum: { meet: 0, below: 0, slots: 0 }, preferred: { meet: 0, below: 0, slots: 0 } });
    const bucket = bucketMap.get(key); bucket.known_rows++;
    for (const [band, needed] of [['minimum', target.current_minimum], ['preferred', target.preferred_target]]) {
      if (count >= needed) bucket[band].meet++; else { bucket[band].below++; bucket[band].slots += needed - count; }
    }
  }
  const years = [...new Set([...bucketMap.values()].map((x) => x.year))].map((year) => {
    const rows = [...bucketMap.values()].filter((x) => x.year === year);
    const sum = (band, field) => rows.reduce((n, x) => n + x[band][field], 0);
    return { year, known_rows: rows.reduce((n, x) => n + x.known_rows, 0), minimum: { meet: sum('minimum','meet'), below: sum('minimum','below'), slots: sum('minimum','slots') }, preferred: { meet: sum('preferred','meet'), below: sum('preferred','below'), slots: sum('preferred','slots') }, by_tier: rows.map(({ tier, known_rows, minimum, preferred }) => ({ tier, known_rows, minimum, preferred })) };
  }).sort((a, b) => b.minimum.slots - a.minimum.slots || b.minimum.below - a.minimum.below);
  return { years, total: { known_rows: coverage.member_years.length, minimum: { meet: years.reduce((n,x)=>n+x.minimum.meet,0), below: years.reduce((n,x)=>n+x.minimum.below,0), slots: years.reduce((n,x)=>n+x.minimum.slots,0) }, preferred: { meet: years.reduce((n,x)=>n+x.preferred.meet,0), below: years.reduce((n,x)=>n+x.preferred.below,0), slots: years.reduce((n,x)=>n+x.preferred.slots,0) } } };
};
const before = calculate();
for (const band of ['minimum','preferred']) for (const field of ['meet','below','slots']) {
  if (before.total[band][field] !== baseline.known_lower_bound[band][field]) throw new Error(`H771 baseline drift at ${band}.${field}`);
}
const topic = participantRows[0].topic_group;
if (!topic || participantRows.some((x) => x.topic_group !== topic)) throw new Error('UZA pair topic group mismatch');
const linkDetails = [
  { member_id: fujieId, name_ja: '藤江れいな' },
  { member_id: itanoId, name_ja: '板野友美' },
].map((x) => {
  const row = coverageById.get(x.member_id + '@2013');
  if (!row || (row.counted_topic_ids || []).includes(topic) || owner.get(x.member_id + '@2013')?.has(topic)) throw new Error('H772 duplicate or absent canonical row for ' + x.name_ja);
  const target = targetById.get(row.id);
  const effectiveBefore = row.counted_topic_count + (owner.get(x.member_id + '@2013')?.size || 0);
  return { ...x, member_year_id: row.id, tier: target.tier, topic_id: topic, effective_count_before: effectiveBefore, minimum_target: target.current_minimum, preferred_target: target.preferred_target, minimum_gap_before: Math.max(0, target.current_minimum - effectiveBefore), preferred_gap_before: Math.max(0, target.preferred_target - effectiveBefore) };
});
for (const row of linkDetails) add(owner, row.member_id + '@2013', topic);
const after = calculate();
const yearBefore = baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2013);
const yearAfter = after.years.find((x) => x.year === 2013);
const links = linkDetails.map((row) => ({ batch_id: 'H772', year: 2013, member_id: row.member_id, member_year_id: row.member_year_id, name_ja: row.name_ja, topic_id: topic, event_id: scheduledEvent.id, event_date: '2013-02-11', known_since: claim.known_since, source_ids: [sourceId, 'AKB15-S680'], claim_ids: [claimId, 'AKB15-C674'], evidence_scope: 'One source-backed completed UZA Fukuoka event topic for the named Itano/Fujie lane pair only; the other 14 scheduled names are not promoted to confirmed attendance.' }));

const rebasePath = C + 'member-year-overlay-rebase-h772.json';
const censusPath = C + 'member-year-priority-census-h772.json';
const rebase = {
  schema: 'akb-member-year-owner-overlay-rebase-v1', id: 'member-year-overlay-rebase-h772', created_at: '2026-11-26',
  status: 'composed_research_only_pending_r15_validator', runtime_verified: false,
  baseline_census: C + 'member-year-priority-census-h771.json',
  scope: { year: 2013, candidate_families_compared: 3, open_ended_search: false, full_member_year_denominator: null, overall_completion_percent: null },
  source_ids: [sourceId, 'AKB15-S680'], claim_ids: [claimId, 'AKB15-C674'],
  candidate_comparison: [
    { family: '2013-03-11 誰かのために ten-site visit roster', event_id: tenSite.id, listed_names: 60, identity_map: { canonical: 58, candidate: 1, unmapped: 1 }, existing_same_topic_member_links: 59, already_counted: 59, new_owner_links: 0, minimum_slots_reduced: 0, topic_group: tenSiteTopic },
    { family: '2013-03-11 AKB48 Theater planned cast', event_id: theater.id, listed_names: 28, identity_map: { resolved_ids: 27, unmapped: 1 }, post_show_roster_verified: false, member_year_links_added: 0, reason: 'Official notice is an advance cast list; no completed cast report in this bounded screen.' },
    { family: '2013-02-11 UZA Fukuoka national handshake', event_id: scheduledEvent.id, original_scheduled_members: 16, later_lane_table_names: 26, pair_confirmed: ['藤江れいな','板野友美'], pair_confirmation_source: sourceId, other_scheduled_attendance_confirmed: 0, new_owner_links: links.length, minimum_slots_reduced: null, topic_group: topic },
  ],
  selected_topic: { topic_group: topic, reason: 'The distinct completed event attendance is supported for two named members by a contemporaneous report citing Fujie’s public same-day blog; keep the official schedule as the access route and credit one shared event topic, not a separate announcement and attendance topic.' },
  pair_crosswalk: linkDetails,
  roster_identity_audit: { roster_names: nameCrosswalk, positional_zip_used: false, notes: ['The central ten-site list has 60 names but 59 IDs. Exact name→canonical identity crosswalk shows 松井玲奈 is unmapped; 58 IDs are canonical and one is a candidate identity.', 'All 59 existing member-event links for the ten-site family already count under the same topic group.'] },
  totals: { h771: baseline.known_lower_bound, h772: after.total, delta: { owner_links_added: links.length, new_unique_event_topics: 0, source_records_added: 1, claim_records_added: 1, existing_event_rows_updated: 1, member_event_rows_updated: participantRows.length, runtime_moments_added: 0, playable_events_added: 0, minimum_slots: after.total.minimum.slots - baseline.known_lower_bound.minimum.slots, preferred_slots: after.total.preferred.slots - baseline.known_lower_bound.preferred.slots } },
  year_2013: { baseline: yearBefore, current: yearAfter, delta_minimum_slots: yearAfter.minimum.slots - yearBefore.minimum.slots, delta_preferred_slots: yearAfter.preferred.slots - yearBefore.preferred.slots, selected_member_rows: linkDetails.map((x) => ({ ...x, effective_count_after: x.effective_count_before + 1, minimum_gap_after: Math.max(0, x.minimum_target - x.effective_count_before - 1), preferred_gap_after: Math.max(0, x.preferred_target - x.effective_count_before - 1) })) },
  caveats: [
    'The Techinsight article page returned cache miss on direct open; the current search index exposes its dated full-text result. It is a contemporaneous secondary report, not a directly retrieved copy of Fujie’s original blog.',
    'The source article’s health reference is excluded from the game-facing claim; no health condition, motive, player emotion, access, ticket purchase or handshake is simulated.',
    'The official 60-name disaster-visit roster is already fully counted for its 59 mapped identities; 松井玲奈 remains name-only and is not assigned a new identity.',
    'The Mar 11 theater cast candidate and UZA updated rosters remain scheduled-only where completion or individual attendance is not independently established.',
    'Research/index update only. No runtime moment, playable event, saved game, replay, schema or engine change.'
  ],
  links, validation: { status: 'pending', runtime_verified: false },
};
write(rebasePath, rebase);

const census = JSON.parse(JSON.stringify(baseline));
census.id = 'member-year-priority-census-h772'; census.created_at = '2026-11-26'; census.status = 'selected_2013_completed_event_overlay_research_only';
census.owner_target_sources = [...new Set([...(census.owner_target_sources || []), rebasePath])];
census.known_lower_bound = after.total; census.year_buckets_descending_by_minimum_assignment_slots = after.years;
census.highest_priority_years = after.years.slice(0, 10).map((x) => x.year);
census.prior_snapshot = { id: 'member-year-priority-census-h771', known_lower_bound: baseline.known_lower_bound, year_2013: yearBefore };
census.next_research_entry = { priority_year: 2013, minimum_slots: yearAfter.minimum.slots, reason: 'Continue the same year with mandatory/event-family crosswalks. H772 closed one source-backed completed event pair; do not reopen the duplicate ten-site roster or count advance schedules as completed work.' };
census.validation = { status: 'pending', runtime_verified: false };
write(censusPath, census);

const validationText = 'Pending the sole allowed R15 research validator; no runtime/gameplay or save/replay acceptance claimed.';
const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = { id: 'H772', subject: '2013 UZA Fukuoka completed event: scoped pair attendance and duplicate-roster closeout', year_range: '2013', source_ids: rebase.source_ids, claim_ids: rebase.claim_ids, claim_source: claimPath, research_status: 'One contemporaneous report citing 藤江れいな’s same-day blog supports the completed UZA Fukuoka event and the 板野友美・藤江れいな pair only; the 16-person official roster remains planned for everyone else. The higher-volume 60-name ten-site list was exact-crosswalked and already counted for 59 IDs; one source name remains unmapped.', runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1', acceptance_contract: 'Reproduce H771 census; exact-name crosswalk the 60-name event without positional zipping; verify all 59 mapped IDs are already counted under one group topic; verify official UZA schedule and contemporaneous two-person completion evidence; add exactly two owner links and one source/claim, update one existing event and two member-event rows; keep planned roster scope and all runtime artifacts unchanged.', evidence: [rebasePath, censusPath, 'docs/qa/h772-report.md', 'docs/research/akb-2013-uza-fukuoka-attendance-crosswalk-h772.md', backupRoot + '/manifest.json'], known_member_year_rows_reconciled: after.total.known_rows, shared_event_families: 1, owner_assignments_added: links.length, runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0, full_member_year_denominator: null, overall_completion_percent: null, validation_result: validationText };
matrix.rows = [matrixRow, ...matrix.rows.filter((x) => x.id !== 'H772')];
matrix.counts = { ...matrix.counts, rows: matrix.rows.length, checks: matrix.rows.filter((x) => x.id !== 'H19').length, gap: matrix.rows.filter((x) => x.runtime_status === 'gap').length, partial_mechanism: matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length, reference_study_only: matrix.rows.filter((x) => ['not_applicable_reference_study','reference_study_only'].includes(x.runtime_status)).length, fully_verified_contracts: matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length, runtime_verified_contracts: matrix.rows.filter((x) => x.runtime_verified === true).length };
write('config/qa/history-interaction-matrix.json', matrix);

const budget = read('config/qa/content-budget-matrix.json');
budget.latest_2013_uza_fukuoka_attendance_h772 = { status: 'selected_research_only_pending_validation', rebase: rebasePath, census: censusPath, report: 'docs/qa/h772-report.md', year_2013_minimum_slots: yearAfter.minimum.slots, year_2013_preferred_slots: yearAfter.preferred.slots, compared_candidate_families: 3, owner_links_added: links.length, full_member_year_denominator: null, overall_completion_percent: null, runtime_verified: false, validation_result: 'pending' };
write('config/qa/content-budget-matrix.json', budget);

const summary = read('output/r15-summary.json');
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.latest_research_batch = 'H772';
summary.h772 = { sources_added: 1, claims_added: 1, group_events_added: 0, existing_group_events_updated: 1, member_event_rows_updated: participantRows.length, owner_links_added: links.length, duplicate_roster_links_added: 0, year_2013_minimum_slots: yearAfter.minimum.slots, full_member_year_denominator: null, overall_completion_percent: null, runtime_moments_added: 0, playable_events_added: 0, runtime_verified: false, validation: 'pending' };
write('output/r15-summary.json', summary);

const report = `# H772｜2013福岡《UZA》握手會成員出席交叉核對\n\n## 基線 → 本輪新增\n\nH771基線為${baseline.known_lower_bound.known_rows}個已知人年列；minimum ${baseline.known_lower_bound.minimum.meet}/${baseline.known_lower_bound.minimum.below}/${baseline.known_lower_bound.minimum.slots}，preferred ${baseline.known_lower_bound.preferred.meet}/${baseline.known_lower_bound.preferred.below}/${baseline.known_lower_bound.preferred.slots}。2013有${yearBefore.known_rows}列，minimum欠${yearBefore.minimum.slots}格、preferred欠${yearBefore.preferred.slots}格；完整在籍人年分母未知。\n\n官方2013-02-08公告列出福岡《UZA》握手會16名預定成員及握手lane；同期Techinsight報道於翌日刊出，引用藤江れいな當日公開網誌，支持板野友美與藤江れいな這一對在活動出席。它沒有核實其餘預定名單。將同一活動作一個 shared topic，新增兩條來源連結。\n\n新增：1來源、1主張、0新group-event row、更新1個原有schedule/event row及2個member-event rows；owner links +${links.length}。研究驗證待執行。\n\n## 限額候選池與去重\n\n- 2013-03-11「誰かのために」十地點名單：ORICON列60個姓名；coverage精確名字對照為58個canonical IDs、1個candidate ID、1個未映射姓名松井玲奈。現有同一topic的59條member-event全部已計入；本輪新增0、缺口改善0。沒有將` + '`member_ids`' + `和` + '`member_names_ja`' + `兩個不等長陣列按位置配對。\n- 同日AKB劇場28名預定出演表只有27個身份ID，未找到演後完整cast紀錄；保留預告，不算完演。\n- UZA福岡有16人起始預告與26人lane更新，均屬預定名單；本輪只將有活動後報道支持的板野／藤江pair升級，其他人不推定到場。\n\nH772比較3個既存高收益候選，新增兩個來源支持的成員人年topic；不把名單列數直接當成新覆蓋。\n\n## 缺口重算\n\n2013最低差額 ${yearBefore.minimum.slots} → ${yearAfter.minimum.slots}；偏好差額 ${yearBefore.preferred.slots} → ${yearAfter.preferred.slots}。全庫已知列 ${after.total.known_rows}，minimum ${after.total.minimum.meet}/${after.total.minimum.below}/${after.total.minimum.slots}，preferred ${after.total.preferred.meet}/${after.total.preferred.below}/${after.total.preferred.slots}。完整分母及overall completion百分比維持unknown/null。\n\n## 證據及限制\n\n官方AKB48 2月8日公告直接列明2013-02-11マリンメッセ福岡、12:30開始、握手券規則與「板野友美・藤江れいな」同lane。Techinsight 2月12日12:30 JST報道頁的本次直接開啟回傳cache miss，但搜尋索引呈現具日期的全文，並清楚歸因於藤江當日公開網誌；故按同期二手報道記錄，未假裝原blog可直接讀取。報道內健康細節不轉成玩家事件。\n\n研究資料驗證不代表runtime、UI、存檔、replay或實玩。未新增runtime moment或可玩事件，凍結0.11、save/replay/schema/engine/RNG及名冊邊界不變。\n\n## 產物\n\n- ${rebasePath}\n- ${censusPath}\n- docs/research/akb-2013-uza-fukuoka-attendance-crosswalk-h772.md\n- ${backupRoot}/manifest.json\n- ${validationText}\n`;
fs.writeFileSync(path.join(root, 'docs/qa/h772-report.md'), report, 'utf8');

const research = `# H772研究筆記｜2013福岡UZA完成活動與同年名單去重\n\n- Official AKB48 blog, AKB15-S680, directly opened: the 2013-02-11 Marine Messe Fukuoka event used CD-enclosed ticket ① or ②; the notice lists 16 planned names, and the 2013-02-08 update lists 26 names in the lane table, with only six explicitly described as additional participants. These remain advance schedules.\n- Techinsight/Livedoor, AKB15-S2330: search-index full text gives 2013-02-12 12:30 JST and cites 藤江れいな’s public blog from Feb 11 saying she was paired with 板野友美. Direct page open returned cache miss. Use as a contemporaneous secondary report; do not claim the original blog itself was opened.\n- Update only the Itano/Fujie member-event rows; mark one shared 2013 Fukuoka event topic counted for those two. Do not transfer the result to the other 14 scheduled names or the 26-person updated lane table.\n- The event article discusses temporary health information. The event topic excludes this angle from player-facing content and does not reward health sacrifice.\n- Ten-location 「誰かのために」 overview: 60 source names, 59 current IDs. Exact name lookup maps 58 canonical identities plus one candidate identity; 松井玲奈 has no mapped ID. The 59 member-event rows already share one counted topic group. No additional links are valid.\n- Same-day AKB48 Theater notice: 28 planned names, 27 IDs; no after-show full cast. Keep scheduled-only.\n- Research only; no runtime or playable event added.\n`;
fs.writeFileSync(path.join(root, 'docs/research/akb-2013-uza-fukuoka-attendance-crosswalk-h772.md'), research, 'utf8');

const status = `# H772｜2013福岡《UZA》握手會小組出席證據\n\n- **基線 → 本輪新增：**已知人年列 ${baseline.known_lower_bound.known_rows}；minimum 欠 ${baseline.known_lower_bound.minimum.slots}、preferred 欠 ${baseline.known_lower_bound.preferred.slots} → 新增1來源／1主張，確認板野友美與藤江れいな同lane活動後出席證據，owner links +${links.length}；2013 minimum欠 ${yearAfter.minimum.slots}、preferred欠 ${yearAfter.preferred.slots}。\n- **去重：**「誰かのために」60姓名有59個既存ID，59/59同一題材已入帳；松井玲奈仍未映射。AKB劇場28名名單仍是預定出演，不算完演。\n- **實際驗證：**待跑核准R15研究驗證器；研究資料而非遊戲實玩。完整人年分母unknown、總完成率null。\n- **下一入口：**留在2013，按必納事件與真正已完成的團體活動再做有限候選交叉核對；不重開十地點名單，也不把預告名單計作完成。\n- [H772 QA](docs/qa/h772-report.md) · [來源研究](docs/research/akb-2013-uza-fukuoka-attendance-crosswalk-h772.md) · [overlay](${rebasePath}) · [census](${censusPath})\n\n---\n`;
for (const file of ['README.md','RESEARCH_REPORT.md','PROGRESS.md']) fs.writeFileSync(path.join(root, file), replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H772-STATUS', status), 'utf8');
const taskBlock = `# 最新任務 H772｜2013年福岡《UZA》握手會與十地點名單去重\n\n- [x] 直讀AKB48官方2月8日握手lane與參加券公告；保留預定 roster 與實際出席差異。\n- [x] 核Techinsight同期後報的搜尋索引全文及直讀失敗；只記錄可支持的板野／藤江雙人lane，不引用健康細節作遊戲內容。\n- [x] 對2013十地點60姓名作精確名字→ID crosswalk；59個身份已在同一group topic入帳，松井玲奈不硬派身份。\n- [x] 查明AKB劇場28名只屬預定名單，未作演後完整 roster。\n- [x] 新增一筆來源、一筆claim及兩條member-year owner links；更新一個活動row和兩個member-event rows；不改runtime。\n- [ ] 執行唯一允許研究驗證器，與H771封存比較並更新矩陣與handoff。\n\n---\n`;
fs.writeFileSync(path.join(root, 'TASKS.md'), replaceBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H772-TASKS', taskBlock), 'utf8');
const sourceEntry = `# H772 source note｜2013 UZA Fukuoka completed-pair report\n\nAKB15-S680官方2月8日公告列2月11日マリンメッセ福岡、参加券、入場整理及板野友美・藤江れいな同lane；頁面直接開啟。新增AKB15-S2330是Livedoor承載的Techinsight 2013-02-12 12:30 JST報道，搜尋索引顯示全文並歸因藤江2月11日公開blog；直接頁面本輪cache miss。只作同期二手來源，限制為活動完成及該pair，不升格其他預定名單。健康細節排除於遊戲事件。來源只保存metadata及有限事實摘要。\n`;
fs.writeFileSync(path.join(root, 'SOURCE_INVENTORY.md'), replaceBlock(fs.readFileSync(path.join(root, 'SOURCE_INVENTORY.md'), 'utf8'), 'H772-SOURCE', sourceEntry), 'utf8');
const handoff = `# 最新交接 H772｜2013 UZA福岡完成活動pair\n\n- Baseline H771: 1,332 known member-year rows; minimum slots 1,394, preferred 2,766; full denominator null. 2013 minimum 122, preferred 192.\n- Added AKB15-S2330 / C2327; updated the existing UZA event and exactly two member-event rows (藤江れいな, 板野友美), using a contemporaneous Techinsight report that cites Fujie's same-day public blog. The article direct-open returned cache miss; the search index exposes full text.\n- Two owner links belong to the existing planned-event topic after pair attendance is corroborated; remaining scheduled members stay unconfirmed. Ten-site event’s 59 mapped IDs are already counted; its 60th name 松井玲奈 remains unmapped.\n- H772 is pending the sole allowed validator. Do not run build, game, browser, gameplay, unit, save/load or replay tests. Runtime/save/replay/schema/engine/RNG/member roster unchanged; runtime_verified=false.\n- Artifacts: ${rebasePath}; ${censusPath}; docs/qa/h772-report.md; docs/research/akb-2013-uza-fukuoka-attendance-crosswalk-h772.md; ${backupRoot}/manifest.json.\n- Next: continue 2013 with a bounded audit for source-backed completed mandatory group work; no repeat of the ten-site roster or promotion of planned-only lineups.\n`;
for (const [file, marker] of [['CODEX_HANDOFF.md','H772-CODEX'],['DEBUG_HANDOFF.md','H772-DEBUG']]) fs.writeFileSync(path.join(root, file), replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff), 'utf8');

console.log(JSON.stringify({ id: 'H772', baseline: baseline.known_lower_bound, total: after.total, year_2013_before: yearBefore, year_2013_after: yearAfter, owner_links_added: links.length, source_records: sources.length, claims: claims.length, group_events: events.length, member_event_rows: memberEvents.length, direct_report_page_open: 'cache_miss; search-index full text visible' }, null, 2));
