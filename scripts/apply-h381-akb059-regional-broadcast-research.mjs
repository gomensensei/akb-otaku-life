import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H381-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files).filter((path) => !path.includes('validator'))) {
  const backup = resolve(backupDir, file.replaceAll('/', '__'));
  if (!existsSync(backup)) copyFileSync(resolve(root, file), backup);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const matrix = JSON.parse(read(files.matrix));
const summary = JSON.parse(read(files.summary));
const validatorBefore = read(files.validator);
need(summary.latest_research_batch === 'H380' && !matrix.rows.some((row) => row.id === 'H381'), 'Expected H380 finalized and H381 not yet applied.');
need(sources.some((row) => row.id === 'AKB15-S1348' && row.url === 'https://www.oricon.co.jp/prof/385015/tv/p/59/') && !sources.some((row) => row.url === 'https://route207.net/blog_tv/archives/date/2008/08/05'), 'Expected the existing ORICON listing source and a new fan-blog source URL.');
need(validatorBefore.includes("check('H380 directly retrieves the 2008 AKB0ji59 official notice without inventing outcomes'"), 'H380 validator insertion point not found.');

const source = sources.find((row) => row.id === 'AKB15-S1348');
source.title = 'ORICON TV出演情報：AKB48 2008年7–8月《AKB0じ59ふん！》排程';
source.observed_via = 'Directly opened ORICON AKB48 TV-appearance listing. It labels the programme on 2008-07-28 at 24:59–25:29 and credits Nippon Monitor; the same page directly lists 2008-08-04 at 25:49–26:19 and 2008-08-11 at 24:59–25:29 as 日本テレビ系列 entries. This verifies schedule listings, not as-run timing, episode contents, local carriage, or that the July 30 filming invitation was used in either later episode.';
source.claims.push('AKB15-C1538');
source.retrieved_at = '2026-11-16';
source.retrieval_status = 'Historical listing directly opened again on 2026-11-16; it preserves July 28, August 4 and August 11 schedule rows. No official station as-run record or episode cast sheet was found.';

const sourceRows = [
  {
    id: 'AKB15-S1510', title: 'Mamire Scenes on TV 関西版：2008年8月5日のAKB0じ59ふん!放送予告與地域觀看記述（搜尋索引摘錄）',
    url: 'https://route207.net/blog_tv/archives/date/2008/08/05', published_at: '2008-08-05',
    publication_date_status: 'Date is shown by the indexed dated-archive page; the original page could not be retrieved directly during this review.',
    retrieved_at: '2026-11-16', source_level: 'D_contemporary_fan_blog_search_index_excerpt_not_directly_retrieved',
    observed_via: 'Search-index excerpt for the author’s 2008-08-05 post says the previous AKB0じ59ふん! episode previewed a 2008-08-11 segment and the author stated that the programme was not broadcast in Kansai, asking readers to share reports. The archive URL and post body returned 404/cache-miss in direct browser/web attempts. Treat this as one fan’s indexed statement only, not a regional broadcast ruling or verified player access.',
    content_sensitivity: 'public_single_fan_viewing_access_note_search_index_only', rights_status: 'limited_factual_paraphrase_only_no_full_post_copied',
    claims: ['AKB15-C1539'], retrieval_status: 'original_archive_url_404_search_index_excerpt_only',
  },
];

const claimRows = [
  {
    id: 'AKB15-C1538',
    claim: 'ORICON NEWS的AKB48 TV出演情報頁列出《AKB0じ59ふん!》2008-08-04的日本テレビ系列時段為25:49–26:19，並列2008-08-11為24:59–25:29。這些是目錄中的節目時段資料；頁面沒有提供集數內容、各地實際訊號、錄影／回看或與2008-07-30劇場收錄的對應證據。',
    source_ids: ['AKB15-S1348'], event_date: '2008-08-11', known_since: null,
    date_precision: 'ORICON archive gives day and time listings for two separate broadcast dates; schedule timezone and local carriage beyond listed network are not specified.',
    verification_status: 'directly_read_secondary_tv_schedule_listing; programme_metadata_only', valid_from: null, valid_to: null,
    claim_type: 'DATED_VARiety_PROGRAMME_SCHEDULE', module: 'MEDIA_ACCESS_AND_REGIONAL_REACH', sensitivity: 'normal',
    content_sensitivity: 'public_broadcast_schedule_metadata', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Supports only ORICON-listed schedule rows for 2008-08-04 and 2008-08-11. Does not establish actual transmission, exact regional carriage, episode contents, household reception, or that the July 30 planned filming appeared in either episode.',
    content_review_status: 'Keep the two listed programme dates distinct from the July 30 invitation and distinguish schedule listing from a player’s actual viewing.',
  },
  {
    id: 'AKB15-C1539',
    claim: '2008-08-05的同期粉絲網誌搜尋索引摘錄稱，前一回《AKB0じ59ふん!》預告了8月11日的企劃；作者表示關西看不到該節目，並向讀者徵求相關報告。原文頁在本次檢視中無法直讀，因此只記為一名作者的索引可見陳述，不代表關西各地共同狀況。',
    source_ids: ['AKB15-S1510'], event_date: '2008-08-11', known_since: '2008-08-05',
    date_precision: 'The dated archive/search index places the fan post on 2008-08-05; its body states the next programme date as 2008-08-11. Original page not directly retrieved.',
    verification_status: 'provisional_single_fan_search_index_excerpt_only', valid_from: null, valid_to: null,
    claim_type: 'ATTRIBUTED_SINGLE_FAN_REGIONAL_VIEWING_NOTE', module: 'MEDIA_ACCESS_AND_REGIONAL_REACH', sensitivity: 'normal',
    content_sensitivity: 'public_single_fan_access_statement', rights_status: 'limited_attributed_paraphrase_only',
    scope: 'One indexed fan post, not population-level evidence, a station affiliation list, official programme notice, or proof the author or any game character watched the episode. Do not generalize Kansai access from this source.',
    content_review_status: 'Attribute the statement to the single blogger and leave the archived post as an unresolved source-access limitation.',
  },
];

const eventRow = {
  id: 'akb-2008-akb059-august-schedule-and-regional-fan-access-note', generation: null, member_ids: [], member_names_ja: [],
  event_date: '2008-08-11', event_end_date: null, known_since: '2008-08-05',
  kind: 'variety_programme_schedule_with_attributed_regional_viewing_note',
  source_ids: ['AKB15-S1348', 'AKB15-S1510'], claim_ids: claimRows.map((row) => row.id),
  verification_status: 'ORICON directly lists schedules on 2008-08-04 and 2008-08-11. A 2008-08-05 fan-blog archive search excerpt attributes a Kansai non-broadcast statement to one author; the original fan page was not directly retrievable. No source connects the July 30 filming invitation to either listed episode.',
  actual_attendance: 'No attendance or individual viewing evidence. One fan archive snippet asks readers for reports; it does not establish whether the author watched or which viewers received the programme.',
  playability: 'research_only; possible authored situations include seeing a late-night schedule, missing it because of school/work, relying on another person’s account, or encountering one attributed regional access comment; these are not verified character experiences or runtime rules',
  scope_note: 'Keep ORICON schedule metadata, one search-indexed fan access statement, and the earlier July 30 filming invitation separate. Do not infer universal Kansai non-availability or link the scheduled filming to a broadcast episode. No member cast is known.',
  related_event_ids: ['akb-2008-akb059-viewer-cooperation-theatre-filming-schedule'],
};

const matrixRow = {
  id: 'H381', subject: '《AKB0じ59ふん!》2008年8月播出時段與一名關西觀眾的索引留言',
  year_range: 'ORICON listing: 2008-08-04 25:49–26:19 and 2008-08-11 24:59–25:29; fan archive excerpt dated 2008-08-05 discusses the next programme',
  claim_ids: claimRows.map((row) => row.id), claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'ORICON schedule was directly read; the contemporary fan-blog page is accessible only through a search-index excerpt and its direct URL returned 404/cache miss. The fan statement remains attributed to one author, not a regional carriage fact. No link to the July 30 filming was established.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep two broadcast schedule entries distinct; the source is a schedule listing, not proof of reception. Attribute the indexed Kansai statement to one fan and never generalize it to all Kansai viewers or prefectures. Do not connect the July 30 filming to either episode without evidence. No member candidates/cast, runtime, save/replay, member-year, identity, or date-evidence changes. Authored access/recap choices remain research-only.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1348',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1510',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1538',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1539',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2008-akb059-august-schedule-and-regional-fan-access-note',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H381 adds two sources, two group-level claims, one group-only research event, and one matrix runtime gap; 0 member records or new playable interactions.',
};

sources.push(...sourceRows); claims.push(...claimRows); events.push(eventRow);
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.group_events = events.length;
summary.member_event_candidates = JSON.parse(read(files.summary)).member_event_candidates;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H381'; summary.latest_research_batch = 'H381'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 2; summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows = 0; summary.latest_batch_member_event_candidates_added = 0; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_identity_records_added = 0; summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_member_names = [];
summary.latest_batch_member_year_pairs = []; summary.latest_batch_completed_member_topics = 0; summary.latest_batch_topic_counts = {};
summary.latest_research_batch_counts = { sources: 1, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0,
  member_years_added: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_batch_source_note = 'Existing source S1348 (ORICON) directly lists 2008-08-04 and 2008-08-11 AKB0じ59ふん! TV slots; one new contemporaneous fan-blog search excerpt says the author had no Kansai broadcast access and asks for reports. Direct fan page returned 404/cache miss. No evidence links the July 30 filming to either episode, and no region-wide rule is inferred.';
summary.h381_sources_added = 1; summary.h381_claims_added = 2; summary.h381_group_events_added = 1;
summary.h381_member_event_candidates_added = 0; summary.h381_member_years_added = 0; summary.h381_date_presence_facts_added = 0;
summary.h381_date_evidence_facts_added = 0; summary.h381_runtime_changes = 0; summary.h381_matrix_rows_added = 1;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = null; summary.research_validation_failed = null;

const marker = "check('H380 directly retrieves the 2008 AKB0ji59 official notice without inventing outcomes'";
const validationCheck = `check('H381 separates ORICON broadcast schedules from one attributed regional fan note',()=>{
 const schedule=sources.find(x=>x.id==='AKB15-S1348'), fan=sources.find(x=>x.id==='AKB15-S1510');
 const scheduleClaim=claims.find(x=>x.id==='AKB15-C1538'), fanClaim=claims.find(x=>x.id==='AKB15-C1539');
 const event=groupEvents.find(x=>x.id==='akb-2008-akb059-august-schedule-and-regional-fan-access-note');
 const row=historyMatrix.rows.find(x=>x.id==='H381');
 const report=readFileSync(resolve(root,'docs/research/akb-2008-akb059-august-broadcast-and-regional-fan-access-h381.md'),'utf8');
 requireValue(schedule?.url==='https://www.oricon.co.jp/prof/385015/tv/p/59/'&&schedule?.retrieval_status.includes('directly_opened')&&scheduleClaim?.claim.includes('2008-08-04')&&scheduleClaim?.claim.includes('2008-08-11'),'H381 must retain both directly read ORICON schedule entries');
 requireValue(fan?.retrieval_status.includes('404')&&fanClaim?.verification_status.includes('provisional_single_fan_search_index_excerpt_only')&&fanClaim?.claim.includes('一名作者'),'H381 must keep the regional statement as one provisional fan source');
 requireValue(event?.event_date==='2008-08-11'&&event?.member_names_ja.length===0&&event?.scope_note.includes('Do not infer universal Kansai'),'H381 must not invent cast or generalize regional access');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('未證實')&&report.includes('未接runtime')&&researchSummary.latest_research_batch==='H381'&&researchSummary.latest_batch_runtime_changed===false,'H381 must remain a research-only runtime gap');
 requireValue(sources.length>=1508&&claims.length>=1539&&groupEvents.length>=1138&&memberEvents.length>=4152&&historyMatrix.counts.rows>=369&&historyMatrix.counts.checks>=368&&historyMatrix.counts.gap>=351&&historyMatrix.counts.fully_verified_contracts===0,'H381 corpus and matrix counts must increase without changing member coverage or claiming runtime completion');
});

`;
need(validatorBefore.includes(marker), 'H380 validator marker missing from the current file.');
write(files.validator, validatorBefore.replace(marker, `${validationCheck}${marker}`));

write(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(files.events, `${JSON.stringify(events, null, 2)}\n`);
write(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
console.log('H381 broadcast-schedule/regional-access evidence applied; fan scope remains single-author and provisional.');
