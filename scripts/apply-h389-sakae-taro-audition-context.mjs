import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  memberEvents: `${base}member-events.json`, summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H389-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H389 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.memberEvents));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H388' && sources.length === 1527 && claims.length === 1560
  && events.length === 1149 && memberEvents.length === 4164 && matrix.counts.rows === 376
  && matrix.counts.checks === 375 && matrix.counts.gap === 358,
  'Expected validated H388 baseline before H389.');
need(!matrix.rows.some((row) => row.id === 'H389'), 'H389 matrix row already exists.');

const sourceIds = ['AKB15-S1530', 'AKB15-S1531'];
const claimIds = ['AKB15-C1561', 'AKB15-C1562'];
const eventIds = ['akb-2009-ske-second-generation-audition-announcement', 'akb-2009-sakae-taro-audition-segment-fan-note'];
const urls = [
  'https://www.oricon.co.jp/news/62846/full/',
  'https://juritama.hatenadiary.org/archive/2009/04',
];
need(!sourceIds.some((id) => sources.some((row) => row.id === id))
  && !claimIds.some((id) => claims.some((row) => row.id === id))
  && !eventIds.some((id) => events.some((row) => row.id === id)),
  'An H389 identifier already exists; inspect before reusing.');

sources.push({
  id: sourceIds[0],
  title: 'ORICON NEWS：SKE48宣布第二期生「チームKII」招募',
  url: urls[0], published_at: '2009-02-06',
  publication_date_status: 'The directly opened ORICON article is dated 2009-02-06 13:00.',
  retrieved_at: '2026-11-16',
  source_level: 'B_contemporaneous_music_industry_news_reproducing_audition_notice_and_producer_comment',
  observed_via: 'Directly opened full ORICON article. It reports that SKE48, then described as 22 active members, was holding a second-generation audition to expand performances and form a new team KII. It gives applicant eligibility as women aged 11–22 and a 2009-03-15 application deadline. These are article-reported recruitment terms, not an official complete rulebook, application count, result list, or proof that every eligible person could apply without other requirements.',
  content_sensitivity: 'public_audition_notice_and_group_development',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [claimIds[0]],
  retrieval_status: 'directly_opened_full_contemporaneous_oricon_article',
});
sources.push({
  id: sourceIds[1],
  title: '生涯 松井珠理奈：2009年4月記事索引中的《SAKAE TA☆RO》節目觀察',
  url: urls[1], published_at: '2009-04-15',
  publication_date_status: 'The search-indexed Hatena monthly archive displays a 2009-04-15 entry titled 「SAKAE TA☆RO」; the original article could not be directly retrieved in this run.',
  retrieved_at: '2026-11-16',
  source_level: 'D_contemporaneous_fan_diary_search_index_excerpt_not_directly_retrieved',
  observed_via: 'Search-indexed monthly archive excerpt identifies a 2009-04-15 fan diary entry titled 「SAKAE TA☆RO」. The excerpt says the author had not previously watched the Nagoya-area programme, describes a segment about the SKE48 second-generation audition, and says footage of 松井珠理奈’s audition appeared briefly. Direct open returned cache miss. This supports only an attributed contemporary diary note; it is not the programme archive, a verified transmission log, a full transcript, a viewership survey, or evidence that this is the exact audition footage 高柳明音 later recalled.',
  content_sensitivity: 'single_fan_media_observation_search_index_only',
  rights_status: 'limited_attributed_factual_paraphrase_only_no_full_post_copied',
  claims: [claimIds[1]],
  retrieval_status: 'search_index_excerpt_only_direct_open_cache_miss',
});

claims.push({
  id: claimIds[0],
  claim: 'ORICON於2009-02-06報道SKE48招募第二期生，當時文章稱團體有22名成員，目標是增加公演場次並組成Team KII；報道列出申請資格為11至22歲女性、截止日期為3月15日。這是同期新聞對招募公告的記錄，不代表申請者總數、甄選結果、所有完整規則或某人實際參加。',
  source_ids: [sourceIds[0]], event_date: '2009-02-06', known_since: '2009-02-06',
  date_precision: 'ORICON article publication is 2009-02-06 13:00; the application deadline is reported as 2009-03-15.',
  verification_status: 'directly_opened_contemporaneous_oricon_report;_recruitment_terms_attributed_to_the_article;_no_audition_results_or_total_applicants_in_this_source',
  valid_from: '2009-02-06', valid_to: '2009-03-15',
  claim_type: 'SKE48_SECOND_GENERATION_AUDITION_RECRUITMENT_NOTICE',
  module: 'REGIONAL_GROUP_EXPANSION_AND_PLAYER_MEDIA_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_audition_notice', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The article describes the recruitment goal, age/sex eligibility as printed, and cutoff. It does not establish a full rule set, actual candidate pool, results, applicants’ motivations, or anyone’s exposure to the notice. SKE48 cohort labels do not become AKB48 cohort labels.',
  content_review_status: 'Research-only story material: a player could encounter a local-group recruitment notice, compare it with school/family/time constraints, follow the group as a fan, defer, or never encounter it. Do not force player audition or fan conversion.',
});
claims.push({
  id: claimIds[1],
  claim: '一個顯示為2009-04-15的同期粉絲日記搜尋索引，列出作者對《SAKAE TA☆RO》及SKE48二期生甄選片段的觀察，並稱片中曾短暫播放松井珠理奈的甄選影像。原頁本輪無法直讀；日期是日記索引日期，不等同已核實的電視播出日，亦無法證明這正是高柳明音在2019年回憶所指的片段。',
  source_ids: [sourceIds[1]], event_date: '2009-04-15', known_since: '2009-04-15',
  date_precision: 'The date is the search-indexed diary entry date only. The broadcast date, air time and relation to 高柳明音’s later recollection are not established.',
  verification_status: 'contemporaneous_fan_archive_search_excerpt_only;_original_page_cache_miss;_not_a_tv_as_run_log',
  valid_from: '2009-04-15', valid_to: '2009-04-15',
  claim_type: 'CONTEMPORANEOUS_FAN_NOTE_ABOUT_LOCAL_AUDITION_PROGRAMME',
  module: 'REGIONAL_MEDIA_EXPOSURE_AND_FAN_DISCOVERY', sensitivity: 'normal',
  content_sensitivity: 'single_fan_media_observation', rights_status: 'attributed_factual_paraphrase_only',
  scope: 'The record concerns what the indexed diary author wrote and when the archive dates the post; it does not certify the programme’s transmission date, exact content beyond the indexed excerpt, full cast, regional audience or any member’s career timeline.',
  content_review_status: 'May support a research-only encounter with a fan’s contemporaneous notice of a local audition segment. Preserve an unverified/retrieved-later branch, a different SKE entry point, and no exposure.',
});

events.push({
  id: eventIds[0], generation: null, member_ids: [], member_names_ja: [],
  event_date: '2009-02-06', event_end_date: '2009-03-15', known_since: '2009-02-06',
  kind: 'ske48_second_generation_audition_public_recruitment_notice',
  source_ids: [sourceIds[0]], claim_ids: [claimIds[0]],
  verification_status: 'Contemporaneous ORICON article directly opened; reports the SKE48 second-generation recruitment purpose, eligibility wording and cutoff. No official result record or applicant-count denominator added in this batch.',
  actual_attendance: 'Not applicable to a recruitment announcement. No fictional player application or member result is asserted.',
  playability: 'research_only; regional access to a recruitment notice, an existing AKB/SKE fan’s interest, a young person’s eligibility, family discussion, school schedule, travel and personal choice can shape whether the player notices, follows the group, considers an action, defers, declines, or never encounters the notice. Eligibility and outcomes are not player defaults.',
  scope_note: 'This is SKE48’s 2009 second-generation recruitment, not an AKB48 numbered generation. The ORICON article records 11–22-year-old female applicant eligibility and a March 15 deadline; it does not establish applicant totals, full rules or results.',
  related_event_ids: [eventIds[1]],
});
events.push({
  id: eventIds[1], generation: null, member_ids: [], member_names_ja: [],
  event_date: '2009-04-15', event_end_date: null, known_since: '2009-04-15',
  kind: 'contemporary_fan_diary_index_about_sakae_taro_audition_segment',
  source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
  verification_status: 'The entry date/title and a short description are visible in the search-indexed monthly archive; the original page could not be retrieved. Treat as an attributed fan note, not an official programme log or exact broadcast date.',
  actual_attendance: 'Not applicable; no player viewing, broadcast completion or household reception is evidenced.',
  playability: 'research_only; a Nagoya-area fan might encounter a recruitment programme, while other regions may see a delayed diary, a group headline, or no item. Work/school sleep schedules and channel access can lead to a brief watch, later discovery or no contact; all player routes are proposals, not runtime.',
  scope_note: 'The post date is not a verified broadcast date. Its SKE48 second-generation segment is not shown to be the precise clip 高柳明音 recalled in 2019. Do not turn one diary into regional reach, member chronology or general fan reaction.',
  related_event_ids: [eventIds[0]],
});

// H388 had an illustrative 2008 route despite the SKE48 second-generation recruitment taking place in 2009.
// Keep the member identity unresolved, and revise the fictional scenario without backdating the recollection.
const h388Member = memberEvents.find((row) => row.id === 'akb15-member-h388-name-only-takayanagi-akane');
need(h388Member, 'H388 name-only retrospective row missing.');
h388Member.playability = 'research_only; preserve the 2019 public statement as a retrospectively reported group member story. No player attendance, dated historic exposure, audition action, or member-player relationship is assumed.';
h388Member.date_precision = 'Official report identifies the event date as 2019-09-29 and is dated 2019-09-30; the exact old programme segment 高柳明音 recalled remains unidentified and undated.';
h388Member.scope_note = 'This is a name-only SKE48 candidate, not a canonical AKB48 identity or numbered cohort member-year. Keep the original source attribution; the exact historical programme segment remains unidentified.';
const h388 = matrix.rows.find((row) => row.id === 'H388');
need(h388, 'H388 history-matrix row missing.');
h388.year_range = '2019-09-29 AICHI GIRL’S EXPO; 2019-10-10 25:09 CTV broadcast announced; historical audition programme segment is not identified';
h388.research_status = 'Official Zest report directly describes the 2019 SKE48 appearance and 高柳明音’s attributed recollection that 「SAKAE TA☆RO」 exposed her to the SKE second-generation audition. A 2009-04-15 fan diary index separately mentions a programme segment about that audition, but the original page and broadcast log are unavailable and the reports are not linked to the same clip. The 2019 CTV slot remains scheduled-only; no AKB identity or member-year was created.';
h388.acceptance_contract = 'Keep the 2019 group event, name-only SKE member record, retrospective, later contemporary diary index and scheduled CTV report separate. Do not assign an exact past episode date or connect the diary excerpt to 高柳明音’s recollection as the same clip. Do not infer other applicants’ paths, regional reach, actual viewer households or an AKB48 cohort identity. No runtime, save/replay or frozen-v0.11 changes.';
h388.note = 'H388 remains research-only. H389 provides context for the SKE48 2009 recruitment and one dated search-indexed fan note; no canonical identity, member-year, date-presence or runtime was added.';

matrix.rows.push({
  id: 'H389', subject: '地方招募消息如何被粉絲遇見：SKE48二期生與《SAKAE TA☆RO》',
  year_range: '2009-02-06 ORICON recruitment notice; 2009-03-15 reported application cutoff; 2009-04-15 indexed fan diary entry (not a verified broadcast date)',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'ORICON directly records the second-generation recruitment announcement and its stated terms. A contemporary fan archive index later describes a SAKAE TA☆RO segment on the audition. The original diary page and official broadcast/as-run log remain unavailable. The fan diary is not tied to 高柳明音’s different, later public retrospective.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep SKE48 recruitment (2009), a dated but index-only fan media observation, and 高柳明音’s 2019 retrospective distinct. The diary entry date is not the episode date. Do not convert SKE48 2期 into an AKB numbered cohort, infer regional coverage, application outcomes or universal fan response. Story ideas may vary by age, location, school/work, family and sleep schedule; allow no trigger, later discovery, decline and unrelated interests. Research-only; no runtime, old-save/replay or frozen-v0.11 changes.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`),
    ...claimIds.map((id) => `${base}claims.json#${id}`),
    ...eventIds.map((id) => `${base}events.json#${id}`),
    `${base}events.json#akb-2019-aichi-girls-expo-ske48`,
    `${base}member-events.json#akb15-member-h388-name-only-takayanagi-akane`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H389 adds 2 sources, 2 claims, 2 group records and 1 matrix row; adds no member candidate, identity, member-year, date-presence or runtime behavior. Research-only.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 2; summary.claims += 2; summary.group_events += 2;
summary.group_event_research_rows = events.length;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
  partial_mechanism: matrix.counts.partial_mechanism, gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H389';
summary.latest_batch = 'H389 adds a contemporaneous ORICON report on SKE48 second-generation recruitment and one search-indexed 2009 fan diary about a SAKAE TA☆RO audition segment. It corrects H388’s fictional 2008 prompt to a 2009 context, while keeping the diary post date distinct from a broadcast date and unrelated to the exact clip in 高柳明音’s 2019 retrospective.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_identities_added = 0;
summary.h389_sources_added = 2; summary.h389_claims_added = 2; summary.h389_group_events_added = 2;
summary.h389_member_event_candidates_added = 0; summary.h389_member_years_added = 0;
summary.h389_date_presence_facts_added = 0; summary.h389_date_evidence_facts_added = 0;
summary.h389_runtime_changed = false; summary.h389_matrix_rows_added = 1;
summary.latest_batch_counts = { sources: 2, claims: 2, group_events_added: 2,
  group_events_updated: 0, member_event_candidates_added: 0, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };

// Broaden historical batch guards so the approved validator remains usable after this additive research batch.
const h388Exact = "researchSummary.latest_research_batch==='H388'";
need(validator.includes(h388Exact), 'H388 latest-batch guard was not found.');
validator = validator.replace(h388Exact, "['H388','H389'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll("'H388'].includes(researchSummary.latest_research_batch)", "'H388','H389'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll("'H388'].includes(researchSummary.latest_research_batch)", "'H388','H389'].includes(researchSummary.latest_research_batch)");
const oldReportCheck = "report.includes('2008年')&&report.includes('未接入runtime')";
need(validator.includes(oldReportCheck), 'H388 date wording assertion was not found.');
validator = validator.replace(oldReportCheck, "report.includes('2009年在愛知生活')&&report.includes('未接入runtime')");

const h389Check = `\ncheck('H389 separates SKE48 recruitment, a fan-index observation and the later member retrospective',()=>{\n  const official=sources.find(x=>x.id==='${sourceIds[0]}'), fan=sources.find(x=>x.id==='${sourceIds[1]}');\n  const recruitment=groupEvents.find(x=>x.id==='${eventIds[0]}'), note=groupEvents.find(x=>x.id==='${eventIds[1]}');\n  const claim=claims.find(x=>x.id==='${claimIds[1]}'), row=historyMatrix.rows.find(x=>x.id==='H389');\n  const h388Row=historyMatrix.rows.find(x=>x.id==='H388'), report=readFileSync(resolve(root,'docs/research/akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md'),'utf8');\n  requireValue(official?.url==='${urls[0]}'&&official?.published_at==='2009-02-06'&&official?.retrieval_status.includes('directly_opened_full'),'H389 must retain the directly opened contemporaneous recruitment report');\n  requireValue(fan?.published_at==='2009-04-15'&&fan?.retrieval_status.includes('search_index_excerpt_only')&&fan?.retrieval_status.includes('cache_miss'),'H389 fan source must remain an index-only dated observation');\n  requireValue(recruitment?.event_date==='2009-02-06'&&recruitment?.event_end_date==='2009-03-15'&&note?.event_date==='2009-04-15'&&note?.scope_note.includes('not a verified broadcast date'),'H389 must separate recruitment timing and post date from programme transmission');\n  requireValue(claim?.scope.includes('not establish the programme’s transmission date')&&row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false,'H389 must keep the fan note attributed and research-only');\n  requireValue(h388Row?.research_status.includes('not linked to the same clip')&&report.includes('2009年在愛知生活'),'H388 retrospective must not be backdated to 2008 or conflated with the fan diary');\n  requireValue(sources.length>=1529&&claims.length>=1562&&groupEvents.length>=1151&&memberEvents.length>=4164&&historyMatrix.counts.rows>=377&&historyMatrix.counts.checks>=376&&historyMatrix.counts.gap>=359&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch==='H389'&&researchSummary.latest_batch_runtime_changed===false,'H389 corpus/matrix totals and unchanged runtime must reconcile');\n});\n`;
need(!validator.includes("check('H389 separates SKE48 recruitment"), 'H389 validator check already exists.');
const anchor = "check('H388 preserves the SKE member’s regional-TV recollection";
need(validator.includes(anchor), 'Could not locate H388 validator anchor.');
validator = validator.replace(anchor, `${h389Check}${anchor}`);

write(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(files.events, `${JSON.stringify(events, null, 2)}\n`);
write(files.memberEvents, `${JSON.stringify(memberEvents, null, 2)}\n`);
write(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
write(files.validator, validator);
console.log(JSON.stringify({ batch: 'H389', sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEvents: memberEvents.length, matrix: matrix.counts,
  backup: 'output/r15/backups/H389-2026-11-16', runtimeChanged: false }, null, 2));
