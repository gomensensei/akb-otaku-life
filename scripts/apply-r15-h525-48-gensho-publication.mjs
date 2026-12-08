import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H525-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};
for (const relative of Object.values(paths)) {
  if (!readFileSync(resolve(backup, relative.replaceAll('/', '__')))) throw new Error(`Missing H525 pre-apply backup for ${relative}`);
}
const read = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const write = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendUnique = (array, item, key, label) => {
  if (array.some((row) => row[key] === item[key])) throw new Error(`Duplicate ${label}: ${item[key]}`);
  array.push(item);
};

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const matrix = read(paths.matrix);
const summary = read(paths.summary);
if (summary.latest_research_batch !== 'H524' || sources.length !== 2096 || claims.length !== 2216 || events.length !== 1572 || matrix.counts.rows !== 509 || matrix.counts.checks !== 508 || matrix.counts.gap !== 491) {
  throw new Error('Unexpected H525 pre-apply baseline; inspect current state before applying.');
}
const eventId = 'akb-2007-48-gensho-book-publication';
if (events.some((row) => row.id === eventId) || claims.some((row) => row.id === 'AKB15-C2225')) throw new Error('Possible duplicate H525 book record exists.');

const sourceRecords = [
  {
    id: 'AKB15-S2101',
    title: 'ワニブックス営業部便り ON LINE：『48現象』書籍名と2007年商品表記',
    url: 'https://www.wani.co.jp/shoten/letter.php',
    published_at: null,
    publication_date_status: 'The captured official publisher page does not expose a precise date for this particular entry.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened. The publisher sales-department page includes 『48現象 極限アイドルプロジェクトＡＫＢ４８の真実』 in a ranked list for a handled online bookstore and calls it a 2007 product. The displayed rank is limited to that reported retailer/list, not market-wide sales or copies sold.',
    source_level: 'A_publisher_retroactive_product_reference',
    observed_via: 'Directly reopened 2026-11-19 at lines 1178–1189. The page does not establish the publication day, sales volume, market-wide rank, or audience reach.',
    content_sensitivity: 'public_group_publication_metadata',
    rights_status: 'Bibliographic metadata and concise paraphrase only; no book pages or copyrighted text copied.',
    claims: ['AKB15-C2225'],
  },
  {
    id: 'AKB15-S2102',
    title: '名古屋市図書館 OPAC：『48現象 極限アイドルプロジェクトAKB48の真実』書誌検索摘錄',
    url: 'https://www.library.city.nagoya.jp/licsxp-opac/WOpacTifTilDetailToKanRenDetailAction.do?kanrenflg=1&returnflg=&tilcodtmp=1009917056625',
    published_at: null,
    publication_date_status: 'The catalog result identifies publication month 2007.11; it does not provide a day in the captured result.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'The public-library catalog search result exposes the title, publisher ワニブックス, publication month 2007.11, 208 pages, ISBN 978-4-8470-4029-0, and contents headings for history with fan blogs, member stories, OG and production interviews, and a fan section. A direct page open returned a cache miss; use only the catalog fields and headings, not a claim about full-text contents or historical circulation.',
    source_level: 'B_public_library_catalog_search_result',
    observed_via: 'Nagoya City Library OPAC result for title code 1009917056625; search result text was retrievable on 2026-11-19, while a separate direct-page open returned cache miss.',
    content_sensitivity: 'public_group_publication_metadata',
    rights_status: 'Bibliographic metadata only.',
    claims: ['AKB15-C2225'],
  },
  {
    id: 'AKB15-S2103',
    title: '丸善ジュンク堂書店：『48現象』零售書目日級日期摘錄',
    url: 'https://www.maruzenjunkudo.co.jp/products/9784847040290',
    published_at: null,
    publication_date_status: 'Retail metadata search excerpt lists 2007-11-08; this conflicts with other examined retail metadata and is not adopted as the canonical publication day.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Search excerpt only; direct open returned cache miss. It lists 2007-11-08, retained solely to document conflicting retailer date granularity.',
    source_level: 'D_retail_catalog_search_result_date_discrepancy',
    observed_via: 'Search result lists title, Wani Books and 2007-11-08. No purchase or circulation data is inferred.',
    content_sensitivity: 'public_bibliographic_metadata',
    rights_status: 'Bibliographic metadata only.',
    claims: [],
  },
  {
    id: 'AKB15-S2104',
    title: '駿河屋：『48現象』零售書目日級日期摘錄',
    url: 'https://www.suruga-ya.jp/product/detail/BO714',
    published_at: null,
    publication_date_status: 'Retail metadata search excerpt lists 2007-11-09; this conflicts with other examined retail metadata and is not adopted as the canonical publication day.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Search excerpt only; direct full page not reviewed. It lists 2007-11-09, retained solely to document conflicting retailer date granularity.',
    source_level: 'D_retail_catalog_search_result_date_discrepancy',
    observed_via: 'Search result lists title, Wani Books and 2007-11-09. No purchase, inventory completeness or sales data is inferred.',
    content_sensitivity: 'public_bibliographic_metadata',
    rights_status: 'Bibliographic metadata only.',
    claims: [],
  },
  {
    id: 'AKB15-S2105',
    title: 'Tower Records：『48現象』零售書目日級日期摘錄',
    url: 'https://store.shopping.yahoo.co.jp/tower/2350196.html',
    published_at: null,
    publication_date_status: 'Retail metadata search excerpt lists 2007-11-15; this conflicts with other examined retail metadata and is not adopted as the canonical publication day.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Search result lists 2007-11-15; retained solely to document conflicting retailer date granularity. No sales, stock or audience inference is made.',
    source_level: 'D_retail_catalog_search_result_date_discrepancy',
    observed_via: 'Search result lists the Wani Books title, ISBN and 2007-11-15. No sales volume or market rank is inferred.',
    content_sensitivity: 'public_bibliographic_metadata',
    rights_status: 'Bibliographic metadata only.',
    claims: [],
  },
  {
    id: 'AKB15-S2106',
    title: 'ネットオフ：『48現象』零售書目日級日期摘錄',
    url: 'https://www.netoff.co.jp/detail/0010542360/',
    published_at: null,
    publication_date_status: 'NetOff product detail page lists 2007-11-01; this conflicts with other examined retailer catalog dates and is not adopted as the canonical publication day.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened on 2026-11-19. The current NetOff product detail page lists ISBN 9784847040290 and 2007-11-01, but this retailer field conflicts with other catalog dates and does not establish the canonical first-sale day.',
    source_level: 'D_retail_catalog_search_result_date_discrepancy',
    observed_via: 'Directly opened NetOff product detail page; the displayed release field is 2007-11-01. Retained as retailer metadata discrepancy only.',
    content_sensitivity: 'public_bibliographic_metadata',
    rights_status: 'Bibliographic metadata only.',
    claims: [],
  },
];
const claim = {
  id: 'AKB15-C2225',
  claim: '名古屋市圖書館 OPAC 書目將《48現象 極限アイドルプロジェクトAKB48の真実》列為ワニブックス於2007年11月出版，書目為208頁並列出歷史／粉絲blog、成員篇、OG與製作人訪談、fan篇等目次標題；ワニブックス官方營業部網頁亦把此書列入其所負責網店的一份銷售排名，並稱其為2007年商品。這只支持書目月份、目次標籤與出版社回述，不證明實際篇章內容、總銷量、市場整體排名、當年普遍知名度、所有粉絲的評價或任何成員個人參與。檢視到的零售書目日期互異（2007-11-01、11-08、11-09、11-15）；本資料採圖書館書目月份，不推定確切出版日。',
  source_ids: sourceRecords.map((row) => row.id),
  event_date: '2007-11',
  known_since: null,
  date_precision: 'Nagoya City Library catalog search excerpt gives publication month 2007.11; publisher identifies it as a 2007 product. Retail search snippets disagree on a day, so no exact day is adopted.',
  verification_status: 'Bibliographic month is supported by a public library catalog search excerpt and the publisher’s own retrospective product reference; exact release day and audience reach remain unresolved.',
  claim_type: 'AKB48_GROUP_BOOK_PUBLICATION_BIBLIOGRAPHIC_RECORD',
  module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'public_group_publication_metadata',
  rights_status: 'Title and bibliographic metadata only; no copyrighted book passages or images copied.',
  content_review_status: 'Do not label this book fan-made, assert copies sold or general fan reception, or assign it to named members without direct evidence. Keep day-level retailer metadata unresolved.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-11',
  known_since: null,
  kind: 'group_media_publication_bibliographic_record',
  source_ids: ['AKB15-S2101', 'AKB15-S2102'],
  claim_ids: ['AKB15-C2225'],
  verification_status: 'The library search excerpt catalogs the title in 2007-11 and the publisher calls it a 2007 product. Exact publication day, print run, sales volume, reader access and audience reach are not established.',
  actual_attendance: 'Not an attendance event. The record supports a 2007-11 publication listing only; no number of copies sold, borrowed, read or discussed is known.',
  event_access: 'Retail and library availability in a particular player’s town or country, price, stock, borrowing eligibility, shipping and translated editions are unknown.',
  playability: 'research_only; possible fictional routes include noticing the title in a nearby bookshop, borrowing it if a local library stocks a copy, hearing about it from a friend, postponing until later, or never encountering it. These routes and character reactions are design possibilities, not documented 2007 audience outcomes; no member-specific interaction or runtime behavior is implemented.',
  scope_note: 'One group-level publication topic. Do not infer that the book was fan-authored, that a named member participated, that its publisher ranking represents the whole market, or that all fans read or praised it. Exact publication day is unresolved.',
};
const matrixRow = {
  id: 'H525',
  subject: '《48現象 極限アイドルプロジェクトAKB48の真実》出版書目與日級日期不確定性',
  year_range: 'Publication month listed as 2007-11; publisher separately calls it a 2007 product',
  claim_ids: ['AKB15-C2225'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '名古屋市圖書館目錄搜尋摘錄與ワニブックス官方營業部頁支持《48現象》作為AKB48團體出版物及2007年產品；圖書館記錄只確定2007年11月。商業目錄日級資訊互異，故不規定日期；不推定銷量、普遍知名度、粉絲共識、個人閱讀或成員參與。個人書店／圖書館接觸路徑屬玩法研究，未接runtime、存檔、replay或凍結v0.11。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2101',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2102',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2103–S2106',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2225',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2007-48-gensho-book-publication-h525.md',
  ],
  research_status: 'Group-level publication record supported by a library catalog excerpt and publisher page. Exact release day, reach, readership and member-specific contribution remain unknown; gameplay remains research-only.',
};

for (const source of sourceRecords) appendUnique(sources, source, 'id', 'source ID');
appendUnique(claims, claim, 'id', 'claim ID');
appendUnique(events, event, 'id', 'group event ID');
if (matrix.rows.some((row) => row.id === 'H525')) throw new Error('Duplicate H525 matrix row.');
matrix.rows.push(matrixRow);
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

Object.assign(summary, {
  date: '2026-11-19',
  latest_research_batch: 'H525',
  latest_research_batch_date: '2026-11-19',
  latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H525 records the bibliographic month of the 2007 AKB48 book 『48現象』 using a Nagoya City Library catalog excerpt and Wani Books’ retrospective product reference. Four retailer search results disagree on the exact November day, so the canonical record stays month-precision. This is one group-level media topic with no member attribution or runtime effect.',
  latest_research_batch_counts: { sources: 6, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 6,
  latest_batch_sources_reused: 0,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0,
  latest_batch_member_event_candidates_count: 0,
  latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  latest_batch_member_year_names: [],
  latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [],
  latest_batch_existing_member_topic_year_pairs: [],
  latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0,
  latest_batch_topic_counts: {},
  latest_batch_identity_records_added: 0,
  latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0,
  latest_batch_date_presence_facts_added: 0,
  latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Publisher retrospective, public-library catalog search result and four retailer search results are kept as separate source tiers; retailer day-level metadata is only a discrepancy record.',
  latest_batch_note: 'One group-level book-publication record. No member names, member-years, date-presence facts, readership statistics or runtime behavior were added.',
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: summary.member_event_candidates,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts },
  h525_sources_added: 6,
  h525_claims_added: 1,
  h525_group_events_added: 1,
  h525_member_event_candidates_added: 0,
  h525_member_years_added: 0,
  h525_date_evidence_facts_added: 0,
  h525_identity_records_added: 0,
  h525_runtime_changed: false,
  h525_validated: false,
  h525_validation_passed: null,
  h525_validation_failed: null,
  h525_validation_scope: 'R15 bibliographic source, group-publication event, temporal uncertainty and frozen-version checks; not simulation or browser playthrough',
});

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.matrix, matrix);
write(paths.summary, summary);
console.log(JSON.stringify({
  batch: 'H525',
  backup,
  additions: { sources: sourceRecords.length, claims: 1, groupEvents: 1, memberCandidates: 0, memberYears: 0, dateFacts: 0, identities: 0, runtimeChanged: false },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: summary.member_event_candidates, matrix: matrix.counts },
}, null, 2));
