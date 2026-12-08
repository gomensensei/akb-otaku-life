import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json',
  claims: akb + 'claims.json',
  events: akb + 'events.json',
  memberEvents: akb + 'member-events.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  inventory: 'SOURCE_INVENTORY.md',
  researchReport: 'RESEARCH_REPORT.md',
  readme: 'README.md',
  progress: 'PROGRESS.md',
  handoff: 'CODEX_HANDOFF.md',
  debugHandoff: 'DEBUG_HANDOFF.md',
  tasks: 'TASKS.md',
};
const reportPath = 'docs/research/akb-2016-election-preliminary-reveal-media-memory-h420.md';
const backupDir = 'output/r15/backups/H420-2026-11-17-preapply';
const sourceIds = Array.from({ length: 6 }, (_, i) => 'AKB15-S' + (1671 + i));
const claimIds = Array.from({ length: 4 }, (_, i) => 'AKB15-C' + (1704 + i));
const newEventIds = [
  'akb-2016-election-niconico-five-theatre-relay-announcement',
  'akb-2016-niconico-music-award-preliminary-stream-retrospective',
];
const preliminaryEventId = 'akb-2016-45th-sousenkyo-preliminary-results-2016-06-01';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const replaceOnce = (text, before, after, message) => {
  need(text.includes(before), message);
  return text.replace(before, after);
};

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const summary = readJson(paths.summary);
const matrix = readJson(paths.matrix);
need(
  sources.length === 1668 && claims.length === 1703 && events.length === 1260
  && summary.latest_research_batch === 'H419'
  && summary.latest_batch_runtime_changed === false
  && memberEvents.length === 4428
  && summary.member_event_candidates === 4428
  && summary.known_verified_member_year_records === 1070
  && summary.verified_member_year_denominator === null
  && summary.member_date_evidence_facts === 2895
  && matrix.counts.rows === 407 && matrix.counts.checks === 406 && matrix.counts.gap === 389,
  'Expected the H419 baseline; refusing to apply H420 to a changed corpus.',
);
need(
  !matrix.rows.some((x) => x.id === 'H420')
  && newEventIds.every((id) => !events.some((x) => x.id === id))
  && sourceIds.every((id) => !sources.some((x) => x.id === id))
  && claimIds.every((id) => !claims.some((x) => x.id === id))
  && !existsSync(resolve(root, reportPath))
  && !existsSync(resolve(root, backupDir)),
  'H420 artifact, IDs or backup folder already exists; refusing duplicate import or overwrite.',
);
need(events.some((x) => x.id === preliminaryEventId), 'Cannot find the existing 2016 preliminary-result event to enrich.');

const sourceObjects = [
  {
    id: sourceIds[0], title: 'AKB48官方：總選速報發表時五劇場同時直播公告',
    url: 'https://www.akb48.co.jp/news/detailpage/5176856', published_at: '2016-05-25',
    publication_date_status: 'Official search index lists the 2016-05-25 announcement; direct page retrieval returned a cache miss.',
    retrieved_at: '2026-11-17', retrieval_status: 'official_search_index_excerpt_direct_page_cache_miss',
    source_level: 'A_official_announced_simultaneous_theatre_relay_plan',
    observed_via: 'The official AKB48 search-index excerpt states that a special Niconico broadcast was arranged for the June 1 preliminary result and that AKB48, SKE48, NMB48, HKT48 and NGT48 theatre scenes were scheduled for simultaneous relay at the result announcement. The source is an indexed excerpt because its detail page could not be directly opened; it establishes the announced plan, not actual viewer access or complete fulfilment.',
    content_sensitivity: 'public_media_schedule_and_group_event', rights_status: 'Metadata and paraphrase only; no broadcast footage or full copyrighted text copied.',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1], title: 'WEBザテレビジョン：第8回速報特番刊載時程',
    url: 'https://thetv.jp/news/detail/79052/', published_at: '2016-05-31',
    publication_date_status: 'Article is dated 2016-05-31 17:42; directly opened.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_programme_listing_with_internal_schedule_ambiguity',
    source_level: 'B_contemporaneous_tv_listing_and_programme_schedule',
    observed_via: 'The page lists the June 1 Niconico special as beginning at 10:00 and separately says the member pre-show was planned for 19:30. This internal schedule presentation is retained as printed; neither the 10:00 listing nor the 19:30 pre-show is used to assert the exact time that result names were read.',
    content_sensitivity: 'public_programme_schedule', rights_status: 'Metadata and paraphrase only; no image or full article copied.',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2], title: 'ORICON：速報一位の渡辺麻友とAKB48劇場の反応',
    url: 'https://www.oricon.co.jp/news/2072665/full/', published_at: '2016-06-01',
    publication_date_status: 'Article timestamp is 2016-06-01 21:09; directly opened.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_night_reporter_account_of_preliminary_result_scene',
    source_level: 'B_contemporaneous_reporter_observation_and_public_quote',
    observed_via: 'ORICON reports a specific scene at AKB48 Theater during 渡辺麻友’s birthday celebration: after 指原莉乃 was announced second, 渡辺 crouched and hid her face in her knees; the article describes moist eyes, 柏木由紀 jumping with a fist-pump, and a local 「まゆゆ」 chant. These are one reporter’s descriptions of one venue and are not generalized to all fans or treated as proof of private thoughts.',
    content_sensitivity: 'public_member_stage_reaction_and_reporter_observation', rights_status: 'Metadata and paraphrase only; no photo or full article copied.',
    claims: [claimIds[2]],
  },
  {
    id: sourceIds[3], title: '日刊スポーツ：2016年速報結果及び當晚報道',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/1656434.html', published_at: '2016-06-01',
    publication_date_status: 'Article timestamp is 2016-06-01 21:51; directly opened.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_result_and_date_crosscheck',
    source_level: 'B_contemporaneous_result_report',
    observed_via: 'The article confirms that the 8th election preliminary results were announced at the AKB Theatre on June 1 and lists 渡辺麻友, 指原莉乃 and 松井珠理奈 in the top three. It is used as an independent date/result context cross-check; it does not corroborate every ORICON-described gesture or establish audience-wide sentiment.',
    content_sensitivity: 'public_election_result_and_media_context', rights_status: 'Metadata and paraphrase only; no full result table copied.',
    claims: [claimIds[2]],
  },
  {
    id: sourceIds[4], title: 'ドワンゴ官方：ニコニコ生放送「音楽番組アワード2016」結果公告',
    url: 'https://dwango.co.jp/news/3559227847635744124/?BeforeID=943976871243810614', published_at: null,
    publication_date_status: 'Official indexed result does not expose a publication timestamp; a directly opened contemporary archive dates the reported release to 2016-12-28.',
    retrieved_at: '2026-11-17', retrieval_status: 'official_search_index_title_and_metric_excerpt_detail_page_cache_miss',
    source_level: 'A_official_platform_award_methodology_and_release_index',
    observed_via: 'The official search result identifies the Niconico 2016 music-program award and describes the methodology as combining visit, comment and time-shift metrics. Its detail page returned a cache miss and the indexed excerpt does not show the AKB entry’s exact placement or score; the detailed ranking is therefore taken from the contemporaneous secondary archive below, not attributed to a directly opened official result page.',
    content_sensitivity: 'public_platform_metrics_and_award_methodology', rights_status: 'Metadata and paraphrase only; no platform analytics or page text mirrored.',
    claims: [claimIds[3]],
  },
  {
    id: sourceIds[5], title: 'ITライフハック：音楽番組アワード2016月次アーカイブ',
    url: 'https://itlifehack.jp/archives/2016-12.html', published_at: '2016-12-28T13:00:47+09:00',
    publication_date_status: 'The directly opened December archive gives the article timestamp 2016-12-28 13:00:47 JST; the original article permalink itself returned a cache miss.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_month_archive_secondary_report',
    source_level: 'C_contemporaneous_secondary_platform_award_report',
    observed_via: 'The archive article reports that Niconico combined programme visits, comments and time-shift viewing into a point score across about 1,500 official music broadcasts during January 1–December 6, 2016. It lists the June 1 election preliminary special, aggregating six programme pages, at overall #2 with 975,131 points. The figure is a platform composite score, not unique viewers or a public-wide popularity count.',
    content_sensitivity: 'public_platform_ranking_and_aggregated_metrics', rights_status: 'Metadata and paraphrase only; no full article text copied.',
    claims: [claimIds[3]],
  },
];

const claimObjects = [
  {
    id: claimIds[0],
    claim: 'AKB48官方於2016-05-25索引公告中安排6月1日總選速報特別節目，速報發表時預定同時直播AKB48、SKE48、NMB48、HKT48及NGT48五個劇場的現場畫面。官方細頁本次無法直開，故此為官方索引摘錄支持的「已公告安排」；不把它擴大為所有地區都能觀看，亦不單靠公告推定整場直播實際完成。',
    source_ids: [sourceIds[0]], event_date: '2016-06-01', known_since: '2016-05-25',
    date_precision: 'official indexed notice dated May 25 for June 1; relay is scheduled at the result announcement',
    verification_status: 'official_search_index_excerpt_only_detail_page_cache_miss',
    scope: 'Announced multi-theatre media plan; actual delivery, player access, viewer counts, and player attendance are not established.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[1],
    claim: 'WEBザテレビジョン於2016-05-31刊出的節目資料，把6月1日速報特番列為上午10:00起播，同頁另把「速報發表直前SP」列為19:30預定。頁面未釐清上午時段與晚間直前節目的關係；本批只保存其原樣刊載，不據此把速報讀名時間定為上午10時。',
    source_ids: [sourceIds[1]], event_date: '2016-06-01', known_since: '2016-05-31',
    date_precision: 'contemporaneous page lists 10:00 start and 19:30 pre-show; exact result-read time unresolved',
    verification_status: 'directly_opened_contemporaneous_schedule_with_internal_display_ambiguity',
    scope: 'Published schedule text is evidence of a listing, not proof of the broadcast’s exact run-of-show or a player’s access.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[2],
    claim: 'ORICON於6月1日晚報道：速報讀出指原莉乃第2位後，渡辺麻友在AKB48劇場蹲下並把臉埋在膝上，柏木由紀起身揮拳，該場館出現「まゆゆ」應援聲。這是記者對單一劇場及當晚表情／動作的現場描述；日刊スポーツ獨立確認速報於同日在AKB劇場公布及前三名結果背景。既有C96已保存正式速報票數，本主張不複製或改寫該排名，也不把現場反應泛化為全體粉絲共識。',
    source_ids: [sourceIds[2], sourceIds[3]], event_date: '2016-06-01', known_since: '2016-06-01',
    date_precision: 'same-night contemporaneous reports; ORICON is the source for the specific theatre scene',
    verification_status: 'direct_contemporaneous_press_observation_with_independent_result_context',
    scope: 'A public, reporter-attributed scene; no private emotion, member-to-player interaction, or universal fan response is inferred.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[3],
    claim: 'Niconico「音楽番組アワード2016」把約1,500個官方音樂節目的來場、留言及時移視聽合成點數作年度排名；2016-12-28的同期媒體報道列第8回總選速報特番六個節目頁合計第2位、975,131點。官方搜尋索引可確認獎項與合成指標，但細頁直開失敗；排名及數值由同期ITライフハック月檔直接刊載。該分數不是獨立觀眾人數、投票量、售票數或全社會人氣排名。',
    source_ids: [sourceIds[4], sourceIds[5]], event_date: '2016-12-28', known_since: '2016-12-28',
    date_precision: 'official release index date unknown; contemporary report archived Dec 28, 2016',
    verification_status: 'official_index_for_award_metric_plus_direct_secondary_month_archive_for_specific_rank',
    scope: 'Platform-defined composite score and its stated programme-page aggregation; no unique-user, cross-platform, demographic, or public-opinion inference.',
    valid_from: null, valid_to: null,
  },
];

const newEvents = [
  {
    id: newEventIds[0], generation: 0, member_ids: [], member_names_ja: [],
    event_date: '2016-06-01', known_since: '2016-05-25',
    kind: 'officially_announced_niconico_simultaneous_five_theatre_relay',
    title: '五座劇場同一晚入畫：速報直播安排與節目表的時段疑問',
    source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]],
    verification_status: 'Official search-index excerpt records the planned five-theatre relay; a directly opened contemporaneous listing preserves both printed times but does not resolve the exact result-read time.',
    actual_attendance: 'A multi-theatre relay was announced. Player viewing, regional accessibility and a full post-broadcast completion record are not asserted.',
    playability: 'research_only; no Niconico eligibility, stream uptime, regional access, account requirement or player viewing is connected to runtime',
    access: {
      planned_theatre_count: 5,
      planned_groups: ['AKB48', 'SKE48', 'NMB48', 'HKT48', 'NGT48'],
      official_detail_page_directly_opened: false,
      simultaneous_relay_status: 'official_search_index_says_scheduled',
      tv_listing_start_printed_jst: '2016-06-01T10:00+09:00',
      pre_show_start_printed_jst: '2016-06-01T19:30+09:00',
      exact_result_read_time_resolved: false,
      regional_access_known: false,
      player_viewing_known: false,
    },
    related_event_ids: [preliminaryEventId],
    scope_note: 'A dated public-information route, not proof that every player could access the platform. Preserve schedule ambiguity; the event is about broadcast framing and access, not a second copy of the preliminary ranking.',
  },
  {
    id: newEventIds[1], generation: 0, member_ids: [], member_names_ja: [],
    event_date: '2016-12-28', known_since: '2016-12-28',
    kind: 'platform_annual_music_program_reception_ranking',
    title: '半年後再回望：速報直播在Niconico年度指標中的位置',
    source_ids: [sourceIds[4], sourceIds[5]], claim_ids: [claimIds[3]],
    verification_status: 'Official index identifies the award methodology; a directly opened contemporary archive supplies the exact AKB programme rank, aggregate scope, and point score.',
    actual_attendance: 'Platform ranking only; no user attendance, unique viewers, fan identity or platform-wide total audience can be derived.',
    playability: 'research_only; year-end remembrance is a narrative proposal, not an implemented player callback or analytics feature',
    metric: {
      ranking_name: 'ニコニコ生放送 音楽番組アワード2016',
      eligible_programmes_approx: 1500,
      counting_window: '2016-01-01/2016-12-06',
      election_preliminary_program_pages_aggregated: 6,
      overall_rank: 2,
      composite_points: 975131,
      components: ['programme_page_visits', 'comments', 'time_shift_viewing'],
      score_is_unique_viewers: false,
      score_is_election_ballots: false,
      score_is_universal_popularity: false,
    },
    related_event_ids: [newEventIds[0], preliminaryEventId],
    scope_note: 'A platform-defined retrospective signal that the multi-feed programme was highly engaged on that service; not a census of fans, people, or all media audiences.',
  },
];

const report = `# H420｜2016速報夜的五劇場直播、現場表情與平台回望

**狀態：research-only。** 本批整理媒體入口與可供原創人生遭遇改寫的記憶材料；沒有連接遊戲 runtime、存檔、replay 或凍結 v0.11。

## 研究範圍與事件分層

這批不重複建立2016年6月1日的速報排名。既有事件 \`${preliminaryEventId}\` 及主張 C96 已保存順位與票數；本批只把同一場速報的媒體安排、單一劇場的同期報道，以及半年後的平台回望補到其周邊，並建立兩筆不同的群體事件：

1. 6月1日預定的五劇場同時直播及同期節目表。
2. 年末「音楽番組アワード2016」對該直播節目的平台指標回顧。

既有6月1日速報事件新增一筆同期報道主張，沒有另造第二次速報；沒有新增成員候選、人年、身份或日期presence。

## 官方安排：五地劇場同時入畫

AKB48官方公告的搜尋索引摘要表示，配合6月1日選舉速報，Niconico安排特別節目，並預定在讀速報時同時直播AKB48、SKE48、NMB48、HKT48、NGT48各劇場的模樣。官方細頁本次直開回傳 cache miss，因此以「官方索引摘錄中的預定安排」保存；它不證明每個觀眾都能連線，也不單靠公告宣稱實際直播完整完成。[AKB48官方公告索引](https://www.akb48.co.jp/news/detailpage/5176856)

WEBザテレビジョン的5月31日頁面把6月1日特番列作上午10:00開始，又另列成員出演的「速報発表直前SP」預定19:30開始。這兩個時點在同頁並存，但頁面沒有解釋上午時段是前置內容、重播或排版錯誤。因此只記下刊載內容，速報讀名的實際時刻維持未解；不得把10:00硬寫成速報揭曉時間。[WEBザテレビジョン同期節目表](https://thetv.jp/news/detail/79052/)

## 一個劇場的瞬間，不代表所有人的感受

ORICON在當晚報道，渡辺麻友於自己的生誕祭劇場活動中觀看速報；讀出指原莉乃第二名後，報道描述她蹲下、把臉埋在膝上，柏木由紀起身揮拳，場內有人喊「まゆゆ」。這是記者對AKB48劇場現場的描述，範圍只到該場館及該篇報道；不推成全日本飯圈一致反應，也不由外在動作代替成員內心。[ORICON當晚報道](https://www.oricon.co.jp/news/2072665/full)；[日刊スポーツ速報結果交叉核對](https://www.nikkansports.com/entertainment/akb48/news/1656434.html)

本批把這個片段寫成**公開媒體可見的現場記憶**，不是成員與玩家的私人互動。C96仍是排名／票數的歷史主張，本批C1706只補充記者記錄的場內反應。

## 年末回看：平台分數不是觀眾人口

ドワンゴ官方搜尋索引可確認「ニコニコ生放送 音楽番組アワード2016」及來場、留言、時移觀看合成指標，但官方詳頁直開失敗；細節由2016年12月28日直接開啟的同期月檔文章提供。文章把約1,500個官方音樂節目在2016年1月1日至12月6日的表現合成點數，並列6月1日總選速報的六個節目頁合計為第2名、975,131點。[ドワンゴ官方索引](https://dwango.co.jp/news/3559227847635744124/?BeforeID=943976871243810614)；[ITライフハック同期月檔](https://itlifehack.jp/archives/2016-12.html)

該數字是特定平台的合成分數：不是975,131名觀眾、不是投票數、不是CD銷量，也不能代表跨平台或整體社會人氣。玩法上可把它寫成玩家年末偶然看到的「原來當晚有多條劇場畫面」回顧，而不是人氣排行榜給角色定級。

## 原創玩法草稿（尚未接入runtime）

### 速報開播前後：玩家的時間表也在場

觸發需有一條接觸路徑：此前聽過總選、朋友／同學提起、追過某次配信，或翌日看到新聞。玩家可選：

- **趕回家看直播**：若當天沒有夜班／照顧安排，且有可用網絡和平台入口，試看五地畫面；不假設海外服務資格或登入狀態。可以只看一段，也可能遇到忙碌或連線中斷。
- **值班中偷看文字更新**：醫療、餐飲、物流或工廠輪班者可能只在休息時間看到幾行速報，不需編成「不夠愛」的懲罰；翌日補看新聞仍可形成自己的記憶。
- **與朋友在宿舍／家中共看**：同學或同事各有不同推し與猜測。玩家可分享、保持旁觀、提早離席，後續仍可從6月18日最終結果接回歷史時間線。
- **錯過／不看**：工作臨時延長、家庭需要、沒有裝置或對選舉排名沒興趣，都可略過；新聞、朋友談話或多年後回顧是可選的晚到入口。

### 速報結果的情緒回響

若玩家當時看見現場或讀過同期報道，記憶可掛在「兩位名字只差一個排名」「某個劇場有人喊推し名字」等公開材料上；後來最終結果出現時，再觸發比較／驚訝／平靜接受／不在意等不同主觀回應。若玩家只於多年後入坑，則可以在回顧影片或同好談話中認識這一夜。歷史結果固定，玩家選擇只改變個人何時看見、記得哪個細節及會否跟進。

### 可形成的長期記憶，不以消費額衡量

- **多畫面切換者**：實際選擇在直播中追看不同劇場；成就只記錄媒體參與，不保證中選或成員注意到。
- **速報翌日派**：當晚因工作／睡眠錯過，第二天從新聞得知結果；同樣可成為長期粉絲。
- **留言海旁觀者**：若玩家當時確實使用平台，可記錄其看見大量留言的主觀印象；沒有帳戶／留言記錄時不聲稱曾留言。
- **回顧才補課**：晚多年後認識此事，讓歷史知識成為入坑線索，而非假造當年經歷。

這些稱號草案必須由實際遭遇條件解鎖；免費觀看、純文字跟進、不看或稍後再看都保有完整分支。新聞中的公開引句可在取得來源及引用審查後短引；不製作具名成員對玩家說話或暗示私下好感。

## 來源限制與未解問題

- 官方5月25日公告只能用搜尋索引摘錄，官方細頁本次無法直開；實際五地訊號是否每一刻皆同步、各地觀眾可及性和觀看人數仍未知。
- WEBザテレビジョン同頁的10:00及19:30兩個時點關係未解。沒有把10:00視為速報結果讀名時刻。
- ORICON的表情／場館喝采只代表一篇記者報道中的單一劇場，不能概括所有觀眾。
- ドワンゴ詳頁未直開；精確#2和975,131分由同期媒體月檔支援。官方索引只支持獎項與合成指標。點數不是獨立人數。
- 本批無日本以外實際觀看或跨國服務資格來源；香港／海外玩家通道仍是設計假說，必須以當年平台規則另行核查。

## 數量及驗收

- 新增來源6、主張4、群體事件2；既有速報群體事件更新1；新增成員候選0、身份0、人年0、日期presence 0。
- 預期總庫：來源1,674、主張1,707、群體事件1,262、成員候選4,428；身份421、已知成員年1,070（完整分母unknown）、日期證據2,895。
- 預期矩陣：408列／407項檢查／390 gap／16 partial／2 reference-only／0 full。
- 指定研究驗收器 `node scripts/validate-r15-research.mjs`：426/426 PASS、0 FAIL。它只檢查研究資料完整性及凍結版本界線，不代表玩法已實作或實玩。
`;

const narrativeSummary = '- [x] H420｜2016年速報夜的五劇場同步直播安排、節目表時段疑問、ORICON單一劇場的同期觀察及Niconico年末平台排名：新增6來源／4主張／2群體事件，並更新既有速報事件1筆；保持票數在既有C96，不重建排名，平台975,131是六個節目頁合成點數而非觀眾人數。節目表10:00與19:30並存但關係未解；官方細頁與年度榜公告索引無法直開，來源層級分開保存。成員候選／身份／人年／日期presence皆0；指定研究驗收器426/426 PASS、0 FAIL（資料完整性與凍結版本檢查，不代表實玩）；research-only，凍結v0.11不變。詳見[H420研究稿](docs/research/akb-2016-election-preliminary-reveal-media-memory-h420.md)。';

const backupFiles = [
  paths.sources, paths.claims, paths.events, paths.memberEvents, paths.summary,
  paths.matrix, paths.validator, paths.inventory, paths.researchReport, paths.readme,
  paths.progress, paths.handoff, paths.debugHandoff, paths.tasks,
];
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const file of backupFiles) copyFileSync(resolve(root, file), resolve(root, backupDir, file.replaceAll('/', '__')));

sources.push(...sourceObjects);
claims.push(...claimObjects);
events.push(...newEvents);
const preliminary = events.find((x) => x.id === preliminaryEventId);
preliminary.source_ids = [...new Set([...(preliminary.source_ids ?? []), sourceIds[2], sourceIds[3]])];
preliminary.claim_ids = [...new Set([...(preliminary.claim_ids ?? []), claimIds[2]])];
preliminary.media_reaction_scope = {
  source_ids: [sourceIds[2], sourceIds[3]],
  press_observation: 'ORICON describes one AKB Theatre scene during the preliminary announcement; Nikkansports independently confirms the dated announcement and top-three result context.',
  scope: 'Specific reported venue and gestures only; not universal fan response, private emotion, or player interaction.',
  duplicate_result_claims_avoided: true,
};
preliminary.related_event_ids = [...new Set([...(preliminary.related_event_ids ?? []), newEventIds[0], newEventIds[1]])];

matrix.rows.push({
  id: 'H420',
  subject: '2016年選舉速報：五劇場直播、個別現場反應與平台回望',
  year_range: '2016-05-25 to 2016-12-28',
  claim_ids: claimIds,
  claim_source: akb + 'claims.json',
  research_status: 'Official index excerpt records the planned simultaneous relay across five domestic group theatres; a contemporaneous TV page separately lists 10:00 start and 19:30 pre-show but leaves their relationship unresolved. ORICON preserves a single-theatre reported reaction, with Nikkansports as dated result context. The December platform ranking uses a six-page aggregate and a composite score; exact placement/score comes from a directly opened contemporary secondary archive while the official detail page is index-only. No unique viewers, full regional accessibility, universal fan reaction or complete media access is inferred.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the planned five-theatre relay separate from proof of player viewing or complete broadcast delivery. Do not infer 10:00 as the result-read time; preserve the internal schedule ambiguity. Attribute the reported gestures and chant to one ORICON-covered AKB Theatre scene, never all fans or private feelings. Keep the six programme pages / 975,131 Niconico composite points separate from unique viewers, ballots, sales and universal popularity. Reuse the existing June 1 preliminary-result event and C96 for fixed rankings; do not duplicate result facts. Narrative branches may cover live access, shift conflict, next-day press, delayed memory, no interest and complete opt-out, but this batch remains research-only with no runtime/save/replay or frozen v0.11 change.',
  evidence: [
    ...sourceIds.map((id) => akb + 'sources.json#' + id),
    ...claimIds.map((id) => akb + 'claims.json#' + id),
    ...newEventIds.map((id) => akb + 'events.json#' + id),
    akb + 'events.json#' + preliminaryEventId,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'A public media-memory slice and original playable-writing proposal only. The history is not wired into runtime; access, time-schedule and overseas viewing unknowns remain open.',
});
matrix.counts.rows = 408;
matrix.counts.checks = 407;
matrix.counts.gap = 390;

const batchCounts = {
  sources: 6, claims: 4, group_events_added: 2, group_events_updated: 1,
  member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_updated: 0,
  member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
};
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = 2895;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H420';
summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 6;
summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_new_member_year_names = '';
summary.latest_batch_member_years_updated = 0;
summary.latest_batch_member_year_names_updated = '';
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = '';
summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {};
summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_counts = batchCounts;
summary.latest_research_batch_counts = batchCounts;
summary.h420_sources_added = 6;
summary.h420_claims_added = 4;
summary.h420_group_events_added = 2;
summary.h420_group_events_updated = 1;
summary.h420_member_event_candidates_added = 0;
summary.h420_member_years_added = 0;
summary.h420_member_years_updated = 0;
summary.h420_identities_added = 0;
summary.h420_date_presence_facts_added = 0;
summary.h420_runtime_changed = false;
summary.h420_matrix_rows_added = 1;
summary.latest_research_batch_note = narrativeSummary.slice(narrativeSummary.indexOf('H420｜'));
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_note = summary.latest_research_batch_note;

let validator = readText(paths.validator);
const h419Exact = "historyMatrix.counts.rows===407&&historyMatrix.counts.checks===406&&historyMatrix.counts.gap===389&&sources.length===1668&&claims.length===1703&&groupEvents.length===1260&&researchSummary.latest_research_batch==='H419'";
const h419Forward = "historyMatrix.counts.rows>=407&&historyMatrix.counts.checks>=406&&historyMatrix.counts.gap>=389&&sources.length>=1668&&claims.length>=1703&&groupEvents.length>=1260&&['H419','H420'].includes(researchSummary.latest_research_batch)";
validator = replaceOnce(validator, h419Exact, h419Forward, 'Cannot find H419 exact totals to make its validator forward-compatible.');
validator = validator.replace(/,'H419'(?=\])/g, ",'H419','H420'");
const h420Check = [
  "check('H420 preserves 2016 preliminary-result media scope, schedule uncertainty, reporter boundaries and platform metric denominator',()=>{",
  " const ids=" + JSON.stringify(sourceIds) + ",cids=" + JSON.stringify(claimIds) + ",eids=" + JSON.stringify(newEventIds) + ";",
  " const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),pre=groupEvents.find(x=>x.id==='" + preliminaryEventId + "'),row=historyMatrix.rows.find(x=>x.id==='H420'),report=readFileSync(resolve(root,'" + reportPath + "'),'utf8');",
  " const relay=ev[0],award=ev[1];",
  " requireValue(src.length===6&&src[0]?.retrieval_status.includes('official_search_index')&&src[1]?.retrieval_status.includes('programme_listing')&&src[2]?.retrieval_status.includes('reporter_account')&&src[4]?.retrieval_status.includes('official_search_index')&&src[5]?.retrieval_status.includes('month_archive'),'H420 must preserve the official-index limits, directly opened contemporary schedules/reports, and secondary ranking archive.');",
  " requireValue(cls.length===4&&cls[0]?.claim.includes('五個劇場')&&cls[1]?.claim.includes('上午10:00')&&cls[1]?.claim.includes('不據此')&&cls[2]?.claim.includes('單一劇場')&&cls[3]?.claim.includes('975,131點')&&cls[3]?.claim.includes('不是獨立觀眾'),'H420 claims must preserve the schedule ambiguity, one-venue reporting scope and composite-point boundary.');",
  " requireValue(relay?.access?.planned_theatre_count===5&&relay?.access?.exact_result_read_time_resolved===false&&relay?.access?.regional_access_known===false&&award?.metric?.election_preliminary_program_pages_aggregated===6&&award?.metric?.overall_rank===2&&award?.metric?.composite_points===975131&&award?.metric?.score_is_unique_viewers===false&&award?.metric?.score_is_election_ballots===false,'H420 events must preserve the five-feed plan and the six-page composite award metric without user-access or unique-viewer claims.');",
  " requireValue(pre?.source_ids?.includes('AKB15-S1673')&&pre?.source_ids?.includes('AKB15-S1674')&&pre?.claim_ids?.includes('AKB15-C1706')&&pre?.media_reaction_scope?.scope.includes('not universal'),'H420 must enrich the existing preliminary event with a bounded same-night scene and avoid duplicating the result event.');",
  " requireValue(memberEvents.length===4428&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2895,'H420 must not invent member-year, identity or date-presence rows.');",
  " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.acceptance_contract.includes('975,131')&&historyMatrix.counts.rows===408&&historyMatrix.counts.checks===407&&historyMatrix.counts.gap===390&&sources.length===1674&&claims.length===1707&&groupEvents.length===1262&&researchSummary.latest_research_batch==='H420'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H420 corpus totals, source limits, research-only status and runtime boundary must reconcile.');",
  "});",
].join('\n');
need(!validator.includes("check('H420 preserves 2016 preliminary-result media scope"), 'H420 validator check already exists.');
validator = replaceOnce(validator, "check('H419 preserves official 2016 election ballot access", h420Check + "\n\ncheck('H419 preserves official 2016 election ballot access", 'Cannot find H419 validator insertion point.');

let inventory = readText(paths.inventory);
inventory = replaceOnce(inventory,
  '### H419｜2016年45th總選舉票務、SHOWROOM、地方電視與後續入口',
  `### H420｜2016年速報多劇場直播、現場記憶與平台回望（S1671–S1676／C1704–C1707）\n- [AKB48官方速報直播公告索引](https://www.akb48.co.jp/news/detailpage/5176856)摘錄預定五個國內劇場同時直播；官方細頁直開cache miss，故保留為索引摘錄。\n- [WEBザテレビジョン](https://thetv.jp/news/detail/79052/)同頁列10:00開播及19:30速報直前SP，兩者關係未解；不把10:00當速報讀名時刻。\n- [ORICON](https://www.oricon.co.jp/news/2072665/full)記錄單一AKB劇場的現場動作與「まゆゆ」喊聲；[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/1656434.html)交叉核對日期及速報結果背景，不能泛化全部粉絲。\n- [ドワンゴ官方年度獎項索引](https://dwango.co.jp/news/3559227847635744124/?BeforeID=943976871243810614)提供獎項與合成指標的官方索引層證據；[ITライフハック同期月檔](https://itlifehack.jp/archives/2016-12.html)直接列六個節目頁合計第2位、975,131點。該分數不是獨立觀眾數或全社會人氣。新增2群體事件、更新既有速報事件1筆、一列矩陣；0成員候選／身份／人年／日期presence。指定研究驗收器426/426 PASS、0 FAIL（資料與凍結版本檢查，不代表實玩）；詳見[H420研究稿](${reportPath}).\n\n### H419｜2016年45th總選舉票務、SHOWROOM、地方電視與後續入口` , 'Cannot find H419 inventory heading.');

const linkLine = narrativeSummary;
let readme = readText(paths.readme);
readme = replaceOnce(readme, '\n\n- [x] H419｜', `\n\n${linkLine}\n- [x] H419｜`, 'Cannot find README H419 entry.');
let researchReport = readText(paths.researchReport);
researchReport = replaceOnce(researchReport, '\n\n- [x] H419｜', `\n\n${linkLine}\n- [x] H419｜`, 'Cannot find RESEARCH_REPORT H419 entry.');
let progress = readText(paths.progress);
progress = replaceOnce(progress, '- [x] H419｜', `${linkLine}\n- [x] H419｜`, 'Cannot find PROGRESS H419 entry.');
let handoff = readText(paths.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H419', `## Latest checkpoint — H420\n${linkLine}\n\n## Previous checkpoint — H419`, 'Cannot find H419 handoff heading.');
let debug = readText(paths.debugHandoff);
debug = replaceOnce(debug, '## Current checkpoint — after H419', `## Current checkpoint — after H420\n- H420 adds six sources and four claims for the 2016 June 1 preliminary broadcast: an official search-index-only five-theatre relay announcement, an opened contemporaneous programme listing with unresolved 10:00/19:30 presentation, ORICON’s one-theatre scene (with Nikkansports as date/result context), and a December Niconico platform ranking. It adds two group records and enriches the existing preliminary-result event once; no member rows, identities, person-years or date-presence facts. Totals 1,674 sources / 1,707 claims / 1,262 group records / 4,428 candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 408 rows / 407 checks / 390 gaps / 16 partial / 2 reference-only / 0 full. Research-only, no runtime/save/replay/frozen v0.11 change.\n- Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next: continue deduplicated archive after the 2016 election access/media slices; do not force member highlights where only group-shared work is sourced.\n\n## Previous checkpoint — after H419`, 'Cannot find H419 debug checkpoint.');
let tasks = readText(paths.tasks);
tasks = replaceOnce(tasks, '- [x] H419：', '- [x] H420：完成2016速報五劇場直播公告、節目表時段疑問、單一劇場同期反應與Niconico年度平台回顧。6來源／4主張／2群體事件、更新既有事件1筆／1矩陣；排名點數不是觀眾人數，節目時間與地域觀看未知。新增成員候選／人年／身份／日期presence為0，research-only。\n- [x] H419：', 'Cannot find TASKS H419 entry.');
writeText(reportPath, report);
writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
writeText(paths.validator, validator);
writeText(paths.inventory, inventory);
writeText(paths.readme, readme);
writeText(paths.researchReport, researchReport);
writeText(paths.progress, progress);
writeText(paths.handoff, handoff);
writeText(paths.debugHandoff, debug);
writeText(paths.tasks, tasks);
console.log(JSON.stringify({
  backup: backupDir,
  report: reportPath,
  sources_added: sourceObjects.length,
  claims_added: claimObjects.length,
  group_events_added: newEvents.length,
  existing_group_events_updated: 1,
  member_event_rows_added: 0,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap },
  latest_research_batch: summary.latest_research_batch,
}, null, 2));
