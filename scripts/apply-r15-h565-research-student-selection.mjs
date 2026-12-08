import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const chron = 'data/research/2026-10-25-member-chronology';
const P = {
  sources: data + '/sources.json', claims: data + '/claims.json', events: data + '/events.json',
  memberEvents: data + '/member-events.json', coverage: chron + '/member-year-coverage.json',
  staged: chron + '/staged-members.json', roster: chron + '/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', sourceInventory: 'SOURCE_INVENTORY.md',
  researchReport: 'RESEARCH_REPORT.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', readme: 'README.md',
};
const reportPath = 'docs/research/akb-2010-research-student-selection-cycle-h565.md';
const backupName = 'output/r15/backups/H565-2026-11-19-preapply';
const backup = resolve(root, backupName);
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, msg) => { if (!ok) throw new Error(msg); };
const unique = (xs) => [...new Set(xs)];
const replaceOnce = (src, before, after, label) => {
  const n = src.split(before).length - 1;
  ensure(n === 1, label + ': expected 1 match; found ' + n);
  return src.replace(before, after);
};
const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + readText(path), 'utf8');

const sources = readJson(P.sources), claims = readJson(P.claims), events = readJson(P.events);
const memberEvents = readJson(P.memberEvents), coverage = readJson(P.coverage);
const staged = readJson(P.staged), roster = readJson(P.roster), matrix = readJson(P.matrix), summary = readJson(P.summary);
ensure(summary.latest_research_batch === 'H564' && sources.length === 2166 && claims.length === 2269 && events.length === 1610 && memberEvents.length === 5598 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3716 && matrix.counts.rows === 549 && matrix.counts.checks === 548 && matrix.counts.gap === 531, 'H565 baseline is not H564; stop and inspect.');
const S = ['AKB15-S2171', 'AKB15-S2172', 'AKB15-S2173'];
const C = ['AKB15-C2278', 'AKB15-C2279'];
const topic = 'fujimoto_2010_research_student_selection_result_message';
const eventId = 'akb-2010-fujimoto-selection-result-message';
const M = [
  { name: '絹本桃子', id: 'akb-person:8b68809e3a0b', row: 'akb15-member-h565-selection-8b68809e3a0b', counted: false },
  { name: '石黒貴己', id: 'akb-person:2c830de91e80', row: 'akb15-member-h565-selection-2c830de91e80', counted: true },
  { name: '高松恵理', id: 'akb-person:ef9da051fed3', row: 'akb15-member-h565-selection-ef9da051fed3', counted: false },
];
ensure(!S.some((id) => sources.some((r) => r.id === id)) && !C.some((id) => claims.some((r) => r.id === id)) && !matrix.rows.some((r) => r.id === 'H565') && !memberEvents.some((r) => M.some((m) => m.row === r.id)), 'H565 destination is occupied.');
const event = events.find((r) => r.id === eventId);
ensure(event && event.member_names_ja.includes('藤本紗羅'), 'Existing 2010 result event missing.');

const files = [P.sources, P.claims, P.events, P.memberEvents, P.coverage, P.staged, P.roster, P.matrix, P.summary, P.validator, P.sourceInventory, P.researchReport, P.progress, P.tasks, P.handoff, P.debug, P.readme];
mkdirSync(backup, { recursive: true });
for (const file of files) {
  const dest = resolve(backup, file);
  mkdirSync(dirname(dest), { recursive: true });
  if (existsSync(dest)) ensure(readFileSync(dest).equals(readFileSync(resolve(root, file))), 'Backup differs from baseline: ' + file);
  else copyFileSync(resolve(root, file), dest);
}

sources.push(
  {
    id: S[0], title: 'AKB48 Official Blog：「研究生セレクション審査について」（2010-06-11）',
    url: 'https://ameblo.jp/akihabara48/entry-10560278273.html', published_at: '2010-06-11T09:32:08',
    publication_date_status: 'Official blog search result displays 2010-06-11 09:32:08; no timezone shown.',
    retrieved_at: '2026-11-19', source_level: 'A_official_group_blog_directly_opened',
    retrieval_status: 'Directly opened official pre-review notice. It schedules the review for the next day and states management criteria; no individual examinee or result is identified.',
    observed_via: 'The official post dated 2010-06-11 says the review for unpromoted research students through the ninth generation would occur the next day. It lists stage performance, punctuality, attention to submitted materials and conduct as management-described factors, not independent assessments of individuals.',
    content_sensitivity: 'Public official review process.', rights_status: 'Factual metadata and paraphrase only; no full post or photos reproduced.',
    claims: [C[0]],
  },
  {
    id: S[1], title: 'AKB48公式ニュース：「研究生セレクション審査結果について」（2010-06-15）',
    url: 'https://org.akb48.co.jp/news/detailpage/5533', published_at: '2010-06-15',
    publication_date_status: 'Directly opened official news page displays 2010-06-15.',
    retrieved_at: '2026-11-19', source_level: 'A_official_group_notice_directly_opened',
    retrieval_status: 'Directly opened official notice. It confirms the review had occurred June 12 and results would be announced after the June 20 research-student performance; no individual results or exact effective departure date are named.',
    observed_via: 'The official June 15 notice states that the review occurred June 12 and results would be announced after the June 20 research-student performance. It previews comments from members who would not continue as research students, without naming them on this page.',
    content_sensitivity: 'Public official review schedule.', rights_status: 'Factual metadata and paraphrase only.',
    claims: [C[1]],
  },
  {
    id: S[2], title: 'AKB48 Official Blog：「セレクション審査結果発表」（2010-06-20）',
    url: 'https://ameblo.jp/akihabara48/entry-10568657846.html', published_at: '2010-06-20',
    publication_date_status: 'Directly opened official results post dated June 20; exact post time and timezone not displayed.',
    retrieved_at: '2026-11-19', source_level: 'A_official_group_blog_directly_opened',
    retrieval_status: 'Directly opened results post. It reports one voluntary withdrawal and three unsuccessful reviews, then publishes four named messages. 高松恵理 explicitly says she chose to withdraw; 絹本桃子 calls the selection result disappointing. The post does not individually label all other administrative outcomes or state an exact effective departure date.',
    observed_via: 'The official June 20 post reports one voluntary withdrawal and three review failures, and presents messages by 高松恵理、藤本紗羅、絹本桃子、石黒貴己. 高松 explicitly states she chose withdrawal; 絹本 calls the result disappointing. Preserve aggregate counts separately from individual labels; do not infer labels by message order.',
    content_sensitivity: 'Public professional transition and attributed messages; paraphrase only.',
    rights_status: 'Factual metadata and concise paraphrase only; no full member messages or photos reproduced.',
    claims: [C[1]],
  },
);

claims.push(
  {
    id: C[0],
    claim: 'AKB48官方Blog於2010-06-11預告，未升格、截至第9期的研究生審查將於翌日舉行；公告列出舞台表現、集合時間、提交資料態度及研究生行為等官方所述因素。這是管理方對流程的說明，不是任何個人的評價或結果。',
    source_ids: [S[0]], event_date: '2010-06-11', known_since: '2010-06-11', valid_from: '2010-06-11', valid_to: '2010-06-12',
    date_precision: 'Official pre-notice dated June 11 explicitly schedules the review for the following day.',
    verification_status: 'Directly opened official notice confirms scheduled review and stated criteria; no individual examinee or result is named.',
    claim_type: 'AKB48_2010_RESEARCH_STUDENT_SELECTION_PRENOTICE_AND_STATED_CRITERIA',
    module: 'MEMBER_YEAR_HISTORY_AND_OPTIONAL_SELECTION_STORY', sensitivity: 'normal',
    content_sensitivity: 'Public official review process.', rights_status: 'Metadata and paraphrase only.',
    scope: 'Keep criteria attributed to management. Do not infer individual scoring, performance, result, fairness, private circumstances or continuous membership.',
  },
  {
    id: C[1],
    claim: 'AKB48官方於2010-06-15確認研究生選拔審查於6月12日舉行，並預告於6月20日研究生公演後公布；6月20日官方Blog公布整體一人自行辭退、三人審查不通過，刊出高松恵理、藤本紗羅、絹本桃子、石黒貴己四人的留言。高松明確寫明自行決定辭退，絹本稱結果令人遺憾；其餘個別行政標籤、原因與正式離籍生效日不由排序推定。',
    source_ids: [S[1], S[2]], event_date: '2010-06-20', known_since: '2010-06-11', valid_from: '2010-06-12', valid_to: '2010-06-20',
    date_precision: 'June 15 notice confirms June 12 review and June 20 result announcement; no exact exit date is stated.',
    verification_status: 'Direct official notices confirm dates and aggregate outcome; only explicit individual statements are individually attributed.',
    claim_type: 'AKB48_2010_RESEARCH_STUDENT_SELECTION_RESULT_AND_FOUR_PUBLIC_MESSAGES',
    module: 'MEMBER_YEAR_HISTORY_AND_OPTIONAL_SELECTION_STORY', sensitivity: 'normal',
    content_sensitivity: 'Public professional selection result and statements.', rights_status: 'Metadata and paraphrase only.',
    scope: 'Do not infer individual outcomes by message order, reasons, scores, motives, exact membership intervals, player awareness or fan consensus.',
  },
);

event.event_end_date = '2010-06-20';
event.known_since = '2010-06-11';
event.date_precision = 'The result post is dated June 20; the official June 15 notice says the review took place June 12 and results would follow the June 20 research-student performance. This is not a departure interval.';
event.kind = 'official_research_student_selection_cycle_and_result_messages';
event.title = '研究生セレクション審査：6月12日実施・6月20日結果発表';
event.member_ids = unique([...(event.member_ids ?? []), ...M.map((m) => m.id)]);
event.member_names_ja = ['高松恵理', '藤本紗羅', '絹本桃子', '石黒貴己'];
event.source_ids = unique([...(event.source_ids ?? []), ...S]);
event.claim_ids = unique([...(event.claim_ids ?? []), 'AKB15-C347', ...C]);
event.verification_status = 'Official notices confirm the June 12 review and June 20 result post. The post reports one voluntary withdrawal and three failures and publishes four messages; only explicit individual statements are attributed. No cause or exact exit date is inferred.';
event.actual_attendance = 'Public result post only; no player attendance or theatre entry is claimed.';
event.event_access = 'Official pages were directly readable in this research pass. Historical player awareness, contemporary device/network access, geographic reach and exposure are unknown.';
event.scope_note = 'Share one public result-post topic across the four named authors. Preserve aggregate one withdrawal plus three failures separately from individual labels: 高松 explicitly describes withdrawal; 絹本 calls the result disappointing. Do not assign the remaining individual labels by order or infer causes or an effective departure date.';
event.playability = 'research_only; a future optional encounter could let a player read, defer or skip. Historical exposure and gameplay are unverified.';

const note = 'H565 adds one dated official selection-result post topic; it does not establish an exact effective departure date or a continuous interval.';
for (const m of M) {
  const identity = coverage.members.find((r) => r.id === m.id && r.name_ja === m.name);
  const path = staged.find((r) => r.id === m.id && r.name_ja === m.name);
  ensure(identity && path && identity.cohort_labels.includes('9期') && !memberEvents.some((r) => r.member_id === m.id && r.topic_group === topic), 'Unified 9期 identity missing or duplicate: ' + m.name);
  identity.source_ids = unique([...(identity.source_ids ?? []), S[2]]);
  identity.member_event_candidates ??= [];
  identity.member_event_candidates.push({
    id: m.row, event_date: '2010-06-20', event_year: 2010,
    kind: 'member_named_in_official_research_student_selection_result_post',
    topic_group: topic, source_ids: [S[2]],
    verification_status: 'Officially named message author; individual administrative label is limited to explicit wording.',
    counted_toward_member_year_target: m.counted,
  });
  identity.roster_source_status = ((identity.roster_source_status ?? '') + '; ' + note).replace(/^; /, '');
  path.source_ids = unique([...(path.source_ids ?? []), S[2]]);
  path.verification_status = ((path.verification_status ?? '') + '; ' + note).replace(/^; /, '');
  const year = coverage.member_years.find((r) => r.member_id === m.id && r.year === 2010);
  if (m.counted) {
    ensure(year && !year.counted_topic_ids.includes(topic), 'H565 may count only 石黒貴己’s already-supported 2010 year.');
    identity.event_count_by_verified_year ??= {};
    identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
    year.counted_topic_ids.push(topic);
    year.counted_topic_count = year.counted_topic_ids.length;
    year.supporting_date_facts.push({
      fact_type: 'date_specific_public_member_message', date_value: '2010-06-20',
      source_ids: [S[2]], event_kind: 'member_named_in_official_research_student_selection_result_post',
      topic_group: topic, status: 'Official result post names this message author.',
      interpretation: 'One post-date topic; no exact exit date or continuous interval inferred.',
    });
    const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
    year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    year.coverage_status = year.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  } else {
    ensure(!year, 'Source-only candidates must remain uncounted until member-year chronology is verified: ' + m.name);
  }
  memberEvents.push({
    id: m.row, generation: 9, cohort: '9期', member_id: m.id, member_name_ja: m.name,
    event_date: '2010-06-20', known_since: '2010-06-11',
    kind: 'member_named_in_official_research_student_selection_result_post',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId],
    source_ids: [S[2]], claim_ids: ['AKB15-C347', ...C],
    member_year_counted: m.counted, research_target_tier: 'standard_research_topic_target',
    verification_status: m.name === '高松恵理'
      ? 'Official post explicitly attributes voluntary withdrawal; publication date is not an exact effective end date.'
      : m.name === '絹本桃子'
        ? 'Official post says the result was disappointing; exact administrative label and end date are not separately given.'
        : 'Official post publishes her message in the result context; individual administrative label and end date are not separately given.',
    date_precision: 'Official result post dated June 20, 2010; exact member end date is not stated.',
    content_sensitivity: 'Public professional transition and statement only; no private cause.',
    rights_status: 'Factual metadata and paraphrase only.',
    playability: 'research_only; access, fan awareness and response remain unverified.',
    scope_note: 'One shared result-post topic. Do not infer an individual result by message order, cause, score, private circumstances or continuous membership.',
  });
  roster.date_evidence.push({
    member_id: m.id, cohort_label: '9期', cohort_path_labels: ['9期'],
    fact_type: m.counted ? 'date_specific_public_member_message' : 'named_member_message_publication',
    date_value: '2010-06-20', date_precision: 'day', source_ids: [S[2]],
    status: m.counted ? 'Official result post names this member; counted only on an independently supported 2010 year.' : 'Official result post publication/message only; not counted as a verified member-year presence.',
    interpretation: 'Dated public message, not an exact departure date or a continuous membership interval.',
    topic_group: topic, member_event_id: m.row,
  });
}
const cohort = coverage.cohorts.find((r) => r.cohort_label === '9期');
ensure(cohort, 'Unified 9期 cohort row missing.');
for (const m of M) cohort.member_event_candidate_ids = unique([...(cohort.member_event_candidate_ids ?? []), m.row]);
cohort.member_event_candidate_record_count = cohort.member_event_candidate_ids.length;
coverage.updated_at = '2026-11-19';
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((r) => r.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((r) => r.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
roster.updated_at = '2026-11-19';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((r) => r.fact_type === 'date_specific_public_activity_presence').length;

matrix.rows.push({
  id: 'H565', subject: '2010研究生セレクション審查：實施日、結果公告與四人公開留言',
  year_range: '2010-06-11 notice / 2010-06-12 review / 2010-06-20 result',
  claim_ids: C, claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '3 official sources / 2 claims / 1 existing event enriched / 3 shared member rows; 1 counts on a previously verified 2010 year, 2 remain source-only / 3 dated message facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the June 11 notice, June 12 review and June 20 result post as separate facts. Record the aggregate one withdrawal and three unsuccessful reviews; assign personal labels only when stated, not by message order. Share one result-post topic across 高松恵理、藤本紗羅、絹本桃子、石黒貴己. Count only 石黒 on her independently supported 2010 member-year; keep the other two source-only until chronology is confirmed. Do not infer causes, effective end dates, player awareness or fan consensus. Runtime remains a gap; preserve save/replay and frozen-v0.11.',
  evidence: [...S.map((id) => 'data/research/2026-10-25-akb-milestones/sources.json#' + id), ...C.map((id) => 'data/research/2026-10-25-akb-milestones/claims.json#' + id), 'data/research/2026-10-25-akb-milestones/events.json#' + eventId, ...M.map((m) => 'data/research/2026-10-25-akb-milestones/member-events.json#' + m.row)],
  note: 'Do not make departures the player’s responsibility or a required tragic route; no private affection or individual reasons are inferred.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((r) => r.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((r) => r.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((r) => r.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((r) => r.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.runtime_verified_contracts = matrix.rows.filter((r) => r.runtime_verified === true).length;

const report = [
  '# H565｜2010研究生セレクション審查：流程與結果留言', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。',
  '',
  '## 從預告到公布', '',
  'AKB48 Official Blog於2010-06-11預告，未升格、截至第9期的研究生審查將於翌日進行，並列出舞台表現、集合時間、提交資料態度與行為等官方所述因素。6月15日官方公告確認審查在6月12日舉行，並說明會在6月20日研究生公演後公布結果。6月20日官方Blog公布整體一人自行辭退、三人審查不通過，並刊出高松恵理、藤本紗羅、絹本桃子與石黒貴己的留言。',
  '',
  '分類要逐人謹慎：高松恵理明確說自行決定辭退；絹本桃子稱選拔結果令人遺憾。公告未逐條替另外兩人的留言加上行政類別，亦沒有個人原因、分數或離籍生效日期。因此保存整體「1+3」結果與可直接識別的個人表述，不按留言排列硬作推斷。',
  '',
  '## 可供遊戲設計參考（未實作）', '',
  '- 玩家可閱讀、稍後才看到、只記得研究生制度，或完全錯過；這些是可設計分支，並非來源證明的實際粉絲反應。',
  '- 選拔結果不是玩家能改變的，亦不應將離隊寫成玩家支持不足造成。',
  '- 石黒貴己有獨立支持的2010人年，故題材計入該年；絹本桃子與高松恵理先保存為source-only候選，未計入已核實人年，等待時間線查證。',
  '- 不推定玩家當時住在日本、看過公告、可連線、在場看公演或成員對玩家有私人感情。',
  '',
  '## 入庫與驗收', '',
  '新增3來源／2主張；擴充1項既有群體事件；新增3位成員列，其中1項計入既有人年、2項source-only；新增3筆留言日期證據及1列H565矩陣缺口。沒有新增身份、人年或正式離籍日期。',
  '',
  '總計2169來源／2271主張／1610群體事件／5601成員事件列；421個identity／1304已知member-years（完整分母unknown）／3719 date facts。矩陣550列、549 checks、532 gaps、15個check內partial、2個reference-only、0個fully verified；H19不計入checks。17項非gap只表示狀態分類，不是完成；玩法驗證0項。',
  '',
  '整體百分比不可計：有效成員人年母數與史料目標均未封頂。指定研究驗證器待跑；research-only；runtime、save、replay及凍結v0.11未改。',
].join('\n');
const reportAbs = resolve(root, reportPath);
if (existsSync(reportAbs)) ensure(readText(reportPath) === report + '\n', 'Existing H565 report differs.');
else writeFileSync(reportAbs, report + '\n', 'utf8');

let validator = readText(P.validator);
const edits = [
  ["'AKB15-S2169', 'AKB15-S2170'].includes(row.id)", "'AKB15-S2169', 'AKB15-S2170', 'AKB15-S2171', 'AKB15-S2172', 'AKB15-S2173'].includes(row.id)"],
  ["'AKB15-C2276', 'AKB15-C2277'].includes(row.id)", "'AKB15-C2276', 'AKB15-C2277', 'AKB15-C2278', 'AKB15-C2279'].includes(row.id)"],
  ["const h561SourceIds = new Set(['AKB15-S2165', 'AKB15-S2166']);", "const h561SourceIds = new Set(['AKB15-S2165', 'AKB15-S2166']);\nconst h565Topic = 'fujimoto_2010_research_student_selection_result_message';\nconst h565SourceIds = new Set(['AKB15-S2171', 'AKB15-S2172', 'AKB15-S2173']);\nconst h565MemberRowIds = new Set(persistedMemberEvents.filter((row) => row.id.startsWith('akb15-member-h565-selection-')).map((row) => row.id));\nconst h565MemberIds = new Set(persistedMemberEvents.filter((row) => h565MemberRowIds.has(row.id)).map((row) => row.member_id));"],
  ["!h561MemberRowIds.has(row.id)) : persistedMemberEvents", "!h561MemberRowIds.has(row.id) && !h565MemberRowIds.has(row.id)) : persistedMemberEvents"],
  ["row.topic_group !== h561Topic);", "row.topic_group !== h561Topic && !row.source_ids?.some((id) => h565SourceIds.has(id)));"],
];
for (const [before, after] of edits) {
  if (before === 'row.topic_group !== h561Topic);') {
    ensure(validator.includes(before), 'H565 validator projection insertion point missing.');
    validator = validator.replaceAll(before, after);
  } else validator = replaceOnce(validator, before, after, 'H565 validator edit');
}
validator = validator.replace(/\[((?:'H\d{3}',\s*)*'H564')\]\.includes\((batchAtLoad|persistedLatestResearchBatch|row\.id)\)/g, (match, ids, variable) => '[' + ids + ", 'H565'].includes(" + variable + ')');
validator = replaceOnce(validator, "].includes(row.id)) : persistedGroupEvents;", "].includes(row.id)).map((row) => row.id === 'akb-2010-fujimoto-selection-result-message' ? { ...row, source_ids: (row.source_ids ?? []).filter((id) => !['AKB15-S2171', 'AKB15-S2172', 'AKB15-S2173'].includes(id)), claim_ids: (row.claim_ids ?? []).filter((id) => !['AKB15-C2278', 'AKB15-C2279'].includes(id)) } : row) : persistedGroupEvents;", 'project H565 event additions out of the historical view');
const projection = [
"  for (const member of view.members) {",
"    if (!h565MemberIds.has(member.id)) continue;",
  "    if (member.id === 'akb-person:2c830de91e80' && member.event_count_by_verified_year?.['2010'] !== undefined) member.event_count_by_verified_year['2010'] -= 1;",
  "    member.source_ids = (member.source_ids ?? []).filter((id) => !h565SourceIds.has(id));",
"    member.member_event_candidates = (member.member_event_candidates ?? []).filter((row) => !h565MemberRowIds.has(row.id));",
"    member.roster_source_status = (member.roster_source_status ?? '').replace(/; H565 adds one dated 2010-06-20 official selection-result post topic; it does not establish an exact effective departure date or a continuous membership interval\\./g, '');",
"  }",
"  for (const year of view.member_years) {",
"    if (year.year !== 2010 || year.member_id !== 'akb-person:2c830de91e80') continue;",
"    year.counted_topic_ids = (year.counted_topic_ids ?? []).filter((id) => id !== h565Topic);",
"    year.counted_topic_count = year.counted_topic_ids.length;",
"    year.supporting_date_facts = (year.supporting_date_facts ?? []).filter((fact) => !fact.source_ids?.some((id) => h565SourceIds.has(id)));",
"    const target = year.required_topic_count ?? year.reference_topic_count ?? 2;",
"    year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';",
"    year.coverage_status = year.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';",
"  }",
"  for (const cohort of view.cohorts) {",
"    const removed = (cohort.member_event_candidate_ids ?? []).filter((id) => h565MemberRowIds.has(id));",
"    cohort.member_event_candidate_record_count -= removed.length;",
"    cohort.member_event_candidate_ids = (cohort.member_event_candidate_ids ?? []).filter((id) => !h565MemberRowIds.has(id));",
"  }",
"  view.counts.source_member_event_candidate_rows -= h565MemberRowIds.size;",
"  view.counts.member_years_meeting_assigned_topic_target = view.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;",
"  view.counts.member_years_below_assigned_topic_target = view.member_years.length - view.counts.member_years_meeting_assigned_topic_target;",
"  view.counts.member_years_with_at_least_two_topics_legacy_baseline = view.member_years.filter((row) => row.counted_topic_count >= 2).length;",
].join('\n') + '\n';
validator = replaceOnce(validator, "  view.counts.source_member_event_candidate_rows -= h550MemberRowIds.size + h558MemberRowIds.size + h561MemberRowIds.size;", projection + "  view.counts.source_member_event_candidate_rows -= h550MemberRowIds.size + h558MemberRowIds.size + h561MemberRowIds.size;", 'insert H565 baseline projection');
validator = validator.replaceAll("persistedMemberEvents.length === 5598", "(persistedMemberEvents.length === 5598 || (persistedLatestResearchBatch === 'H565' && persistedMemberEvents.length === 5601))");
validator = validator.replaceAll("persistedMemberRosterRegister.date_evidence.length === 3716", "(persistedMemberRosterRegister.date_evidence.length === 3716 || (persistedLatestResearchBatch === 'H565' && persistedMemberRosterRegister.date_evidence.length === 3719))");
validator = validator.replaceAll("['H562', 'H563', 'H564'].includes(persistedLatestResearchBatch)", "['H562', 'H563', 'H564', 'H565'].includes(persistedLatestResearchBatch)");
validator = validator.replaceAll("['H563', 'H564'].includes(persistedLatestResearchBatch)", "['H563', 'H564', 'H565'].includes(persistedLatestResearchBatch)");
validator = replaceOnce(validator,
  "persistedLatestResearchBatch === 'H564' && persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531",
  "['H564', 'H565'].includes(persistedLatestResearchBatch) && ((persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531) || (persistedSources.length === 2169 && persistedClaims.length === 2271 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 550 && persistedHistoryMatrix.counts.checks === 549 && persistedHistoryMatrix.counts.gap === 532))",
  'H564 totals compatibility');
validator = validator.replace(
  "const h562Totals = (persistedSources.length === 2165 && persistedClaims.length === 2267 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 547 && persistedHistoryMatrix.counts.checks === 546 && persistedHistoryMatrix.counts.gap === 529) || (persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530) || (persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531);",
  "const h562Totals = (persistedSources.length === 2165 && persistedClaims.length === 2267 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 547 && persistedHistoryMatrix.counts.checks === 546 && persistedHistoryMatrix.counts.gap === 529) || (persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530) || (persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531) || (persistedSources.length === 2169 && persistedClaims.length === 2271 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 550 && persistedHistoryMatrix.counts.checks === 549 && persistedHistoryMatrix.counts.gap === 532);"
);
validator = replaceOnce(validator,
  "|| (persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531)) && (persistedMemberEvents.length",
  "|| (persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531) || h562Totals) && (persistedMemberEvents.length",
  'extend H563 historical totals through H565');
validator = replaceOnce(validator,
  "const expectedTotals = persistedLatestResearchBatch === 'H564'",
  "const expectedTotals = persistedLatestResearchBatch === 'H565'\n    ? { sources: 2169, claims: 2271, groupEvents: 1610, rows: 550, checks: 549, gaps: 532 }\n    : persistedLatestResearchBatch === 'H564'",
  'extend H548 cumulative totals through H565');
validator = replaceOnce(validator, " && persistedResearchSummary.latest_batch_counts.sources === 1 && persistedResearchSummary.latest_batch_counts.claims === 1 && persistedResearchSummary.latest_batch_counts.group_events_added === 1 && persistedResearchSummary.latest_batch_counts.matrix_rows_added === 1", '', 'H564 no longer latest batch');
const h565Check = [
"check('H565 records the 2010 research-student selection cycle and source-bounded member topics', () => {",
"  const s1 = persistedSources.find((r) => r.id === 'AKB15-S2171');",
"  const s2 = persistedSources.find((r) => r.id === 'AKB15-S2172');",
"  const s3 = persistedSources.find((r) => r.id === 'AKB15-S2173');",
"  const claim = persistedClaims.find((r) => r.id === 'AKB15-C2279');",
"  const event = persistedGroupEvents.find((r) => r.id === 'akb-2010-fujimoto-selection-result-message');",
"  const rows = persistedMemberEvents.filter((r) => r.id.startsWith('akb15-member-h565-selection-'));",
"  const matrixRow = persistedHistoryMatrix.rows.find((r) => r.id === 'H565');",
"  const report = readFileSync(resolve(root, 'docs/research/akb-2010-research-student-selection-cycle-h565.md'), 'utf8');",
"  requireValue(s1?.observed_via.includes('2010-06-11') && s1?.observed_via.includes('punctuality') && s2?.observed_via.includes('June 12') && s3?.observed_via.includes('高松恵理'), 'H565 must retain three directly opened official sources.');",
"  requireValue(claim?.claim.includes('不由排序推定') && event?.member_names_ja.join('|') === '高松恵理|藤本紗羅|絹本桃子|石黒貴己' && event?.scope_note.includes('Do not assign'), 'H565 must distinguish aggregate and individual outcomes.');",
"  requireValue(rows.length === 3 && rows.filter((r) => r.member_year_counted).length === 1 && rows.every((r) => r.topic_group === 'fujimoto_2010_research_student_selection_result_message'), 'H565 rows must share a topic and count only the independently supported year.');",
"  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2278|AKB15-C2279' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('不按留言排列') && report.includes('未接入runtime'), 'H565 must remain a runtime gap and research-only.');",
"  requireValue(persistedLatestResearchBatch === 'H565' && persistedSources.length === 2169 && persistedClaims.length === 2271 && persistedGroupEvents.length === 1610 && persistedMemberEvents.length === 5601 && persistedCoverageRaw.members.length === 421 && persistedCoverageRaw.member_years.length === 1304 && persistedCoverageRaw.counts.verified_member_year_denominator === null && persistedMemberRosterRegister.date_evidence.length === 3719 && persistedHistoryMatrix.counts.rows === 550 && persistedHistoryMatrix.counts.checks === 549 && persistedHistoryMatrix.counts.gap === 532 && persistedHistoryMatrix.counts.runtime_verified_contracts === 0, 'H565 totals and frozen-runtime boundary must match.');",
"  requireValue(persistedResearchSummary.h565_sources_added === 3 && persistedResearchSummary.h565_claims_added === 2 && persistedResearchSummary.h565_group_events_updated === 1 && persistedResearchSummary.h565_member_event_candidates_added === 3 && persistedResearchSummary.h565_new_member_years_added === 0 && persistedResearchSummary.h565_date_evidence_facts_added === 3 && persistedResearchSummary.h565_runtime_changed === false && persistedResearchSummary.latest_batch_runtime_changed === false && persistedResearchSummary.latest_batch_save_changed === false && persistedResearchSummary.latest_batch_replay_changed === false, 'H565 summary must preserve exact research-only counts.');",
"});",
].join('\n');
validator = replaceOnce(validator, '\nconst result = {', '\n' + h565Check + '\n\nconst result = {', 'append H565 acceptance check');
validator = replaceOnce(validator, "summary.h564_validation_scope = result.scope;\nsummary.member_date_evidence_facts", "summary.h564_validation_scope = result.scope;\nsummary.h565_validated = result.failed === 0;\nsummary.h565_validation_passed = result.passed;\nsummary.h565_validation_failed = result.failed;\nsummary.h565_validation_scope = result.scope;\nsummary.member_date_evidence_facts", 'persist H565 validation result');

summary.latest_research_batch = 'H565'; summary.latest_batch = 'H565';
summary.sources = 2169; summary.claims = 2271; summary.group_event_research_rows = 1610;
summary.member_event_candidates = 5601; summary.member_date_evidence_facts = 3719;
summary.member_year_coverage = { ...(summary.member_year_coverage ?? {}), unique_member_identity_records: 421, known_verified_member_year_records: 1304, verified_member_year_denominator: null };
summary.current_history_matrix = { ...(summary.current_history_matrix ?? {}), ...matrix.counts };
summary.latest_batch_counts = {
  sources: 3, sources_reused: 0, claims: 2, group_events_added: 0, group_events_updated: 1,
  member_event_rows_added: 3, member_event_candidates_added: 3, member_event_candidates_counted: 1,
  member_years_added: 0, member_years_updated: 1, identities_added: 0, identities_updated: 3,
  date_presence_facts_added: 3, date_evidence_rows_added: 3, matrix_rows_added: 1, annual_topic_counts_added: 1,
};
summary.latest_batch_source_count = 2169; summary.latest_batch_claim_count = 2271; summary.latest_batch_group_event_count = 1610;
summary.latest_batch_member_event_candidate_count = 5601; summary.latest_batch_member_year_count = 1304;
summary.latest_batch_sources_added = 3; summary.latest_batch_sources_reused = 0; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 0; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 3; summary.latest_batch_member_event_candidates_added = 3;
summary.latest_batch_member_event_candidates_counted = 1; summary.latest_batch_member_years_added = 0;
summary.latest_batch_member_years_updated = 1; summary.latest_batch_identity_records_updated = 3;
summary.latest_batch_date_evidence_facts_added = 3; summary.latest_batch_matrix_rows_added = 1;
summary.latest_batch_runtime_changed = false; summary.latest_batch_save_changed = false; summary.latest_batch_replay_changed = false; summary.latest_batch_runtime_verified = false;
summary.h565_sources_added = 3; summary.h565_claims_added = 2; summary.h565_group_events_added = 0; summary.h565_group_events_updated = 1;
summary.h565_member_event_candidates_added = 3; summary.h565_new_member_years_added = 0; summary.h565_date_evidence_facts_added = 3;
summary.h565_runtime_changed = false; summary.h565_validated = false; summary.h565_validation_passed = 0; summary.h565_validation_failed = 0;

if (!existsSync(reportPath)) throw new Error('H565 report missing.');
prepend(P.progress, [
  '## H565｜2010研究生選拔審查與公開留言（指定驗證待跑）', '',
  '- 已完成：直讀AKB48官方Blog 6月11日預告、官方ニュース6月15日確認6月12日審查與20日公布、官方Blog四人留言；擴充既有事件，新增3成員列。石黒已有獨立2010人年支持，絹本與高松暫列source-only。',
  '- 證據／測試：三個官方來源本輪直開；整體一人自行辭退、三人不通過。只明確歸因高松自願辭退；絹本稱結果令人遺憾；不按排列推定其他人。指定驗證待跑。',
  '- 未完成／缺漏：兩人個別行政標籤、原因、正式離籍日與玩家接觸／反應未知；完整人年分母仍unknown。',
  '- 風險／待決策：不把離隊寫成玩家責任或必然悲情；無需決策。',
  '- 下一步：跑指定研究驗證器，再續查2010其他可去重題材。總數2169來源／2271主張／1610事件／5601成員列；421身份／1304已知人年／3719 date facts；矩陣550／549／532；0 fully verified。',
]);
prepend(P.tasks, [
  '## H565｜2010年研究生セレクション審査', '',
  '- [x] 核對6月11日預告、6月12日審查、6月20日公布。',
  '- [x] 保存 aggregate 結果與逐人明確留言，不依排列推個人標籤。',
  '- [x] 更新既有事件，新增3成員候選；一個計入既有年，兩個source-only；新增三個日期facts與一個矩陣缺口。',
  '- [ ] 執行 node scripts/validate-r15-research.mjs，驗資料索引與凍結v0.11。',
  '- [ ] 通過後續查2010其他不同題材。',
]);
prepend(P.handoff, [
  '## Latest research checkpoint — H565 (designated validator pending)', '',
  'H565 directly opened three AKB48 official notices: June 11 review pre-notice, June 15 confirmation of the June 12 review and June 20 result timing, and the June 20 results post. The post reports one voluntary withdrawal and three failures and publishes four named messages. 高松恵理 explicitly says she chose withdrawal; 絹本桃子 calls the result disappointing. Do not assign other individual labels by message order or infer reasons/effective end dates. Enriched one existing event; added 3 sources / 2 claims / 3 member rows. Only 石黒貴己 is counted on an independently supported 2010 year; 絹本桃子 and 高松恵理 stay source-only. Adds 3 dated-message facts and one matrix gap. No new identity or member-year.',
  '',
  'Totals: 2169 sources / 2271 claims / 1610 group events / 5601 member-event rows; 421 identities / 1304 known member-years (full denominator unknown) / 3719 date facts; matrix 550 rows / 549 checks / 532 gaps, 15 partial checks + 2 reference-only, 0 fully verified. Run only node scripts/validate-r15-research.mjs. Research-only; no build/game/browser tests; runtime/save/replay/frozen v0.11 unchanged. Report: ' + reportPath + '. Pre-apply snapshot: ' + backupName + '.',
]);
prepend(P.debug, [
  '## H565 validation checkpoint — pending', '',
  '- 3 official sources / 2 claims / 1 existing event enriched / 3 member rows / 3 date facts / 1 matrix gap; one member-year enriched, no new identity or year.',
  '- Expected totals: 2169 sources / 2271 claims / 1610 events / 5601 member-event rows / 421 identities / 1304 known member-years / 3719 date facts; matrix 550 / 549 / 532; fully verified 0.',
  '- Run only node scripts/validate-r15-research.mjs. Preserve individual outcome and end-date uncertainty; runtime/save/replay/frozen-v0.11 unchanged.',
]);
prepend(P.sourceInventory, [
  '## H565來源使用｜2010研究生選拔審查', '',
  '- [AKB48 Official Blog：研究生セレクション審査について（2010-06-11）](https://ameblo.jp/akihabara48/entry-10560278273.html) — 次日審查預告與官方所述因素。',
  '- [AKB48公式ニュース：研究生セレクション審査結果について（2010-06-15）](https://org.akb48.co.jp/news/detailpage/5533) — 確認審查日期與結果公布安排。',
  '- [AKB48 Official Blog：セレクション審査結果発表（2010-06-20）](https://ameblo.jp/akihabara48/entry-10568657846.html) — 整體結果與四人留言；逐人限制見' + reportPath + '。',
]);
prepend(P.researchReport, [
  '## H565｜2010年研究生選拔審查：流程與留言', '',
  '- 三個官方同期頁面支持6月11日預告、6月12日審查、6月20日公布與整體1人辭退／3人不通過；只將高松恵理明確標為自願辭退，不按留言排列推定其他人。',
  '- 擴充既有事件，新增3成員列；1個topic計入既有人年、2名source-only，新增3 date facts與1 matrix gap。research-only；runtime/save/replay/frozen v0.11未改。報告：' + reportPath,
]);
prepend(P.readme, [
  '## Latest research update — H565', '',
  'H565 records official 2010 research-student selection notices and four public messages. The aggregate result is one voluntary withdrawal and three unsuccessful reviews; only 高松恵理 explicitly says she chose withdrawal, while 絹本桃子 describes the result as disappointing. Other individual labels, reasons and exact exit dates remain unresolved. Totals: 2169 sources / 2271 claims / 1610 events / 5601 member rows / 1304 known member-years (denominator unknown); matrix 550 / 549 / 532, 0 fully verified. Research-only; validator pending; runtime/save/replay/frozen v0.11 unchanged.',
]);

writeFileSync(resolve(root, P.validator), validator, 'utf8');
put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.memberEvents, memberEvents);
put(P.coverage, coverage); put(P.staged, staged); put(P.roster, roster); put(P.matrix, matrix); put(P.summary, summary);
console.log(JSON.stringify({ batch: 'H565', sources: sources.length, claims: claims.length, events: events.length, memberRows: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, backup: backupName }, null, 2));

