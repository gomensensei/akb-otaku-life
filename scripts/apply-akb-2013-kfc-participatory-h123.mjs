import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} differs; inspect before applying`);
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const sourceRows = [
  { id:'AKB15-S702', title:'AKB48官方YouTube：恋するフォーチュンクッキー STAFF Ver.公開資訊', url:'https://www.youtube.com/watch?v=ZCNiY-j6VsI', published_at:'2013-07-19', source_level:'A_official_channel_video_metadata_and_description', observed_via:'AKB48 Official Channel官方影片索引與說明欄，列2013-07-19發布及標題「STAFF Ver.」；現時觀看數不當作2013當下流量或獨立觀眾。', claims:['AKB15-C695'] },
  { id:'AKB15-S703', title:'AKB48官方：STAFF Ver.發布約1.5個月後達500萬次觀看並邀請大家跳舞', url:'https://www.akb48.co.jp/news/detail.php?id=12345', published_at:'2013-09-03', source_level:'A_official_notice_directly_opened', observed_via:'直接開啟官方公告：稱影片於7月19日發布，約1.5個月達500萬次播放；明確邀朋友、家人、同事一起或個人跳舞。該計數是播放次數，不是獨立觀眾、參與者或粉絲數。', claims:['AKB15-C696'] },
  { id:'AKB15-S704', title:'AKB48官方YouTube：戀するフォーチュンクッキー FAN Ver.影片資訊', url:'https://www.youtube.com/watch?v=H1EwgwyGIp8', published_at:'2013-08-14', source_level:'A_official_channel_video_metadata_and_description', observed_via:'AKB48 Official Channel官方影片索引列2013-08-14發布；說明欄把發起者歸因為居於美國的粉絲David Liao, Jr.，並稱作品與世界各地粉絲協作。影片metadata不提供全體參與者姓名或個別所在城市。', claims:['AKB15-C697'] },
  { id:'AKB15-S705', title:'ORICON同期報道：FAN Ver.由14個國家89人參與', url:'https://www.oricon.co.jp/news/2027645/', published_at:'2013-08-16', source_level:'B_contemporary_entertainment_report_directly_opened', observed_via:'直接開啟2013-08-16報道，標題記14個國家89人；內文記錄官方頻道於8月14日發布FAN Ver.。這是該媒體對影片參與規模的報道，不是獨立觀眾數，也不是所有AKB粉絲的地域分布。', claims:['AKB15-C697'] },
  { id:'AKB15-S706', title:'AKB48官方索引：恋するフォーチュンクッキー 佐賀県庁 Ver.公開公告', url:'https://www.akb48.co.jp/news/detail.php?id=12430', published_at:'2013-09-09', source_level:'A_official_notice_search_index_excerpt_not_directly_opened', observed_via:'AKB官方搜尋索引可讀到2013-09-09公告標題及摘要：佐賀縣政府職員展示不同工作、農林業推進、防災服、觀光與地方角色；本次直連未能開啟，相關影片日期與製作說明另由佐賀縣署名新聞稿S707交叉支持。', claims:['AKB15-C698'] },
  { id:'AKB15-S707', title:'佐賀縣署名新聞稿：佐賀県庁 Ver.公開、播放里程碑及縣內展示', url:'https://digitalpr.jp/r/5411', published_at:'2013-09-27', source_level:'A_prefectural_government_press_release_directly_opened_via_distribution_service', observed_via:'直接開啟由佐賀縣發布的新聞稿：影片於9月9日在AKB官方頻道公開，以縣職員及地方施策／事業介紹為核心；9月27日12時報101萬次播放。公告另列縣廳播放時段、48張幕後照片及23個地方吉祥物的幕後展示、海報巡展；播放量不是獨立觀眾數，公告不證明任何玩家看過。', claims:['AKB15-C698'] },
  { id:'AKB15-S708', title:'AKB48官方：恋するフォーチュンクッキー 猪名川町 Ver.獲官方頻道收錄', url:'https://www.akb48.co.jp/news/detail.php?id=12794', published_at:'2013-10-05', source_level:'A_official_notice_directly_opened', observed_via:'直接開啟官方公告：稱兵庫縣猪名川町志願者製作，公告描述為零預算、十日完成、只用智能手機拍攝；秋元康看過並給予正面評價後，決定收錄於AKB48 Official Channel。這是該作品獲選的個案，不代表其他投稿必獲官方收錄。', claims:['AKB15-C699'] },
  { id:'AKB15-S709', title:'マイナビニュース同期專題：STAFF Ver.中的365名工作人員與職種', url:'https://news.mynavi.jp/article/20130824-a031/', published_at:'2013-08-24', source_level:'B_contemporary_entertainment_and_career_report_directly_opened', observed_via:'直接開啟同期專題，報道STAFF Ver.有365名、35職種，舉車輛管理、劇場運營、隨選影片與DVD編輯為例。關於輪班及高強度工作的段落是記者的概括，不能當成每位職員的工時或正式勞動統計。', claims:['AKB15-C695'] },
];

const claimRows = [
  { id:'AKB15-C695', claim:'AKB48 Official Channel於2013-07-19發布「恋するフォーチュンクッキー STAFF Ver.」。同期マイナビ報道把影片中的工作人員整理為365名、35種職務，舉車輛管理、劇場運營、影片配信與DVD編輯為例；職業與工作安排是報道中的公開工作脈絡，不代表所有職員的同一班表。', source_ids:['AKB15-S702','AKB15-S709'], event_date:'2013-07-19', known_since:'2013-07-19', verification_status:'Official channel metadata and a directly opened contemporaneous career article; staffing totals and job descriptions remain attributed to the article.', scope:'A fan with backstage interests may watch the support jobs as closely as the dance; do not infer the player worked at AKB or had a staff member’s schedule.' },
  { id:'AKB15-C696', claim:'AKB官方於2013-09-03稱STAFF Ver.自7月19日發布約1.5個月後達500萬次播放，並邀請朋友、家人、同事一起或個人跳舞。播放次數不是獨立觀眾數；官方邀請不表示人人有時間、意願或拍攝條件。', source_ids:['AKB15-S703'], event_date:'2013-09-03', known_since:'2013-09-03', verification_status:'Official announcement directly opened; milestone is retained as the publisher’s reported play count.', scope:'The player may learn the dance alone, suggest it to a class or workplace group, watch without posting, or skip it.' },
  { id:'AKB15-C697', claim:'AKB官方頻道於2013-08-14發布「FAN Ver.」；官方影片說明將發起者列為居於美國的粉絲David Liao, Jr.，ORICON於8月16日報道作品彙集14個國家89人的片段。不同來源日期分開保留；國家與人數是影片參與規模，不代表粉絲人口比例、獨立觀看人數或每名參與者的完整身份。', source_ids:['AKB15-S704','AKB15-S705'], event_date:'2013-08-14/2013-08-16', known_since:'2013-08-14', verification_status:'Official channel metadata/description and contemporaneous ORICON report; use ORICON only for its attributed count.', scope:'International co-creation is a possible encounter, not a requirement that each player submit a clip or receive a member response.' },
  { id:'AKB15-C698', claim:'AKB官方索引列佐賀縣廳Ver.於2013-09-09公開；佐賀縣署名新聞稿稱影片呈現縣職員、地方施策與事業，9月27日12時播放數為101萬，並安排縣廳播放、幕後照片及地方展示。官方索引原頁本次無法直開，發布內容由縣方可讀新聞稿交叉支持；播放數不等於縣民或粉絲人數。', source_ids:['AKB15-S706','AKB15-S707'], event_date:'2013-09-09/2013-09-27', known_since:'2013-09-09', verification_status:'Official AKB search-index excerpt retained with its access limit; directly opened Saga Prefecture release supports the upload date, content and follow-up.', scope:'The same video can reach a nearby worker through a public display, a distant viewer through a link, or a player not reached at all.' },
  { id:'AKB15-C699', claim:'AKB官方於2013-10-05宣布將猪名川町志願者製作的Ver.收錄於官方頻道，並描述其製作條件為零預算、十日、只用智能手機。官方公告把收錄歸因於作品被製作人看到並獲正面評價；這是個案，不保證其他社區影片會獲同樣收錄，也不把名義預算當作沒有時間或勞動成本。', source_ids:['AKB15-S708'], event_date:'2013-10-05', known_since:'2013-10-05', verification_status:'Official announcement directly opened; the zero-budget and ten-day details remain attributed to the announcement.', scope:'A fictional local group can decide how much time to volunteer, divide filming/editing tasks, postpone or stop; official recognition is never promised.' },
];

const eventRows = [
  { id:'akb-2013-kfc-staff-version-publication', generation:null, group_relation:'Official staff-made dance video shown in workplaces and AKB group facilities', member_ids:[], member_names_ja:[], event_date:'2013-07-19', known_since:'2013-07-19', kind:'official_staff_participation_video_upload', source_ids:['AKB15-S702','AKB15-S709'], claim_ids:['AKB15-C695'], verification_status:'Official video metadata gives publication date; contemporaneous media describes the staff roles and reported count.', actual_attendance:'The upload and described production are documented; player viewing, staff identity, and workplace access are unknown.', playability:'research_only; no watch, dance, workplace, or posting choice is implemented', scope_note:'A role in the video does not establish that the player knows or works with any named staff member.', related_event_ids:[] },
  { id:'akb-2013-kfc-fan-version-global-submissions', generation:null, group_relation:'Fan-initiated collaborative video published by the AKB48 official channel', member_ids:[], member_names_ja:[], event_date:'2013-08-14/2013-08-16', known_since:'2013-08-14', kind:'official_fan_video_and_reported_cross_border_participation', source_ids:['AKB15-S704','AKB15-S705'], claim_ids:['AKB15-C697'], verification_status:'Official channel describes the American-based initiator; ORICON contemporaneously reports the 14-country, 89-person count.', actual_attendance:'The video and reported contributor count are public; contributor countries do not define all viewers or fans.', playability:'research_only; no country-specific media access or submission mechanic is implemented', scope_note:'Do not invent identities, private messages, member reactions, or representation of the player’s country.', related_event_ids:['akb-2013-kfc-staff-version-publication'] },
  { id:'akb-2013-kfc-staff-five-million-view-milestone', generation:null, group_relation:'Official notice reports five million plays and invites solo or group dancing', member_ids:[], member_names_ja:[], event_date:'2013-09-03', known_since:'2013-09-03', kind:'official_video_view_milestone_and_participation_invitation', source_ids:['AKB15-S703'], claim_ids:['AKB15-C696'], verification_status:'Official notice directly opened; the reported playback count is not a unique-audience measure.', actual_attendance:'No participant roster or individual viewer identity is provided.', playability:'research_only; no mandatory dance or social-media posting is implemented', scope_note:'The invitation includes solo participation and does not make purchasing a single necessary.', related_event_ids:['akb-2013-kfc-staff-version-publication'] },
  { id:'akb-2013-kfc-saga-prefecture-version-upload', generation:null, group_relation:'Saga Prefecture employees present public services, local initiatives and regional characters in a dance video', member_ids:[], member_names_ja:[], event_date:'2013-09-09', known_since:'2013-09-09', kind:'regional_government_video_publication', source_ids:['AKB15-S706','AKB15-S707'], claim_ids:['AKB15-C698'], verification_status:'Official search-index notice and directly opened prefectural press release; direct-link access limitation retained.', actual_attendance:'The publication and intended public-relations subject are documented; residents’ viewing and participation are unknown.', playability:'research_only; no regional video or civic activity is implemented', scope_note:'The prefectural office’s work themes belong to the official video, not to a prescribed player occupation.', related_event_ids:['akb-2013-kfc-staff-version-publication'] },
  { id:'akb-2013-kfc-saga-one-million-and-local-display', generation:null, group_relation:'Saga Prefecture reports the one-million-play mark and arranges local screenings and displays', member_ids:[], member_names_ja:[], event_date:'2013-09-27/2013-10-06', known_since:'2013-09-27', kind:'regional_video_milestone_and_public_exhibition', source_ids:['AKB15-S707'], claim_ids:['AKB15-C698'], verification_status:'Prefectural release gives the reported count at 12:00 on September 27 and lists the local screening, photo display and poster schedule.', actual_attendance:'The release schedule does not establish that a player visited, saw the screening or lived in Saga.', playability:'research_only; no visit, workplace break or exhibition event is implemented', scope_note:'Local exhibition is an optional route distinct from online viewing; preserve listed operating hours and closures.', related_event_ids:['akb-2013-kfc-saga-prefecture-version-upload'] },
  { id:'akb-2013-kfc-inagawa-volunteer-video-officialization', generation:null, group_relation:'Inagawa Town volunteer video is selected for the AKB48 official channel', member_ids:[], member_names_ja:[], event_date:'2013-10-05', known_since:'2013-10-05', kind:'community_video_official_channel_selection', source_ids:['AKB15-S708'], claim_ids:['AKB15-C699'], verification_status:'Official announcement gives production conditions and the reason the video was selected.', actual_attendance:'The officialization is documented; player contribution, filming access and any community work are unknown.', playability:'research_only; the real-world selection outcome is not a player reward or promise', scope_note:'Keep the town volunteers’ public project separate from invented dialogue or guaranteed recognition for a player.', related_event_ids:['akb-2013-kfc-staff-version-publication','akb-2013-kfc-saga-prefecture-version-upload'] },
];

for (const row of sourceRows) addExact(sources, { ...row, publication_date_status:'Source publication date is stored separately from the video, milestone, exhibition and selection dates.', retrieved_at:'2026-10-27', content_sensitivity:'Public video, civic publicity, fan-created media and work-role reporting; no private member interaction inferred.' }, 'source');
for (const row of claimRows) addExact(claims, { date_precision:'Separate upload publication, media report date, reported view-count moment, local exhibition schedule and official-channel selection.', ...row }, 'claim');
for (const row of eventRows) addExact(events, row, 'group event');

const reportPath = 'docs/research/akb-2013-koi-fortune-cookie-participatory-h123.md';
const report = `# 2013：舞進公共生活——「恋するフォーチュンクッキー」的 STAFF、FAN 與地域版本

更新：2026-10-27。H123研究批次。史實分開記錄官方頻道公告、地方政府新聞稿與同期媒體；下列玩家故事為原創研究草稿，research-only，未接runtime／存檔／replay。

## 一首歌，幾種公共接觸路線

- **先看到工作人員跳舞**：AKB48官方頻道於2013-07-19上載STAFF Ver.。同期報道把畫面中的職員描述為365人、35種職務，包括車輛管理、劇場運營、影片配信和DVD編輯。這讓觀眾看到偶像團體背後的工作分工；媒體對輪班或高強度工作的概括只算該篇作者的說法，不是所有工作者的工時統計。
- **看完不一定要買CD或進場**：9月3日AKB官方稱STAFF Ver.約1.5個月達500萬次播放，並直接邀請朋友、家人、同事一起或個人跳舞。播放次數不是獨立觀眾。玩家可以記住旋律、自己跟跳、約同學排練、與同事只拍一段，或完全不參與。
- **粉絲自己跨地域合作**：「恋するフォーチュンクッキー FAN Ver.」於8月14日登上AKB官方頻道。官方說明把發起者列為居於美國的粉絲David Liao, Jr.；ORICON同期報道稱片段來自14個國家89人。人數是該影片的參與規模，並非各地粉絲比例，也不代表每名觀眾都能參與或會被成員看見。
- **地方政府把舞步帶入工作內容**：佐賀縣Ver.於9月9日公開，佐賀縣新聞稿說縣職員一邊介紹施策與事業一邊跳舞，作品包括農林業振興、觀光、地方產品與地方吉祥物。縣方稱9月27日中午播放數達101萬，並安排縣廳播放、48張幕後照片和海報展示。報告沒有證據顯示所有縣民都看過；播放數仍不是人數。
- **地方志願者作品也有一次被官方收錄**：10月5日AKB官方宣布收錄猪名川町志願者製作的版本。官方公告稱作品用了智能手機、製作十日、預算名義為零，並記下製作人看到作品後決定放入官方頻道。這是單一作品被選中的結果，不能寫成所有投稿都會獲認可；「零預算」也不代表志願者沒有花時間或勞動。

## 原創遭遇草稿（未實裝）

> 放學路上，朋友把STAFF Ver.轉到班級群組。你本來只是聽歌，才發現鏡頭裡有人做劇場、車輛和影片工作。你可以一個人記舞步、自己跟跳、問同學要不要午休試跳、幫朋友剪片但不出鏡，或看完就收起手機。想應援不一定要購買，也不必為了累積粉絲度公開上載。

> 你住得離秋葉原很遠，後來才從網上看到FAN Ver.有來自14個國家的片段。若當年網速、設備、語言或家庭規則不合適，你仍然可以只看、把舞步教給身邊的人，或者多年後才認識這段歷史。原資料沒有完整參與者姓名表，亦沒有成員逐一回覆投稿者的證據。

> 你在佐賀附近工作，某天午休經過縣廳的公開螢幕，或者在縣外只看到朋友傳來的短片。你可以下班後順路看幕後照片、把網址傳給家人，或直接返工。住在其他縣的玩家可能從地方新聞接觸；未接觸到影片不扣興趣，也不改變史實事件。

> 你的社區想用手機拍一段本地舞蹈。有人有空拍攝，有人擅長剪接，有人需要照顧家人或輪班，亦有人不想在公開影片露面。你們可以分工、延後、只留作私人回憶，或者停止計劃。猪名川町的官方收錄是歷史案例；玩家作品不保證被選中。

這批事件可以把粉絲生活連到同學、同事、地方行政、移居海外的網上社群、影片剪輯興趣與晚間休息。玩家可只看不跳、自己跳不投稿、因工作錯過、加入朋友的非公開練習、或多年後回看；不同經歷都能留下各自的記憶。不要以公開曝光、觀看數、買CD或官方收錄作唯一成功條件。

## 成員與證據界線

H123新增8個來源、5項主張、6個團體事件、0筆個別成員事件及0個新在籍人年。此題材屬AKB官方頻道、粉絲／員工／地方政府的公開集體創作；沒有可靠個人名場面便留在團體軸，不逐一補造成員反應。官方索引S706本次無法直開，已把存取限制明示，佐賀縣的具體公開和展示安排以可讀的縣方新聞稿S707交叉支持。500萬與101萬都是報告所載播放次數，不推算獨立觀眾或粉絲人數。所有玩家選項均未實裝，沒有改runtime、存檔或舊版replay。

## 來源

- [AKB48官方頻道：STAFF Ver.](https://www.youtube.com/watch?v=ZCNiY-j6VsI)
- [AKB48官方：STAFF Ver.約1.5個月達500萬次播放與邀請跳舞](https://www.akb48.co.jp/news/detail.php?id=12345)
- [AKB48官方頻道：FAN Ver.](https://www.youtube.com/watch?v=H1EwgwyGIp8)
- [ORICON同期報道：14個國家89人參與FAN Ver.](https://www.oricon.co.jp/news/2027645/)
- [AKB48官方索引：佐賀縣廳Ver.公告（直連未能開啟）](https://www.akb48.co.jp/news/detail.php?id=12430)
- [佐賀縣新聞稿：佐賀県庁Ver.的播放里程碑與地方展示](https://digitalpr.jp/r/5411)
- [AKB48官方：猪名川町Ver.收錄於官方頻道](https://www.akb48.co.jp/news/detail.php?id=12794)
- [マイナビニュース同期報道：STAFF Ver.的職務分類](https://news.mynavi.jp/article/20130824-a031/)
`;
const existingReport = (() => { try { return readFileSync(resolve(root, reportPath), 'utf8'); } catch { return null; } })();
if (existingReport && existingReport !== report) throw new Error('H123 report already exists with different contents; inspect before changing');
if (!existingReport) writeFileSync(resolve(root, reportPath), report, 'utf8');

const h123 = {
  id:'H123',
  subject:'2013年「恋するフォーチュンクッキー」STAFF／FAN／地域動画、公共觀看與志願者作品官方收錄',
  year_range:'2013',
  claim_ids:claimRows.map((row)=>row.id),
  claim_source:`${pack}/claims.json`,
  research_status:'Official channel notices, public video metadata, a Saga Prefecture press release and contemporaneous ORICON/Mynavi reporting establish distinct staff, fan and civic-media routes. The Inagawa official-channel selection is one documented case; player scenes remain original research drafts.',
  runtime_status:'gap',
  runtime_verified:false,
  acceptance_contract:'Keep upload dates, reported play counts, creator attribution, civic screening and official-channel selection distinct. Do not infer unique viewers, population-wide fan reach, player participation, member replies, official permission for other videos, paid purchase or guaranteed recognition. Keep all player branches research-only and allow watching, opting out, postponing, private practice and later rediscovery.',
  evidence:[...claimRows.map((row)=>`${pack}/claims.json#${row.id}`),...sourceRows.map((row)=>`${pack}/sources.json#${row.id}`),...eventRows.map((row)=>`${pack}/events.json#${row.id}`),reportPath],
  partial_mechanism_verified:false,
  tested_engine:'growth-0.12.0',
  note:'Adds eight sources, five claims and six group-level public-media events; no individual member event rows or new member-years are asserted. Shared staff/fan/civic activities are sourced without requiring a personal member spotlight. All choices remain research-only; no runtime/save/replay changes.',
};
addExact(matrix.rows, h123, 'history matrix');
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row)=>row.id!=='H19').length;
matrix.counts.gap = matrix.rows.filter((row)=>row.runtime_status==='gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row)=>row.runtime_status==='partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row)=>['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row)=>row.runtime_status==='full'&&row.runtime_verified===true).length;

const summary = { batch:'H123', sources_added:sourceRows.length, claims_added:claimRows.length, group_events_added:eventRows.length, member_topic_rows_added:0, reported_member_topics:0, new_active_member_years:0, research_only:true };
for (const [path,value] of [[`${pack}/sources.json`,sources],[`${pack}/claims.json`,claims],[`${pack}/events.json`,events],['config/qa/history-interaction-matrix.json',matrix],['output/r15-h123-apply-summary.json',summary]]) write(path,value);
console.log(JSON.stringify(summary));
