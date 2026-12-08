import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'config/qa/history-interaction-matrix.json',
  'output/r15-summary.json',
  'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md',
  'docs/research/akb-2005-2008-timeline.md',
];
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const backupDir = resolve(root, 'output/r15/backups/H382-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of files) {
  const source = resolve(root, file);
  const backup = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(source), `Required H382 input is missing: ${file}`);
  if (!existsSync(backup)) copyFileSync(source, backup);
}

const sourcesPath = files[0], claimsPath = files[1], eventsPath = files[2], matrixPath = files[3], summaryPath = files[4], validatorPath = files[5];
const sources = JSON.parse(read(sourcesPath));
const claims = JSON.parse(read(claimsPath));
const events = JSON.parse(read(eventsPath));
const matrix = JSON.parse(read(matrixPath));
const summary = JSON.parse(read(summaryPath));
const validatorBefore = read(validatorPath);

need(summary.latest_research_batch === 'H381' && !matrix.rows.some((row) => row.id === 'H382'), 'Expected H381 finalized and H382 not yet applied.');
need(sources.length === 1508 && claims.length === 1539 && events.length === 1138, 'Unexpected corpus counts before H382; stop before editing.');
need(!sources.some((row) => ['https://ameblo.jp/akihabara48/entry-10120621208.html', 'https://ameblo.jp/akihabara48/entry-10120287798.html', 'https://ameblo.jp/akihabara48/entry-10121757544.html', 'https://tubokura.hatenablog.com/archive/2008/07'].includes(row.url)), 'One or more H382 sources already exist; review before adding duplicates.');
need(validatorBefore.includes("check('H381 separates ORICON broadcast schedules from one attributed regional fan note'"), 'H381 validator insertion point not found.');

const sourceRows = [
  {
    id: 'AKB15-S1511',
    title: 'AKB48 Official Blog：8月3日京都造形芸術大学オープンキャンパスの応募／入場案内',
    url: 'https://ameblo.jp/akihabara48/entry-10120621208.html',
    published_at: null,
    publication_date_status: 'The article says the event is on August 3 and refers to an earlier lineup announcement, but the retrieved page does not display its publication timestamp. Do not infer an exact post date from the event deadline.',
    retrieved_at: '2026-11-16',
    source_level: 'A_official_group_blog_event_access_announcement',
    observed_via: 'Directly opened and read the complete public AKB48 Official Blog post (web page lines 18–60). It says the August 3 Kyoto University of Art open-campus event had previously planned on-site numbered tickets and general invitations if seats remained; the university then reserved 150 seats in advance. Applications required a full name, had a July 29 21:00 deadline and a July 30 result announcement; one group email could cover up to 10 people, and each person could apply once. These are announced conditions only, not applicant totals, odds, results, admission, or attendance.',
    content_sensitivity: 'public_event_application_and_access_rules',
    rights_status: 'metadata_and_limited_factual_paraphrase_only_no_contact_details_reproduced',
    claims: ['AKB15-C1540'],
    retrieval_status: 'directly_opened_full_official_blog_post; announcement_content_read; post_timestamp_not_visible',
  },
  {
    id: 'AKB15-S1512',
    title: 'AKB48 Official Blog：8月3日イベント出演メンバー',
    url: 'https://ameblo.jp/akihabara48/entry-10120287798.html',
    published_at: null,
    publication_date_status: 'The direct browser accessibility tree displayed the article title and body but no publication timestamp.',
    retrieved_at: '2026-11-16',
    source_level: 'A_official_group_blog_planned_lineup_announcement',
    observed_via: 'Directly opened the complete public post in the browser UI. The post says the lineup for the August 3 Kyoto University of Art open-campus event was decided and gives the list as printed: 前田・高橋・峯岸・大島麻・板野・佐藤由加理・川崎・中西・戸島・駒谷・成田・大江・藤江・佐藤亜美菜・中田, 15 people. Several names are abbreviated in the source. This is a planned lineup announcement, not proof that the event occurred or that anyone attended; no expansion of abbreviated names is needed for this group-level record.',
    content_sensitivity: 'public_planned_group_lineup',
    rights_status: 'metadata_and_limited_factual_paraphrase_only_no_full_post_copied',
    claims: ['AKB15-C1541'],
    retrieval_status: 'directly_opened_complete_official_post_in_browser_ui; no_post_timestamp_visible',
  },
  {
    id: 'AKB15-S1513',
    title: 'AKB48 Official Blog：8月3日イベント当選者発表（発表延期のお知らせ）',
    url: 'https://ameblo.jp/akihabara48/entry-10121757544.html',
    published_at: null,
    publication_date_status: 'The direct browser read did not expose the article timestamp. The text uses relative terms today/tomorrow, so no absolute publication or result date is assigned here.',
    retrieved_at: '2026-11-16',
    source_level: 'A_official_group_blog_result_announcement_delay_notice',
    observed_via: 'Directly read the public official post in the browser UI. It says the result announcement planned for that day for the August 3 Kyoto University of Art event was moved to tomorrow afternoon due to circumstances, and apologizes. The page read does not contain a selected-person list or say when the postponed result was ultimately published. The article timestamp was not visible in the captured browser text.',
    content_sensitivity: 'public_application_result_schedule_change',
    rights_status: 'metadata_and_limited_factual_paraphrase_only_no_full_post_copied',
    claims: ['AKB15-C1542'],
    retrieval_status: 'directly_read_complete_official_post_in_browser_ui; relative_delay_text_read; absolute_post_date_and_final_results_unknown',
  },
  {
    id: 'AKB15-S1514',
    title: 'tubokura’s essentials：2008-07-27 京都造形芸術大学オープンキャンパス公演の事前記録',
    url: 'https://tubokura.hatenablog.com/archive/2008/07',
    published_at: '2008-07-27',
    publication_date_status: 'The directly opened dated archive lists the preview entry under 2008-07-27; the linked individual post could not be retrieved (cache miss).',
    retrieved_at: '2026-11-16',
    source_level: 'D_contemporary_single_fan_blog_archive_preview_excerpt',
    observed_via: 'Directly opened the public July 2008 archive page and read the July 27 entry preview for 「AKB48ライブ％オープンキャンパス＠京都造形芸術大学」. The preview lists August 3, 14:30–15:30 (doors 14:00), 春秋座, and a 15-person lineup in abbreviated form. Clicking the individual post returned cache miss. This is a contemporary fan’s pre-event schedule note, not a first-person attendance report or proof of completion.',
    content_sensitivity: 'public_single_fan_pre_event_schedule_note',
    rights_status: 'limited_attributed_factual_paraphrase_only_no_full_post_copied',
    claims: ['AKB15-C1543'],
    retrieval_status: 'dated_archive_page_directly_opened; linked_post_cache_miss; pre_event_excerpt_only',
  },
];

const claimRows = [
  {
    id: 'AKB15-C1540',
    claim: 'AKB48 Official Blog公告京都造形芸術大学於2008年8月3日オープンキャンパス舉辦活動。原先說明為當日現場派整理券、如有空位再邀一般民眾；其後公告主辦校方預留150席，改以填寫全名電郵申請，截止為7月29日21時、預定7月30日公布中選結果。每封可申請最多10人，同一人只限申請一次。公告沒有申請總數、中選率、中選名單、入場或活動完成證據。',
    source_ids: ['AKB15-S1511'], event_date: '2008-08-03', known_since: null,
    date_precision: 'The event date, application deadline, and announced result date are stated in the post; its own publication timestamp was not visible.',
    verification_status: 'direct_official_primary_announcement_read; planned_event_and_application_conditions_verified; outcomes_unknown',
    valid_from: null, valid_to: null, claim_type: 'OFFICIAL_REGIONAL_OPEN_CAMPUS_EVENT_APPLICATION_NOTICE',
    module: 'FAN_ACCESS_AND_EVENT_ELIGIBILITY', sensitivity: 'normal', content_sensitivity: 'public_event_access_and_application_metadata',
    rights_status: 'limited_factual_paraphrase_only',
    scope: '150 is the number of seats reserved by the university, not the total venue capacity or applicant count. The original on-site numbered-ticket/remaining-seat route is described as an earlier plan; the later post adds a reserved-seat email application. No odds, successful applicants, admission, travel, or event completion are established.',
    content_review_status: 'Model only as an announced opportunity with unknown outcomes; keep the earlier and updated access descriptions in sequence and do not calculate lottery odds.',
  },
  {
    id: 'AKB15-C1541',
    claim: 'AKB48 Official Blog的出演者公告稱，京都造形芸術大学8月3日オープンキャンパス活動的預定出演名單共15人，原文縮寫為「前田・高橋・峯岸・大島麻・板野・佐藤由加理・川崎・中西・戸島・駒谷・成田・大江・藤江・佐藤亜美菜・中田」。這證明官方公布過預定名單，不證明演出實際舉行或任何成員到場。',
    source_ids: ['AKB15-S1512'], event_date: '2008-08-03', known_since: null,
    date_precision: 'Event date is stated; the lineup post timestamp is not visible in the direct browser read.',
    verification_status: 'direct_official_planned_lineup_announcement_read; actual_presence_unverified',
    valid_from: null, valid_to: null, claim_type: 'OFFICIAL_PLANNED_GROUP_LINEUP',
    module: 'GROUP_PUBLIC_WORK_AND_REGIONAL_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_planned_lineup_with_source_abbreviations',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Names remain exactly as abbreviated in the source; do not turn this scheduled list into member attendance, individual member-year presence, or separate personal anecdotes.',
    content_review_status: 'Use only as the announcement of a 15-person planned lineup. Actual event completion, appearance and audience are unknown.',
  },
  {
    id: 'AKB15-C1542',
    claim: '官方文章《8月3日イベント当選者発表》表示，原定「今日」公布京都造形芸術大学8月3日活動的中選者名單，因諸事情改為翌日下午公布並致歉。直讀文字沒有中選者名單，文章時間戳在檢視時不可見；不能據相對日期推定延後公告實際刊出時間或最終結果。',
    source_ids: ['AKB15-S1513'], event_date: null, known_since: null,
    date_precision: 'Relative today/tomorrow wording only; absolute article date, final announcement date, and outcome were not visible.',
    verification_status: 'direct_official_result_delay_notice_read; exact_post_date_and_final_result_unknown',
    valid_from: null, valid_to: null, claim_type: 'OFFICIAL_EVENT_RESULT_ANNOUNCEMENT_DELAY',
    module: 'FAN_ACCESS_AND_UNCERTAINTY', sensitivity: 'normal', content_sensitivity: 'public_result_schedule_change',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Supports only that an official notice deferred an expected result announcement by one afternoon. It does not support selection outcomes, access, attendance, or an exact posting date.',
    content_review_status: 'Preserve waiting and uncertainty as the documented experience opportunity; do not write a guaranteed result or attendance.',
  },
  {
    id: 'AKB15-C1543',
    claim: '一篇2008-07-27的粉絲日記索引在京都造形芸術大学活動條目下列出2008-08-03 14:30–15:30、14:00開場、春秋座及15名縮寫出演者。這是活動前的日程預告；原文連結目前回傳cache miss，因此不證明粉絲到場或活動完成。',
    source_ids: ['AKB15-S1514'], event_date: '2008-08-03', known_since: '2008-07-27',
    date_precision: 'The dated archive entry is 2008-07-27 and preview gives the planned August 3 event schedule.',
    verification_status: 'directly_opened_contemporary_fan_archive_preview; linked_post_unavailable; scheduled_details_only',
    valid_from: null, valid_to: null, claim_type: 'ATTRIBUTED_SINGLE_FAN_PRE_EVENT_SCHEDULE_NOTE',
    module: 'REGIONAL_FAN_ACCESS_AND_TRAVEL', sensitivity: 'normal', content_sensitivity: 'public_single_fan_pre_event_schedule',
    rights_status: 'limited_attributed_factual_paraphrase_only',
    scope: 'A fan archive preview, not an independent official schedule or eyewitness report. Do not infer attendance, audience response, event completion, or a general Kyoto access route.',
    content_review_status: 'Use as a separately attributed preview that corroborates a planned time and venue; keep its access and completion boundaries explicit.',
  },
];

const eventRow = {
  id: 'akb-2008-kyoto-art-university-open-campus-live-schedule',
  generation: null, member_ids: [], member_names_ja: [],
  event_date: '2008-08-03', event_end_date: null, known_since: null,
  kind: 'announced_regional_open_campus_live_event_with_reserved_seat_application_and_delayed_result_notice',
  source_ids: sourceRows.map((row) => row.id), claim_ids: claimRows.map((row) => row.id),
  verification_status: 'Official notices directly confirm the planned August 3 event, the reserved-seat application route and a 15-person planned lineup; an official post directly read in the browser says the result announcement was postponed to the following afternoon, but gives no visible timestamp or result. A contemporaneous fan archive preview separately lists the planned venue and time; its linked post could not be retrieved. Event completion, cast presence, selected applicants and attendance remain unknown.',
  actual_attendance: 'Unknown; no selected-person list, attendance account, event-completion report, or member-presence record was found in these sources.',
  planned_lineup_as_published_ja: '前田・高橋・峯岸・大島麻・板野・佐藤由加理・川崎・中西・戸島・駒谷・成田・大江・藤江・佐藤亜美菜・中田（公式公告称15名；原文保留縮寫）',
  venue_as_reported_ja: '京都造形芸術大学 春秋座（春秋座與日程來自同期粉絲預告索引；官方公告確認校園活動）',
  planned_schedule_as_reported: 'Fan archive preview: 2008-08-03 14:00 doors, 14:30–15:30; official result announcement notice later says its expected publication moved to the following afternoon, but exact notice date and final result are unknown.',
  playability: 'research_only; possible authored situations include noticing a regional campus event, weighing travel and a school/work/family calendar, applying for a reserved seat, waiting through a postponed result announcement, receiving no verified result, choosing a different campus or fan activity, or discovering the performance later. These are design possibilities, not historical player records or runtime rules.',
  scope_note: 'Do not infer selected applicants, lottery odds, that the 150 reserved seats were the entire venue, successful entry through the earlier on-site numbered-ticket proposal, event completion, audience response, or that any planned member appeared. Keep official application information, official planned lineup, official delay notice and one fan preview as distinct source layers. No individual member event, member-year presence, or actual attendance is supported.',
  related_event_ids: [],
};

const matrixRow = {
  id: 'H382', subject: '2008年京都造形芸術大学オープンキャンパス活動：預定出演、區域入場申請與中選公告延期',
  year_range: 'Planned event 2008-08-03; dated fan preview 2008-07-27; official application and lineup posts have no visible timestamp; result-delay notice uses relative dates only.',
  claim_ids: claimRows.map((row) => row.id), claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Three official posts were directly read across web/browser UI: the additional seat-application notice, the 15-person planned lineup, and a relative-date result-announcement delay. A contemporary fan archive was directly read and its individual post preview shows the planned time/venue/abbreviated lineup; clicking through returned cache miss. No result list, event-completion report, member presence, or player access is verified.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2008-08-03 date as planned, not completed. Preserve the announced 150 reserved seats as a seat allocation, not a lottery denominator; up to 10 group applicants per email and one application per person are announced limits, not odds. Separate the initial on-site-number-ticket proposal from the later reserved-seat email notice. Preserve the 15 planned names in source-abbreviated form; do not add member attendance/year candidates. The result notice moves publication to tomorrow afternoon but no date or winners are visible. Player story designs may consider age, distance, school/work/family schedule, travel cost, applying, waiting, opting out or later discovery, but remain research-only. No runtime, save/replay, member-year, identity, date-presence, or event-completion changes.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1511',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1512',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1513',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1514',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1540',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1541',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1542',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1543',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2008-kyoto-art-university-open-campus-live-schedule',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H382 adds four source records, four group-level claims, one planned group event and one matrix runtime gap; 0 member records, 0 confirmed member-year presences, and 0 runtime changes.',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(eventRow);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.group_events = events.length;
summary.member_event_candidates = JSON.parse(read(summaryPath)).member_event_candidates;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H382 adds a sourced planned regional campus event, its 15-person announced lineup, reserved-seat application terms, and an official delay to the result announcement. No event completion, selection outcome, attendance or individual member presence is verified.';
summary.latest_research_batch = 'H382';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 4;
summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_member_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_topic_counts = {};
summary.latest_research_batch_counts = {
  sources: 4, claims: 4, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 0, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1,
};
summary.latest_batch_source_note = 'Official notices directly establish the planned 2008-08-03 Kyoto Art University open-campus activity, a 150-seat reserved application route, a 15-person planned lineup, and a postponed result announcement with no visible final result. A directly opened contemporary fan archive preview lists 春秋座, doors at 14:00 and an expected 14:30–15:30 slot; its linked post is unavailable. Actual event completion, member attendance, selected people, application count and odds remain unknown.';
summary.h382_sources_added = 4;
summary.h382_claims_added = 4;
summary.h382_group_events_added = 1;
summary.h382_member_event_candidates_added = 0;
summary.h382_member_years_added = 0;
summary.h382_date_presence_facts_added = 0;
summary.h382_date_evidence_facts_added = 0;
summary.h382_runtime_changes = 0;
summary.h382_matrix_rows_added = 1;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = null;
summary.research_validation_failed = null;

const validationCheck = `check('H382 preserves the planned Kyoto campus event without turning announcement into attendance',()=>{
 const official=sources.find(x=>x.id==='AKB15-S1511'), lineup=sources.find(x=>x.id==='AKB15-S1512'), delay=sources.find(x=>x.id==='AKB15-S1513'), fan=sources.find(x=>x.id==='AKB15-S1514');
 const application=claims.find(x=>x.id==='AKB15-C1540'), cast=claims.find(x=>x.id==='AKB15-C1541'), postponed=claims.find(x=>x.id==='AKB15-C1542'), preview=claims.find(x=>x.id==='AKB15-C1543');
 const event=groupEvents.find(x=>x.id==='akb-2008-kyoto-art-university-open-campus-live-schedule');
 const row=historyMatrix.rows.find(x=>x.id==='H382');
 const report=readFileSync(resolve(root,'docs/research/akb-2008-kyoto-art-university-open-campus-event-h382.md'),'utf8');
 requireValue(official?.retrieval_status.includes('directly_opened_full_official')&&lineup?.retrieval_status.includes('directly_opened_complete_official')&&delay?.retrieval_status.includes('directly_read_complete_official'),'H382 must preserve three directly read official announcement pages');
 requireValue(fan?.retrieval_status.includes('directly_opened')&&fan?.retrieval_status.includes('cache_miss')&&application?.claim.includes('最多10人')&&application?.claim.includes('150席'),'H382 must preserve the announced application cap and distinguish the fan preview archive limitation');
 requireValue(cast?.claim.includes('共15人')&&cast?.claim.includes('原文縮寫')&&postponed?.claim.includes('翌日下午')&&postponed?.event_date===null,'H382 must preserve the planned abbreviated lineup and undated postponement without inferring results');
 requireValue(preview?.verification_status.includes('scheduled_details_only')&&event?.event_date==='2008-08-03'&&event?.member_names_ja.length===0&&event?.actual_attendance.includes('Unknown')&&event?.planned_lineup_as_published_ja.includes('（公式公告稱15名'),'H382 must represent only a planned group event, with no actual member cast or attendance');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('結果仍未知')&&report.includes('未接入runtime')&&researchSummary.latest_research_batch==='H382'&&researchSummary.latest_batch_runtime_changed===false,'H382 must remain research-only and keep outcome/runtime gaps explicit');
 requireValue(sources.length>=1512&&claims.length>=1543&&groupEvents.length>=1139&&memberEvents.length>=4152&&historyMatrix.counts.rows>=370&&historyMatrix.counts.checks>=369&&historyMatrix.counts.gap>=352&&historyMatrix.counts.fully_verified_contracts===0,'H382 corpus and matrix counts must reconcile without adding member candidates or claiming runtime completion');
});

`;
const marker = "check('H381 separates ORICON broadcast schedules from one attributed regional fan note'";
write(validatorPath, validatorBefore.replace(marker, `${validationCheck}${marker}`));

write(sourcesPath, `${JSON.stringify(sources, null, 2)}\n`);
write(claimsPath, `${JSON.stringify(claims, null, 2)}\n`);
write(eventsPath, `${JSON.stringify(events, null, 2)}\n`);
write(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`);
write(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);

const report = `# H382 — 2008年京都造形芸術大学オープンキャンパス活動：預定出演、入場抽選與公告延期

## 研究問題

2008年夏季，AKB48曾否透過京都校園活動提供東京以外粉絲接觸入口？玩家故事可否把地域距離、學生／工作日程、申請等待與活動結果的不確定性串起來？本批只確認活動公告及預定安排，不宣稱實際演出或玩家參加。

## 來源與證據層級

1. [AKB48 Official Blog：8月3日京都造形芸術大学](https://ameblo.jp/akihabara48/entry-10120621208.html)（S1511）直接說明京都造形芸術大学オープンキャンパス的入場安排。原先安排是當日派發整理券、如有空席邀一般參加者；後來由大學預留150席，要求以全名電郵申請，截止為7月29日21時、預定7月30日公布結果。每封郵件最多10名連番申請，同一人只可申請一次。原頁沒有申請總數及結果；150是校方預留席數，不等於場館容量或抽選母數。文章發文時間未在直讀頁面顯示。
2. [AKB48 Official Blog：8月3日イベント出演メンバー](https://ameblo.jp/akihabara48/entry-10120287798.html)（S1512）直接確認官方公布15名預定出演者。原文部分只寫姓氏或縮寫，研究紀錄照原文保存；這是預定cast，不是成員實到或演出完成證明。發文時間在瀏覽器頁面文字中未見。
3. [AKB48 Official Blog：8月3日イベント当選者発表](https://ameblo.jp/akihabara48/entry-10121757544.html)（S1513）直讀文章稱原定當日發布中選結果，因「諸事情」改到翌日下午，並致歉。直讀頁面沒有中選者名單，亦未見絕對發文日期，故不推定延期公告何時實際刊出或最終結果。
4. [tubokura’s essentials：2008年7月文章索引](https://tubokura.hatenablog.com/archive/2008/07)（S1514）直接讀取2008年7月27日的活動前索引摘要，列出8月3日14:30–15:30、14:00開場、京都造形芸術大学春秋座與縮寫出演名單。連結的單篇粉絲日記目前回傳cache miss。這是活動前行程紀錄，不是到場報告。

## 已核主張與未核部分

- 官方公告直接支持：活動預定於2008年8月3日舉行；校方預留150席；電郵申請有10人連番上限、每人一次、7月29日21時截止及原定翌日公布結果。
- 官方另公布15名預定出演者，惟部分姓名以姓氏縮寫表示。本批不把這份預定名單寫成演出出席名冊，不新增成員事件、人年、身份或日期presence。
- 官方後續文章只支持「當日預定中選名單公布延期至翌日下午」。確切發文日、翌日的絕對日期、中選結果及實際入場未知。
- 中選結果仍未知；延期公告不是得獎名單，也不保證玩家會收到通知。
- 粉絲索引給出開場與預定表演時段，單篇原文未取回；不能將其提升為官方時刻表或完成記錄。
- 未找到此場活動的中選名單、現場報告或活動完成公告。因此活動是否按原定時間完成、誰出席、成員是否到場均維持unknown。沒有抽選率，也沒有資料證明原先現場整理券方案與後來的150席申請如何在當天並行。

## 可供後續玩法設計的研究材料（尚未接入runtime）

這條史實線索適合支援多種玩家人生，而不是固定「中選後到場」劇本：住在京都周邊、可即日往返的學生，可能把校園參觀和看活動排在一起；遠方玩家可能要計算車費、預算與住宿；兼職或輪班者要協調班表；照顧家人的玩家可能只可送出申請、等待公告；尚未入坑的人可多年後才從活動記事發現AKB曾到校園演出。公告延期本身可形成「刷新郵件、等結果、先不買車票、最後轉做其他安排」等選擇節點。

以上是依來源推導的作者設計方向，不是史實玩家記憶。合理分支應包含免費旁觀公告、不申請、逾期、先保留時間、結果未知／未收到、改去其他活動，以及多年後回看。除非將來找到中選／完成／入場來源，不能把成功赴會或成員對玩家反應寫成史實；不可依150席計算概率或假設玩家必須消費。

## 本批變更

- 新增S1511–S1514及C1540–C1543：3篇官方公告、1篇同期粉絲索引；將預定活動、申請規則、公布名單、延期和粉絲日程摘要分開記錄。
- 新增1筆group-only預定活動研究記錄及矩陣H382；新增0成員候選、人年、身份、presence及日期證據。原文名單保留於活動層級，不當作實到名單。
- H382為research-only runtime gap，未接入runtime。沒有改動0.12 runtime、存檔、replay或凍結v0.11檔案；指定研究驗證器執行結果待記錄。未跑build、遊戲、存檔／replay或browser gameplay tests。

## 來源

- S1511: https://ameblo.jp/akihabara48/entry-10120621208.html
- S1512: https://ameblo.jp/akihabara48/entry-10120287798.html
- S1513: https://ameblo.jp/akihabara48/entry-10121757544.html
- S1514: https://tubokura.hatenablog.com/archive/2008/07
`;
write('docs/research/akb-2008-kyoto-art-university-open-campus-event-h382.md', report);

console.log(JSON.stringify({
  batch: 'H382', sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberCandidates: summary.member_event_candidates, matrix: matrix.counts,
  backedUpFiles: files.length, report: 'docs/research/akb-2008-kyoto-art-university-open-campus-event-h382.md',
}, null, 2));
