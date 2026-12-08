import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const personId = (name) => `akb-person:${createHash('sha256').update(name).digest('hex').slice(0, 12)}`;

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const findPerson = (name) => {
  const person = stagedMembers.find((row) => row.name_ja === name);
  if (!person) throw new Error(`Missing canonical member identity: ${name}`);
  return person;
};
const personIds = (names) => names.map((name) => findPerson(name).id);

const scheduled = [
  '坂口渚沙','横山結衣','谷川聖','佐藤七海','早坂つむぎ','佐藤朱','舞木香純','岡部麟',
  '藤村菜月','横道侑里','服部有菜','山本亜依','橋本陽菜','北玲名','長久玲奈','近藤萌恵里',
];
const cast = [
  '坂口渚沙','横山結衣','谷川聖','佐藤七海','早坂つむぎ','佐藤朱','舞木香純','岡部麟',
  '横道侑里','服部有菜','山本亜依','橋本陽菜','北玲名','長久玲奈','近藤萌恵里','永野芹佳',
];
const helpers = ['小栗有以'];
const allParticipants = [...cast, ...helpers];

const newSources = [
  {
    id: 'AKB15-S821',
    title: 'AKB48 Team 8官方：岐阜県公演完場回顧與實際出演名單',
    url: 'https://www.akb48team8.jp/report/chubu/20160302-881380959482254.php',
    published_at: '2016-03-02',
    publication_date_status: 'Official post-event report dated March 2, 2016; directly opened and reviewed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_gifu_tour_post_event_report_directly_opened',
    observed_via: 'The report confirms the February 20, 2016 concert at 土岐市文化プラザ サンホール and describes two distinct daytime/night segments. It names 16 principal performers and separately lists 小栗有以 as a helper who appeared in part. It summarizes the local representative 服部有菜’s extensive center parts and solo MC, the prior Request Hour context for 横道侑里’s opening unit, the Valentine/White Day introduction themes, a reported 「ゆうな」 call, and an older-sister letter read on stage. The report is an official retrospective and does not establish any individual player’s access or reaction.',
    content_sensitivity: 'public_group_performance_and_summarized_public_family_letter; no letter text reproduced',
    claims: ['AKB15-C820', 'AKB15-C821'],
  },
  {
    id: 'AKB15-S822',
    title: 'AKB48 Team 8官方：岐阜県公演出演名單更新（2016-02-13）',
    url: 'https://www.akb48team8.jp/news/chubu/20160213-289900527001759.php',
    published_at: '2016-02-13',
    publication_date_status: 'Official schedule update dated February 13, 2016; directly opened and reviewed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_gifu_scheduled_lineup_update_directly_opened',
    observed_via: 'The notice names 16 planned performers for February 20 at 土岐市文化プラザ サンホール, states that the lineup had been partially changed, and cautions that members may not participate. The named schedule is not evidence that all 16 performed; the later event report supplies the distinct final report roster.',
    content_sensitivity: 'public_future_lineup_notice; scheduled names are not confirmed attendance',
    claims: ['AKB15-C819'],
  },
  {
    id: 'AKB15-S823',
    title: 'AKB48 Team 8官方活動日記索引：岐阜場照片及巡演筆記條目',
    url: 'https://www.akb48team8.jp/report/index.php?p=23',
    published_at: null,
    publication_date_status: 'Official maintained activity-diary index directly reviewed on October 28, 2026. It lists a March 2 member-photo entry and a February 25 tour-note entry; linked article bodies were not reviewed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_activity_diary_index_directly_reviewed_metadata_only',
    observed_via: 'The official index lists 「全国ツアー 岐阜県公演中にメンバーが撮影した写真を公開中！」 on 2016-03-02 and 「全国ツアーノート in 岐阜」 on 2016-02-25, with separate links. This supports the titles, displayed dates and existence of later information-entry routes only; it does not verify photo or notebook content, photographer identities, audience reach, or player viewing.',
    content_sensitivity: 'official_followup_publication_metadata_only; no images copied',
    claims: ['AKB15-C822'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C819',
    claim: 'Team 8官方於2016年2月13日刊出岐阜縣公演出演名單更新，列出16名預定成員，並註明出演成員有部分變更及可能因身體不適等情況缺席。這是2月20日晝夜兩場的計劃名單，不是已完成cast；後來完場報告列出的名單另作保存。',
    source_ids: ['AKB15-S822'],
    event_date: '2016-02-13', scheduled_event_date: '2016-02-20', known_since: '2016-02-13',
    date_precision: 'Official update dated February 13 with the planned February 20 show date; earlier list version and exact change history are not established.',
    verification_status: 'verified_official_scheduled_lineup_update_only',
    claim_type: 'SCHEDULED_MEMBER_LINEUP', module: 'GROUP_EVENTS', sensitivity: 'normal',
    rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed',
  },
  {
    id: 'AKB15-C820',
    claim: 'AKB48 Team 8官方回顧確認2016年2月20日在土岐市文化プラザ サンホール舉行岐阜縣巡演，列16名主cast，並另列小栗有以為部分出演的協助成員。最終報告名單含永野芹佳而未列在2月13日的預定名單中的藤村菜月；預告名單不等於實際出演。',
    source_ids: ['AKB15-S821', 'AKB15-S822'],
    event_date: '2016-02-20', known_since: '2016-03-02',
    date_precision: 'The March 2 post-event report gives the completed event date and reported final cast; the source is a retrospective.',
    verification_status: 'verified_official_post_event_report_with_cast_change_compared_to_prior_notice',
    claim_type: 'GROUP_PERFORMANCE_OUTCOME', module: 'GROUP_EVENTS', sensitivity: 'normal',
    rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed',
  },
  {
    id: 'AKB15-C821',
    claim: '官方回顧記錄靜岡代表横道侑里與近藤萌恵里、永野芹佳演出《奇跡は間に合わない》，並把這次演出連到她在2016年Request Hour獲宮澤佐江指名同台的回憶。文章稱地元岐阜代表服部有菜於大部分歌曲擔任Center，亦主持單獨MC並出岐阜相關問題；晝場有情人節自介題目與早坂つむぎ的ケーキ診斷，另有區域對抗、短劇及由橋本陽菜代讀服部家姐公開信。文章記錄現場有「ゆうな」呼喊；這只歸因於該官方回顧，不推作每位觀眾或玩家反應。',
    source_ids: ['AKB15-S821'],
    event_date: '2016-02-20', known_since: '2016-03-02',
    date_precision: 'Stage details are attributed to the March 2 official retrospective; the report does not assign exact times to each segment.',
    verification_status: 'verified_official_reported_stage_roles_and_public_audience_reaction',
    claim_type: 'GROUP_PROGRAMME_AND_PUBLIC_STAGE_ROLES', module: 'GROUP_EVENTS', sensitivity: 'normal',
    rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; family letter summarized only',
  },
  {
    id: 'AKB15-C822',
    claim: 'Team 8官方活動日記索引列出兩個岐阜公演後的資訊入口：「全国ツアーノート in 岐阜」標示2016年2月25日，以及「全国ツアー 岐阜県公演中にメンバーが撮影した写真を公開中！」標示2016年3月2日。索引未確認連結文章內容、照片攝影者、可及性或任何玩家閱覽。',
    source_ids: ['AKB15-S823'],
    event_date: '2016-02-25', known_since: '2016-02-25',
    date_precision: 'The official index displays the respective entry dates; article body details are outside this claim.',
    verification_status: 'verified_official_index_titles_and_dates_only',
    claim_type: 'LATER_MEDIA_ACCESS_LISTING', module: 'GROUP_EVENTS', sensitivity: 'normal',
    rights_status: 'metadata_only', content_review_status: 'official_index_titles_reviewed; linked articles unavailable',
  },
];

const scheduledEventId = 'akb-2016-team8-gifu-lineup-updated';
const completedEventId = 'akb-2016-team8-gifu-tour-completed';
const photoEventId = 'akb-2016-team8-gifu-photo-entry-listed';
const noteEventId = 'akb-2016-team8-gifu-tour-note-entry-listed';
const event = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  event({
    id: scheduledEventId, group_relation: '岐阜站的公開出演名單是預告，不同於之後完場報告記錄的實際舞台cast。',
    member_ids: personIds(scheduled), member_names_ja: scheduled,
    event_date: '2016-02-13', known_since: '2016-02-13', scheduled_event_date: '2016-02-20',
    kind: 'gifu_tour_scheduled_cast_update', source_ids: ['AKB15-S822'], claim_ids: ['AKB15-C819'],
    verification_status: 'Official lineup update names 16 planned performers and cautions that actual participation may change.',
    actual_attendance: 'This is a dated schedule update only. It does not establish that the listed members attended or performed.',
    scope_note: '藤村菜月 appears in the planned list but not in the later report’s final cast; no reason for the difference is inferred.',
    related_event_ids: [completedEventId],
  }),
  event({
    id: completedEventId, group_relation: '服部有菜在家鄉岐阜站以多首Center part與地方MC成為完場回顧的焦點之一。',
    member_ids: personIds(allParticipants), member_names_ja: allParticipants,
    event_date: '2016-02-20', known_since: '2016-03-02', kind: 'completed_gifu_two_show_team8_tour',
    related_event_ids: [scheduledEventId], source_ids: ['AKB15-S821'], claim_ids: ['AKB15-C820', 'AKB15-C821'],
    verification_status: 'Official retrospective confirms the completed tour date, names 16 principal cast members and separately notes 小栗有以 as a helper.',
    actual_attendance: 'The official article describes the request-hour-linked opening unit, Valentine/White Day self-introduction themes, the local member’s MC and hometown quiz, a regional contest, comedy, the reported audience call and a public family-letter segment. No private letter text is reproduced.',
    scope_note: 'No ticket outcome, individual player attendance, fan consensus, or personal interaction is inferred. The pre-event lineup and final retrospective are distinct records.',
  }),
  event({
    id: photoEventId, group_relation: '岐阜站後的官方索引列出一篇公演中成員拍攝照片的後續入口。',
    member_ids: [], member_names_ja: [], event_date: '2016-03-02', known_since: '2016-03-02',
    kind: 'gifu_member_photo_publication_entry_listed', related_event_ids: [completedEventId],
    source_ids: ['AKB15-S823'], claim_ids: ['AKB15-C822'],
    verification_status: 'Official activity index lists a dated title only; linked article contents and photographer names were not reviewed.',
    actual_attendance: 'Optional later information route only; no player access, viewing, or image content is inferred.',
  }),
  event({
    id: noteEventId, group_relation: '全國巡演的「ツアーノート」在官方索引中成為比完場回顧更早的延後追看入口。',
    member_ids: [], member_names_ja: [], event_date: '2016-02-25', known_since: '2016-02-25',
    kind: 'gifu_tour_notebook_publication_entry_listed', related_event_ids: [completedEventId],
    source_ids: ['AKB15-S823'], claim_ids: ['AKB15-C822'],
    verification_status: 'Official activity index lists the tour-note title and displayed date only; the linked article body was not reviewed.',
    actual_attendance: 'Optional later information route only; content, access and player reading are not inferred.',
  }),
];

const roleNotes = {
  '横道侑里': 'The official report names her in the opening unit 「奇跡は間に合わない」 and links it to the 2016 Request Hour performance selected by 宮澤佐江.',
  '近藤萌恵里': 'The official report names her in the opening unit 「奇跡は間に合わない」.',
  '永野芹佳': 'The official report names her in the opening unit and the completed final cast; she is absent from the February 13 planned list.',
  '服部有菜': 'The official report identifies the Gifu representative as performing center parts in most songs and hosting a solo MC with a hometown quiz; it also summarizes a public letter from her older sister.',
  '早坂つむぎ': 'The official report names her as the matinee MC host for a cake-diagnosis segment.',
  '谷川聖': 'The official report describes her matinee Valentine-themed self-introduction line; this is a reported public stage segment, not a private message to the player.',
  '橋本陽菜': 'The official report says she read a public letter from 服部有菜’s older sister during the night show; the letter text is not reproduced.',
  '小栗有以': 'The official report lists her separately as a helper who appeared in part; she is not included in the 16-person principal cast.',
};
const makeMemberRow = ({ name, scheduledOnly }) => {
  const person = findPerson(name);
  const eventId = scheduledOnly ? scheduledEventId : completedEventId;
  return {
    id: `akb15-member-h143-${scheduledOnly ? 'scheduled' : 'completed'}-${person.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: name,
    event_date: '2016-02-20', known_since: scheduledOnly ? '2016-02-13' : '2016-03-02',
    kind: scheduledOnly ? 'official_named_member_scheduled_gifu_tour_candidate' : 'official_named_member_topic_gifu_team8_tour',
    topic_group: 'akb_2016_team8_gifu_tour_shared_performance',
    related_event_id: eventId, source_ids: scheduledOnly ? ['AKB15-S822'] : ['AKB15-S821'],
    claim_ids: scheduledOnly ? ['AKB15-C819'] : ['AKB15-C820', 'AKB15-C821'],
    verification_status: scheduledOnly
      ? `H143 official Feb 13 lineup names ${name} as scheduled; this is not confirmed attendance and is excluded from verified member-year totals.`
      : `H143 official post-event report names ${name} in the completed Gifu event; ${roleNotes[name] ?? 'one shared group-performance topic only; no independent personal highlight inferred'}`,
    content_sensitivity: scheduledOnly
      ? 'public_scheduled_lineup_only_not_attendance'
      : 'public_group_performance_and_summarized_public_family_letter',
    member_year_counted: !scheduledOnly,
    research_target_tier: scheduledOnly ? 'scheduled_member_candidate_unconfirmed' : 'other_generation_2_topic_research_reference',
    playability: scheduledOnly
      ? 'research_only; a scheduled appearance may be announced and later differ; do not assume attendance, ticket access, or player viewing'
      : 'research_only; the player may attend if separately eligible, learn about it later, see a documented recap, defer 推し choice, choose another interest or skip',
    date_precision: scheduledOnly
      ? 'The official Feb 13 notice gives a planned Feb 20 lineup; the later official event report differs. This row is not a verified presence interval.'
      : 'The dated post-event report supports this specific Feb 20, 2016 performance only; it does not establish formal accession, departure, or uninterrupted membership.',
    scope_note: scheduledOnly
      ? 'Scheduled lineup candidate only; not counted as attendance. No post-event role or actual appearance is asserted.'
      : `岐阜県公演. A shared group-performance credit is not an independent personal highlight. ${roleNotes[name] ?? ''}`.trim(),
  };
};
const newMemberEvents = [
  ...scheduled.map((name) => makeMemberRow({ name, scheduledOnly: true })),
  ...allParticipants.map((name) => makeMemberRow({ name, scheduledOnly: false })),
];

const oldSourceIds = new Set(sources.map((row) => row.id));
const oldClaimIds = new Set(claims.map((row) => row.id));
const oldEventIds = new Set(events.map((row) => row.id));
const oldMemberIds = new Set(memberEvents.map((row) => row.id));
const sourcesUpserted = upsert(sources, newSources);
const claimsUpserted = upsert(claims, newClaims);
const eventsUpserted = upsert(events, newEvents);
const memberEventsUpserted = upsert(memberEvents, newMemberEvents);
for (const row of newMemberEvents.filter((candidate) => candidate.member_year_counted)) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2016])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific official Team 8 performance; no formal accession or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H143 official report records ${row.member_name_ja} in a dated 2016 public performance; membership boundaries remain unknown.`,
    scope: 'This supports presence in the reported performance only; it does not establish accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h143 = {
  id: 'H143', subject: '2016年Team 8岐阜站預定名單、完場報告與後續媒體入口', year_range: '2016',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Two directly opened official notices establish the February 13 scheduled lineup and the March 2 retrospective of the February 20 Gifu stop. The planned 16-person list and completed report’s 16-person cast differ: the later report includes 永野芹佳 and not 藤村菜月; 小栗有以 is separately listed as a helper. The official report contains several public stage-role details for 服部有菜, 横道侑里 and named co-performers. An official activity index separately lists February 25 tour-note and March 2 photo entries, but their linked article bodies were not reviewed. Thirty-three member rows preserve 16 scheduled-only candidates and 17 confirmed event participants/helpers; only the latter count for date-specific member-year evidence. Ticket access, individual attendance, media reach and player reaction remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保存2016-02-13預定岐阜cast與官方「名單有部分變更／可能缺席」提示，明確不作實際出席；再用2016-03-02官方完場回顧記錄2月20日兩場、最終16名主cast及另列協助的東京代表小栗有以。保留預告名單中的藤村菜月及完場報告中的永野芹佳差異，不推替換原因。以官方來源記錄服部有菜家鄉MC與大部分歌曲Center敘述、横道侑里Request Hour回響、晝場自介與早坂ケーキ診斷、橋本陽菜代讀公開家書等，不重述家書文字。官方活動日記索引另列2月25日ツアーノート及3月2日照片文章；因正文未讀，只記標題與日期。新增16筆未計數預定成員候選、17筆完場共享成員題材及4筆團體時間線事件；只有17筆完場參與者計作日期活動證據。票價、中選、入場、玩家看過照片／筆記及個人感受均unknown；research-only，不改runtime／存檔／replay。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2016-team8-gifu-tour-h143.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. The planned cast is not the final cast. Do not treat 16 scheduled-only member candidates as confirmed activity or complete membership spans. Archive listing metadata does not establish media contents or viewing.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H143'), h143];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sourcesUpserted);
write(`${pack}/claims.json`, claimsUpserted);
write(`${pack}/events.json`, eventsUpserted);
write(`${pack}/member-events.json`, memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h143-apply-summary.json', {
  batch: 'H143', sources_added: newSources.length,
  claims_added: newClaims.length,
  group_events_added: newEvents.length,
  member_event_rows_added: newMemberEvents.length,
  sources_inserted_this_run: newSources.filter((row) => !oldSourceIds.has(row.id)).length,
  claims_inserted_this_run: newClaims.filter((row) => !oldClaimIds.has(row.id)).length,
  group_events_inserted_this_run: newEvents.filter((row) => !oldEventIds.has(row.id)).length,
  member_event_rows_inserted_this_run: newMemberEvents.filter((row) => !oldMemberIds.has(row.id)).length,
  confirmed_member_rows: newMemberEvents.filter((row) => row.member_year_counted).length,
  scheduled_only_member_rows: newMemberEvents.filter((row) => !row.member_year_counted).length,
  distinct_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  member_year_pairs: [...new Set(newMemberEvents.filter((row) => row.member_year_counted).map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`))].length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H143', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h143_member_event_rows: newMemberEvents.length, confirmed: newMemberEvents.filter((row) => row.member_year_counted).length, scheduled_only: newMemberEvents.filter((row) => !row.member_year_counted).length, identities: stagedMembers.length, matrix: matrix.counts }));
