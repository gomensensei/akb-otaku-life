import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, { ...map.get(row.id), ...row });
  return [...map.values()];
};

const dataDir = 'data/research/2026-10-25-akb-milestones';
const sources = [
  {
    id: 'AKB15-S332',
    publication_date_status: 'Official living Chronicle index; the initial batch direct retrieval returned HTTP 503, and this 2026-10-26 direct request returned HTTP 404. Search-index text still exposes the 2008-03-01 entries; original page update/publication time is unknown.',
    source_level: 'A_official_retrospective_chronicle_indexed_text_direct_page_unavailable',
    observed_via: 'The official AKB48 Chronicle search-index text for 2008 lists 2008-03-01 as the first day of Team B 3rd「パジャマドライブ」and separately says theater ticket purchase changed to advance email application that day. The earlier direct retrieval returned HTTP 503 and the current direct request returned HTTP 404; the full page and its publication/update date remain unavailable. The Chronicle does not name that day’s lineup.',
  },
  {
    id: 'AKB15-S561',
    title: 'AKB48 Official Blog：劇場チケット購入応募方法（メール事前応募の各枠）',
    url: 'https://ameblo.jp/akihabara48/entry-10075126991.html',
    published_at: '2008-02-24T13:00:00+09:00',
    publication_date_status: 'AKB48 Official Blog search result displays 2008-02-24 13:00 JST. The directly opened page exposes the procedure body but not its timestamp in the extracted content; it uses July 30 as an example date, so a later template/content update cannot be excluded.',
    retrieved_at: '2026-10-26',
    source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'The directly opened official application guide describes email applications and lottery selection with separate fan-club, remote-resident, family/couple, women/elementary-school/junior-high-school and general routes. It states a 10-ticket reserved block for each of the remote, family/couple and women/school-age categories, different relative application windows, and identity/address/student-document checks. Because the page body uses July 30 as its example despite the indexed Feb. 24 timestamp, it documents an official procedure page but does not prove that every listed quota and detail applied unchanged to the Mar. 1 Team B opening or every show. No draw odds or successful player access are established.',
    content_sensitivity: 'official_public_ticket_procedure; exact validity for the 2008-03-01 opening is uncertain; no applicant data stored',
    claims: ['AKB15-C549'],
  },
  {
    id: 'AKB15-S562',
    title: 'AKB48官方Discography：Team B 3rd Stage「パジャマドライブ」DVD',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=98&po=1',
    published_at: null,
    publication_date_status: 'The official catalogue directly lists RELEASE: 2009.04.04; original page publication/update timestamp is not displayed.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_archive_directly_accessed',
    observed_via: 'The official discography page lists the Team B 3rd Stage「パジャマドライブ」performance DVD release as 2009-04-04, identifies it as Team B’s first original stage, and lists a 70-minute recording and 3,800 yen plus tax. This proves a later official recording release, not that any fan owned, purchased, borrowed or watched it.',
    content_sensitivity: 'official_product_metadata_only; no video or artwork mirrored',
    claims: ['AKB15-C550'],
  },
];

const claims = [
  {
    id: 'AKB15-C322',
    claim: 'AKB48官方Chronicle的2008年度搜尋索引列出2008-03-01為Team B 3rd「パジャマドライブ」公演初日，並列出劇場票改為事前電郵申請。官方直頁先前回應503、本輪直接請求回應404；索引文字仍可見，原頁更新時間和當年玩家可知時間未知。官方條目沒有列該場具名演出名單。',
    verification_status: 'verified_official_indexed_chronology_text; prior direct retrieval HTTP 503 and current direct request HTTP 404; no named lineup in indexed entry',
    date_precision: 'Official living chronology index gives the event date; direct page unavailable in two retrieval attempts; original page publication/update and player knowledge dates unknown.',
  },
  {
    id: 'AKB15-C549',
    claim: 'AKB48 Official Blog的「劇場チケット購入 応募方法」頁面（搜尋索引顯示2008-02-24 13:00 JST）記載以電郵申請並抽選，另有遠方（關東一都六縣外）、家庭／情侶、女性及小中學生等枠；頁面稱上述三類各預留10張座席，並列出相對申請期限與身份／住址／學生證明要求。AKB官方Chronicle另把2008-03-01列為劇場票改為事前電郵申請之日。由於応募方法頁的例子日期仍寫7月30日，雖頁面索引日期在首演前，不能確認所有名額與細節當日仍適用於Team B首演或所有公演；不推實際抽選率、玩家中選或入場。',
    source_ids: ['AKB15-S561', 'AKB15-S332', 'AKB15-S333'],
    event_date: '2008-03-01',
    known_since: '2008-02-24',
    date_precision: 'The application guide is indexed as published Feb. 24, 2008; the official Chronicle index dates the general move to prior email application to Mar. 1. The guide uses July 30 examples, leaving its exact revision and validity for the opening-day show uncertain.',
    verification_status: 'directly accessed official ticket-procedure page plus official Chronicle indexed entry and same-day attendee report; broad email/lottery route corroborated, exact opening-day quotas and category terms not independently confirmed',
    scope: '可記錄玩家若及時得知並符合條件，可能研究官方電郵申請、時間窗、證件、遠方／家庭／女性與學齡枠，再受班表、交通、家庭安排及資源影響是否申請；實際中選率、名額當日適用性、入場與玩家收訊未知。未核對前不把10席當本場已證實名額，也不把落選當粉絲度懲罰。',
  },
  {
    id: 'AKB15-C550',
    claim: 'AKB48官方Discography直接列Team B 3rd Stage「パジャマドライブ」公演DVD於2009-04-04發售，標示收錄70分鐘及價格3,800円加稅。這提供一個史實支持的較後期媒體接觸機會，但不證明任何玩家購買、借到、看過或當時仍能取得商品。',
    source_ids: ['AKB15-S562'],
    event_date: '2009-04-04',
    known_since: '2009-04-04',
    date_precision: 'Current official discography directly lists the release date; original catalogue page publication time is unknown.',
    verification_status: 'directly accessed official product catalogue metadata',
    scope: '可作2009年後的自選回顧入口；實際購買、借閱、播放設備、庫存與接觸皆由玩家條件及選擇決定。沒有回填為2008年首演親歷，亦不增加成員人年題材。',
  },
];

const ticketEvent = {
  id: 'akb-2008-team-b-theater-ticket-email-application-transition',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-03-01',
  known_since: '2008-02-24',
  kind: 'theater_ticket_email_application_and_category_guide',
  source_ids: ['AKB15-S332', 'AKB15-S333', 'AKB15-S561'],
  claim_ids: ['AKB15-C322', 'AKB15-C549'],
  verification_status: 'official chronology indexes the Mar. 1 move to advance email applications; the Feb. 24 official method page describes lottery and category routes; the same-night witness confirms a lottery and changed reserved-seat positions, but not exact quotas for this show',
  actual_attendance: 'not_applicable_to_player; rules and one attendee’s draw do not establish the player’s application, eligibility, draw result or entry',
  scope_note: 'This is a group-level access-policy topic, separate from the B3 performance itself. The indexed official guide lists 10 places each for remote, family/couple and women/school-age categories, but its July 30 example leaves exact date validity uncertain; preserve this as a dated guide, not a guaranteed Mar. 1 entitlement or universal rule. No odds or ticket availability inferred.',
  playability: 'research_only; optional conditional player branches, no ticket engine or runtime change',
};

const dvdEvent = {
  id: 'akb-2009-team-b-pajama-drive-performance-dvd-release',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2009-04-04',
  known_since: '2009-04-04',
  kind: 'official_stage_recording_dvd_release',
  source_ids: ['AKB15-S562'],
  claim_ids: ['AKB15-C550'],
  verification_status: 'direct official catalogue release metadata',
  actual_attendance: 'not_applicable_to_player; a product release does not prove any individual purchase or viewing',
  scope_note: 'A later group-level media re-entry route for a player who chooses and can access the DVD. Do not make it automatic, infer stock or ownership, or rewrite an absent player as a 2008 witness.',
  playability: 'research_only; no purchase or playback state added to runtime',
};

const packSources = upsert(read(`${dataDir}/sources.json`), sources);
const packClaims = upsert(read(`${dataDir}/claims.json`), claims);
const packEvents = upsert(read(`${dataDir}/events.json`), [ticketEvent, dvdEvent]);
write(`${dataDir}/sources.json`, packSources);
write(`${dataDir}/claims.json`, packClaims);
write(`${dataDir}/events.json`, packEvents);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = matrix.rows.find((item) => item.id === 'H34');
if (!row) throw new Error('H34 row missing; refusing to invent a replacement row');
row.year_range = '2008';
row.claim_ids = ['AKB15-C322', 'AKB15-C323'];
row.acceptance_contract = '官方Chronicle索引文字支持2008-03-01初日與票務變更條目，直頁本輪503；同期觀覽者報告逐名記錄當晚16名Team B演出者。只建立單日活動存在切片，不能推全期名單、其他場次出席、6名未具名研究生或普遍票務資格。佐伯美香的探索名冊期別衝突須維持身份待核、不計年度覆蓋。玩家因年齡、工作、地理、家庭或預算而到場／未能到場的分支仍屬設計推演，未接runtime或browser驗收。';
delete row.research_status;
delete row.evidence;

const accessRow = {
  id: 'H97',
  title: '2008 Team B劇場抽選指南與《パジャマドライブ》DVD後續接觸',
  year_range: '2008–2009',
  claim_ids: ['AKB15-C549', 'AKB15-C550'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'An official Feb. 24, 2008 ticket-method page describes advance email lottery and separate eligibility routes; because its example date is July 30, the exact quotas and terms for the Mar. 1 opening remain uncertain. The official catalogue lists the Team B 3rd Stage DVD release on 2009-04-04. Neither source establishes player access, attendance, purchase or viewing.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official ticket guide as a conditional access reference: do not promise the listed seat counts, categories, deadlines or eligibility applied unchanged to the Mar. 1 opening, and infer no odds or player admission. The 2009-04-04 DVD is an optional later re-contact route only; do not infer stock, ownership or viewing and never rewrite a missed 2008 performance as firsthand attendance. Preserve choices to apply if eligible and able, skip, follow public reports, defer, revisit or remain uninterested; no fan-score penalty or member-specific interaction. Group-level topics only; no member rows, member-year updates or runtime/save changes.',
  evidence: [
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S332',
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S333',
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S561',
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S562',
  'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C549',
  'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C550',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2008-team-b-theater-ticket-email-application-transition',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2009-team-b-pajama-drive-performance-dvd-release',
  'docs/research/akb-2008-team-b-pajama-drive-opening.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only group access/media path. Two evidence-backed alternatives expand the history scenario without requiring an individual member highlight; actual player exposure and outcomes remain unknown.',
};
matrix.rows = [...matrix.rows.filter((item) => item.id !== 'H97'), accessRow];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - 1;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((item) => ['reference_study_only', 'not_applicable_reference_study'].includes(item.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  added_sources: sources.map((item) => item.id),
  added_claims: claims.map((item) => item.id),
  added_group_events: [ticketEvent.id, dvdEvent.id],
  member_event_rows_added: 0,
  matrix_rows: matrix.rows.length,
  h34_claims: row.claim_ids,
  h97_claims: accessRow.claim_ids,
}, null, 2));
