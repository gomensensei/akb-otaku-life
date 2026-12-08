import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const base = 'data/research/2026-10-25-akb-milestones/';
const sources = [
  {
    id: 'AKB15-S556',
    title: 'Travel Vision：AKB48に会いに行ける応援ツアー発売公告',
    url: 'https://www.travelvision.jp/news/detail/news-26904',
    published_at: '2006-12-05',
    publication_date_status: 'The article displays the publication date 2006-12-05; no time is shown.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_travel_trade_press_directly_accessed',
    observed_via: 'The article reports Nippon Travel had released an AKB48 fan-support tour. It lists an Osaka charter-bus overnight option, a Nagoya charter-bus day trip, and one-night flight options departing Osaka, Fukuoka or Sapporo; tour dates Dec. 26 and 27; recruitment capacity 250 people per performance date; live performance and post-stage handshake; and VIP benefits. This is a contemporary offer report, not evidence that each route sold out, was affordable to a player, or was completed.',
    content_sensitivity: 'public_tour_offer_and_capacity; distinguish advertised schedule from completed attendance',
    claims: ['AKB15-C545'],
  },
  {
    id: 'AKB15-S557',
    title: 'BARKS：2006年最後の思い出はAKB48と一緒に･･･',
    url: 'https://barks.jp/news/591452/',
    published_at: '2006-12-06T00:00:00+09:00',
    publication_date_status: 'The BARKS page displays 2006-12-06 00:00.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_music_press_directly_accessed',
    observed_via: 'The contemporary article lists the Nagoya bus day-trip package at ¥19,800 and an Osaka-departure flight package from ¥49,800, and describes VIP kit, priority entry and group photo benefits. It calls the 250-person limit first-come, while Travel Vision says recruitment is limited to 250 per performance date without stating first-come. Treat the intake rule as a wording discrepancy; these advertised package prices are not the attendee’s final individual cost.',
    content_sensitivity: 'public advertised prices and benefits; no tax, add-on, individual affordability or final personal cost inferred',
    claims: ['AKB15-C546'],
  },
  {
    id: 'AKB15-S558',
    title: 'うみのひの日記：2006-12-26「AKB48に会いに行ける応援ツアー」參加者記錄',
    url: 'https://uminohi.hatenadiary.org/entry/20061226/p1',
    published_at: '2006-12-26',
    publication_date_status: 'The directly accessed Hatena entry is dated 2006-12-26 and reports the author’s same-day experience.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_attendee_diary_directly_accessed',
    observed_via: 'One attendee says work ended the previous evening, then describes taking local trains to Nagoya, arriving after 23:00, meeting a friend, resting at a family restaurant and manga cafe, gathering at 06:30, and counting two tour buses of 27 people each. The writer reports traffic delay, 13:45 arrival in Akihabara instead of noon, heavy rain, VIP priority entry for 52, a six-round entry order and their own fourth-round seat. The writer estimates just over 60 audience members, describes the program as regular performance, gift draw, group photo and handshake, and reports spending about ¥30,000 personally. These are one participant’s observations and estimates, not official attendance, package accounting, complete cast or general tour rules.',
    content_sensitivity: 'public single-attendee account; paraphrase only; no roster, audience count or universal fan experience inferred',
    claims: ['AKB15-C547'],
  },
];
const claims = [
  {
    id: 'AKB15-C545',
    claim: 'Travel Vision於2006-12-05報道日本旅行推出「AKB48に会いに行ける応援ツアー」：包括大阪往返包車車中兩晚三日、名古屋往返包車即日、以及大阪／福岡／札幌出發的一晚兩日航空方案；實施日為12月26及27日，每個公演日募集名額250人。報道稱行程包括Live與演出後握手等特典，VIP另有優先入場及團體紀念照。這些是當時公開的商品安排，不是已成團、售罄、實際入場或每位玩家可取得的證據。',
    source_ids: ['AKB15-S556'], event_date: '2006-12-05', known_since: '2006-12-05',
    date_precision: 'Contemporary article publication date and advertised tour dates are separately recorded.',
    verification_status: 'directly accessed contemporary travel-trade report of an advertised tour; completion, take-up and player eligibility unknown',
    scope: 'Route names, announced dates and the 250-person per-performance recruitment limit are attributed to Travel Vision. Do not infer regional fan counts, ticket odds, completed bookings, full cast or access from outside listed departure regions.',
  },
  {
    id: 'AKB15-C546',
    claim: 'BARKS於2006-12-06列出名古屋日歸巴士方案19,800円、大阪出發航空一晚兩日方案49,800円起，並介紹VIP kit、優先入場及團體照；該文稱每場「先着250名」，而前一日Travel Vision只寫每個公演日募集250名，未說明先着規則。保存為兩篇商品報道的措辭差異。套餐宣傳價不是個人最終開支或玩家可負擔程度。',
    source_ids: ['AKB15-S557', 'AKB15-S556'], event_date: '2006-12-06', known_since: '2006-12-06',
    date_precision: 'BARKS publication date is 2006-12-06; comparison source Travel Vision was published 2006-12-05.',
    verification_status: 'directly accessed contemporary BARKS offer with package prices; first-come wording differs from Travel Vision',
    scope: 'The Osaka ¥49,800 figure is advertised as a starting price. The attendee’s separate roughly ¥30,000 personal report is not reconciled with the package amounts; plan, add-ons and accounting are unknown. Do not invent VIP price or eligibility.',
  },
  {
    id: 'AKB15-C547',
    claim: '一位2006-12-26參加者在同期日記中說自己前一天下午下班後轉乘普通列車到名古屋，23時後到達，翌日06:30集合；作者記錄兩架巴士各27人、交通延誤至13:45才抵秋葉原、豪雨、VIP優先入場52人及六巡入場中的個人第四巡位置。作者估計觀眾約60多人，記錄公演、禮物抽選、集合照片與握手流程，並稱個人花費約3萬円。巴士人數與觀眾量均為單一作者所記，不能當官方人數、全團cast、套餐單價或整體粉絲經驗。',
    source_ids: ['AKB15-S558'], event_date: '2006-12-26', known_since: '2006-12-26',
    date_precision: 'Same-day personal entry; distinguishes the author’s travel, arrival, entry and audience estimates.',
    verification_status: 'directly accessed contemporaneous first-person attendee account; individual timings and counts are not an official register',
    scope: 'Use as one worker-traveler’s testimony and design inspiration only. The entry title/category does not identify the complete performing cast. Do not attach member-specific participation, generalize the ¥30,000 cost, or compare attendee and official package counts as an occupancy ratio.',
  },
];
const offer = {
  id: 'akb-2006-akb48-regional-fan-support-tour-offer',
  member_ids: [], member_names_ja: [], event_date: '2006-12-26/2006-12-27', known_since: '2006-12-05',
  kind: 'contemporary_regional_fan_support_tour_offer',
  source_ids: ['AKB15-S556', 'AKB15-S557'], claim_ids: ['AKB15-C545', 'AKB15-C546'],
  verification_status: 'Two directly accessed contemporary travel/music trade reports document an advertised offer; booking, completion, attendance and first-come rule are not fully established.',
  actual_attendance: 'An announced two-date package schedule only. A separate single attendee reports their experience on Dec. 26; there is no official attendance register or complete cast.',
  playability: 'research_only; no tour inventory, ticket odds, package booking, leave approval, VIP eligibility or travel-cost calculation implemented',
  scope_note: 'The advertised options differ by departure city, bus versus air, day trip versus overnight length and price. Osaka ¥49,800 is a starting price; Nagoya ¥19,800 is an advertised package price. Travel Vision reports capacity 250 per date while BARKS says first-come 250; preserve the wording discrepancy. Players may compare time and budget, seek leave, choose no trip or hear about it later. Departure from outside the listed Japanese cities and overseas eligibility are unknown. No members are assigned without a sourced cast.',
};
const attendee = {
  id: 'akb-2006-akb48-regional-fan-support-tour-attendee-report',
  member_ids: [], member_names_ja: [], event_date: '2006-12-26', known_since: '2006-12-26',
  kind: 'single_contemporaneous_worker_traveler_report_of_akb_tour',
  source_ids: ['AKB15-S558'], claim_ids: ['AKB15-C547'],
  verification_status: 'One directly accessed same-day participant diary; individual estimates, travel routine and preferences only.',
  actual_attendance: 'The author describes attending. Bus headcount, audience estimate, timing, seat position, spending and handshake pace remain that participant’s account; no member lineup is named.',
  playability: 'research_only; original anonymous composite-story design only, no application runtime or personal interaction claim',
  scope_note: 'An out-of-Tokyo route, post-work train trip, late arrival, low-cost overnight rest, morning gathering, traffic delay, rain and a personal package-cost estimate are testimony from one participant. VIP priority-entry count and fourth-round seat are not general odds or assurance. Do not infer member identities, complete cast, official attendance or universal fan sentiment.',
};
const pack = {};
for (const name of ['sources.json', 'claims.json', 'events.json', 'member-events.json']) pack[name] = readJson(base + name);
pack['sources.json'] = upsert(pack['sources.json'], sources);
pack['claims.json'] = upsert(pack['claims.json'], claims);
pack['events.json'] = upsert(pack['events.json'], [offer, attendee]);
for (const [name, rows] of Object.entries(pack)) writeJson(base + name, rows);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
const row = {
  id: 'H95',
  title: '2006 regional fan-support tour, package choices and one worker-traveler account',
  year_range: '2006',
  claim_ids: ['AKB15-C545', 'AKB15-C546', 'AKB15-C547'],
  research_status: 'Two directly accessed 2006 travel/music trade reports describe advertised Osaka, Nagoya, Fukuoka and Sapporo departure options, two tour dates and differing statements about the 250-person intake rule. A same-day attendee diary describes one worker’s post-shift route from their home area to Nagoya, local-train travel, overnight rest, bus gathering, delayed arrival, rain, admission order, one performance-day program and personal spend. The diary names no performing members. The observer’s group-bus headcount, audience estimate, out-of-pocket cost and handshake impression are not official totals or general experiences. Package prices are separated from that personal cost.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official offer facts, contemporary second report, and single participant testimony separate. Preserve the 250-person wording discrepancy; do not derive occupancy from the author’s “60+” impression or equate the 54 bus passengers with whole-event attendance. Keep ¥19,800 Nagoya and Osaka ¥49,800-from prices as advertised packages, separate from one author’s ~¥30,000 personal cost. No event cast is named; keep member_ids empty and create no member-event rows. A future anonymized player story can branch on departure region, shift end, time off, travel length, price, rain, waiting for a recap or skipping; no booking, access odds, VIP price or runtime feature is established.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S556',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S557',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S558',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C545',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C546',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C547',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-akb48-regional-fan-support-tour-offer',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-akb48-regional-fan-support-tour-attendee-report',
    'docs/research/akb-2006-regional-fan-support-tour-h95.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only: three sources, three claims, two group-only events, zero member-specific moments or member-year changes. No action was taken to find or invent a member roster; attendee report does not name a cast.',
};
const rows = new Map(matrix.rows.map((item) => [item.id, item]));
rows.set('H95', row);
matrix.rows = [...rows.values()];
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((item) => item.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((item) => item.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified === true).length,
};
writeJson(matrixPath, matrix);

const report = [
  '# H95：2006年「AKB48に会いに行ける応援ツアー」',
  '',
  '## 研究焦點',
  '',
  'H94記錄單曲特典的花やしき活動；H95補一條更具地域性與工作時間感的遠征路徑。2006年12月的旅行商品把大阪、名古屋、福岡及札幌出發方案放進同一個AKB48劇場體驗，旅程長度、交通、公布價格及請假需求並不相同。同期一位參加者日記則留下「放工後轉普通列車到名古屋、深夜到達、清晨集合」的個人路線，讓工作與交通條件可以轉成原創玩家遭遇，而不把它當成普遍粉絲生活。',
  '',
  '## 來源支持的團體事件',
  '',
  '- Travel Vision於2006-12-05報道日本旅行推出応援ツアー：大阪出發往返包車車中兩晚三日、名古屋往返包車即日、以及大阪／福岡／札幌出發的一晚兩日航空方案；活動安排在12月26及27日，每場募集250人。[Travel Vision同期旅行業報道](https://www.travelvision.jp/news/detail/news-26904)',
  '- 報道列出Live、演出後握手及VIP優先入場／團體照等商品特典。BARKS同期報道列出名古屋日歸巴士19,800円、大阪出發航空一晚兩日49,800円起，並說每場「先着250名」；Travel Vision只說每公演日募集250名，沒有寫先着，兩者保留為措辭差異，不自行判定實際入場分配。[BARKS同期音樂報道](https://barks.jp/news/591452/)',
  '- 上述數字屬同期廣告／新聞列出的套餐價，不代表其他出發地價錢、VIP追加價、個人總開支、玩家負擔能力或實際中選／成團。不得將名額250與觀眾約60的單一目擊估算相除作入場率。',
  '',
  '## 一位參加者的當日記錄',
  '',
  '- 2006-12-26到場者寫到自己前一天下班後轉普通列車去名古屋，23時後到達；與朋友晚餐後在漫喫休息，06:30集合。作者點算兩架巴士各27人，並記交通堵塞令原定12:00到秋葉原延至13:45、當日豪雨。[同日第一人稱日記](https://uminohi.hatenadiary.org/entry/20061226/p1)',
  '- 同一作者報告VIP優先入場52人、共六巡、自己第四巡入場；估計觀眾「60ちょっと」，記錄一般公演、禮物抽選、集合照及握手流程，並稱個人花費約3万円。這些是個人位置、估算和感受，不能當官方名單／人數或通用方案價格。',
  '- 日記沒有點名當日出演成員。H95只存團體事件，member_ids留空；不把Team A分類標籤或其他日期錄音cast推成出勤，也沒有逐人待找清單。',
  '',
  '## 玩家故事草稿（匿名原創，research-only）',
  '',
  '**輪班工作者**：12月平日活動公布後，你在排班表上對照名古屋日歸、大阪夜行與航空一晚方案。你可以問主管調班，衡量路途與休息；也可以因為無法請假而不去，等同好事後分享感想。參加者日記裡確有一位作者放工後跨夜出發，但遊戲中的玩家、職業與決定均為原創，不是重演該人的身份。',
  '',
  '**住得較遠的學生／照顧者**：福岡、札幌出發的航空選項不等於每位海外或偏遠玩家都有可用航班、家人同意或足夠預算。可以只看公告、跟同好討論、暫存願望，或直接跳過；不把成功參加設定為粉絲資格。',
  '',
  '**可請假但預算有限的玩家**：先比較交通、住宿、休息與機票起價，再決定不追VIP／不訂行程。沒有購入者名額、價目全表或抽選規則，就不寫保證中籤、固定成本或成員會記得你。',
  '',
  '## 成員軸與驗收',
  '',
  '本批不是「為每個在籍成員找一個名場面」的任務。現有旅遊業與音樂新聞支持的是一個團體商品；同期個人日記沒有點名出演者，因此保留兩個群體事件、零成員事件列、零人年變動。獨立名場面可在來源具名時收錄；此處無名單，也無須硬找或把資料標成待找。',
  '',
  '新增3來源、3主張、2個團體事件；成員年度總數維持399、成員事件候選維持1359。資料留在research-only，沒有runtime、存檔或舊版replay改動。',
].join('\n');
writeFileSync(resolve(root, 'docs/research/akb-2006-regional-fan-support-tour-h95.md'), report + '\n', 'utf8');

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
const timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const timelineRow = '| 2006-12-05／26 | 日本旅行公告「AKB48に会いに行ける応援ツアー」：大阪／名古屋／福岡／札幌出發的巴士或航空方案；12月26、27日兩場，募集上限250人／場 | [Travel Vision](https://www.travelvision.jp/news/detail/news-26904)與[BARKS](https://barks.jp/news/591452/)分別列套餐型態、VIP內容及名古屋19,800円／大阪航空49,800円起；同期參加者記錄放工後轉乘往名古屋、跨夜休息及活動日延誤／豪雨 | Travel Vision寫募集250人，BARKS寫先着250人，保留措辭差異；單一日記的54名巴士人數、約60觀眾及3万円個人花費不是官方總量或標準成本。日記無出演名單，不建立成員列。H95 research-only，見[研究稿](akb-2006-regional-fan-support-tour-h95.md) |';
if (!timeline.includes('H95 research-only')) {
  const lines = timeline.split(/\r?\n/);
  const index = lines.findIndex((line) => line.includes('H94 research-only'));
  if (index < 0) throw new Error('Cannot locate H94 timeline row');
  lines.splice(index + 1, 0, timelineRow);
  writeFileSync(resolve(root, timelinePath), lines.join('\n'), 'utf8');
}

console.log(JSON.stringify({
  added_sources: sources.map((row) => row.id),
  added_claims: claims.map((row) => row.id),
  group_events: [offer.id, attendee.id],
  member_event_rows_added: 0,
  matrix: matrix.counts,
  report: 'docs/research/akb-2006-regional-fan-support-tour-h95.md',
}, null, 2));