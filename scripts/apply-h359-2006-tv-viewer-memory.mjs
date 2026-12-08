import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const matrix = read(paths.matrix);
const required = (ok, reason) => { if (!ok) throw new Error(reason); };
const h358 = events.find((row) => row.id === 'akb-2006-sakura-no-hanabiratachi-tv-theme-selection');
const h358Claim = claims.find((row) => row.id === 'AKB15-C1482');
const h358Row = matrix.rows.find((row) => row.id === 'H358');

required(sources.length === 1471 && claims.length === 1482 && events.length === 1111 && matrix.counts.rows === 346 && matrix.counts.checks === 345, 'H359 baseline differs from the handed-off H358 corpus; stop before writing.');
required(h358 && h358Claim && h358Row && !sources.some((row) => row.id === 'AKB15-S1473') && !matrix.rows.some((row) => row.id === 'H359'), 'H359 records already exist; do not append duplicates.');

const newSources = [
  {
    id: 'AKB15-S1473',
    title: 'うみのひの日記：2006年1月「ですよねぇ。」「三竹占い」個人視聴記録（検索索引摘錄）',
    url: 'https://uminohi.hatenadiary.org/archive/category/TV',
    published_at: null,
    publication_date_status: 'The category archive search index identifies separate entries dated 2006-01-03 and 2006-01-11; the individual post timestamps are not directly retrievable in this pass.',
    retrieved_at: '2026-11-16',
    source_level: 'D_contemporaneous_personal_blog_search_index_excerpt',
    observed_via: 'The directly opened January 2006 monthly archive exposes entries through Jan. 15 but not the two early entries on its first page. A separate search-index excerpt of this author’s TV category lists a Jan. 3 「ですよねぇ。」 post saying the writer saved the DoCoMo CM and ending, and a Jan. 11 「三竹占い」 post identifying 「Dear My Teacher」 as the ending and saying that week used music only. The exact posts could not be opened (cache miss). These are two self-reports by one diarist, not an as-run log, regional carriage record, audience sample, or proof of what a fictional player saw.',
    content_sensitivity: 'One public diarist’s self-reported TV capture and viewing; not representative of an audience.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text copied',
    claims: ['AKB15-C1483', 'AKB15-C1484'],
    retrieval_status: 'Monthly archive directly opened; Jan. 3 and Jan. 11 excerpts found in search index only; individual post page retrieval unavailable.',
  },
  {
    id: 'AKB15-S1474',
    title: 'onoya’s blog：2006年1月26日「ですよねぇ。」初視聴記（搜尋索引摘錄）',
    url: 'https://onoya.hatenablog.com/archive/2006/01',
    published_at: null,
    publication_date_status: 'The search-index excerpt labels the post 2006-01-26; the archive page and individual post could not be directly opened in this pass.',
    retrieved_at: '2026-11-16',
    source_level: 'D_contemporaneous_personal_blog_search_index_excerpt',
    observed_via: 'The search-index excerpt for the author’s Jan. 2006 archive labels a 「ですよねぇ。」 entry on Jan. 26, says it was the writer’s first viewing, and says the writer initially wanted to see how AKB48 appeared but watched the drama apart from its ending theme. This is one person’s dated retrospective on a viewing, not a fan-population pattern, regional carriage proof, cast record, or evidence that other viewers had the same reaction. Direct archive and item retrieval returned cache miss.',
    content_sensitivity: 'One public writer’s self-reported first viewing and personal media interest; not representative.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text copied',
    claims: ['AKB15-C1485'],
    retrieval_status: 'Search-index excerpt provides the dated title and short relevant account; direct archive and item retrieval unavailable.',
  },
  {
    id: 'AKB15-S1475',
    title: 'allcinema：TVドラマ「ですよねぇ。」番組データ',
    url: 'https://www.allcinema.net/cinema/pdf/324955',
    published_at: null,
    publication_date_status: 'The directly opened current database PDF displays no item-level publication or update date.',
    retrieved_at: '2026-11-16',
    source_level: 'B_current_secondary_program_database_directly_accessed',
    observed_via: 'Directly opened the allcinema program-data PDF. It lists the TV run as 2006-01-03 through 2006-03-23 and separately shows a Thursday 24:55–25:25 slot on TBS. This is a current secondary database entry, not an episode-by-episode transmission log. Its date range starts on a Tuesday while the listed weekly slot is Thursday; the record does not clarify whether the first date refers to the announced special, the series window, or another date convention. Preserve the ambiguity and use the contemporaneous official blog for the planned schedule.',
    content_sensitivity: 'Public secondary program metadata; no cast inference for AKB48.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1486'],
    retrieval_status: 'Current PDF database entry directly opened; run range and weekly slot visible, original database publication date unknown.',
  },
];

const newClaims = [
  {
    id: 'AKB15-C1483',
    claim: '一篇標示2006-01-03的個人電視日記搜尋索引摘錄稱，作者保存了當晚《ですよねぇ。》中的DoCoMo廣告與片尾。這是單一作者的當日個人記錄，文章本身未能直接開啟；只支持該作者如此描述，不作完整送出日誌、地方台覆蓋、收視或其他玩家觀看證據。',
    source_ids: ['AKB15-S1473'],
    event_date: '2006-01-03',
    known_since: '2006-01-03',
    date_precision: 'The TV category search-index excerpt labels the personal entry 2006-01-03; its item page was not directly retrieved.',
    verification_status: 'Search-index excerpt of a dated personal diary only; contemporaneous self-report, not an independent broadcast log.',
    scope: 'Record one person’s claimed capture of the CM and ending in the Jan. 3 special. Do not infer the person’s region, household conditions, complete viewing, representativeness, or an in-game player’s exposure.',
    claim_type: 'CONTEMPORANEOUS_PERSONAL_TV_CAPTURE_REPORT_SEARCH_EXCERPT',
    module: 'GROUP_MEDIA_EXPOSURE_AND_CONDITIONAL_VIEWING',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_public_media_diary; not_representative',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Search-index-only individual report; retain low source tier and no audience generalization.',
  },
  {
    id: 'AKB15-C1484',
    claim: '同一作者另一篇標示2006-01-11的個人電視日記搜尋索引摘錄，把「Dear My Teacher」記為《三竹占い》的片尾，並稱該週只有音樂、沒有PV。此為一位作者的電視記錄；沒有證明全國播出、其他地區或觀眾均收到相同版本。',
    source_ids: ['AKB15-S1473'],
    event_date: '2006-01-11',
    known_since: '2006-01-11',
    date_precision: 'The TV category search-index excerpt labels the post 2006-01-11; the individual post was not directly retrieved.',
    verification_status: 'Search-index excerpt of a contemporaneous personal diary only; the direct post and any program master are unavailable.',
    scope: 'One individual report about the episode and its ending. Keep this separate from the official planned schedule and from any generalized regional broadcast claim.',
    claim_type: 'CONTEMPORANEOUS_PERSONAL_TV_VIEWING_REPORT_SEARCH_EXCERPT',
    module: 'GROUP_MEDIA_EXPOSURE_AND_CONDITIONAL_VIEWING',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_public_media_diary; not_representative',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Search-index-only individual report; does not establish audience-wide broadcast conditions.',
  },
  {
    id: 'AKB15-C1485',
    claim: '一篇標示2006-01-26的個人網誌搜尋索引摘錄稱，作者當日才首次收看《ですよねぇ。》，原本只想看AKB48如何出現在節目中，最後除片尾外亦看了劇集。這是個人延後接觸的單一例子；不代表普遍粉絲行為或任何遊戲角色必然入坑。',
    source_ids: ['AKB15-S1474'],
    event_date: '2006-01-26',
    known_since: '2006-01-26',
    date_precision: 'The January archive search-index excerpt labels the post 2006-01-26; direct archive and item retrieval failed.',
    verification_status: 'Search-index excerpt of one contemporaneous personal blog; direct page not retrieved.',
    scope: 'Preserve this as a single delayed-viewing memory and a possible narrative inspiration only. No location, signal availability, general fan sentiment, or player behavior is inferred.',
    claim_type: 'CONTEMPORANEOUS_PERSONAL_LATE_FIRST_VIEWING_REPORT_SEARCH_EXCERPT',
    module: 'GROUP_MEDIA_EXPOSURE_AND_CONDITIONAL_VIEWING',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_public_media_diary; not_representative',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Search-index-only individual account; retain as a single-person example, not as prevalence evidence.',
  },
  {
    id: 'AKB15-C1486',
    claim: 'allcinema現行節目資料把《ですよねぇ。》的TBS播映期間列為2006-01-03至2006-03-23，並另列星期四24:55–25:25時段。此為二手節目資料庫欄位，不是逐集播後紀錄；開始日是星期二，與週四時段的關係在該頁未解，故不據此裁定首集或例行播放日。',
    source_ids: ['AKB15-S1475'],
    event_date: '2006-01-03/2006-03-23',
    known_since: null,
    date_precision: 'The current database lists a run range and a weekly slot separately; its original publication date and date-field semantics are unknown.',
    verification_status: 'Current secondary database directly opened; metadata does not provide an episode-by-episode as-run schedule.',
    scope: 'Retain the database fields as attributed metadata. Prefer the official contemporaneous announcement for what was scheduled; do not treat this current listing as proof of every completed episode, local network coverage, or audience access.',
    claim_type: 'SECONDARY_PROGRAM_DATABASE_RUN_RANGE_AND_WEEKLY_SLOT',
    module: 'GROUP_MEDIA_SCHEDULE_CROSSCHECK',
    sensitivity: 'normal',
    content_sensitivity: 'public_secondary_program_metadata; date_semantics_unresolved',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Conflicting/ambiguous date-field semantics retained; no reconciliation imposed.',
  },
];

sources.push(...newSources);
claims.push(...newClaims);
h358.source_ids = [...new Set([...h358.source_ids, ...newSources.map((row) => row.id)])];
h358.claim_ids = [...new Set([...h358.claim_ids, ...newClaims.map((row) => row.id)])];
h358.verification_status += '; later source audit adds three attributed records: two search-index-only individual viewing accounts and one current secondary program-data listing; the accounts do not establish audience-wide coverage or a complete as-run log.';
h358.actual_attendance = 'No audience figures, full as-run transmission log, AKB member appearance roster, or fictional-player viewing is established. Two search-index-only personal posts report a capture/viewing and a later first viewing by their respective authors; these are individual reports, not a sample.';
h358.playability = 'research_only; the sourced material supports different possible narrative timings (an author reports saving a Jan. 3 CM/ending; another author says they first watched on Jan. 26), but actual character geography, signal, schedule, household access, interest, and player exposure remain unknown. Preserve no-view, miss, defer, later catch-up, or unrelated-interest paths.';
h358.scope_note += ' Later H359 evidence comprises limited individual diary excerpts and one current database listing. Do not generalize the diary authors, infer their location, or convert their reports into a national as-run schedule.';

const matrixRow = {
  id: 'H359',
  subject: '2006年1月《ですよねぇ。》預定、個人收看痕跡與節目資料欄位核對',
  year_range: '2006-01',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: paths.claims,
  research_status: 'Two contemporaneous individual blog records are available only through search-index excerpts: one reports capturing the CM and ending on Jan. 3 and one mentions the Jan. 11 「三竹占い」 ending; another author says they first watched 「ですよねぇ。」 on Jan. 26. A current allcinema entry lists Jan. 3–Mar. 23 and Thursday 24:55–25:25, but does not clarify the date/slot semantics. None is an audience sample or complete as-run record.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將個人網誌只作個人經歷證據；索引摘錄明確標示無法直讀。保留1/3、1/11、1/26各自日期，並把資料庫播映期間／週日時段欄位列為日期語義未解。不得推論全國覆蓋、觀眾數、全部播出完成、AKB實際劇中演出名單、玩家看過或入坑。H359不新增重複群體事件、成員候選、人年、日期presence或runtime；凍結0.11、存檔及舊replay不變。',
  evidence: [
    `${paths.sources}#AKB15-S1473`,
    `${paths.sources}#AKB15-S1474`,
    `${paths.sources}#AKB15-S1475`,
    ...newClaims.map((row) => `${paths.claims}#${row.id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-sakura-no-hanabiratachi-tv-theme-selection',
    'docs/research/akb-2006-tv-viewer-traces-and-program-schedule-h359.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only source-layer expansion of H358; three sources and four claims, zero new group events/member rows/member-years/date-presence facts; runtime `gap`.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.matrix, matrix);
console.log(JSON.stringify({ sourcesAdded: newSources.length, claimsAdded: newClaims.length, groupEventsAdded: 0, matrixRow: matrixRow.id, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap } }, null, 2));
