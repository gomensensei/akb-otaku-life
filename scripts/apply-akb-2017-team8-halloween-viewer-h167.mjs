import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };

const sourceId = 'AKB15-S904';
const claimId = 'AKB15-C903';
const eventId = 'akb-2017-team8-halloween-yokoyama-birthday-single-viewer-stream-report';
const topic = 'akb_2017_team8_oct29_halloween_yokoyama_birthday_and_stream_viewing';
const observedMembers = [
  '服部有菜', '髙橋彩香', '野田陽菜乃', '中野郁海', '橋本陽菜', '小田えりな',
  '永野芹佳', '行天優莉奈', '歌田初夏', '横山結衣', '横道侑里', '吉田華恋',
  '谷口もか', '佐藤朱', '宮里莉羅', '川原美咲',
];
const lookupAliases = new Map([['高橋彩香', '髙橋彩香']]);
const findPerson = (name) => {
  const lookup = lookupAliases.get(name) ?? name;
  const matches = stagedMembers.filter((row) => row.name_ja === lookup);
  if (matches.length !== 1) throw new Error(`Expected one canonical identity for ${name}, found ${matches.length}`);
  return matches[0];
};
const people = observedMembers.map((name) => ({ name, person: findPerson(name) }));
const officialNotice = 'AKB15-S900';
const officialClaim = 'AKB15-C899';

const sourceRow = {
  id: sourceId,
  title: 'A４の挑戦：2017-10-29 Team 8「君も8で泣こうじゃないか」橫山結衣生誕祭的單一On Demand觀眾記錄',
  url: 'https://morisakitaku.hatenablog.com/entry/2017/10/29/143755',
  published_at: '2017-10-29',
  publication_date_status: 'The Hatena entry path and page header date the post to 2017-10-29; the archive page shows the entry at 14:37.',
  retrieved_at: '2026-10-28',
  source_level: 'C_contemporaneous_single_viewer_report_of_on_demand_performance',
  observed_via: 'Opened the full dated post. Its author says their theater plan was canceled and that they watched On Demand instead. The post describes the 2017-10-29 Team 8 performance, identifies 川原美咲 in the pre-show, records unit-song roles for 15 named members, and describes 横山結衣’s birthday segment and stage participation. It is one viewer’s personal account, not an official full cast list, proof of subscription or general fan access.',
  content_sensitivity: 'public performance and one viewer’s own media-viewing account; viewer identity and private reasons for canceling are not reproduced',
  rights_status: 'metadata_and_limited_paraphrase_only; no images, lyrics, full setlist reproduction or extended quotation mirrored',
  claims: [claimId],
};

const claimRow = {
  id: claimId,
  claim: '一篇2017-10-29刊出的單一觀眾記錄稱，作者取消了到劇場的安排，改以On Demand觀看當日Team 8「君も8で泣こうじゃないか」公演。作者記下川原美咲的前座、15名成員在unit曲目中的具名舞台角色、橫山結衣生誕祭，以及她在「恋愛総選挙」中的抽籤舞台環節；另記錄橫山在生誕祭談到逐漸看見自己想做的事。這只是個人媒體觀看與演出筆記，不證明作者當日擁有特定票券或訂閱方案、其他觀眾能否觀看、完整16人實際cast，亦不表示成員對玩家有私人感情。官方預告僅作日期及活動安排背景。',
  source_ids: [sourceId, officialNotice],
  event_date: '2017-10-29',
  known_since: '2017-10-29',
  date_precision: 'The viewer post is dated 2017-10-29 and describes the day’s Team 8 performance. The linked official notice assigns 横山結衣’s birthday festival to the 11:30 show, but the viewer post itself does not state the show time. It describes same-day On Demand viewing without establishing stream format or subscription route.',
  verification_status: 'One contemporaneous viewer report supports the event content and that author’s change from planned theatre attendance to On Demand viewing. The official notice is indexed through the current search result but its old detail page now returns 404; its schedule is background only. Full cast and general access remain unknown.',
  claim_type: 'TEAM8_HALLOWEEN_BIRTHDAY_PERFORMANCE_AND_SINGLE_VIEWER_MEDIA_ACCESS_REPORT',
  module: 'THEATRE_OR_ON_DEMAND_ACCESS_BIRTHDAY_AND_UNIT_STAGE_MEMORY',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Keep the viewer’s canceled visit and On Demand viewing as one personal account. Do not infer the reason, subscription eligibility, general access or complete cast. Treat the reported stage confession as a performance role, not romantic contact or affection toward the player. Paraphrase member remarks and preserve source attribution.',
};

const groupEventRow = {
  id: eventId,
  generation: null,
  group_relation: 'The official 2017-10-24 notice scheduled two Team 8 Halloween Party performances for Oct. 29 and a 横山結衣 birthday festival at 11:30. A same-day viewer later records watching the show On Demand after canceling their theater plan, and names 川原美咲 plus 15 unit performers. The viewer’s account confirms only their own access and the roles they recorded; it is not a complete cast or general access rule.',
  member_ids: people.map(({ person }) => person.id),
  member_names_ja: observedMembers,
  scheduled_member_ids: [],
  scheduled_member_names_ja: [],
  event_date: '2017-10-29',
  known_since: '2017-10-29',
  kind: 'team8_halloween_birthday_show_reported_by_one_on_demand_viewer',
  source_ids: [sourceId, officialNotice],
  claim_ids: [claimId, officialClaim],
  verification_status: 'The event date and planned birthday/Halloween framing come from the pre-event official notice; a contemporaneous viewer report describes watching the 11:30 performance and named stage content. This is not an official post-event cast list.',
  actual_attendance: 'The report author says their theater plan was canceled and they watched On Demand. No in-person attendance, ticket result, subscription plan or access by another player is implied.',
  playability: 'research_only; theater lottery, regional access, stream availability, work/school conflicts, player choices and memory are not implemented',
  scope_note: 'The report names 15 performers in unit songs plus 川原美咲 in the pre-show. It also contains an unresolved written name resembling 高尾薫; that name is excluded from identity counts. Do not infer a complete 16-person lineup from these partial roles. Share one group topic among only the 16 resolved public performers named here; Yokoyama’s birthday segment and on-stage lottery role are attributed to this viewer’s report.',
  related_event_ids: ['akb-2017-team8-kimi8-opening-cast-announced', 'akb-2017-team8-kimi8-october-halloween-performance-access'],
};

const memberRows = people.map(({ name, person }) => ({
  id: `akb15-member-h167-viewer-${person.id.split(':')[1]}`,
  generation: null,
  cohort: 'チーム8',
  member_id: person.id,
  member_name_ja: name,
  event_date: '2017-10-29',
  known_since: '2017-10-29',
  kind: name === '横山結衣' ? 'single_viewer_reported_birthday_festival_and_unit_stage' : name === '川原美咲' ? 'single_viewer_reported_front_act_and_pre_show_performance' : 'single_viewer_reported_shared_unit_stage_performance',
  topic_group: topic,
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: name === '横山結衣'
    ? 'One same-day viewer report identifies her birthday segment, a unit-song role and a random-draw performance moment; public-stage content only, attributed to that report.'
    : name === '川原美咲'
      ? 'One same-day viewer report names her in the pre-show; no additional role or complete cast is inferred.'
      : 'One same-day viewer report names the member in a unit song within the performance; shared group topic only, with no separate individual highlight inferred.',
  content_sensitivity: 'public stage roles only; no private traits, private contact, member-to-player affection or fan consensus inferred',
  member_year_counted: true,
  research_target_tier: 'one source-traceable shared public performance topic; does not imply the member reaches any annual research-density reference target',
  participation_role: name === '横山結衣'
    ? 'Named by one viewer in the “Cry” unit song and birthday segment; the viewer also notes her random-draw stage role in “恋愛総選挙”.'
    : name === '川原美咲'
      ? 'Named by one viewer as the pre-show performer for “星空を君に”.'
      : 'Named by one viewer in a unit-song role during this performance; group topic only.',
  playability: 'research_only; player access, attendance, stream, memory and consequences are not implemented',
  date_precision: 'One same-day viewer post identifies the 2017-10-29 performance and their On Demand viewing; the linked official notice places the birthday festival at 11:30, but the viewer post does not state the time. The record does not prove a complete cast.',
  scope_note: 'Use one shared event topic, not one invented personal anecdote per member. Attribute stage details to the viewer; keep attendance and access distinct from the player’s life. Do not count the unresolved “高尾薫” string as an identity.',
}));

function upsert(rows, row, label) {
  const old = rows.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Refusing to overwrite different ${label} ${row.id}`);
  if (!old) rows.push(row);
}

upsert(sources, sourceRow, 'source');
upsert(claims, claimRow, 'claim');
upsert(events, groupEventRow, 'event');
for (const row of memberRows) upsert(memberEvents, row, 'member event');

const interval = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2017-10-29',
  interval_type: 'date-specific public performance role named by one contemporaneous On Demand viewer; no formal accession or continuous membership inferred',
  source_ids: [sourceId],
  verification_status: 'single_contemporaneous_viewer_report_names_this_person_in_one_2017-10-29_performance_role_only',
  scope: 'This source supports only the named public stage role in one dated performance as described by one viewer; it does not establish formal membership dates or full cast.',
};
const updatedIds = new Set(people.map(({ person }) => person.id));
const updatedMembers = stagedMembers.map((person) => {
  if (!updatedIds.has(person.id)) return person;
  const prior = person.membership_intervals_verified ?? [];
  const sameDate = prior.filter((row) => row.activity_presence_at === '2017-10-29');
  const merged = { ...interval, source_ids: [...new Set([...interval.source_ids, ...sameDate.flatMap((row) => row.source_ids ?? [])])] };
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), sourceId])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2017])].sort((a, b) => a - b),
    membership_intervals_verified: [...prior.filter((row) => row.activity_presence_at !== '2017-10-29'), merged],
  };
});

const matrixRow = {
  id: 'H167',
  subject: '2017 Team 8「ハロウィン パーティー」公演、横山結衣生誕祭與單一On Demand觀眾記錄',
  year_range: '2017',
  claim_ids: [claimId],
  claim_source: `${pack}/claims.json`,
  research_status: 'The official notice scheduled Halloween Party performances and 横山結衣’s 11:30 birthday festival. A same-day viewer says their theater plan was canceled and they watched On Demand; the report names 川原美咲 in the pre-show and 15 performers in unit songs, and describes Yokoyama’s birthday segment and stage roles. The article’s unresolved “高尾薫” string is excluded. This is one viewer’s record, not an official full cast list or a general access rule.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Store the official pre-event schedule separately from one same-day viewer’s reported actual performance and access path. Use one shared topic for only the 15 resolved unit performers plus the pre-show performer named in the report; do not infer a full 16-person cast from partial unit roles. Attribute Yokoyama’s birthday and stage content to the viewer. Do not infer why the viewer canceled, subscription terms, general stream availability, audience consensus or private member-to-player affection. All content remains research-only; runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    `${pack}/sources.json#${sourceId}`,
    `${pack}/claims.json#${claimId}`,
    `${pack}/events.json#${eventId}`,
    ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    `${pack}/sources.json#${officialNotice}`,
    `${pack}/claims.json#${officialClaim}`,
    'docs/research/akb-2017-team8-center-rotation-media-access-h165.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'This research seed contrasts one planned theater visit with one viewer’s same-day On Demand alternative and links a birthday performance to time, geography and media access. It does not implement gameplay or establish universal access.',
};
upsert(historyMatrix.rows, matrixRow, 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', updatedMembers);
write('config/qa/history-interaction-matrix.json', historyMatrix);
write('output/r15-h167-apply-summary.json', {
  batch: 'H167', research_only: true, runtime_changed: false,
  sources_added: sources.length - before.sources,
  claims_added: claims.length - before.claims,
  group_events_added: events.length - before.events,
  member_event_rows_added: memberEvents.length - before.memberEvents,
  named_public_roles: observedMembers,
  unresolved_member_string_excluded: '高尾薫',
  source_ids: [sourceId, officialNotice], claim_ids: [claimId, officialClaim], group_event_ids: [eventId],
  new_member_year_slices: observedMembers,
  member_year_denominator: null,
  matrix: historyMatrix.counts,
});
console.log(JSON.stringify({ batch: 'H167', source_count: sources.length, claim_count: claims.length, group_event_count: events.length, member_event_candidates: memberEvents.length, named_roles: observedMembers.length, matrix: historyMatrix.counts }));
