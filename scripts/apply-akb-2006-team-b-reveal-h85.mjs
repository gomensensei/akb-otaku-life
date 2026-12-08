import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const ids = {
  auditionSource: 'AKB15-S526',
  eventNotice: 'AKB15-S527',
  attendeeIndex: 'AKB15-S528',
  auditionClaim: 'AKB15-C511',
  noticeClaim: 'AKB15-C512',
  actualClaim: 'AKB15-C513',
  auditionEvent: 'akb-2006-team-b-audition-progress-announcement',
  noticeEvent: 'akb-2006-first-anniversary-live-team-b-introduction-notice',
  actualEvent: 'akb-2006-first-anniversary-live-team-b-candidate-introduction',
};

const sources = [
  {
    id: ids.auditionSource,
    title: 'AKB48 Official Blog：チームBオーディション（二次審査連絡）',
    url: 'https://ameblo.jp/akihabara48/entry-10020089958.html',
    published_at: '2006-11-17T10:58:27+09:00',
    publication_date_status: 'The official blog page exposes the 2006-11-17 10:58:27 JST publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_group_blog_contemporary_audition_notice',
    observed_via: 'Directly opened the official AKB48 blog article. It says invitations to the second screening began around 19:00, about 200 applicants were expected for the Nov. 23 screening, and some applicants had mentioned admiring a member or wanting AKB to reach Tokyo Dome. The examples are unattributed, selected applicant remarks described by the blog author; they do not measure public recognition or represent every applicant. The post also recalls the earlier Team A application as based on an AKB48 project headline and 秋元康 production keyword.',
    content_sensitivity: 'public_audition_and_group_history; applicant examples are unattributed and paraphrased',
    claims: [ids.auditionClaim],
  },
  {
    id: ids.eventNotice,
    title: 'AKB48 Official Blog：NTT DoCoMo Presents AKB 1st Anniversary Live',
    url: 'https://ameblo.jp/akihabara48/entry-10021141148.html',
    published_at: '2006-12-06T10:22:22+09:00',
    publication_date_status: 'The official blog page exposes the 2006-12-06 10:22:22 JST publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_group_blog_contemporary_event_and_access_notice',
    observed_via: 'Directly opened the official AKB48 blog. It schedules a Dec. 9 live at Akihabara UDX AKIBA_SQUARE, doors 14:30 and a planned 15:00 start; says 200 NTT DoCoMo FOMA users would receive priority invitation, while non-FOMA users could also enter; and gives a mobile-site application opening of Dec. 7 at 22:00 until capacity. It says 20 people passed the Dec. 3 Team B audition and 18 were then planned for introduction at the live. The notice does not provide price, total capacity, application success odds, exact non-FOMA path, final lineup or proof that any applicant/player entered.',
    content_sensitivity: 'public_group_event_schedule_and_access_terms',
    claims: [ids.noticeClaim],
  },
  {
    id: ids.attendeeIndex,
    title: 'AKB48＠メモリスト：AKB48 1st ANNIVERSARY LIVE（チームB候補生お披露目） in UDX',
    url: 'https://akb48.blog.fc2.com/blog-entry-333.html',
    published_at: '2006-12-09T17:18:00+09:00',
    publication_date_status: 'The search-indexed article heading displays 2006-12-09 17:18 JST; direct page retrieval returned HTTP 403 on 2026-10-26, so page metadata and body require direct recheck.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_attendee_report_search_index_excerpt_direct_page_403',
    observed_via: 'A web search returned a long indexed excerpt of the same-day attendee report, including its timestamp, event sequence, 18 candidate introduction names and the writer’s caveat that the candidate details were heard by ear and might contain errors. A direct open on 2026-10-26 returned HTTP 403. The excerpt says the live began at 15:10, lists one observer’s estimate of about 1,000 attendees, and describes a FOMA phone gift/video call involving 柏木由紀 and her mother in Kagoshima. These are not official attendance figures, a transcript, a roster source, or universal audience reactions. All member-name links remain uncounted and provisional until the original is directly rechecked and identities reconciled.',
    content_sensitivity: 'public_event_observation_and_attributed_audience_reactions; no verbatim member dialogue reproduced',
    claims: [ids.actualClaim],
  },
];

const claims = [
  {
    id: ids.auditionClaim,
    claim: 'AKB48 Official Blog於2006-11-17 10:58:27 JST記錄，Team B二次審查通知約在當日19時開始，預計約200人參加11月23日的審查。文章作者舉出未具名應募者提到憧憬既有成員或希望AKB48登上東京ドーム，並將此解讀為團體逐漸被認知；這只是官方部落格轉述的少數例子與作者觀察，不是公眾認知調查或所有應募者立場。',
    source_ids: [ids.auditionSource],
    event_date: '2006-11-17/2006-11-23',
    known_since: '2006-11-17',
    date_precision: 'Dated official blog notice on Nov. 17; the Nov. 23 screening and approximately 200 invitees were stated as plans.',
    verification_status: 'directly_accessed_dated_official_blog_notice; approximately_200_is_planned_participant_count_not_actual_attendance; applicant_examples_are_unattributed',
    scope: 'Treat the second-generation expansion as a recruitment milestone and optional public awareness topic. Do not infer actual turnout, applicant identity, public fan counts, or that every 2006 player knew the audition. The quoted goals belong to selected unnamed applicants as paraphrased by the blog author.',
  },
  {
    id: ids.noticeClaim,
    claim: 'AKB48 Official Blog於2006-12-06 10:22:22 JST公告12月9日於秋葉原UDX「AKIBA_SQUARE」舉行一周年演出，開場14:30、預定15:00開始；200名NTT DoCoMo FOMA使用者可獲優先邀請，文章同時稱非FOMA使用者也可入場。官方開放的申請途徑為12月7日22:00起至額滿，連至當時的手機網站。公告稱12月3日有20名Team B候補生合格，當時預定18人於活動公開；未提供票價、總容量、中選率、非FOMA申請細節、最終登台名單或任何玩家出席證據。',
    source_ids: [ids.eventNotice],
    event_date: '2006-12-06/2006-12-09',
    known_since: '2006-12-06',
    date_precision: 'Official event notice dated Dec. 6; Dec. 9 show start is explicitly planned, and the candidate count is the notice-time plan.',
    verification_status: 'directly_accessed_dated_official_schedule_and_access_notice; 20_passed_and_18_planned_intro_are_distinct_counts',
    scope: 'Separate the 200 FOMA priority-invitation route from the statement that non-FOMA users could also enter. Do not invent event price, a general lottery, application-device compatibility, ticket probability, full venue capacity or actual player access. Keep 20 successful candidates distinct from 18 then planned for introduction.',
  },
  {
    id: ids.actualClaim,
    claim: 'AKB48官方Chronicle搜尋索引將2006-12-09記為Team A、Team K在UDX演出並公開Team B候補生。同期AKB48＠メモリスト文章的搜尋索引顯示頁面時間為當日17:18，並列18名候補生逐一介紹；文章作者明言此部分只靠現場聽取，可能有錯。本次直接開頁回傳403，故姓名拼法、逐人自我介紹與觀眾反應均保留為待直讀的觀演者候選，不計入成員年度覆蓋。索引摘要另記活動約15:10開始、作者估約1,000名觀眾，以及柏木由紀獲贈FOMA後與鹿兒島母親視訊；這些是單一觀眾的觀察／估計，不是官方逐字稿、驗票數或普遍反應。',
    source_ids: [ids.attendeeIndex, 'AKB15-S308'],
    event_date: '2006-12-09',
    known_since: '2006-12-09',
    date_precision: 'Official retrospective Chronicle and same-day report are available as search-indexed text; the attendee page direct fetch returned 403 and the original publication timestamp/body await direct recheck.',
    verification_status: 'official_retrospective_index_plus_same_day_attendee_report_index_excerpt; attendee_page_403; all_member_name_links_unresolved_or_provisional_and_uncounted',
    scope: 'Keep the officially planned 18 introductions separate from the indexed attendee’s 18-name transcription. Preserve 20 audition passers versus 18 planned/observed introductions without inferring the identities or status of two others. One observer’s count, memory and audience descriptions are not universal; do not turn the FOMA call into a private fan interaction.',
  },
];

const transcribedNames = ['磯怜奈','井上奈瑠','多田愛佳','大塚亜季','柏木由紀','片山陽加','菊池彩香','早乙女美樹','坂田涼','田名部生来','仲川遥香','仲谷明香','野口玲菜','藤島マリアチカ','堀江聖夏','松岡由紀','米沢瑠美','渡辺麻友'];
const groupEvents = [
  {
    id: ids.auditionEvent,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-11-17/2006-11-23',
    known_since: '2006-11-17',
    kind: 'team_b_audition_second_screening_notice',
    source_ids: [ids.auditionSource],
    claim_ids: [ids.auditionClaim],
    verification_status: 'dated_official_blog_notice; about_200_is_expected_screening_participants_not_actual_turnout',
    actual_attendance: 'The post announces notification and a planned second-stage screening; no completed screening record or attendee list is added in this batch.',
    playability: 'research_only; an optional news encounter about a new recruitment cohort, with no player awareness or event access assumed',
    scope_note: 'The two applicant aspirations are selected examples paraphrased by the official blog author, not named members, fan consensus, or public-opinion data.',
  },
  {
    id: ids.noticeEvent,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-12-09',
    known_since: '2006-12-06',
    kind: 'akb_first_anniversary_live_and_team_b_intro_advance_notice',
    source_ids: [ids.eventNotice],
    claim_ids: [ids.noticeClaim],
    verification_status: 'official_dated_advance_notice; event_schedule_and_access_routes_preserved_as_announced',
    actual_attendance: 'The official blog scheduled the event and candidate reveal. Completion is supported separately by retrospective official Chronicle indexing and one same-day attendee report index excerpt.',
    playability: 'research_only; FOMA priority, other users allowed, notice window and planned schedule may inform a future conditional encounter, but entry, cost, work leave and device compatibility are not simulated',
    scope_note: 'The schedule is Saturday Dec. 9 at UDX, planned doors 14:30/start 15:00. FOMA priority for 200 is not an exclusive attendance rule. No price, capacity, ticket odds, travel or player access is known here.',
  },
  {
    id: ids.actualEvent,
    generation: null,
    member_ids: ['akb-person:1198ff5e467b','akb-person:9c9a05fc7050','akb-person:e339e66c49e4','akb-person:43c72df71d48','akb-person:d05fc2cc24fd','akb-person:f1ddb5551ebd','akb-candidate:g3-kikuchi-ayaka','akb-person:4f08340fc3c6','akb-person:46719954dbf9','akb-person:46bb449f25c1','akb-person:d1345d339665','akb-person:fcb20afe6315','akb-person:faa9bdd8be7b','akb-person:88420298195c','akb-person:c04e8fb0f5f1','akb-person:a899b22c255e','akb-candidate:g3-watanabe-mayu'],
    member_names_ja: transcribedNames,
    member_names_as_transcribed_ja: transcribedNames,
    unresolved_member_names_ja: ['堀江聖夏'],
    event_date: '2006-12-09',
    known_since: '2006-12-09',
    kind: 'team_b_candidate_introduction_at_first_anniversary_live',
    source_ids: [ids.attendeeIndex, 'AKB15-S308', ids.eventNotice],
    claim_ids: [ids.actualClaim, ids.noticeClaim],
    verification_status: 'official_retrospective_chronicle_index_confirms_group_event; same_day_attendee_full_text_is_search_index_excerpt_only_direct_403; 18_names_and_identity_links_provisional',
    actual_attendance: 'The official retrospective index places the live and Team B candidate introduction at UDX on Dec. 9. The indexed attendee report says it began at 15:10 and transcribes 18 introductions, but direct page access returned 403. The reported approximately 1,000 audience is one observer estimate, not an official count.',
    playability: 'research_only; the reveal can support a later-fan discovery or same-day local encounter, but no ticket, player access, individual name recognition, quotation or fan reaction is implemented',
    scope_note: 'The official notice said 20 passed on Dec. 3 and 18 were planned for Dec. 9. The attendee excerpt reports 18 names but warns it may contain errors. Preserve source spellings; do not resolve 菊池彩香 to 菊地彩香 or identify 堀江聖夏 until the original is rechecked. A single attendee’s reported member reactions are not fan-wide consensus.',
  },
];

const staged = read(`${chronologyDir}/staged-members.json`);
const discoveries = read(`${milestoneDir}/member-discoveries.json`);
const allPeople = [...staged, ...discoveries];
const identityByReportedName = new Map([
  ...allPeople.map((person) => [person.name_ja, person]),
  ['菊池彩香', allPeople.find((person) => person.id === 'akb-candidate:g3-kikuchi-ayaka')],
  ['渡辺麻友', allPeople.find((person) => person.id === 'akb-candidate:g3-watanabe-mayu')],
]);
const memberCandidates = transcribedNames.flatMap((reportedName) => {
  const person = identityByReportedName.get(reportedName);
  if (!person) return [];
  const idPart = person.id.split(':')[1].replace(/[^a-z0-9-]/gi, '-');
  return [{
    id: `akb15-member-2006-team-b-intro-${idPart}`,
    generation: 3,
    cohort: '3期',
    member_id: person.id,
    member_name_ja: reportedName,
    event_date: '2006-12-09',
    known_since: null,
    kind: 'provisional_member_name_in_indexed_team_b_intro_report',
    topic_group: 'team_b_candidate_introduction_udx_2006-12-09_provisional',
    related_event_id: ids.actualEvent,
    source_ids: [ids.attendeeIndex, ids.eventNotice],
    claim_ids: [ids.actualClaim, ids.noticeClaim],
    verification_status: 'search_indexed_same_day_attendee_excerpt_only; direct_page_403; one_observer_says_names_were_heard_by_ear; identity_or_source_spelling_requires_review',
    content_sensitivity: 'public_candidate_introduction_report; no member-player relationship or private reaction inferred',
    member_year_counted: false,
    research_target_tier: 'other_generations_2_topics',
    playability: 'research_only; do not expose as a verified member choice or event until the original report and identity mapping are reviewed',
    date_precision: 'The official event notice names Dec. 9 as the planned reveal date; the individual association comes only from a search-indexed attendee report excerpt whose direct page currently returns 403.',
    scope_note: `Source-transcribed name: ${reportedName}. Keep this row uncounted and do not change formal accession or membership intervals. If later verification resolves the person and direct report content, replace this provisional link through the shared identity-resolution process; do not create a duplicate person by name alone.`,
  }];
});

const sourceRows = read(`${milestoneDir}/sources.json`);
const chronicle = sourceRows.find((row) => row.id === 'AKB15-S308');
if (!chronicle) throw new Error('H85 requires the existing official 2006 Chronicle source AKB15-S308.');
chronicle.claims = [...new Set([...(chronicle.claims ?? []), ids.actualClaim])];
const memberEvents = read(`${milestoneDir}/member-events.json`);
write(`${milestoneDir}/sources.json`, upsert(sourceRows, sources));
write(`${milestoneDir}/claims.json`, upsert(read(`${milestoneDir}/claims.json`), claims));
write(`${milestoneDir}/events.json`, upsert(read(`${milestoneDir}/events.json`), groupEvents));
write(`${milestoneDir}/member-events.json`, upsert(memberEvents, memberCandidates));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H85',
  title: '2006 Team B audition, FOMA access notice, and candidate introduction',
  year_range: '2006',
  claim_ids: [ids.auditionClaim, ids.noticeClaim, ids.actualClaim],
  research_status: 'Two directly opened official AKB48 blog notices support the Nov. 17 second-screening update and the Dec. 6 UDX event access/schedule: about 200 expected second-stage participants; 20 candidates reported passed on Dec. 3; 18 were planned for introduction on Dec. 9; 200 FOMA users had priority invitations, while non-FOMA users were also said to be able to enter. The same-day attendee report is available only as a search-index excerpt after direct fetch returned HTTP 403; its list of 18 names, reported 15:10 start, approximately 1,000 audience estimate and柏木由紀 phone-call description stay attributed and provisional. Seventeen name rows are retained as uncounted candidates with no membership intervals; 堀江聖夏 remains unresolved.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the distinction between the 20 audition passers, 18 planned introductions, and the 18 names transcribed by one attendee. The second-stage count is a plan, not actual turnout. Keep 200 FOMA priority invitations nonexclusive because the official notice says non-FOMA users could also enter; do not invent price, capacity, application odds, all-device compatibility or a confirmed access path for non-FOMA users. The attendee article is index-only/HTTP 403 and explicitly warns its heard names may be wrong: keep all 17 mapped rows uncounted, keep the unresolved 18th name separate, do not add membership years/presence slices, and do not reproduce its transcribed member dialogue or crowd opinions as universal fact. Any later game draft must allow local knowledge, remote/later discovery, existing-team focus, no application, missed timing and unknown entry outcome. Research-only; no runtime changes.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.auditionSource}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.eventNotice}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.attendeeIndex}`,
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S308',
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.auditionClaim}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.noticeClaim}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.actualClaim}`,
    'docs/research/akb-2006-team-b-audition-and-first-reveal.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds three group-event records and seventeen uncounted, provisional source-name candidates; no member-year rows, runtime choices, ticket or FOMA mechanics are implemented.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => ['full', 'fully_verified'].includes(row.runtime_status)).length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  acceptance: 'H85',
  sources_added: sources.length,
  claims_added: claims.length,
  group_events_added: groupEvents.length,
  provisional_member_candidates_added: memberCandidates.length,
  counted_member_topics_added: memberCandidates.filter((row) => row.member_year_counted).length,
  transcribed_names: transcribedNames.length,
  unresolved_names: groupEvents.at(-1).unresolved_member_names_ja,
  member_year_slices_added: 0,
  matrix: matrix.counts,
}, null, 2));
