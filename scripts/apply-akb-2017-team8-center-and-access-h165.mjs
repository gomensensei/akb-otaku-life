import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const sourceIds = ['AKB15-S899', 'AKB15-S900', 'AKB15-S901', 'AKB15-S902'];
const claimIds = ['AKB15-C898', 'AKB15-C899', 'AKB15-C900', 'AKB15-C901'];
const eventIds = [
  'akb-2017-team8-kimi8-september-weekend-scheduled-performances',
  'akb-2017-team8-kimi8-october-halloween-performance-access',
  'akb-2017-team8-kimi8-september-dmm-archive-release-schedule',
  'akb-2017-team8-kimi8-first-stage-print-report-preview',
];
const sourceCountBefore = sources.length;
const claimCountBefore = claims.length;
const eventCountBefore = events.length;
const memberCountBefore = memberEvents.length;

const sourceRows = [
  {
    id: sourceIds[0],
    title: 'AKB48公式：2017-09-23／24 Team 8劇場公演メンバー・票價公告',
    url: 'https://www.akb48.co.jp/news/detailpage/15545032',
    published_at: '2017-09-18',
    publication_date_status: 'Official search-index result identifies the notice as Sep. 18, 2017; the detail URL returned 404 when opened in this research session.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_notice_recovered_from_search_index_detail_page_unavailable',
    observed_via: 'The official AKB48 search-index result reproduces the notice text: three shows on Sep. 23 and two on Sep. 24, the same 16 scheduled performers, Left Ban and Shimizu birthday shows, and show-specific student ticket terms. Direct detail-page access returned 404. Treat every performer and show as scheduled; do not call it a post-event cast or attendance report.',
    content_sensitivity: 'official historical theatre schedule and nominal prices',
    rights_status: 'metadata_and_limited_paraphrase_only; no ticket interface, article body or images mirrored',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: 'AKB48官方：2017-10-29「ハロウィン パーティー」劇場公演安排',
    url: 'https://www.akb48.co.jp/news/detailpage/16330111',
    published_at: '2017-10-24',
    publication_date_status: 'Directly opened AKB48 official page is dated Oct. 24, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_theatre_schedule_and_ticket_terms_directly_opened',
    observed_via: 'The official notice schedules two Oct. 29 「君も8で泣こうじゃないか」 performances under 「ハロウィン パーティー」; the 11:30 show is planned as 横山結衣’s birthday festival. It lists a 16-person planned cast, nominal 2017 prices, a preschool accompaniment rule, and 12 same-day ticket places for elementary/middle-school customers at the 15:30 show. The notice warns that performers may change.',
    content_sensitivity: 'official historical theatre schedule and nominal prices',
    rights_status: 'metadata_and_limited_paraphrase_only; no ticket interface, article body or images mirrored',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: 'DMM.com官方：2017年9月劇場公演高畫質檔案上架時程調整',
    url: 'https://www.dmm.com/lod/akb48/-/news/',
    published_at: '2017-09-22',
    publication_date_status: 'Directly opened DMM official news archive identifies the notice as Sep. 22, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_streaming_archive_schedule_and_service_notice_directly_opened',
    observed_via: 'DMM announced that high-quality archives from Oct. 1 onward could appear from three days after a performance, while performances through Sep. 28 were scheduled for a bulk release on Oct. 1 at 12:00. The explicit list includes the Sep. 24 11:30 performance and the 15:00 Shimizu birthday performance. The notice warns release dates/times may change. It does not prove a particular account watched or successfully accessed a recording.',
    content_sensitivity: 'official historical streaming schedule and device/service conditions',
    rights_status: 'metadata_and_limited_paraphrase_only; no stream, video or player assets mirrored',
    claims: [claimIds[2]],
  },
  {
    id: sourceIds[3],
    title: 'AKB48 Team 8官方：9月15日《月刊AKB48グループ新聞》新公演初日報導預告',
    url: 'https://www.akb48team8.jp/news/list/20170913-964196507448084.php',
    published_at: '2017-09-13',
    publication_date_status: 'Directly opened Team 8 official archive notice is dated Sep. 13, 2017 and advertises the Sep. 15 issue.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_print_media_preview_directly_opened',
    observed_via: 'Team 8 announced that the Sep. 15 Monthly AKB48 Group Newspaper issue would carry a two-page report on the new stage first day, with an explanation of each song and the full text of 太田奈緒’s essay. This is an official preview of a separate print-media route; it does not show who bought, read or retained the issue.',
    content_sensitivity: 'publicly announced print-media coverage; no article text mirrored',
    rights_status: 'metadata_and_limited_paraphrase_only; no article text, photos or newspaper scans mirrored',
    claims: [claimIds[3]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: 'AKB48官方搜尋索引保存的2017-09-18公告摘要列出Team 8「君も8で泣こうじゃないか」於9月23日三場、9月24日兩場及相同的16名預定出演者；分別安排左伴彩佳與清水麻璃亜生誕祭。公告的兒童票價按場次不同：部分日間場列小／中學生500円；實際cast、完演、觀眾及申請結果不由該預告證明。原detail頁本次回傳404，保留索引來源限制。',
    source_ids: [sourceIds[0]], event_date: '2017-09-23/2017-09-24', known_since: '2017-09-18',
    date_precision: 'The official search index gives the notice date and planned showtimes; direct detail-page retrieval currently returns 404.',
    verification_status: 'Official AKB48 indexed notice text; detail page unavailable in direct retrieval. Schedule and age-specific prices remain advance-announcement claims.',
    claim_type: 'TEAM8_KIMI8_SEPTEMBER_WEEKEND_SCHEDULE_BIRTHDAYS_AND_STUDENT_PRICE', module: 'THEATRE_ACCESS_TIME_OFF_AND_AGE_SPECIFIC_PRICE',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Store all 16 names as scheduled-only. Do not infer the later center for these performances from an earlier center-rotation announcement or fan diary. No player application, ticket result, actual attendance or general eligibility is known.',
  },
  {
    id: claimIds[1],
    claim: 'AKB48於2017-10-24公布10月29日「ハロウィン パーティー」兩場「君も8で泣こうじゃないか」公演：11:30場預定舉行横山結衣生誕祭；男性一般票3,100円、女性／高中生2,100円、小／中學生500円、學齡前兒童免費並須成人陪同。15:30場另列小／中學生限定12名的當日票安排。名單為預定且可變更，票額不代表一定可購得或入場。',
    source_ids: [sourceIds[1]], event_date: '2017-10-29', known_since: '2017-10-24',
    date_precision: 'The official notice directly lists both planned start times and access terms.',
    verification_status: 'Directly opened official AKB48 advance theatre notice; schedule, cast, birthday and same-day ticket are planned terms only.',
    claim_type: 'TEAM8_KIMI8_HALLOWEEN_BIRTHDAY_AND_CHILD_TICKET_ACCESS', module: 'THEATRE_ACCESS_AGE_PRICE_AND_LIMITED_SAME_DAY_SALES',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not infer actual performance completion, cast stability, ticket availability, lottery odds, child attendance or player access. Preschool accompaniment rule applies as printed; do not generalize it to other ages.',
  },
  {
    id: claimIds[2],
    claim: 'DMM於2017-09-22宣布：10月1日起高畫質劇場公演檔案可最早在公演三日後公開；9月28日或更早的公演則預定於10月1日12:00一併上架。公告清單包括9月24日Team 8兩場「君も8で泣こうじゃないか」，其中15:00為清水麻璃亜生誕祭。公開日期或時間仍可能調整；此公告不能證明玩家擁有相容裝置、付費資格、成功播放或看過。',
    source_ids: [sourceIds[2]], event_date: '2017-09-24/2017-10-01', known_since: '2017-09-22',
    date_precision: 'DMM directly states a planned Oct. 1, 12:00 release for the two Sep. 24 shows and labels the schedule subject to change.',
    verification_status: 'Directly opened official DMM notice; archive titles and release schedule are explicitly planned, not a player-viewing record.',
    claim_type: 'TEAM8_KIMI8_DMM_DELAYED_ARCHIVE_ACCESS_PLAN', module: 'LATER_MEDIA_ACCESS_AND_DEVICE_OR_SUBSCRIPTION_CONDITIONS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Use the explicit planned dates only. Do not apply current DMM prices or membership terms to 2017, and do not promise an archive release or successful playback.',
  },
  {
    id: claimIds[3],
    claim: 'Team 8於2017-09-13預告《月刊AKB48グループ新聞》9月號將於9月15日發售，並介紹該期包含新公演初日兩頁報導及太田奈緒作文全文。這支持一條和到場／網路串流不同的紙本後看途徑，不證明個別讀者買到、讀過、認同報導或長期保存。',
    source_ids: [sourceIds[3]], event_date: '2017-09-15', known_since: '2017-09-13',
    date_precision: 'The directly opened official Team 8 preview gives the planned issue sale date and describes its contents.',
    verification_status: 'Directly opened official Team 8 print-media preview; planned publication and contents are reported by the group site.',
    claim_type: 'TEAM8_KIMI8_FIRST_DAY_PRINT_RECAP_AND_CENTER_ESSAY_PREVIEW', module: 'DELAYED_PRINT_MEDIA_AND_SHARED_STAGE_MEMORY',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Paraphrase only. Do not mirror the essay, newspaper spread or photographs; do not treat the preview as a player memory or independent proof of every performance detail.',
  },
];

const aliases = new Map([
  ['高橋彩音', '髙橋彩音'],
  ['濱咲友菜', '濵咲友菜'],
]);
const byName = (name) => {
  const lookup = aliases.get(name) ?? name;
  const person = stagedMembers.find((row) => row.name_ja === lookup || row.name_ja === name);
  if (!person) throw new Error(`Missing canonical member identity for scheduled name ${name}`);
  return person;
};
const septemberNames = ['岡部麟','本田仁美','清水麻璃亜','高橋彩音','左伴彩佳','服部有菜','橋本陽菜','平野ひかる','永野芹佳','山田菜々美','濱咲友菜','人見古都音','下尾みう','行天優莉奈','寺田美咲','下青木香鈴'];
const halloweenNames = ['横山結衣','佐藤朱','小田えりな','歌田初夏','横道侑里','服部有菜','野田陽菜乃','橋本陽菜','髙橋彩香','永野芹佳','中野郁海','行天優莉奈','高岡薫','吉田華恋','谷口もか','宮里莉羅'];
const membersSeptember = septemberNames.map(byName);
const membersHalloween = halloweenNames.map(byName);
const topic = 'akb_2017_team8_kimi8_weekend_access_and_delayed_media_shared_topic';

const groupEventRows = [
  {
    id: eventIds[0], generation: null,
    group_relation: 'AKB48 listed five Sep. 23–24 stage performances and a common planned cast of 16. The two dates included 左伴彩佳 and 清水麻璃亜 birthday festivals. Some daytime elementary/middle-school ticket prices were listed at 500 yen. The original detail page now returns 404, so the content is retained from the official search-index text and marked accordingly.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: membersSeptember.map((row) => row.id), scheduled_member_names_ja: septemberNames,
    event_date: '2017-09-23/2017-09-24', known_since: '2017-09-18', kind: 'team8_kimi8_september_weekend_announced_schedule',
    source_ids: [sourceIds[0]], claim_ids: [claimIds[0]],
    verification_status: 'Official notice text is recoverable from search index; direct detail page unavailable. All cast data is schedule-only.',
    actual_attendance: 'Performance completion, per-show actual cast, applications, ticket outcomes, child attendance and audience count are unknown in this batch.',
    playability: 'research_only; school/work calendars, travel, ticket choice, attendance and fan memory are not implemented',
    scope_note: 'Keep the 16 named members in scheduled-only fields. Keep birthday show times and age-based ticket details attached to their specific dates; do not treat the posted price as affordability or admission.',
    related_event_ids: [eventIds[2], eventIds[3]],
  },
  {
    id: eventIds[1], generation: null,
    group_relation: 'The AKB48 notice planned two Halloween-themed Team 8 shows, a Yokoyama birthday festival and a narrowly capped same-day child ticket opportunity. The cast could change.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: membersHalloween.map((row) => row.id), scheduled_member_names_ja: halloweenNames,
    event_date: '2017-10-29', known_since: '2017-10-24', kind: 'team8_kimi8_halloween_party_and_age_specific_ticket_notice',
    source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
    verification_status: 'Directly opened official pre-event schedule and terms; not a completion report.',
    actual_attendance: 'The page provides two planned showtimes and a scheduled cast. Completion, cast changes, same-day ticket sales and actual attendance are not established here.',
    playability: 'research_only; no minor or family ticket path, seat draw, guardian decision or attendance is implemented',
    scope_note: 'Store all 16 names as planned performers. Preserve the 12-place limit for the 15:30 child same-day sale; do not turn it into a general walk-in option.',
    related_event_ids: [eventIds[0]],
  },
  {
    id: eventIds[2], generation: null,
    group_relation: 'DMM scheduled the Sep. 24 11:30 and 15:00 performances for high-quality archive release on Oct. 1 at 12:00. This gives a later viewing route in the published schedule but does not establish individual account eligibility or playback.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-09-24/2017-10-01', known_since: '2017-09-22', kind: 'team8_kimi8_dmm_archive_release_schedule',
    source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    verification_status: 'Official DMM archive notice directly opened; release schedule explicitly labeled planned and changeable.',
    actual_attendance: 'The notice names two archived-show listings and a planned release date. Actual upload completion, account access and individual viewing remain unknown.',
    playability: 'research_only; service membership, device compatibility, costs, internet access and later viewing are not implemented',
    scope_note: 'Do not reuse modern DMM price or eligibility terms for 2017. Preserve delayed viewing as an option; the player may skip it or never encounter it.',
    related_event_ids: [eventIds[0], eventIds[3]],
  },
  {
    id: eventIds[3], generation: null,
    group_relation: 'Team 8 previewed a Sep. 15 print issue with a two-page new-stage first-day report and 太田奈緒’s essay. It is a distinct later-access route from the live show and DMM archive.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [byName('太田奈緒').id], scheduled_member_names_ja: ['太田奈緒'],
    event_date: '2017-09-15', known_since: '2017-09-13', kind: 'team8_kimi8_first_day_print_media_preview',
    source_ids: [sourceIds[3]], claim_ids: [claimIds[3]],
    verification_status: 'Official Team 8 preview directly opened; print issue date and contents are announced, but audience receipt is not known.',
    actual_attendance: 'This is a publication preview, not evidence that a specific reader bought, read, saved or agreed with the article.',
    playability: 'research_only; print purchase, shared reading, translation and later memory are not implemented',
    scope_note: 'Do not store or reproduce the essay or newspaper pages. Ota’s scheduled media feature is not a member-to-player interaction.',
    related_event_ids: [eventIds[0], eventIds[2]],
  },
];

const scheduledRows = [
  ...membersSeptember.map((person, index) => ({
    person, name: septemberNames[index], groupEventId: eventIds[0], sourceId: sourceIds[0], claimId: claimIds[0],
    dates: '2017-09-23/2017-09-24', knownSince: '2017-09-18', suffix: 'september',
  })),
  ...membersHalloween.map((person, index) => ({
    person, name: halloweenNames[index], groupEventId: eventIds[1], sourceId: sourceIds[1], claimId: claimIds[1],
    dates: '2017-10-29', knownSince: '2017-10-24', suffix: 'halloween',
  })),
];
const memberRows = scheduledRows.map((row, index) => ({
  id: `akb15-member-h165-scheduled-${row.suffix}-${String(index + 1).padStart(2, '0')}-${row.person.id.split(':')[1]}`,
  generation: null, cohort: 'チーム8', member_id: row.person.id, member_name_ja: row.name,
  event_date: row.dates, known_since: row.knownSince, kind: 'officially_announced_theatre_cast_scheduled_only', topic_group: topic,
  related_event_id: row.groupEventId, source_ids: [row.sourceId], claim_ids: [row.claimId],
  verification_status: `${row.name} appears only in a pre-event cast notice; this row records a scheduled candidate, not completed attendance or a member-year.`,
  content_sensitivity: 'public official cast schedule; no private traits or audience reaction inferred',
  member_year_counted: false, research_target_tier: 'scheduled-only member candidate attached to one shared group topic; not a completed personal topic',
  participation_role: 'Named in an advance lineup. No individual performance moment, center assignment, attendance or response is verified by this schedule row.',
  playability: 'research_only; player awareness, attendance and memory are not implemented',
  date_precision: 'The official notice gives a scheduled date range; performance completion and actual lineup are not established.',
  scope_note: 'Keep this candidate separate from actual reported performance history. Do not use it to satisfy an annual member-event target or membership-year coverage.',
}));

function upsert(rows, row, label) {
  const old = rows.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Refusing to overwrite different ${label} ${row.id}`);
  if (!old) rows.push(row);
}
for (const row of sourceRows) upsert(sources, row, 'source');
for (const row of claimRows) upsert(claims, row, 'claim');
for (const row of groupEventRows) upsert(events, row, 'event');
for (const row of memberRows) upsert(memberEvents, row, 'member event');

const matrixRow = {
  id: 'H165', subject: '2017 Team 8「君も8（エイト）で泣こうじゃないか」公演週末場次、年齡票務與延後媒體接觸',
  year_range: '2017', claim_ids: claimIds, claim_source: pack + '/claims.json',
  research_status: 'Official schedules show five Sep. 23–24 performances and two Oct. 29 Halloween performances with date-specific birthdays and student prices. DMM listed a planned Oct. 1 archive release for two Sep. 24 shows; Team 8 separately previewed a Sep. 15 newspaper report of the opening stage. The Sep. 23–24 official notice detail page now returns 404 and is preserved from the official search-index text. No source in this batch establishes the actual later center assignments for 小田えりな or 下尾みう.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep every announced cast scheduled-only; add 32 member-event candidates with member_year_counted:false and no new verified year. Preserve exact show-specific student prices, the 12-place Oct. 29 15:30 child same-day ticket limit, and the distinction among live theatre, scheduled DMM archive, and print preview. Do not infer center assignments from the Aug. 8 plan or from fan recollection; no actual center rotation date for 小田えりな／下尾みう is verified in this batch. Avoid current DMM terms, actual audience figures, player attendance or universal response. All vignettes are research-only; runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...eventIds.map((id) => pack + '/events.json#' + id),
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2017-team8-center-rotation-media-access-h165.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'This batch supplies sourced theatre access and delayed-media material for research/design only. The planned center rotation and cast schedules are not proof of player access or actual later attendance; no new gameplay is implemented.',
};
upsert(historyMatrix.rows, matrixRow, 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', historyMatrix);
write('output/r15-h165-apply-summary.json', {
  batch: 'H165', research_only: true, runtime_changed: false,
  sources_added: sources.length - sourceCountBefore || sourceRows.length,
  claims_added: claims.length - claimCountBefore || claimRows.length,
  group_events_added: events.length - eventCountBefore || groupEventRows.length,
  member_event_rows_added: memberEvents.length - memberCountBefore || memberRows.length,
  source_ids: sourceIds, claim_ids: claimIds, group_event_ids: eventIds,
  scheduled_names_september: septemberNames, scheduled_names_halloween: halloweenNames,
  newly_verified_member_years: [], member_year_denominator: null, matrix: historyMatrix.counts,
});
console.log(JSON.stringify({ batch: 'H165', source_count: sources.length, claim_count: claims.length, group_event_count: events.length, member_event_count: memberEvents.length, scheduled_only_rows_added: memberRows.length, new_member_years: 0, matrix: historyMatrix.counts }));
