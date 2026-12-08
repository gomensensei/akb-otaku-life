import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const crosswalks = ['h828', 'h829', 'h830', 'h831'].map((id) => read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json'));
const h857 = read(chronology + '/member-year-owner-topic-crosswalk-h857.json');
const h858 = read(chronology + '/member-year-owner-topic-crosswalk-h858.json');
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
const h862 = read(chronology + '/member-year-owner-topic-crosswalk-h862.json');
const h863 = read(chronology + '/member-year-owner-topic-crosswalk-h863.json');
const h864 = read(chronology + '/member-year-owner-topic-crosswalk-h864.json');
const h865 = read(chronology + '/member-year-owner-topic-crosswalk-h865.json');
const h866 = read(chronology + '/member-year-owner-topic-crosswalk-h866.json');
const h867Path = chronology + '/member-year-owner-topic-crosswalk-h867.json';
const h867 = fs.existsSync(path.join(root, h867Path)) ? read(h867Path) : null;
const h868Path = chronology + '/member-year-owner-topic-crosswalk-h868.json';
const h868 = fs.existsSync(path.join(root, h868Path)) ? read(h868Path) : null;
const h869Path = chronology + '/member-year-owner-topic-crosswalk-h869.json';
const h869 = fs.existsSync(path.join(root, h869Path)) ? read(h869Path) : null;
const h870Path = chronology + '/member-year-owner-topic-crosswalk-h870.json';
const h870 = fs.existsSync(path.join(root, h870Path)) ? read(h870Path) : null;
const h872Path = chronology + '/member-year-owner-topic-crosswalk-h872.json';
const h872 = fs.existsSync(path.join(root, h872Path)) ? read(h872Path) : null;
const h873Path = chronology + '/member-year-owner-topic-crosswalk-h873.json';
const h873 = fs.existsSync(path.join(root, h873Path)) ? read(h873Path) : null;
const h875Path = chronology + '/member-year-owner-topic-crosswalk-h875.json';
const h875 = fs.existsSync(path.join(root, h875Path)) ? read(h875Path) : null;
const h876Path = chronology + '/member-year-owner-topic-crosswalk-h876.json';
const h876 = fs.existsSync(path.join(root, h876Path)) ? read(h876Path) : null;
const h878Path = chronology + '/member-year-owner-topic-crosswalk-h878.json';
const h878 = fs.existsSync(path.join(root, h878Path)) ? read(h878Path) : null;
const h879Path = chronology + '/member-year-owner-topic-crosswalk-h879.json';
const h879 = fs.existsSync(path.join(root, h879Path)) ? read(h879Path) : null;
const h881Path = chronology + '/member-year-owner-topic-crosswalk-h881.json';
const h881 = fs.existsSync(path.join(root, h881Path)) ? read(h881Path) : null;
const h882Path = chronology + '/member-year-owner-topic-crosswalk-h882.json';
const h882 = fs.existsSync(path.join(root, h882Path)) ? read(h882Path) : null;
const h883Path = chronology + '/member-year-owner-topic-crosswalk-h883.json';
const h883 = fs.existsSync(path.join(root, h883Path)) ? read(h883Path) : null;
const h884Path = chronology + '/member-year-owner-topic-crosswalk-h884.json';
const h884 = fs.existsSync(path.join(root, h884Path)) ? read(h884Path) : null;
const h886Path = chronology + '/member-year-owner-topic-crosswalk-h886.json';
const h886 = fs.existsSync(path.join(root, h886Path)) ? read(h886Path) : null;
const h887Path = chronology + '/member-year-owner-topic-crosswalk-h887.json';
const h887 = fs.existsSync(path.join(root, h887Path)) ? read(h887Path) : null;
const h888Path = chronology + '/member-year-owner-topic-crosswalk-h888.json';
const h888 = fs.existsSync(path.join(root, h888Path)) ? read(h888Path) : null;
const h889Path = chronology + '/member-year-owner-topic-crosswalk-h889.json';
const h889 = fs.existsSync(path.join(root, h889Path)) ? read(h889Path) : null;
const h890Path = chronology + '/member-year-owner-topic-crosswalk-h890.json';
const h890 = fs.existsSync(path.join(root, h890Path)) ? read(h890Path) : null;
const h891Path = chronology + '/member-year-owner-topic-crosswalk-h891.json';
const h891 = fs.existsSync(path.join(root, h891Path)) ? read(h891Path) : null;
const h892Path = chronology + '/member-year-owner-topic-crosswalk-h892.json';
const h892 = fs.existsSync(path.join(root, h892Path)) ? read(h892Path) : null;
const h893Path = chronology + '/member-year-owner-topic-crosswalk-h893.json';
const h893 = fs.existsSync(path.join(root, h893Path)) ? read(h893Path) : null;
const h894Path = chronology + '/member-year-owner-topic-crosswalk-h894.json';
const h894 = fs.existsSync(path.join(root, h894Path)) ? read(h894Path) : null;
const h895Path = chronology + '/member-year-owner-topic-crosswalk-h895.json';
const h895 = fs.existsSync(path.join(root, h895Path)) ? read(h895Path) : null;
const h896Path = chronology + '/member-year-owner-topic-crosswalk-h896.json';
const h896 = fs.existsSync(path.join(root, h896Path)) ? read(h896Path) : null;
const h898Path = chronology + '/member-year-owner-topic-crosswalk-h898.json';
const h898 = fs.existsSync(path.join(root, h898Path)) ? read(h898Path) : null;
const h899Path = chronology + '/member-year-owner-topic-crosswalk-h899.json';
const h899 = fs.existsSync(path.join(root, h899Path)) ? read(h899Path) : null;
const h900Path = chronology + '/member-year-owner-topic-crosswalk-h900.json';
const h900 = fs.existsSync(path.join(root, h900Path)) ? read(h900Path) : null;
const h901Path = chronology + '/member-year-owner-topic-crosswalk-h901.json';
const h901 = fs.existsSync(path.join(root, h901Path)) ? read(h901Path) : null;
const h902Path = chronology + '/member-year-owner-topic-crosswalk-h902.json';
const h902 = fs.existsSync(path.join(root, h902Path)) ? read(h902Path) : null;
const h906Path = chronology + '/member-year-owner-topic-crosswalk-h906.json';
const h906 = fs.existsSync(path.join(root, h906Path)) ? read(h906Path) : null;
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');

const memberYears = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topics = new Map();
const add = (memberId, year, topic) => {
  const key = memberId + '@' + year;
  if (!topics.has(key)) topics.set(key, new Set());
  topics.get(key).add(topic);
};
for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) add(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) add(row.member_id, row.year, topic);
for (const row of h826.credits) add(row.member_id, row.year, row.topic_id);
for (const crosswalk of crosswalks) for (const row of crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
for (const row of h766.links) add(row.member_id, row.year, row.topic_id);
for (const row of h857.owner_credits) add(row.member_id, row.year, row.topic_id);
for (const row of h858.owner_credits) add(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  add(memberId, Number(year), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) add(row.member_id, row.year, row.topic_id);
for (const crosswalk of [h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889, h890, h891, h892, h893, h894, h895, h896, h898, h899, h900, h901, h902, h906].filter(Boolean)) for (const row of crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
const groupTopics = new Map();
let eligibleMemberEventRows = 0;

for (const record of memberEvents) {
  if (!record.member_year_counted || !record.topic_group || !record.related_event_id || !record.member_id?.startsWith('akb-person:')) continue;
  if (/scheduled|planned|candidate|unconfirmed/i.test(record.kind || '') || !record.source_ids?.length || !record.claim_ids?.length) continue;
  if (!record.source_ids.every((id) => sourceById.has(id)) || !record.claim_ids.every((id) => claimById.has(id))) continue;
  const year = Number(record.member_year || record.event_date?.slice(0, 4));
  const ownerKey = record.member_id + '@' + year;
  const memberYear = memberYears.get(ownerKey);
  if (!Number.isInteger(year) || !memberYear || memberYear.name_ja !== record.member_name_ja) continue;
  const floor = floorFor(memberYear);
  if (floor === 3 || (topics.get(ownerKey)?.size || 0) >= floor) continue;
  if (topics.get(ownerKey)?.has(record.topic_group)) continue;
  const event = eventById.get(record.related_event_id);
  if (!event) continue;
  const sourceOverlap = record.source_ids.some((id) => event.source_ids?.includes(id) && record.claim_ids.some((claimId) => claimById.get(claimId)?.source_ids?.includes(id)));
  if (!sourceOverlap) continue;
  eligibleMemberEventRows += 1;
  const key = record.related_event_id + '|' + record.topic_group + '|' + year;
  if (!groupTopics.has(key)) groupTopics.set(key, { event_id: event.id, topic_id: record.topic_group, year, members: new Map(), cohorts: new Map(), crossings: 0, sources: new Set() });
  const candidate = groupTopics.get(key);
  if (candidate.members.has(ownerKey)) continue;
  candidate.members.set(ownerKey, { name_ja: memberYear.name_ja, count: topics.get(ownerKey)?.size || 0, floor });
  candidate.cohorts.set(memberYear.cohort_label || 'unknown', (candidate.cohorts.get(memberYear.cohort_label || 'unknown') || 0) + 1);
  for (const id of record.source_ids) candidate.sources.add(id);
}

const knownFamilyCredits = new Set();
const addKnownFamilies = (rows) => {
  for (const row of rows || []) {
    if (!row.event_family_id || !row.member_id) continue;
    const year = Number(row.year || row.member_year_id?.split('@')[1]);
    if (Number.isInteger(year)) knownFamilyCredits.add(row.member_id + '@' + year + '|' + row.event_family_id);
  }
};
addKnownFamilies(h826.credits);
for (const crosswalk of [...crosswalks, h857, h858, h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889, h898, h899, h900, h906].filter(Boolean)) addKnownFamilies(crosswalk.owner_credits);
addKnownFamilies(h766.links);
addKnownFamilies(h860.added_owner_credits);

const topicsByEvent = new Map();
for (const record of memberEvents) {
  if (!record.related_event_id || !record.topic_group) continue;
  if (!topicsByEvent.has(record.related_event_id)) topicsByEvent.set(record.related_event_id, new Map());
  const counts = topicsByEvent.get(record.related_event_id);
  counts.set(record.topic_group, (counts.get(record.topic_group) || 0) + 1);
}
const semanticTopicAliases = new Map([
  ['akb-2010-19th-single-janken-full-bracket-results', 'akb_2010_19th_single_janken_tournament_and_selection'],
  ['akb-2009-team-pb-first-reveal-performance', 'akb_2009_theater_fourth_anniversary_300mvp_shared_event'],
  ['akb-2009-team-yj-first-reveal-performance', 'akb_2009_theater_fourth_anniversary_300mvp_shared_event'],
  ['akb-2008-nhk-hall-89-member-cross-team-concert-context', '2008-five-first-generation-members-graduation-arc'],
  ['akb-2014-35th-single-release-catalogue', 'akb-2014-35th-single-release-catalogue'],
  ['akb-2014-36th-single-release-catalogue', 'akb-2014-36th-single-release-catalogue'],
]);
const roleSensitiveEventIds = new Set(['akb-2006-may-stage-substitutions']);
for (const event of events) {
  const fallbackYear = Number(event.event_date?.slice(0, 4));
  const years = Array.isArray(event.member_year_owner_years) ? event.member_year_owner_years : [fallbackYear];
  if (!Array.isArray(event.member_ids) || event.member_ids.length < 4) continue;
  if (!event.source_ids?.length || !event.claim_ids?.length ||
      !event.source_ids.every((id) => sourceById.has(id)) ||
      !event.claim_ids.every((id) => claimById.has(id))) continue;
  if (/scheduled_only|planned|proposal|candidate_roster/i.test(event.verification_status || '') ||
      /scheduled|planned|proposal/i.test(event.kind || '')) continue;
  // This roster includes both substitute performers and replaced members;
  // the event record does not safely distinguish owner roles for bulk credit.
  // This roster includes both substitute performers and replaced members;
  // the event record does not safely distinguish owner roles for bulk credit.
  // H867-H869 separately establish source-backed 2006 stage recording credits
  // against exact member-year rows; do not propose those same families again.
  if (roleSensitiveEventIds.has(event.id)) continue;
  if (event.member_names_ja?.length && event.member_names_ja.length !== event.member_ids.length) continue;
  const topicOptions = [...(topicsByEvent.get(event.id)?.entries() || [])].sort((a, b) => b[1] - a[1]);
  const topicId = semanticTopicAliases.get(event.id) || topicOptions[0]?.[0] || event.id + '_shared_named_work';
  for (const yearValue of years) {
    const year = Number(yearValue);
    if (!Number.isInteger(year)) continue;
    const key = event.id + '|' + topicId + '|' + year;
    if (!groupTopics.has(key)) groupTopics.set(key, { event_id: event.id, topic_id: topicId, year, members: new Map(), cohorts: new Map(), crossings: 0, sources: new Set(event.source_ids) });
    const candidate = groupTopics.get(key);
    for (let index = 0; index < event.member_ids.length; index += 1) {
      const memberId = event.member_ids[index];
      if (!memberId?.startsWith('akb-person:')) continue;
      const ownerKey = memberId + '@' + year;
      const memberYear = memberYears.get(ownerKey);
      if (!memberYear || floorFor(memberYear) === 3) continue;
      if (event.member_names_ja?.[index] && event.member_names_ja[index] !== memberYear.name_ja) continue;
      if ((topics.get(ownerKey)?.size || 0) >= floorFor(memberYear) ||
          topics.get(ownerKey)?.has(topicId) ||
          knownFamilyCredits.has(ownerKey + '|' + event.id)) continue;
      if (candidate.members.has(ownerKey)) continue;
      candidate.members.set(ownerKey, { name_ja: memberYear.name_ja, count: topics.get(ownerKey)?.size || 0, floor: floorFor(memberYear) });
      candidate.cohorts.set(memberYear.cohort_label || 'unknown', (candidate.cohorts.get(memberYear.cohort_label || 'unknown') || 0) + 1);
    }
  }
}

const ranked = [...groupTopics.values()].map((row) => {
  const event = eventById.get(row.event_id);
  const members = [...row.members.values()];
  row.crossings = members.filter((member) => member.count + 1 >= member.floor).length;
  return {
    event_id: row.event_id,
    topic_id: row.topic_id,
    year: row.year,
    source_backed_underfloor_members: members.length,
    minimum_floor_crossings: row.crossings,
    cohort_counts: Object.fromEntries([...row.cohorts.entries()].sort()),
    source_ids: [...row.sources].sort(),
    kind: event.kind,
    relation: event.group_relation || event.kind,
    priority_examples: members.map((member) => member.name_ja),
  };
}).filter((row) => row.source_backed_underfloor_members >= 2)
  .sort((a, b) => b.minimum_floor_crossings - a.minimum_floor_crossings || b.source_backed_underfloor_members - a.source_backed_underfloor_members || a.year - b.year);

const deficits = [...memberYears.entries()].filter(([key, row]) => floorFor(row) >= 5 && (topics.get(key)?.size || 0) < floorFor(row));
const priorityDeficitRows = deficits.map(([key, row]) => ({
  member_year_id: key,
  name_ja: row.name_ja,
  cohort_label: row.cohort_label || 'unknown',
  topic_count: topics.get(key)?.size || 0,
  floor: floorFor(row),
  gap: floorFor(row) - (topics.get(key)?.size || 0),
}));
const priorityDeficitsByYear = new Map();
for (const row of priorityDeficitRows) {
  const year = Number(row.member_year_id.split('@')[1]);
  if (!priorityDeficitsByYear.has(year)) priorityDeficitsByYear.set(year, { rows: 0, gap_slots: 0, names: [] });
  const bucket = priorityDeficitsByYear.get(year);
  bucket.rows += 1;
  bucket.gap_slots += row.gap;
  bucket.names.push(row.name_ja + ':' + row.topic_count + '/' + row.floor);
}
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topics.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return { rows: memberYears.size, rows_meeting_floor: meeting, rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap, preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)) };
};
console.log(JSON.stringify({
  baseline: { ...rollup(), priority_rows_below_floor: deficits.length },
  priority_deficits_by_year: Object.fromEntries([...priorityDeficitsByYear.entries()].sort((a, b) => b[1].gap_slots - a[1].gap_slots || b[1].rows - a[1].rows || a[0] - b[0])),
  source_backed_underfloor_member_event_rows: eligibleMemberEventRows,
  group_topic_candidates: ranked.length,
  highest_yield_candidates: ranked.slice(0, 30),
}, null, 2));



