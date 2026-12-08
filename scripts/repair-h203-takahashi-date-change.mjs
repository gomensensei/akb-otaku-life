import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const paths = {
  sources: `${pack}/sources.json`,
  claims: `${pack}/claims.json`,
  events: `${pack}/events.json`,
  memberEvents: `${pack}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json',
  report: 'docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md',
  summary: 'output/r15-h203-apply-summary.json',
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
let report = readFileSync(resolve(root, paths.report), 'utf8');

const priorEvent = events.find((row) => row.id === 'akb-2015-takahashi-graduation-date-set-2015-11-23');
const priorMemberRow = memberEvents.find((row) => row.id === 'akb15-member-h203-7993382b2679');
const matrixRow = matrix.rows.find((row) => row.id === 'H203');
if (sources.length !== 1120 || claims.length !== 1112 || events.length !== 924 || memberEvents.length !== 3477 ||
    matrix.counts.rows !== 204 || matrix.counts.checks !== 203 || summary.batch !== 'H203' ||
    sources.some((row) => row.id === 'AKB15-S1121') || claims.some((row) => row.id === 'AKB15-C1113') ||
    events.some((row) => row.id === 'akb-2016-takahashi-graduation-date-rescheduled-2016-01-01') ||
    !priorEvent || !priorMemberRow || !matrixRow || !report.includes('3月28日在AKB48劇場作最後公演；同場消息指') ||
    matrixRow.claim_ids.length !== 17 || summary.added.member_event_candidates !== 96) {
  throw new Error('H203 date-correction guard failed; no files were changed. Re-audit the current evidence and state.');
}

const source = {
  id: 'AKB15-S1121',
  title: 'AKB48官方Blog：高橋みなみ畢業公演由3月28日改至4月8日',
  url: 'https://ameblo.jp/akihabara48/entry-12112162649.html',
  published_at: '2016-01-01',
  publication_date_status: 'Official AKB48 Blog post dated 2016-01-01; directly states the planned 2016-03-28 theater graduation performance was rescheduled to 2016-04-08.',
  retrieved_at: '2026-10-29',
  source_level: 'A_official_contemporaneous_notice',
  observed_via: 'The official post also announces Yokohama Stadium for the 2016-03-26/27 concert dates. This is a schedule change, not an occurrence report; the official 2016-03-24 notice and event archive separately support the 2016-04-08 schedule and completed performance.',
  content_sensitivity: 'public_graduation_schedule_and_concert_venue',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: ['AKB15-C1113'],
};
const claim = {
  id: 'AKB15-C1113',
  claim: 'AKB48官方Blog於2016-01-01公告：原定2016-03-28的高橋みなみ劇場畢業公演改至其生日2016-04-08；3月26、27日演唱會場地公布為横浜スタジアム。AKB官方2016-03-24公告確認4月8日排程，官方後來的演出商品資料記錄當日公演實際舉行。2015-11-23的3月28日是當時安排，非最終實際日期。',
  source_ids: ['AKB15-S1121', 'AKB15-S40', 'AKB15-S41'],
  event_date: '2016-01-01',
  known_since: '2016-01-01',
  date_precision: 'The 2016-01-01 official post records a schedule change; the 2016-03-24 official notice and later event archive support the scheduled date and occurrence on 2016-04-08.',
  verification_status: 'official_contemporaneous_reschedule_notice_crosschecked_with_official_schedule_and_event_record',
  claim_type: '2016_TAKAHASHI_GRADUATION_DATE_RESCHEDULE',
  module: 'A schedule first announced in 2015 changes in 2016; preserve when players could learn the change and do not overwrite the earlier plan.',
  sensitivity: 'public group work, event access, member public work, chart history or attributed public remarks',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
};
const event = {
  id: 'akb-2016-takahashi-graduation-date-rescheduled-2016-01-01',
  generation: null,
  member_ids: ['akb-person:b74d55ad9b06'],
  member_names_ja: ['高橋みなみ'],
  event_date: '2016-01-01',
  known_since: '2016-01-01',
  kind: 'takahashi_theater_graduation_schedule_changed_to_birthday',
  source_ids: ['AKB15-S1121', 'AKB15-S40', 'AKB15-S41'],
  claim_ids: ['AKB15-C1113'],
  actual_attendance: 'The official 2016-01-01 notice changed the planned theater date from 2016-03-28 to 2016-04-08, her birthday. The later official notice and recording metadata identify the 2016-04-08 performance as scheduled and held.',
  playability: 'research_only; exposure, work and family schedule, purchase, travel, lottery outcome and personal response are conditional and not implemented',
  group_relation: 'This later schedule notice updates, but does not erase, the 2015 announcement. Player biography and public world facts remain separate.',
  related_event_ids: [
    'akb-2015-takahashi-graduation-date-set-2015-11-23',
    'akb-2016-takahashi-graduation-concert-2016-03-27',
    'akb-takahashi-graduation-performance-2016-04-08',
  ],
  verification_status: 'official_schedule_change_crosschecked_with_official_notice_and_recorded_event',
  scope_note: 'The 2015-11-23 date was an announced plan. The official 2016-01-01 post changes it to 2016-04-08; AKB15-S40 and AKB15-S41 support the final date and occurrence. No player attendance or private response is inferred.',
};
const suffix = createHash('sha1').update('高橋みなみ|takahashi_graduation_schedule_change|2016-01-01', 'utf8').digest('hex').slice(0, 12);
const memberRow = {
  ...priorMemberRow,
  id: `akb15-member-h203-${suffix}`,
  event_date: '2016-01-01',
  announcement_date: null,
  known_since: '2016-01-01',
  kind: '2016_takahashi_graduation_date_rescheduled_announcement_candidate',
  related_event_id: event.id,
  related_event_ids: [event.id, ...event.related_event_ids],
  source_ids: event.source_ids,
  claim_ids: event.claim_ids,
  member_year_counted: true,
  member_year_count_reason: undefined,
  participation_role: 'Named in the official notice changing the planned theater graduation date; this is a schedule announcement, not a claim about attendance or private reaction.',
  date_precision: 'Official schedule change announced 2016-01-01; later official sources record the 2016-04-08 performance.',
  scope_note: 'Shared public topic with the 2015 graduation-date announcement. The 2015 plan remains in history; the 2016 notice records the change, not player exposure or attendance.',
};
delete memberRow.member_year_count_reason;

const correctedLead = '2014年12月8日，AKB48劇場9周年特別公演上，高橋みなみ公開表示，以2015年12月8日劇場10周年為畢業目標。這是當時的目標日期，不是已落實的最終離隊日。她在2015年11月23日福岡握手活動公布當時的安排：2016年3月26、27日舉行畢業演唱會，3月28日在AKB48劇場作最後公演。這是當時的預定日期，並非後來實際最後公演日。AKB48官方Blog在2016年1月1日公布，劇場畢業公演由3月28日改至高橋生日4月8日，並宣布演唱會在横浜スタジアム舉行；3月24日官方票務公告仍確認4月8日，官方演出商品資料後來記錄當日公演實際舉行。分清目標、原定安排、改期公告和實際演出，才不會把玩家在不同時間能知道的資訊混成一個日期。';
const reportLines = report.split('\n');
const leadIndex = reportLines.findIndex((line) => line.startsWith('2014年12月8日，AKB48劇場9周年特別公演上'));
if (leadIndex < 0) throw new Error('H203 timeline lead paragraph is missing.');
reportLines[leadIndex] = correctedLead;
report = reportLines.join('\n');
report = report.replace('**福岡公布實際日期**', '**福岡公布原定日期，翌年改期**');
report = report.replace('本批新增96筆來源具名成員工作候選：', '本批新增97筆來源具名成員工作候選：');
report = report.replace('不是96位不同成員', '不是97位不同成員');
report = report.replace('以及高橋みなみ五個不同公開時間點和山本彩的首度AKB Center公告題材。', '以及高橋みなみ六個不同公開時間點（含劇場畢業公演改期公告）和山本彩的首度AKB Center公告題材。');
report = report.replace('H203新增19來源、17主張、16群體事件列與96筆成員題材候選。', 'H203新增20來源、18主張、17群體事件列與97筆成員題材候選。');
report = report.replace('2015年11月23日公布實際畢業日期', '2015年11月23日公布當時的原定畢業日期');
report = report.replace('- [日刊スポーツ：2015年11月23日公布當時的原定畢業日期](https://www.nikkansports.com/entertainment/akb48/news/1570226.html)、[ORICON：8場高橋みなみProducer公演公告](https://www.oricon.co.jp/news/2062748/full/)', '- [日刊スポーツ：2015年11月23日公布當時的原定畢業日期](https://www.nikkansports.com/entertainment/akb48/news/1570226.html)、[AKB官方Blog：2016年1月1日公告改至4月8日](https://ameblo.jp/akihabara48/entry-12112162649.html)、[AKB官方：3月24日確認4月8日排程](https://www.akb48.co.jp/news/detailpage/3840211)、[AKB官方演出資料：4月8日公演紀錄](https://www.akb48.co.jp/news/detailpage/5819131)、[ORICON：8場高橋みなみProducer公演公告](https://www.oricon.co.jp/news/2062748/full/)');
if (report.includes('才公布：2016年3月26、27日') || report.includes('96筆') || report.includes('16群體事件列')) {
  throw new Error('H203 report correction did not fully apply.');
}

sources.push(source);
claims.push(claim);
events.push(event);
memberEvents.push(memberRow);
matrixRow.claim_ids.push(claim.id);
matrixRow.evidence.push(
  `${pack}/sources.json#${source.id}`,
  `${pack}/claims.json#${claim.id}`,
  `${pack}/events.json#${event.id}`,
  `${pack}/member-events.json#${memberRow.id}`,
);
matrixRow.acceptance_contract = matrixRow.acceptance_contract.replace(
  'Separate the 2014 approximate graduation target from the exact date announced in 2015;',
  'Separate the 2014 approximate graduation target, the 2015-11-23 planned 2016-03-28 date, the 2016-01-01 official change to 2016-04-08, and the later completed performance;'
);
matrixRow.research_status = 'verified_official_and_contemporaneous_sources; two official event-notice pages remain index-only; first-week article direct fetch timed out; the original graduation schedule is explicitly distinguished from its later official reschedule and completed event';
matrixRow.note = 'Research-only: 20 sources, 18 claims, 17 group event rows and 97 shared/source-named member-work candidates. The candidate count includes repeated people across distinct public topics and is not a count of unique members. No membership interval is inferred; existing verified member-years are the only count basis.';
matrix.date = '2026-10-29';

summary.added = { sources: 20, claims: 18, group_events: 17, member_event_candidates: 97, matrix_rows: 1 };
summary.ids.source_ids.push(source.id);
summary.ids.claim_ids.push(claim.id);
summary.ids.event_ids.push(event.id);
summary.ids.member_event_ids.push(memberRow.id);
summary.notes = summary.notes.filter((note) => !note.includes('exact 2016-03-28 theater date is announced'));
summary.notes.push('2015-11-23 initially announces 2016-03-28 as the planned theater graduation performance; the official 2016-01-01 notice changes it to 2016-04-08, and the official notice/archive confirm the later date and completed performance.');
summary.date_correction = { source_id: source.id, claim_id: claim.id, event_id: event.id, member_event_id: memberRow.id, prior_plan: '2016-03-28', rescheduled_date: '2016-04-08', actual_performance_source_ids: ['AKB15-S40', 'AKB15-S41'] };
summary.final_totals = { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, verified_member_years_before_rebuild: summary.final_totals.verified_member_years_before_rebuild, verified_member_year_denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gap: matrix.counts.gap };

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.report), report, 'utf8');
writeJson(paths.summary, summary);
console.log(JSON.stringify({ correction: 'H203 Takahashi graduation date chronology', added: { sources: 1, claims: 1, group_events: 1, member_event_candidates: 1 }, totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, member_year_counted: memberRow.member_year_counted }, null, 2));
