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
    id: 'AKB15-S948',
    title: 'J-CAST同期報道：〈Beginner〉PV傳聞、先行放映及King Records回應',
    url: 'https://www.j-cast.com/2010/10/15078354.html?p=all',
    published_at: '2010-10-15',
    publication_date_status: 'Contemporaneous article published 2010-10-15 19:50; includes an attributed response from King Records.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_report_with_attributed_label_response',
    observed_via: 'J-CAST reports the ORIGINAL Beginner music video had been screened at the 2010-09-21 janken event and the 2010-10-10 Tokyo Aki Matsuri. It reports online rumors that criticism had stopped the video from appearing on the CD/DVD, then quotes King Records saying the original version had not been planned for the CD in the first place; on October 15 the company said its eventual release form had not been decided. This is one contemporary report of the rumor and company response, not evidence that all fans believed it or a complete production history.',
    content_sensitivity: 'public media-release discussion involving disturbing fictional video content; graphic details intentionally omitted',
    rights_status: 'metadata_and_paraphrase_only; no video, screenshot, article text, or leaked clip mirrored',
    claims: ['AKB15-C944', 'AKB15-C945'],
  },
  {
    id: 'AKB15-S949',
    title: 'RBB TODAY同期報道：PV版本分流、GyaO!預覽與Recochoku發布提示',
    url: 'https://www.rbbtoday.com/article/2010/10/26/71548.html',
    published_at: '2010-10-26',
    publication_date_status: 'Contemporaneous article published 2010-10-26 15:58.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_report_with_attributed_label_warning',
    observed_via: 'RBB reports a GyaO! digest preview of the DVD version; describes that version as re-edited around dance footage and making-of material; says the ORIGINAL version was to begin distribution on Recochoku the next day; and quotes a King Records notice warning that the clip contains some intense visual scenes and asking customers to read the service caution before deciding. The article does not establish overseas platform access, exact digital price, device compatibility, or the rationale/timeline for editing.',
    content_sensitivity: 'content-warning and version/access metadata; no graphic imagery reproduced',
    rights_status: 'metadata_and_paraphrase_only; no video, screenshot, article text, or image mirrored',
    claims: ['AKB15-C946'],
  },
  {
    id: 'AKB15-S950',
    title: 'Searchina同期報道（Livedoor轉載）：Recochoku原版影片日榜與首日下載比較',
    url: 'https://news.livedoor.com/article/detail/5111761/',
    published_at: '2010-11-02',
    publication_date_status: 'Searchina article republished by Livedoor on 2010-11-02 08:02; it refers to Recochoku figures announced 2010-10-28.',
    retrieved_at: '2026-10-28',
    source_level: 'B_syndicated_contemporaneous_report_of_platform_chart',
    observed_via: 'The Searchina report says Recochoku’s 2010-10-28 video-clip daily chart placed Beginner ORIGINAL VER. at No. 1 and describes this as six consecutive AKB48 video-clip chart debuts at No. 1; it also compares first-day downloads with Heavy Rotation as about three times higher. The underlying Recochoku chart page or exact download ledger was not retrieved; no absolute count, unique viewers, fan consensus, or chart causality is inferred.',
    content_sensitivity: 'public platform chart report only; graphic scenes not described',
    rights_status: 'metadata_and_paraphrase_only; syndicated text and article image not mirrored',
    claims: ['AKB15-C947'],
  },
  {
    id: 'AKB15-S951',
    title: 'King Records官方商品目錄：《Beginner》Type A的DVD版名稱',
    url: 'https://www.kingrecords.co.jp/cs/g/gKIZM-63/',
    published_at: '2010-10-27',
    publication_date_status: 'Official product entry lists 2010-10-27 as release date; page publication timestamp is not displayed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_label_product_catalog',
    observed_via: 'King Records’ Type A product catalog lists the 2010-10-27 release and names the included video as 「Ｂｅｇｉｎｎｅｒ MUSIC CLIP ＜DVD VER.＞」, alongside several formation-video versions. The catalog confirms a product label and contents list; it does not describe the original cut, why it differed, or what any purchaser watched.',
    content_sensitivity: 'public product catalog metadata',
    rights_status: 'metadata_and_brief_titles_only; no product image or video mirrored',
    claims: ['AKB15-C946'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C944',
    claim: 'J-CAST於2010-10-15報道，《Beginner》Original Version曾於9月21日「19thシングル選抜じゃんけん大会」及10月10日「東京秋祭り」放映。這是同期報道的兩次公開放映日期，不等同完整場次、完整觀眾名單或某位玩家曾在場。',
    source_ids: ['AKB15-S948'],
    event_date: '2010-09-21/2010-10-10',
    known_since: '2010-10-15',
    date_precision: 'The two screening dates are retrospectively described in a contemporaneous report published 2010-10-15; no full audience list is given.',
    verification_status: 'verified_contemporaneous_report_of_two_screenings; individual_attendance_unknown',
    claim_type: 'BEGINNER_ORIGINAL_VIDEO_PRE_RELEASE_SCREENINGS',
    module: 'GROUP_MEDIA_EVENT_AND_PLAYER_MEMORY_GATE',
    sensitivity: 'public screening dates; disturbing fictional content not described',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Do not infer the fictional player attended either event or reproduce graphic footage; a memory is available only if attendance/access is established in that life.',
  },
  {
    id: 'AKB15-C945',
    claim: 'J-CAST於2010-10-15記錄了網上「因批評而停止收錄」的說法，並引述King Records表示原版PV一開始就沒有計劃收錄於新單曲CD，且當日尚未決定之後以何種形式公開。此為一篇媒體報道中的傳聞與公司答覆；不將傳聞升格成已證實的粉絲共識，亦不推定完整剪輯決策過程。',
    source_ids: ['AKB15-S948'],
    event_date: '2010-10-15',
    known_since: '2010-10-15',
    date_precision: 'Contemporaneous article date; the reported company response is attributed to that interview.',
    verification_status: 'verified_contemporaneous_report_of_rumor_and_attributed_label_response; production_decision_history_incomplete',
    claim_type: 'BEGINNER_ORIGINAL_VIDEO_RUMOR_AND_LABEL_RESPONSE',
    module: 'MEDIA_RUMOR_CORRECTION_AND_SOURCE_CONFLICT',
    sensitivity: 'public statement about release treatment; no graphic footage reproduced',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Keep the rumor attributed as a reported online claim and the reply attributed to King Records; do not call this universal fan reaction or definitive editorial history.',
  },
  {
    id: 'AKB15-C946',
    claim: 'RBB於2010-10-26報道，GyaO!公開《Beginner》DVD Version的節錄，並說原版將於翌日經Recochoku開始配信；報道引述King Records提醒用戶片中有數個較強烈的影像表現。King Records官方Type A目錄則明列商品隨附版本為「Beginner MUSIC CLIP ＜DVD VER.＞」。RBB將DVD版描述為舞蹈與幕後影像的再編輯，惟現有資料未核實改剪原因、剪輯時間線、平台地區限制或玩家裝置／帳戶是否兼容。',
    source_ids: ['AKB15-S949', 'AKB15-S951'],
    event_date: '2010-10-27',
    known_since: '2010-10-26',
    date_precision: 'RBB’s advance article is dated 2010-10-26 and describes Recochoku distribution planned to start the following day; official King Records product catalog dates the DVD release 2010-10-27.',
    verification_status: 'official_catalog_confirms_dvd_version_label; contemporaneous_RBB_reports_original_distribution_and_warning; access_and_editing_rationale_unknown',
    claim_type: 'BEGINNER_DVD_AND_ORIGINAL_VIDEO_DISTRIBUTION_ROUTES',
    module: 'OPTIONAL_MEDIA_VARIANTS_AND_CONTENT_WARNING',
    sensitivity: 'disturbing fictional imagery; warning language retained without scene detail',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Offer a neutral summary, the separate DVD version, or skipping the video. Do not reproduce graphic imagery or assume access to Recochoku/GyaO! outside a verified service area/device.',
  },
  {
    id: 'AKB15-C947',
    claim: 'Searchina經Livedoor於2010-11-02報道，Recochoku的10月28日Video Clip日榜由《Beginner》Original Version初登場第一，並稱首日下載量約為前作《ヘビーローテーション》的三倍。原始平台榜單及絕對下載數未取得；此為單一同期轉載報道，不代表三倍用戶、全體粉絲反應或普遍觀看。',
    source_ids: ['AKB15-S950'],
    event_date: '2010-10-28',
    known_since: '2010-11-02',
    date_precision: 'The cited platform chart date is 2010-10-28; the syndication report was published 2010-11-02.',
    verification_status: 'contemporaneous_syndicated_report_of_platform_chart; primary_chart_and_absolute_downloads_unavailable',
    claim_type: 'BEGINNER_ORIGINAL_VIDEO_RECOCHOKU_DAILY_CHART_REPORT',
    module: 'DELAYED_MEDIA_RECEPTION_AND_PLATFORM_CHART',
    sensitivity: 'public chart report; no graphic content or viewer data',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Do not convert relative downloads into an absolute count, unique viewers, or universal enthusiasm.',
  },
];

const groupEventRows = [
  {
    id: 'akb-2010-beginner-original-video-pre-release-screenings',
    generation: null,
    group_relation: 'AKB48 promotional video presentation at two group events before the single release, as reported by contemporary press.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-09-21/2010-10-10',
    known_since: '2010-10-15',
    kind: 'group_promotional_video_pre_release_screenings',
    source_ids: ['AKB15-S948', 'AKB15-S949'],
    claim_ids: ['AKB15-C944'],
    verification_status: 'two screening dates are reported contemporaneously; full cast and audience access unknown',
    actual_attendance: 'No source identifies a fictional player or complete event audience; only the two reported group screenings are recorded.',
    playability: 'research_only; a player who attended a sourced event may remember seeing a preview; other lives can first learn of it through later reporting or not encounter it.',
    related_event_ids: ['akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut', 'akb-2010-beginner-single-release'],
    scope_note: 'The dates are 2010-09-21 janken event and 2010-10-10 Tokyo Aki Matsuri. Do not infer a complete audience, show duration, member-by-member attendance, or personal viewing. No disturbing image detail is reproduced.',
  },
  {
    id: 'akb-2010-beginner-original-video-rumor-and-label-response',
    generation: null,
    group_relation: 'Contemporaneous media coverage of online release rumors and an attributed King Records response.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-10-15',
    known_since: '2010-10-15',
    kind: 'contemporaneous_media_rumor_and_label_response',
    source_ids: ['AKB15-S948'],
    claim_ids: ['AKB15-C945'],
    verification_status: 'one contemporaneous article records rumor and label response; population prevalence and complete production history unknown',
    actual_attendance: 'not_applicable; a news report, not a live event.',
    playability: 'research_only; if a character sees the report, they may repeat the rumor, wait for a clearer source, ignore it, or avoid the video topic; no reaction is imposed on players who never encounter the story.',
    related_event_ids: ['akb-2010-beginner-original-video-pre-release-screenings', 'akb-2010-beginner-single-release'],
    scope_note: 'The article reports King Records saying the original was never planned for the single CD and that no future release form was decided as of October 15. Keep this separate from later October 26 distribution reporting; do not claim criticism caused the version split.',
  },
  {
    id: 'akb-2010-beginner-original-and-dvd-video-release-routes',
    generation: null,
    group_relation: 'AKB48 single tie-in media with separately identified DVD and reported digital video routes.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-10-27',
    known_since: '2010-10-26',
    kind: 'two_reported_promotional_video_versions_and_release_channels',
    source_ids: ['AKB15-S949', 'AKB15-S951'],
    claim_ids: ['AKB15-C946'],
    verification_status: 'King catalog confirms DVD VER label; RBB reports a preview, planned Recochoku release and content warning; platform geography and edit rationale unknown',
    actual_attendance: 'not_applicable; media release and product-route report, not evidence of player access or viewing.',
    playability: 'research_only; a player can choose a neutral notice, the DVD edition if actually available, the reported digital route only if compatible/available, or no video. No purchase, device, account, region, or content tolerance is assumed.',
    related_event_ids: ['akb-2010-beginner-single-release', 'akb-2010-beginner-original-video-rumor-and-label-response'],
    scope_note: 'King’s product catalog names a DVD VER. RBB describes an edited DVD version and a planned Recochoku original-version start on October 27 with a warning. The reason and timeline for editing are not settled; graphic imagery is omitted.',
  },
  {
    id: 'akb-2010-beginner-original-video-recochoku-chart-report',
    generation: null,
    group_relation: 'Contemporary media report on the Recochoku video-clip daily chart.',
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-10-28',
    known_since: '2010-11-02',
    kind: 'reported_digital_video_platform_chart_result',
    source_ids: ['AKB15-S950'],
    claim_ids: ['AKB15-C947'],
    verification_status: 'single syndicated report describes No. 1 chart entry and relative first-day downloads; primary platform ledger unavailable',
    actual_attendance: 'not_applicable; platform chart report, not a viewer count.',
    playability: 'research_only; a character may encounter the ranking later in media or conversation, or not care about platform charts. No video viewing, download, purchase or fan-score change is required.',
    related_event_ids: ['akb-2010-beginner-original-and-dvd-video-release-routes'],
    scope_note: 'Use only the report’s No. 1 and relative “about three times” comparison. No absolute downloads, unique users, overseas access or universal fan response is supported.',
  },
];

const historyRow = {
  id: 'H183',
  subject: '〈Beginner〉Original／DVD PV：先行放映、傳聞、警示與數碼回看路徑',
  year_range: '2010',
  claim_ids: claimRows.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Contemporaneous J-CAST reports two pre-release screenings and quotes King Records saying the ORIGINAL version was never planned as a CD extra and no future publication route had yet been decided on 2010-10-15. RBB reports a GyaO! digest of the DVD version, a planned Recochoku original-version release the next day, and a King Records caution. King Records’ product catalog independently labels the CD/DVD inclusion as DVD VER. Searchina/Livedoor later reports a Recochoku daily chart result. The production edit rationale, exact service availability, primary platform chart ledger, absolute downloads, and player exposure remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the 2010-09-21 and 2010-10-10 reported screenings separate from the 2010-10-15 media story and the October 26/27 release-route report. Attribute the reported online rumor to the article and the “not originally planned for CD” response to King Records through J-CAST; do not turn either into universal fan opinion or complete production history. The King catalog confirms a DVD VER label; RBB describes a re-edited dance/making-of version and a Recochoku release with warning, but exact edit rationale/timeline and platform/device/region availability remain unknown. The November chart story is one syndicated report and supplies no absolute view count. Offer content warning, neutral summary, alternative version if actually available, opt-out, later discovery, or no exposure; do not reproduce graphic footage or require viewing, purchase, attendance, agreement, or fan-score response. A past screening can become personal memory only when the player’s own timeline establishes attendance. All encounter writing remains research-only until connected to runtime/save/replay and played.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...groupEventRows.map((row) => `${pack}/events.json#${row.id}`),
    `${pack}/events.json#akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut`,
    `${pack}/events.json#akb-2010-beginner-single-release`,
    'docs/research/akb-2010-beginner-video-version-and-media-route-h183.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research and original sensitive-content-aware encounter design only. No runtime, save, replay, regional service availability, video playback, or player route is implemented or tested.',
};

const expectedCounts = { sources: 947, claims: 943, events: 763, memberEvents: 2875 };
if (sources.length !== expectedCounts.sources || claims.length !== expectedCounts.claims || events.length !== expectedCounts.events || memberEvents.length !== expectedCounts.memberEvents) throw new Error('H183 base counts changed; re-audit before applying');
if (historyMatrix.rows.some((row) => row.id === 'H183')) throw new Error('H183 already exists; refusing to duplicate the research batch');
if (sourceRows.some((row) => sources.some((existing) => existing.id === row.id))) throw new Error('H183 source IDs already exist');
if (claimRows.some((row) => claims.some((existing) => existing.id === row.id))) throw new Error('H183 claim IDs already exist');
if (groupEventRows.some((row) => events.some((existing) => existing.id === row.id))) throw new Error('H183 group-event IDs already exist');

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
  batch: 'H183', sourcesAdded: sourceRows.length, claimsAdded: claimRows.length,
  groupEventsAdded: groupEventRows.length, memberEventCandidatesAdded: 0, distinctMemberYearsAdded: 0,
  conflictPreserved: 'J-CAST records King Records saying the original was never planned for the CD; later RBB describes the DVD version as re-edited; edit rationale remains unsettled.',
  totalSources: sources.length, totalClaims: claims.length, totalGroupEvents: events.length,
  totalMemberEventCandidates: memberEvents.length, historyMatrixRows: historyMatrix.counts.rows,
  historyMatrixChecks: historyMatrix.counts.checks,
}, null, 2));
