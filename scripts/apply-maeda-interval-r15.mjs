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

const source = {
  id: 'AKB15-S35',
  title: '前田敦子公式プロフィール：AKB48活動開始・卒業日',
  url: 'https://www.atsuko-maeda.com/pages/profile.html',
  published_at: null,
  publication_date_status: 'living retrospective profile; page publication date unknown',
  retrieved_at: '2026-10-25',
  source_level: 'A_official_member_retrospective_profile',
  observed_via: 'Official profile states that she began activity as an AKB48 1期生 on 2005-12-08 and graduated on 2012-08-27. The page is retrospective; it does not establish when those facts became publicly knowable at the time.',
  content_sensitivity: 'public_member_metadata',
  claims: ['Official retrospective profile identifies a continuous AKB48 activity interval from 2005-12-08 through graduation on 2012-08-27.'],
};
const claim = {
  id: 'AKB15-C46',
  claim: '前田敦子公式プロフィール記載：2005-12-08以1期生身份開始AKB48活動，並於2012-08-27畢業。',
  source_ids: ['AKB15-S35'],
  event_date: '2005-12-08/2012-08-27',
  known_since: null,
  date_precision: 'day precision stated by current retrospective official profile',
  verification_status: 'verified_official_retrospective_profile; contemporaneous publication dates unknown',
  scope: 'One continuous AKB48 membership interval for 前田敦子 only; does not establish complete 1期 roster or the date this information was originally announced.',
};
if (!sources.some((row) => row.id === source.id)) sources.push(source);
if (!claims.some((row) => row.id === claim.id)) claims.push(claim);
write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);

const maeda = staged.find((row) => row.name_ja === '前田敦子' && row.cohort === '1期');
if (!maeda) throw new Error('Could not find staged 1期 前田敦子 record');
maeda.source_ids = [...new Set([...(maeda.source_ids ?? []), source.id])];
maeda.joined_at = '2005-12-08';
maeda.last_enrolled_at = '2012-08-27';
maeda.last_enrolled_original = '2012年8月27日';
maeda.departure_type = 'graduation';
maeda.valid_from = '2005-12-08';
maeda.valid_to = '2012-08-27';
maeda.membership_intervals_verified = [{
  valid_from: '2005-12-08',
  valid_to: '2012-08-27',
  interval_type: 'continuous AKB48 activity interval stated in retrospective profile',
  source_ids: [source.id],
  verification_status: 'verified_official_retrospective_profile',
  contemporaneous_disclosure_date: null,
}];
maeda.membership_years_verified = [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012];
maeda.verification_status = 'official_retrospective_membership_interval_verified; historical disclosure date unknown';
maeda.visible_from = null;
maeda.next_action = 'research 2–3 distinct, source-traceable topics for each verified year; investigate contemporaneous disclosure dates separately; keep this research-only until runtime implementation is accepted';
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);

const countedEvents = new Map([
  ['akb15-member-film-maeda-2007-04-28', { topic_group: 'film_role_and_opening_day_appearance', member_year_counted: true }],
  ['akb15-member-densenuta-03-6df6b6046973', { topic_group: 'film_tie_in_attraction_opening', member_year_counted: true }],
  ['akb15-member-densenuta-19-6df6b6046973', { topic_group: 'acting_craft_interview', member_year_counted: true }],
]);
for (const event of memberEvents) {
  const update = countedEvents.get(event.id);
  if (!update) continue;
  event.topic_group = update.topic_group;
  event.member_year_counted = update.member_year_counted;
  event.verification_status = 'event_named_in_contemporary_source; member identity, cohort, and 2007 interval crosschecked against official retrospective profile';
  event.playability = 'research_only; candidate may support 2007 member-year research coverage but is not yet an implemented runtime choice';
  event.scope_note = `${event.scope_note ?? ''} Membership interval is supported by AKB15-S35; do not infer player attendance. Count as one distinct topic group only.`.trim();
}
write(`${base}/member-events.json`, memberEvents);
console.log(JSON.stringify({ source: source.id, claim: claim.id, member: maeda.name_ja, verifiedYears: maeda.membership_years_verified, markedCandidateEvents: [...countedEvents.keys()] }, null, 2));
