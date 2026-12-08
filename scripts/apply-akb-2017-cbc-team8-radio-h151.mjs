import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, value, label) => {
  const existing = rows.find((row) => row.id === value.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${label} ${value.id} exists with different contents`);
  if (!existing) rows.push(value);
};
const appendUnique = (rows, value) => { if (!rows.includes(value)) rows.push(value); };
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const staged = read(chronology + '/staged-members.json');
const discoveries = read(pack + '/member-discoveries.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const roster = (name) => {
  const matches = [...staged, ...discoveries].filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error(`Expected one canonical identity for ${name}; found ${matches.length}`);
  return matches[0];
};

const sourceRows = [
  {
    id: 'AKB15-S856', title: 'AKB48 Team 8官方2017年3月檔案：CBCラジオ節目開播預告',
    url: 'https://www.akb48team8.jp/news/201703/index.php', published_at: '2017-03-29',
    publication_date_status: 'Directly opened official March 2017 archive lists a March 29 notice titled with the April 3 20:00 CBC Radio start; linked article body was not separately retrieved.', retrieved_at: '2026-10-28',
    source_level: 'A_official_archive_listing_scheduled_launch_only',
    observed_via: 'The official Team 8 monthly archive lists a March 29, 2017 notice announcing that CBC Radio 「AKB48 Team 8 今夜は帰らない...」 would begin on April 3 at 20:00. This is an announcement/scheduled start, not independent evidence of the first broadcast, actual reception, or the broadcast footprint.',
    content_sensitivity: 'official schedule metadata; no individual reception inferred', claims: ['AKB15-C855'],
  },
  {
    id: 'AKB15-S857', title: 'RadiChubu：2017年10月16日「AKB48 Team 8 今夜は帰らない…」播後記事',
    url: 'https://radichubu.jp/akb48/contents/id=14152', published_at: '2018-03-25',
    publication_date_status: 'CBC Radio-owned RadiChubu retrospective episode article directly opened; its footer identifies the excerpt as aired October 16, 2017 at 20:00.', retrieved_at: '2026-10-28',
    source_level: 'A_station_owned_retrospective_episode_report_directly_opened',
    observed_via: 'The station article names 岡部麟, 吉川七瀬 and 平野ひかる in the East-team episode and says West-team leader 山田菜々美 appeared to present the East team with its award. It recounts the team contest and a reward; this is a station-produced retrospective, not a full transcript or proof of any particular listener.',
    content_sensitivity: 'public programme recap; paraphrased; no audience consensus or private relationship inferred', claims: ['AKB15-C856'],
  },
  {
    id: 'AKB15-S858', title: 'RadiChubu：2017年11月20日「AKB48 Team 8 今夜は帰らない…」播後記事',
    url: 'https://radichubu.jp/akb48/contents/id=14320', published_at: '2018-03-25',
    publication_date_status: 'CBC Radio-owned RadiChubu retrospective episode article directly opened; its footer identifies the excerpt as aired November 20, 2017 at 20:00.', retrieved_at: '2026-10-28',
    source_level: 'A_station_owned_retrospective_episode_report_directly_opened',
    observed_via: 'The station article identifies 山田菜々美, 濱咲友菜 and 川原美咲 in the West-team broadcast. It describes 川原 as about three months into idol activity and making her first radio appearance; no formal joining date, continuous interval, or listener response is inferred.',
    content_sensitivity: 'public programme recap; paraphrased; no private relationship or fan consensus inferred', claims: ['AKB15-C857'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C855',
    claim: 'AKB48 Team 8官方2017年3月月索引列出3月29日公告，標題記錄CBCラジオ「AKB48 Team 8 今夜は帰らない...」預定於4月3日20:00開始。索引只支持播前公告與預定時間；連結正文未另行讀取，首集是否按時播出、服務覆蓋、地域接收及玩家知悉均不能由該公告確定。',
    source_ids: ['AKB15-S856'], event_date: '2017-03-29', scheduled_event_date: '2017-04-03 20:00', known_since: '2017-03-29',
    date_precision: 'March 29 is the official archive notice date; April 3 at 20:00 is the scheduled start stated in its title.',
    verification_status: 'verified_official_archive_notice; first_broadcast_and_reception_not_verified', claim_type: 'TEAM8_CBC_RADIO_LAUNCH_ANNOUNCEMENT', module: 'REGIONAL_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'announcement paraphrased; no broadcast text copied',
  },
  {
    id: 'AKB15-C856',
    claim: 'CBC Radio自家RadiChubu於2018-03-25發布的節目回顧，標記內容為2017-10-16 20:00播出的Team 8節目。文章列出東軍岡部麟、吉川七瀬、平野ひかる，並記西軍軍師山田菜々美到場頒發賽果獎狀；當集的隊際對決以東軍勝出收結，並有勝方獎勵。文章是播後編輯回顧，不等於逐字稿、收聽人數、所有觀眾反應或玩家本人收聽。',
    source_ids: ['AKB15-S857'], event_date: '2017-10-16', known_since: '2018-03-25',
    date_precision: 'The source footer identifies the broadcast date/time; the accessible written recap was published March 25, 2018.',
    verification_status: 'station_owned_retrospective_confirms_dated_broadcast_and_named_participants; personal_reception_unknown', claim_type: 'TEAM8_CBC_RADIO_EAST_WEST_CONTEST_EPISODE', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'episode recap paraphrased; no full transcript or lyrics reproduced',
  },
  {
    id: 'AKB15-C857',
    claim: 'CBC Radio自家RadiChubu於2018-03-25發布的節目回顧，標記內容為2017-11-20 20:00播出的西軍回合，列山田菜々美、濱咲友菜及川原美咲。文章稱川原當時約開始偶像活動三個月，並記錄她首次參與廣播節目；這支持一個當日共用節目題材及日期限定活動切片，不用來推她的正式入團日、連續在籍期、個人性格或觀眾收聽。',
    source_ids: ['AKB15-S858'], event_date: '2017-11-20', known_since: '2018-03-25',
    date_precision: 'The source footer identifies the broadcast date/time; the accessible written recap was published March 25, 2018.',
    verification_status: 'station_owned_retrospective_confirms_dated_broadcast_and_named_participants; first_radio_appearance_attributed_to_article', claim_type: 'TEAM8_CBC_RADIO_NEWCOMER_FIRST_APPEARANCE', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'episode recap paraphrased; no full transcript reproduced',
  },
];

const peopleOct = [
  { name: '岡部麟', role: 'East-team commander in this episode, as described in the station recap.' },
  { name: '吉川七瀬', role: 'Named East-team guest in the station recap.' },
  { name: '平野ひかる', role: 'Named East-team guest in the station recap.' },
  { name: '山田菜々美', role: 'West-team commander who appeared to present the reported result award.' },
];
const peopleNov = [
  { name: '山田菜々美', role: 'West-team commander in this episode, as described in the station recap.' },
  { name: '濵咲友菜', role: 'Named West-team guest in the station recap.' },
  { name: '川原美咲', role: 'Named West-team guest; the station recap describes this as her first radio appearance.' },
];
const membersOct = peopleOct.map((person) => roster(person.name));
const membersNov = peopleNov.map((person) => roster(person.name));
const memberRows = [
  ...peopleOct.map((person, index) => {
    const identity = membersOct[index];
    return {
      id: 'akb15-member-h151-cbc-oct16-' + identity.id.replace(/[^A-Za-z0-9-]/g, '-'), generation: null, cohort: 'チーム8',
      member_id: identity.id, member_name_ja: person.name, event_date: '2017-10-16', known_since: '2018-03-25',
      kind: 'station_reported_team8_cbc_radio_episode_participation', topic_group: 'akb_2017_cbc_radio_episode_2017_10_16_east_west_contest',
      related_event_id: 'akb-2017-cbc-team8-radio-east-west-contest-20171016', source_ids: ['AKB15-S857'], claim_ids: ['AKB15-C856'],
      verification_status: 'CBC-owned episode retrospective names this member in one shared broadcast event; role is attributed to that recap; no solo highlight or audience response inferred',
      content_sensitivity: 'public_group_broadcast_activity; paraphrased; no private motive or member-player relationship inferred', member_year_counted: true,
      research_target_tier: 'team8_shared_group_broadcast_topic; no additional individual_highlight target imposed', participation_role: person.role,
      playability: 'research_only; player access, local signal, schedule fit and listening are unknown; can encounter later, miss or skip',
      date_precision: 'The station recap identifies the episode as broadcast on 2017-10-16 at 20:00; the recap itself was published 2018-03-25.',
      scope_note: 'Count this as one shared episode topic in the member-year index, not a distinct personal highlight for each named member. The source proves the named programme appearance only.',
    };
  }),
  ...peopleNov.map((person, index) => {
    const identity = membersNov[index];
    return {
      id: 'akb15-member-h151-cbc-nov20-' + identity.id.replace(/[^A-Za-z0-9-]/g, '-'), generation: null, cohort: 'チーム8',
      member_id: identity.id, member_name_ja: person.name, event_date: '2017-11-20', known_since: '2018-03-25',
      kind: 'station_reported_team8_cbc_radio_episode_participation', topic_group: 'akb_2017_cbc_radio_episode_2017_11_20_west_newcomer',
      related_event_id: 'akb-2017-cbc-team8-radio-newcomer-episode-20171120', source_ids: ['AKB15-S858'], claim_ids: ['AKB15-C857'],
      verification_status: 'CBC-owned episode retrospective names this member in one shared broadcast event; role and first-radio detail are attributed to that recap; no solo scene or audience response inferred',
      content_sensitivity: 'public_group_broadcast_activity; paraphrased; no private motive or member-player relationship inferred', member_year_counted: true,
      research_target_tier: 'team8_shared_group_broadcast_topic; no additional individual_highlight target imposed', participation_role: person.role,
      playability: 'research_only; player access, local signal, schedule fit and listening are unknown; can encounter later, miss or skip',
      date_precision: 'The station recap identifies the episode as broadcast on 2017-11-20 at 20:00; the recap itself was published 2018-03-25.',
      scope_note: 'Count this as one shared episode topic in the member-year index, not a distinct personal highlight for each named member. For 川原美咲, first radio appearance is only the station article’s attributed description.',
    };
  }),
];

const eventRows = [
  {
    id: 'akb-2017-cbc-team8-radio-launch-announcement', generation: null, group_relation: 'Team 8冠名電台節目由官方預告開播，留下按地域媒體路徑研究的入口。',
    member_ids: [], member_names_ja: [], event_date: '2017-03-29', scheduled_event_date: '2017-04-03 20:00', kind: 'team8_cbc_radio_launch_announcement',
    source_ids: ['AKB15-S856'], claim_ids: ['AKB15-C855'], verification_status: 'Official Team 8 monthly archive lists the launch announcement and planned first date/time; first broadcast completion and reception are not established by this notice.',
    actual_attendance: 'Scheduled programme launch only; first transmission, signal reach, personal access and listening are unknown.', playability: 'research_only; no radio reach, media ownership or listening system is implemented',
    scope_note: 'Announcement time and scheduled first broadcast are separate dates. A character can hear a notice, miss it, follow another local programme, encounter a later recap, or skip; no geographic service area is inferred.', related_event_ids: [],
  },
  {
    id: 'akb-2017-cbc-team8-radio-east-west-contest-20171016', generation: null, group_relation: 'CBC節目回顧記錄Team 8東西軍競賽的一集，東軍獲勝，西軍軍師到場頒發獎狀。',
    member_ids: membersOct.map((row) => row.id), member_names_ja: peopleOct.map((row) => row.name), event_date: '2017-10-16', known_since: '2018-03-25', kind: 'team8_cbc_radio_east_west_contest_episode',
    source_ids: ['AKB15-S857'], claim_ids: ['AKB15-C856'], verification_status: 'CBC-owned retrospective identifies the actual dated episode, named participants and reported East-team result; individual listening is not established.',
    actual_attendance: 'Named on-air group participation reported by the station; listener numbers and any individual player’s access remain unknown.', playability: 'research_only; a weekly radio contest is only a narrative candidate, not an implemented game loop',
    scope_note: 'The sports-league analogy is a design inference from the reported recurring East/West contest, not a claim that the broadcast was a sporting competition. Members share one episode topic; no separate personal scenes are invented.', related_event_ids: [],
  },
  {
    id: 'akb-2017-cbc-team8-radio-newcomer-episode-20171120', generation: null, group_relation: 'CBC節目回顧記錄西軍一集由既有成員與新加入的川原美咲同場，並稱她首次參與廣播節目。',
    member_ids: membersNov.map((row) => row.id), member_names_ja: peopleNov.map((row) => row.name), event_date: '2017-11-20', known_since: '2018-03-25', kind: 'team8_cbc_radio_newcomer_first_radio_appearance_episode',
    source_ids: ['AKB15-S858'], claim_ids: ['AKB15-C857'], verification_status: 'CBC-owned retrospective identifies the actual dated episode and names the participants; 川原’s first-radio status and approximate career timing are attributed to the article.',
    actual_attendance: 'Named on-air group participation reported by the station; listener numbers and any individual player’s access remain unknown.', playability: 'research_only; a new-member episode is a narrative candidate, not an implemented game event',
    scope_note: 'This is one shared on-air milestone, not proof of 川原美咲’s exact joining date or full membership interval. No invented member dialogue, reader consensus or listener reaction is attached.', related_event_ids: [],
  },
];

const ids = {
  sources: new Set(sources.map((row) => row.id)), claims: new Set(claims.map((row) => row.id)),
  events: new Set(events.map((row) => row.id)), memberEvents: new Set(memberEvents.map((row) => row.id)),
};
for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) addExact(events, row, 'group event');
for (const row of memberRows) addExact(memberEvents, row, 'member event');

function addPresence(person, eventDate, sourceId, description) {
  person.source_ids ??= [];
  appendUnique(person.source_ids, sourceId);
  person.membership_years_verified ??= [];
  appendUnique(person.membership_years_verified, Number(eventDate.slice(0, 4)));
  person.membership_years_verified.sort((a, b) => a - b);
  person.membership_intervals_verified ??= [];
  let interval = person.membership_intervals_verified.find((row) => row.activity_presence_at === eventDate);
  if (!interval) {
    interval = { valid_from: null, valid_to: null, activity_presence_at: eventDate, interval_type: description, source_ids: [], verification_status: 'dated_station_reported_activity_presence_only; formal accession, departure, and continuous interval not inferred', scope: 'This dated programme supports activity presence on one date only; it does not establish formal membership start/end or uninterrupted service.' };
    person.membership_intervals_verified.push(interval);
  }
  interval.source_ids ??= [];
  appendUnique(interval.source_ids, sourceId);
}
for (let index = 0; index < peopleOct.length; index++) addPresence(membersOct[index], '2017-10-16', 'AKB15-S857', 'CBC-owned retrospective names this Team 8 member in the 2017-10-16 broadcast; dated media presence only');
for (let index = 0; index < peopleNov.length; index++) addPresence(membersNov[index], '2017-11-20', 'AKB15-S858', 'CBC-owned retrospective names this Team 8 member in the 2017-11-20 broadcast; dated media presence only');

for (const row of eventRows) {
  row.playability = 'research_only';
}
const matrixRow = {
  id: 'H151', subject: '2017年Team 8 CBC電台：開播公告、東西軍播後賽果與新人首次廣播', year_range: '2017',
  claim_ids: claimRows.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Official Team 8 archive documents the scheduled April launch. CBC-owned RadiChubu retrospectives directly establish October and November broadcasts, reported episode format, named participants and the newcomer-first-radio context. Individual access, geographic reach and runtime branches remain unverified.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the March 29 launch notice and April 3 20:00 scheduled start separate from confirmed later broadcasts. Accept the October 16 and November 20 episodes only from CBC-owned station recaps; add one shared episode topic for each named participant and date-only 2017 presence, not continuous membership or individual highlights. Model regional reception, age, schedule, family radio access, later discovery, missing, no interest and opt-out as research-only branches; do not infer a player heard the station or that every region carried it. No runtime, save, replay or engine changes.',
  evidence: [...claimRows.map((row) => pack + '/claims.json#' + row.id), ...sourceRows.map((row) => pack + '/sources.json#' + row.id), ...eventRows.map((row) => pack + '/events.json#' + row.id), ...memberRows.map((row) => pack + '/member-events.json#' + row.id), 'docs/research/akb-2017-cbc-team8-radio-h151.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. The dated station recaps verify two episodes and shared group topics, not listener reception or player behavior; the April launch remains schedule-only.',
};
addExact(matrix.rows, matrixRow, 'history matrix');
matrix.date = '2026-10-28';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

for (const [name, value] of [
  [pack + '/sources.json', sources], [pack + '/claims.json', claims], [pack + '/events.json', events],
  [pack + '/member-events.json', memberEvents], [chronology + '/staged-members.json', staged],
  ['config/qa/history-interaction-matrix.json', matrix],
]) write(name, value);
const summary = {
  batch: 'H151', sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length,
  member_event_rows_added: memberRows.length, unique_named_members: new Set(memberRows.map((row) => row.member_id)).size,
  dated_activity_presence_slices_added_or_enriched: 7, scheduled_launch_only: true,
  sources_inserted_this_run: sourceRows.filter((row) => !ids.sources.has(row.id)).length,
  claims_inserted_this_run: claimRows.filter((row) => !ids.claims.has(row.id)).length,
  group_events_inserted_this_run: eventRows.filter((row) => !ids.events.has(row.id)).length,
  member_event_rows_inserted_this_run: memberRows.filter((row) => !ids.memberEvents.has(row.id)).length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  research_only: true, runtime_changed: false,
};
write('output/r15-h151-apply-summary.json', summary);
console.log(JSON.stringify({ batch: 'H151', sources: sources.length, claims: claims.length, group_events: events.length, member_events: memberEvents.length, summary }));
