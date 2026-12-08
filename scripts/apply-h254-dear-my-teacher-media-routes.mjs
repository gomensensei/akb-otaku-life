import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (name) => JSON.parse(readFileSync(resolve(root, `${base}/${name}`), 'utf8'));
const write = (name, value) => writeFileSync(resolve(root, `${base}/${name}`), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read('sources.json');
const claims = read('claims.json');
const events = read('events.json');
const memberEvents = read('member-events.json');
const chronicle = sources.find((row) => row.id === 'AKB15-S01');
if (claims.some((row) => ['AKB15-C1272', 'AKB15-C1273', 'AKB15-C1274'].includes(row.id)) || events.some((row) => row.id.includes('dear-my-teacher'))) {
  if (claims.some((row) => row.id === 'AKB15-C1274') && events.some((row) => row.id === 'akb-2006-dear-my-teacher-tv-audio-schedule')) {
    console.log('H254 data already applied.');
    process.exit(0);
  }
  throw new Error('H254 data is partially present; inspect before changing it.');
}
if (sources.length !== 1272 || claims.length !== 1271 || events.length !== 1020 || memberEvents.length !== 3804 || !chronicle) {
  throw new Error('H254 expected H253 data checkpoint is missing or changed.');
}

const source = {
  id: 'AKB15-S1274',
  title: 'AKB48 Official Blog：ありがとうございました。',
  url: 'https://ameblo.jp/akihabara48/entry-10007577100.html',
  published_at: null,
  publication_date_status: 'The directly opened article appears in the official December 2005 Ameba archive (21 entries); this article page does not expose its exact timestamp in the current capture.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary',
  observed_via: 'Directly opened the official AKB48 Blog article and the December 2005 archive on 2026-11-06. The article announces a Jan. 4 19:00 first theater performance of the year followed by a Dear My Teacher PV presentation. It also schedules the song as the ending theme of TV Asahi’s 「三竹占い」 from Jan. 11 at the printed time 24:45–25:15, says Jan. 11 would be audio only, and plans PV use from Jan. 18. These are advance schedules, not proof of the TV broadcasts, regional carriage, an individual viewer or access.',
  claims: ['AKB15-C1272', 'AKB15-C1274'],
  retrieval_status: 'directly_opened'
};
const claimTheaterNotice = {
  id: 'AKB15-C1272',
  claim: 'AKB48 Official Blog文章「ありがとうございました。」列於官方Ameba 2005年12月 archive（該篇精確刊出日未顯示）；文章預告2006-01-04 19:00為年始首場劇場公演，並稱該場公演結束後將披露「Dear My Teacher」PV。這是事前安排，精確公告日、實際場次／出演者、觀眾、入場條件與個人觀看均未由此證明。',
  source_ids: ['AKB15-S1274'],
  event_date: '2006-01-04',
  known_since: null,
  date_precision: 'Exact scheduled event date/time as written in the official announcement; article is indexed in the December 2005 archive but its exact post time is not visible.',
  verification_status: 'verified_official_advance_schedule; exact_publication_day_and_individual_access_unknown; fulfillment_is_separately_supported_by_current_official_chronicle',
  claim_type: 'OFFICIAL_GROUP_THEATER_EVENT_ANNOUNCEMENT',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Scheduled 19:00 theater performance and post-show PV presentation only; no ticket or audience access assumptions.'
};
const claimChronicleScreening = {
  id: 'AKB15-C1273',
  claim: 'AKB48現行官方Chronicle將2006-01-04列為「Dear My Teacher」PV在劇場披露日；與2005年12月官方預告相符，可確認官方回顧所載的展示事件。年表不列具體場次、出演成員、觀眾數、入場方式或個別觀眾；目前只能從官方年表索引讀到該項，舊年份網址已於前批測試轉址，原始2006紀錄未找到。',
  source_ids: ['AKB15-S01'],
  event_date: '2006-01-04',
  known_since: null,
  date_precision: 'Exact date in current official retrospective Chronicle; real-time notice is separately recorded in the 2005 December official blog archive, exact posting day unknown.',
  verification_status: 'verified_current_official_retrospective_entry_and_pre_event_official_schedule; individual_attendance_and_access_unknown',
  claim_type: 'OFFICIAL_RETROSPECTIVE_GROUP_PV_SCREENING',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Do not infer exact cast, attendance, viewer identity or PV availability outside the theater.'
};
const claimTvPlans = {
  id: 'AKB15-C1274',
  claim: '同一篇收錄於官方2005年12月 archive 的AKB48 Official Blog文章預告：「Dear My Teacher」將由2006-01-11起作為テレビ朝日《三竹占い》片尾曲，每週三按原公告標示24:45–25:15；公告稱1月11日只播「音」，1月18日起預定播放PV。原文是排程／預告，未證實各集實際播出、PV版本、電視台覆蓋地區、住戶訊號或個人觀看；24:45標記照錄、不自行改寫為翌日日期。',
  source_ids: ['AKB15-S1274'],
  event_date: '2006-01-11/2006-01-18',
  known_since: null,
  date_precision: 'Announced weekly schedule and two listed start dates; official post is in the December 2005 monthly archive but its exact publication time is unknown. 24:45–25:15 notation is retained verbatim.',
  verification_status: 'verified_official_tv_schedule_announcement_only; actual_broadcast_and_regional_access_unknown',
  claim_type: 'OFFICIAL_GROUP_TELEVISION_SCHEDULE_ANNOUNCEMENT',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Do not convert planned airings into completed broadcasts or assume nationwide reception.'
};
const eventTheater = {
  id: 'akb-2006-dear-my-teacher-pv-theater-screening',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-01-04',
  known_since: null,
  kind: 'official_retrospective_theater_pv_screening_with_advance_notice',
  source_ids: ['AKB15-S01', 'AKB15-S1274'],
  claim_ids: ['AKB15-C1272', 'AKB15-C1273'],
  group_relation: '2005年12月官方Blog預告年始劇場公演後披露「Dear My Teacher」PV；現行Chronicle將披露日列為2006-01-04。',
  verification_status: 'Official advance schedule and current retrospective agree on the date; exact performance, cast and access remain unknown.',
  actual_attendance: 'The Chronicle confirms the group-level theater presentation, not its audience or any named member’s attendance. No individual player is identified.',
  playability: 'research_only; no ticket route, eligible audience scope or individual player exposure is established or implemented',
  scope_note: 'The blog announces the first theater performance of the year at 19:00 and a PV presentation after the performance. Do not infer a complete cast, ticketing, price, audience size or that the player attended.'
};
const eventTvAudio = {
  id: 'akb-2006-dear-my-teacher-tv-audio-schedule',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-01-11',
  known_since: null,
  kind: 'announced_tv_theme_song_audio_only_schedule',
  source_ids: ['AKB15-S1274'],
  claim_ids: ['AKB15-C1274'],
  group_relation: '官方Blog預告「Dear My Teacher」作《三竹占い》片尾曲，並稱2006-01-11該集只播音樂。',
  verification_status: 'Official advance schedule only; completed broadcast and reception are not independently confirmed.',
  actual_attendance: 'Not an attendance event. The announcement does not identify viewers or establish what any household received.',
  playability: 'research_only; no broadcast completion, regional carriage or player viewing is established',
  scope_note: 'Retain the original program-date label and 24:45–25:15 notation; do not normalize to Jan. 12 or infer universal access.'
};
const eventTvPv = {
  id: 'akb-2006-dear-my-teacher-tv-pv-schedule',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-01-18',
  known_since: null,
  kind: 'announced_tv_pv_schedule',
  source_ids: ['AKB15-S1274'],
  claim_ids: ['AKB15-C1274'],
  group_relation: '官方Blog預告《三竹占い》自2006-01-18起播放「Dear My Teacher」PV。',
  verification_status: 'Official advance schedule only; completed broadcast and final video version are not confirmed.',
  actual_attendance: 'Not an attendance event. No individual viewer or household access is identified.',
  playability: 'research_only; no broadcast completion, regional carriage or player viewing is established',
  scope_note: 'Announcement says PV use begins from Jan. 18; do not assume every subsequent episode or region carried it.'
};

if (!chronicle.claims.includes('AKB15-C1273')) chronicle.claims.push('AKB15-C1273');
chronicle.observed_via += ' H254 checked the current official Chronicle search index on 2026-11-06, which surfaced the 2006-01-04 「Dear My Teacher」 PV theater-presentation entry. The old year-specific URL redirects to the official homepage; no contemporaneous chronology artifact was retrieved in this pass. The separate official 2005 December blog notice is saved as S1274.';
sources.push(source);
claims.push(claimTheaterNotice, claimChronicleScreening, claimTvPlans);
events.push(eventTheater, eventTvAudio, eventTvPv);
write('sources.json', sources);
write('claims.json', claims);
write('events.json', events);
console.log(JSON.stringify({ batch: 'H254 data applied', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, addedMemberRows: 0 }, null, 2));
