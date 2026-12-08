import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, row, label) => {
  const prior = rows.find((item) => item.id === row.id);
  if (prior) {
    if (JSON.stringify(prior) !== JSON.stringify(row)) throw new Error(label + ' ' + row.id + ' differs; inspect before applying');
    return false;
  }
  rows.push(row);
  return true;
};
const appendUnique = (rows, value) => { if (!rows.includes(value)) rows.push(value); };
const appendText = (value, text) => {
  const old = value || '';
  return old.includes(text) ? old : (old ? old + '; ' : '') + text;
};

const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const discoveries = read(pack + '/member-discoveries.json');
const staged = read(chronology + '/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const coveragePath = chronology + '/member-year-coverage.json';
const coverageBefore = read(coveragePath);
const applySummaryPath = 'output/r15-h126-apply-summary.json';
const previous = existsSync(resolve(root, applySummaryPath)) ? read(applySummaryPath) : null;
if (matrix.rows.some((row) => row.id === 'H126') !== Boolean(previous)) throw new Error('H126 matrix and apply summary disagree; inspect before rerunning');

const sourceRows = [
  { id:'AKB15-S734', title:'AKB48 Official Blog： 《Baby! Baby! Baby!》iモード配信、Napster PC曲目與20名選拔', url:'https://ameblo.jp/akihabara48/entry-10101145068.html', published_at:null, source_level:'A_official_group_announcement_directly_opened_publication_date_unconfirmed', observed_via:'直接開啟AKB48官方博客。正文宣布新歌以配信形式推出、列出20名選拔及6月1日入口／免費影片和6月13日着うた、着うたフル、MV排程；並明言Napster PC服務可下載四項曲目。可讀正文沒有顯示原始刊登日期，故published_at留空；公告排程不等於玩家已接觸或各項素材均已完成。', claims:['AKB15-C718','AKB15-C719','AKB15-C720'] },
  { id:'AKB15-S735', title:'AKB48 Official Blog：下載點數、贈品、現場抽選及握手會門檻', url:'https://ameblo.jp/akihabara48/entry-10105764042.html', published_at:null, source_level:'A_official_campaign_notice_directly_opened_publication_date_unconfirmed', observed_via:'直接開啟AKB官方活動公告。列活動期至2008-08-17、Napster相關內容每下載一項得一點、5／10／20點贈品、20點抽50名8月26日Tower Records渋谷店活動、每點一口抽100名握手會、25點不限名額握手會邀請，以及同一下載內容30日不重複計點。公告可讀正文沒有顯示原始刊登日期；握手日期只寫9月預定，兩項活動均不視作已完成。', claims:['AKB15-C721'] },
  { id:'AKB15-S736', title:'AKB48官方唱片目錄：《Baby! Baby! Baby!》與iモード限定標籤', url:'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=38', published_at:null, source_level:'A_official_discography_directly_opened_publication_date_unconfirmed', observed_via:'直接開啟AKB48官方唱片目錄，作品標題附「iモード限定配信」，列2008-06-13發行與三個版本。頁面不顯示本次可確認的歷史發布日；配信商品標籤與同年官方博客列出的Napster PC服務並存，不能把不同服務路徑混成一條。', claims:['AKB15-C718'] },
  { id:'AKB15-S737', title:'NTTドコモ官方：2008ドコモ動画活動、相容條件與AKB48 Live抽選', url:'https://www.docomo.ne.jp/info/news_release/page/080527_02.html', published_at:'2008-05-27', source_level:'A_carrier_press_release_directly_opened', observed_via:'直接開啟NTTドコモ 2008-05-27新聞稿。列6月1日至8月17日影片活動、約300項免費影片、一般FOMA/iモード/定額數據及相容機種條件；另註部分Music&Videoチャネル內容需另訂月費315円。分開列明906i/706i Value Course購買與定額數據方案的Live抽選資格，AKB48東京獎品為50組／100人，活動時期只列8月上旬。這是電信商促銷，與AKB/Napster點數活動不同。', claims:['AKB15-C719','AKB15-C722'] },
  { id:'AKB15-S738', title:'NTTドコモ官方附件：ドコモ動画免費內容清單與服務註記', url:'https://www.docomo.ne.jp/binary/pdf/info/news_release/page/news_release080527_00-4.pdf', published_at:'2008-05-27', source_level:'A_carrier_campaign_attachment_directly_opened', observed_via:'直接開啟NTTドコモ同日新聞稿附件。註明免費影片活動適用機種與iモード／パケ・ホーダイ條件；部分內容須另訂Music&Videoチャネル，並提示試用到期後未刪除可能轉入收費。此為一般內容清單注意事項，不是AKB歌曲所有版本均需相同訂閱。', claims:['AKB15-C722'] },
  { id:'AKB15-S739', title:'AKB48官方唱片目錄：2008年《Baby! Baby! Baby! Video Clip Collection》索引', url:'https://www.akb48.co.jp/about/discography/', published_at:null, source_level:'A_official_catalogue_directly_opened_publication_date_unconfirmed', observed_via:'直接開啟AKB48官方唱片目錄，2008年索引列出2008-08-30《Baby! Baby! Baby! Video Clip Collection》。本批未取得商品內容、價格、購買／觀看證據；只將目錄條目記為一條可延後查找的媒體路徑。', claims:['AKB15-C723'] },
];

const claimRows = [
  { id:'AKB15-C718', claim:'AKB官方博客稱《Baby! Baby! Baby!》是AKB48首次只以配信形式發行的新曲；官方唱片目錄將商品標為「iモード限定配信」，同一官方博客又列出Napster PC服務可下載的部分曲目。這些是不同服務入口的並存紀錄，不能推成所有內容只有iモード、或PC可取得全部手機素材。', source_ids:['AKB15-S734','AKB15-S736'], event_date:'2008-06-13', known_since:'2008-06-13', verification_status:'AKB official announcement and official discography directly opened; distribution label and PC track list are preserved as distinct access paths.', scope:'Release date is not the blog publication date; no player device, account, purchase or listening is inferred.' },
  { id:'AKB15-C719', claim:'AKB官方博客列6月1日入口／免費影片與前奏着うた排程、6月13日完整着うた、着うたフル、MV和相關音源；NTTドコモ同期公告列2008-06-01至08-17約300項影片活動及適用條件。公告排程不證明每項影片按時完成，也不代表任何地域或FOMA機種均支援全部內容。', source_ids:['AKB15-S734','AKB15-S737'], event_date:'2008-06-01/2008-06-13', known_since:'2008-05-27', verification_status:'Official AKB announcement and dated NTT DOCOMO release directly opened; scheduled releases and general campaign terms remain separate.', scope:'Music&Videoチャネル月費只適用於需要該服務的部分內容；不能套用至所有下載。' },
  { id:'AKB15-C720', claim:'AKB官方博客將《Baby! Baby! Baby!》列為20名選拔成員作品，逐名列Team A、Team K及Team B名單。此支持20人共享一項作品題材，不代表20人均有個別off-shot鏡頭、參與某場Live或與玩家互動。', source_ids:['AKB15-S734'], event_date:'2008-06-13', known_since:'2008-06-13', verification_status:'Official source names the twenty-person single selection; the exact blog publication date is not displayed.', scope:'One shared song-selection topic only; do not create individualized reactions or private dialogue.' },
  { id:'AKB15-C721', claim:'AKB官方Napster活動公告列至2008-08-17的點數條件：相關內容每項下載得一點，同一內容30日內不重計；5／10／20點有不同贈品，20點以上抽50人參加8月26日Tower Records渋谷店活動；每點可作一口抽100名握手會，25點以上公告為不限名額握手會邀請，當時只預告9月與東京都內。公告未列價格、抽選母數、完成結果、最終日期、會場或出席成員。', source_ids:['AKB15-S735'], event_date:'2008-08-17', known_since:null, verification_status:'Official campaign notice directly opened; thresholds and scheduled/planned invitations are distinguished from completed attendance.', scope:'Do not infer odds, spending, eligible total entries or event completion; reaching a threshold is optional.' },
  { id:'AKB15-C722', claim:'NTTドコモ2008-05-27公告將一般免費影片活動列為FOMA、iモード、定額數據方案及相容機種使用；部分Music&Videoチャネル內容另需月費315円。另有獨立的AKB48東京Live抽選，資格為期間內購買906i／706i Value Course並持有指定定額數據方案，獎品列50組／100人、時期為8月上旬。這不是Napster點數活動；缺少確切演出日、申請母數、現場名單與完成報告。', source_ids:['AKB15-S737','AKB15-S738'], event_date:'2008-06-01/2008-08', known_since:'2008-05-27', verification_status:'Dated carrier press release and attachment directly opened; general video conditions and separate device-purchase lottery preserved.', scope:'Device purchase was an announced eligibility condition for this separate lottery, not a required path to hear the song.' },
  { id:'AKB15-C723', claim:'AKB48官方唱片目錄的2008年索引列《Baby! Baby! Baby! Video Clip Collection》於2008-08-30發行。目錄標題不單獨證明商品的完整影片內容、價格或玩家擁有／觀看。', source_ids:['AKB15-S739'], event_date:'2008-08-30', known_since:'2008-08-30', verification_status:'Official catalogue directly opened; product date and title only.', scope:'A possible later access route, never an ownership or viewing assumption.' },
];

const eventRows = [
  { id:'akb-2008-baby-mobile-portal-and-preview', generation:null, group_relation:'AKB48 official mobile portal, free channel preview and ringtone lead-in', member_ids:[], member_names_ja:[], event_date:'2008-06-01', known_since:'2008-06-01', kind:'mobile_portal_and_free_preview_launch', source_ids:['AKB15-S734','AKB15-S737'], claim_ids:['AKB15-C719'], verification_status:'AKB official announcement and carrier campaign announcement list the June 1 start; original AKB blog post date is not visible.', actual_attendance:'No in-person attendance; compatible device, subscription and actual player awareness remain unknown.', playability:'research_only; no telecom eligibility, device catalogue or media player is implemented', scope_note:'Keep free-preview eligibility distinct from contents requiring a separate Music&Video channel contract.', related_event_ids:[] },
  { id:'akb-2008-baby-digital-single-release', generation:null, group_relation:'First AKB new-song release announced as distribution-only; official page labels i-mode and the blog separately lists some Napster PC tracks', member_ids:[], member_names_ja:[], event_date:'2008-06-13', known_since:'2008-06-13', kind:'digital_single_release_and_shared_selection', source_ids:['AKB15-S734','AKB15-S736'], claim_ids:['AKB15-C718','AKB15-C719','AKB15-C720'], verification_status:'Official discography release date and official announcement directly opened; product access routes are not conflated.', actual_attendance:'A digital release, not an in-person show; listener awareness, device access and downloads are unknown.', playability:'research_only; no digital purchase, track access, fan-interest or player-memory system is connected', scope_note:'Twenty officially named members share one work topic; no personal MV or fan interaction is invented.', related_event_ids:['akb-2008-baby-mobile-portal-and-preview','akb-2008-baby-napster-point-campaign'] },
  { id:'akb-2008-baby-napster-point-campaign', generation:null, group_relation:'Download points unlock optional digital rewards and planned live/handshake invitations', member_ids:[], member_names_ja:[], event_date:'2008-08-17', known_since:null, kind:'download_reward_campaign_deadline', source_ids:['AKB15-S735'], claim_ids:['AKB15-C721'], verification_status:'Official announcement states the campaign ends by this date; its own publication date and later outcome are unknown.', actual_attendance:'No participant count or completed-reward record is provided by the cited notice.', playability:'research_only; threshold, content cost, draws and attendance are not simulated', scope_note:'One item counts once in a rolling 30-day period; 20-point live draw and 25-point invitation are different outcomes.', related_event_ids:['akb-2008-baby-digital-single-release','akb-2008-baby-napster-shibuya-live-planned','akb-2008-baby-napster-handshake-planned'] },
  { id:'akb-2008-baby-docomo-akb-live-planned', generation:null, group_relation:'Separate carrier phone-purchase campaign lists an AKB48 Tokyo live ticket lottery', member_ids:[], member_names_ja:[], event_date:'2008-08', known_since:'2008-05-27', kind:'planned_carrier_live_lottery', source_ids:['AKB15-S737'], claim_ids:['AKB15-C722'], verification_status:'NTT DOCOMO notice lists an August upper-period prize; exact date and completed result are not established.', actual_attendance:'Planned award: 50 pairs/100 people; no names or outcome confirmed.', playability:'research_only; no phone purchase, draw, venue or fan-access event is implemented', scope_note:'This is separate from the Napster 20-point August 26 event.', related_event_ids:['akb-2008-baby-mobile-portal-and-preview'] },
  { id:'akb-2008-baby-napster-shibuya-live-planned', generation:null, group_relation:'Napster campaign offers a draw for fifty downloaders at Tower Records Shibuya', member_ids:[], member_names_ja:[], event_date:'2008-08-26', known_since:null, kind:'planned_download_campaign_live', source_ids:['AKB15-S735'], claim_ids:['AKB15-C721'], verification_status:'The notice gives a planned date and venue; no completed-event source is included.', actual_attendance:'Planned invitation pool: fifty; actual attendance, performers and completion unknown.', playability:'research_only; draw odds and event completion are not simulated', scope_note:'Twenty points unlock entry, not guaranteed attendance.', related_event_ids:['akb-2008-baby-napster-point-campaign'] },
  { id:'akb-2008-baby-napster-handshake-planned', generation:null, group_relation:'Napster campaign announces a September handshake invitation with date and venue to follow by email', member_ids:[], member_names_ja:[], event_date:'2008-09', known_since:null, kind:'planned_download_campaign_handshake', source_ids:['AKB15-S735'], claim_ids:['AKB15-C721'], verification_status:'The announcement gives month and Tokyo-area wording only; no completed-event report or performer list included.', actual_attendance:'Exact date, venue, selection outcome and member roster unknown.', playability:'research_only; eligibility, invitation outcome and event attendance are not simulated', scope_note:'The one-point lottery and 25-point no-cap invitation are separate advertised routes.', related_event_ids:['akb-2008-baby-napster-point-campaign'] },
  { id:'akb-2008-baby-video-clip-collection-catalogue', generation:null, group_relation:'Official catalogue lists a later physical video-collection item', member_ids:[], member_names_ja:[], event_date:'2008-08-30', known_since:'2008-08-30', kind:'later_video_collection_catalogue_entry', source_ids:['AKB15-S739'], claim_ids:['AKB15-C723'], verification_status:'Official 2008 catalogue index gives this title and release date only.', actual_attendance:'No attendance; ownership, contents, purchase and viewing are unknown.', playability:'research_only; no DVD ownership or delayed viewing is assumed', scope_note:'The item is an optional later-discovery lead; exact video contents have not been checked.', related_event_ids:['akb-2008-baby-digital-single-release'] },
];

const namedMembers = [
  ['板野友美','akb-person:58aae5951bd8','1期',1,'Team A'], ['大島麻衣','akb-person:69638ebca3fb','1期',1,'Team A'],
  ['川崎希','akb-person:b733bfa0fe2a','1期',1,'Team A'], ['小嶋陽菜','akb-person:d49b6f930135','1期',1,'Team A'],
  ['佐藤由加理','akb-person:16959b5a09f3','1期',1,'Team A'], ['篠田麻里子','akb-person:fa184c895afe','1.5期',1.5,'Team A'],
  ['高橋みなみ','akb-person:b74d55ad9b06','1期',1,'Team A'], ['中西里菜','akb-person:34c54e5ca901','1期',1,'Team A'],
  ['前田敦子','akb-person:6df6b6046973','1期',1,'Team A'], ['峯岸みなみ','akb-person:268d09987699','1期',1,'Team A'],
  ['秋元才加','akb-person:b264a34e48ed','2期',2,'Team K'], ['梅田彩佳','akb-person:bb56fd47f677','2期',2,'Team K'],
  ['大島優子','akb-person:1cf17106cc30','2期',2,'Team K'], ['大堀恵','akb-person:96578de08477','2期',2,'Team K'],
  ['小野恵令奈','akb-person:d97b20b602bd','2期',2,'Team K'], ['河西智美','akb-person:893bd299b707','2期',2,'Team K'],
  ['宮澤佐江','akb-person:6e30a19da54e','2期',2,'Team K'], ['柏木由紀','akb-person:d05fc2cc24fd','3期',3,'Team B'],
  ['菊地彩香','akb-person:67e340476ea3','7期',7,'Team B'], ['渡辺麻友','akb-candidate:g3-watanabe-mayu','3期',3,'Team B'],
].map(([name, member_id, cohort, generation, team]) => ({ name, member_id, cohort, generation, team }));

const preliminaryKnownIds = new Set([...staged, ...discoveries].map((row) => row.id));
for (const member of namedMembers) if (!preliminaryKnownIds.has(member.member_id)) throw new Error('Missing shared identity record for ' + member.name + ' (' + member.member_id + ')');
if (new Set(namedMembers.map((member) => member.member_id)).size !== 20) throw new Error('Expected twenty distinct canonical or source-discovered identities');
const memberRows = namedMembers.map((person) => ({
  id:'akb15-member-h126-baby-digital-selection-' + person.member_id.replace(/[^A-Za-z0-9-]/g, '-'),
  generation:person.generation, cohort:person.cohort, member_id:person.member_id, member_name_ja:person.name,
  event_date:'2008-06-13', announcement_date:null, known_since:'2008-06-13',
  kind:'officially_named_member_in_digital_single_selection',
  topic_group:'akb_2008_baby_baby_baby_digital_selection',
  related_event_id:'akb-2008-baby-digital-single-release',
  related_event_ids:['akb-2008-baby-digital-single-release','akb-2008-baby-mobile-portal-and-preview'],
  source_ids:['AKB15-S734','AKB15-S736'], claim_ids:['AKB15-C720'],
  verification_status:'one of the twenty members named in the official single selection; one shared work topic only',
  content_sensitivity:'public_music_career_fact; no private scene or fan response inferred',
  member_year_counted:true,
  research_target_tier:person.generation >= 1 && person.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  participation_role:person.team + ' selection member listed in the official 2008 digital single announcement.',
  playability:'research_only; no individual clip, purchase, device access or fan interaction is implemented',
  date_precision:'Official discography release date is 2008-06-13; original announcement publication date is not shown. This dated work association does not establish a continuous membership interval.',
  scope_note:'Count one shared single-selection topic. The campaign page says there were twenty member-specific off-shot types but does not map each type to a named member; no per-person video assignment is inferred.'
}));

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) addExact(events, row, 'group event');
for (const row of memberRows) addExact(memberEvents, row, 'member event');

function addPresence(person, member, eventDate) {
  person.source_ids = person.source_ids ?? [];
  appendUnique(person.source_ids, 'AKB15-S734');
  appendUnique(person.source_ids, 'AKB15-S736');
  person.membership_years_verified = person.membership_years_verified ?? [];
  appendUnique(person.membership_years_verified, 2008);
  person.membership_years_verified.sort((a, b) => a - b);
  person.membership_intervals_verified = person.membership_intervals_verified ?? [];
  let slice = person.membership_intervals_verified.find((item) => item.activity_presence_at === eventDate);
  if (!slice) {
    slice = { valid_from:null, valid_to:null, activity_presence_at:eventDate, interval_type:'officially named as a member in the 2008 digital-single selection; release-date association only', source_ids:['AKB15-S734','AKB15-S736'], verification_status:'officially named selection roster and dated catalogue entry; no formal membership interval inferred', scope:'This work association supports one 2008 member-year only; original announcement publication date and continuous interval remain unknown.' };
    person.membership_intervals_verified.push(slice);
  } else {
    slice.source_ids = slice.source_ids ?? [];
    appendUnique(slice.source_ids, 'AKB15-S734'); appendUnique(slice.source_ids, 'AKB15-S736');
  }
  const path = person.cohort_memberships?.find((item) => item.cohort_label === member.cohort || item.cohort === member.cohort);
  if (path) {
    path.source_ids = path.source_ids ?? [];
    appendUnique(path.source_ids, 'AKB15-S734'); appendUnique(path.source_ids, 'AKB15-S736');
    path.membership_years_verified = path.membership_years_verified ?? [];
    appendUnique(path.membership_years_verified, 2008); path.membership_years_verified.sort((a,b) => a-b);
    path.membership_intervals_verified = path.membership_intervals_verified ?? [];
    if (!path.membership_intervals_verified.some((item) => item.activity_presence_at === eventDate)) path.membership_intervals_verified.push({ ...slice, source_ids:[...slice.source_ids] });
    path.verification_status = Array.isArray(path.verification_status) ? path.verification_status : (path.verification_status ? [path.verification_status] : []);
    appendUnique(path.verification_status, 'H126 supports one official 2008 single-selection work association; no continuous interval inferred');
  }
  person.verification_status = appendText(person.verification_status, 'H126 official single selection supports a 2008 work association only; no continuous interval inferred');
}
for (const member of namedMembers) {
  const person = staged.find((row) => row.id === member.member_id) || discoveries.find((row) => row.id === member.member_id);
  addPresence(person, member, '2008-06-13');
}

const h126 = {
  id:'H126', subject:'2008年《Baby! Baby! Baby!》數位發行、手機／PC入口與下載點數活動', year_range:'2008',
  claim_ids:claimRows.map((row) => row.id), claim_source:pack + '/claims.json',
  research_status:'AKB48 official blogs, official discography and NTT DOCOMO campaign materials directly support the digital release, named twenty-member selection, differentiated mobile/PC access routes, point rewards and a separate carrier lottery. Planned live/handshake events remain unverified as completed; encounter drafts are research-only.',
  runtime_status:'gap', runtime_verified:false,
  acceptance_contract:'Keep the official i-mode catalogue label alongside the same-era official blog’s limited Napster PC track list; separate free video access, content needing an additional Music&Video Channel contract, Napster download points and the distinct DOCOMO new-phone lottery. Count only one shared selection topic for each of the twenty officially named members, using the single shared identity table and adding date-specific 2008 work-association slices without continuous intervals. Preserve the 5/10/20/25-point thresholds, 30-day repeat rule, one-point lottery entries and unverified event completion; do not invent prices, probabilities, attendance, performers, player purchases or personal member responses. Allow phone, PC, word-of-mouth, delayed-media, skip and no-device paths. Stories are not connected to runtime, saves or replay.',
  evidence:[...claimRows.map((row) => pack + '/claims.json#' + row.id), ...sourceRows.map((row) => pack + '/sources.json#' + row.id), ...eventRows.map((row) => pack + '/events.json#' + row.id), ...memberRows.map((row) => pack + '/member-events.json#' + row.id), 'docs/research/akb-2008-baby-baby-baby-digital-campaign-h126.md'],
  partial_mechanism_verified:false, tested_engine:'growth-0.12.0',
  note:'Adds six sources, six claims, seven group records and twenty shared member-selection rows. All media/device/point/attendance story mechanics remain research-only; no runtime or save changes.'
};
addExact(matrix.rows, h126, 'history matrix');
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

const summary = {
  batch:'H126', sources_added:sourceRows.length, claims_added:claimRows.length, group_events_added:eventRows.length,
  member_topic_rows_added:memberRows.length, named_selection_members:memberRows.length,
  prior_known_member_year_records:previous?.prior_known_member_year_records ?? coverageBefore.counts.known_verified_member_year_records,
  new_unique_member_years:coverageBefore.counts.known_verified_member_year_records - (previous?.prior_known_member_year_records ?? coverageBefore.counts.known_verified_member_year_records),
  new_unique_member_years_pending_builder:!previous, research_only:true, runtime_changed:false
};
for (const [path, value] of [
  [pack + '/sources.json',sources],[pack + '/claims.json',claims],[pack + '/events.json',events],[pack + '/member-events.json',memberEvents],
  [pack + '/member-discoveries.json',discoveries],[chronology + '/staged-members.json',staged],['config/qa/history-interaction-matrix.json',matrix],[applySummaryPath,summary]
]) write(path,value);
console.log(JSON.stringify(summary));
