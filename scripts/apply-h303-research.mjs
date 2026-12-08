import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const backupDir = resolve(root, 'output/r15/backups/h303-before-apply');
const read = (key) => JSON.parse(readFileSync(resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(resolve(root, paths[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sources = read('sources');
const claims = read('claims');
const events = read('events');
const memberEvents = read('memberEvents');
const coverage = read('coverage');
const matrix = read('matrix');
const h303EventId = 'akb-2007-m1-grand-prix-nachinon-second-round';
const h303MemberIds = [
  'akb15-member-h303-m1-nachinon-2007-sato-natsuki',
  'akb15-member-h303-m1-nachinon-2007-noro-kayo',
];
if (sources.some((row) => ['AKB15-S1339', 'AKB15-S1340'].includes(row.id)) || claims.some((row) => row.id === 'AKB15-C1353') || events.some((row) => row.id === h303EventId) || memberEvents.some((row) => h303MemberIds.includes(row.id)) || matrix.rows.some((row) => row.id === 'H303')) {
  throw new Error('H303 identifiers already exist; refusing to apply twice.');
}
if (sources.length !== 1337 || claims.length !== 1352 || events.length !== 1059 || memberEvents.length !== 3906 || matrix.counts.rows !== 291 || matrix.counts.checks !== 290 || matrix.counts.gap !== 274) {
  throw new Error('H302 corpus baseline changed; refusing to apply against an unexpected snapshot.');
}

mkdirSync(backupDir, { recursive: true });
for (const key of Object.keys(paths)) {
  const sourcePath = resolve(root, paths[key]);
  const backupPath = resolve(backupDir, paths[key]);
  mkdirSync(resolve(backupPath, '..'), { recursive: true });
  if (existsSync(backupPath)) throw new Error(`H303 backup already exists: ${backupPath}`);
  copyFileSync(sourcePath, backupPath);
}

const sourcesToAdd = [
  {
    id: 'AKB15-S1339',
    title: 'M-1グランプリ2007官方檔案：東京第二回戰參賽者名單',
    url: 'https://www.m-1gp.com/archive/2007/1103.htm',
    published_at: null,
    publication_date_status: 'The official competition archive identifies the round and date in the page title; the original page publication timestamp is not displayed.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_event_archive',
    observed_via: 'Directly opened the M-1 Grand Prix 2007 archive page for the November 3 Tokyo second round at Laforet Harajuku. The official contestant list includes なちのん（㈱ＡＫＳ）. The text extraction does not expose the archived red pass/fail formatting, so use ORICON for the reported result.',
    content_sensitivity: 'Public competition archive metadata; no private information.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no photograph or full entry list copied',
    claims: ['AKB15-C1353'],
    retrieval_status: 'Direct official archive page opened; confirms the dated round and that なちのん appears in its contestant list, not the advancement result.',
  },
  {
    id: 'AKB15-S1340',
    title: 'ORICON：AKB48發漫才組合「なちのん」參加M-1第二回戰',
    url: 'https://www.oricon.co.jp/news/49351/full/',
    published_at: '2007-11-04T06:00:00+09:00',
    publication_date_status: 'ORICON article page shows the original publication time 2007-11-04 06:00 JST and a later 2016 update.',
    retrieved_at: '2026-11-15',
    source_level: 'B_contemporary_trade_press',
    observed_via: 'Directly opened the contemporaneous report. It identifies AKB48 members 佐藤夏希 and 野呂佳代 as duo なちのん; reports their November 3 second-round appearance in Harajuku and non-advancement to the 28 acts proceeding to round three; says they rehearsed at a Takeshita-dori fast-food shop and that 佐藤夏希 described using phone rehearsals because work left little time. It also reports that both voiced interest in trying again the following year; this is a stated intention, not evidence of a later entry. These statements are reported performance context, not a general fact about every member or a measured scheduling policy.',
    content_sensitivity: 'Contemporaneous report about public competition activity and attributed remarks; no private conduct inferred.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no article text or images copied',
    claims: ['AKB15-C1353'],
    retrieval_status: 'Article body directly opened; publication date and round outcome visible. Avoid repeating the article’s promotional framing as a population or industry statistic.',
  },
];

const claim = {
  id: 'AKB15-C1353',
  claim: 'M-1グランプリ2007官方檔案把「なちのん（㈱ＡＫＳ）」列入2007-11-03東京第二回戰參賽名單。ORICON同期報道確認組合由AKB48的佐藤夏希、野呂佳代組成，當日於原宿出賽且未進入晉級第三回戰的28組；報道另稱二人在竹下通り一間速食店對稿，佐藤夏希表示工作安排令準備時間有限，曾以電話排練。報道亦稱兩人希望來年再挑戰，這是當時表態，不是後續參賽證據。這是兩位成員的一次公開競賽題材與媒體報道，不宣稱為全體成員經歷、全日本首次偶像參賽或玩家親身觀賽。',
  source_ids: ['AKB15-S1339', 'AKB15-S1340'],
  event_date: '2007-11-03',
  known_since: '2007-11-04',
  valid_from: null,
  valid_to: null,
  date_precision: 'The official M-1 archive page names the November 3 second round and contestant; ORICON reports the appearance and outcome the next morning. No admission, broadcast or player-access route is established.',
  verification_status: 'official archived contestant list plus contemporaneous ORICON event report; named duo and non-advancement corroborated; no complete audience record or general contestant-rate inference',
  claim_type: '2007_AKB48_MEMBERS_NACHINON_M1_SECOND_ROUND_SHARED_PUBLIC_WORK_TOPIC',
  module: 'MEMBER_PUBLIC_WORK_AND_CROSS_GENRE_ACTIVITY',
  sensitivity: 'normal',
  content_sensitivity: 'Named public performance, competition result and work-schedule statement reported at the time; no private trait or member-to-fan interaction inferred.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The evidence supports only this pair and this tournament appearance. Do not treat the outlet’s description of idol participation as a measured claim that they were the first idols to enter M-1; do not infer a complete tournament ranking, ticket access, audience size, later result, or that the player attended.',
  content_review_status: 'Keep the competition page’s entry-list evidence separate from ORICON’s reported outcome and member remarks. Any player reaction, article access, fandom response or later memory is fictional and optional.',
};

const groupEvent = {
  id: h303EventId,
  generation: null,
  member_ids: ['akb-person:1db386f46abf', 'akb-person:956c0ecc3696'],
  member_names_ja: ['佐藤夏希', '野呂佳代'],
  group_relation: 'AKB48成員組成的漫才搭檔「なちのん」',
  event_date: '2007-11-03',
  known_since: '2007-11-04',
  kind: 'named_member_duo_m1_second_round_appearance_and_work_time_constraint_report',
  source_ids: ['AKB15-S1339', 'AKB15-S1340'],
  claim_ids: ['AKB15-C1353'],
  verification_status: 'Official archived second-round list includes なちのん; contemporaneous ORICON identifies the members, reports the outcome and attributes the work-time rehearsal constraint to 佐藤夏希.',
  actual_attendance: 'The competition appearance is reported by ORICON and the official archive lists the duo in that round. No venue attendance count or player attendance is known.',
  playability: 'research_only; no runtime event or ticket/access mechanic implemented. A future scenario may enter through next-day press, a friend’s conversation or no exposure at all; player schedule, region and reading access must be conditional.',
  scope_note: 'A two-member shared public-work topic, not a general AKB48 fan consensus. Preserve the reported outcome (did not advance from round two) without humiliation framing; treat ORICON’s “exceptionally rare” language as outlet characterization, not measured prevalence. The time constraint is attributed to 佐藤夏希 in this event only.',
  related_event_ids: [],
};

const memberRows = [
  {
    id: h303MemberIds[0], generation: 2, cohort: '2期', member_id: 'akb-person:1db386f46abf', member_name_ja: '佐藤夏希', event_date: '2007-11-03', announcement_date: null, known_since: '2007-11-04',
    kind: 'member_named_in_nachinon_m1_second_round_and_time_limited_rehearsal_report',
    topic_group: 'akb_2007_nachinon_m1_second_round_shared_topic', related_event_id: h303EventId,
    source_ids: ['AKB15-S1339', 'AKB15-S1340'], claim_ids: ['AKB15-C1353'],
    verification_status: 'Named by the official M-1 entrant list as part of なちのん and by contemporaneous ORICON; work-time remark is reported and attributed to this event only.',
    content_sensitivity: 'Public competition activity and attributed work-time remark; no private trait inferred.', member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics', playability: 'research_only; player article access and response are conditional and not implemented',
    date_precision: 'Official archive and contemporaneous report date the second-round appearance to 2007-11-03; ORICON publication on 2007-11-04 supplies the reported knowledge route.',
    scope_note: 'One shared 2007 topic for the named duo; this row does not imply the player attended or that her schedule generally followed this pattern.',
  },
  {
    id: h303MemberIds[1], generation: 2, cohort: '2期', member_id: 'akb-person:956c0ecc3696', member_name_ja: '野呂佳代', event_date: '2007-11-03', announcement_date: null, known_since: '2007-11-04',
    kind: 'member_named_in_nachinon_m1_second_round_and_time_limited_rehearsal_report',
    topic_group: 'akb_2007_nachinon_m1_second_round_shared_topic', related_event_id: h303EventId,
    source_ids: ['AKB15-S1339', 'AKB15-S1340'], claim_ids: ['AKB15-C1353'],
    verification_status: 'Named by the official M-1 entrant list as part of なちのん and by contemporaneous ORICON; the reported result belongs to this competition appearance only.',
    content_sensitivity: 'Public competition appearance; no private trait inferred.', member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics', playability: 'research_only; player article access and response are conditional and not implemented',
    date_precision: 'Official archive and contemporaneous report date the second-round appearance to 2007-11-03; ORICON publication on 2007-11-04 supplies the reported knowledge route.',
    scope_note: 'One shared 2007 topic for the named duo; this row does not imply the player attended or that her schedule generally followed this pattern.',
  },
];

for (const row of memberRows) {
  if (memberEvents.some((existing) => existing.id === row.id)) throw new Error(`Member event already exists: ${row.id}`);
}
for (const update of [
  { memberId: 'akb-person:1db386f46abf', name: '佐藤夏希', before: 4 },
  { memberId: 'akb-person:956c0ecc3696', name: '野呂佳代', before: 3 },
]) {
  const member = coverage.members.find((row) => row.id === update.memberId);
  const year = coverage.member_years.find((row) => row.member_id === update.memberId && row.year === 2007);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === '2期');
  const addition = memberRows.find((row) => row.member_id === update.memberId);
  if (!member || !year || !cohort || !addition || year.counted_topic_count !== update.before || year.counted_topic_ids.includes(addition.topic_group)) {
    throw new Error(`Unexpected H302 member-year coverage for ${update.name}.`);
  }
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(addition.topic_group);
  member.member_event_candidates.push({
    id: addition.id, event_date: addition.event_date, event_year: 2007, kind: addition.kind,
    topic_group: addition.topic_group, source_ids: addition.source_ids,
    verification_status: addition.verification_status, counted_toward_member_year_target: true,
  });
  member.event_count_by_verified_year['2007'] = (member.event_count_by_verified_year['2007'] ?? 0) + 1;
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(addition.id);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;

const matrixRow = {
  id: 'H303',
  subject: 'AKB48成員搭檔「なちのん」參加M-1グランプリ2007第二回戰',
  year_range: '2007-10-27 first round / 2007-11-03 second round',
  claim_ids: ['AKB15-C1353'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'M-1官方檔案列2007-11-03東京第二回戰參賽者，ORICON翌日具名佐藤夏希、野呂佳代及未能晉級結果；工作安排限時對稿內容只歸因當事報道，非全團職涯規律。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '只為具名搭檔建立一個2007共享topic；官方檔案列出參賽者，ORICON同期報道承擔出場結果及佐藤夏希的工作時間／電話排練敘述。保留未晉級的真實結果，不用羞辱式失敗敘事；不採納媒體「極為異例」為統計事實，也不稱全日本首次偶像參賽。兩人原有2007題材分別4→5與3→4，5題只是1–7期參考線、非硬性門檻。玩家可在翌日讀到報道、於同學／同事談話中接觸、略過或因當地媒體接觸不同而不觸發；不要求赴東京看現場。research-only，runtime gap；新增2來源／1主張／1團體事件／2共享成員候選，0身份／人年／日期事實。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1339',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1340',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1353',
    `data/research/2026-10-25-akb-milestones/events.json#${h303EventId}`,
    ...memberRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    'docs/research/akb-2007-nachinon-m1-second-round-work-time-h303.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增2來源／1主張／1具名搭檔競賽事件／2共享成員topic；沒有新增身份、人年或成員履歷日期事實。事件、玩家遭遇及回憶仍research-only，沒有連runtime。',
};

sources.push(...sourcesToAdd);
claims.push(claim);
events.push(groupEvent);
memberEvents.push(...memberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) {
  throw new Error('H303 history-matrix aggregate counts did not reconcile.');
}

write('sources', sources);
write('claims', claims);
write('events', events);
write('memberEvents', memberEvents);
write('coverage', coverage);
write('matrix', matrix);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator, dateFacts: 2586, matrix: matrix.counts }, null, 2));
