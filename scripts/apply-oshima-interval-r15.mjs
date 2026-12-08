import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const base = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${base}/sources.json`);
const claims = read(`${base}/claims.json`);
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const memberEvents = read(`${base}/member-events.json`);

const additions = [
  {
    id: 'AKB15-S36',
    title: '日本コロムビア官方Not yet profile：大島優子期別與畢業日',
    url: 'https://columbia.jp/notyet/profile.html',
    published_at: null,
    publication_date_status: 'official label profile; page publication date unknown',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_label_member_profile',
    observed_via: 'Profile identifies 大島優子 as an AKB48 第2期 member and states that she graduated on 2014-06-09.',
    content_sensitivity: 'public_member_metadata',
    claims: ['大島優子 is identified as an AKB48 第2期 member and her graduation date is given as 2014-06-09.'],
  },
  {
    id: 'AKB15-S37',
    title: 'AKB48官方：大島優子最後劇場公演日程變更公告',
    url: 'https://www.akb48.co.jp/news/detailpage/16067',
    published_at: '2014-05-13',
    publication_date_status: 'official announcement dated 2014-05-13',
    retrieved_at: '2026-10-25',
    source_level: 'A_official contemporaneous notice',
    observed_via: 'Official notice says the graduation ceremony planned for March 30 was postponed by severe weather to June 8, and the final AKB48 Theater performance moved from June 2 to June 9.',
    content_sensitivity: 'public_member_metadata',
    claims: ['AKB48 announced on 2014-05-13 that 大島優子’s final theater performance date was changed to 2014-06-09.'],
  },
  {
    id: 'AKB15-S38',
    title: 'ORICON：大島優子卒業公演同期報道',
    url: 'https://www.oricon.co.jp/news/2038443/',
    published_at: '2014-06-09',
    publication_date_status: 'contemporary report dated 2014-06-09',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'Report states 大島優子 ended her AKB48 activity at the 2014-06-09 graduation performance and identifies 2006-04-01 as her theater debut. Use this as first confirmed public activity, not a formal audition or contract start date.',
    content_sensitivity: 'public_member_metadata',
    claims: ['ORICON reports 大島優子’s theater debut on 2006-04-01 and graduation performance on 2014-06-09.'],
  },
];
for (const source of additions) if (!sources.some((row) => row.id === source.id)) sources.push(source);
const claim = {
  id: 'AKB15-C47',
  claim: '大島優子は第2期メンバーであり、ORICONは2006-04-01を劇場初日、2014-06-09を活動終了公演日として報道。正式加入日未由本組來源核實。',
  source_ids: ['AKB15-S36', 'AKB15-S37', 'AKB15-S38'],
  event_date: '2006-04-01/2014-06-09',
  known_since: null,
  date_precision: 'first public theater activity and final theater performance; formal joining date unknown',
  verification_status: 'official_cohort_and_graduation_crosschecked_with_contemporary_activity_report; exact formal join date unknown',
  scope: 'Supports 2006–2014 active calendar years for 大島優子 and the stated first public performance/final theater performance; does not assert formal accession on 2006-04-01 or contemporaneous 2006 disclosure of the full interval.',
};
if (!claims.some((row) => row.id === claim.id)) claims.push(claim);
write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);

const oshima = staged.find((row) => row.name_ja === '大島優子' && row.cohort === '2期');
if (!oshima) throw new Error('Could not find staged 2期 大島優子 record');
oshima.source_ids = [...new Set([...(oshima.source_ids ?? []), ...additions.map((row) => row.id)])];
oshima.joined_at = null;
oshima.last_enrolled_at = '2014-06-09';
oshima.departure_type = 'graduation';
oshima.valid_from = null;
oshima.valid_to = '2014-06-09';
oshima.activity_started_at = '2006-04-01';
oshima.membership_intervals_verified = [{
  valid_from: null,
  first_public_activity_at: '2006-04-01',
  valid_to: '2014-06-09',
  interval_type: '2期 affiliation plus first confirmed public theater activity through official graduation performance',
  formal_join_date_status: 'unknown; do not substitute first public theater performance',
  source_ids: additions.map((row) => row.id),
  verification_status: 'official_cohort_and_graduation; first public performance independently reported',
  contemporaneous_full_interval_disclosure_date: null,
}];
oshima.membership_years_verified = [2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014];
oshima.verification_status = 'official_2ki_and_graduation_verified; first_public_activity_2006-04-01; formal_join_day_unknown';
oshima.visible_from = null;
oshima.next_action = 'research 2–3 distinct, source-traceable topics for each verified year; investigate formal join and contemporaneous disclosure dates separately; keep research-only until runtime implementation is accepted';
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);

const countedEvents = new Map([
  ['akb15-member-densenuta-01-1cf17106cc30', 'film_tie_in_attraction_opening'],
  ['akb15-member-densenuta-14-1cf17106cc30', 'shinjuku_station_square_summer_promotion'],
  ['akb15-member-densenuta-17-1cf17106cc30', 'acting_craft_interview'],
]);
for (const event of memberEvents) {
  const topic = countedEvents.get(event.id);
  if (!topic) continue;
  event.topic_group = topic;
  event.member_year_counted = true;
  event.verification_status = 'event named in contemporary source; 2期 affiliation and 2007 active year crosschecked; exact formal join date remains unknown';
  event.playability = 'research_only; candidate may support 2007 member-year research coverage but is not yet an implemented runtime choice';
  event.scope_note = `${event.scope_note ?? ''} Membership cohort/year is supported by AKB15-S36–S38; no player attendance is inferred. Count as one distinct topic group only.`.trim();
}
write(`${base}/member-events.json`, memberEvents);
console.log(JSON.stringify({ sources: additions.map((row) => row.id), claim: claim.id, member: oshima.name_ja, joinedAt: oshima.joined_at, firstPublicActivity: oshima.activity_started_at, verifiedYears: oshima.membership_years_verified, countedTopicEvents: [...countedEvents.keys()] }, null, 2));
