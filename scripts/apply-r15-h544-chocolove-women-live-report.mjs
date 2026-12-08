import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H544-2026-11-19-preapply-retry2');
const reportPath = 'docs/research/akb-2007-women-only-chocolove-as-run-h544.md';
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  dateRegister: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const documents = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const allPaths = [...Object.values(paths), ...documents];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const putJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const ensure = (condition, message) => { if (!condition) throw new Error(message); };

ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)), 'H544 retry backup/report already exists; inspect current state before applying.');
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const dateRegister = readJson(paths.dateRegister);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
ensure(summary.latest_research_batch === 'H543' && summary.h543_validated === true && summary.h543_validation_passed === 550 && summary.h543_validation_failed === 0, 'H544 requires the validated H543 baseline.');
ensure(sources.length === 2129 && claims.length === 2240 && events.length === 1592 && memberEvents.length === 5561 && dateRegister.date_evidence.length === 3673 && matrix.counts.rows === 528 && matrix.counts.checks === 527 && matrix.counts.gap === 510, 'H544 baseline totals changed; inspect before applying.');
ensure(!sources.some((row) => row.id === 'AKB15-S2134') && !claims.some((row) => row.id === 'AKB15-C2249') && !matrix.rows.some((row) => row.id === 'H544'), 'H544 identifiers already exist.');
const event = events.find((row) => row.id === 'akb-women-only-theater-performance-2007-06-03');
ensure(event && event.event_date === '2007-06-03' && event.member_names_ja.length === 0 && event.source_ids.includes('AKB15-S25'), 'Expected the existing unrostered first women-only theater event.');

mkdirSync(backup, { recursive: true });
for (const path of allPaths) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const source = {
  id: 'AKB15-S2134',
  title: 'BARKS：AKB48からユニット「Chocolove from AKB48」誕生與女性限定公演報道',
  url: 'https://barks.jp/news/596545/',
  published_at: null,
  publication_date_status: 'Direct page body does not display an exact article timestamp. It refers to the June 3 performance in the past tense and the June 6 release as upcoming; retain exact publication day as unknown.',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_music_media_event_report_directly_opened',
  retrieval_status: 'Directly opened BARKS article. Its body refers to the June 3 performance as completed and the June 6 release as upcoming, but does not display an exact publication timestamp.',
  observed_via: 'The article reports that AKB48’s first women-only theater live was held on June 3, 2007. It says Team K performed and that Chocolove from AKB48—秋元才加、中西里菜、宮澤佐江—appeared during the second encore, performing「明日は明日の君が生まれる」and「チョコレート」, followed by an interview with 秋元康 and the three members. It describes「300人もの女性ファン」in attendance; retain this as the outlet’s approximate report, not a verified headcount, capacity result or unique-audience statistic. Its descriptions of cheers and calls are the reporter’s account, not every attendee’s behavior.',
  content_sensitivity: 'Public group performance, named public work and media-reported crowd estimate; no private player-member interaction inferred.',
  rights_status: 'Event metadata and concise paraphrase only; no full article, lyrics, interview transcript, image, audio or video copied.',
  claims: ['AKB15-C2249'],
};
sources.push(source);

const claim = {
  id: 'AKB15-C2249',
  claim: 'BARKS’s directly opened report describes the 2007-06-03 first women-only AKB48 Theater live as completed and the June 6 debut release as upcoming; its exact publication day is not displayed. It describes a Team K performance followed at the second encore by Chocolove from AKB48 members 秋元才加、中西里菜 and 宮澤佐江, who performed「明日は明日の君が生まれる」and「チョコレート」and then took part in an interview with 秋元康. BARKS writes that「300人もの女性ファン」attended; treat 300 as the report’s approximate description because no counting method or audited headcount is supplied. The report does not identify the complete Team K stage roster, any individual ticket outcome, or a player’s attendance.',
  source_ids: ['AKB15-S2134', 'AKB15-S25'],
  event_date: '2007-06-03',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'BARKS article refers to the event as the June 3 live and the June 6 debut release as upcoming; exact article publication day is not displayed. AKB15-S25 separately confirms the event on June 4 as the previous day.',
  verification_status: 'Directly opened BARKS event report plus the dated official June 4 post-event account. The article refers to the June 6 release as upcoming, but its exact publication day is not displayed. The three named Chocolove performers and songs are supported by BARKS; its approximately 300 audience wording remains a media estimate without a documented method.',
  claim_type: 'AKB48_2007_FIRST_WOMEN_ONLY_THEATER_LIVE_CHOCOLOVE_AS_RUN_PERFORMANCE_AND_MEDIA_ESTIMATE',
  module: 'THEATER_ACCESS_AND_MEMBER_PUBLIC_WORK',
  sensitivity: 'normal',
  content_sensitivity: 'Public group performance, named performers and a bounded media audience estimate.',
  rights_status: 'Metadata and concise paraphrase only; no interview transcript, song lyrics, performance media or photographs copied.',
  content_review_status: 'Create one shared June 3 group-work topic for the three named Chocolove performers. Do not count Team K as a complete member cast; do not treat the reported 300 as an audited headcount or infer every attendee reaction, player presence, private relationship, or individual ticket outcome.',
};
claims.push(claim);

const performers = [
  { name_ja: '秋元才加', member_id: 'akb-person:b264a34e48ed', generation: 2, cohort: '2期' },
  { name_ja: '中西里菜', member_id: 'akb-person:34c54e5ca901', generation: 1, cohort: '1期' },
  { name_ja: '宮澤佐江', member_id: 'akb-person:6e30a19da54e', generation: 2, cohort: '2期' },
];
const topicGroup = '2007_first_women_only_theater_chocolove_performance';
const relatedEventIds = [...new Set([...(event.related_event_ids ?? []), 'akb-2007-spring-tour-osaka-finale-chocolove-reveal', 'akb-2007-chocolove-second-life-house-access', 'akb-chocolove-debut-song-online-stream-2007-06-06'])];
for (const performer of performers) {
  const member = coverage.members.find((row) => row.id === performer.member_id && row.name_ja === performer.name_ja);
  const year = coverage.member_years.find((row) => row.member_id === performer.member_id && row.year === 2007);
  ensure(member && member.cohort_labels?.includes(performer.cohort) && year && year.generation === performer.generation && year.cohort_label === performer.cohort, `Canonical member/year row missing for ${performer.name_ja}.`);
  ensure(!year.counted_topic_ids.includes(topicGroup) && !memberEvents.some((row) => row.member_id === performer.member_id && row.topic_group === topicGroup), `H544 topic already counted for ${performer.name_ja}.`);
  memberEvents.push({
    id: `akb15-member-h544-women-only-chocolove-${performer.member_id.slice(-12)}`,
    generation: performer.generation,
    cohort: performer.cohort,
    member_id: performer.member_id,
    member_name_ja: performer.name_ja,
    event_date: '2007-06-03',
    announcement_date: null,
    known_since: null,
    kind: 'named_member_as_run_unit_performance_2007_first_women_only_theater_live',
    participation_role: 'BARKS reports this member as one of the three Chocolove from AKB48 performers at the June 3 women-only theater live; it places the trio at the second encore performing two songs and taking part in a public interview. This is shared unit work, not a solo appearance or a player interaction.',
    topic_group: topicGroup,
    related_event_id: event.id,
    related_event_ids: relatedEventIds,
    source_ids: ['AKB15-S2134', 'AKB15-S25'],
    claim_ids: ['AKB15-C2249'],
    verification_status: 'The BARKS report names the member in the as-run Chocolove performance; it refers to the June 6 release as upcoming but its exact publication day is not displayed. The official June 4 post-event account separately confirms the June 3 women-only live and unit appearance. Any individual player encounter remains unknown.',
    content_sensitivity: 'Public group performance only; no private member-player interaction inferred.',
    member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; a fictional player might have applied to the earlier women-only performance, watched at the cafe monitor, read a later report, heard the released song by another route, or missed it. No personal attendance or member response is implied.',
    date_precision: 'BARKS directly attributes the completed Chocolove appearance and two songs to the June 3, 2007 event; article day is not visible.',
    scope_note: 'One shared public-work topic for the three named Chocolove members. The complete Team K cast and all individual audience outcomes are not established.',
  });
  year.counted_topic_ids.push(topicGroup);
  year.counted_topic_count += 1;
  year.supporting_date_facts.push({
    fact_type: 'date_specific_public_activity_presence',
    date_value: '2007-06-03',
    source_ids: ['AKB15-S2134', 'AKB15-S25'],
    status: 'verified_contemporaneous_BARKS_as_run_Chocolove_performer_report; official next-day post confirms event occurrence',
    interpretation: 'One shared unit-performance date and topic only; no complete Team K roster, continuous membership extension or player encounter inferred.',
  });
  year.supporting_date_facts.sort((a, b) => String(a.date_value).localeCompare(String(b.date_value)));
  dateRegister.date_evidence.push({
    member_id: performer.member_id,
    cohort_label: performer.cohort,
    cohort_path_labels: [performer.cohort],
    fact_type: 'date_specific_public_activity_presence',
    date_value: '2007-06-03',
    date_precision: 'day',
    source_ids: ['AKB15-S2134', 'AKB15-S25'],
    event_kind: 'named_member_as_run_unit_performance_2007_first_women_only_theater_live',
    topic_group: topicGroup,
    status: 'BARKS report names this member as a Chocolove performer on June 3; it refers to the June 6 release as upcoming. The official June 4 post-event report independently confirms the event occurred.',
    interpretation: 'One dated shared-work presence only; no complete Team K cast, continuous interval or player contact is inferred.',
  });
}

event.source_ids = [...new Set([...event.source_ids, source.id])];
event.claim_ids = [...new Set([...event.claim_ids, claim.id])];
event.member_ids = performers.map((row) => row.member_id);
event.member_names_ja = performers.map((row) => row.name_ja);
event.related_event_ids = relatedEventIds;
event.venue = 'AKB48劇場';
event.verification_status = 'Official June 4 post-event blog confirms the June 3 women-only performance occurred; BARKS directly reports Team K’s event and names the three Chocolove performers at the second encore, with two song titles and an interview. BARKS’s「300人もの」is an unverified approximate media estimate; no complete Team K cast or individual audience outcome is established.';
event.actual_attendance = 'BARKS describes「300人もの女性ファン」in attendance. This is a media-reported approximate figure, not a sourced counting method or audited headcount. The performance itself is confirmed by the official next-day recap.';
event.playability = 'research_only; after the access route, the player may remember the Team K stage and Chocolove’s second-encore two-song appearance, read a public report later, follow the June 6 release through another route, or miss the event entirely. The approximate 300 figure is not a player reward, popularity statistic, or proof of any individual’s presence; no runtime logic or player-to-member exchange is implemented.';
event.scope_note = 'One group-level June 3 event with a source-supported shared member-work topic for exactly the three named Chocolove performers. The BARKS crowd figure is approximate media wording with no method; do not expand it into an attendance census. No complete Team K stage roster, individual ticket result, player visit, complete audience reaction or member-to-player response is inferred. The official blog’s media-recording notice remains only a plan; the BARKS article is a published event report, not proof that any performance video was broadcast.';
event.narrative_design_candidate.as_run_report = {
  implementation_status: 'not_implemented_research_only',
  source_backed_memory: 'BARKS reports a Team K show followed by Chocolove’s second-encore performance of「明日は明日の君が生まれる」and「チョコレート」, then an interview. The report describes about 300 women attendees; the count is approximate and unaudited.',
  optional_player_paths: ['attended the women-only performance through a separately eligible route', 'watched from the cafe monitor after not obtaining an auditorium ticket', 'encountered the BARKS report later if the character’s media access permits', 'heard the June 6 release through a separately sourced channel', 'missed the event and learned nothing until a later retrospective', 'followed Team K but chose not to follow the unit'],
  boundaries: ['No complete Team K roster is inferred.', 'No woman fan is assigned a name, age, motive, reaction or distinct count from the approximate figure.', 'No member quote or player-directed dialogue is generated.', 'The exact BARKS publication date and a resulting video broadcast remain unknown.', 'All access and fan-interest changes are optional player fiction, not a universal historical response.'],
};

const matrixRow = {
  id: 'H544',
  subject: '女性限定公演的as-run報道：Chocolove二次安可與三人共享題材',
  year_range: '2007-06-03 performance; BARKS report publication day unknown; official next-day retrospective June 4',
  claim_ids: ['AKB15-C2249'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '直接讀取BARKS賽後報道，確認Team K公演後由秋元才加／中西里菜／宮澤佐江組成的Chocolove於第二次安可演出兩首歌並受訪；BARKS稱約300名女性到場，但未交代計數法。擴充H543既有事件，新增3名共享工作候選／3個日期presence facts；0新身份／人年。',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'BARKS直接報道June 3 as-run：Team K舞台後，Chocolove三名成員在第二次安可演出「明日は明日の君が生まれる」與「チョコレート」，並與秋元康訪談。約300名女性只作媒體估算，不是核數；不擴張Team K名單。三名已知成員各新增同一2007共享topic與date-presence，不增身份、人年分母；H543的抽選／候補／咖啡區入口仍獨立。0新群體事件、1來源、1主張、3候選、3日期事實、1 matrix gap；research-only，凍結v0.11／runtime／存檔／replay不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2134',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2249',
    'data/research/2026-10-25-akb-milestones/events.json#akb-women-only-theater-performance-2007-06-03',
    'data/research/2026-10-25-akb-milestones/member-events.json#2007_first_women_only_theater_chocolove_performance',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#2007-Chocolove-shared-topic-three-members',
    'data/research/2026-10-25-member-chronology/member-roster-register.json#2007-06-03-three-dated-performer-facts',
    reportPath,
  ],
  note: '可讓玩家在入場、未中選看螢幕、事後讀到報道、只聽到發售曲或完全錯過之間形成不同記憶。把三人列作同一場共享團體工作，不虛構每人粉絲互動；僅研究提案，未接runtime。',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H544｜女性限定公演的as-run報道：Chocolove二次安可與三人共享題材

研究日期：2026-11-19｜狀態：research-only；沒有接入runtime、存檔或replay。

## 直接報道的演出內容

BARKS報道正文沒有顯示精確刊登日，但將6月3日女性限定Live以已舉行的過去式報道，同時把6月6日發售仍寫作即將發生。AKB48 Official Blog於6月4日亦回顧前一天的公演，因此事件日期由官方次日回顧及BARKS報道交叉支持；刊登日保持unknown。

BARKS稱當日有Team K公演，Chocolove from AKB48的秋元才加、中西里菜、宮澤佐江於第二次安可登場，演出「明日は明日の君が生まれる」和「チョコレート」，其後與秋元康進行訪談。這證明三人有一項共同公開舞台工作，不是三個不同的個人名場面；報道沒有交代完整Team K演出名單，所以其他成員不由Team K身分自動加進這場題材。

BARKS寫「300人もの女性ファン」到場。資料保留為媒體對現場規模的約數措辭；沒有計數方法、驗證總數或可將其換算成粉絲人口的依據。報道對歡呼、call及觀眾聆聽方式的描述也只代表該篇記者報道，不能套用到每一位觀眾。

## 人年索引與故事用途

秋元才加、中西里菜、宮澤佐江各新增一筆以同一topic group計算的2007公開工作及一項2007-06-03日期事實。三人身份、人年與正式在籍區間不變。H543仍是同一場事件的申請抽選、候補及咖啡區螢幕資料；H544把可查證的as-run演出接上去，不另開一場。

未中選者可以留在咖啡區看螢幕、嘗試候補；無法到東京者可能日後看到BARKS報道；只聽到6月6日單曲、只追Team K、不關注Chocolove，或完全錯過都可形成不同的虛構玩家記憶。來源不證明任何玩家在場、看過報道或因此成為粉絲。網站可用性、上網設備、地區連線及個別粉絲的接觸時點仍未知。

## 來源界線與未知

- BARKS直接報道三位Chocolove成員在場演出及兩首歌；官方6月4日回顧交叉確認活動已舉行，但沒有完整具名演出名單。
- BARKS「約300名女性」為記者報道用語，沒有計數法或審計，不作精確入場數、抽選人數、觀眾人口或「人氣」指標。
- 沒有收錄完整訪談逐字稿，也不把報道中的公開發言改成成員對玩家的對白。
- 2007年5月女性限定公演通知的媒體拍攝是預告；BARKS文章是文字演出報道，不證明任何錄影有播出或保存。
- BARKS文章精確刊登日、玩家是否讀到、完整Team K名單、票價、抽選機率與個別觀眾經驗均unknown。

## 入庫與驗收

新增1來源／1主張；擴充既有1場活動，不新增群體事件。新增3筆具名共享member-work候選及3筆2007-06-03 date-presence；不新增身份或member-year記錄。新增1驗收矩陣gap。累計2130 sources／2241 claims／1592群體事件資料列／5564 member candidates；421 identities／1304已知member-years（完整分母unknown）／3676 date facts；矩陣529列／528 checks／511 gaps／16 partial／2 reference-only／0 full／0 runtime-verified。驗收待跑。

## 來源

- [BARKS：AKB48からユニット“Chocolove from AKB48”誕生](https://barks.jp/news/596545/)（本次直接讀取報道正文；精確刊登日未顯示，文中稱6月6日發售仍未發生。）
- [AKB48 Official Blog：昨日の女性限定公演を終えて](https://ameblo.jp/akihabara48/entry-10035649869.html)（既有來源AKB15-S25；2007年6月4日官方回顧前一天演出已舉行，提供事件確認，不作三人舞台名單來源。）
`;
write(reportPath, report);

Object.assign(summary, {
  latest_research_batch: 'H544',
  latest_research_batch_note: 'H544 directly opens a BARKS as-run report for the existing 2007-06-03 women-only theater event. It names three Chocolove performers and two songs, and uses an approximate “300 women” report without a counting method. Adds one shared topic and dated presence to those three existing member-years; no new identities, member-year rows, group event, runtime or save/replay changes.',
  sources: 2130,
  claims: 2241,
  group_event_research_rows: 1592,
  member_event_candidates: 5564,
  history_matrix_rows: 529,
  history_matrix_checks: 528,
  history_matrix_gaps: 511,
  history_matrix_gap: 511,
  h544_sources_added: 1,
  h544_sources_reused: 1,
  h544_claims_added: 1,
  h544_group_events_added: 0,
  h544_group_events_updated: 1,
  h544_member_event_candidates_added: 3,
  h544_shared_member_topic_rows_added: 3,
  h544_new_member_years_added: 0,
  h544_date_evidence_facts_added: 3,
  h544_identity_records_added: 0,
  h544_matrix_rows_added: 1,
  h544_runtime_changed: false,
  h544_validated: false,
  h544_validation_passed: 0,
  h544_validation_failed: 0,
  h544_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2130,
  latest_batch_claim_count: 2241,
  latest_batch_group_event_count: 1592,
  latest_batch_member_event_candidate_count: 5564,
  latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1,
  latest_batch_sources_reused: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 0,
  latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 3,
  latest_batch_new_member_years: 0,
  latest_batch_date_evidence_facts_added: 3,
  latest_batch_runtime_changed: false,
  latest_batch_save_changed: false,
  latest_batch_replay_changed: false,
  latest_batch_runtime_verified: false,
  latest_batch_counts: {
    sources: 1, sources_reused: 1, claims: 1, group_events_added: 0, group_events_updated: 1,
    member_event_rows_added: 3, member_event_rows_updated: 0, member_event_candidates_added: 3,
    member_event_candidates_counted: 3, member_years_added: 0, member_years_updated: 3,
    identities_added: 0, date_presence_facts_added: 3, date_evidence_rows_added: 3,
    matrix_rows_added: 1, annual_topic_counts_added: 3,
  },
});

putJson(paths.sources, sources);
putJson(paths.claims, claims);
putJson(paths.events, events);
putJson(paths.memberEvents, memberEvents);
putJson(paths.coverage, coverage);
putJson(paths.dateRegister, dateRegister);
putJson(paths.matrix, matrix);
putJson(paths.summary, summary);

console.log(JSON.stringify({ batch: 'H544', backup, added: { sources: 1, claims: 1, groupEvents: 0, memberEvents: 3, dateFacts: 3, matrixRows: 1 }, updated: { groupEvents: 1, memberYears: 3 }, reusedSources: 1, identities: 0, newMemberYears: 0, runtimeChanged: false }));
