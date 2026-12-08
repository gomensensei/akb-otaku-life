import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const sourceRows = [
  {
    id: 'AKB15-S943',
    title: 'AKB48官方唱片目錄：《Beginner》Type A產品與發售資料',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=27',
    published_at: '2010-10-27',
    publication_date_status: 'Official product catalog displays RELEASE: 2010.10.27; page publication timestamp is not displayed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_catalogued_single_release_and_product_edition',
    observed_via: 'Official AKB48 discography page identifies Beginner as an 18th single released 2010-10-27. One Type A product title specifies a first-production-limited edition containing an event participation ticket; its catalog lists CD+DVD at 1,524円 plus tax and includes multiple center-formation video versions. This documents one product listing, not the date/rules of any ticketed event, local stock, player purchase, or access.',
    content_sensitivity: 'public product metadata; no fan or member reaction inferred',
    rights_status: 'metadata_and_brief_titles_only; no music video, article, image, or audio mirrored',
    claims: ['AKB15-C940'],
  },
  {
    id: 'AKB15-S944',
    title: 'ORICON：〈Beginner〉首週榜單與當時女性團體最高初動報道',
    url: 'https://www.oricon.co.jp/news/81633/',
    published_at: '2010-11-02',
    publication_date_status: 'Contemporaneous ORICON article published 2010-11-02 04:00; refers to the weekly ranking dated 2010-11-08.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_oricon_weekly_chart_report',
    observed_via: 'ORICON reports 827,000 first-week copies for the 2010-10-27 release, debuting at No. 1 in the weekly singles chart dated November 8. It described the figure as a then-record for a female group and mentioned event-participation tickets as part of the release sales approach. This is chart reporting and contemporary framing, not a measure of unique listeners, buyers, fans, later cumulative sales, or a proven single cause of sales.',
    content_sensitivity: 'public chart result and contemporary trade-press description',
    rights_status: 'metadata_and_short_paraphrase_only; no article text or chart image mirrored',
    claims: ['AKB15-C941'],
  },
  {
    id: 'AKB15-S945',
    title: 'MANTANWEB：〈Beginner〉於2011年1月達ORICON累計100萬1,000枚',
    url: 'https://mantan-web.jp/article/20110124dog00m200059000c.html',
    published_at: '2011-01-25',
    publication_date_status: 'Contemporaneous MANTANWEB report published 2011-01-25 04:00; describes the ranking announced that day and dated January 31.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_report_of_oricon_cumulative_weekly_chart',
    observed_via: 'MANTAN reports that the ORICON weekly singles ranking dated 2011-01-31 added 6,000 copies, taking Beginner to a reported cumulative 1,001,000 and AKB48’s first single million according to that chart. This is an ORICON cumulative chart milestone reported in January 2011, not the 2010 opening-week total or RIAJ net-shipment certification.',
    content_sensitivity: 'public chart result only',
    rights_status: 'metadata_and_short_paraphrase_only; no article text or image mirrored',
    claims: ['AKB15-C942'],
  },
  {
    id: 'AKB15-S946',
    title: '日本レコード協会《日本のレコード産業2011》：2010年ミリオン認定作品',
    url: 'https://www.riaj.or.jp/f/pdf/issue/industry/RIAJ2011.pdf',
    published_at: null,
    publication_date_status: 'Official 2011 yearbook edition; exact public release date is not shown on the inspected page.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_industry_yearbook_certification_listing',
    observed_via: 'RIAJ Yearbook 2011, page 20, section 27 「2010年ミリオン認定作品」 lists Beginner / AKB48 / 2010.10.27 / キングレコード among certified million works. The annual listing records a certification-year category and release metadata; it does not provide Beginner’s exact certification day or exact certified unit count.',
    content_sensitivity: 'official certification reference data',
    rights_status: 'metadata_and_paraphrase_only; no PDF page image mirrored',
    claims: ['AKB15-C943'],
  },
  {
    id: 'AKB15-S947',
    title: '日本レコード協會：Gold Disc認證口徑與淨出貨基準',
    url: 'https://www.riaj.or.jp/data/gd/',
    published_at: null,
    publication_date_status: 'Official explanatory page; inspected current criteria page, publication/update timestamp is not displayed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_certification_method_and_threshold_explanation',
    observed_via: 'RIAJ explains that eligible works released from 1989-01-21 receive Gold Disc certifications when cumulative net shipments since release reach a threshold, based on applications from member companies; the current domestic single Million threshold shown is 1,000,000. Use this to distinguish certification methodology from ORICON’s weekly cumulative chart; the page does not give a separate Beginner audit ledger or exact historical certification date.',
    content_sensitivity: 'official certification-method metadata',
    rights_status: 'metadata_and_paraphrase_only; no page image mirrored',
    claims: ['AKB15-C943'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C940',
    claim: 'AKB48官方唱片目錄列《Beginner》為第18張單曲，發售日2010-10-27；Type A其中一個初回生產限定版名稱標明附活動參加券，CD+DVD標價為1,524円另加稅。此頁未交代該券所對應活動的日期、申請／入場規則或各地存貨，也不證明玩家購買或能參加。',
    source_ids: ['AKB15-S943'],
    event_date: '2010-10-27',
    known_since: '2010-10-27',
    date_precision: 'Official product catalog release date; no local retail stock or ticket event date inferred.',
    verification_status: 'verified_official_release_and_one_product_listing; ticket_event_access_unknown',
    claim_type: 'BEGINNER_OFFICIAL_RELEASE_AND_TICKET_BUNDLED_EDITION',
    module: 'GROUP_SONG_RELEASE_AND_OPTIONAL_PRODUCT_ACCESS',
    sensitivity: 'public_release_and_product_metadata',
    rights_status: 'metadata_and_brief_titles_only',
    content_review_status: 'Do not infer the linked event date, eligibility, local stock, purchase, attendance, or fan commitment from the catalog title.',
  },
  {
    id: 'AKB15-C941',
    claim: 'ORICON於2010-11-02報道《Beginner》發售首週約82.7萬枚，登上11月8日付週間單曲榜首，並稱為當時女性團體最高初週紀錄；同文提及附握手會參加券等銷售做法。這是當時ORICON榜單及報道的口徑，不等於獨立買家、人數、粉絲度或後續累計銷量；報道亦不能單獨證明某一銷售措施造成全部銷量。',
    source_ids: ['AKB15-S944'],
    event_date: '2010-11-02',
    known_since: '2010-11-02',
    date_precision: 'Article publication date is 2010-11-02; the reported chart is the weekly chart dated 2010-11-08.',
    verification_status: 'verified_contemporaneous_oricon_opening_week_chart_report; units_and_unique_buyer_count_not_inferred',
    claim_type: 'BEGINNER_ORICON_FIRST_WEEK_827000',
    module: 'GROUP_CHART_NEWS_AND_SONG_MEMORY',
    sensitivity: 'public_chart_and_contemporary_sales_context',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Treat “highest female-group opening week” as the contemporary article’s framing; do not equate copies with individual fans, listenership, or causation.',
  },
  {
    id: 'AKB15-C942',
    claim: 'MANTAN於2011-01-25報道ORICON 1月31日付週間榜中《Beginner》該週增加6,000枚，累計達100萬1,000枚，並稱為AKB48首次單曲百萬。這是2011年公布的ORICON累計榜里程碑，不能回填成2010年首週數字或RIAJ淨出貨認證。',
    source_ids: ['AKB15-S945'],
    event_date: '2011-01-25',
    known_since: '2011-01-25',
    date_precision: 'MANTAN publication/report date is 2011-01-25; reported chart issue is dated 2011-01-31.',
    verification_status: 'verified_contemporaneous_report_of_oricon_cumulative_chart_threshold',
    claim_type: 'BEGINNER_ORICON_CUMULATIVE_1001000_JANUARY_2011',
    module: 'DELAYED_GROUP_SALES_MILESTONE_AND_RETROSPECTIVE_MEMORY',
    sensitivity: 'public_cumulative_chart_result',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Keep the 2011 chart date visible; do not rewrite the player as having known the milestone on release day.',
  },
  {
    id: 'AKB15-C943',
    claim: 'RIAJ《日本のレコード産業2011》第20頁「2010年ミリオン認定作品」列有AKB48《Beginner》（發售日2010-10-27）。RIAJ官方說明其Gold Disc認證按發售日起累計淨出貨量達門檻、由會員公司申請，現列日本單曲Million門檻為100萬枚。此年度認定列與ORICON零售榜累計是不同統計口徑；可確認它列入2010年度名單，但沒有Beginner的精確認證日、認證實數或逐批出貨紀錄。',
    source_ids: ['AKB15-S946', 'AKB15-S947'],
    event_date: '2010',
    known_since: '2011',
    date_precision: 'RIAJ annual listing assigns certification to 2010 and appears in the 2011 yearbook; exact certification/publication day is not shown.',
    verification_status: 'verified_official_2010_certified_million_listing_and_riaj_net_shipment_method; exact_date_and_units_unknown',
    claim_type: 'BEGINNER_RIAJ_2010_MILLION_SHIPMENT_CERTIFICATION',
    module: 'GROUP_CERTIFICATION_AND_METRIC_DISTINCTION',
    sensitivity: 'official_annual_certification_reference',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Do not substitute the RIAJ shipment certification for ORICON’s first-week or cumulative retail-chart figures; certification-year listing is not an exact crossing timestamp.',
  },
];

const groupEventRows = [
  {
    id: 'akb-2010-beginner-single-release',
    generation: null,
    group_relation: 'AKB48 18th single release and optional physical-product route.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-10-27',
    known_since: '2010-10-27',
    kind: 'official_single_release_with_ticket_bundled_edition',
    source_ids: ['AKB15-S943'],
    claim_ids: ['AKB15-C940'],
    verification_status: 'official_discography_catalog_confirms_release_date_and_one_product_edition; ticket_event_rules_and_local_availability_unknown',
    actual_attendance: 'not_applicable; a product release is not evidence that a player purchased a disc or entered an event.',
    playability: 'research_only; a character who already encountered the song at the 2010-10-09 Tokyo Aki Matsuri may recognize it, while others may first hear of the release later or never. Purchase, borrowing, and skipping remain optional; the ticket edition does not guarantee an event place.',
    related_event_ids: ['akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut'],
    scope_note: 'The official catalog verifies one Type A CD+DVD edition with an event-participation ticket in its title and a listed pre-tax price. It does not identify the ticket event date, entry rules, local store inventory, overseas distribution, or player access.',
  },
  {
    id: 'akb-2010-beginner-oricon-first-week-report',
    generation: null,
    group_relation: 'AKB48 single chart announcement and contemporary media framing.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-11-02',
    known_since: '2010-11-02',
    kind: 'contemporaneous_oricon_first_week_ranking_report',
    source_ids: ['AKB15-S944'],
    claim_ids: ['AKB15-C941'],
    verification_status: 'contemporaneous_ORICON_report; figure is first-week chart copies and contemporary record framing',
    actual_attendance: 'not_applicable; chart news is not proof of player purchase, attendance, or awareness.',
    playability: 'research_only; the chart headline may reach a student, worker, family, or overseas fan through their own available media or conversation; it may also be missed. No fan-level increase follows automatically from a chart position.',
    related_event_ids: ['akb-2010-beginner-single-release'],
    scope_note: 'Use 827,000 as the reported first-week ORICON figure (weekly chart dated 2010-11-08), not as cumulative total, unique people, or a count of members/fans. ORICON’s “highest female-group opening week” is contemporary framing.',
  },
  {
    id: 'akb-2010-beginner-riaj-million-certification',
    generation: null,
    group_relation: 'RIAJ annual certified-million reference listing for the 2010 certification year.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2010',
    known_since: '2011',
    kind: 'riaj_annual_certified_million_seller_listing',
    source_ids: ['AKB15-S946', 'AKB15-S947'],
    claim_ids: ['AKB15-C943'],
    verification_status: 'RIAJ yearbook includes Beginner in the 2010 million-certification listing; method is cumulative net shipments; exact certification day and unit ledger unknown',
    actual_attendance: 'not_applicable; annual certification reference, not a live event or a purchase receipt.',
    playability: 'research_only; the annual certification can be encountered later as an industry metric or press recap. Do not force a 2010 player to know an undated certification moment.',
    related_event_ids: ['akb-2010-beginner-single-release', 'akb-2011-beginner-oricon-cumulative-million-report'],
    scope_note: 'RIAJ’s 2010 certification-year label is retained; the 2011 yearbook is the inspected source. This is based on net shipments and is distinct from the ORICON retail-chart sequence. No exact crossing day or shipment number is inferred.',
  },
  {
    id: 'akb-2011-beginner-oricon-cumulative-million-report',
    generation: null,
    group_relation: 'AKB48 single delayed cumulative ORICON chart milestone.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2011-01-25',
    known_since: '2011-01-25',
    kind: 'contemporaneous_oricon_cumulative_million_report',
    source_ids: ['AKB15-S945'],
    claim_ids: ['AKB15-C942'],
    verification_status: 'MANTAN contemporaneous report of the ORICON weekly chart dated 2011-01-31; 1,001,000 reported cumulative copies',
    actual_attendance: 'not_applicable; chart milestone does not prove an individual player bought, heard, or followed the single.',
    playability: 'research_only; a person may notice the later report after months of ordinary life, compare it with the earlier first-week headline, or learn the history years later; no mandatory purchase, triumph, disappointment, or fan-score change.',
    related_event_ids: ['akb-2010-beginner-single-release', 'akb-2010-beginner-oricon-first-week-report', 'akb-2010-beginner-riaj-million-certification'],
    scope_note: 'The article says 6,000 copies were added in that chart week and cumulative sales reached 1,001,000; this is a dated ORICON chart report, not the 2010 first-week count or the RIAJ shipment certification.',
  },
];

const historyRow = {
  id: 'H182',
  subject: '〈Beginner〉：發售、首週榜、出貨認證與翌年ORICON累計百萬',
  year_range: '2010–2011',
  claim_ids: claimRows.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'The official AKB48 catalog dates the 18th single release to 2010-10-27 and lists a ticket-bundled Type A edition. ORICON reported 827,000 first-week copies on 2010-11-02 for the November 8 chart. RIAJ’s 2011 yearbook lists Beginner among works certified million in the 2010 certification year; RIAJ defines this certification by cumulative net shipments. MANTAN later reported the ORICON chart cumulative reaching 1,001,000 on 2011-01-25. These are different milestones and statistical systems; exact RIAJ certification date/units and individual exposure remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official 2010-10-27 release, ORICON first-week 827,000 report (published 2010-11-02; chart dated 2010-11-08), RIAJ 2010 certification-year listing (net shipments; exact date/units unknown), and ORICON cumulative 1,001,000 report (published 2011-01-25; chart dated 2011-01-31) as separate facts. Do not turn any metric into unique listeners, purchasers, fans, or proof of universal popularity. The product catalog’s event-ticket edition does not establish event date, eligibility, entry, local stock, overseas access, or player purchase. The 2010-10-09 first-performance event can provide a prior memory only if the player actually encountered it; later fans may discover the song through the sourced chart history without being backdated as witnesses. Allow purchase, one edition, borrowing where actually available, following news, spending on another life need, no interest, skipping, and later rediscovery; no route requires spending or produces private member affection. All encounter writing remains research-only until connected to runtime/save/replay and played.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...groupEventRows.map((row) => `${pack}/events.json#${row.id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut',
    'docs/research/akb-2010-beginner-release-sales-certification-h182.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research and original encounter design only. No runtime, save, replay, chart-awareness, product-access model, or player route is implemented or played.',
};

const expectedCounts = { sources: 942, claims: 939, events: 759, memberEvents: 2875 };
if (sources.length !== expectedCounts.sources || claims.length !== expectedCounts.claims || events.length !== expectedCounts.events || memberEvents.length !== expectedCounts.memberEvents) throw new Error('H182 base counts changed; re-audit before applying');
if (historyMatrix.rows.some((row) => row.id === 'H182')) throw new Error('H182 already exists; refusing to duplicate the research batch');
if (sourceRows.some((row) => sources.some((existing) => existing.id === row.id))) throw new Error('H182 source IDs already exist');
if (claimRows.some((row) => claims.some((existing) => existing.id === row.id))) throw new Error('H182 claim IDs already exist');
if (groupEventRows.some((row) => events.some((existing) => existing.id === row.id))) throw new Error('H182 group-event IDs already exist');

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...groupEventRows);
historyMatrix.rows.push(historyRow);
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.id !== 'H19').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({
  batch: 'H182',
  sourcesAdded: sourceRows.length,
  claimsAdded: claimRows.length,
  groupEventsAdded: groupEventRows.length,
  memberEventCandidatesAdded: 0,
  distinctMemberYearsAdded: 0,
  metricsSeparated: ['ORICON first-week 827,000', 'RIAJ 2010 certified net-shipment listing', 'ORICON cumulative 1,001,000 reported in 2011'],
  totalSources: sources.length,
  totalClaims: claims.length,
  totalGroupEvents: events.length,
  totalMemberEventCandidates: memberEvents.length,
  historyMatrixRows: historyMatrix.counts.rows,
  historyMatrixChecks: historyMatrix.counts.checks,
}, null, 2));
