import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H546-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2007-watanabe-shibuya-fashion-show-h546.md';
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];

const sources = json(paths.sources);
const claims = json(paths.claims);
const events = json(paths.events);
const memberEvents = json(paths.memberEvents);
const coverage = json(paths.coverage);
const staged = json(paths.staged);
const roster = json(paths.roster);
const matrix = json(paths.matrix);
const summary = json(paths.summary);
const personId = 'akb-candidate:g3-watanabe-mayu';
const personName = '渡辺麻友';
const cohort = '3期';
const topic = 'akb_2007_shibuya_fashion_show_watanabe_mayu';
const eventId = 'akb-2007-tokyo-trend-fashion-meets-akb48-shibuya';
const sourceId = 'AKB15-S2136';
const claimId = 'AKB15-C2251';
ensure(summary.latest_research_batch === 'H545' && summary.h545_validated === true && summary.h545_validation_passed === 552 && summary.h545_validation_failed === 0, 'H546 requires the validated H545 baseline.');
ensure(sources.length === 2131 && claims.length === 2242 && events.length === 1593 && memberEvents.length === 5567 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3685 && matrix.counts.rows === 530 && matrix.counts.checks === 529 && matrix.counts.gap === 512, 'H546 baseline changed; inspect the current checkpoint before applying.');
ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)) && !sources.some((row) => row.id === sourceId || row.url === 'https://www.oricon.co.jp/news/50469/full/') && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !memberEvents.some((row) => row.topic_group === topic) && !matrix.rows.some((row) => row.id === 'H546'), 'H546 already exists or its backup/report path is occupied.');

const member = coverage.members.find((row) => row.id === personId && row.name_ja === personName);
const year = coverage.member_years.find((row) => row.member_id === personId && row.year === 2007);
const stagedMember = staged.find((row) => row.id === personId && row.name_ja === personName);
const cohortPath = member?.cohort_memberships?.find((row) => row.cohort_label === cohort);
const coverageCohort = coverage.cohorts.find((row) => row.cohort_label === cohort);
const rosterCohort = roster.cohorts.find((row) => row.cohort_label === cohort);
ensure(member && year && cohortPath && coverageCohort && rosterCohort, '渡辺麻友 canonical member/cohort/year path is incomplete.');
ensure(year.counted_topic_count === 6 && member.event_count_by_verified_year?.['2007'] === 6 && !year.counted_topic_ids.includes(topic) && !memberEvents.some((row) => row.member_id === personId && row.topic_group === topic), 'H546 member-year baseline or deduplication state changed.');
ensure(coverage.counts.verified_member_year_denominator === null && year.required_topic_count === 8 && year.target_is_mandatory === false, 'H546 must preserve the unknown denominator and non-mandatory member research target.');

mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(paths), ...docs]) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const source = {
  id: sourceId,
  title: 'ORICON NEWS：渋谷が萌えた!! AKB48がファッションモデルに初挑戦',
  url: 'https://www.oricon.co.jp/news/50469/full/',
  published_at: '2007-12-14T06:00:00+09:00',
  publication_date_status: 'ORICON page displays 2007-12-14 06:00 JST; the report places the event on the previous day, Dec 13.',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_entertainment_media_event_report_directly_opened',
  retrieval_status: 'Directly opened ORICON NEWS full article with visible publication timestamp and body; it reports the Dec 13 Tokyo/Shibuya event.',
  observed_via: 'The article reports that AKB48 appeared at TOKYO TREND FASHION meets AKB48 in Shibuya on Thursday Dec 13, 2007 and describes the group as making a fashion-model debut. It says the participating members wore Shibuya-origin fashion brands mio y and Carlife, and its photo caption and attributed remarks identify 渡辺麻友. The article attributes to her that walking practice took place only two hours before the show and that she was pleased to wear clothes she did not usually wear. The article does not give the complete participant roster, exact venue, showtime, ticket terms, attendance count, or an individual fan’s access. It also reports contemporaneous comments about the group’s planned first NHK Kohaku appearance; those comments are not proof of the later broadcast or a separate member event in this record.',
  content_sensitivity: 'Public fashion work and attributed public comments only; no private personality or player relationship inferred.',
  rights_status: 'Factual metadata and short paraphrases only; no photos, full article, interview transcript, or fashion imagery copied.',
  claims: [claimId],
};
sources.push(source);

const claim = {
  id: claimId,
  claim: 'ORICON NEWS, in a directly opened article published 2007-12-14 06:00 JST, reports that AKB48 appeared at「TOKYO TREND FASHION meets AKB48 ファッションショー」in Tokyo/Shibuya on Dec 13, 2007 and characterizes the group appearance as a fashion-model debut. It says members wore Shibuya-origin brands including mio y and Carlife. The article identifies 渡辺麻友 in its caption and public remarks; she described having only brief walking practice before the show and being glad to wear unfamiliar fashion. The source does not establish the full AKB48 participant roster, exact venue or start time, ticket/access rules, audience size, broadcast or personal fan attendance. The reported comments about the upcoming Kohaku debut are contextual interview material, not proof of its later as-run or a separate event here.',
  source_ids: [sourceId],
  event_date: '2007-12-13',
  known_since: '2007-12-14T06:00:00+09:00',
  valid_from: null,
  valid_to: null,
  date_precision: 'ORICON gives a visible publication timestamp on Dec 14, 2007 and describes the fashion show as taking place on Thursday Dec 13 in Tokyo/Shibuya. Exact venue and showtime are not stated in the opened article.',
  verification_status: 'One directly opened contemporaneous ORICON News report supports the event date, city-level location, group fashion-show appearance, the model-debut description, and 渡辺麻友’s named public participation. Complete cast, precise venue, ticket terms, audience count, broadcast/access and player exposure remain unknown.',
  claim_type: 'AKB48_2007_TOKYO_SHIBUYA_FASHION_SHOW_AND_WATANABE_MAYU_NAMED_PARTICIPATION',
  module: 'PUBLIC_MEDIA_CROSSOVER_AND_MEMBER_YEAR_TOPICS',
  sensitivity: 'normal',
  content_sensitivity: 'Public event and attributed public remarks only; no private personality, member-player exchange or universal fan reaction inferred.',
  rights_status: 'Metadata and concise paraphrase only; no copyrighted image, full article or interview transcript copied.',
  content_review_status: 'Count one annual public-work topic only for 渡辺麻友, who is named by the source; do not infer the full fashion-show cast from plural wording or the photo gallery. Use the event as a possible media-discovery memory, not a verified player visit, broadcast or universal fan reaction. Research-only.',
};
claims.push(claim);

events.push({
  id: eventId,
  generation: null,
  member_ids: [personId],
  member_names_ja: [personName],
  event_date: '2007-12-13',
  event_end_date: null,
  known_since: '2007-12-14T06:00:00+09:00',
  date_precision: 'ORICON NEWS reports the event occurred on Thursday Dec 13, 2007; exact venue, showtime and full cast are not given.',
  kind: 'contemporaneous_media_reported_akb48_shibuya_fashion_show_and_named_member_participation',
  title: 'TOKYO TREND FASHION meets AKB48 ファッションショー',
  venue: '東京・渋谷（exact venue not stated in the opened article）',
  source_ids: [sourceId],
  claim_ids: [claimId],
  related_event_ids: [],
  verification_status: 'ORICON NEWS article published the next morning describes the Dec 13 Shibuya fashion show and names 渡辺麻友 in its caption and public remarks. The source uses a group fashion-model-debut description but does not list the full cast.',
  actual_attendance: 'The report says fans gathered at the venue but gives no count, ticket records or audience profile.',
  event_access: 'The article gives no application, ticket, purchase, public-admission, broadcast or archive route. A player’s attendance or exposure is unknown.',
  scope_note: 'Group fashion-show appearance as reported by ORICON; only 渡辺麻友 is individually identified in the accessible article body/caption. Do not treat this as the complete AKB48 roster or infer a sustained modelling career from a single show.',
  playability: 'research_only; a fictional fan might encounter the event through a fashion or entertainment article, recognize 渡辺麻友 in a new setting, remain interested only in music, learn of it years later, or never encounter it. These are optional fictional discovery routes; the source does not establish the player’s access or reaction.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'A next-day ORICON report describes AKB48’s Dec 13 Shibuya fashion show as a fashion-model debut and names 渡辺麻友; it attributes to her that walking practice was brief and that she enjoyed trying unfamiliar fashion.',
    optional_player_paths: ['notice a fashion-news item after the show', 'recognize a familiar group member in a different creative setting', 'skip the article because fashion is not the character’s interest', 'learn of the crossover from a later retrospective', 'miss the topic entirely'],
    boundaries: ['Only 渡辺麻友 is named in the opened article; complete cast is unknown.', 'Exact venue, tickets, broadcast, audience size and personal attendance are unknown.', 'A single show does not establish a long-term modelling career.', 'Member remarks remain media-attributed and are not converted into generated dialogue.', 'Player discovery and emotional response are optional fiction, not a population-wide claim.'],
  },
});

const rowId = 'akb15-member-h546-shibuya-fashion-g3-watanabe-mayu';
const memberRow = {
  id: rowId,
  generation: 3,
  cohort,
  member_id: personId,
  member_name_ja: personName,
  event_date: '2007-12-13',
  announcement_date: null,
  known_since: source.published_at,
  kind: 'named_member_public_shibuya_fashion_show_participation_2007',
  participation_role: 'ORICON NEWS names 渡辺麻友 in its photo caption and public remarks about the AKB48 fashion show. The record covers this one group fashion appearance and does not imply a recurring model role.',
  topic_group: topic,
  related_event_id: eventId,
  related_event_ids: [],
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'Directly opened contemporaneous ORICON News article published 2007-12-14 reports the Dec 13 Shibuya show and names 渡辺麻友. Full lineup, precise venue, player access and individual audience presence are not established.',
  content_sensitivity: 'Public work and attributed public remarks only; no private member-player interaction inferred.',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; a fictional character may discover this fashion crossover through later media, ignore it, or miss it depending on interests and information access. No event attendance or member response is assigned to the player.',
  date_precision: 'ORICON reports the event on Dec 13, 2007 and displays a Dec 14 06:00 JST publication timestamp; exact venue and time are not stated.',
  scope_note: 'One dated group-work topic for the only member individually named in the opened article; not a complete participant roster or long-term modelling-career claim.',
};
memberEvents.push(memberRow);

const presence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2007-12-13',
  interval_type: 'date-specific public fashion-show work presence reported by contemporaneous media; not formal accession or continuous membership',
  source_ids: [sourceId],
  verification_status: 'ORICON News reports the Shibuya event on Dec 13 and names 渡辺麻友 in its article caption and public remarks.',
  scope: 'One dated public work point only; exact venue, complete cast, individual fan attendance and continuous membership are not inferred.',
};
member.source_ids = unique([...(member.source_ids ?? []), sourceId]);
member.membership_intervals_verified.push(presence);
member.membership_years_verified = unique([...(member.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
member.roster_source_status += '; H546 adds one ORICON-attributed Dec 13, 2007 Shibuya fashion-show participation point; no complete cast or continuous interval inferred.';
member.event_count_by_verified_year['2007'] = (member.event_count_by_verified_year['2007'] ?? 0) + 1;
member.member_event_candidates.push({ id: rowId, event_date: memberRow.event_date, event_year: 2007, kind: memberRow.kind, topic_group: topic, source_ids: [sourceId], verification_status: memberRow.verification_status, counted_toward_member_year_target: true });

year.interval_source_ids = unique([...(year.interval_source_ids ?? []), sourceId]);
year.counted_topic_count += 1;
year.counted_topic_ids.push(topic);
year.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: '2007-12-13', source_ids: [sourceId], event_kind: memberRow.kind, topic_group: topic, status: 'ORICON News contemporaneously reports the Dec 13 Shibuya fashion show and names 渡辺麻友.', interpretation: 'One dated public-work presence only; no full show cast, player attendance or continuous membership inferred.' });
year.supporting_date_facts.sort((a, b) => String(a.date_value).localeCompare(String(b.date_value)));
const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
year.coverage_status = year.counted_topic_count >= target ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';

cohortPath.source_ids = unique([...(cohortPath.source_ids ?? []), sourceId]);
cohortPath.membership_intervals_verified ??= [];
cohortPath.membership_intervals_verified.push(presence);
cohortPath.membership_years_verified = unique([...(cohortPath.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
cohortPath.verification_status ??= [];
const pathNote = 'H546: ORICON News names 渡辺麻友 in the Dec 13, 2007 Shibuya fashion-show report; no complete cast or continuous interval inferred.';
if (Array.isArray(cohortPath.verification_status)) cohortPath.verification_status.push(pathNote);
else cohortPath.verification_status += `; ${pathNote}`;
if (stagedMember) {
  stagedMember.source_ids = unique([...(stagedMember.source_ids ?? []), sourceId]);
  stagedMember.membership_intervals_verified ??= [];
  stagedMember.membership_intervals_verified.push(presence);
  stagedMember.membership_years_verified = unique([...(stagedMember.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
  stagedMember.verification_status += `; ${pathNote}`;
}
coverageCohort.member_event_candidate_record_count += 1;
coverageCohort.member_event_candidate_ids.push(rowId);
rosterCohort.roster_source_ids = unique([...(rosterCohort.roster_source_ids ?? []), sourceId]);
rosterCohort.date_specific_presence_fact_count += 1;
roster.date_evidence.push({ member_id: personId, cohort_label: cohort, cohort_path_labels: [cohort], fact_type: 'date_specific_public_activity_presence', date_value: '2007-12-13', date_precision: 'day', source_ids: [sourceId], event_kind: memberRow.kind, topic_group: topic, status: 'ORICON News reports the Dec 13, 2007 Shibuya fashion show and names 渡辺麻友; complete cast and individual fan access are not shown.', interpretation: 'One dated public-work presence only; no continuous membership interval or player attendance inferred.' });

for (const currentMember of [member]) {
  const currentYear = coverage.member_years.find((row) => row.member_id === currentMember.id && row.year === 2007);
  ensure(currentMember.event_count_by_verified_year?.['2007'] === currentYear?.counted_topic_count, 'H546 member-year and identity topic counts diverged.');
}
coverage.member_years.sort((a, b) => a.year - b.year || a.member_id.localeCompare(b.member_id));
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-19';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((row) => row.fact_type === 'date_specific_public_activity_presence').length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
roster.updated_at = '2026-11-19';
for (const currentCohort of roster.cohorts) currentCohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === currentCohort.cohort_label || row.cohort_labels?.includes(currentCohort.cohort_label)).length;

matrix.rows.push({
  id: 'H546',
  subject: '2007年AKB48於渋谷參與TOKYO TREND FASHION；渡辺麻友被同期報道點名',
  year_range: '2007-12-13; ORICON report published 2007-12-14 06:00 JST',
  claim_ids: [claimId],
  claim_source: paths.claims,
  research_status: 'Directly opened contemporaneous ORICON article / 1 source / 1 claim / 1 group fashion-show event / 1 named member work row and date-presence fact; no new identity or member-year.',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Keep the Dec 13 Shibuya fashion-show appearance, ORICON’s group model-debut characterization and its individually named 渡辺麻友 fact source-bound. Full cast, exact venue, time, ticket/broadcast route, audience count and player attendance remain unknown. Count one 2007 member-year topic for 渡辺麻友 only. All narrative discovery branches remain optional and research-only; frozen v0.11/runtime/save/replay unchanged.',
  evidence: [ `${paths.sources}#${sourceId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, `${paths.memberEvents}#${rowId}`, `${paths.coverage}#${personId}@2007`, `${paths.roster}#2007-12-13-${personId}`, reportPath ],
  note: '可設計成玩家在娛樂／時尚版面讀到偶像參與跨界活動，亦可只關心音樂、事後才得知或完全錯過；來源不證實具體觀眾、購票或播放途徑，尚未接入runtime。',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H546｜2007年AKB48的渋谷時尚跨界與渡辺麻友的具名參與

研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。

## 同期報道確認了甚麼

ORICON NEWS於2007年12月14日06:00（JST）刊出報道，記述AKB48在前一天（12月13日）參與東京・渋谷的「TOKYO TREND FASHION meets AKB48 ファッションショー」。報道形容這次群體演出為AKB48的時裝模特兒出道，並提及成員穿上渋谷系品牌mio y與Carlife的服裝。文章圖說與公開發言點名渡辺麻友，並轉述她表示走台步只在演出前短時間練習，亦高興能穿平時少穿的服裝。這是單場公開工作，不能據此推論她開始長期模特兒事業。

報道還提及AKB48當時即將首次登上NHK紅白歌合戰。該句只是同場報道的背景，不能證明紅白播出結果，也不在本批重複建立紅白事件。

## 玩家如何可能遇見它

研究用的可選分支：人物可能在娛樂／時尚新聞看到偶像走出平時熟悉的舞台；對時尚無興趣的人可以略過；也可能多年後才從回顧得知，或從未遇見。這些是虛構玩家接觸路徑，不代表當年所有粉絲均看到報道或對渡辺麻友有相同反應。來源未提供現場開放方式、票務、播放、觀眾人數或玩家到場資料。

## 成員與日期索引

只把渡辺麻友列為具名參與者，因為可直接開啟的文章正文／圖說沒有列出完整演出名單。她的2007年度增加一筆共享群體時尚演出題材和一個12月13日活動presence；未增加身份或年度記錄，未延伸正式入團／離隊日期或連續在籍區間。

## 來源界線與未知

- 唯一來源為[ORICON NEWS同期報道](https://www.oricon.co.jp/news/50469/full/)，頁面顯示發布時間2007-12-14 06:00 JST，並稱活動於前一日舉行。
- 精確場地、演出時間、完整參與名單、活動入場／購票規則、現場人數、直播／播出及個人出席均unknown。
- 「模特兒出道」是ORICON對此單場活動的描述，不當作整體事業轉向；服裝品牌名稱依報道記錄。
- 成員發言只保留媒體歸因的簡短轉述，不重製原文或推演私人性格。

## 入庫與驗收

新增1來源／1主張／1群體事件／1具名成員年度題材／1日期presence／1矩陣gap；不新增身份、人年。累計2132 sources／2243 claims／1594群體事件資料列／5568 member candidates／3686日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣531列／530 checks／513 gaps／16 partial／2 reference-only／0 full／0 runtime-verified。指定驗收待跑。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
Object.assign(summary, {
  latest_research_batch: 'H546',
  latest_research_batch_note: 'H546 records ORICON News’s Dec 13, 2007 Shibuya fashion-show report and one named 渡辺麻友 member-year topic. The report’s group model-debut description is not expanded into a recurring career; full cast, access and player attendance remain unknown.',
  sources: 2132, claims: 2243, group_event_research_rows: 1594, member_event_candidates: 5568,
  history_matrix_rows: 531, history_matrix_checks: 530, history_matrix_gaps: 513, history_matrix_gap: 513,
  h546_sources_added: 1, h546_claims_added: 1, h546_group_events_added: 1, h546_member_event_candidates_added: 1,
  h546_shared_member_topic_rows_added: 1, h546_new_member_years_added: 0, h546_date_evidence_facts_added: 1,
  h546_identity_records_added: 0, h546_matrix_rows_added: 1, h546_runtime_changed: false,
  h546_validated: false, h546_validation_passed: 0, h546_validation_failed: 0,
  h546_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2132, latest_batch_claim_count: 2243, latest_batch_group_event_count: 1594,
  latest_batch_member_event_candidate_count: 5568, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 1,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 1,
  latest_batch_runtime_changed: false, latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: {
    sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0,
    member_event_rows_added: 1, member_event_rows_updated: 0, member_event_candidates_added: 1,
    member_event_candidates_counted: 1, member_years_added: 0, member_years_updated: 1,
    identities_added: 0, identities_updated: 1, date_presence_facts_added: 1, date_evidence_rows_added: 1,
    matrix_rows_added: 1, annual_topic_counts_added: 1,
  },
});

for (const [path, value] of [[paths.sources, sources], [paths.claims, claims], [paths.events, events], [paths.memberEvents, memberEvents], [paths.coverage, coverage], [paths.staged, staged], [paths.roster, roster], [paths.matrix, matrix], [paths.summary, summary]]) put(path, value);
console.log(JSON.stringify({ batch: 'H546', backup, added: { sources: 1, claims: 1, groupEvents: 1, memberEventRows: 1, memberYearTopics: 1, dateFacts: 1, matrixRows: 1 }, totals: { sources: 2132, claims: 2243, groupEvents: 1594, memberCandidates: 5568, dateFacts: 3686, matrixRows: 531, checks: 530, gaps: 513 }, runtimeChanged: false }));
