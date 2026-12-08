import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H527-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', sourceInventory: 'SOURCE_INVENTORY.md',
  researchReport: 'RESEARCH_REPORT.md', codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', readme: 'README.md',
  report: 'docs/research/akb-2007-starter-kit-late-entry-dvd-and-fan-review-h527.md',
};
if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const relative of Object.values(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendUnique = (array, item, key, label) => {
  if (array.some((existing) => existing[key] === item[key])) throw new Error(`Duplicate ${label}: ${item[key]}`);
  array.push(item);
};
const sourcesPath = paths.sources, claimsPath = paths.claims, eventsPath = paths.events;
const sources = readJson(sourcesPath), claims = readJson(claimsPath), events = readJson(eventsPath);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H526' || summary.h526_validated !== true || summary.h526_validation_passed !== 533 || sources.length !== 2105 || claims.length !== 2219 || events.length !== 1575 || matrix.counts.rows !== 511 || matrix.counts.checks !== 510 || matrix.counts.gap !== 493 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error('Unexpected H527 pre-apply baseline; inspect current state before applying.');
}
const sourceIds = ['AKB15-S2110', 'AKB15-S2111'];
const claimIds = ['AKB15-C2228', 'AKB15-C2229'];
const eventIds = ['akb-2007-starter-kit-theater-archive-release', 'akb-2007-starter-kit-single-author-fan-review'];
if (sources.some((row) => sourceIds.includes(row.id)) || claims.some((row) => claimIds.includes(row.id)) || events.some((row) => eventIds.includes(row.id)) || matrix.rows.some((row) => row.id === 'H527')) {
  throw new Error('Possible duplicate H527 record exists.');
}

const newSources = [
  {
    id: 'AKB15-S2110',
    title: 'Sony Music官方唱片目錄：スターターキット「今からでも間に合うAKB48！！」',
    url: 'https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFBL-7088',
    published_at: '2007-03-21',
    publication_date_status: 'Official Sony Music discography lists the product release date as 2007.03.21.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the official product page. It lists an 8-disc DVD set, catalogue range DFBL-7088 to DFBL-7095, pre-tax price ¥28,381, release date 2007.03.21, stage-performance tracks, and promotional copy positioning it as a catch-up starter kit.',
    source_level: 'A_official_label_product_catalog',
    observed_via: 'Directly opened on 2026-11-19; page lines show 8枚組み, release date, format, price/catalogue range and promotional tagline. Product metadata only; no sales, stock, shipping or audience data.',
    content_sensitivity: 'public_group_product_metadata',
    rights_status: 'Product metadata and concise paraphrase only; no full track list or copyrighted audio/video copied.',
    claims: ['AKB15-C2228'],
  },
  {
    id: 'AKB15-S2111',
    title: 'AKB48「今からでも間に合うAKB48!!」一位作者的舊blog觀後記（Note搬移頁）',
    url: 'https://note.com/akb48_party/n/naf0741fadec0',
    published_at: null,
    publication_date_status: 'The current Note page displays 2025-08-27; its body preserves the original weblog timestamp 2007-03-22 01:19:35. The source is a migrated personal post, and the original host snapshot was not independently recovered.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the migrated Note page. One author says they bought the box in Akihabara on release day, considered roughly ¥30,000 a high hurdle for prospective newcomers, and found fixed camera/editing angles inferior to the ability to follow a preferred member at the theater. The text is one person’s view, not a general fan survey.',
    source_level: 'B_contemporaneous_fan_blog_post_migrated_to_note',
    observed_via: 'Direct page shows Note migration date 2025-08-27 and an embedded original weblog timestamp 2007-03-22 01:19:35. The author profile self-describes a long-running theater attendance history; this is not independent verification of readership or author statements.',
    content_sensitivity: 'public_fan_opinion_and_product_access; no private member relationship inferred',
    rights_status: 'Paraphrase only; no extended blog text reproduced.',
    claims: ['AKB15-C2229'],
  },
];
const newClaims = [
  {
    id: 'AKB15-C2228',
    claim: 'Sony Music官方唱片目錄列出スターターキット「今からでも間に合うAKB48！！」於2007-03-21以DVD發售，為8枚組，商品編號DFBL-7088至DFBL-7095，標示未連稅價28,381日圓；宣傳文案將商品定位為可補看AKB48的入門套裝。宣傳語不證明所有歷史都能補齊，也不證明各地域供貨、銷量、購買者組成或玩家曾取得。',
    source_ids: ['AKB15-S2110'],
    event_date: '2007-03-21',
    known_since: '2007-03-21',
    date_precision: 'Official product-catalogue release date.',
    verification_status: 'Direct official Sony Music product page lists the date, DVD format, 8-disc bundle, catalogue range, pre-tax price and promotional positioning.',
    claim_type: 'AKB48_THEATER_PERFORMANCE_STARTER_KIT_PRODUCT_RELEASE',
    module: 'GROUP_DISCOGRAPHY_AND_FAN_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_product_metadata',
    rights_status: 'Concise product metadata and paraphrase only.',
    content_review_status: 'Do not infer that promotional “catch-up” copy completes the history, or that the product was available in every region or affordable to each fan. Keep distinct from the 2007 tour-concert DVD.',
  },
  {
    id: 'AKB15-C2229',
    claim: 'Note搬移頁保留一位作者的原blog時間戳2007-03-22 01:19:35。作者自述在發售日到秋葉原購買Starter Kit，並認為約三萬日圓對考慮入坑者是高門檻；作者亦以常到劇場觀看的立場表示，固定攝影／剪接角度不如現場方便追看自己喜歡的成員。這是單一作者的個人消費與觀賞評價；原blog主機快照、普遍售價感受、商品供應、實際購買量及其他粉絲反應未核。',
    source_ids: ['AKB15-S2111'],
    event_date: '2007-03-22',
    known_since: null,
    date_precision: 'Original weblog timestamp shown within a Note page migrated in 2025; not independently verified against the original host.',
    verification_status: 'Directly readable migrated personal post; claims are attributed to one author only and are not generalized to fans.',
    claim_type: 'SINGLE_FAN_ACCOUNT_OF_STARTER_KIT_PRICE_AND_FIXED_CAMERA_TRADEOFF',
    module: 'FAN_ENTRY_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_fan_opinion_and_product_access',
    rights_status: 'Paraphrase only; no extended source text quoted.',
    content_review_status: 'Keep the blogger’s price and viewing judgments attributed; do not claim broad access barriers, quantify affordability, or assign the account to all long-term fans or newcomers.',
  },
];
const newEvents = [
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [],
    event_date: '2007-03-21', known_since: '2007-03-21',
    kind: 'official_group_theater_performance_dvd_starter_kit_release',
    source_ids: ['AKB15-S2110'], claim_ids: ['AKB15-C2228'],
    verification_status: 'Sony Music’s official catalogue lists the 8-disc DVD box, release date, catalogue range, pre-tax price and catch-up promotional framing.',
    actual_attendance: 'Not an in-person attendance event; no audience or sales count is reported in the source.',
    event_access: 'Official product listing records a DVD product and price. Regional stock, shipping, borrowing/rental options and individual purchase/access are unknown.',
    scope_note: 'Group-level theater-stage compilation, distinct from the 2007 first national-tour concert DVD. Product marketing is not proof of complete historical coverage or member-specific cast.',
    playability: 'research_only; a fictional player may encounter the catch-up product through a shop listing or peer discussion, then buy, save for it, defer or skip depending on household budget and access. Borrowing or alternative access routes are fictional branches, not documented availability; no runtime behavior is implemented.',
  },
  {
    id: eventIds[1], generation: null, member_ids: [], member_names_ja: [],
    event_date: '2007-03-22', known_since: null,
    kind: 'single_author_migrated_fan_blog_reaction_to_starter_kit',
    source_ids: ['AKB15-S2111'], claim_ids: ['AKB15-C2229'],
    verification_status: 'One Note migration page directly displays an original weblog timestamp and the author’s first-person account; original host and contemporaneous readership are not independently verified.',
    actual_attendance: 'Not an attendance event; this is one author’s personal product/viewing note.',
    event_access: 'The page is available as a Note migration in 2025, while the body preserves a 2007 timestamp. It does not establish how many people could access the original page in 2007 or whether a player read it.',
    scope_note: 'One long-time theater attendee’s view of price and fixed camera angles; do not treat as a newcomer survey or fan consensus.',
    playability: 'research_only; a fictional player might later encounter one fan’s critique and reconsider whether buying recordings is worth the cost, while other players may value an archive, prefer live theater, postpone, or ignore the post. No preference or player purchase is assumed.',
  },
];

appendUnique(sources, newSources[0], 'id', 'source ID');
appendUnique(sources, newSources[1], 'id', 'source ID');
for (const row of newClaims) appendUnique(claims, row, 'id', 'claim ID');
for (const row of newEvents) appendUnique(events, row, 'id', 'group event ID');
matrix.rows.push({
  id: 'H527',
  subject: '2007劇場公演Starter Kit「今からでも間に合うAKB48!!」與一位古參觀眾對價格／固定鏡頭的評論',
  year_range: 'Official release: 2007-03-21; migrated fan note preserves original weblog timestamp 2007-03-22 01:19:35; Note migration date 2025-08-27',
  claim_ids: claimIds,
  claim_source: claimsPath,
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Sony Music目錄確認8枚組劇場公演DVD套裝於2007-03-21發售，售價標為未連稅28,381日圓；商品宣傳稱可作入門補看，但不證明內容完整、全地域供貨或個人負擔得起。Note搬移頁保留一位作者2007-03-22時間戳，作者自述在秋葉原發售日購買並批評約三萬日圓門檻及固定攝影角度；此為單一長期劇場觀眾意見，原host與讀者數未知。與巡演DVD區分。玩家消費／延期／略過及其他取得途徑僅為虛構選項；不增加成員cast、人年、日期presence或runtime。',
  evidence: [
    `${sourcesPath}#AKB15-S2110`, `${sourcesPath}#AKB15-S2111`,
    `${claimsPath}#AKB15-C2228`, `${claimsPath}#AKB15-C2229`,
    `${eventsPath}#${eventIds[0]}`, `${eventsPath}#${eventIds[1]}`,
    'docs/research/akb-2007-starter-kit-late-entry-dvd-and-fan-review-h527.md',
  ],
  research_status: 'One official group product-release topic and one single-author fan response; no member cast or member-year added. The late-entry/gameplay branches are research-only and do not assert user access or affordability.',
  note: 'Unknown: original blog host snapshot/readership, retail stock by region, shipping, rental/borrowing availability, actual sales, and the package’s completeness for any new fan.',
});
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H527', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H527 records Sony Music’s 2007 theater-stage Starter Kit release and one migrated personal fan post about its price and fixed-camera tradeoff. The fan note preserves an original 2007 timestamp on a 2025 migration page and remains one person’s view; no complete cast, retail availability or general audience reaction is inferred.',
  latest_research_batch_counts: { sources: 2, claims: 2, group_events_added: 2, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 2, latest_batch_sources_reused: 0, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 2, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_count: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_member_year_names: [], latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0, latest_batch_topic_counts: {}, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Sony Music official Starter Kit product listing and one migrated fan blog entry with a preserved 2007 timestamp.',
  latest_batch_note: 'A group-level home-video catch-up product and one long-time theater attendee’s personal critique of price and camera framing; fictional player routes remain optional and unimplemented.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: summary.member_event_candidates,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, h527_sources_added: 2, h527_claims_added: 2,
  h527_group_events_added: 2, h527_member_event_candidates_added: 0, h527_new_member_years_added: 0,
  h527_date_evidence_facts_added: 0, h527_identity_records_added: 0, h527_runtime_changed: false,
  h527_validated: false, h527_validation_passed: null, h527_validation_failed: null,
  h527_validation_scope: 'R15 source/claim/event/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = summary.member_event_candidates;
summary.research_validation_note = 'Pending H527 designated research validator; not playable runtime validation.';
writeJson(sourcesPath, sources);
writeJson(claimsPath, claims);
writeJson(eventsPath, events);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({
  batch: 'H527', backup,
  additions: { sources: 2, claims: 2, groupEvents: 2, memberCandidates: 0, memberYears: 0, dateFacts: 0, identities: 0, runtimeChanged: false },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: summary.member_event_candidates, memberYears: summary.known_verified_member_year_records, dateFacts: summary.member_date_evidence_facts, matrix: matrix.counts },
}, null, 2));
