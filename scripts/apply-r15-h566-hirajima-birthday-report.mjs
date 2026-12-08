import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const batch = 'data/research/2026-10-25-akb-milestones';
const chron = 'data/research/2026-10-25-member-chronology';
const reportPath = 'docs/research/akb-2010-team-b-hirajima-birthday-school-balance-h566.md';
const backupName = 'output/r15/backups/H566-2026-11-20-preapply';
const P = {
  sources: batch + '/sources.json', claims: batch + '/claims.json', events: batch + '/events.json',
  memberEvents: batch + '/member-events.json', coverage: chron + '/member-year-coverage.json',
  staged: chron + '/staged-members.json', roster: chron + '/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', sourceInventory: 'SOURCE_INVENTORY.md',
  researchReport: 'RESEARCH_REPORT.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', readme: 'README.md',
};
const backup = resolve(root, backupName);
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, msg) => { if (!ok) throw new Error(msg); };
const unique = (xs) => [...new Set(xs)];
const replaceOnce = (src, before, after, label) => {
  const count = src.split(before).length - 1;
  ensure(count === 1, label + ': expected 1 match, found ' + count);
  return src.replace(before, after);
};
const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + readText(path), 'utf8');

const sources = readJson(P.sources), claims = readJson(P.claims), events = readJson(P.events);
const memberEvents = readJson(P.memberEvents), coverage = readJson(P.coverage);
const staged = readJson(P.staged), roster = readJson(P.roster), matrix = readJson(P.matrix), summary = readJson(P.summary);
ensure(summary.latest_research_batch === 'H565' && summary.h565_validated === true && summary.h565_validation_failed === 0 && sources.length === 2169 && claims.length === 2271 && events.length === 1610 && memberEvents.length === 5601 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3719 && matrix.counts.rows === 550 && matrix.counts.checks === 549 && matrix.counts.gap === 532, 'H566 baseline is not validated H565; stop and inspect.');
const S = 'AKB15-S2174', C = 'AKB15-C2280';
const topic = 'akb_2010_hirajima_birthday_stage_and_school_balance';
const eventId = 'akb-2010-team-b-hirajima-18th-birthday-theater-performance';
const oldStageId = 'akb-2010-team-b5-theater-no-megami-first-day';
const M = [
  ['石田晴香', 'akb-person:250f9d11106e', 5, '5期', 'Team B 5th Stage named performer'],
  ['奥真奈美', 'akb-person:3aff7e2c8c8d', 2, '2期', 'Team B 5th Stage named performer; report says M5 and M9 only'],
  ['河西智美', 'akb-person:893bd299b707', 2, '2期', 'Team B 5th Stage named performer'],
  ['北原里英', 'akb-person:b44351c409fd', 5, '5期', 'Team B 5th Stage named performer'],
  ['小林香菜', 'akb-person:5f82c6a406b1', 2, '2期', 'Team B 5th Stage named performer'],
  ['小森美果', 'akb-person:ecafea03dcdf', 7, '7期', 'Team B 5th Stage named performer'],
  ['佐藤亜美菜', 'akb-person:4be98a066377', 4, '4期', 'Team B 5th Stage named performer'],
  ['佐藤すみれ', 'akb-person:4677fcfefb2e', 7, '7期', 'Team B 5th Stage named performer'],
  ['佐藤夏希', 'akb-person:1db386f46abf', 2, '2期', 'Team B 5th Stage named performer'],
  ['鈴木まりや', 'akb-person:61afe6149b43', 7, '7期', 'Team B 5th Stage named performer'],
  ['近野莉菜', 'akb-person:ba0207174e40', 5, '5期', 'Team B 5th Stage named performer'],
  ['平嶋夏海', 'akb-person:4d0591b9bcdb', 1, '1期', 'Team B 5th Stage performer and birthday celebrant'],
  ['増田有華', 'akb-candidate:2ki-masuda-yuka', 2, '2期', 'Team B 5th Stage named performer'],
  ['宮崎美穂', 'akb-person:10c4d382c1d4', 5, '5期', 'Team B 5th Stage named performer'],
  ['渡辺麻友', 'akb-candidate:g3-watanabe-mayu', 3, '3期', 'Team B 5th Stage named performer'],
  ['大場美奈', 'akb-person:929437455f6b', 9, '9期', 'Research student front-act performer before the Team B stage'],
].map(([name, id, generation, cohort, role]) => ({
  name, id, generation, cohort, role,
  row: 'akb15-member-h566-team-b-birthday-' + id.slice(id.lastIndexOf(':') + 1),
}));
ensure(!sources.some((r) => r.id === S) && !claims.some((r) => r.id === C) && !events.some((r) => r.id === eventId) && !matrix.rows.some((r) => r.id === 'H566') && !memberEvents.some((r) => M.some((m) => m.row === r.id)), 'H566 destination is occupied.');
const oldStage = events.find((r) => r.id === oldStageId);
ensure(oldStage && oldStage.source_ids.includes('AKB15-S393') && M.length === 16, 'Existing Team B 5th Stage event or roster context missing.');
for (const m of M) {
  ensure(coverage.members.some((r) => r.id === m.id && r.name_ja === m.name && r.cohort_labels.includes(m.cohort)), 'Unified member identity missing: ' + m.name);
  ensure(coverage.member_years.some((r) => r.member_id === m.id && r.year === 2010), 'H566 may count only previously verified 2010 years: ' + m.name);
}

const files = [P.sources, P.claims, P.events, P.memberEvents, P.coverage, P.staged, P.roster, P.matrix, P.summary, P.validator, P.sourceInventory, P.researchReport, P.progress, P.tasks, P.handoff, P.debug, P.readme];
mkdirSync(backup, { recursive: true });
for (const file of files) {
  const target = resolve(backup, file);
  mkdirSync(dirname(target), { recursive: true });
  if (existsSync(target)) ensure(readFileSync(target).equals(readFileSync(resolve(root, file))), 'Existing H566 backup differs from baseline: ' + file);
  else copyFileSync(resolve(root, file), target);
}

sources.push({
  id: S,
  title: 'AKB48＠メモリスト：平嶋夏海18歳生誕祭・Team B 5th Stage「シアターの女神」第三回公演（2010-06-10）',
  url: 'https://akb48.blog.fc2.com/blog-entry-3411.html',
  published_at: '2010-06-13T08:43:00',
  publication_date_status: 'Page displays 2010/06/13 08:43; timezone not shown.',
  retrieved_at: '2026-11-20',
  source_level: 'C_contemporary_fan_event_report_directly_opened',
  retrieval_status: 'Directly opened contemporaneous attendee report. The report title dates the birthday performance to 2010-06-10; it lists 15 Team B stage performers and research student 大場美奈 as front act, transcribes member MCs, and describes the birthday segment. It is an attendee report, not an official transcript.',
  observed_via: 'The directly opened report identifies the 2010-06-10 show as Team B 5th Stage「シアターの女神」third performance and 平嶋夏海’s 18th-birthday celebration. It names 15 Team B stage performers; 奥真奈美 is described as performing M5 and M9 only. It separately names research student 大場美奈 as the front act for「ロマンスかくれんぼ」. The reporter attributes to 平嶋 comments about a recent midterm with little study time, school and AKB both mattering to her, sometimes missing performances for school events, and aiming first to graduate high school. The detailed roster and commentary are one fan reporter’s contemporaneous account, not an official transcript or general fan consensus.',
  content_sensitivity: 'Public stage report and member statements attributed by one contemporary attendee.',
  rights_status: 'Factual metadata and concise paraphrase only; no full transcript, image or fan commentary reproduced.',
  claims: [C],
});
claims.push({
  id: C,
  claim: 'AKB48＠メモリストの2010-06-13現場報告記録，2010-06-10為Team B 5th Stage「シアターの女神」第三回公演，並為平嶋夏海舉行18歲生誕祭；報告列出15名Team B演出者與研究生大場美奈的前座。作者轉述平嶋談到中間考試時可用讀書時間很少、學校活動有時令她缺席公演、學業與AKB對她同樣重要，並希望先完成高中。這是單一現場記者的同時期轉述，不是官方逐字稿或全體粉絲反應。',
  source_ids: [S], event_date: '2010-06-10', known_since: '2010-06-13', valid_from: '2010-06-10', valid_to: '2010-06-10',
  date_precision: 'The report title and body identify the performance date as 2010-06-10; publication date is 2010-06-13 08:43 with no timezone displayed.',
  verification_status: 'Directly opened contemporaneous attendee report names the show, named stage participants, front act and birthday speech context. This is not an official transcript.',
  claim_type: 'AKB48_2010_TEAM_B_PERFORMANCE_HIRAJIMA_BIRTHDAY_AND_SCHOOL_COMMENT',
  module: 'MEMBER_YEAR_HISTORY_AND_OPTIONAL_FAN_LIFE_STORY', sensitivity: 'normal',
  content_sensitivity: 'Public performance and member’s publicly reported school/work reflection.',
  rights_status: 'Metadata and concise paraphrase only.',
  scope: 'Attribute the roster and remarks to one contemporaneous attendee report. Do not infer the player attended, that all students face the same choice, ticket odds, exact admission access, private member feelings or a universal fan response. The school and AKB trade-off is a reported member reflection, not a player-caused outcome.',
});

const event = {
  id: eventId, generation: null, member_ids: M.map((m) => m.id), member_names_ja: M.map((m) => m.name),
  event_date: '2010-06-10', known_since: '2010-06-13',
  kind: 'team_b_5th_stage_named_third_performance_and_hirajima_18th_birthday',
  title: 'Team B 5th Stage「シアターの女神」第三回公演：平嶋夏海18歳生誕祭',
  venue: 'AKB48劇場, 秋葉原',
  date_precision: 'One contemporaneous attendee report dates the performance to June 10, 2010 and was published June 13 at 08:43; timezone not shown.',
  source_ids: [S], claim_ids: [C], related_event_ids: [oldStageId],
  verification_status: 'A directly opened same-week attendee report names 15 Team B stage performers plus research student 大場美奈 as the front act. The report attributes the school/AKB reflection to 平嶋夏海; its transcript is fan-reported, not official.',
  actual_attendance: 'One report narrates the performance as an attendee account. This is not evidence that a player-character attended.',
  event_access: 'Historical ticket lottery outcome, eligibility, seat availability, exact ticket price and travel options are not established by this source.',
  member_roles: M.map((m) => ({ member_id: m.id, name_ja: m.name, role: m.role })),
  playability: 'research_only; a future optional school-age encounter may place a midterm, school event or commute beside a Team B stage date. A player may study, attempt an eligible ticket route if separately sourced, read a later account, or miss the show. Work and school constraints change feasibility, not the historical performance or any member’s feelings.',
  scope_note: 'Keep the 15-person Team B roster, 奥真奈美’s reported M5/M9-only participation, 大場美奈’s front act, 平嶋’s birthday and her school-life remarks separate by evidence level. The birthday and school story comes from one contemporary fan report, not an official transcript. No ticket odds, player attendance, universal fan reaction, or private member response is inferred.',
};
events.push(event);

const sourceOnlyNote = 'H566 records a 2010-06-10 Team B 5th Stage performance roster from one contemporary attendee report; the birthday remarks are attributed, not an official transcript.';
for (const m of M) {
  const identity = coverage.members.find((r) => r.id === m.id && r.name_ja === m.name);
  const year = coverage.member_years.find((r) => r.member_id === m.id && r.year === 2010);
  ensure(!year.counted_topic_ids.includes(topic) && !memberEvents.some((r) => r.member_id === m.id && r.topic_group === topic), 'Duplicate H566 member topic: ' + m.name);
  identity.source_ids = unique([...(identity.source_ids ?? []), S]);
  identity.member_event_candidates ??= [];
  identity.member_event_candidates.push({
    id: m.row, event_date: '2010-06-10', event_year: 2010,
    kind: 'member_named_in_contemporaneous_team_b_birthday_performance_report',
    topic_group: topic, source_ids: [S],
    verification_status: m.name === '平嶋夏海'
      ? 'Contemporary attendee report names her as a Team B performer and birthday celebrant; school-life comments are attributed to the report.'
      : m.name === '大場美奈'
        ? 'Contemporary attendee report names her as the research-student front act; no Team B membership or birthday role inferred.'
        : 'Contemporary attendee report names her on the Team B 5th Stage performance roster; no extra dialogue or private response inferred.',
    counted_toward_member_year_target: true,
  });
  identity.membership_intervals_verified ??= [];
  identity.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2010-06-10',
    interval_type: 'date-specific public stage presence named by a contemporaneous attendee report; no continuous membership interval inferred',
    source_ids: [S], verification_status: 'reported named performance presence on 2010-06-10 only; source is a single attendee report',
  });
  identity.event_count_by_verified_year ??= {};
  identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
  identity.roster_source_status = ((identity.roster_source_status ?? '') + '; ' + sourceOnlyNote).replace(/^; /, '');
  year.counted_topic_ids.push(topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.supporting_date_facts.push({
    fact_type: 'date_specific_public_activity_presence', date_value: '2010-06-10',
    source_ids: [S], event_kind: event.kind, topic_group: topic,
    status: m.role, interpretation: 'One contemporaneously reported public performance date; no continuous activity interval inferred.',
  });
  const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
  year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.coverage_status = year.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  memberEvents.push({
    id: m.row, generation: m.generation, cohort: m.cohort, member_id: m.id, member_name_ja: m.name,
    event_date: '2010-06-10', event_year: 2010, known_since: '2010-06-13', kind: event.kind,
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, oldStageId],
    source_ids: [S], claim_ids: [C], member_year_counted: true,
    research_target_tier: m.generation <= 7 ? 'early_generation_research_topic_target' : 'standard_research_topic_target',
    verification_status: m.name === '平嶋夏海'
      ? 'One attendee report names her in the stage roster and attributes public remarks about school, AKB and graduation goals; no official transcript.'
      : m.name === '大場美奈'
        ? 'One attendee report names the research-student front act「ロマンスかくれんぼ」; no Team B membership inferred.'
        : 'One attendee report names this member on the Team B performance roster; no private remark inferred.',
    date_precision: 'Attendee report identifies 2010-06-10; no continuous membership interval inferred.',
    content_sensitivity: 'Public performance and attributed member reflection only.',
    rights_status: 'Factual metadata and concise paraphrase only.',
    playability: 'research_only; no player attendance, ticket result or member response is established.',
    scope_note: 'One shared as-run performance topic. Attribute the roster to the contemporary report; separate its named front act and partial 奥真奈美 set participation. Do not infer ticket odds, universal fan response or private feelings.',
  });
  roster.date_evidence.push({
    member_id: m.id, cohort_label: m.cohort, cohort_path_labels: [m.cohort],
    fact_type: 'date_specific_public_activity_presence', date_value: '2010-06-10', date_precision: 'day', source_ids: [S],
    status: m.role, interpretation: 'One date-specific presence in a contemporary attendee report; not a continuous membership interval.',
    topic_group: topic, member_event_id: m.row,
  });
}
for (const cohortLabel of unique(M.map((m) => m.cohort))) {
  const cohort = coverage.cohorts.find((r) => r.cohort_label === cohortLabel);
  ensure(cohort, 'H566 canonical cohort missing: ' + cohortLabel);
  for (const m of M.filter((r) => r.cohort === cohortLabel)) cohort.member_event_candidate_ids = unique([...(cohort.member_event_candidate_ids ?? []), m.row]);
  cohort.member_event_candidate_record_count = cohort.member_event_candidate_ids.length;
}
coverage.updated_at = '2026-11-20';
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((r) => r.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((r) => r.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
roster.updated_at = '2026-11-20';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((r) => r.fact_type === 'date_specific_public_activity_presence').length;

matrix.rows.push({
  id: 'H566', subject: '2010 Team B「シアターの女神」第三回公演與平嶋夏海18歲生誕祭',
  year_range: '2010-06-10 performance / 2010-06-13 report', claim_ids: [C], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '1 contemporary attendee source / 1 claim / 1 new group event / 16 as-run named member rows / 16 previously verified member-years updated / 16 date facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the 2010-06-10 Team B 5th Stage third-performance date, 15 named Team B stage performers, 奥真奈美’s reported M5/M9-only appearance, and research student 大場美奈 as front act. Attribute 平嶋夏海’s birthday and school/AKB reflection to one contemporary attendee transcription. Count one shared topic on the 16 already verified 2010 member-years; do not infer a continuous interval. A player may study, attempt an independently sourced ticket route, learn later, or miss the show; no player attendance, ticket odds, universal fan reaction, private member response, runtime or save/replay behavior is validated.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#' + S, 'data/research/2026-10-25-akb-milestones/claims.json#' + C, 'data/research/2026-10-25-akb-milestones/events.json#' + eventId, ...M.map((m) => 'data/research/2026-10-25-akb-milestones/member-events.json#' + m.row)],
  note: 'One fan report is not an official transcript or universal account. Keep the event and player access separate; use student-time pressure as an optional, fictional player condition only.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((r) => r.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((r) => r.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((r) => r.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((r) => r.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.runtime_verified_contracts = matrix.rows.filter((r) => r.runtime_verified === true).length;

const report = [
  '# H566｜2010 Team B「シアターの女神」：平嶋夏海生誕祭與學校生活', '',
  '研究日期：2026-11-20｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 同期現場紀錄', '',
  'AKB48＠メモリスト於2010-06-13刊出現場報告，標示6月10日為Team B 5th Stage「シアターの女神」第三回公演，也是平嶋夏海18歲生誕祭。作者列出15名Team B演出者，並記錄研究生大場美奈在正場前演唱「ロマンスかくれんぼ」；奥真奈美則只列出M5和M9演出。這是單一同期現場記者的記錄，不是官方逐字稿。', '',
  '生誕祭MC的轉述很適合呈現中學生粉絲與成員生活交錯的感覺：平嶋提到中間考試期間讀書時間不多，學校活動有時令她缺席公演；她把學校與AKB都視為重要生活，並以完成高中作為18歲一年的首要目標。內容來自該報告的個人轉錄，須保持歸因。', '',
  '## 玩家故事設計參考（未實作）', '',
  '- 學生角色可遇到考試與公演撞期：溫習、嘗試申請（資格與規則須另有來源）、或事後讀到現場報告都應是合理選擇。',
  '- 上班者可以對照排班、交通和休假；不因沒有到場就扣粉絲忠誠。遠方玩家可能在數日後看到報告，再把這段「兩邊都重要」記成自己的青春回憶。',
  '- 現場報告寫到生誕應援用品由有志粉絲準備；只表述為該次活動與該作者記錄，不推成所有粉絲都參與。事件不讓玩家改變歷史、出席結果或成員私人感受。', '',
  '## 入庫與驗收', '',
  '新增1來源／1主張／1群體事件；新增16位當晚具名演出者的共享成員題材列，其中15名Team B成員、1名前座研究生大場美奈；只更新已有的16筆2010人年與身份記錄，新增16筆日期presence，沒有新身份或人年。', '',
  '總計2170來源／2272主張／1611群體事件／5617成員事件列；421個identity／1304已知member-years（完整分母unknown）／3735 date facts。矩陣551列、550 checks、533 gaps、15個check內partial、2個reference-only、0個fully verified；H19不計入checks。完整玩法驗證0項，整體完成率不可計。', '',
  '指定研究驗證器待跑；research-only；runtime、save、replay及凍結v0.11未改。',
].join('\n');
let validator = readText(P.validator);
const requireReplacement = (before, after, label, expected = 1) => {
  const count = validator.split(before).length - 1;
  ensure(count === expected, label + ': expected ' + expected + ' matches, found ' + count);
  validator = validator.split(before).join(after);
};
const requireLineReplacementExcept = (before, after, label, expected, excludedLineMarker) => {
  const lines = validator.split('\n');
  let count = 0;
  const next = lines.map((line) => {
    if (line.includes(excludedLineMarker)) return line;
    const occurrences = line.split(before).length - 1;
    count += occurrences;
    return line.split(before).join(after);
  });
  ensure(count === expected, label + ': expected ' + expected + ' matches, found ' + count);
  validator = next.join('\n');
};

// Extend the existing batch-aware read-only compatibility views before any project files are written.
const batchArrayPattern = /(\[((?:'H\d{3}',\s*)*'H565')\]\.includes\((batchAtLoad|persistedLatestResearchBatch|row\.id)\))/g;
let batchArrayEdits = 0;
validator = validator.replace(batchArrayPattern, (match, whole, ids, variable) => {
  batchArrayEdits += 1;
  return '[' + ids + ", 'H566'].includes(" + variable + ')';
});
ensure(batchArrayEdits >= 6, 'H566 compatibility batch lists were not fully extended: ' + batchArrayEdits);
requireReplacement("'AKB15-S2171', 'AKB15-S2172', 'AKB15-S2173'].includes(row.id)", "'AKB15-S2171', 'AKB15-S2172', 'AKB15-S2173', 'AKB15-S2174'].includes(row.id)", 'exclude H566 source from historical source view');
requireReplacement("'AKB15-C2278', 'AKB15-C2279'].includes(row.id)", "'AKB15-C2278', 'AKB15-C2279', 'AKB15-C2280'].includes(row.id)", 'exclude H566 claim from historical claim view');
requireReplacement("'ske48-2010-weekend-shuffle-ske48-strongest-feature-scheduled-20100828'].includes(row.id)", "'ske48-2010-weekend-shuffle-ske48-strongest-feature-scheduled-20100828', '" + eventId + "'].includes(row.id)", 'exclude H566 event from historical event view');
requireReplacement("const h565MemberIds = new Set(persistedMemberEvents.filter((row) => h565MemberRowIds.has(row.id)).map((row) => row.member_id));", "const h565MemberIds = new Set(persistedMemberEvents.filter((row) => h565MemberRowIds.has(row.id)).map((row) => row.member_id));\nconst h566Topic = 'akb_2010_hirajima_birthday_stage_and_school_balance';\nconst h566SourceIds = new Set(['AKB15-S2174']);\nconst h566MemberRowIds = new Set(persistedMemberEvents.filter((row) => row.id.startsWith('akb15-member-h566-team-b-birthday-')).map((row) => row.id));\nconst h566MemberIds = new Set(persistedMemberEvents.filter((row) => h566MemberRowIds.has(row.id)).map((row) => row.member_id));", 'define H566 baseline projection');
requireReplacement("!h565MemberRowIds.has(row.id)) : persistedMemberEvents", "!h565MemberRowIds.has(row.id) && !h566MemberRowIds.has(row.id)) : persistedMemberEvents", 'exclude H566 rows from historical member-event view');

const h566Projection = [
  "  for (const member of view.members) {",
  "    if (!h566MemberIds.has(member.id)) continue;",
  "    member.source_ids = (member.source_ids ?? []).filter((id) => !h566SourceIds.has(id));",
  "    member.member_event_candidates = (member.member_event_candidates ?? []).filter((row) => !h566MemberRowIds.has(row.id));",
  "    member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((row) => !(row.activity_presence_at === '2010-06-10' && row.source_ids?.some((id) => h566SourceIds.has(id))));",
  "    if (member.event_count_by_verified_year?.['2010'] !== undefined) member.event_count_by_verified_year['2010'] -= 1;",
  "    member.roster_source_status = (member.roster_source_status ?? '').replace(/; H566 records a 2010-06-10 Team B 5th Stage performance roster from one contemporary attendee report; the birthday remarks are attributed, not an official transcript\\./g, '');",
  "  }",
  "  for (const year of view.member_years) {",
  "    if (year.year !== 2010 || !h566MemberIds.has(year.member_id)) continue;",
  "    year.counted_topic_ids = (year.counted_topic_ids ?? []).filter((id) => id !== h566Topic);",
  "    year.counted_topic_count = year.counted_topic_ids.length;",
  "    year.supporting_date_facts = (year.supporting_date_facts ?? []).filter((fact) => fact.topic_group !== h566Topic);",
  "    const target = year.required_topic_count ?? year.reference_topic_count ?? 2;",
  "    year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';",
  "    year.coverage_status = year.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';",
  "  }",
  "  for (const cohort of view.cohorts) {",
  "    const removed = (cohort.member_event_candidate_ids ?? []).filter((id) => h566MemberRowIds.has(id));",
  "    cohort.member_event_candidate_record_count -= removed.length;",
  "    cohort.member_event_candidate_ids = (cohort.member_event_candidate_ids ?? []).filter((id) => !h566MemberRowIds.has(id));",
  "  }",
  "  view.counts.source_member_event_candidate_rows -= h566MemberRowIds.size;",
].join('\n') + '\n';
requireReplacement('  view.counts.source_member_event_candidate_rows -= h550MemberRowIds.size + h558MemberRowIds.size + h561MemberRowIds.size;', h566Projection + '  view.counts.source_member_event_candidate_rows -= h550MemberRowIds.size + h558MemberRowIds.size + h561MemberRowIds.size;', 'insert H566 historical coverage projection');
requireReplacement('row.topic_group !== h561Topic && !row.source_ids?.some((id) => h565SourceIds.has(id))', 'row.topic_group !== h561Topic && !row.source_ids?.some((id) => h565SourceIds.has(id)) && !row.source_ids?.some((id) => h566SourceIds.has(id))', 'project H566 date facts out of the historical view', 2);
requireReplacement("const h561MemberTotals = (persistedMemberEvents.length === 5598 || (persistedLatestResearchBatch === 'H565' && persistedMemberEvents.length === 5601)) && (persistedMemberRosterRegister.date_evidence.length === 3716 || (persistedLatestResearchBatch === 'H565' && persistedMemberRosterRegister.date_evidence.length === 3719));", "const h561MemberTotals = (persistedMemberEvents.length === 5598 || (persistedLatestResearchBatch === 'H565' && persistedMemberEvents.length === 5601) || (persistedLatestResearchBatch === 'H566' && persistedMemberEvents.length === 5617)) && (persistedMemberRosterRegister.date_evidence.length === 3716 || (persistedLatestResearchBatch === 'H565' && persistedMemberRosterRegister.date_evidence.length === 3719) || (persistedLatestResearchBatch === 'H566' && persistedMemberRosterRegister.date_evidence.length === 3735));", 'extend H561 member totals through H566');
requireReplacement("const h562MemberTotals = (persistedMemberEvents.length === 5598 || (persistedLatestResearchBatch === 'H565' && persistedMemberEvents.length === 5601)) && (persistedMemberRosterRegister.date_evidence.length === 3716 || (persistedLatestResearchBatch === 'H565' && persistedMemberRosterRegister.date_evidence.length === 3719));", "const h562MemberTotals = (persistedMemberEvents.length === 5598 || (persistedLatestResearchBatch === 'H565' && persistedMemberEvents.length === 5601) || (persistedLatestResearchBatch === 'H566' && persistedMemberEvents.length === 5617)) && (persistedMemberRosterRegister.date_evidence.length === 3716 || (persistedLatestResearchBatch === 'H565' && persistedMemberRosterRegister.date_evidence.length === 3719) || (persistedLatestResearchBatch === 'H566' && persistedMemberRosterRegister.date_evidence.length === 3735));", 'extend H562 member totals through H566');
requireLineReplacementExcept("persistedLatestResearchBatch === 'H565' && persistedMemberEvents.length === 5601", "persistedLatestResearchBatch === 'H565' && persistedMemberEvents.length === 5601) || (persistedLatestResearchBatch === 'H566' && persistedMemberEvents.length === 5617", 'extend historical member-row totals through H566', 13, 'H565 totals and frozen-runtime boundary must match.');
requireLineReplacementExcept("persistedLatestResearchBatch === 'H565' && persistedMemberRosterRegister.date_evidence.length === 3719", "persistedLatestResearchBatch === 'H565' && persistedMemberRosterRegister.date_evidence.length === 3719) || (persistedLatestResearchBatch === 'H566' && persistedMemberRosterRegister.date_evidence.length === 3735", 'extend historical date-fact totals through H566', 10, 'H565 totals and frozen-runtime boundary must match.');
requireReplacement('const h562Totals = (persistedSources.length === 2165', 'const h562Totals = (persistedSources.length === 2170 && persistedClaims.length === 2272 && persistedGroupEvents.length === 1611 && persistedHistoryMatrix.counts.rows === 551 && persistedHistoryMatrix.counts.checks === 550 && persistedHistoryMatrix.counts.gap === 533) || (persistedSources.length === 2165', 'extend H562 cumulative totals through H566');
requireReplacement("const expectedTotals = persistedLatestResearchBatch === 'H565'", "const expectedTotals = persistedLatestResearchBatch === 'H566'\n    ? { sources: 2170, claims: 2272, groupEvents: 1611, rows: 551, checks: 550, gaps: 533 }\n    : persistedLatestResearchBatch === 'H565'", 'extend H548 cumulative totals through H566');
const h565Totals = "persistedSources.length === 2169 && persistedClaims.length === 2271 && persistedGroupEvents.length === 1610 && persistedMemberEvents.length === 5601 && persistedCoverageRaw.members.length === 421 && persistedCoverageRaw.member_years.length === 1304 && persistedCoverageRaw.counts.verified_member_year_denominator === null && persistedMemberRosterRegister.date_evidence.length === 3719 && persistedHistoryMatrix.counts.rows === 550 && persistedHistoryMatrix.counts.checks === 549 && persistedHistoryMatrix.counts.gap === 532";
const h566Totals = "persistedSources.length === 2170 && persistedClaims.length === 2272 && persistedGroupEvents.length === 1611 && persistedMemberEvents.length === 5617 && persistedCoverageRaw.members.length === 421 && persistedCoverageRaw.member_years.length === 1304 && persistedCoverageRaw.counts.verified_member_year_denominator === null && persistedMemberRosterRegister.date_evidence.length === 3735 && persistedHistoryMatrix.counts.rows === 551 && persistedHistoryMatrix.counts.checks === 550 && persistedHistoryMatrix.counts.gap === 533";
requireReplacement("persistedLatestResearchBatch === 'H565' && " + h565Totals + " && persistedHistoryMatrix.counts.runtime_verified_contracts === 0", "(['H565', 'H566'].includes(persistedLatestResearchBatch) && ((persistedLatestResearchBatch === 'H565' && " + h565Totals + ") || (persistedLatestResearchBatch === 'H566' && " + h566Totals + ")) && persistedHistoryMatrix.counts.runtime_verified_contracts === 0)", 'extend H565 exact totals check through H566');
validator = replaceOnce(validator, "\nconst result = {", "\n" + [
  "check('H566 records the 2010 Team B birthday performance and attributed school-life remarks', () => {",
  "  const source = persistedSources.find((r) => r.id === 'AKB15-S2174');",
  "  const claim = persistedClaims.find((r) => r.id === 'AKB15-C2280');",
  "  const event = persistedGroupEvents.find((r) => r.id === 'akb-2010-team-b-hirajima-18th-birthday-theater-performance');",
  "  const rows = persistedMemberEvents.filter((r) => r.id.startsWith('akb15-member-h566-team-b-birthday-'));",
  "  const matrixRow = persistedHistoryMatrix.rows.find((r) => r.id === 'H566');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2010-team-b-hirajima-birthday-school-balance-h566.md'), 'utf8');",
  "  requireValue(source?.url === 'https://akb48.blog.fc2.com/blog-entry-3411.html' && source?.source_level === 'C_contemporary_fan_event_report_directly_opened' && source?.observed_via.includes('midterm') && source?.observed_via.includes('not an official transcript'), 'H566 must preserve the contemporary attendee source and attribution limits.');",
  "  requireValue(claim?.source_ids.join('|') === 'AKB15-S2174' && claim?.event_date === '2010-06-10' && claim?.known_since === '2010-06-13' && claim?.claim.includes('學校與AKB對她同樣重要') && claim?.scope.includes('universal fan response'), 'H566 claim must preserve the dated stage and the member’s attributed school-life reflection.');",
  "  requireValue(event?.member_names_ja.length === 16 && event?.source_ids.join('|') === 'AKB15-S2174' && event?.related_event_ids.includes('akb-2010-team-b5-theater-no-megami-first-day') && event?.member_roles.find((r) => r.name_ja === '大場美奈')?.role.includes('front-act'), 'H566 event must retain the 15-person Team B roster, the research-student front act and stage chronology.');",
  "  requireValue(rows.length === 16 && rows.every((r) => r.member_year_counted === true && r.topic_group === 'akb_2010_hirajima_birthday_stage_and_school_balance') && rows.find((r) => r.member_name_ja === '平嶋夏海')?.verification_status.includes('no official transcript') && rows.find((r) => r.member_name_ja === '大場美奈')?.verification_status.includes('front act'), 'H566 must share one source-bounded topic and retain distinct member roles.');",
  "  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2280' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('同期現場記者') && report.includes('未實作'), 'H566 remains a research-only runtime gap with its source boundary documented.');",
  "  requireValue(persistedLatestResearchBatch === 'H566' && " + h566Totals + " && persistedHistoryMatrix.counts.runtime_verified_contracts === 0, 'H566 totals and frozen-runtime boundary must match.');",
  "  requireValue(persistedResearchSummary.h566_sources_added === 1 && persistedResearchSummary.h566_claims_added === 1 && persistedResearchSummary.h566_group_events_added === 1 && persistedResearchSummary.h566_member_event_candidates_added === 16 && persistedResearchSummary.h566_member_years_added === 0 && persistedResearchSummary.h566_member_years_updated === 16 && persistedResearchSummary.h566_date_evidence_facts_added === 16 && persistedResearchSummary.h566_runtime_changed === false && persistedResearchSummary.latest_batch_runtime_changed === false && persistedResearchSummary.latest_batch_save_changed === false && persistedResearchSummary.latest_batch_replay_changed === false, 'H566 summary must preserve the exact shared-topic counts and frozen boundary.');",
  "});",
].join('\n') + "\n\nconst result = {", 'append H566 acceptance check');
validator = replaceOnce(validator, 'summary.h565_validation_scope = result.scope;\nsummary.member_date_evidence_facts', 'summary.h565_validation_scope = result.scope;\nsummary.h566_validated = result.failed === 0;\nsummary.h566_validation_passed = result.passed;\nsummary.h566_validation_failed = result.failed;\nsummary.h566_validation_scope = result.scope;\nsummary.member_date_evidence_facts', 'persist H566 validation result');

summary.latest_research_batch = 'H566'; summary.latest_batch = 'H566';
summary.sources = 2170; summary.claims = 2272; summary.group_event_research_rows = 1611;
summary.member_event_candidates = 5617; summary.member_date_evidence_facts = 3735;
summary.member_year_coverage = { ...(summary.member_year_coverage ?? {}), unique_member_identity_records: 421, known_verified_member_year_records: 1304, verified_member_year_denominator: null };
summary.current_history_matrix = { ...(summary.current_history_matrix ?? {}), ...matrix.counts };
summary.latest_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 16, member_event_candidates_added: 16, member_event_candidates_counted: 16, member_years_added: 0, member_years_updated: 16, identities_added: 0, identities_updated: 16, date_presence_facts_added: 16, date_evidence_rows_added: 16, matrix_rows_added: 1 };
summary.latest_batch_source_count = 2170; summary.latest_batch_claim_count = 2272; summary.latest_batch_group_event_count = 1611;
summary.latest_batch_member_event_candidate_count = 5617; summary.latest_batch_member_year_count = 1304;
summary.latest_batch_sources_added = 1; summary.latest_batch_sources_reused = 0; summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 16; summary.latest_batch_member_event_candidates_added = 16; summary.latest_batch_member_event_candidates_counted = 16;
summary.latest_batch_member_years_added = 0; summary.latest_batch_member_years_updated = 16; summary.latest_batch_identity_records_updated = 16;
summary.latest_batch_date_evidence_facts_added = 16; summary.latest_batch_matrix_rows_added = 1;
summary.latest_batch_runtime_changed = false; summary.latest_batch_save_changed = false; summary.latest_batch_replay_changed = false; summary.latest_batch_runtime_verified = false;
summary.h566_sources_added = 1; summary.h566_claims_added = 1; summary.h566_group_events_added = 1; summary.h566_member_event_candidates_added = 16;
summary.h566_member_years_added = 0; summary.h566_member_years_updated = 16; summary.h566_date_evidence_facts_added = 16; summary.h566_runtime_changed = false;
summary.h566_validated = false; summary.h566_validation_passed = 0; summary.h566_validation_failed = 0;

const reportAbs = resolve(root, reportPath);
if (existsSync(reportAbs)) ensure(readText(reportPath) === report + '\n', 'Existing H566 report differs.');
else writeFileSync(reportAbs, report + '\n', 'utf8');

prepend(P.progress, [
  '## H566｜Team B公演、生誕祭與平嶋夏海的學業選擇（指定驗證待跑）', '',
  '- 已完成：直讀一份2010-06-13同期現場報告，核實6月10日Team B 5th Stage第三回公演、15名Team B名單、奥真奈美局部演出、大場美奈前座及平嶋夏海18歲生誕MC；同步記錄平嶋談到中間考試、學校與AKB兼顧及先完成高中。全屬單一現場記者轉述，非官方逐字稿。',
  '- 證據／測試：新增1來源／1主張／1事件／16名具名同台成員共享題材與16筆已存在人年；指定驗證待跑。',
  '- 未完成／缺漏：正式票務與玩家申請、到場、觀看或後續反應未知；平嶋留言為報告作者轉錄。',
  '- 下一步：跑指定研究驗證器，再依2010早期成員年度缺口挑下一個有來源題材；不為達5題目標硬補。總數2170來源／2272主張／1611事件／5617成員列；421身份／1304已知人年／3735 date facts；矩陣551／550／533；0 fully verified。',
]);
prepend(P.tasks, [
  '## H566｜Team B 5th Stage與平嶋夏海18歲生誕祭', '',
  '- [x] 直讀同期現場報告，核對日期、演出名單、研究生前座與生誕MC。',
  '- [x] 將15位Team B與大場美奈作同一共享公演題材；只更新既有2010人年，不新增身份或人年。',
  '- [x] 保留單一飯報告來源層級，分開作者記錄與成員公開發言，不推票務、全體粉絲反應或私人回應。',
  '- [ ] 執行 node scripts/validate-r15-research.mjs，驗索引、H566及舊批次相容與凍結v0.11。',
  '- [ ] 驗收後繼續挑選其他可去重的2010早期成員題材。',
]);
prepend(P.handoff, [
  '## Latest research checkpoint — H566 (designated validator pending)', '',
  'Directly opened one contemporaneous AKB48＠メモリスト attendee report for the 2010-06-10 Team B 5th Stage third performance and 平嶋夏海’s 18th-birthday celebration. It names 15 Team B performers plus research-student 大場美奈 as the front act and reports that 奥真奈美 appeared in M5 and M9 only. The report attributes to 平嶋 comments about limited study time during a midterm, school and AKB both mattering, school events sometimes causing missed performances, and her immediate goal to graduate high school. This is one fan transcription, not an official transcript. Added one source/claim/event and 16 shared named-member rows on existing 2010 member-years; no new identity/year. Ticket access, player attendance and universal fan response remain unknown.',
  '',
  'Expected totals: 2170 sources / 2272 claims / 1611 group events / 5617 member-event rows; 421 identities / 1304 known member-years (full denominator unknown) / 3735 date facts; matrix 551 rows / 550 checks / 533 gaps, 15 partial checks + 2 reference-only, 0 fully verified. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged. Report: ' + reportPath + '. Pre-apply snapshot: ' + backupName + '.',
]);
prepend(P.debug, [
  '## H566 validation checkpoint — pending', '',
  '- 1 contemporary source / 1 claim / 1 group event / 16 named member rows / 16 existing member-years updated / 16 date facts / 1 matrix gap.',
  '- Expected totals: 2170 sources / 2272 claims / 1611 events / 5617 member rows / 421 identities / 1304 known years / 3735 date facts; matrix 551 / 550 / 533; fully verified 0.',
  '- Run only node scripts/validate-r15-research.mjs. Attribute the school-life remarks to one fan transcription; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend(P.sourceInventory, [
  '## H566來源使用｜2010 Team B生誕公演與學校生活', '',
  '- [AKB48＠メモリスト：平嶋夏海18歳生誕祭／Team B 5th Stage第三回公演（2010-06-10）](https://akb48.blog.fc2.com/blog-entry-3411.html) — 2010-06-13 08:43的同期現場報告；演出名單與成員發言均按單一作者轉錄及歸因，非官方逐字稿。',
]);
prepend(P.researchReport, [
  '## H566｜2010 Team B公演與平嶋夏海生誕祭', '',
  '- 單一同期現場報告記錄15名Team B表演者及大場美奈前座；平嶋談到中間考、學業與AKB並重及高中畢業目標。單一作者轉錄，非官方逐字稿。',
  '- 新增1來源／1主張／1事件／16共享成員列；只更新16個既有人年，新增16日期事實與1矩陣gap；research-only。',
]);
prepend(P.readme, [
  '## Latest research update — H566', '',
  'H566 adds one directly opened contemporary report for Team B’s 2010-06-10 third performance of 「シアターの女神」 and 平嶋夏海’s 18th-birthday celebration. It names 15 Team B performers and research-student 大場美奈 as front act; the member’s school and AKB comments are attributed to one fan transcription, not an official transcript. Adds 1 source / 1 claim / 1 group event / 16 shared member rows and updates 16 existing member-years. Totals: 2170 sources / 2272 claims / 1611 events / 5617 member rows; matrix 551 / 550 / 533, 0 fully verified. Validator pending; research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
if (!existsSync(reportAbs)) throw new Error('H566 report missing.');
for (const [path, value] of [[P.sources,sources],[P.claims,claims],[P.events,events],[P.memberEvents,memberEvents],[P.coverage,coverage],[P.roster,roster],[P.matrix,matrix],[P.summary,summary]]) put(path, value);
writeFileSync(resolve(root, P.validator), validator, 'utf8');
console.log(JSON.stringify({batch:'H566',sources:sources.length,claims:claims.length,events:events.length,memberRows:memberEvents.length,memberYears:coverage.member_years.length,dateFacts:roster.date_evidence.length,matrix:matrix.counts,backup:backupName},null,2));
