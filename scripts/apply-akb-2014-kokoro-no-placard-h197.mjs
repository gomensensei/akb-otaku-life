import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const sourceIds = Array.from({ length: 9 }, (_, index) => `AKB15-S${1025 + index}`);
const claimIds = Array.from({ length: 8 }, (_, index) => `AKB15-C${1031 + index}`);
const eventIds = [
  'akb-2014-kokoro-short-preview-and-digital-release-2014-07-29',
  'akb-2014-team8-47-song-first-tv-performance-2014-07-29',
  'akb-2014-kokoro-staff-version-release-2014-08-04',
  'akb-2014-kokoro-single-release-and-video-award-opening-2014-08-27',
  'akb-2014-kokoro-shibuya-release-day-promotion-2014-08-27',
  'akb-2014-kokoro-first-week-oricon-million-2014-09-02',
  'akb-2014-kokoro-year-end-oricon-sales-2014-12-20',
];
const memberRowId = 'akb15-member-h197-watanabe-kokoro-center-release';
const electionEventId = 'akb-2014-37th-election-final-results-2014-06-07';
if (sources.some((row) => sourceIds.includes(row.id)) || claims.some((row) => claimIds.includes(row.id)) ||
    events.some((row) => eventIds.includes(row.id)) || memberEvents.some((row) => row.id === memberRowId) ||
    matrix.rows.some((row) => row.id === 'H197') || matrix.counts.rows !== 197 || matrix.counts.checks !== 196 ||
    !events.some((row) => row.id === electionEventId) || !events.some((row) => row.id === 'akb-2014-team8-summer-festival-stage')) {
  throw new Error('H197 apply guard failed: duplicate records, missing H196 baseline, or changed existing-event prerequisites.');
}

sources.push(
  {
    id: sourceIds[0], title: 'AKB48官方discography：心のプラカード Type A通常盤規格',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=218&po=3', published_at: null,
    publication_date_status: 'Official catalog page directly opened; catalog publication date is not shown. Product release date is listed as 2014-08-27.', retrieved_at: '2026-10-29',
    source_level: 'A_official_discography_product_and_release_metadata',
    observed_via: 'The catalog lists the Type A standard edition release date, CD/DVD tracks, the Type A choreography video and the listed ¥1,524 before tax price. This describes one package, not every edition, and does not establish player purchase or viewing.',
    content_sensitivity: 'public product metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  },
  {
    id: sourceIds[1], title: 'AKB48官方 2014-07-29：「心のプラカード short ver.」配信預告',
    url: 'https://www.akb48.co.jp/news/detailpage/17125', published_at: '2014-07-29',
    publication_date_status: 'Official news index/search page shows 2014-07-29 and the announcement title; the direct page returned 404.', retrieved_at: '2026-10-29',
    source_level: 'A_official_indexed_digital_preview_notice_direct_archive_404',
    observed_via: 'The indexed notice says the short version was scheduled for iTunes, Recochoku and AKB Mobile at 24:00 July 29 (midnight July 30), and that the music video was to be released the next day. Because the detail page is unavailable, preserve it as an indexed announcement, not proof of each platform’s actual availability or regional access.',
    content_sensitivity: 'public digital-release schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1]],
  },
  {
    id: sourceIds[2], title: '日本電視台《AKBINGO!》2014年7–8月節目檔案',
    url: 'https://www.ntv.co.jp/AKBINGO/oa/index_24.html', published_at: null,
    publication_date_status: 'Broadcaster episode archive directly opened; archive page does not state a separate posting date.', retrieved_at: '2026-10-29',
    source_level: 'A_broadcaster_program_archive_and_episode_schedule',
    observed_via: 'NTV archive lists a July 29 broadcast page describing a TV first performance of Team 8’s first original song 「47の素敵な街へ」; August 19 studio performance of 「心のプラカード」; and August 26 MV coverage. It does not list a full performer roster for the Team 8 segment or prove regional affiliate carriage/individual viewing.',
    content_sensitivity: 'public television program and schedule metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[2]],
  },
  {
    id: sourceIds[3], title: 'AKB48官方 2014-08-04「心のプラカード STAFF Ver.」公告',
    url: 'https://www.akb48.co.jp/news/detailpage/17206', published_at: '2014-08-04',
    publication_date_status: 'Official announcement directly opened and dated 2014-08-04.', retrieved_at: '2026-10-29',
    source_level: 'A_official_staff_video_production_and_release_notice',
    observed_via: 'The notice says 326 staff appeared, filming took about 12 days, and participants were grouped around shared inner thoughts. It invites viewers to watch or dance; it does not identify all individuals, working hours or player participation.',
    content_sensitivity: 'public group staff participation and production timing', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[3]],
  },
  {
    id: sourceIds[4], title: 'AKB48官方「心のプラカード ビデオアワード」活動頁',
    url: 'https://www.akb48.co.jp/page/kokopla/', published_at: null,
    publication_date_status: 'Official activity microsite indexed with the application period; direct retrieval is unsupported for its PHP content type and a subsequent direct attempt returned 404.', retrieved_at: '2026-10-29',
    source_level: 'A_official_video_award_microsite_indexed_rules_page_direct_fetch_unsupported',
    observed_via: 'The official indexed page lists an application period from 2014-08-27 through 2015-07-31 and invites fans, local governments, companies and schools to make dance videos. Its copy says selected interesting works may be introduced on the official YouTube channel. Do not claim guaranteed publication, a winner, legal eligibility in every jurisdiction or any player submission.',
    content_sensitivity: 'public fan-submission campaign and its rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[4]],
  },
  {
    id: sourceIds[5], title: 'RBB TODAY 2014-08-27：「心のプラカード ビデオアワード」開始',
    url: 'https://www.rbbtoday.com/article/2014/08/27/122775.html', published_at: '2014-08-27T12:04:00+09:00',
    publication_date_status: 'Contemporaneous report directly opened and timestamped 2014-08-27 12:04 JST.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_video_award_submission_notice',
    observed_via: 'RBB reports that submissions opened on August 27 and describes a YouTube dance video made to the short version. This independently corroborates the opening date, not submission volume or any player’s participation.',
    content_sensitivity: 'public campaign intake schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[4]],
  },
  {
    id: sourceIds[6], title: 'Billboard Japan 2014-08-27 澀谷發售日宣傳報道',
    url: 'https://www.billboard-japan.com/d_news/detail/22124/2', published_at: '2014-08-27T18:57:00+09:00',
    publication_date_status: 'Contemporaneous article directly opened and timestamped 2014-08-27 18:57 JST.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_release_day_city_promotion_report',
    observed_via: 'Billboard reports 20 women with placards in Shibuya, a large ad truck, life-size member panels at Shibuya PARCO park-street plaza, and displayed MV wardrobe and a handwritten placard. It is an outlet account of the promotion, not player attendance or universal public reaction.',
    content_sensitivity: 'public city promotion and displayed merchandise', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[5]],
  },
  {
    id: sourceIds[7], title: '日刊スポーツ 2014-09-02「心のプラカード」初週榜與握手券報道',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20140902-1360299.html', published_at: '2014-09-02T07:53:00+09:00',
    publication_date_status: 'Contemporaneous article directly opened and timestamped 2014-09-02 07:53 JST.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_oricon_weekly_sales_and_label_statement_report',
    observed_via: 'Nikkansports reports first-week Oricon weekly sales of 1.006 million copies, first place, and the 18-consecutive/19th-overall million-copy run. It attributes to the record company that including a handshake ticket had been discussed and was ultimately done. The article’s conclusion about fans valuing handshake opportunities is the outlet’s interpretation, not treated as a general fact.',
    content_sensitivity: 'public chart sales and attributed commercial decision', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[6]],
  },
  {
    id: sourceIds[8], title: 'ORICON 2014年度音樂年榜：心のプラカード推定累積銷量',
    url: 'https://bigiphealthcheck.oricon.co.jp/special/47530/2/', published_at: '2014-12-20',
    publication_date_status: 'ORICON annual ranking page directly opened and dated 2014-12-20 (updated 2014-12-25); exact sales cutoff dates are not listed in the page.', retrieved_at: '2026-10-29',
    source_level: 'A_chart_owner_annual_estimated_cumulative_sales',
    observed_via: 'The 2014 annual single ranking places 「心のプラカード」 at No. 5 with estimated cumulative sales of 1,058,059 and lists its August 27 release date. This annual chart measure is separate from the contemporaneous first-week figure; neither number is an RIAJ shipment figure or distinct-person count.',
    content_sensitivity: 'public annual sales ranking and estimate', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[7]],
  },
);

claims.push(
  {
    id: claimIds[0], claim: 'AKB48官方discography列《心のプラカード》Type A通常盤於2014-08-27發售，CD/DVD組合價1,524円未稅；DVD包含主打歌Music Video及Type A振付影片。此為單一版本規格，不代表角色購買或觀看。',
    source_ids: [sourceIds[0]], event_date: '2014-08-27', known_since: null, date_precision: 'Official catalog lists product release date; its page posting date is unknown.',
    verification_status: 'official_discography_directly_opened; one_package_price_and_contents_verified',
    claim_type: '2014_KOKORO_NO_PLACARD_TYPE_A_RELEASE_AND_DANCE_VIDEO', module: 'SONG_RELEASE_AND_OPTIONAL_HOME_MEDIA',
    sensitivity: 'public product metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep this Type A regular-edition price and feature list separate from other editions and from actual player access.',
  },
  {
    id: claimIds[1], claim: 'AKB48官方索引於2014-07-29預告《心のプラカード（short ver.）》當晚24時（7月30日0時）在iTunes、レコチョク及AKB Mobile配信，並稱MV翌日解禁；公告細頁直連404。平台是否在每個地區可用、個人是否付費／收看未知。',
    source_ids: [sourceIds[1]], event_date: '2014-07-29', known_since: '2014-07-29', date_precision: 'Official indexed announcement date; direct detail page retrieval returned 404.',
    verification_status: 'official_indexed_schedule_only; direct_archive_404; actual_regional_access_unknown',
    claim_type: '2014_KOKORO_SHORT_VERSION_DIGITAL_PREVIEW_ANNOUNCEMENT', module: 'DIGITAL_PRE_RELEASE_ACCESS',
    sensitivity: 'public digital distribution schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep announcement and intended platform schedule distinct from completed delivery or local access.',
  },
  {
    id: claimIds[2], claim: '日本電視台《AKBINGO!》節目檔案列2014-07-29 Team 8首支原創歌「47の素敵な街へ」電視初披露、8月19日「心のプラカード」攝影棚表演及8月26日MV介紹。當次Team 8完整出演名單及各地聯播／玩家收看未知。',
    source_ids: [sourceIds[2]], event_date: '2014-07-29/2014-08-26', known_since: null, date_precision: 'Broadcaster archive lists three separate episode dates; separate posting dates are unknown.',
    verification_status: 'broadcaster_episode_archive_directly_opened; episode_listings_named; individual_access_unknown',
    claim_type: '2014_KOKORO_AND_TEAM8_TELEVISION_EXPOSURE', module: 'TELEVISION_AND_REGIONAL_MEDIA_ACCESS',
    sensitivity: 'public broadcast program record', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not infer complete cast, affiliate carriage, local reception or player viewing from a broadcaster archive.',
  },
  {
    id: claimIds[3], claim: 'AKB48官方2014-08-04公告稱《心のプラカード STAFF Ver.》共有326名員工出演、約12日拍攝，並邀請觀眾觀看或跳舞。這是官方製作口徑，不是全體公司員工數或玩家參與記錄。',
    source_ids: [sourceIds[3]], event_date: '2014-08-04', known_since: '2014-08-04', date_precision: 'Official notice dated 2014-08-04.',
    verification_status: 'official_staff_video_notice_directly_opened; staff_count_and_approximate_production_duration_attributed',
    claim_type: '2014_KOKORO_STAFF_VIDEO_326_AND_TWELVE_DAYS', module: 'COLLECTIVE_FAN_CREATION_AND_DANCE',
    sensitivity: 'public group staff participation', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'No individual worker identities, schedules or player attendance inferred.',
  },
  {
    id: claimIds[4], claim: 'AKB官方Video Award活動索引列投稿期間為2014-08-27至2015-07-31，邀請粉絲、自治體、企業及學校以短版歌曲製作舞蹈影片，合適作品可獲官方YouTube介紹；頁面直接擷取不支援，RBB於2014-08-27同期確認收件開始。投稿資格、授權適用地區、入選及玩家參與未知。',
    source_ids: [sourceIds[4], sourceIds[5]], event_date: '2014-08-27/2015-07-31', known_since: '2014-08-27', date_precision: 'Official indexed page provides the campaign window; RBB timestamps the intake opening.',
    verification_status: 'official_indexed_campaign_terms_plus_contemporaneous_start_date_confirmation; direct_page_fetch_unsupported',
    claim_type: '2014_KOKORO_VIDEO_AWARD_FAN_SUBMISSION_WINDOW', module: 'FAN_CREATED_VIDEO_AND_PUBLIC_PARTICIPATION',
    sensitivity: 'public user-generated video campaign; consent and music-rights conditions apply', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'A possible official feature is not guaranteed. Do not claim a winner, player submission or unrestricted reuse rights.',
  },
  {
    id: claimIds[5], claim: 'Billboard Japan於2014-08-27報道澀谷發售日宣傳，包括20名手持告示牌的女性、大型宣傳車、渋谷PARCO廣場成員立牌及MV服裝／手寫告示牌展示。這是該媒體所記活動，不證明玩家路過或出席。',
    source_ids: [sourceIds[6]], event_date: '2014-08-27', known_since: '2014-08-27T18:57:00+09:00', date_precision: 'Contemporaneous report timestamped 18:57 JST.',
    verification_status: 'contemporaneous_city_promotion_report_directly_opened; individual_attendance_unknown',
    claim_type: '2014_KOKORO_SHIBUYA_RELEASE_DAY_PROMOTION', module: 'REGIONAL_CITY_PROMOTION_AND_OPTIONAL_EXPOSURE',
    sensitivity: 'public city marketing/display', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Attribute counts and objects to Billboard; do not generalize attention or infer a member-player encounter.',
  },
  {
    id: claimIds[6], claim: '日刊スポーツ於2014-09-02轉述ORICON初週100.6萬枚、首登第1，並稱連續18作及總計第19作達百萬；同篇轉述唱片公司曾討論是否附握手券、最後有封入。初週銷量是榜單售出枚數，版本／握手資格細節未由此篇完整定義。',
    source_ids: [sourceIds[7]], event_date: '2014-08-25/2014-08-31', known_since: '2014-09-02T07:53:00+09:00', date_precision: 'Reported chart week and publication timestamp; article does not specify individual purchase timing.',
    verification_status: 'contemporaneous_outlet_report_of_oricon_weekly_chart_and_attributed_label_comment',
    claim_type: '2014_KOKORO_FIRST_WEEK_ORICON_SALES_AND_HANDSHAKE_TICKET_REPORT', module: 'CHART_SALES_AND_EVENT_ACCESS',
    sensitivity: 'public chart data and commercial product feature', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not turn copies into unique buyers, ticket access, individual fan loyalty or the reporter’s interpretation into a verified social fact.',
  },
  {
    id: claimIds[7], claim: 'ORICON於2014-12-20公布的年度單曲榜將《心のプラカード》列第5位、推定累積銷售1,058,059枚，另列發售日2014-08-27。此年榜估算與同期報道的初週約100.6萬枚是不同期間累積，均不是獨立聽眾／粉絲數或RIAJ出貨認證。',
    source_ids: [sourceIds[8]], event_date: '2014', known_since: '2014-12-20', date_precision: 'Annual ranking release date is 2014-12-20; exact underlying cutoff dates are not shown.',
    verification_status: 'chart_owner_annual_estimate_directly_opened; cutoff_window_unknown',
    claim_type: '2014_KOKORO_ORICON_ANNUAL_ESTIMATED_CUMULATIVE_SALES', module: 'LONG_TAIL_CHART_AND_PUBLIC_MEMORY',
    sensitivity: 'public annual ranking and estimate', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep annual estimate distinct from the first-week result and from shipment certifications.',
  },
);

events.push(
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-07-29', known_since: '2014-07-29',
    kind: 'kokoro_short_version_and_music_video_release_announcement', source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
    actual_attendance: 'The official index records an announcement of a midnight digital short-version release and a next-day MV release; direct notice is 404. Individual delivery/availability is not confirmed.',
    playability: 'research_only; possible media contact is scheduled, not proven for any player, region or account.',
    group_relation: 'An optional digital preview before the physical release; distinct from the later staff dance video and viewer-submission campaign.',
    related_event_ids: [eventIds[1], eventIds[2], eventIds[3]], verification_status: 'official_indexed_announcement_direct_page_404',
    scope_note: 'Do not infer the player purchased a download, saw the MV, or could use the named services outside their supported areas.',
  },
  {
    id: eventIds[1], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-07-29', known_since: null,
    kind: 'team8_first_original_song_television_first_performance', source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    actual_attendance: 'NTV program archive lists a TV first performance of Team 8’s first original song 「47の素敵な街へ」 and notes its planned inclusion on the theater edition. The segment roster is not named.',
    playability: 'research_only; a local fan might recognize the song’s regional theme, or encounter the main single instead, or miss the broadcast. Do not assign a prefecture representative without a sourced cast list.',
    group_relation: 'A Team 8 / theater-edition branch on the same release path; connects regional identity and the main single’s wider campaign without making one group the other’s cast.',
    related_event_ids: ['akb-2014-team8-summer-festival-stage', eventIds[3]], verification_status: 'broadcaster_episode_archive_directly_opened',
    scope_note: 'Episode archive does not give the full participating lineup or regional affiliate schedule.',
  },
  {
    id: eventIds[2], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-08-04', known_since: '2014-08-04',
    kind: 'kokoro_staff_version_326_workers_and_group_dance', source_ids: [sourceIds[3]], claim_ids: [claimIds[3]],
    actual_attendance: 'Official notice says 326 staff appeared and filming took around 12 days; it invited audiences to watch or dance. A player’s viewing or participation is unknown.',
    playability: 'research_only; possible branches include watch, learn the steps, dance privately, organize with colleagues, share a sign-only response, or skip.',
    group_relation: 'A low-cost collective media route that can precede the CD release, without requiring a member visit or purchase.',
    related_event_ids: [eventIds[0], eventIds[3], eventIds[4]], verification_status: 'official_staff_video_announcement_directly_opened',
    scope_note: 'Do not turn 326 into all-company headcount or presume a common work schedule.',
  },
  {
    id: eventIds[3], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-08-27', known_since: '2014-08-27',
    kind: 'kokoro_single_release_and_video_award_intake_opening', source_ids: [sourceIds[0], sourceIds[4], sourceIds[5]], claim_ids: [claimIds[0], claimIds[4]],
    actual_attendance: 'Official catalog lists the physical release; official indexed Video Award terms and RBB report place submission intake opening on release day. No player purchase, eligibility or submission is established.',
    playability: 'research_only; a player could hear it via a disc, TV, short download, staff version, friend, school or work group; purchase, entry and upload remain optional.',
    group_relation: 'Connects election-selected single work, physical package options and a year-long participatory-video window; the promo does not establish a guaranteed audience or prize.',
    related_event_ids: [eventIds[0], eventIds[1], eventIds[2], eventIds[4], eventIds[5], eventIds[6], 'akb-2014-37th-election-final-results-2014-06-07'],
    verification_status: 'official_catalog_directly_opened; campaign_period_indexed_and_start_date_reported_same_day',
    scope_note: 'The indexed campaign page states a period through 2015-07-31 but direct fetching is unsupported. Selected features are possible, not guaranteed.',
  },
  {
    id: eventIds[4], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-08-27', known_since: '2014-08-27T18:57:00+09:00',
    kind: 'shibuya_release_day_city_promotion', source_ids: [sourceIds[6]], claim_ids: [claimIds[5]],
    actual_attendance: 'Billboard reports the Shibuya placard group, ad truck and PARCO plaza displays. The report is not evidence that a player passed by or visited.',
    playability: 'research_only; a Tokyo resident might pass the activation en route, someone with a shift might arrive after it, and a distant player might see a report later or never.',
    group_relation: 'A location-specific promotion route distinct from broadcast, home media and user-created-video paths.',
    related_event_ids: [eventIds[3]], verification_status: 'contemporaneous_city_event_report_directly_opened',
    scope_note: 'Media-observed promotion only; no member meet-and-greet or player encounter inferred.',
  },
  {
    id: eventIds[5], generation: null, member_ids: [], member_names_ja: [], event_date: '2014-08-25/2014-08-31', known_since: '2014-09-02T07:53:00+09:00',
    kind: 'kokoro_first_week_oricon_million_and_handshake_ticket_report', source_ids: [sourceIds[7]], claim_ids: [claimIds[6]],
    actual_attendance: 'Nikkansports reports 1.006 million first-week copies and first place, plus its attributed record-company note about a handshake ticket. These are article statements; product version details, individual purchase and event access remain unknown.',
    playability: 'research_only; a buyer might value the disc, song, a specific package or a future handshake, while a shift worker, overseas fan or non-buyer may skip; no guaranteed event eligibility.',
    group_relation: 'Links sales reporting to an optional in-person access incentive; distinct from the earlier election ballot serial included with the 36th single.',
    related_event_ids: [eventIds[3], eventIds[6], 'akb-2014-37th-election-voting-window-2014-05-20'],
    verification_status: 'contemporaneous_media_chart_and_label_statement_report; per-edition_rules_unknown',
    scope_note: 'Do not equate chart copies to people, or handbook reporting to full ticket terms or unique fans.',
  },
  {
    id: eventIds[6], generation: null, member_ids: [], member_names_ja: [], event_date: '2014', known_since: '2014-12-20',
    kind: 'kokoro_oricon_annual_cumulative_sales_ranking_published', source_ids: [sourceIds[8]], claim_ids: [claimIds[7]],
    actual_attendance: 'ORICON year ranking lists estimated cumulative 1,058,059 copies and place No. 5; underlying exact cutoff window is not shown.',
    playability: 'research_only; a character may notice the later annual recap, compare it with first-week news, or never follow chart reports.',
    group_relation: 'A later public chart endpoint, distinct from the first week and from member or player-level popularity.',
    related_event_ids: [eventIds[5]], verification_status: 'ORICON_annual_ranking_directly_opened_cutoff_unknown',
    scope_note: 'Do not combine this cumulative estimate with first-week counts as separate copies or label either as label shipments.',
  },
);

const electionResult = events.find((row) => row.id === electionEventId);
electionResult.related_event_ids = [...new Set([...(electionResult.related_event_ids ?? []), eventIds[3]])];
memberEvents.push({
  id: memberRowId, generation: 3, cohort: '3期', member_id: 'akb-candidate:g3-watanabe-mayu', member_name_ja: '渡辺麻友',
  event_date: '2014-08-27', announcement_date: '2014-08-27', known_since: '2014-08-27',
  kind: '2014_37th_single_center_release_and_public_campaign', topic_group: '2014_kokoro_no_placard_center_release_and_fan_video',
  related_event_id: eventIds[3], related_event_ids: [eventIds[3], eventIds[4], eventIds[5], eventIds[6], electionEventId],
  source_ids: [sourceIds[0], sourceIds[6]], claim_ids: [claimIds[0], claimIds[5]],
  verification_status: 'official_release_package_plus_contemporaneous_report_identifies_watanabe_as_center; identity_remains_provisional_member_candidate',
  content_sensitivity: 'public single-center role and city promotion; no private member-player contact inferred',
  member_year_counted: false, member_year_count_reason: 'This identity remains an exploratory generation-3 candidate rather than a canonical member-year row in the current chronology. Preserve the dated public work but do not add a verified member-year until identity/interval mapping is reconciled.',
  research_target_tier: 'historical_kami8_priority_8_topics',
  participation_role: 'Billboard Japan identifies Watanabe as the single center and describes the release-day promotion around her image and MV costume.',
  playability: 'research_only; no runtime release encounter, player purchase, city visit, video submission or member response is implemented',
  date_precision: 'Official catalog lists 2014-08-27 product release; Billboard reports same-day city promotion.',
  scope_note: 'Keep her single-center public work separate from H196’s election-result/speech topic. Identity remains provisional; no verified member-year or player meeting is inferred.',
});

matrix.rows.push({
  id: 'H197', subject: '2014年「心のプラカード」：Team 8電視披露、STAFF Ver.、粉絲Video Award、澀谷宣傳及銷售口徑', year_range: '2014–2015',
  claim_ids: claimIds, claim_source: `${pack}/claims.json`,
  research_status: 'Official discography and announcements support the August 27 release, one Type A product price/format, the July preview notice and a 326-staff/12-day dance video. NTV lists Team 8’s first original-song TV performance and two later single exposures. The official indexed Video Award window runs through July 31, 2015 and RBB confirms the start. Billboard reports Shibuya release-day promotion. Nikkansports relays first-week Oricon 1.006 million and a record-company handshake-ticket statement; ORICON annual estimated cumulative sales are 1,058,059. No local player access is established. Watanabe’s public center role is kept as a provisional identity topic and adds no verified member-year.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep Type A price and content scoped to that edition. Preserve NTV episode listings without inventing full Team 8 cast or regional reception. The Video Award is optional, selected features are not guaranteed, and direct terms-page fetching is limited. Attribute Shibuya details to Billboard. Keep Nikkansports’ first-week reported Oricon figure separate from ORICON annual estimate; neither equals unique buyers or RIAJ shipments. Attribute the handshake-ticket report without inventing per-edition eligibility, dates or access. Do not count Watanabe as a verified AKB48 member-year until canonical mapping is resolved. All encounters remain research-only and runtime unchanged.',
  evidence: [...sourceIds.map((id) => `${pack}/sources.json#${id}`), ...claimIds.map((id) => `${pack}/claims.json#${id}`),
    ...eventIds.map((id) => `${pack}/events.json#${id}`), `${pack}/member-events.json#${memberRowId}`],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds nine sources, eight claims, seven group events and one uncounted member-work candidate. No verified member-year, runtime, save/replay or playthrough changed.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ added_sources: sourceIds, added_claims: claimIds, added_events: eventIds, updated_event: electionEventId, member_row: memberRowId, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, null, 2));
