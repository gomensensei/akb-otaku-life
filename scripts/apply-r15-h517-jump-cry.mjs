import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H517-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};

if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const [key, relative] of Object.entries(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}

function readJson(relative) {
  return JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
}
function writeJson(relative, value) {
  writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}
function appendUnique(array, rows, key, label) {
  for (const row of rows) {
    if (array.some((item) => item[key] === row[key])) {
      throw new Error(`Duplicate ${label}: ${row[key]}`);
    }
    array.push(row);
  }
}

const sourcesPath = paths.sources;
const claimsPath = paths.claims;
const eventsPath = paths.events;
const sources = readJson(sourcesPath);
const claims = readJson(claimsPath);
const events = readJson(eventsPath);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);

const newSources = [
  {
    id: 'AKB15-S2086',
    title: '六本木経済新聞：六本木のギャラリーで「AKB48」写真展－篠山紀信さん撮影',
    url: 'https://roppongi.keizai.biz/headline/811/',
    published_at: '2007-01-29',
    publication_date_status: 'The article page displays 2007-01-29.',
    retrieval_status: 'Contemporaneous local-news article directly opened.',
    retrieved_at: '2026-11-19',
    source_level: 'B_contemporaneous_local_news_report',
    observed_via: 'Reports the planned 六本木 T&G ARTS TOKYO exhibition from 2007-02-06 through 2007-03-03, 11:00–19:00, closed Sundays, Mondays and public holidays, with free admission. It reports approximately 150 works and says a photo book was planned after the exhibition. This is an announced schedule, not proof of each day of operation.',
    content_sensitivity: 'public_group_media_and_event_access_metadata',
    rights_status: 'Metadata and concise paraphrase only; no images or article text copied.',
    claims: ['AKB15-C2206'],
  },
  {
    id: 'AKB15-S2087',
    title: 'livedoor NEWS：篠山紀信がAKB48を激写',
    url: 'https://news.livedoor.com/article/detail/3014180/',
    published_at: '2007-02-05',
    publication_date_status: 'Article timestamp displays 2007-02-05 13:26 JST.',
    retrieval_status: 'Contemporaneous report directly opened.',
    retrieved_at: '2026-11-19',
    source_level: 'B_contemporaneous_entertainment_press_report',
    observed_via: 'Reports a 2007-02-03 opening reception at 六本木 T&G ARTS, a reported crowd of approximately 1,000 people seeking numbered entry tickets, and an approximately 500-metre queue beginning four hours before opening. It says the public exhibition was scheduled for 2007-02-06 through 2007-03-03, 11:00–19:00, closed Sundays, Mondays and public holidays. It reports approximately 180 works, differing from 六本木経済新聞’s approximately 150; both counts remain attributed estimates. The crowd figure is people seeking tickets, not admitted attendees or an audited count; the report does not name a complete member lineup or establish ticket odds.',
    content_sensitivity: 'public_group_media_and_access_report',
    rights_status: 'Metadata and concise paraphrase only; no photographs or long passages copied.',
    claims: ['AKB15-C2205', 'AKB15-C2206'],
  },
  {
    id: 'AKB15-S2088',
    title: '国立国会図書館サーチ：AKB48 jump & cry',
    url: 'https://ndlsearch.ndl.go.jp/books/R100000002-I000008469314',
    published_at: null,
    publication_date_status: 'The catalog gives publication month 2007-03, not a precise on-sale day.',
    retrieval_status: 'Directly opened the National Diet Library catalog record.',
    retrieved_at: '2026-11-19',
    source_level: 'A_national_library_bibliographic_record',
    observed_via: 'Catalog record lists AKB48 jump & cry, author 篠山紀信, publisher 小学館, and publication month 2007-03. The record supports bibliographic identity and month only; it does not establish the exact release day, handshake terms, or attendee access.',
    content_sensitivity: 'public_bibliographic_metadata',
    rights_status: 'Bibliographic metadata only; no book pages or images copied.',
    claims: ['AKB15-C2207'],
  },
  {
    id: 'AKB15-S2089',
    title: 'ORICON NEWS：AKB48、篠山紀信を“ちゃん”付け！',
    url: 'https://www.oricon.co.jp/news/43021/',
    published_at: '2007-03-16',
    publication_date_status: 'The search-index excerpt displays a 2007-03-16 article date; the original page returned a cache miss.',
    retrieval_status: 'Search-index excerpt only; direct retrieval of the original ORICON page returned a cache miss. Use only the visible date, venue, event type and stated 2007-03-03 book-release detail.',
    retrieved_at: '2026-11-19',
    source_level: 'B_contemporaneous_press_search_index_excerpt',
    observed_via: 'The indexed excerpt says AKB48 held a 「JUMP&CRY」 photo-book release handshake event at ブックファースト渋谷 on 2007-03-16 and identifies the book release as 2007-03-03. It does not expose the full article, a named attendee roster, eligibility, purchase requirement, ticket procedure, attendance count, or individual participation.',
    content_sensitivity: 'public_group_media_and_event_metadata',
    rights_status: 'Index metadata and concise paraphrase only; no article body or images copied.',
    claims: ['AKB15-C2208'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C2205',
    claim: '現行AKB48官方Chronicle將「AKB48 JUMP & CRY」写真展列在2007-02-03；livedoor於2007-02-05同期報道則明確把2月3日描述為六本木T&G ARTS的開幕招待會，並稱因預期AKB48成員到場，約1,000人索取整理券，開場前約4小時已有約500米隊伍。兩者支持當日有開幕活動及媒體所報排隊情況；官方後見沒有解釋2月3日條目的精確事件性質。報道中的約1,000是索取整理券者估算，不是入場人數、抽選率、完整觀眾名單或成員全員到場證明。',
    source_ids: ['AKB15-S01', 'AKB15-S2087'],
    event_date: '2007-02-03',
    known_since: '2007-02-05',
    date_precision: 'The contemporaneous article dates the opening reception to February 3; the current official retrospective lists the photo exhibition on that date without explaining the wording.',
    verification_status: 'Official retrospective and contemporaneous report support a Feb 3 exhibition-related opening event; ticket-seeking estimate and queue length are attributed to the report only.',
    claim_type: 'JUMP_AND_CRY_OPENING_RECEPTION_AND_REPORTED_QUEUE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_event_and_access',
    rights_status: 'Concise paraphrase only.',
    content_review_status: 'Do not treat people seeking numbered tickets as admitted guests, an audited attendance count, lottery denominator, or typical fan response. No complete member lineup is established.',
  },
  {
    id: 'AKB15-C2206',
    claim: '六本木経済新聞於2007-01-29預告，写真展「AKB48 JUMP ＆ CRY」於六本木T&G ARTS TOKYO由2007-02-06展至3月3日，每日11:00–19:00、星期日／星期一／公眾假期休館、免費入場；2月5日livedoor報道同樣把2月6日至3月3日列作一般公開期。兩篇同期媒體分別估計約150及約180件展品，數字不一致，保持來源歸屬，不選一個作定值。這些是已公布的開放安排，本批沒有找到逐日營運或3月3日閉展的活動後證據。',
    source_ids: ['AKB15-S2086', 'AKB15-S2087'],
    event_date: '2007-02-06/2007-03-03',
    known_since: '2007-01-29',
    date_precision: 'Announced public-exhibition window, supported by two contemporaneous media reports; as-run operation through the whole window is not independently verified.',
    verification_status: 'Direct contemporaneous schedule reports agree on dates, free admission, hours and closure days; artwork totals differ (about 150 versus about 180).',
    claim_type: 'JUMP_AND_CRY_PUBLIC_GALLERY_SCHEDULE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_event_access',
    rights_status: 'Concise paraphrase only.',
    content_review_status: 'The timetable is an announced public schedule, not proof that every date operated as planned. Keep the 150/180 artwork estimates attributed and unresolved.',
  },
  {
    id: 'AKB15-C2207',
    claim: '國立國會圖書館的書目記錄列有篠山紀信著、小學館出版的《AKB48 jump & cry》，出版年月為2007年3月。此記錄確認写真集的書目身分與月份，不提供精確發售日，也不提供握手會資格或活動安排。',
    source_ids: ['AKB15-S2088'],
    event_date: '2007-03',
    known_since: null,
    date_precision: 'Month only, as recorded in the National Diet Library catalog.',
    verification_status: 'Direct national-library bibliographic record.',
    claim_type: 'JUMP_AND_CRY_PHOTOBOOK_BIBLIOGRAPHIC_RECORD',
    module: 'GROUP_MEDIA_AND_PUBLICATION',
    sensitivity: 'normal',
    content_sensitivity: 'public_bibliographic_metadata',
    rights_status: 'Bibliographic metadata only.',
    content_review_status: 'Do not infer an exact release day, purchase price, signing eligibility, or which members appear beyond what the catalog record states.',
  },
  {
    id: 'AKB15-C2208',
    claim: 'ORICON 2007-03-16搜尋索引摘錄稱，AKB48當日在ブックファースト渋谷舉行《JUMP&CRY》写真集發售紀念握手會，並把写真集發售日寫為3月3日；國立國會圖書館只獨立確認出版月份為2007年3月。ORICON原文在本次直接開啟時cache miss，因此握手會成行及3月3日精確發售日只以索引摘錄支持；本批沒有活動資格、購買要求、整理券／抽選規則、人數、完整成員名單或任何玩家實際出席證據。',
    source_ids: ['AKB15-S2088', 'AKB15-S2089'],
    event_date: '2007-03-16',
    known_since: '2007-03-16',
    date_precision: 'The indexed ORICON record exposes the publication/event date and venue; the original full page was not retrievable in this batch.',
    verification_status: 'Contemporaneous ORICON search-index excerpt only; the catalog independently supports the book title and publication month but not the exact day or handshake event.',
    claim_type: 'JUMP_AND_CRY_BOOK_HANDSHAKE_REPORTED_AS_RUN',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_event_and_access',
    rights_status: 'Metadata and concise paraphrase only.',
    content_review_status: 'Do not promote the indexed excerpt to a directly inspected full article. No member names, ticket conditions, attendance or player outcome are established.',
  },
];

const newEvents = [
  {
    id: 'akb-2007-jump-and-cry-opening-reception',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-02-03',
    known_since: '2007-02-05',
    kind: 'photography_exhibition_opening_reception_reported_held',
    source_ids: ['AKB15-S01', 'AKB15-S2087'],
    claim_ids: ['AKB15-C2205'],
    verification_status: 'Current official Chronicle dates the exhibition to Feb 3; a contemporary report specifically describes an opening reception that day. The terminology is retained as a reconciliation, not treated as a named-member as-run roster.',
    actual_attendance: 'The opening reception is reported as held. Livedoor estimates about 1,000 people sought numbered tickets and a queue about 500 metres long four hours before opening; these are attributed estimates of ticket-seekers, not admitted guests or a counted attendance. No complete cast or player attendance is established.',
    event_access: 'The report mentions numbered entry tickets for the reception but gives no issue count, eligibility, allocation procedure, odds or guarantee. General gallery admission was separately announced as free for a later window.',
    scope_note: 'Keep the February 3 reception distinct from the announced Feb 6–Mar 3 public-exhibition window. No member is named in this group-level record. The official chronology does not explain whether its Feb 3 label refers specifically to the reception.',
    playability: 'research_only_not_runtime_verified',
  },
  {
    id: 'akb-2007-jump-and-cry-public-gallery-schedule',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-02-06/2007-03-03',
    known_since: '2007-01-29',
    kind: 'photography_exhibition_announced_public_schedule',
    source_ids: ['AKB15-S2086', 'AKB15-S2087'],
    claim_ids: ['AKB15-C2206'],
    verification_status: 'Two contemporaneous reports publish the same public-exhibition dates, free admission, hours and closure days. No as-run report for the full window was located in this batch.',
    actual_attendance: 'Scheduled public window only; day-by-day opening, visitor count, ticketing beyond the reported free admission, work sales, and the March 3 closing are not established as completed.',
    event_access: 'Announced at T&G ARTS TOKYO, 六本木5-9-20: 11:00–19:00, closed Sunday, Monday and public holidays, free admission. Travel, time away from school/work and personal access remain player-side costs; no player access is inferred.',
    scope_note: 'Reports differ on artwork count (about 150 versus about 180); preserve both source-attributed estimates. Do not reproduce copyrighted photographs. The gallery was a public cultural route separate from the theater, not a guaranteed member encounter.',
    playability: 'research_only_not_runtime_verified',
  },
  {
    id: 'akb-2007-jump-and-cry-photo-book-handshake',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-03-16',
    known_since: '2007-03-16',
    kind: 'photo_book_release_handshake_reported_by_indexed_press',
    source_ids: ['AKB15-S2088', 'AKB15-S2089'],
    claim_ids: ['AKB15-C2207', 'AKB15-C2208'],
    verification_status: 'National Diet Library record confirms the photo book title, creator, publisher and 2007-03 publication month. ORICON search-index excerpt reports a March 16 Book First Shibuya handshake event and March 3 book release; the original article page was not directly retrievable.',
    actual_attendance: 'The indexed press excerpt reports that a group handshake event was held; no attendee total, member lineup or player attendance is available.',
    event_access: 'Venue is identified as ブックファースト渋谷. Eligibility, whether purchase was required, ticketing, capacity, allocation and queue conditions are unknown.',
    scope_note: 'Keep catalog publication month separate from the search-index-only exact release date. This event supports a reported group-level follow-up, not a named-member activity or guaranteed meeting.',
    playability: 'research_only_not_runtime_verified',
  },
];

const newMatrixRow = {
  id: 'H517',
  subject: '篠山紀信「JUMP & CRY」写真展：六本木開幕招待會、免費公開檔期與写真集握手會',
  year_range: '2007-02-03/2007-03-16',
  claim_ids: ['AKB15-C2205', 'AKB15-C2206', 'AKB15-C2207', 'AKB15-C2208'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '分開保存2月3日開幕招待會、2月6日至3月3日一般公開檔期、3月16日写真集握手會。官方Chronicle把写真展列於2月3日，同期報道稱當日舉行開幕招待會、一般展覽2月6日才開放；把兩者連起來是有標示的日期調和，不改寫成確定開館日。約1,000人是媒體報告的整理券索取者，非入場人數或抽選率；150／180件展品口徑保留來源差異。免費展覽只減少門票成本，不減交通／工時／上課成本。ORICON握手會只由搜尋索引摘錄支持，原頁cache miss，資格、購買要求、票務、名單與玩家結果均unknown。成員未具名，新增0個個人候選／身份／人年／日期presence；提供遠方、輪班、上課、低預算、只讀新聞、延後去展覽或略過分支。全部research-only，runtime／存檔／replay／凍結v0.11不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S01',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2086',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2087',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2088',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2089',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2205',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2206',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2207',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2208',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-jump-and-cry-opening-reception',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-jump-and-cry-public-gallery-schedule',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-jump-and-cry-photo-book-handshake',
    'docs/research/akb-2007-jump-and-cry-gallery-h517.md',
  ],
  research_status: 'H517 adds 4 sources, 4 claims and 3 group-event records for one linked public-media arc; 0 member candidates, identities, member-years or date-presence facts; 1 research-matrix row; runtime acceptance gap.',
};

if (matrix.rows.some((row) => row.id === 'H517')) throw new Error('H517 matrix row already exists; inspect current state before continuing.');
appendUnique(sources, newSources, 'id', 'source ID');
appendUnique(claims, newClaims, 'id', 'claim ID');
appendUnique(events, newEvents, 'id', 'group-event ID');
matrix.rows.push(newMatrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.latest_research_batch = 'H517';
summary.latest_batch_runtime_changed = false;
summary.h517_sources_added = newSources.length;
summary.h517_claims_added = newClaims.length;
summary.h517_group_events_added = newEvents.length;
summary.h517_member_event_candidates_added = 0;
summary.h517_member_years_added = 0;
summary.h517_date_evidence_facts_added = 0;
summary.h517_matrix_rows_added = 1;
summary.h517_runtime_changed = false;
summary.h517_validated = false;
summary.h517_validation_scope = 'Research-data integrity and frozen-version checks only; not simulation or browser playthrough.';

writeJson(sourcesPath, sources);
writeJson(claimsPath, claims);
writeJson(eventsPath, events);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);

console.log(JSON.stringify({
  backup,
  sources_added: newSources.length,
  claims_added: newClaims.length,
  group_events_added: newEvents.length,
  member_events_added: 0,
  date_presence_added: 0,
  matrix_rows: matrix.counts.rows,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
}, null, 2));
