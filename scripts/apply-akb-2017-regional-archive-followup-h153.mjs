import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function addExact(rows, value, label) {
  const old = rows.find((row) => row.id === value.id);
  if (old && JSON.stringify(old) !== JSON.stringify(value)) throw new Error(`${label} ${value.id} exists with different content`);
  if (!old) rows.push(value);
}

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const sourceRows = [
  {
    id: 'AKB15-S867',
    title: 'KawaiianTV官方：2019年服務終止公告',
    url: 'https://ameblo.jp/kawaiiantv/',
    published_at: '2019-09-02',
    publication_date_status: 'Official KawaiianTV notice is dated September 2, 2019 in its indexed title/body; scheduled service end is November 30, 2019.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_provider_notice_search_index_only',
    observed_via: 'The official provider notice states KawaiianTV service would end at 24:00 on November 30, 2019. It names affected distribution partners and gives planned signup/stop dates. The original official Ameblo page could not be directly fetched in this research pass; the indexed notice text was reviewed. This does not say which individual episodes remained available before closure.',
    content_sensitivity: 'official service notice metadata; no individual viewing or episode entitlement inferred',
    claims: ['AKB15-C867'],
  },
  {
    id: 'AKB15-S868',
    title: 'KawaiianTV官方：Niconico存續服務的可看回看節目清單',
    url: 'https://ameblo.jp/kawaiiantv/',
    published_at: null,
    publication_date_status: 'Official KawaiianTV blog search index shows a January 9 post, but the year is not visible in the retrieved index. The text refers back to the November 30, 2019 service end; exact publication date remains unknown.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_provider_archive_notice_search_index_only',
    observed_via: 'The indexed official notice says KawaiianTV for ニコニコ would continue as a service for previously distributed archives and names NMB48 ドラフト3期生・6期生密着2018, NMB48 研究生密着2019, and ロケ方NMB48. The retrieved list does not name KANSAI白書, but is not treated as proof that no other archive, platform, or earlier catch-up option existed. The original blog page could not be directly fetched.',
    content_sensitivity: 'official archive catalogue metadata; no episode video accessed or copied',
    claims: ['AKB15-C868'],
  },
  {
    id: 'AKB15-S869',
    title: 'FM GUNMA官方：《STAY TUNED!》現存回顧頁的公開範圍',
    url: 'https://www.fmgunma.com/stay-tuned/',
    published_at: null,
    publication_date_status: 'Official FM GUNMA page directly opened on October 28, 2026; page describes the posted back numbers as covering the past year and displays issues from August/September 2025 through October/November 2026.',
    retrieved_at: '2026-10-28',
    source_level: 'A_station_archive_page_directly_opened_current_snapshot',
    observed_via: 'The current official page says 「過去1年分のバックナンバーを掲載中です」 and displays the eight most recent issue links from October/November 2026 back to August/September 2025. The 2017 issue is not in the displayed archive. This snapshot cannot establish whether the 2017 planned guide was published, whether an older copy exists elsewhere, or what the original distribution locations were.',
    content_sensitivity: 'current public archive index metadata; historic publication status left unknown',
    claims: ['AKB15-C869'],
  },
  {
    id: 'AKB15-S870',
    title: 'AKB48の動画まとめch2：KANSAI白書第5集的第三方節目目錄條目',
    url: 'https://akb48g-release.blog.jp/archives/15170631.html',
    published_at: '2017-05-02',
    publication_date_status: 'Third-party fan-run catalogue page is dated May 2, 2017; search-indexed body labels the item as May 1 and lists six cast names. Direct page fetch returned a cache miss.',
    retrieved_at: '2026-10-28',
    source_level: 'C_fan_run_episode_catalogue_search_index_only',
    observed_via: 'The indexed fan-run page title/date and body label an item as 「KANSAI白書 #5」 with broadcast date May 1, 2017, and list the same six names as the official pre-air schedule. The page includes an embedded video player; it was not opened, played, downloaded, or mirrored, and rights/source are unclear. This is a contemporaneous third-party catalogue assertion, not a broadcaster post-air report.',
    content_sensitivity: 'public third-party catalogue metadata only; embedded copyrighted media was not accessed; audience response not inferred',
    rights_status: 'metadata_only; embedded video not accessed or reproduced; rights and provenance unclear',
    claims: ['AKB15-C866'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C866',
    claim: '一個2017年5月2日的粉絲整理目錄把「KANSAI白書」第5集標成5月1日播出，並列出六名關西Team 8成員；該日期及名單與AKB48 Team 8官方4月26日預告一致。它只是第三方目錄的播後標記，未找到電視台／節目方播後報告，故只作相符的次級線索，不確認實際播出、逐人出演、觀眾收看或任何回看片源。',
    source_ids: ['AKB15-S870', 'AKB15-S852'],
    event_date: '2017-05-01',
    known_since: '2017-05-02',
    date_precision: 'The official preview scheduled May 1; a third-party catalogue dated May 2 labels that as the broadcast date. No broadcaster post-air confirmation was located.',
    verification_status: 'secondary_catalogue_claim_consistent_with_official_preview; broadcaster_completion_and_individual_cast_unconfirmed',
    claim_type: 'KANSAI_HAKUSHO_EPISODE_5_SECONDARY_AIRING_LISTING',
    module: 'REGIONAL_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_only; no video accessed',
    content_review_status: 'limited to page metadata; third-party source and rights uncertainty retained',
  },
  {
    id: 'AKB15-C867',
    claim: 'KawaiianTV官方服務公告於2019年9月2日宣布節目頻道將在2019年11月30日24時終止服務。這是平台服務時段的歷史邊界；不能倒推2017年各地均能收看，也不能由關台公告推定任何一集當時曾提供回看。',
    source_ids: ['AKB15-S867'],
    event_date: '2019-11-30',
    known_since: '2019-09-02',
    date_precision: 'Official notice date and scheduled service end are separately stated; indexed text was available, direct article fetch was not.',
    verification_status: 'official_service_end_notice_search_index_only; exact_2017_access_and_episode_archives_unknown',
    claim_type: 'KAWAIIANTV_SERVICE_END',
    module: 'MEDIA_ACCESS_HISTORY',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'service dates paraphrased; no subscription cost inferred',
  },
  {
    id: 'AKB15-C868',
    claim: 'KawaiianTV官方搜尋索引稱，原電視頻道服務結束後，KawaiianTV for ニコニコ仍以歷來上架回看形式存續，並列出三項NMB48節目／系列；該索引可見清單沒有列「KANSAI白書」。由於原頁與發文年份未能直接核對，這只表示本次取得的清單未提到該節目，不能斷言任何平台從未提供、或此清單以外沒有其他正式存檔。',
    source_ids: ['AKB15-S868'],
    event_date: '2019-11-30',
    known_since: null,
    date_precision: 'The archive notice’s visible blog index date lacks a year; its text refers to the 2019 service end.',
    verification_status: 'official_archive_scope_search_index_only; KANSAI_episode_availability_not_resolved',
    claim_type: 'KAWAIIANTV_NICONICO_ARCHIVE_SCOPE',
    module: 'MEDIA_ACCESS_HISTORY',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'title list paraphrased; absence from this list is not proof of unavailability elsewhere',
  },
  {
    id: 'AKB15-C869',
    claim: 'FM GUNMA現行《STAY TUNED!》回顧頁在2026年10月28日直接查看時，標示只公開過去一年期號，頁面列出2025年8／9月至2026年10／11月。2017期號不在這張現行頁面清單內；這不證明2017年清水麻璃亜訪談未刊，也不排除紙本、其他網頁、圖書館或私人收藏仍有副本。',
    source_ids: ['AKB15-S869', 'AKB15-S865'],
    event_date: null,
    known_since: '2026-10-28',
    date_precision: 'Current-site snapshot retrieved October 28, 2026; the archive window can change over time.',
    verification_status: 'current_official_archive_window_directly_opened; 2017_issue_publication_and_other_copies_unknown',
    claim_type: 'FM_GUNMA_STAY_TUNED_CURRENT_ARCHIVE_WINDOW',
    module: 'REGIONAL_PRINT_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'current page labels and listed issue dates paraphrased; no issue content inferred',
  },
];

const eventRows = [
  {
    generation: null,
    playability: 'research_only',
    id: 'akb-2017-team8-kansai-hakusho-episode5-secondary-catalogue-lead',
    group_relation: '官方預告與第三方節目目錄對第5集播出日期及名單的交叉比對；播出仍未獲節目方確認。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-05-01', known_since: '2017-05-02',
    kind: 'secondary_catalogue_broadcast_claim_candidate',
    source_ids: ['AKB15-S852', 'AKB15-S870'], claim_ids: ['AKB15-C866'],
    verification_status: 'Third-party catalogue labels the episode as aired May 1; its date and six-name listing match the official preview, but no broadcaster post-air record was found.',
    actual_attendance: 'No member appearance, completed broadcast, reception, viewing or repeat-access event is promoted from the third-party listing.',
    scope_note: 'Use only as a lead for later verification. The embedded video was not accessed; no individual member-event row or member-year is counted.',
    related_event_ids: ['akb-2017-team8-kansai-hakusho-episode-5-preview'],
  },
  {
    generation: null,
    playability: 'research_only',
    id: 'kawaiiantv-service-end-and-archive-boundary-2019',
    group_relation: 'KawaiianTV官方公告結束頻道服務；其官方Niconico索引另列若干仍可看的節目回看，但沒有在該可見清單列出KANSAI白書。',
    member_ids: [], member_names_ja: [],
    event_date: '2019-11-30', known_since: '2019-09-02',
    kind: 'regional_tv_service_end_with_limited_archive_catalogue_evidence',
    source_ids: ['AKB15-S867', 'AKB15-S868'], claim_ids: ['AKB15-C867', 'AKB15-C868'],
    verification_status: 'Official provider search-index notices support the scheduled service end and identify selected later archive titles; KANSAI白書 availability is unresolved.',
    actual_attendance: 'This platform milestone does not indicate whether a particular fan watched, recorded or later found an episode.',
    playability: 'research_only; possible later search for an official archive is a narrative lead; no assertion that an episode is or is not available on every platform',
    scope_note: 'Do not collapse live-channel access, on-demand availability, household recording, fan recollection and official archive catalogue into one access flag.',
    related_event_ids: ['akb-2017-team8-kansai-hakusho-episode-5-preview', 'akb-2017-team8-kansai-hakusho-21-m1-callback-preview'],
  },
];

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) addExact(events, row, 'event');

const matrixRow = {
  id: 'H153',
  subject: '2017年KANSAI白書播後與正式回看追查，以及FM GUNMA刊物現存索引',
  year_range: '2017–2019; archive snapshots checked 2026',
  claim_ids: ['AKB15-C866', 'AKB15-C867', 'AKB15-C868', 'AKB15-C869'],
  claim_source: `${pack}/claims.json`,
  research_status: 'A third-party catalogue labels KANSAI白書 #5 as broadcast and matches the official preview, but no broadcaster post-air record or #5/#21 archive copy was found. The provider’s 2019 service-end notice and later official Niconico archive list bound what was documented, without proving KANSAI白書 was unavailable elsewhere. FM GUNMA’s current index advertises only the past year, so the 2017 guide issue cannot be checked there; publication and other copies remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep AKB15-C866 as a secondary catalogue lead only: do not count an actual episode, individual member appearance, viewing, or replay from it. Record KawaiianTV’s announced 2019-11-30 service end and the later official index’s named Niconico archive titles; the absence of KANSAI白書 from that visible title list does not prove unavailability on other platforms or at earlier dates. Record the FM GUNMA page’s current one-year window as a 2026 snapshot; do not infer that the scheduled 2017 Shimizu Maria guide was never published. Add no member rows or member-years. All content stays research-only; runtime/save/replay and frozen 0.11 remain untouched.',
  evidence: [
    `${pack}/sources.json#AKB15-S867`, `${pack}/sources.json#AKB15-S868`, `${pack}/sources.json#AKB15-S869`, `${pack}/sources.json#AKB15-S870`,
    `${pack}/claims.json#AKB15-C866`, `${pack}/claims.json#AKB15-C867`, `${pack}/claims.json#AKB15-C868`, `${pack}/claims.json#AKB15-C869`,
    `${pack}/events.json#akb-2017-team8-kansai-hakusho-episode5-secondary-catalogue-lead`,
    `${pack}/events.json#kawaiiantv-service-end-and-archive-boundary-2019`,
    'docs/research/akb-2017-media-archive-followup-h153.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only source-access follow-up. One third-party catalogue claim is explicitly not broadcaster confirmation. Official Kawaiian archive scope is bounded to the visible list; FM GUNMA is a current one-year snapshot. No runtime, persistence, replay or game behavior was verified.',
};
const priorMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (priorMatrix && JSON.stringify(priorMatrix) !== JSON.stringify(matrixRow)) throw new Error('H153 exists with different contents');
if (!priorMatrix) {
  matrix.rows.push(matrixRow);
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
}

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write('config/qa/history-interaction-matrix.json', matrix);

const summary = {
  batch: 'H153', sources_added: sourceRows.length,
  source_ids: sourceRows.map((row) => row.id), claim_ids: claimRows.map((row) => row.id),
  group_event_ids: eventRows.map((row) => row.id), member_event_rows_added: 0, member_years_added: 0,
  sources: sources.length, claims: claims.length, group_events: events.length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  research_only: true, runtime_changed: false,
};
summary.claims_added = claimRows.length;
summary.group_events_added = eventRows.length;
write('output/r15-h153-apply-summary.json', summary);
console.log(JSON.stringify(summary, null, 2));
