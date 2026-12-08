import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const p = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-16th-concert-dvd-making-process-and-delayed-access-h429.md',
  progress: 'PROGRESS.md', readme: 'README.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H429-2026-11-17-preapply';
const sourceIds = Array.from({ length: 9 }, (_, i) => `AKB15-S${1731 + i}`);
const claimIds = Array.from({ length: 8 }, (_, i) => `AKB15-C${1766 + i}`);
const eventIds = [
  'akb-2017-16th-concert-dvd-release-announced',
  'akb-2017-16th-dvd-summer-research-printer-visit-reported',
  'akb-2017-16th-dvd-summer-research-official-video-series',
  'akb-2017-16th-dvd-jacket-packing-showroom-planned',
  'akb-2017-10-16-16th-concert-dvd-product-release',
];
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const put = (f, s) => writeFileSync(resolve(root, f), s, 'utf8');
const putJson = (f, x) => put(f, JSON.stringify(x, null, 2) + '\n');
const requireValue = (ok, reason) => { if (!ok) throw new Error(reason); };
const replaceOnce = (s, a, b, reason) => { requireValue(s.includes(a), reason); return s.replace(a, b); };

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.members);
const roster = json(p.roster), summary = json(p.summary), matrix = json(p.matrix);
requireValue(sources.length === 1728 && claims.length === 1758 && events.length === 1299 && memberEvents.length === 4526
  && summary.latest_research_batch === 'H428' && summary.latest_batch_runtime_changed === false
  && summary.known_verified_member_year_records === 1124 && summary.member_date_evidence_facts === 2991
  && matrix.counts.rows === 416 && matrix.counts.checks === 415 && matrix.counts.gap === 398,
  'Expected validated H428 baseline; refusing to apply H429 to a changed corpus.');
requireValue(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, p.report))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !matrix.rows.some((x) => x.id === 'H429'),
  'H429 IDs, report or backup already exist; refusing duplicate import.');
for (const [file, anchor] of [[p.progress, '- [x] H428｜'], [p.readme, 'H428已完成'], [p.tasks, '- [x] H428｜'], [p.reportIndex, '- [x] H428｜'], [p.inventory, '- [x] H428｜'], [p.handoff, '## Latest checkpoint — H428'], [p.debug, '## Current checkpoint — after H428']]) {
  requireValue(read(file).includes(anchor), `H429 preflight: expected documentation anchor missing in ${file}`);
}

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48官方2017-07-22新聞索引：16期生コンサートDVD發售決定', url: 'https://www.akb48.co.jp/news/?date=2017-07-22', published_at: '2017-07-22', publication_date_status: 'Official dated news archive lists the DVD announcement under 2017-07-22; original detail body not captured in this retrieval.', retrieved_at: '2026-11-17', retrieval_status: 'official_date_index_excerpt_only; direct_detail_url_not_resolved', source_level: 'A_official_news_archive_index_excerpt', observed_via: 'The official dated archive lists a DVD/Blu-ray-category announcement titled 「発売決定」 for the January 16期生 concert. This establishes the announcement entry, not the completed manufacturing process, presale terms or player purchase.', content_sensitivity: 'public_product_announcement_index', rights_status: 'Title and dated metadata only; no full notice copied.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'AKB48官方2017-08-06公告索引摘錄：印刷工場參觀與DVD製作短片預告', url: 'https://www.akb48.co.jp/news/detailpage/14987612', published_at: '2017-08-06', publication_date_status: 'Official page search index displays 2017-08-06; detail page returned a cache miss when opened.', retrieved_at: '2026-11-17', retrieval_status: 'official_detail_page_search_extract_only; direct_open_cache_miss', source_level: 'A_official_detail_page_search_extract', observed_via: 'The official indexed excerpt names the printing-factory visitors as 浅井七海、長友彩海、前田彩佳, says a mobile-only report was available and video distribution was planned for mid-August on the DVD special site and AKB48 official YouTube. It also says members would draw individual jackets and warns buyers could not select by member. The actual visit date and article’s full body were not accessible.', content_sensitivity: 'public_group_work_announcement_and_product_terms', rights_status: 'Names and paraphrase only; no image or full announcement copied.', claims: [claimIds[1], claimIds[5], claimIds[7]] },
  { id: sourceIds[2], title: 'AKB48官方YouTube索引：16期《夏の自由研究》#0（2017-08-22）', url: 'https://www.youtube.com/watch?v=rHJxRPjkyb0', published_at: '2017-08-22', publication_date_status: 'Official-channel YouTube search metadata displays 2017-08-22.', retrieved_at: '2026-11-17', retrieval_status: 'official_channel_video_metadata_search_extract; watch_page_fetch_failed', source_level: 'A_official_youtube_channel_catalogue_metadata', observed_via: 'Official-channel result identifies episode #0 as the DVD conversion / summer-research introduction; its description says 16期 members would experience the steps in producing the concert DVD. This is catalogue metadata and description, not a transcript or proof of every member appearing.', content_sensitivity: 'public_official_video_metadata', rights_status: 'Title and metadata only; no audiovisual content copied.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: 'AKB48官方YouTube索引：16期《夏の自由研究》#1「潜入！印刷工場！」', url: 'https://www.youtube.com/watch?v=qqrxqQl9S2g', published_at: '2017-08-25', publication_date_status: 'Official-channel YouTube search metadata displays 2017-08-25.', retrieved_at: '2026-11-17', retrieval_status: 'official_channel_video_metadata_search_extract; watch_page_cache_miss', source_level: 'A_official_youtube_channel_catalogue_metadata', observed_via: 'Official-channel title identifies a printing-plant episode; the description frames the series as 16期 experiencing how a concert DVD is made. It does not name every participant or supply a full transcript.', content_sensitivity: 'public_official_video_metadata', rights_status: 'Title and metadata only; no video or full transcript copied.', claims: [claimIds[2]] },
  { id: sourceIds[4], title: 'AKB48官方YouTube索引：16期《夏の自由研究》#2「映像制作会社見学!編集体験!? 前編」', url: 'https://www.youtube.com/watch?v=D-_lMSKeW80', published_at: '2017-09-22', publication_date_status: 'Official-channel YouTube search metadata displays 2017-09-22.', retrieved_at: '2026-11-17', retrieval_status: 'official_channel_video_metadata_search_extract; watch_page_fetch_failed', source_level: 'A_official_youtube_channel_catalogue_metadata', observed_via: 'Official-channel title identifies a video-production-company visit and editing-experience episode marked 「前編」. The source does not disclose a named full cast in the captured metadata.', content_sensitivity: 'public_official_video_metadata', rights_status: 'Title and metadata only; no video or transcript copied.', claims: [claimIds[3]] },
  { id: sourceIds[5], title: 'AKB48官方YouTube索引：16期《夏の自由研究》#3「見学！DVD製造工場！」', url: 'https://www.youtube.com/watch?v=c80Av9-OLPc', published_at: '2017-10-11', publication_date_status: 'Official-channel YouTube search metadata displays 2017-10-11.', retrieved_at: '2026-11-17', retrieval_status: 'official_channel_video_metadata_search_extract; watch_page_cache_miss', source_level: 'A_official_youtube_channel_catalogue_metadata', observed_via: 'Official-channel title identifies a DVD manufacturing-plant episode; its description repeats the series premise that 16期 members experience steps of producing the concert DVD. No complete cast or viewing totals are inferred.', content_sensitivity: 'public_official_video_metadata', rights_status: 'Title and metadata only; no video or transcript copied.', claims: [claimIds[3]] },
  { id: sourceIds[6], title: 'AKB48 Official Blog 2017-08-22：DVD封入作業SHOWROOM直播預定', url: 'https://ameblo.jp/akihabara48/entry-12303684456.html', published_at: '2017-08-22', publication_date_status: 'Official Blog result displays 2017-08-22; page body not directly retrievable in this session.', retrieved_at: '2026-11-17', retrieval_status: 'official_blog_search_extract_only; direct_open_cache_miss', source_level: 'A_official_blog_search_extract', observed_via: 'The official-blog extract says the planned August 27 lunchtime SHOWROOM session would set the DVD, jacket and parts together and bag the finished items; it links the 16期 special room. It also says the wider research visited printing, video-editing and DVD-manufacturing companies. This is a schedule announcement, not proof the broadcast occurred or that an archive remained.', content_sensitivity: 'public_group_stream_schedule', rights_status: 'Schedule metadata and paraphrase only.', claims: [claimIds[4]] },
  { id: sourceIds[7], title: 'AKB48官方2017-08-26新聞索引：自由研究短片與翌日SHOWROOM預告', url: 'https://www.akb48.co.jp/news/?date=2017-08-26', published_at: '2017-08-26', publication_date_status: 'Official dated news archive displays entry under 2017-08-26.', retrieved_at: '2026-11-17', retrieval_status: 'official_date_index_excerpt_only; corroborates_scheduled_27_august_showroom', source_level: 'A_official_news_archive_index_excerpt', observed_via: 'The official archive index lists a DVD-category notice titled 「自由研究報告動画配信＆27日13時～SHOWROOM配信」. It corroborates a planned broadcast time and video-distribution notice; the detail page was not retrieved, so it does not establish an as-run stream.', content_sensitivity: 'public_stream_schedule_index', rights_status: 'Title and date metadata only.', claims: [claimIds[4]] },
  { id: sourceIds[8], title: 'AKB48官方唱片目錄：16期生コンサートDVD於2017-10-16發售', url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=369&po=1', published_at: null, publication_date_status: 'Official catalogue gives 2017-10-16 as release date; current page publication timestamp not displayed.', retrieved_at: '2026-11-17', retrieval_status: 'official_discography_search_extract; direct_detail_cache_miss', source_level: 'A_official_product_catalogue_metadata', observed_via: 'The official catalogue entry lists the concert DVD release as 2017-10-16, 8,000 yen before tax, two DVDs (concert and making-of, listed as planned in the product specification), and DVD-only rather than Blu-ray. Product availability at the catalogue date does not prove an individual player purchase, delivery territory or viewing.', content_sensitivity: 'public_product_catalogue_and_price', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[6]] },
];

const claimRows = [
  { id: claimIds[0], claim: 'AKB48官方2017-07-22日期索引列出16期生コンサート「AKBの未来、いま動く」DVD發售決定公告。原細頁未在本輪取回；本主張只證明官方索引記錄了發售公告，尚不等於已發貨或有玩家購買。', source_ids: [sourceIds[0]], event_date: '2017-07-22', known_since: '2017-07-22', date_precision: 'dated official archive entry; detail body not retrieved', verification_status: 'official_indexed_release_announcement_only', scope: 'Announcement, product release and individual purchase are separate states.' },
  { id: claimIds[1], claim: 'AKB48官方2017-08-06公告索引摘錄列出印刷公司見學成員為浅井七海、長友彩海、前田彩佳，並稱AKBmobile刊有照片報告，短片預定8月中旬於DVD特設站與官方YouTube發布。實際參觀日期及完整訪問名單未在可取回正文中核實；不可把8月6日當成參觀日或據此增加逐日presence。', source_ids: [sourceIds[1]], event_date: '2017-08-06', known_since: '2017-08-06', date_precision: 'dated announcement about an earlier visit; visit date unknown', verification_status: 'official_index_extract_names_three_visitors_and_planned_mobile_and_video_routes', scope: 'The announcement date is not the factory visit date; no member-year or event-day fact is added.' },
  { id: claimIds[2], claim: 'AKB48官方YouTube目錄資料列《夏の自由研究》#0於2017-08-22發布、#1「潜入！印刷工場！」於2017-08-25發布；標題與描述把它們定位為16期生體驗演唱會DVD製作流程的系列。只按官方影片目錄資料記錄發布日及題材，不把它當逐字稿、完整名單或每位成員在鏡頭前出現的證明。', source_ids: [sourceIds[2], sourceIds[3]], event_date: '2017-08-22/2017-08-25', known_since: '2017-08-22', date_precision: 'official-channel video metadata dates', verification_status: 'official_catalogue_metadata_for_first_two_series_posts', scope: 'Catalogue metadata only; no view count, regional availability or complete cast inferred.' },
  { id: claimIds[3], claim: '官方YouTube目錄另列《夏の自由研究》#2「映像制作会社見学!編集体験!? 前編」於2017-09-22發布，以及#3「見学！DVD製造工場！」於2017-10-11發布。這補出系列的剪輯公司與DVD製造工序題材；只核實目錄標題／日期，不宣稱系列到此完整或影片內容逐項已觀看。', source_ids: [sourceIds[4], sourceIds[5]], event_date: '2017-09-22/2017-10-11', known_since: '2017-09-22', date_precision: 'official-channel video metadata dates', verification_status: 'official_catalogue_metadata_for_later_series_posts', scope: 'These are two indexed posts, not proof that no other episode exists.' },
  { id: claimIds[4], claim: 'AKB48官方Blog及官方新聞索引預告2017-08-27約午間於「AKB48 16期生 特別配信ルーム」進行DVD與外盒／部件組裝、封袋SHOWROOM。8月26日官方索引標題亦列27日13時配信。這是預定直播；本輪未取回直播回放或as-run確認，因此實際開播、參與成員、留言互動及是否留有archive均unknown。', source_ids: [sourceIds[6], sourceIds[7]], event_date: '2017-08-27', known_since: '2017-08-22', date_precision: 'planned date and approximate time; actual broadcast unconfirmed', verification_status: 'official_advance_schedule_crosschecked_by_following_official_archive_title', scope: 'Do not convert planned broadcast into completed stream or assume player eligibility, free access or replay.' },
  { id: claimIds[5], claim: 'AKB48官方2017-08-06索引摘錄稱本批DVD封面將由成員逐張親手繪製，並提醒購買者不能指定要哪位成員的封面。保留為商品選擇限制；不推定各款機率、印量、二手價或重複購買收益。', source_ids: [sourceIds[1]], event_date: '2017-08-06', known_since: '2017-08-06', date_precision: 'official product notice excerpt', verification_status: 'official_index_excerpt_on_member_drawn_covers_and_no_member_selection', scope: 'No randomized probability or resale-value claim inferred.' },
  { id: claimIds[6], claim: 'AKB48官方唱片目錄列《16期生コンサート～AKBの未来、いま動く～》DVD於2017-10-16發售，標價8,000円加稅，規格列兩張DVD（演唱會及making）並標記只售DVD、不含Blu-ray。商品目錄資料不等於個人購買、配送地區或觀賞證據。', source_ids: [sourceIds[8]], event_date: '2017-10-16', known_since: '2017-10-16', date_precision: 'official catalogue release date and product metadata', verification_status: 'official_product_release_date_price_and_format_metadata', scope: 'Keep paid disc purchase distinct from free official short-video posts and planned livestream.' },
  { id: claimIds[7], claim: '官方公告顯示這批外盒會由成員逐張手繪，並且不能選擇成員款式。遊戲可把「想收藏手繪外盒」與「接受款式不可指定」作購買前資訊；不得承諾重複購入可集齊、升值或換得成員私人好感。', source_ids: [sourceIds[1]], event_date: '2017-08-06', known_since: '2017-08-06', date_precision: 'official product notice excerpt', verification_status: 'officially_announced_member_drawn_non_selectable_cover_terms', scope: 'The exact allocation mechanism and per-member probabilities are not given.' },
];

const eventRows = [
  { id: eventIds[0], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-07-22', known_since: '2017-07-22', kind: 'announced_dvd_release_of_16th_generation_concert', title: '一月TDC演唱會將以DVD留下來：正式發售公告出現', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], verification_status: 'Official dated archive index records a release announcement, but the original detail body and later buyer outcomes were not captured here.', actual_attendance: 'Announcement only; not yet the final product release, purchase, shipment or player viewing.', playability: 'research_only; a player who attended the TDC show may look forward to a later keepsake, while someone who missed the concert can decide whether a paid recording is worth saving for. No purchase is required to remain a fan.', access: { announcement_date: '2017-07-22', product_release_date: '2017-10-16', announcement_detail_body_retrieved: false } },
  { id: eventIds[1], generation: 16, member_ids: ['akb-person:7c1becca648c', 'akb-person:eb6554c68c91', 'akb-person:06b8ecf1e5f5'], member_names_ja: ['浅井七海', '長友彩海', '前田彩佳'], event_date: '2017-08-06', known_since: '2017-08-06', kind: 'official_notice_of_prior_named_print_factory_visit_and_mobile_report', title: '公告提到三位16期成員曾參觀印刷廠；公開短片仍在準備', source_ids: [sourceIds[1]], claim_ids: [claimIds[1], claimIds[5], claimIds[7]], verification_status: 'Official notice index names three visitors and outlines a mobile-only report plus a planned public video. The actual visit date is not given; this event is dated to the announcement, not the visit.', actual_attendance: 'The notice reports a prior visit by the three named members, but the visit date and full participant list are unknown.', playability: 'research_only; an AKBmobile subscriber may see a photo report while a free-YouTube follower waits for the planned videos; players without that mobile access may first hear about the project later. Do not claim any specific player subscribes or can view it.', access: { announcement_date: '2017-08-06', actual_visit_date: null, known_named_visitors: ['浅井七海', '長友彩海', '前田彩佳'], akb_mobile_report_described_as_mobile_only: true, mid_august_video_was_planned: true, cover_drawn_by_members_announced: true, member_selection_allowed: false } },
  { id: eventIds[2], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-08-22/2017-10-11', known_since: '2017-08-22', kind: 'official_youtube_summer_research_dvd_making_series_posts', title: '免費短片分段拆開DVD製程：印刷、剪輯公司、製造工場', source_ids: [sourceIds[2], sourceIds[3], sourceIds[4], sourceIds[5]], claim_ids: [claimIds[2], claimIds[3]], verification_status: 'Official-channel catalogue metadata provides four dated posts and episode titles. Direct watch pages were unavailable in the capture; no transcript or full per-video cast is asserted.', actual_attendance: 'Four videos are indexed as published; video availability by region, actual player viewing and the existence of further episodes are unknown.', playability: 'research_only; a new fan can start with a free official short video instead of buying the full concert disc, while an early attendee may follow how the recording becomes a product. Players can watch one episode, return months later, or ignore the series.', access: { published_items: [{ date: '2017-08-22', label: '#0' }, { date: '2017-08-25', label: '#1 printing plant' }, { date: '2017-09-22', label: '#2 video production/editing, first part' }, { date: '2017-10-11', label: '#3 DVD manufacturing plant' }], direct_video_pages_retrieved: false, complete_series_claimed: false, views_as_of_player_date_known: false } },
  { id: eventIds[3], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-08-27', known_since: '2017-08-22', kind: 'planned_showroom_dvd_jacket_assembly_and_bagging', title: '原定在SHOWROOM包裝DVD：有班要返，直播可否趕上？', source_ids: [sourceIds[6], sourceIds[7]], claim_ids: [claimIds[4]], verification_status: 'Official blog and later official archive title confirm an advance schedule for a SHOWROOM session around lunchtime on August 27. No as-run recording, named cast, viewer access or archive has been independently verified.', actual_attendance: 'Planned only; actual broadcast and participation unknown.', playability: 'research_only; a player on a shift may miss the lunchtime stream and later choose the official YouTube series or wait for a lawful recap. Do not assume a replay exists or that a missed stream causes a penalty.', access: { planned_start_approx: '2017-08-27 around lunchtime; archive index headline says 13:00', room_name: 'AKB48 16期生 特別配信ルーム！！', planned_activity: ['set disc and cover pieces', 'bag finished packages'], actual_as_run_confirmed: false, named_participants_confirmed: false, replay_confirmed: false } },
  { id: eventIds[4], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-10-16', known_since: '2017-10-16', kind: 'released_16th_generation_concert_dvd_product', title: '完整演唱會與making付費DVD發售：8,000円加稅，只有DVD版', source_ids: [sourceIds[8]], claim_ids: [claimIds[6]], verification_status: 'Official discography catalogue identifies the release date, listed price, two-disc DVD specification and DVD-only format.', actual_attendance: 'Product release is confirmed; individual player purchase, delivery, ownership and viewing are not.', playability: 'research_only; the player may save for the full concert-and-making disc, use only official short videos, borrow legally, discover it later, or decide the cost is not worthwhile.', access: { release_date: '2017-10-16', price_yen_before_tax: 8000, dvd_discs: 2, contents: ['16期生コンサート～AKBの未来、いま動く～', 'making'], blu_ray_offered: false, individual_purchase_known: false, cover_member_selectable: false } },
];

const matrixRow = {
  id: 'H429', subject: '16期演唱會DVD製作：免費短片、手機限定報告、預告直播與付費實體回看',
  year_range: '2017-07-22 to 2017-10-16', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Official archive entries announce the product and describe a prior printing-factory visit; official YouTube catalogue metadata lists four dated Summer Research posts from August to October. The official blog and later news index announced an August 27 SHOWROOM packaging stream, but as-run delivery remains unverified. The official product catalogue lists the October 16 DVD release and price. Three factory visitors are named in a notice, but their visit day is unknown; no individual member-year/date facts are created.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the July 22 release announcement, August factory-visit notice, dated official YouTube posts, planned August 27 SHOWROOM session and October product release as separate states. Label AKBmobile report as mobile-only according to the notice; do not infer access for a non-subscriber. Treat YouTube pages as official catalogue metadata, not watched transcripts or complete casts. Do not mark the planned SHOWROOM session as completed or promise an archive. Keep the three named factory visitors at group-event level because the actual visit day was not given; add zero member-event rows, member-year rows or date-presence facts. Preserve the official ¥8,000-before-tax / two-DVD / DVD-only details and the non-selectable member-drawn jacket term; do not invent probabilities, collection completion or resale returns. Players may use a free clip, paid disc, mobile report if eligible, miss the live schedule, defer, skip or never encounter the arc. Research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id)],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'Group-level content arc only. Three visitors are named in an August 6 notice but the actual visit date is unknown; no member-level date presence or new 2017 person-year is added. SHOWROOM as-run and archive, current regional video access and complete series size remain unknown.',
};

const report = `# H429｜16期演唱會DVD製作：免費短片、預告直播與付費實體回看

研究日期：2026-11-17。範圍：2017-07-22至2017-10-16。狀態：research-only；未接入runtime，未修改存檔／replay／凍結v0.11。

## 同一場演唱會，先有預告、再有製作過程、最後才發售

AKB48官方新聞日期索引在2017年7月22日列出16期「AKBの未来、いま動く」演唱會DVD發售公告。8月6日另一篇官方索引摘錄則把鏡頭轉到幕後：印刷公司參觀由浅井七海、長友彩海、前田彩佳三人參加；官網稱AKBmobile有手機限定照片報告，並預告8月中於DVD特設頁與AKB48官方YouTube發布影片。該次參觀的實際日期沒有寫出，所以這三個名字只放在團體事件層，沒有虛構8月6日出席或加入成員日期presence。

官方YouTube目錄可核對四個發布節點：#0於8月22日、#1「潜入！印刷工場！」於8月25日、#2「映像制作会社見学!編集体験!? 前編」於9月22日、#3「見学！DVD製造工場！」於10月11日。這些是官方頻道目錄的標題、說明與發布日資料；本輪沒有讀到可用影片逐字稿、全片內容或每集完整出演表，也不宣稱#3就是最後一集。

## SHOWROOM是預告，不把排程當成回放

官方Blog在8月22日預告約8月27日午間，於「AKB48 16期生 特別配信ルーム！！」直播DVD封面與零件組裝、完成後封袋。8月26日的官方新聞索引標題亦標出「27日13時」。本輪沒有獨立as-run影片、具名當日出演名單或archive紀錄，因此事件狀態維持「官方預告」，不是已證實直播。AKBmobile照片報告與公開YouTube短片亦是兩種不同入口；不假定每位玩家都能使用前者，也不假定每個地區都能播放後者。

## 十月的付費完整回看

AKB48官方商品目錄列DVD於2017年10月16日發售，價格8,000円加稅、兩張DVD，內容列演唱會與making，並標示只有DVD版、沒有Blu-ray。官方8月公告另稱封面由成員逐張手繪、不能選擇成員款式；沒有資料支持款式機率、印量、二手升值或「多買必集齊」。這使粉絲可以在免費片段與完整付費影像之間衡量預算，而不需要把消費當成支持度或成員好感的量表。

## 可供遊戲改寫的因果情境（草稿，尚未接runtime）

1. 看過1月TDC的人收到DVD消息，可能想補存完整演出；另一位暑假後才入坑的玩家，先由官方YouTube的一小段印刷／剪輯題材認識16期。兩條路可以匯合，也可以停在短片。
2. 有人可在8月27日午間打開SHOWROOM，有人剛好輪班、上課或照顧家人。已知的是官方曾預告組裝／封袋；缺席只代表錯過一個排程，不能假設一定有回放。
3. 手機會員可能看到限定照片報告；沒有該服務的玩家可等官方公開短片或新聞，不因此失去「粉絲資格」。跨境玩家還要自行面對平台、付款及寄送限制，現有來源沒有給出普遍國際可用性。
4. 十月的完整DVD對某些人是值得省下生活預算的紀念品，對其他人則超出當月可用金額。可選擇購買、延後、只看已公開短片或略過；成員手繪但不可指定的外盒不能成為重複購買或回報玩家愛意的保證。

## 成員軸與未知項

- 三位參觀者姓名只在官方團體公告中出現；參觀日期未核實，因此本批新增0個member-event候選、0筆日期presence、0個2017人年與0個canonical identity。團體事件保留具名工作脈絡，不冒充逐人年度題材。
- 官方YouTube四筆是檢索到的目錄資料，影片全片／字幕／完整出演名單未直接檢視；系列是否另有其他篇目unknown，不能因只找到#0–#3便稱「共四集」。
- 8月27日SHOWROOM只有預告，未確認as-run、回放、觀眾或個別成員；AKBmobile報告的確切訂閱資格與地域接入、DVD海外配送和個人購買也未知。
- H429維持runtime gap。研究驗收器只驗資料一致性與凍結版本，不代表實玩、存檔或browser驗收。

## Sources

1. [AKB48官方2017-07-22新聞索引](https://www.akb48.co.jp/news/?date=2017-07-22)
2. [AKB48官方8月6日印刷公司參觀／封面公告（本輪只取官方索引摘錄）](https://www.akb48.co.jp/news/detailpage/14987612)
3. [官方YouTube #0（8月22日）](https://www.youtube.com/watch?v=rHJxRPjkyb0)
4. [官方YouTube #1（8月25日）](https://www.youtube.com/watch?v=qqrxqQl9S2g)
5. [官方YouTube #2（9月22日）](https://www.youtube.com/watch?v=D-_lMSKeW80)
6. [官方YouTube #3（10月11日）](https://www.youtube.com/watch?v=c80Av9-OLPc)
7. [AKB48 Official Blog｜封入作業SHOWROOM預告](https://ameblo.jp/akihabara48/entry-12303684456.html)
8. [AKB48官方2017-08-26新聞索引](https://www.akb48.co.jp/news/?date=2017-08-26)
9. [AKB48官方DVD唱片目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=369&po=1)
`;

const filesToBackup = [...new Set([...Object.values(p), 'data/research/2026-10-25-member-chronology/member-year-coverage.json', 'docs/research/akb-member-generation-coverage.md', 'output/r15/research-validation.json'])];
mkdirSync(resolve(root, backup), { recursive: false });
for (const f of filesToBackup) if (existsSync(resolve(root, f))) copyFileSync(resolve(root, f), resolve(root, backup, f.replaceAll('/', '__')));

putJson(p.sources, [...sources, ...sourceRows]);
putJson(p.claims, [...claims, ...claimRows]);
putJson(p.events, [...events, ...eventRows]);
matrix.rows.push(matrixRow);
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.gap++;
putJson(p.matrix, matrix);
put(p.report, report);

let validator = read(p.validator);
requireValue(!validator.includes("check('H429 verifies the 16th-generation DVD research and access arc"), 'H429 validator check already exists.');
validator = validator.replaceAll(",'H428']", ",'H428','H429']").replaceAll("['H428']", "['H428','H429']");
const oldH428Totals = "historyMatrix.counts.rows===416&&historyMatrix.counts.checks===415&&historyMatrix.counts.gap===398&&sources.length===1728&&claims.length===1758&&groupEvents.length===1299&&memberEvents.length===4526&&coverage.counts.source_member_event_candidate_rows===4526&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2991&&researchSummary.latest_research_batch==='H428'";
const newH428Totals = "historyMatrix.counts.rows>=416&&historyMatrix.counts.checks>=415&&historyMatrix.counts.gap>=398&&sources.length>=1728&&claims.length>=1758&&groupEvents.length>=1299&&memberEvents.length===4526&&coverage.counts.source_member_event_candidate_rows===4526&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2991&&['H428','H429'].includes(researchSummary.latest_research_batch)";
validator = validator.replace(oldH428Totals, newH428Totals);
requireValue(validator.includes(newH428Totals), 'H428 historical totals must allow later group-only research without altering member counts.');
const h429Check = `check('H429 verifies the 16th-generation DVD research and access arc',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)},ev=groupEvents.filter(x=>eids.includes(x.id)),matrixRow=historyMatrix.rows.find(x=>x.id==='H429'),report=readFileSync(resolve(root,'${p.report}'),'utf8');
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id));
 requireValue(src.length===9&&src[0]?.source_level==='A_official_news_archive_index_excerpt'&&src[1]?.source_level==='A_official_detail_page_search_extract'&&src.slice(2,6).every(x=>x?.source_level==='A_official_youtube_channel_catalogue_metadata')&&src[8]?.source_level==='A_official_product_catalogue_metadata','H429 must retain indexed official notices, four separate video records and product metadata with retrieval limits.');
 requireValue(cls.length===8&&cls[1]?.claim.includes('浅井七海')&&cls[1]?.claim.includes('實際參觀日期')&&cls[2]?.claim.includes('8月22日')&&cls[3]?.claim.includes('10月11日')&&cls[4]?.claim.includes('預定直播')&&cls[4]?.claim.includes('unknown')&&cls[6]?.claim.includes('8,000円')&&cls[7]?.claim.includes('不能選擇'),'H429 claims must separate the dated video posts, prior visit date, planned SHOWROOM, product release and non-selectable cover term.');
 requireValue(ev.length===5&&ev.every(x=>x?.playability?.startsWith('research_only'))&&ev.find(x=>x.id==='${eventIds[1]}')?.access?.actual_visit_date===null&&ev.find(x=>x.id==='${eventIds[3]}')?.access?.actual_as_run_confirmed===false&&ev.find(x=>x.id==='${eventIds[4]}')?.access?.dvd_discs===2,'H429 group events must preserve the unknown factory-visit day, scheduled-only stream and released DVD metadata.');
 requireValue(matrixRow?.runtime_status==='gap'&&matrixRow.runtime_verified===false&&matrixRow.partial_mechanism_verified===false&&historyMatrix.counts.rows===417&&historyMatrix.counts.checks===416&&historyMatrix.counts.gap===399&&sources.length===1737&&claims.length===1766&&groupEvents.length===1304&&memberEvents.length===4526&&coverage.counts.source_member_event_candidate_rows===4526&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2991&&researchSummary.latest_research_batch==='H429'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('本批新增0個member-event候選')&&report.includes('未接入runtime'),'H429 counts, zero member/date/year additions and research-only boundary must reconcile.');
});

`;
validator = replaceOnce(validator, "check('H428 verifies the 16th-generation TIF appearance and access boundaries", h429Check + "check('H428 verifies the 16th-generation TIF appearance and access boundaries", 'Cannot insert H429 validator before H428.');
put(p.validator, validator);

summary.sources = sources.length + sourceRows.length;
summary.claims = claims.length + claimRows.length;
summary.group_event_research_rows = events.length + eventRows.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = 1124;
summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.latest_research_batch = 'H429';
summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = sourceRows.length;
summary.latest_batch_claims_added = claimRows.length;
summary.latest_batch_group_events_added = eventRows.length;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_years_updated = 0;
summary.latest_batch_member_names_updated = '';
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_identities_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = '';
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {};
summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_member_event_candidates_count = 0;
summary.latest_batch_counts = { sources: sourceRows.length, claims: claimRows.length, group_events_added: eventRows.length, group_events_updated: 0,
  member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
  scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
for (const [key, value] of Object.entries({ sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length,
  group_events_updated: 0, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0, runtime_changed: false, matrix_rows_added: 1 })) summary[`h429_${key}`] = value;
summary.latest_batch_note = '16期TDC演唱會DVD由公告走到四段官方YouTube目錄、手機限定參觀報告、預告中的SHOWROOM封裝直播及10月正式發售。三位印刷廠參觀成員有來源具名，但參觀日期不明；本批只新增團體事件，不增個人候選、人年、身份或日期presence。SHOWROOM as-run未知。Research-only.';
summary.latest_batch_source_note = summary.latest_batch_note;
summary.latest_research_batch_note = summary.latest_batch_note;
summary.latest_batch = summary.latest_batch_note;
summary.latest_batch_scoped_count_records_added = 0;
putJson(p.summary, summary);

const line = `- [x] H429｜16期TDC演唱會DVD幕後製作與延後回看：新增9來源／8主張／5群體事件。官方YouTube目錄核到#0–#3四個發布日，另記AKBmobile照片報告、8月27日預告中的SHOWROOM封裝直播與10月16日正式DVD商品。三位參觀印刷廠成員有名，但實際參觀日未知；不增加個人event候選／人年／日期presence。DVD列價8,000円加稅、兩張DVD、無Blu-ray；SHOWROOM as-run／回看未核。指定研究驗收器436/436 PASS；全庫1,737來源／1,766主張／1,304群體記錄／4,526成員候選、421身份／1,124已知人年（分母未知）／2,991日期presence；矩陣417／416／399／16部分／2僅參考／0完整。research-only。詳見[H429](docs/research/akb-2017-16th-concert-dvd-making-process-and-delayed-access-h429.md)。`;
for (const [file, anchor] of [[p.progress, '- [x] H428｜'], [p.readme, '- [x] H428｜'], [p.tasks, '- [x] H428｜'], [p.reportIndex, '- [x] H428｜'], [p.inventory, '- [x] H428｜']]) {
  const current = read(file), updated = current.replace(anchor, `${line}\n${anchor}`);
  requireValue(updated !== current, `H429 documentation insert failed for ${file}`);
  put(file, updated);
}
let readme = read(p.readme);
readme = replaceOnce(readme, 'H428已完成；目前1,728來源／1,758主張／1,299群體記錄／4,526成員題材候選、421身份／1,124已知人年（完整分母未知）／2,991日期presence；矩陣416列／415檢查／398缺口／16部分／2僅參考／0完整。指定研究驗收器435/435通過', 'H429已完成；目前1,737來源／1,766主張／1,304群體記錄／4,526成員題材候選、421身份／1,124已知人年（完整分母未知）／2,991日期presence；矩陣417列／416檢查／399缺口／16部分／2僅參考／0完整。指定研究驗收器436/436通過', 'Cannot update README current corpus totals.');
put(p.readme, readme);
let handoff = read(p.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H428', `## Latest checkpoint — H429\n- ${summary.latest_batch_note}\n- Totals: 1737 sources / 1766 claims / 1304 group records / 4526 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2991 date facts. Matrix 417 / 416 / 399 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 436/436 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).`, 'Cannot update CODEX_HANDOFF H428 anchor.');
put(p.handoff, handoff);
let debug = read(p.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H428', `## Current checkpoint — after H429\n- H429 adds the 16期 concert DVD arc from release notice through four dated official video catalogue entries, a planned SHOWROOM session and the October product catalogue. Three factory visitors are named only at group level because the visit date is unknown. No member candidate/year/date count changes; the planned stream remains unconfirmed as-run.\n- Totals: 1737 sources / 1766 claims / 1304 group records / 4526 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2991 date facts. Matrix 417 / 416 / 399 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 436/436 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — after H428`, 'Cannot update DEBUG_HANDOFF H428 anchor.');
put(p.debug, debug);

console.log(JSON.stringify({ batch: 'H429', backup, sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length,
  member_event_rows_added: 0, member_years_added: 0, identity_records_added: 0, date_presence_added: 0, validator: 'pending' }, null, 2));
