import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const paths = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  memberEvents: base + '/member-events.json', coverage: chronology + '/member-year-coverage.json',
  roster: chronology + '/member-roster-register.json', matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', report: 'docs/research/akb-2006-team-k-k2-second-day-and-cafe-window-h279.md',
};
const ids = {
  source: 'AKB15-S1299', performanceClaim: 'AKB15-C1310', accessClaim: 'AKB15-C1311',
  event: 'akb-2006-team-k-k2-second-day-and-cafe-window',
  topic: '2006_team_k_k2nd_second_day_performance',
  relatedEvent: 'akb-2006-team-k-2nd-stage-recording-cast',
};
const names = ['秋元才加','今井優','梅田彩佳','大島優子','大堀恵','奥真奈美','小野恵令奈','河西智美','小林香菜','佐藤夏希','高田彩奈','野呂佳代','早野薫','増田有華','松原夏海','宮澤佐江'];
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, JSON.stringify(value, null, 2) + '\n');
function replaceUniqueLine(path, prefix, replacement) {
  const lines = readText(path).replace(/\r\n/g, '\n').split('\n');
  const positions = lines.map((line, i) => line.startsWith(prefix) ? i : -1).filter((i) => i >= 0);
  if (positions.length !== 1) throw new Error(path + ': expected one line starting ' + prefix + ', got ' + positions.length);
  lines[positions[0]] = replacement;
  writeText(path, lines.join('\n'));
}
function replaceOnce(path, before, after) {
  const text = readText(path);
  const parts = text.split(before);
  if (parts.length !== 2) throw new Error(path + ': expected one occurrence of ' + before + ', got ' + (parts.length - 1));
  writeText(path, parts[0] + after + parts[1]);
}
function insertBeforeUnique(path, predicate, marker, content) {
  const lines = readText(path).replace(/\r\n/g, '\n').split('\n');
  if (lines.some((line) => line.includes(marker))) return;
  const positions = lines.map((line, i) => predicate(line) ? i : -1).filter((i) => i >= 0);
  if (positions.length !== 1) throw new Error(path + ': expected one insertion anchor for ' + marker + ', got ' + positions.length);
  lines.splice(positions[0], 0, content, '');
  writeText(path, lines.join('\n'));
}
function addUnique(path, id, row) {
  const rows = readJson(path);
  if (rows.some((item) => item.id === id)) throw new Error(path + ': identifier already exists: ' + id);
  rows.push(row);
  writeJson(path, rows);
}

const sources = readJson(paths.sources); const claims = readJson(paths.claims); const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents); const coverage = readJson(paths.coverage);
const roster = readJson(paths.roster); const matrix = readJson(paths.matrix); const summary = readJson(paths.summary);
if (sources.length !== 1297 || claims.length !== 1309 || events.length !== 1041 || memberEvents.length !== 3864 ||
    coverage.counts.known_verified_member_year_records !== 989 || roster.counts.member_date_evidence_facts !== 2552 ||
    matrix.counts.rows !== 267 || matrix.counts.checks !== 266 || matrix.counts.gap !== 250 ||
    sources.some((x) => x.id === ids.source) || claims.some((x) => x.id === ids.performanceClaim || x.id === ids.accessClaim) ||
    events.some((x) => x.id === ids.event)) {
  throw new Error('H279 expects the H278 checkpoint and unused identifiers; current data differs.');
}
const participants = names.map((name) => {
  const person = coverage.members.find((row) => row.name_ja === name);
  if (!person || !person.cohort_memberships?.some((row) => row.cohort_label === '2期') ||
      !coverage.member_years.some((row) => row.member_id === person.id && row.year === 2006)) {
    throw new Error('H279 participant is not already represented in the unified 2期/2006 table: ' + name);
  }
  return person;
});
if (new Set(participants.map((row) => row.id)).size !== 16) throw new Error('H279 performer identities are not unique.');
const reportPath = resolve(root, paths.report);
if (existsSync(reportPath)) throw new Error('H279 report path already exists; inspect before applying.');

const validatorPath = 'scripts/validate-r15-research.mjs';
let validatorPreflight = readText(validatorPath);
if (validatorPreflight.includes("check('H279 separates the K2nd second-day witness from official access rules'")) throw new Error('H279 validator check already exists.');
for (const [path, prefix] of [
  ['PROGRESS.md', '- [x] H278（2026-11-07）'], ['TASKS.md', '- [x] H278（2026-11-07）'],
  ['CODEX_HANDOFF.md', '- **最新批次：H278'], ['CODEX_HANDOFF.md', '- **目前索引總數：**1,297'],
  ['DEBUG_HANDOFF.md', '- **H278研究驗收280/280 PASS**'],
  ['SOURCE_INVENTORY.md', '### 2006年Team K初看、暫停與再入坑的單一粉絲回憶（H278'],
  ['README.md', '> 研究狀態（2026-11-07）：'],
  ['README.md', '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。'],
]) {
  const lines = readText(path).replace(/\r\n/g, '\n').split('\n');
  if (lines.filter((line) => line.startsWith(prefix)).length !== 1) throw new Error(path + ': H279 documentation anchor is missing or ambiguous: ' + prefix);
}
const backupRoot = resolve(root, 'output/r15/backups/h279-before-apply');
const backupFiles = [
  paths.sources, paths.claims, paths.events, paths.memberEvents, paths.coverage, paths.roster,
  paths.matrix, paths.summary, validatorPath, 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
for (const path of backupFiles) {
  const from = resolve(root, path); if (!existsSync(from)) throw new Error('H279 backup file missing: ' + path);
  const to = resolve(backupRoot, path.replaceAll('/', '__'));
  if (!existsSync(to)) { mkdirSync(resolve(to, '..'), { recursive: true }); copyFileSync(from, to); }
}

const source = {
  id: ids.source,
  title: 'AKB48＠メモリスト「青春ガールズ公演２日目（7/9 チームＫ公演）」',
  url: 'https://akb48.blog.fc2.com/blog-entry-181.html',
  published_at: '2006-07-09T23:13:00+09:00',
  publication_date_status: 'The directly opened same-day post displays 2006/07/09 23:13.',
  retrieved_at: '2026-11-07',
  source_level: 'C_contemporaneous_attendee_diary_directly_opened',
  observed_via: 'Directly opened the complete 2006-07-09 post. The author calls this the second day of Team K 2nd Stage 青春ガールズ, reports a personal early-arrival/ticket experience, says a short first cafe surprise occurred while he was away and was missed, and describes seeing a later cafe-side activity. The post lists sixteen performers and the author’s observations of the show. Ticket cutoff, cancellation entry, cafe timing, prices, purchases, queue and personal interactions are one attendee’s account; they are not official policy or a complete population record. Member remarks are not preserved as authenticated quotations; subjective performance comparisons remain attributed.',
  content_sensitivity: 'Public performance and single attendee testimony; no private member-player relation or fan consensus inferred.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only_no_diary_text_or_images_mirrored',
  claims: [ids.performanceClaim, ids.accessClaim],
  retrieval_status: 'contemporaneous_attendee_report_directly_opened; single witness; no official per-show cast, ticket or merchandise rules found in this batch',
};
const performanceClaim = {
  id: ids.performanceClaim,
  claim: 'AKB48＠メモリスト於2006-07-09 23:13刊出的同日觀演記，題名稱Team K 2nd Stage「青春ガールズ」公演第二天。作者在文末列出當晚16名演出者：秋元才加、今井優、梅田彩佳、大島優子、大堀恵、奥真奈美、小野恵令奈、河西智美、小林香菜、佐藤夏希、高田彩奈、野呂佳代、早野薫、増田有華、松原夏海、宮澤佐江。官方目錄另記該stage的公演期間與錄音cast，但不等於7月9日官方出席表；此處具名當晚名單仍只由一位同期觀眾報告支持。',
  source_ids: [ids.source, 'AKB15-S310'],
  event_date: '2006-07-09',
  known_since: '2006-07-09',
  valid_from: '2006-07-09',
  valid_to: '2006-07-09',
  date_precision: 'The same-day article displays 2006-07-09 and labels the show the second day. Its sixteen-person list is a witness report; the separate official recording archive covers the stage period, not this specific night.',
  verification_status: 'directly_retrieved_same_day_single_attendee_report_lists_16_performers; official stage recording archive is context only',
  claim_type: '2006_TEAM_K_K2ND_SECOND_DAY_PERFORMANCE_AND_WITNESS_LIST',
  module: 'GROUP_STAGE_HISTORY_AND_MEMBER_PUBLIC_WORK',
  sensitivity: 'normal',
  content_sensitivity: 'Public stage roster attributed to one contemporary report; no exact member dialogue or private response claimed.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Use the 16 names as one attendee’s same-day performance list and one shared group topic each. Do not call it an official per-show roster, complete membership list, or evidence that every named member appeared on every K2 performance.',
};
const accessClaim = {
  id: ids.accessClaim,
  claim: '同一位觀眾自述約06:45到達、拿到210號，並估計當天約07:30已到售票界線；他稱另有較多取消候補入場，以上只代表作者個人觀察／推測。作者又寫自己外出用餐時錯過約17時、約10分鐘的一段咖啡區驚喜消息，稍後回劇場才知道；約18:10他稱自己看見另一段咖啡區及物販／機台活動。文章亦將浴衣、單張等價格及購買選擇寫作個人經歷。沒有官方票務公告或商品目錄在此批核實上述時間、價格、資格、取消補位量或固定安排。',
  source_ids: [ids.source],
  event_date: '2006-07-09',
  known_since: '2006-07-09',
  valid_from: '2006-07-09',
  valid_to: '2006-07-09',
  date_precision: 'Same-day author report; early arrival, ticket number, estimated cutoff and cafe times remain his account. He indicates the first short surprise was relayed to him after it had ended.',
  verification_status: 'directly_retrieved_single_attendee_testimony; timings, ticket details, prices and availability are not official rules',
  claim_type: '2006_TEAM_K_K2ND_SECOND_DAY_SINGLE_FAN_ACCESS_AND_MISSED_WINDOW',
  module: 'FAN_TIME_BUDGET_AND_THEATER_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public activity and one attendee’s reported purchases/interactions only.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep every arrival, number, time, price and purchase choice attributed to the author. Do not infer official sale/cancellation/cafe policy, probability, expected spend, broad fan behavior or guaranteed member interaction.',
};
const event = {
  id: ids.event,
  generation: 2,
  member_ids: participants.map((row) => row.id),
  member_names_ja: names,
  event_date: '2006-07-09',
  known_since: '2006-07-09',
  kind: 'team_k_k2nd_second_day_performance_and_single_attendee_report',
  source_ids: [ids.source, 'AKB15-S310'],
  claim_ids: [ids.performanceClaim, ids.accessClaim],
  verification_status: 'Same-day attendee report directly opened and lists sixteen performers; official recording archive confirms K2 stage context but not the exact nightly lineup or individual attendance.',
  actual_attendance: 'One author says he attended, provides an account of cafe activity and the stage, and names sixteen performers. No official performance log or independent attendee list for this night was found in this batch.',
  playability: 'research_only; fictional fan routes may arrive early, miss a short announcement while at work or travelling, hear about it later, reach a second activity, choose no purchase or a modest item, attend only the stage, or skip entirely. Timing and access must be set from verified rules; the witness’s ticket, cutoff, price and cancellation details are not game rules. No runtime branch is implemented.',
  scope_note: 'The sixteen names support one shared 2006-07-09 stage topic per listed performer. The official recording archive is stage-period context, not exact-night attendance proof. Keep the first cafe activity as something the author says he heard about after missing it; the later activity and any member interaction remain one report. Do not reproduce diary dialogue, infer member personality or make purchases a success requirement.',
  status_timeline: [{ status: 'completed', date: '2006-07-09', source_ids: [ids.source], note: 'Completion and named performer list are from one same-day attendee report.' }],
  related_event_ids: [ids.relatedEvent],
};
addUnique(paths.sources, ids.source, source);
addUnique(paths.claims, ids.performanceClaim, performanceClaim);
addUnique(paths.claims, ids.accessClaim, accessClaim);
addUnique(paths.events, ids.event, event);

const cohortLabel = '2期';
for (let i = 0; i < participants.length; i += 1) {
  const person = participants[i];
  const candidateId = 'akb15-member-h279-k2-day2-' + person.id.split(':').pop().replace(/[^a-z0-9-]/gi, '');
  const candidate = {
    id: candidateId,
    generation: 2,
    cohort: cohortLabel,
    member_id: person.id,
    member_name_ja: names[i],
    event_date: '2006-07-09',
    announcement_date: null,
    known_since: '2006-07-09',
    kind: 'contemporary_attendee_reported_named_team_k_k2nd_second_day_performer',
    topic_group: ids.topic,
    related_event_id: ids.event,
    source_ids: [ids.source],
    claim_ids: [ids.performanceClaim],
    verification_status: 'One same-day attendee report lists this performer among sixteen Team K K2nd second-day performers; single-witness date-specific public work only.',
    content_sensitivity: 'public_group_stage_work; no private interaction or universal audience response inferred',
    member_year_counted: true,
    research_target_tier: 'one shared group topic; research reference only, no forced individual-highlight quota',
    playability: 'research_only; player access, prior knowledge, time and response vary; no runtime branch implemented',
    date_precision: 'The directly opened same-day attendee report is dated 2006-07-09 and includes this member in its closing performer list.',
    scope_note: 'One shared K2nd performance topic for this source-listed participant. It does not establish a formal joining date, continuous membership, appearance at another performance, private member-player contact, or a complete K2 cast.',
  };
  if (memberEvents.some((row) => row.id === candidateId)) throw new Error('Duplicate H279 member event: ' + candidateId);
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2006, kind: candidate.kind,
    topic_group: candidate.topic_group, source_ids: candidate.source_ids,
    verification_status: candidate.verification_status, counted_toward_member_year_target: true,
  });
  const presenceSlice = {
    valid_from: null, valid_to: null, activity_presence_at: '2006-07-09',
    interval_type: 'date-specific Team K K2nd second-day performer listed in one same-day attendee report; no formal accession or continuous membership inferred',
    source_ids: [ids.source],
    verification_status: 'One contemporary attendee report lists this named performer on 2006-07-09; date-specific public activity only.',
    scope: 'This is a single public performance slice, not a formal join date, all-night official cast sheet or continuous service interval.',
  };
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-07-09' && row.source_ids?.includes(ids.source))) person.membership_intervals_verified.push(presenceSlice);
  const cohortPath = person.cohort_memberships.find((row) => row.cohort_label === cohortLabel);
  cohortPath.source_ids = [...new Set([...(cohortPath.source_ids ?? []), ids.source])];
  cohortPath.membership_intervals_verified ??= [];
  if (!cohortPath.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-07-09' && row.source_ids?.includes(ids.source))) cohortPath.membership_intervals_verified.push(presenceSlice);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2006);
  if (!year.counted_topic_ids.includes(ids.topic)) year.counted_topic_ids.push(ids.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  const minimum = coverage.counts.per_verified_member_year_event_target?.minimum_target ?? 2;
  year.coverage_status = year.counted_topic_count >= minimum ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_reference_target' : 'below_assigned_target_no_forced_search';
  year.target_is_mandatory = false;
  year.assignment_note = 'Reference topic targets describe research coverage only; no forced follow-up or player popup quota.';
  person.event_count_by_verified_year['2006'] = (person.event_count_by_verified_year['2006'] ?? 0) + 1;
  const factExists = roster.date_evidence.some((fact) => fact.member_id === person.id && fact.fact_type === 'date_specific_public_activity_presence' && fact.date_value === '2006-07-09' && fact.source_ids?.includes(ids.source));
  if (!factExists) roster.date_evidence.push({
    member_id: person.id, cohort_label: cohortLabel, cohort_path_labels: [cohortLabel],
    fact_type: 'date_specific_public_activity_presence', date_value: '2006-07-09', date_precision: 'day',
    source_ids: [ids.source],
    status: 'One same-day attendee report lists the person among the K2nd second-day performers; date-specific presence only.',
    interpretation: 'One reported date only; no formal accession, continuous interval, complete roster or private member-fan contact is inferred.',
  });
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.counted_topic_count >= row.reference_topic_count).length;
coverage.counts.member_years_below_assigned_topic_target = coverage.counts.known_verified_member_year_records - coverage.counts.member_years_meeting_assigned_topic_target;
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 989) throw new Error('H279 must preserve the 989 known member-year lower bound and unknown denominator.');
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_facts_with_unresolved_provenance_refs = roster.date_evidence.filter((row) => row.unresolved_provenance_refs?.length).length;
roster.counts.unresolved_provenance_reference_count = roster.date_evidence.reduce((sum, row) => sum + (row.unresolved_provenance_refs?.length ?? 0), 0);
const rosterCohort = roster.cohorts.find((row) => row.cohort_label === cohortLabel);
if (!rosterCohort) throw new Error('H279 cannot locate unified 2期 cohort path.');
rosterCohort.date_specific_presence_fact_count += participants.length;
writeJson(paths.memberEvents, memberEvents); writeJson(paths.coverage, coverage); writeJson(paths.roster, roster);

const matrixRow = {
  id: 'H279',
  subject: '2006年Team K K2「青春ガールズ」第二天：咖啡區短時活動、現場公演與單一觀眾選擇',
  year_range: '2006-07-09',
  claim_ids: [ids.performanceClaim, ids.accessClaim],
  claim_source: paths.claims,
  research_status: 'A directly opened same-day attendee diary calls this the second day of K2 青春ガールズ, lists sixteen performers and describes the author’s early ticket route, a missed short cafe surprise and a later activity. Ticket, cutoff, pricing and cafe timing are single-witness claims; official stage archive is period/recording context only.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Create one shared date-specific public-stage topic for the sixteen names in the same-day attendee report. Keep ticket 210, estimated cutoff, cancellation entry, cafe timings and prices attributed to the author; do not infer official rules, rates, complete nightly cast or guaranteed interaction. Player branches may include missing the first short window, encountering a later one, buying nothing, choosing a modest item, arriving only for the show, reading later, or skipping. No runtime implementation is verified.',
  evidence: [
    paths.sources + '#' + ids.source, paths.claims + '#' + ids.performanceClaim,
    paths.claims + '#' + ids.accessClaim, paths.events + '#' + ids.event,
    'data/research/2026-10-25-akb-milestones/events.json#' + ids.relatedEvent,
    paths.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds 1 source, 2 claims, 1 group event, 16 shared member-topic candidates and 16 date-specific presence facts; adds 0 member-years, identities or runtime content.',
};
matrix.rows.push(matrixRow);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
writeJson(paths.matrix, matrix);

const report = [
  '# H279 — 2006年Team K「青春ガールズ」第二天的同期現場記錄', '',
  '## 已核實範圍', '',
  'AKB48＠メモリスト有一篇於2006年7月9日23:13刊出的同日記錄，題名標示Team K「青春ガールズ」公演第二天。AKB48官方目錄的既有條目列出K2公演期間為2006年7月8日至11月6日及16名錄音成員；該錄音名單只作stage背景，不能當7月9日逐場出席證明。', '',
  '這篇現場記錄的作者在文末列出16位當晚演出者：' + names.join('、') + '。這是同期觀眾的具名報告，並非官方演出日誌。本批為這16位在共用成員／人年表各記一筆共享stage題材與一筆7月9日限定活動存在切片；不把一場公演拆成16種個人名場面，也不延長正式在籍日期。', '',
  '## 單一觀眾的時間與預算經歷', '',
  '作者回憶自己清晨到場並拿到一個票號，估計售票界線約在七時半；這些數字只屬他個人的到場結果和推測。作者又寫自己外出用餐時錯過約17時、約十分鐘的一段咖啡區活動，回到劇場後才聽說；稍後約18:10，他稱自己看見另一段咖啡區及物販／機台活動。當晚演出及後續所見亦屬這位作者的單人記錄。', '',
  '文章提到他選擇較便宜的單張而不買價格更高的浴衣，也寫到自己的票與商品價格。這些數字未由官方票務公告或商品目錄於本批核實，故只保留為作者回憶，不作遊戲固定花費、票價或消費門檻。作者覺得第二天比前一日放鬆、表演更順，也只是他的主觀觀感。本文不保留成員的逐字台詞，不把公開接觸改寫成私人好感。', '',
  '## 對玩法研究的用途（仍未接runtime）', '',
  '- 事件可有數個短窗口：玩家因工作、上學、交通或吃飯錯過第一段消息，可能趕上稍後活動，也可能只看公演、在場外讀到後記，或完全略過。',
  '- 時間與錢包可以分開選擇：留在現場不等於一定要購物；只能負擔入場、買一件較小物品、不買任何東西或把錢留給交通和生活，都能接到不同回憶。',
  '- 團體事件支持16名來源列出的同台成員共享一個公開工作題材；只有作者的個人感受或互動，不升格成成員性格、官方互動政策或普遍粉絲記憶。',
  '- 原文沒有官方票務／商品公告、抽選率或完整逐場cast；不以作者的票號、估算界線和價錢設定玩家必經規則。',
  '',
  '以上是來源驅動的設計提案；遊戲事件、票務機率、經濟成本、玩家選項與存檔回響尚未實作。', '',
  '## 索引與驗收界線', '',
  '- 新增1個直接閱讀的同期觀眾來源（S1299）、2項主張（C1310–C1311）及1個團體事件。',
  '- 16名當晚名單各新增1個共享成員題材與日期存在切片；0新canonical身份／人年；完整名冊與人年分母保持unknown。',
  '- 累計1,298來源／1,311主張／1,042團體事件／3,880成員候選／989已核人年／2,568日期事實。',
  '- History matrix 268列／267檢查／251 gap／16 partial／1 reference／0 complete；指定研究驗證器執行後更新實際結果。',
  '- Research-only；runtime、存檔、replay與0.11凍結線未改。',
  '',
  '## 來源', '',
  '- [AKB48＠メモリスト：青春ガールズ公演２日目（7/9 チームＫ公演）](https://akb48.blog.fc2.com/blog-entry-181.html)：2006-07-09 23:13刊出的同期單人觀演報告；到場、票號、時間、價格和活動細節均歸屬作者。',
  '- [AKB48官方目錄：Team K 2nd stage「青春ガールズ」](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=9)：官方期段／錄音credits背景，直連近期返回503／索引摘要可見；不作逐場cast證明。',
].join('\n');
writeText(paths.report, report + '\n');

const validatorPathAbs = resolve(root, validatorPath);
let validator = readFileSync(validatorPathAbs, 'utf8');
const replacements = [
  ['sources.length === 1297', 'sources.length === 1298'],
  ['claims.length === 1309', 'claims.length === 1311'],
  ['groupEvents.length === 1041', 'groupEvents.length === 1042'],
  ['memberEvents.length === 3864', 'memberEvents.length === 3880'],
  ['member_date_evidence_facts === 2552', 'member_date_evidence_facts === 2568'],
  ['historyMatrix.counts.rows === 267', 'historyMatrix.counts.rows === 268'],
  ['historyMatrix.counts.checks === 266', 'historyMatrix.counts.checks === 267'],
  ['historyMatrix.counts.gap === 250', 'historyMatrix.counts.gap === 251'],
];
for (const [from, to] of replacements) {
  const count = validator.split(from).length - 1;
  if (!count) throw new Error('H279 validator checkpoint not found: ' + from);
  validator = validator.split(from).join(to);
}
const marker = 'const result = {';
const insertAt = validator.lastIndexOf(marker);
if (insertAt < 0) throw new Error('H279 cannot find final validator result object.');
const check = [
  "check('H279 separates the K2nd second-day witness from official access rules', () => {",
  "  const source = sources.find((row) => row.id === 'AKB15-S1299');",
  "  const performance = claims.find((row) => row.id === 'AKB15-C1310');",
  "  const access = claims.find((row) => row.id === 'AKB15-C1311');",
  "  const event = groupEvents.find((row) => row.id === 'akb-2006-team-k-k2-second-day-and-cafe-window');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H279');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-team-k-k2-second-day-and-cafe-window-h279.md'), 'utf8');",
  "  const performers = memberEvents.filter((row) => row.source_ids.includes('AKB15-S1299') && row.topic_group === '2006_team_k_k2nd_second_day_performance');",
  "  requireValue(source?.retrieval_status.startsWith('contemporaneous_attendee_report_directly_opened') && source?.published_at.startsWith('2006-07-09'), 'H279 source must remain a directly opened same-day witness report');",
  "  requireValue(performance?.event_date === '2006-07-09' && performance?.source_ids.includes('AKB15-S310') && performance?.claim.includes('當晚16名'), 'H279 must separate the attendee’s nightly lineup from official stage-period context');",
  "  requireValue(access?.verification_status.includes('single_attendee_testimony') && access?.claim.includes('沒有官方票務公告') && access?.claim.includes('推測'), 'H279 access times, numbers and prices must stay attributed and non-official');",
  "  requireValue(event?.member_ids.length === 16 && event?.member_names_ja.length === 16 && performers.length === 16 && event?.playability.startsWith('research_only;') && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false, 'H279 must create exactly sixteen shared member topics and remain research-only');",
  "  requireValue(report.includes('不保留成員的逐字台詞') && report.includes('16名來源列出的同台成員') && report.includes('尚未實作'), 'H279 report must preserve quote, shared-topic and runtime boundaries');",
  "  requireValue(sources.length === 1298 && claims.length === 1311 && groupEvents.length === 1042 && memberEvents.length === 3880 && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2568 && historyMatrix.counts.rows === 268 && historyMatrix.counts.checks === 267 && historyMatrix.counts.gap === 251, 'H279 totals must add one source, two claims, one group event, sixteen member topics and date facts without new identities or years');",
  "});",
  '',
].join('\n');
validator = validator.slice(0, insertAt) + check + validator.slice(insertAt);
writeFileSync(validatorPathAbs, validator, 'utf8');

const batch = '- [x] H279（2026-11-07）：直讀2006-07-09 Team K「青春ガールズ」第二天同期觀眾記錄；作者自述早到、錯過一段短咖啡活動、稍後遇見另一段，並列16名當晚出演者。票號／界線估算／價格只作單人證言；不作官方票務規則或quote。新增1來源／2主張／1團體事件／16共享成員題材／16日期存在切片；0新身份／人年。總數1,298／1,311／1,042／3,880／989／2,568；完整分母unknown；矩陣268／267／251 gap／16 partial／1 reference／0 complete；指定validator預期281項。research-only；runtime／存檔／replay／0.11未改。詳見[H279研究稿](docs/research/akb-2006-team-k-k2-second-day-and-cafe-window-h279.md)。';
insertBeforeUnique('PROGRESS.md', (line) => line.startsWith('- [x] H278（2026-11-07）'), '- [x] H279（2026-11-07）', batch);
insertBeforeUnique('TASKS.md', (line) => line.startsWith('- [x] H278（2026-11-07）'), '- [x] H279（2026-11-07）', batch);
let progress = readText('PROGRESS.md').replace(/\r\n/g, '\n');
const start = progress.indexOf('## Latest working batch');
const end = progress.indexOf('## Session handoff template', start);
if (start < 0 || end < 0) throw new Error('H279 cannot locate progress latest-batch range.');
const latest = [
  '## Latest working batch', '',
  '- Batch: H279 — Team K「青春ガールズ」第二天的同期觀眾記錄與短時活動窗口。',
  '- Evidence: directly opened the 2006-07-09 report. One author lists sixteen performers, recounts an early ticket route, a missed short cafe activity and a later activity; estimates, prices and personal interactions remain attributed.',
  '- Index delta: +1 source／+2 claims／+1 group event／+16 shared member topics／+16 date-specific presence facts; +0 identities and member-years. Aggregate: 1,298 sources／1,311 claims／1,042 group events／3,880 member candidates／989 known member-years／2,568 date facts; complete denominators unknown.',
  '- Acceptance: matrix 268 rows／267 checks／251 gaps／16 partial／1 reference／0 complete; specified research validator expected 281 checks.',
  '- Boundary: the official catalog supports stage-period/recording context, not exact-night attendance. The witness’s ticket, cutoff, cafe timing and prices are not official rules; dialogue was not copied. H278 remains a separate later fan-life retrospective.',
  '- Runtime/save/replay/0.11: unchanged; H279 remains research-only.', '',
].join('\n');
progress = progress.slice(0, start) + latest + progress.slice(end);
writeText('PROGRESS.md', progress);
const batchUpdated = batch.replace('指定validator預期281項。', '指定validator預期281項。');
replaceUniqueLine('CODEX_HANDOFF.md', '- **最新批次：H278', '- **最新批次：H279**。同期單人報告直讀支持2006-07-09 Team K「青春ガールズ」第二天、16名該晚演出者及作者的早到／錯過短咖啡窗口／稍後遇見另一窗口回憶；票號、時間、取消候補、價格與互動均不作官方規則或普遍經驗。新增1來源／2主張／1團體事件／16共享成員題材與存在日期；0新身份／人年。總數1,298／1,311／1,042／3,880／989／2,568；分母unknown；matrix 268／267／251 gap／16 partial／1 reference／0 complete；驗證目標281。官方錄音catalog只是stage期間背景，不證明逐場名單；runtime／存檔／replay／0.11不變。詳見[H279稿](docs/research/akb-2006-team-k-k2-second-day-and-cafe-window-h279.md)。');
replaceUniqueLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,298來源、1,311主張、1,042團體事件');
replaceUniqueLine('CODEX_HANDOFF.md', '- 研究驗證器 node scripts/validate-r15-research.mjs：', '- 研究驗證器 node scripts/validate-r15-research.mjs：H279目標281項；');
replaceUniqueLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**：', '- **下一步（依使用者優先次序）**：續查2006年K2公演期間其他可直讀的逐場回憶與官方公告，分開舞台名單、臨時咖啡活動、公共互動和粉絲個人感受；再拓展同年度外地宣傳、媒體／CD接觸及不同工作／家庭時間條件，不以同場名單灌成個人名場面。');
insertBeforeUnique('DEBUG_HANDOFF.md', (line) => line.startsWith('- **H278研究驗收280/280 PASS**'), '- **H279研究驗收待跑', '- **H279研究驗收待跑**：7月9日同期K2第二天文章直讀，報告列16名當晚出演者。已在共用2期身份與人年表新增16共享事件題材及單日存在證據；不新增人年。票號／界線估算／短活動時間／商品價只限作者報告，未確認官方規則。matrix runtime gap；目標281項。');
const inventory = [
  '### Team K K2「青春ガールズ」第二天與單人咖啡區窗口經歷（H279；S1299／C1310–C1311）',
  '',
  '- AKB48＠メモリスト於2006-07-09 23:13發布的同日觀演記直接可讀；作者列16名當晚出演者，並回憶清晨到場、錯過一段咖啡區活動及稍後看到另一段。',
  '- 票號、售票界線、取消候補、時間、價格和對話均屬單一觀眾記錄；不推官方規則或普遍經驗。官方stage錄音檔只佐證公演期間背景。',
  '- 新增1來源／2主張／1團體事件／16共享成員題材／16日期切片；0新身份或人年。research-only，詳見[H279研究稿](docs/research/akb-2006-team-k-k2-second-day-and-cafe-window-h279.md)。',
  '',
].join('\n');
insertBeforeUnique('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2006年Team K初看、暫停與再入坑的單一粉絲回憶（H278'), '### Team K K2「青春ガールズ」第二天與單人咖啡區窗口經歷（H279', inventory);

replaceUniqueLine('README.md', '> 研究狀態（2026-11-07）：', '> 研究狀態（2026-11-07）：R15累積1,298來源、1,311主張、1,042團體事件、3,880成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,568筆日期事實。完整名冊及人年分母仍unknown。H239–H279續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式／劇場缺席回顧；H276–H277記錄2007年FC新年活動的直讀見證與搜尋摘錄；H278記錄一名粉絲先看Team K、暫停後因新公演回來的月份級回憶；H279收錄K2第二天同日見證及16名成員的共享工作切片。History matrix 268列（267檢查／251缺口／16局部／1參考／0完整）；指定研究validator預期281項。H244–H279均research-only，runtime／存檔／replay／0.11未改。');
replaceOnce('README.md', 'H239–H278續查', 'H239–H279續查');
replaceOnce('README.md', 'H244–H278仍research-only', 'H244–H279仍research-only');
replaceOnce('README.md', '現有1,297來源、1,309主張、1,041團體事件、3,864成員候選、989已核人年、日期事實2,552', '現有1,298來源、1,311主張、1,042團體事件、3,880成員候選、989已核人年、日期事實2,568');
replaceOnce('README.md', 'History matrix 267列（266檢查／250缺口／16局部／1參考／0完整）；指定研究驗證器280/280 PASS。', 'History matrix 268列（267檢查／251缺口／16局部／1參考／0完整）；指定研究驗證器預期281項。');
replaceOnce('README.md', '詳見[H278研究稿]', '詳見[H279研究稿](docs/research/akb-2006-team-k-k2-second-day-and-cafe-window-h279.md)、[H278研究稿]');

summary.sources = sources.length + 1;
summary.claims = claims.length + 2;
summary.group_event_research_rows = events.length + 1;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = 989;
summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.latest_research_batch = 'H279';
summary.latest_research_batch_note = 'H279: one directly opened 2006-07-09 Team K K2nd day-two report lists sixteen performers and one attendee’s early arrival, missed first cafe window, later window and purchase account. Adds 1 source, 2 claims, 1 group event, 16 shared member topics and 16 date-presence facts; 0 identities or member-years. Research-only.';
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest;
summary.research_validation_passed = null;
summary.research_validation_failed = null;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 16;
summary.latest_batch_new_member_years = 0;
if (summary.implementation) Object.assign(summary.implementation, {
  source_count: summary.sources, claim_count: summary.claims, early_group_event_research_rows: summary.group_event_research_rows,
  early_member_event_candidates: summary.member_event_candidates, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap,
  member_years_verified: coverage.counts.known_verified_member_year_records,
});
if (summary.member_year_coverage) Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, latest_batch_member_event_rows: 16, latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [], latest_batch_sources_added: 1, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 16,
  latest_batch_completed_member_topics: 16, latest_batch_member_names: names, latest_batch_member_year_pairs: [],
  deduplicated_member_year_records_added: 0,
});
writeJson(paths.summary, summary);

console.log('H279 synchronized: +1 source, 2 claims, 1 event, 16 shared member topics and 16 date slices; 0 new identities/member-years. Run node scripts/validate-r15-research.mjs.');
