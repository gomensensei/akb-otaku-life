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

const planned = [
  '岡部麟','本田仁美','清水麻璃亜','髙橋彩音','吉川七瀬','小栗有以','小田えりな','佐藤栞',
  '左伴彩佳','北玲名','永野芹佳','太田奈緒','濵咲友菜','行天優莉奈','吉田華恋','倉野尾成美',
];
const cast = [...planned];
const helpers = ['横山結衣'];
const participants = [...cast, ...helpers];
const newSources = [
  {
    id: 'AKB15-S824', title: 'AKB48 Team 8官方：新潟縣全國巡演預告出演名單',
    url: 'https://www.akb48team8.jp/news/kanto/20160210-086941123478229.php', published_at: '2016-02-10',
    publication_date_status: 'Official lineup notice dated February 10, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_niigata_scheduled_lineup_directly_opened',
    observed_via: 'The notice lists 16 planned members for March 5 at 新潟県民会館, gives two show times, warns that illness may prevent participation, and says ticket details would be announced later. Its printed member name 北玲奈 maps to the existing canonical identity 北玲名; no extra person is created. It does not establish attendance or ticket eligibility.',
    content_sensitivity: 'public_future_lineup_notice; scheduled names are not confirmed attendance', claims: ['AKB15-C823'],
  },
  {
    id: 'AKB15-S825', title: 'AKB48 Team 8官方：新潟縣公演完場回顧與公開舞台題材',
    url: 'https://www.akb48team8.jp/report/kanto/20160309-720603639326960.php', published_at: '2016-03-09',
    publication_date_status: 'Official post-event report dated March 9, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_niigata_tour_post_event_report_directly_opened',
    observed_via: 'The article confirms the March 5 show at 新潟県民会館, names 16 principal cast members and separately identifies 横山結衣 as a helper who appeared in part. Its printed member name 北玲奈 maps to the existing canonical identity 北玲名; no extra person is created. It reports public stage details for 佐藤栞, 本田仁美, 倉野尾成美, MC participants, 北原里英’s public letter and a letter from 佐藤栞’s mother. The family letters are summarized only; no private player access or audience-wide response is inferred.',
    content_sensitivity: 'public_group_performance_and_summarized_public_family_letters; no letter text reproduced', claims: ['AKB15-C824','AKB15-C825'],
  },
  {
    id: 'AKB15-S826', title: 'AKB48 Team 8官方2016年3月活動日記索引：新潟巡演後續入口',
    url: 'https://www.akb48team8.jp/report/201603/index.php', published_at: null,
    publication_date_status: 'Official monthly activity-diary index directly reviewed on October 28, 2026; linked article bodies were not opened for this claim.', retrieved_at: '2026-10-28',
    source_level: 'A_official_monthly_activity_archive_index_metadata_only',
    observed_via: 'The index lists a March 9 tour-note title and two March 10 photo/off-shot titles for the Niigata performance. This supports displayed titles, dates and distinct links only, not article contents, image content, photographer identities, audience reach or player viewing.',
    content_sensitivity: 'official_followup_publication_metadata_only; no images copied', claims: ['AKB15-C826'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C823',
    claim: 'Team 8官方於2016年2月10日公布新潟縣公演的16名預定成員，預定3月5日在新潟県民会館舉行晝夜兩場，並提醒成員可能因身體不適等原因缺席；售票詳情當時另待公告。這是計劃名單，不代表已出演或玩家有票。',
    source_ids: ['AKB15-S824'], event_date: '2016-02-10', scheduled_event_date: '2016-03-05', known_since: '2016-02-10',
    date_precision: 'Official lineup notice dated February 10 for March 5; ticket details were deferred.',
    verification_status: 'verified_official_scheduled_lineup_and_two_show_notice_only', claim_type: 'SCHEDULED_MEMBER_LINEUP', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed',
  },
  {
    id: 'AKB15-C824',
    claim: 'AKB48 Team 8官方於2016年3月9日回顧3月5日在新潟県民会館舉行的新潟縣公演，列16名主cast，並另記錄青森代表横山結衣作為協助成員部分出演。她不在2月10日的16名主cast預告名單內；預告與完場回顧的證據分開保存。',
    source_ids: ['AKB15-S825','AKB15-S824'], event_date: '2016-03-05', known_since: '2016-03-09',
    date_precision: 'The March 9 retrospective identifies the completed March 5 performance and reported cast.',
    verification_status: 'verified_official_post_event_report_with_separately_listed_helper', claim_type: 'GROUP_PERFORMANCE_OUTCOME', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed',
  },
  {
    id: 'AKB15-C825',
    claim: '官方完場回顧記錄新潟代表佐藤栞以「わるきー」作前座演出，並在多首主曲擔任Center；本田仁美、倉野尾成美與協助出演的横山結衣表演曾在「AKBINGO! CUP ダンスロワイヤル」獲勝的舞蹈。文章亦記錄小田えりな、吉川七瀬、岡部麟、太田奈緒及永野芹佳、濵咲友菜的不同MC題材；晝場有北原里英來信，夜場有佐藤栞母親的公開信。這些是官方文章對舞台內容的描述，不推定玩家到場、收視、家書內容或全體觀眾反應。',
    source_ids: ['AKB15-S825'], event_date: '2016-03-05', known_since: '2016-03-09',
    date_precision: 'Public role and programme details are attributed to the March 9 official retrospective; segment timing is not individually established.',
    verification_status: 'verified_official_reported_public_stage_roles_and_programme', claim_type: 'GROUP_PROGRAMME_AND_PUBLIC_STAGE_ROLES', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; family letters summarized only',
  },
  {
    id: 'AKB15-C826',
    claim: 'Team 8官方2016年3月活動日記索引列出新潟縣公演後的「全国ツアーノート in 新潟」入口（顯示日期2016年3月9日），以及兩篇照片／off-shot條目（顯示日期2016年3月10日）。索引未核文章正文、照片內容、攝影者、可及性或玩家閱覽。',
    source_ids: ['AKB15-S826'], event_date: '2016-03-09/2016-03-10', known_since: '2016-03-09',
    date_precision: 'The official monthly index displays March 9 for the notebook and March 10 for two photo/off-shot entries.',
    verification_status: 'verified_official_monthly_index_titles_and_dates_only', claim_type: 'LATER_MEDIA_ACCESS_LISTING', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official_index_titles_reviewed; linked articles not opened for content',
  },
];

const scheduledEventId = 'akb-2016-team8-niigata-lineup-announced';
const completedEventId = 'akb-2016-team8-niigata-tour-completed';
const photoEventId = 'akb-2016-team8-niigata-photo-entries-listed';
const notebookEventId = 'akb-2016-team8-niigata-tour-note-entry-listed';
const event = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  event({
    id: scheduledEventId, group_relation: '新潟縣公演預告列出當時計劃出演者與兩個場次，與後來的完場報告是不同證據時間。',
    member_ids: personIds(planned), member_names_ja: planned, event_date: '2016-02-10', known_since: '2016-02-10', scheduled_event_date: '2016-03-05', kind: 'niigata_tour_scheduled_cast',
    source_ids: ['AKB15-S824'], claim_ids: ['AKB15-C823'],
    verification_status: 'Official notice names 16 planned cast members and warns of possible absence; ticket details were deferred.',
    actual_attendance: 'Schedule evidence only; no actual attendance, player ticket or entry is established.',
    scope_note: 'No ticket price, eligibility, sales result or lottery odds inferred.', related_event_ids: [completedEventId],
  }),
  event({
    id: completedEventId, group_relation: '新潟代表佐藤栞在家鄉站擔任多首主曲Center；官方回顧同時記錄本地關聯與多位成員的舞台內容。',
    member_ids: personIds(participants), member_names_ja: participants, event_date: '2016-03-05', known_since: '2016-03-09', kind: 'completed_niigata_two_show_team8_tour',
    source_ids: ['AKB15-S825'], claim_ids: ['AKB15-C824','AKB15-C825'], related_event_ids: [scheduledEventId],
    verification_status: 'Official post-event report confirms the March 5 performance, names 16 principal cast and separately notes helper 横山結衣.',
    actual_attendance: 'The report records 佐藤栞’s opening performance and center role, the named dance-competition performance, several distinct MC segments, and two public letter segments. It does not establish any player’s attendance, broadcast exposure or private reaction.',
    scope_note: 'Treat roles as one shared group-performance topic; do not invent personal replies, reproduce family letters, or generalize audience response.',
  }),
  event({
    id: notebookEventId, group_relation: '官方月索引列出一個新潟巡演筆記的後續追看入口。', member_ids: [], member_names_ja: [], event_date: '2016-03-09', known_since: '2016-03-09', kind: 'niigata_tour_notebook_entry_listed',
    source_ids: ['AKB15-S826'], claim_ids: ['AKB15-C826'], related_event_ids: [completedEventId],
    verification_status: 'Official March archive index lists the tour-note title and date only; linked body not opened for content.',
    actual_attendance: 'Optional information route; body, access, reading and player exposure are not inferred.',
  }),
  event({
    id: photoEventId, group_relation: '官方月索引另列兩條新潟公演照片與off-shot資訊入口。', member_ids: [], member_names_ja: [], event_date: '2016-03-10', known_since: '2016-03-10', kind: 'niigata_photo_entries_listed',
    source_ids: ['AKB15-S826'], claim_ids: ['AKB15-C826'], related_event_ids: [completedEventId],
    verification_status: 'Official March archive index lists two photo/off-shot titles and displayed date only; linked bodies not opened for content.',
    actual_attendance: 'Optional information route; image contents, photographers, access and player viewing are not inferred.',
  }),
];

const roleNotes = {
  '佐藤栞': 'The official report identifies her as the Niigata representative, opening with 「わるきー」 and serving as center for most main songs; it summarizes two public letters addressed to her.',
  '本田仁美': 'The official report names her in the dance performance linked to the AKBINGO! CUP ダンスロワイヤル result.',
  '倉野尾成美': 'The official report names her in the dance performance linked to the AKBINGO! CUP ダンスロワイヤル result.',
  '横山結衣': 'The official report names her as a helper who appeared in part and in the reported dance performance; she is not on the 16-person principal roster.',
  '小田えりな': 'The official report attributes the daytime solo MC segment 「オダウントダウンTV」 to her.',
  '吉川七瀬': 'The official report attributes the nighttime 「こんなチーム8は嫌だ」 MC segment to her.',
  '岡部麟': 'The official report names her as an MC host with 太田奈緒 for 「しゃべくり008」.',
  '太田奈緒': 'The official report names her as an MC host with 岡部麟 and as pianist for the daytime closing song.',
  '永野芹佳': 'The official report names her in the 「ハマセリ」 comedy duo with 濵咲友菜.',
  '濵咲友菜': 'The official report names her in a unit performance and the 「ハマセリ」 comedy duo with 永野芹佳.',
};
const makeMemberRow = ({ name, scheduledOnly }) => {
  const person = findPerson(name);
  const eventId = scheduledOnly ? scheduledEventId : completedEventId;
  return {
    id: `akb15-member-h144-${scheduledOnly ? 'scheduled' : 'completed'}-${person.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: name,
    event_date: '2016-03-05', known_since: scheduledOnly ? '2016-02-10' : '2016-03-09',
    kind: scheduledOnly ? 'official_named_member_scheduled_niigata_tour_candidate' : 'official_named_member_topic_niigata_team8_tour',
    topic_group: 'akb_2016_team8_niigata_tour_shared_performance', related_event_id: eventId,
    source_ids: scheduledOnly ? ['AKB15-S824'] : ['AKB15-S825'],
    claim_ids: scheduledOnly ? ['AKB15-C823'] : ['AKB15-C824','AKB15-C825'],
    verification_status: scheduledOnly
      ? `H144 official Feb 10 notice lists ${name} as scheduled; this does not confirm attendance and is excluded from verified member-year totals.`
      : `H144 official post-event report names ${name} as a participant; ${roleNotes[name] ?? 'one shared group-performance topic only; no independent personal highlight inferred'}`,
    content_sensitivity: scheduledOnly ? 'public_scheduled_lineup_only_not_attendance' : 'public_group_performance_and_summarized_public_family_letters',
    member_year_counted: !scheduledOnly,
    research_target_tier: scheduledOnly ? 'scheduled_member_candidate_unconfirmed' : 'other_generation_2_topic_research_reference',
    playability: scheduledOnly
      ? 'research_only; a schedule may change; do not infer attendance, ticket access, or player viewing'
      : 'research_only; the player may attend if separately eligible, learn about it later, defer 推し choice, choose another interest or skip',
    date_precision: scheduledOnly
      ? 'The official Feb 10 notice gives a planned Mar 5 lineup; this is not a verified presence interval.'
      : 'The dated post-event report supports presence in this specific Mar 5, 2016 performance only; it does not establish formal accession, departure or uninterrupted membership.',
    scope_note: scheduledOnly
      ? 'Scheduled lineup candidate only; not counted as attendance. No post-event role or actual appearance is asserted.'
      : `新潟県公演. A shared group-performance credit is not an independent personal highlight. ${roleNotes[name] ?? ''}`.trim(),
  };
};
const newMemberEvents = [
  ...planned.map((name) => makeMemberRow({ name, scheduledOnly: true })),
  ...participants.map((name) => makeMemberRow({ name, scheduledOnly: false })),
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
    verification_status: `H144 official report records ${row.member_name_ja} in a dated 2016 public performance; membership boundaries remain unknown.`,
    scope: 'This supports presence in the reported performance only; it does not establish accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h144 = {
  id: 'H144', subject: '2016年Team 8新潟站預定名單、完場報告與後續媒體入口', year_range: '2016',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Official sources establish the Feb 10 scheduled list, Mar 5 Niigata show and Mar 9 report. The 16 principal performers match the scheduled list; 横山結衣 is separately identified as a helper who appeared in part. The official report records 佐藤栞’s public stage role, a dance performance tied to a reported AKBINGO! CUP result, several MC segments and two summarized public letter segments. The March archive index lists a tour-note and two photo/off-shot entries, but linked article bodies were not read. Thirty-three member rows preserve 16 scheduled-only candidates plus 17 retrospectively named participants; only the latter count as date-specific activity evidence. Ticket terms, player attendance, regional broadcast exposure and private reactions remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保存2016-02-10預定出演16人及可能缺席提示，不能當實際出席；保存3月5日完場報告的同一16名主cast與另列的協助出演者横山結衣，分開預告和完成名單。對佐藤栞、本田仁美、倉野尾成美、MC成員及公開家書只記有來源的團體舞台題材，不造個人對白或觀眾普遍反應。官方3月月索引另列3月9日ツアーノート與3月10日兩個照片入口；只保存標題日期，不猜正文／圖片／攝影者／玩家閱覽。新增16筆排程候選與17筆完場參與者共用題材；只17筆計活動日切片。票務、抽選、入場、個人收視與家書全文unknown；research-only，不改runtime／存檔／replay。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2016-team8-niigata-tour-h144.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Scheduled members are not evidence of player access or actual appearance. Date-specific group participation does not establish continuous membership. Official archive listing metadata does not establish article contents or player viewing.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H144'), h144];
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
write('output/r15-h144-apply-summary.json', {
  batch: 'H144', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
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
console.log(JSON.stringify({ batch: 'H144', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h144_rows: newMemberEvents.length, confirmed: newMemberEvents.filter((row) => row.member_year_counted).length, scheduled_only: newMemberEvents.filter((row) => !row.member_year_counted).length, identities: stagedMembers.length, matrix: matrix.counts }));
