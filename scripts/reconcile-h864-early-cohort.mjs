import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const write = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), JSON.stringify(value, null, 2) + '\n', 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };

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
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const memberYears = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topicSets = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};
for (const row of census.complete_rows) for (const topicId of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topicId);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of crosswalks) for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h857.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h858.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const split = row.member_year_id.split('@');
  addTopic(split[0], Number(split[1]), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h862.owner_credits) addTopic(row.member_id, row.year, row.topic_id);

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, (floor === 3 ? 5 : floor) - count);
  }
  return {
    rows: memberYears.size,
    rows_meeting_floor: meeting,
    rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)),
  };
};
const h863 = read(chronology + '/member-year-owner-topic-crosswalk-h863.json');
for (const row of h863.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const before = rollup();
need(before.rows_meeting_floor === 760, 'Expected H863 baseline');
const batches = [
  ['akb-2010-19th-single-janken-full-bracket-results', 'akb_2010_19th_single_janken_tournament_and_selection'],
  ['akb-2013-dareka-ten-site-visits-2013-03-11', '2013_03_11_dareka_tohoku_visits_shared_roster'],
  ['akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26', '2014_38th_kibouteki_refrain_title_track_and_video'],
];
const owner_credits = [];
for (const [id, topic] of batches) {
  const event = events.find(row => row.id === id);
  need(event?.source_ids?.length && event.claim_ids?.length, 'Missing group evidence: ' + id);
  const year = Number(event.event_date.slice(0, 4));
  for (const memberId of new Set(event.member_ids)) {
    const key = memberId + '@' + year;
    const row = memberYears.get(key);
    const count = topicSets.get(key)?.size ?? 0;
    if (!memberId.startsWith('akb-person:') || !row || floorFor(row) === 3 ||
        count >= floorFor(row) || topicSets.get(key)?.has(topic)) continue;
    if (!memberEvents.some(e => e.member_id === memberId && e.topic_group === topic &&
      e.event_date?.startsWith(String(year)) && e.member_year_counted &&
      e.source_ids?.length && !/scheduled|planned|unconfirmed/i.test(e.kind))) continue;
    addTopic(memberId, year, topic);
    owner_credits.push({member_id: memberId, member_year_id: key, year,
      name_ja: row.name_ja, topic_id: topic, event_family_id: id,
      source_ids: event.source_ids, claim_ids: event.claim_ids});
  }
}
const result = { id: 'H864', before, after: rollup(), owner_credits };
console.log(JSON.stringify(result,null,2));
if (owner_credits.length) write(chronology + '/member-year-owner-topic-crosswalk-h864.json', result);