import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const optional = (file) => fs.existsSync(path.join(root, file)) ? read(file) : null;
const writeJson = (file, value) => {
  const target = path.join(root, file);
  const temporary = `${target}.h880-tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temporary, target);
};
const eventId = 'akb-2007-team-a-fourth-stage-first-performance';
const topicId = 'akb_2007_team_a_a4th_first_performance_2007-02-25';
const sourceIds = ['AKB15-S2392', 'AKB15-S2393'];
const claimIds = ['AKB15-C2388', 'AKB15-C2389'];
const expectedNames = ['川崎希', '佐藤由加理', '篠田麻里子', '戸島花', '成田梨紗'];

const coverage = read(`${chronology}/member-year-coverage.json`);
const census = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const tiers = read(`${milestones}/member-priority-tiers.json`);
const sources = read(`${milestones}/sources.json`);
const claims = read(`${milestones}/claims.json`);
const events = read(`${milestones}/events.json`);
const memberEvents = read(`${milestones}/member-events.json`);
const h880Path = `${chronology}/member-year-owner-topic-crosswalk-h880.json`;
const existingCrosswalk = optional(h880Path);
const event = events.find((row) => row.id === eventId);
if (!event) throw new Error(`Missing existing source-backed event ${eventId}`);
if (JSON.stringify(event.source_ids) !== JSON.stringify(sourceIds) || JSON.stringify(event.claim_ids) !== JSON.stringify(claimIds)) throw new Error('The verified event provenance changed; inspect before use.');
if (event.member_ids.length !== 16 || event.actual_roster?.same_day_reported_full_cast !== 16) throw new Error('The cross-source opening-night roster no longer matches the verified 16-person record.');
for (const id of sourceIds) if (!sources.some((row) => row.id === id)) throw new Error(`Missing source ${id}`);
for (const id of claimIds) if (!claims.some((row) => row.id === id && sourceIds.some((sourceId) => row.source_ids.includes(sourceId)))) throw new Error(`Missing source-linked claim ${id}`);

const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const topicSets = new Map();
const addTopic = (memberId, year, topic) => {
  const key = `${memberId}@${year}`;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topic);
};
for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const id of ['h828', 'h829', 'h830', 'h831']) {
  const crosswalk = read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`);
  for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
}
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const id of ['h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879']) {
  const crosswalk = optional(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`);
  for (const row of crosswalk?.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
}
for (const row of read(`${chronology}/member-year-owner-topic-crosswalk-h860.json`).added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
for (const row of read(`${chronology}/member-year-owner-topic-opportunity-scan-h861.json`).projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of existingCrosswalk?.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);

const rollup = () => {
  let meeting = 0;
  let minimum = 0;
  let preferred = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimum += Math.max(0, floor - count);
    preferred += Math.max(0, Math.max(5, floor) - count);
  }
  return {
    rows: memberYears.size,
    rows_meeting_floor: meeting,
    rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimum,
    preferred_assignment_gap_slots: preferred,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)),
  };
};
const priority2007 = () => {
  const rows = [...memberYears.entries()].filter(([key, row]) => key.endsWith('@2007') && floorFor(row) >= 5);
  return {
    rows_below_floor: rows.filter(([key, row]) => (topicSets.get(key)?.size || 0) < floorFor(row)).length,
    gap_slots: rows.reduce((sum, [key, row]) => sum + Math.max(0, floorFor(row) - (topicSets.get(key)?.size || 0)), 0),
  };
};
const before = rollup();
const beforePriority = priority2007();
if (before.rows !== 1413 || before.rows_meeting_floor !== 775 || before.minimum_assignment_gap_slots !== 1229 || before.preferred_assignment_gap_slots !== 2590 || beforePriority.rows_below_floor !== 35 || beforePriority.gap_slots !== 92) {
  throw new Error(`H879 baseline drift: ${JSON.stringify({ before, beforePriority })}`);
}

const membersByName = new Map(coverage.members.map((row) => [row.name_ja, row]));
const rosterNames = new Set(event.member_names_ja);
const targets = expectedNames.map((name) => {
  if (!rosterNames.has(name)) throw new Error(`Verified event roster no longer contains ${name}`);
  const member = membersByName.get(name);
  const id = member?.id;
  const row = id ? memberYears.get(`${id}@2007`) : null;
  if (!row || !event.member_ids.includes(id)) throw new Error(`Missing exact canonical event/year identity for ${name}`);
  const current = topicSets.get(`${id}@2007`)?.size || 0;
  if (current >= floorFor(row)) throw new Error(`${name} is no longer underfloor (${current}/${floorFor(row)})`);
  if (topicSets.get(`${id}@2007`)?.has(topicId)) throw new Error(`Duplicate event topic already counted for ${name}`);
  return { member, row, before: current, floor: floorFor(row), target_tier: kami8.has(name) ? 'historical_kami8' : 'early_1_to_7_and_1_5' };
});
if (!existingCrosswalk && targets.length !== 5) throw new Error(`Expected five underfloor roster identities, got ${targets.length}`);
if (existingCrosswalk && JSON.stringify(existingCrosswalk.owner_credits.map((row) => row.member_name_ja).sort()) !== JSON.stringify([...expectedNames].sort())) throw new Error('Existing H880 owner crosswalk differs from the approved five-name evidence set.');

const ownerRows = targets.map(({ member, row, before: count, floor, target_tier }) => {
  const suffix = member.id.slice('akb-person:'.length);
  return {
    id: `akb15-member-h880-team-a-a4-opening-${suffix}`,
    generation: row.generation,
    cohort: row.cohort_label,
    member_id: member.id,
    member_name_ja: member.name_ja,
    event_date: '2007-02-25',
    announcement_date: null,
    known_since: '2007-02-25',
    kind: 'same_day_attendee_report_named_team_a_fourth_stage_opening_cast',
    topic_group: topicId,
    related_event_id: eventId,
    source_ids: sourceIds,
    claim_ids: claimIds,
    verification_status: `The official discography lists ${member.name_ja} among the 16 recording members; the same-day attendee report says all sixteen appeared on this opening night. This cross-source join supports the named 2007-02-25 cast only.`,
    content_sensitivity: 'public_group_performance_metadata; attributed attendee report',
    member_year_counted: true,
    member_year_count_reason: 'One directly source-supported opening-night group-work topic for this existing 2007 person-year; no formal accession date or stage-wide continuous presence is inferred.',
    participation_role: 'Member of the source-bounded 16-person opening-night cast; no personal moment or private interaction is asserted.',
    research_target_tier: target_tier,
    playability: 'shared group-history topic only; no invented member dialogue or player attendance.',
    date_precision: 'The attendee report is dated 2007-02-25 23:55 JST; event is recorded at day precision.',
    scope_note: 'Count one opening-night topic. Do not count all 16 recording members as every-night performers, split songs into additional topics, or infer continuous membership.',
    identity_resolution_status: 'exact canonical name and member-year match between official recording roster, same-day report and chronology ledger',
  };
});
const ownerCredits = targets.map(({ member, row, before: count, floor, target_tier }, index) => ({
  member_id: member.id,
  member_name_ja: member.name_ja,
  year: 2007,
  member_year_id: `${member.id}@2007`,
  cohort_label: row.cohort_label,
  target_tier,
  event_id: eventId,
  event_family_id: topicId,
  topic_id: topicId,
  source_ids: sourceIds,
  claim_ids: claimIds,
  basis: 'The official discography lists this member among the 16 recording members; a same-day report independently says all 16 appeared on the 2007-02-25 opening night. One shared first-performance topic only.',
  before_topic_count: count,
  after_topic_count: count + 1,
  target_floor: floor,
  member_event_id: ownerRows[index].id,
  membership_boundary: 'Dated opening-night participation only; no formal joining date or continuous stage interval inferred.',
}));

const snapshot = new Map([...topicSets.entries()].map(([key, set]) => [key, new Set(set)]));
for (const row of ownerCredits) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const afterPriority = priority2007();
const floorCrossings = targets.filter(({ member, row, before: count, floor }) => count < floor && count + 1 >= floor).map(({ member }) => member.name_ja);
if (after.rows !== 1413 || after.rows_meeting_floor !== 778 || after.minimum_assignment_gap_slots !== 1224 || after.preferred_assignment_gap_slots !== 2585 || afterPriority.rows_below_floor !== 32 || afterPriority.gap_slots !== 87 || floorCrossings.length !== 3) {
  throw new Error(`Unexpected H880 result: ${JSON.stringify({ after, afterPriority, floorCrossings })}`);
}
for (const [key, set] of topicSets) topicSets.set(key, snapshot.get(key) || set);

const crosswalk = existingCrosswalk || {
  schema: 'member-year-owner-topic-crosswalk-v1',
  id: 'H880',
  created_at: '2026-11-30',
  status: 'existing_2007_team_a_fourth_stage_opening_roster_backfilled_for_five_underfloor_priority_years_research_only',
  batch_rule: 'Use the already verified cross-source 16-person opening-night record to add one shared topic only for existing underfloor priority person-years. Do not create a second event, source, claim, stage-run topic, or date interval.',
  baseline: { artifact: 'H879 H865 effective union', ...before, priority_2007: beforePriority },
  event: { id: eventId, date: '2007-02-25', family_id: topicId, official_recording_roster: 16, same_day_reported_opening_cast: 16, owner_rows_added: 5, source_ids: sourceIds, claim_ids: claimIds, new_central_events: 0 },
  owner_credits: ownerCredits,
  after: { ...after, priority_2007: afterPriority, floor_crossings: floorCrossings },
  counts: { sources_added: 0, claims_added: 0, central_events_added: 0, member_event_rows_added: 5, owner_topic_links_added: 5, member_year_rows_added: 0, new_event_families: 0, new_runtime_moments: 0, new_playable_events: 0, floor_crossings: 3, minimum_gap_change: -5, preferred_gap_change: -5 },
  source_boundary: 'The official discography is retrospective recording-roster evidence; the 2007-02-25 report is one attendee’s contemporaneous claim that all sixteen appeared on opening night. Their join supports only this one dated cast, not all dates in the stage run, individual quotations or universal audience reaction.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

if (existingCrosswalk) {
  const rows = memberEvents.filter((row) => ownerRows.some((owner) => owner.id === row.id));
  if (rows.length !== 5 || rows.some((row, index) => JSON.stringify(row) !== JSON.stringify(ownerRows[index]))) throw new Error('H880 existing member-event rows do not match the crosswalk; inspect manually.');
  console.log(JSON.stringify({ mode: 'verify-existing', before: crosswalk.baseline, after: crosswalk.after, owner_names: expectedNames, counts: crosswalk.counts, runtime_verified: false }, null, 2));
  process.exit(0);
}

if (!process.argv.includes('--write')) {
  console.log(JSON.stringify({ mode: 'read-only-preflight', before, before_priority_2007: beforePriority, planned_owner_credits: ownerCredits, after, after_priority_2007: afterPriority, floor_crossings: floorCrossings, counts: crosswalk.counts, runtime_verified: false }, null, 2));
  process.exit(0);
}

for (const owner of ownerRows) if (memberEvents.some((row) => row.id === owner.id)) throw new Error(`Duplicate member-event ID ${owner.id}`);
memberEvents.push(...ownerRows);
writeJson(`${milestones}/member-events.json`, memberEvents);
writeJson(h880Path, crosswalk);
console.log(JSON.stringify({ mode: 'write', before, before_priority_2007: beforePriority, after, after_priority_2007: afterPriority, floor_crossings: floorCrossings, counts: crosswalk.counts, runtime_verified: false }, null, 2));
