import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const optional = (file) => fs.existsSync(path.join(root, file)) ? read(file) : null;
const coverage = read(`${chronology}/member-year-coverage.json`);
const tiers = read(`${milestones}/member-priority-tiers.json`);
const census = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const sources = read(`${milestones}/sources.json`);
const claims = read(`${milestones}/claims.json`);
const events = read(`${milestones}/events.json`);
const memberEvents = read(`${milestones}/member-events.json`);
const bySource = new Map(sources.map((row) => [row.id, row]));
const byClaim = new Map(claims.map((row) => [row.id, row]));
const membersByName = new Map(coverage.members.map((row) => [row.name_ja, row]));
const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const topics = new Map();
const addTopic = (memberId, year, topic) => {
  const key = `${memberId}@${year}`;
  if (!topics.has(key)) topics.set(key, new Set());
  topics.get(key).add(topic);
};
for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const id of ['h828', 'h829', 'h830', 'h831']) {
  const crosswalk = read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`);
  for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
}
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const id of ['h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879', 'h881', 'h882', 'h883', 'h884', 'h886']) {
  const crosswalk = optional(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`);
  for (const row of crosswalk?.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
}
for (const row of read(`${chronology}/member-year-owner-topic-crosswalk-h860.json`).added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
for (const row of read(`${chronology}/member-year-owner-topic-opportunity-scan-h861.json`).projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const aliases = new Map([
  ['akb-2010-19th-single-janken-full-bracket-results', 'akb_2010_19th_single_janken_tournament_and_selection'],
  ['akb-2009-theater-fourth-anniversary-300mvp-event', 'akb_2009_theater_fourth_anniversary_300mvp_shared_event'],
  ['akb-2009-team-pb-first-reveal-performance', 'akb_2009_theater_fourth_anniversary_300mvp_shared_event'],
  ['akb-2009-team-yj-first-reveal-performance', 'akb_2009_theater_fourth_anniversary_300mvp_shared_event'],
  ['akb-2008-nhk-hall-89-member-cross-team-concert-context', '2008-five-first-generation-members-graduation-arc'],
  ['akb-2017-mayu-first-team-b-alumni-reunion-2017-10-31', 'akb_2017_watanabe_mayu_graduation_arena_concert'],
  ['akb-2014-oshima-final-theater-graduation-2014-06-09', 'oshima_2014_graduation_weather_rescheduled_sequence'],
  ['akb-2017-kojimatsuri-two-concerts-2017-02-21-22', 'kojima_2017_farewell_arc'],
  ['akb-2018-kimi-wa-boku-no-kaze-mv-release', 'akb_group_2018_center_exam_top16_song_public_release'],
  ['akb-2014-35th-single-release-catalogue', 'akb-2014-35th-single-release-catalogue'],
  ['akb-2014-36th-single-release-catalogue', 'akb-2014-36th-single-release-catalogue'],
]);
const ownerRowsByEvent = new Map();
const topicFamiliesByEvent = new Map();
const topicCountsByEvent = new Map();
for (const row of memberEvents) {
  if (!row.related_event_id || !row.topic_group || !row.member_id) continue;
  const key = `${row.related_event_id}|${row.member_id}`;
  if (!ownerRowsByEvent.has(key)) ownerRowsByEvent.set(key, []);
  ownerRowsByEvent.get(key).push(row);
  if (!topicFamiliesByEvent.has(row.related_event_id)) topicFamiliesByEvent.set(row.related_event_id, new Set());
  topicFamiliesByEvent.get(row.related_event_id).add(row.topic_group);
  if (!topicCountsByEvent.has(row.related_event_id)) topicCountsByEvent.set(row.related_event_id, new Map());
  const counts = topicCountsByEvent.get(row.related_event_id);
  counts.set(row.topic_group, (counts.get(row.topic_group) || 0) + 1);
}
const eventsByYear = new Map();
for (const event of events) {
  const year = Number(String(event.event_date || '').match(/^(\d{4})/)?.[1]);
  if (!Number.isInteger(year) || !event.member_ids?.length || !event.member_names_ja?.length) continue;
  if (event.member_ids.length !== event.member_names_ja.length) continue;
  if (!event.source_ids?.length || !event.claim_ids?.length || /candidate|scheduled|planned|unconfirmed/i.test(event.kind || '')) continue;
  const provenanceOk = event.source_ids.every((id) => bySource.has(id)) && event.claim_ids.every((id) => {
    const claim = byClaim.get(id);
    return claim && claim.source_ids?.some((sourceId) => event.source_ids.includes(sourceId));
  });
  if (!provenanceOk) continue;
  const linkedFamilies = topicFamiliesByEvent.get(event.id) || new Set();
  const topicCounts = [...(topicCountsByEvent.get(event.id) || new Map()).entries()].sort((a, b) => b[1] - a[1]);
  const dominantFamily = topicCounts.length === 1 || (topicCounts[0]?.[1] > (topicCounts[1]?.[1] || 0)) ? topicCounts[0]?.[0] : null;
  const familyId = aliases.get(event.id) || dominantFamily || event.id;
  const familyMappingBasis = aliases.has(event.id) ? 'explicit semantic alias' : dominantFamily ? 'dominant existing member-event topic group (' + topicCounts[0][1] + '/' + memberEvents.filter((row) => row.related_event_id === event.id).length + ')' : linkedFamilies.size > 1 ? 'ambiguous existing owner topic groups; manual review required' : 'central event ID fallback; manual review required';
  const roster = [];
  for (let index = 0; index < event.member_names_ja.length; index += 1) {
    const name = event.member_names_ja[index];
    const member = membersByName.get(name);
    const row = member ? memberYears.get(`${member.id}@${year}`) : null;
    if (!row || event.member_ids[index] !== member.id || floorFor(row) < 5) continue;
    const currentCount = topics.get(`${member.id}@${year}`)?.size || 0;
    if (currentCount >= floorFor(row)) continue;
    const alreadySameFamily = topics.get(`${member.id}@${year}`)?.has(familyId) || false;
    const explicitOwner = (ownerRowsByEvent.get(`${event.id}|${member.id}`) || []).some((owner) => owner.member_year_counted === true);
    roster.push({ member_id: member.id, name_ja: name, cohort: row.cohort_label, topics: currentCount, floor: floorFor(row), explicit_owner_row: explicitOwner, family_already_counted: alreadySameFamily });
  }
  if (!roster.length) continue;
  if (!eventsByYear.has(year)) eventsByYear.set(year, []);
  eventsByYear.get(year).push({ event_id: event.id, event_date: event.event_date, kind: event.kind, family_id: familyId, family_mapping_basis: familyMappingBasis, source_ids: event.source_ids, claim_ids: event.claim_ids, provenance_ok: provenanceOk, event_status: event.verification_status, event_scope: event.actual_attendance, source_scope_review_required: true, members: roster });
}
const results = [...eventsByYear.entries()].sort((a, b) => a[0] - b[0]).flatMap(([year, rows]) => rows.map((row) => ({ year, ...row })));
const eligible = results.filter((event) => event.members.some((member) => !member.family_already_counted && !member.explicit_owner_row));
const report = {
  batch: 'H880',
  generated_at: new Date().toISOString(),
  source: 'Existing central-event roster only; no new historical claim is created by this scan.',
  baseline: { member_year_rows: memberYears.size, event_records_considered: events.length, candidate_event_records: results.length },
  counts: { roster_rows_intersecting_effective_underfloor: results.reduce((sum, event) => sum + event.members.length, 0), distinct_candidate_events: results.length, source_scope_review_required_events: results.length, potential_net_owner_events: eligible.length },
  events: results.map((event) => ({ ...event, potential_net_owner_names: event.members.filter((member) => !member.family_already_counted && !member.explicit_owner_row).map((member) => member.name_ja) })),
  limitations: ['Only events already recorded with a named canonical roster and resolved source/claim references are scanned.', 'A potential member is not automatically an owner credit; source scope, actual participation, event-family deduplication, activity-date limits and story value still require human review.', 'This scan cannot establish missing or absent historical events and cannot replace open-web research.'],
};
const outputArg = process.argv.find((arg) => arg.startsWith('--output='));
const output = outputArg ? outputArg.slice('--output='.length) : 'output/h880/central-roster-opportunity-scan.json';
fs.mkdirSync(path.dirname(path.join(root, output)), { recursive: true });
fs.writeFileSync(path.join(root, output), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ output, baseline: report.baseline, counts: report.counts, event_ids: results.map((event) => event.event_id) }, null, 2));
