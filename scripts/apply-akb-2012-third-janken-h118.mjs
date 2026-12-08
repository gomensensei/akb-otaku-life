import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const appendUnique = (array, values) => [...new Set([...(array ?? []), ...values])];
const addExact = (rows, row, label) => {
  const old = rows.find((candidate) => candidate.id === row.id);
  if (old) {
    if (JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} differs; inspect before applying`);
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(`${dataRoot}/sources.json`);
const claims = read(`${dataRoot}/claims.json`);
const events = read(`${dataRoot}/events.json`);
const memberEvents = read(`${dataRoot}/member-events.json`);
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const discoveries = read(`${dataRoot}/member-discoveries.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const batchSources = [
  ['AKB15-S652', 'AKB48官方：第3回じゃんけん大会開催與各團預賽配額', 'https://www.akb48.co.jp/news/detail.php?id=7216', '2012-06-24', 'A_official_archive_search_index_only', '官方搜尋索引顯示公告日期為6月24日，宣布9月18日在日本武道館舉辦第3回29th單曲じゃんけん大会；列AKB48四隊及新昇格者合計66名直入本戰、21名AKB研究生競逐一席，並為SKE48、NMB48、HKT48設預賽名額；松井珠理奈、渡辺美優紀由兼任身份直入本戰，指原莉乃以HKT48身份參加預賽。此為公告規則，非玩家知情或報名結果。原始官網新聞直連在本次重查回404，故保留搜尋索引可見內容與限制。', ['AKB15-C647', 'AKB15-C649']],
  ['AKB15-S653', 'AKB48官方第3回じゃんけん大会微型網站：AKB研究生預賽及姊妹團代表', 'https://www.akb48.co.jp/janken/single_29th/primaries.php', '2012-07-04', 'A_official_event_archive_directly_opened', '直接開啟官方活動檔案。列出2012-07-04參加AKB研究生預賽的21人及12期／13期標籤，記錄サイード横田絵玲奈取得一席；亦列SKE48代表預賽和結果、代表名單及松井珠理奈免預賽。官方頁保留同期公開名冊；兩個來源拼寫在現有統一成員主檔未找到的13期身份先作候選記錄，不推加入／離隊日期。', ['AKB15-C648', 'AKB15-C649']],
  ['AKB15-S654', 'AKB48官方：29thじゃんけん大会會員先行票務', 'https://www.akb48.co.jp/news/detailpage/8095', '2012-09-07', 'A_official_ticket_notice_directly_opened', '直接開啟官方票務公告。活動為9月18日日本武道館，開場16:30、開演17:30；指定席3,000円、2階後方立見2,000円，每申請最多兩張；會員先行期9月8日10:00至9月11日10:00，結果9月11日18:00，登記時可一併申請キャンセル待ち，二次結果9月13日12:00。需會員登記、同行者資料及入場身份核對，部分座位可能遮擋，未就學兒童不可入場。公告不提供中選率或任何玩家結果。', ['AKB15-C650']],
  ['AKB15-S655', '日刊スポーツ：増田有華辭退後重新抽選對戰表', 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20120708-979946.html', '2012-07-08', 'B_contemporary_national_newspaper_report_directly_opened', '直接開啟日刊スポーツ 2012-07-08報道。記錄増田有華辭退及對戰抽籤／不戰勝安排；當日報道說渡辺麻友對上空位不戰勝。它記錄工作選擇帶來的賽程變化，不證明玩家或粉絲如何評價。', ['AKB15-C651']],
  ['AKB15-S656', 'RBB TODAY：増田有華公開說明為主演音樂劇辭退', 'https://www.rbbtoday.com/article/2012/07/09/91483.html', '2012-07-09', 'B_contemporary_entertainment_report_directly_opened', '直接開啟RBB TODAY同期報道。該文轉述増田有華本人部落格，稱她為集中準備主演音樂劇「ウィズ～オズの魔法使い～」而辭退9月大會，並提到8月開始排練。只記錄來源所述公開工作安排及本人公開說明，不把缺席寫成失職、後悔或粉絲對她的共同情緒。', ['AKB15-C651']],
  ['AKB15-S657', 'ORICON：HKT48為江藤彩也香空缺舉行驚喜敗者復活戰', 'https://www.oricon.co.jp/news/2016853/', '2012-09-16T22:51:00+09:00', 'B_contemporary_entertainment_report_directly_opened', '直接開啟ORICON 2012-09-16報道。HKT48劇場在常規公演後舉行敗者復活戰，填補原已取得本戰席位、其後退出活動的江藤彩也香空缺；下野由貴勝出本戰席位。文章說比賽對觀眾及成員都是驚喜，亦報指原莉乃在第二輪敗退。退出原因只照原文「一身上の都合」，不擴寫。', ['AKB15-C652']],
  ['AKB15-S658', 'MANTANWEB：本戰85人參加、選出16人', 'https://mantan-web.jp/article/20120918dog00m200054000c.html', '2012-09-18T20:35:00+09:00', 'B_contemporary_entertainment_report_directly_opened', '直接開啟MANTANWEB 2012-09-18賽後報道。報道稱85人參加，16人入選29th單曲選拔，並列完整16人姓名與AKB48／SKE48標示。人數採同期報道口徑；不推個別現場觀眾數。', ['AKB15-C653', 'AKB15-C654']],
  ['AKB15-S659', 'ORICON：第3回じゃんけん大会選出16名', 'https://www.oricon.co.jp/news/2016910/full/', '2012-09-18T20:26:00+09:00', 'B_contemporary_entertainment_news_directly_opened', '直接開啟ORICON當晚報道。逐名列出16名選拔，指出14名AKB48成員與2名SKE48成員；也報告NMB48六名、HKT48三名代表在前幾輪全數落敗。記者會照片受年齡限制缺席不等於比賽缺席。', ['AKB15-C653']],
  ['AKB15-S660', 'ORICON：島崎遥香奪冠後的公開記者會', 'https://www.oricon.co.jp/news/2016917/full/', '2012-09-19T04:00:00+09:00', 'B_contemporary_entertainment_news_directly_opened', '直接開啟ORICON翌晨報道。記錄島崎遥香在決賽擊敗仁藤萌乃、首次取得Center位置，以及島崎在記者會自述持續出剪刀。文章所用「ぽんこつ」是該篇記者歸納的媒體／粉絲用語及公眾人設標籤，不當作客觀性格診斷。', ['AKB15-C654', 'AKB15-C655']],
  ['AKB15-S661', 'AKB48官方唱片目錄：29th單曲「永遠プレッシャー」', 'https://www.akb48.co.jp/about/discography/', null, 'A_official_discography_catalog_directly_opened', '官方唱片目錄列「永遠プレッシャー」於2012-12-05發售；不代表任何角色買過、聽過或負擔得起。', ['AKB15-C656']],
  ['AKB15-S662', 'AKB48官方：29th單曲標題、島崎Center、姊妹團新曲與MV Request 2012', 'https://www.akb48.co.jp/news/detail.php?id=8753', '2012-11-08', 'A_official_archive_search_index_only', '官方新聞搜尋索引及頁面存檔文字列29th單曲「永遠プレッシャー」、島崎Center、Type A–C收錄姊妹團各自新曲及Music Video，並收入粉絲投票「Music Video Request 2012」前三曲。官網舊新聞直連現回404；不把投票或購買寫成所有粉絲都參與。', ['AKB15-C656']],
  ['AKB15-S663', 'AKB48官方 DVD MAGAZINE VOL.11：預賽、本戰及幕後回看', 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=188', '2013-01-22', 'A_official_discography_product_directly_opened', '直接開啟官方產品目錄。2013-01-22發售三碟共473分鐘，收錄AKB研究生與SKE48、NMB48、HKT48預賽、本戰、幕後及訪談。標價與內容只支持後來自選回看的途徑，不證明某人購買、取得或觀看。', ['AKB15-C657']],
];
const batchClaims = [
  { id: 'AKB15-C647', claim: 'AKB48官方2012-06-24公告宣布第3回29th單曲選拔じゃんけん大会於9月18日在日本武道館舉行，列AKB48四隊及昇格者66人直入本戰、21名AKB研究生爭一席，另設SKE48／NMB48／HKT48預賽名額及兩位兼任成員直入本戰。此為選拔規則與公告，不證明玩家看見消息、參賽、投資或對成員有偏好。', source_ids: ['AKB15-S652'], event_date: '2012-06-24', known_since: '2012-06-24', date_precision: 'Official notice is dated June 24 and schedules the main tournament for September 18.', verification_status: 'official announcement preserved through indexed archive text; date and named divisions verified; personal awareness unknown', scope: 'Treat janken participation as an official group-selection format. Do not infer equal real-world odds, a player’s favorite, or full eligibility outside the published routes.' },
  { id: 'AKB15-C648', claim: '官方活動頁列出2012-07-04 AKB48研究生預賽21名參賽者（12期及13期），並記錄サイード横田絵玲奈取得一席。她的同期發言把自己的機會形容為「21分之1」；這是本人對席位競爭的表述，不是經審計的抽獎機率或每局公平機率。', source_ids: ['AKB15-S653'], event_date: '2012-07-04', known_since: '2012-07-04', date_precision: 'The official event archive gives July 4, 2012 and lists all 21 participants.', verification_status: 'official event archive directly opened; dated roster and winner verified; quoted odds remain attributed perception', scope: 'Use a shared research-student tournament topic for source-named participants. Preserve roster identity uncertainties and do not invent individual scenes.' },
  { id: 'AKB15-C649', claim: '官方公告及預賽檔案顯示本戰資格由AKB48直入及研究生預賽、SKE48／NMB48／HKT48地區預賽、兼任直入等不同入口組成；SKE48預賽設研究生代表再與正式成員爭取八席。名額規則不是粉絲抽票中選率，也不能把不同團體的候補名單等同AKB數字期別。', source_ids: ['AKB15-S652', 'AKB15-S653'], event_date: '2012-06-24/2012-07-05', known_since: '2012-06-24', date_precision: 'The official notice and preliminary archive describe a June–July staged qualification process.', verification_status: 'official announcement and preliminary archive directly/indexedly checked; regional routes verified at group level', scope: 'Keep AKB48 1–22期 identities separate from SKE48/NMB48/HKT48. A player may follow regional qualifiers through news, broadcast or later media; actual reach is unknown.' },
  { id: 'AKB15-C650', claim: '官方票務公告列出9月8日至11日會員先行申請、9月11日結果及9月13日キャンセル待ち二次結果；指定席3,000円、2階後方立見2,000円，每申請最多兩張，並要求同行者資料及入場身份核對。這些門檻可令上課、輪班、會員狀態、電郵／網路、同行安排及交通影響角色能否安排觀看；公告未提供中選率或結果。', source_ids: ['AKB15-S654'], event_date: '2012-09-07/2012-09-13', known_since: '2012-09-07', date_precision: 'Ticket notice published September 7 with dated application and results windows.', verification_status: 'official ticket notice directly opened; published access terms verified; individual eligibility and outcomes unknown', scope: 'Do not assume a ticket win, payment, leave approval or travel. No-spend, no-application, watch-from-home and delayed-news routes remain valid.' },
  { id: 'AKB15-C651', claim: '同期報道記錄増田有華因準備主演音樂劇「ウィズ～オズの魔法使い～」而退出じゃんけん大会；來源稱排練於8月開始、演出於9月開始，並記錄她公開向粉絲說明。日刊スポーツ報道抽籤後増田的對手獲不戰勝安排。工作選擇會改變賽程與玩家可見成員名單，但不代表她不重視粉絲，也不設定角色必須支持或責怪任何一方。', source_ids: ['AKB15-S655', 'AKB15-S656'], event_date: '2012-07-08/2012-09-28', known_since: '2012-07-08', date_precision: 'Contemporary July reports cite the withdrawal; the musical opening date is attributed to the report.', verification_status: 'two contemporary reports directly opened; public work commitment and withdrawal reported; private motive beyond published explanation unknown', scope: 'This is a sourced work/time trade-off, not a moral failure, forced absence penalty, or proof of fan sentiment.' },
  { id: 'AKB15-C652', claim: 'ORICON報道HKT48研究生江藤彩也香原已取得本戰席位，後於8月退出活動，令HKT48的三個席位之一空缺；9月16日劇場公演後臨時舉行敗者復活賽，由下野由貴勝出。指原莉乃在第二輪敗退。原因只保留來源用語「一身上の都合」，不推測退團私人原因；這條HKT候補與AKB研究生席位是兩個不同分支。', source_ids: ['AKB15-S657'], event_date: '2012-08/2012-09-16', known_since: '2012-09-16', date_precision: 'The report dates the surprise replacement tournament to September 16 and describes the earlier withdrawal by month.', verification_status: 'same-day ORICON report directly opened; vacancy and replacement result reported; withdrawal detail intentionally limited', scope: 'A replacement can create a late event for viewers already at the theater or hearing news later. Do not model HKT contestants as AKB numbered-generation members.' },
  { id: 'AKB15-C653', claim: 'MANTANWEB報道2012-09-18本戰共有85名參賽者，選出16人進入29th單曲選拔；ORICON逐名記錄16人中14名AKB48成員及2名SKE48成員。官方公告與同期報道的規劃／實際名單口徑不完全一致，另日刊スポーツ的姊妹團分項總數與其括號明細相差一人；因此只採MANTAN的85人實到參賽報道及雙來源確認的16人名單，不拼湊未解分項。', source_ids: ['AKB15-S658', 'AKB15-S659'], event_date: '2012-09-18', known_since: '2012-09-18', date_precision: 'Both reports were published on the event date; one gives 85 participants and both identify the 16-person selection.', verification_status: 'two same-day reports directly opened; event outcome and finalist names verified as attributed reporting; subgroup-count discrepancy retained', scope: 'Do not treat 85 as audience attendance or as a count independently audited by the organizers. Only source-named AKB members receive member-topic rows.' },
  { id: 'AKB15-C654', claim: '同期賽後報道記錄島崎遥香擊敗仁藤萌乃奪冠，取得29th單曲Center；同場前16名選拔名單包括不同期別及兩名SKE48成員。這可呈現一場比賽、不同參賽路徑與事前人氣預期並存，不能把結果解釋成整個AKB生涯由運氣單獨決定。', source_ids: ['AKB15-S658', 'AKB15-S660'], event_date: '2012-09-18', known_since: '2012-09-18', date_precision: 'Same-day and next-day reports identify Shimazaki as winner and Nito as the finalist.', verification_status: 'contemporary result and next-day winner report directly opened; outcome verified', scope: 'A player may celebrate, be surprised, stay neutral, favor another member, miss the event, or become interested only after the song release.' },
  { id: 'AKB15-C655', claim: 'ORICON翌晨報道島崎遥香在TBS記者會公開表示她一直出剪刀；報道亦以「ぽんこつ」描述其既有媒體／粉絲標籤。前者只作有歸屬的公開發言，後者不作客觀人格診斷，亦不捏造她對玩家的私人回應。', source_ids: ['AKB15-S660'], event_date: '2012-09-18', known_since: '2012-09-19', date_precision: 'ORICON report was posted at 04:00 JST on September 19 and says the conference took place September 18.', verification_status: 'public press conference and attributed statement verified in contemporary report; label remains attributed media/fan vocabulary', scope: 'Use as a public-afterglow topic for people who watched the result or read the next day’s news; not every fan knew or used the label.' },
  { id: 'AKB15-C656', claim: 'AKB48官方唱片目錄列29th單曲「永遠プレッシャー」於2012-12-05發售；官方新聞說明島崎遥香擔任Center，A–C各含一首姊妹團新曲，DVD另收「Music Video Request 2012」投票前三曲。猜拳比賽選拔與粉絲歌曲MV投票是兩種不同的參與機制；唱片版本、購買及投票均可選，不推定玩家有參與。', source_ids: ['AKB15-S661', 'AKB15-S662'], event_date: '2012-11-08/2012-12-05', known_since: '2012-11-08', date_precision: 'Official November notice announces the title and contents; official discography lists the December 5 release date.', verification_status: 'official discography and announcement archive checked; release date and announced product structure verified', scope: 'Do not make buying all versions, spending, or voting a required success route. Product availability and access outside Japan are unknown.' },
  { id: 'AKB15-C657', claim: 'AKB48官方目錄列AKB48 DVD MAGAZINE VOL.11於2013-01-22發售，三碟473分鐘，收錄AKB研究生及SKE48／NMB48／HKT48預賽、本戰和幕後素材。這是新飯、錯過直播或想補看預賽者的可選延後接觸線索，不代表玩家購買或看畢。', source_ids: ['AKB15-S663'], event_date: '2013-01-22', known_since: '2013-01-22', date_precision: 'Official product catalogue gives the January 22, 2013 release date and contents.', verification_status: 'official product catalogue directly opened; release metadata and listed contents verified', scope: 'Product listing is not purchase/viewing evidence; do not copy video, photos or complete match footage.' },
];

for (const [id, title, url, published_at, source_level, observed_via, claimIds] of batchSources) {
  addExact(sources, { id, title, url, published_at, publication_date_status: published_at ? 'The displayed publication/event date is retained with its source-specific precision.' : 'The current official discography entry does not expose an original publication timestamp; only the listed release date is used.', retrieved_at: '2026-10-27', source_level, observed_via, content_sensitivity: 'Public historical event, ticket, product or press-report metadata; no private member facts or player outcomes inferred.', claims: claimIds }, 'source');
}
for (const row of batchClaims) addExact(claims, row, 'claim');

const cohort13Candidates = [
  { id: 'akb-candidate:13ki-takashima-yurina', name_ja: '髙島祐利奈', cohort: '13期' },
  { id: 'akb-candidate:13ki-murayama-yuiri', name_ja: '村山彩希', cohort: '13期' },
];
for (const candidate of cohort13Candidates) {
  if (staged.some((row) => row.name_ja === candidate.name_ja) || discoveries.some((row) => row.name_ja === candidate.name_ja)) continue;
  discoveries.push({ ...candidate, source_ids: ['AKB15-S653'], source_membership_status: 'unknown', joined_at: null, last_enrolled_at: null, content_sensitivity: 'public_member_metadata', verification_status: 'The official 2012-07-04 AKB48 research-student preliminary roster names this 13期 identity; the project has not yet reconciled this spelling with a canonical identity record. Only that date-specific activity is established; no formal accession, departure or continuous interval inferred.', membership_years_verified: [2012], membership_intervals_verified: [{ valid_from: null, valid_to: null, activity_presence_at: '2012-07-04', interval_type: 'officially named AKB48 research-student preliminary tournament participation; date-specific presence only', source_ids: ['AKB15-S653'], verification_status: 'official_2012_roster_names_13期_participant; canonical identity reconciliation pending; no continuous interval inferred' }], next_action: 'Reconcile this source-era spelling to a canonical member identity using official profile or roster evidence before merging.' });
}

const people = [...staged, ...discoveries];
const personByName = new Map(people.map((person) => [person.name_ja, person]));
const person = (name, fallbackName = null) => {
  const found = personByName.get(name) ?? (fallbackName ? personByName.get(fallbackName) : null);
  if (!found) throw new Error(`Missing source-backed person identity for ${name}`);
  return found;
};
const prelimNames = ['大森美優','サイード横田絵玲奈','佐々木優佳里','平田梨奈','武藤十夢','相笠萌','雨宮舞夏','岩立沙穂','梅田綾乃','大島涼花','岡田彩花','北汐莉','北澤早紀','篠崎彩奈','髙島祐利奈','長谷川晴奈','光宗薫','村山彩希','茂木忍','森山さくら','渡邊寧々'];
const finalistNames = ['内田眞由美','板野友美','竹内美宥','仁藤萌乃','梅田彩佳','篠田麻里子','前田亜美','横山由依','中田ちさと','阿部マリア','島崎遥香','柏木由紀','中村麻里子','松原夏海'];
const akbPrelimPeople = prelimNames.map((name) => person(name));
const akbFinalists = finalistNames.map((name) => person(name));
const masuda = person('増田有華');
const sashihara = person('指原莉乃');
const shimazaki = person('島崎遥香');

function recordDatePresence(personRecord, date, sourceIds, description) {
  const year = Number(date.slice(0, 4));
  personRecord.membership_years_verified = [...new Set([...(personRecord.membership_years_verified ?? []), year])].sort((a, b) => a - b);
  personRecord.source_ids = appendUnique(personRecord.source_ids, sourceIds);
  personRecord.membership_intervals_verified ??= [];
  const existing = personRecord.membership_intervals_verified.some((row) => row.activity_presence_at === date && sourceIds.some((sourceId) => row.source_ids?.includes(sourceId)));
  const interval = { valid_from: null, valid_to: null, activity_presence_at: date, interval_type: description, source_ids: sourceIds, verification_status: 'verified_source_named_activity_presence_on_one_date_only; formal accession and continuous membership interval not inferred', scope: 'This event date supports an AKB48 activity slice only; it does not establish when membership began, ended, or continued.' };
  if (!existing) personRecord.membership_intervals_verified.push(interval);
  if (personRecord.cohort_memberships?.length === 1) {
    const path = personRecord.cohort_memberships[0];
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), year])].sort((a, b) => a - b);
    path.source_ids = appendUnique(path.source_ids, sourceIds);
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((row) => row.activity_presence_at === date && sourceIds.some((sourceId) => row.source_ids?.includes(sourceId)))) path.membership_intervals_verified.push({ ...interval });
  }
  const note = `H118 verifies ${date} public janken-tournament-related activity from ${sourceIds.join(', ')}; no continuous membership interval inferred`;
  if (!(personRecord.verification_status ?? '').includes(note)) personRecord.verification_status = `${personRecord.verification_status ?? 'source-backed identity record'}; ${note}`;
}

const previous = events.find((row) => row.id === 'akb-2011-24th-single-janken-budokan-results');
if (!previous) throw new Error('Missing H105 predecessor event for the 2011 janken tournament');
const announcementId = 'akb-2012-29th-janken-tournament-announcement-and-entry-routes';
const prelimId = 'akb-2012-29th-janken-akb-research-student-preliminary';
const withdrawalId = 'akb-2012-29th-janken-masuda-withdrawal-for-musical-work';
const hktId = 'akb-2012-29th-janken-hkt-vacancy-replacement-round';
const ticketId = 'akb-2012-29th-janken-ticket-access-and-schedule';
const mainId = 'akb-2012-29th-janken-budokan-results-and-selection';
const pressId = 'akb-2012-29th-janken-shimazaki-press-conference';
const singleId = 'akb-2012-29th-single-eien-pressure-and-mv-request';
const dvdId = 'akb-2013-janken-vol11-delayed-full-tournament-review';
const allIds = [announcementId, prelimId, withdrawalId, hktId, ticketId, mainId, pressId, singleId, dvdId];
const mkEvent = ({ id, names = [], event_date, known_since, kind, source_ids, claim_ids, group_relation, verification_status, actual_attendance, scope_note, related_event_ids = [] }) => {
  const linkedPeople = names.map((name) => person(name));
  return { id, generation: null, group_relation, member_ids: linkedPeople.map((row) => row.id), member_names_ja: linkedPeople.map((row) => row.name_ja), event_date, known_since, kind, source_ids, claim_ids, verification_status, actual_attendance, playability: 'research_only; historical event and player circumstances are not connected to runtime, save state or replay', scope_note, related_event_ids };
};
const batchEvents = [
  mkEvent({ id: announcementId, event_date: '2012-06-24/2012-09-18', known_since: '2012-06-24', kind: 'third_janken_tournament_announcement_and_multigroup_qualification_routes', source_ids: ['AKB15-S652'], claim_ids: ['AKB15-C647','AKB15-C649'], group_relation: 'AKB48 29th single selection with SKE48, NMB48 and HKT48 preliminary routes', verification_status: 'official announcement retained via indexed archive text; schedule and eligibility branches source-limited', actual_attendance: 'No audience count or player attendance is established by the announcement.', scope_note: 'The official promotional claim that luck alone matters is not a measured probability. Keep the distinct AKB direct-entry, research-student and sister-group routes.', related_event_ids: [previous.id] }),
  mkEvent({ id: prelimId, names: prelimNames, event_date: '2012-07-04', known_since: '2012-07-04', kind: 'official_akb_research_student_preliminary_21_and_saeed_qualifier', source_ids: ['AKB15-S653'], claim_ids: ['AKB15-C648','AKB15-C649'], group_relation: 'AKB48 12期/13期 research-student qualification', verification_status: 'Official archive names all 21 participants and winner; two 13期 names remain provisional identity candidates in the unified roster.', actual_attendance: 'The source documents participants and result, not audience size.', scope_note: 'Each named AKB research student receives one shared date-specific topic, not an invented personal highlight. Two source spellings have provisional candidate identities; do not infer their full tenure.', related_event_ids: [announcementId] }),
  mkEvent({ id: withdrawalId, names: ['増田有華'], event_date: '2012-07-08/2012-07-09', known_since: '2012-07-08', kind: 'janken_entry_withdrawal_for_published_musical_work_commitment', source_ids: ['AKB15-S655','AKB15-S656'], claim_ids: ['AKB15-C651'], group_relation: 'AKB48 participant withdraws before bracket lock while preparing a separately scheduled musical role', verification_status: 'Contemporary newspaper and entertainment report describe the withdrawal and public work reason; no private motive inferred.', actual_attendance: 'Not an event attendance record; it documents a published schedule decision.', scope_note: 'Let the fan choose between tournament news, musical news, both, neither, or delayed discovery. Do not penalize the member or force the fan to blame anyone.', related_event_ids: [announcementId, ticketId] }),
  mkEvent({ id: hktId, names: ['指原莉乃'], event_date: '2012-09-16', known_since: '2012-09-16', kind: 'hkt48_janken_vacancy_and_theater_repechage', source_ids: ['AKB15-S657'], claim_ids: ['AKB15-C652'], group_relation: 'HKT48 sister-group qualifier; 指原莉乃 was reported participating as an HKT48 member', verification_status: 'Same-day ORICON report names the vacancy, replacement winner and Sashihara result; departure reason remains limited to the report wording.', actual_attendance: 'ORICON reports the special round took place after a HKT48 Theater performance; no audience total given.', scope_note: 'HKT48 members are not added to AKB numbered-generation identities. Only the canonical AKB member 指原莉乃 receives an individual shared-topic record for her HKT-side public result.', related_event_ids: [announcementId, mainId] }),
  mkEvent({ id: ticketId, event_date: '2012-09-07/2012-09-13', known_since: '2012-09-07', kind: 'official_member_presale_and_entry_identity_requirements', source_ids: ['AKB15-S654'], claim_ids: ['AKB15-C650'], group_relation: 'Official ticket application window for Nippon Budokan tournament viewing', verification_status: 'Official ticket notice directly opened; prices, dates, identity terms and eligibility path verified.', actual_attendance: 'No application total, lottery result, sale outcome or audience total is stated.', scope_note: 'The event starts at 17:30, so work/school, travel and household arrangements matter. Do not infer anyone obtained leave, met membership requirements or won a seat.', related_event_ids: [announcementId, mainId] }),
  mkEvent({ id: mainId, names: finalistNames, event_date: '2012-09-18', known_since: '2012-09-18', kind: 'third_janken_budokan_85_reported_contestants_and_16_selected', source_ids: ['AKB15-S658','AKB15-S659'], claim_ids: ['AKB15-C653','AKB15-C654'], group_relation: 'AKB48 29th single selection with 14 named AKB48 finalists and two SKE48 finalists', verification_status: 'Two same-day reports support 85 reported participants, the named finalist list and outcome; one contemporary subgroup arithmetic discrepancy is explicitly retained.', actual_attendance: 'MANTANWEB reports 85 contestants; this is not the live audience count.', scope_note: '14 canonical AKB48 finalists share one documented selection topic; the two SKE48 finalists remain named in group-level evidence and are not inserted into the AKB generation roster.', related_event_ids: [announcementId, ticketId, previous.id] }),
  mkEvent({ id: pressId, names: ['島崎遥香'], event_date: '2012-09-18', known_since: '2012-09-19', kind: 'winner_public_press_conference_and_attributed_janken_strategy', source_ids: ['AKB15-S660'], claim_ids: ['AKB15-C655'], group_relation: 'Public TBS press conference following the third janken tournament', verification_status: 'ORICON reports a public interview and attributes the scissors remark to Shimazaki; press/fan nickname is not an objective personality claim.', actual_attendance: 'No audience count is given for the press conference.', scope_note: 'Treat the quoted approach as a public after-event remark. Do not model scissors as a proven predictive strategy or invent a private member-to-player exchange.', related_event_ids: [mainId, singleId] }),
  mkEvent({ id: singleId, event_date: '2012-11-08/2012-12-05', known_since: '2012-11-08', kind: '29th_single_eien_pressure_release_and_mv_request_delayed_echo', source_ids: ['AKB15-S661','AKB15-S662'], claim_ids: ['AKB15-C656'], group_relation: 'AKB48 29th single and three sister-group tracks with a separate fan-requested MV selection', verification_status: 'Official discography lists release date; official announcement archive lists title, center, group tracks and MV Request content.', actual_attendance: 'Not applicable to a release; listening, voting and purchase by any particular player are unknown.', scope_note: 'Offer a one-song listen, a no-purchase path, later interest in a sister group, or no interest. The fan-request MV mechanism is distinct from janken and is optional.', related_event_ids: [mainId, pressId] }),
  mkEvent({ id: dvdId, event_date: '2013-01-22', known_since: '2013-01-22', kind: 'official_video_magazine_delayed_preliminary_and_tournament_review', source_ids: ['AKB15-S663'], claim_ids: ['AKB15-C657'], group_relation: 'Optional later archive product covering qualification rounds, main bracket and backstage', verification_status: 'Official product catalogue directly opened; publication date, disc count and listed contents verified.', actual_attendance: 'Not applicable to product metadata; purchase and viewing are unknown.', scope_note: 'A latecomer may learn the rules from an archive, borrow a copy, view excerpts where permitted, or skip it. Do not assume purchase or reproduce protected footage.', related_event_ids: [mainId, prelimId] }),
];
for (const row of batchEvents) addExact(events, row, 'group event');

const memberRows = [];
function addMemberTopic(personRecord, eventId, date, sourceIds, claimIds, topicGroup, role, note) {
  const event = events.find((row) => row.id === eventId);
  const num = Number((personRecord.cohort ?? '').match(/\d+(?:\.\d+)?/)?.[0] ?? 0);
  const id = `akb15-member-h118-${topicGroup}-${personRecord.id.split(':').at(-1)}`;
  const row = { id, generation: num, cohort: personRecord.cohort ?? 'unknown', member_id: personRecord.id, member_name_ja: personRecord.name_ja, event_date: date, announcement_date: event?.known_since ?? date, known_since: event?.known_since ?? date, kind: event?.kind ?? 'verified_public_tournament_related_topic', topic_group: topicGroup, related_event_id: eventId, related_event_ids: [eventId, ...(event?.related_event_ids ?? [])], source_ids: sourceIds, claim_ids: claimIds, verification_status: 'verified_source_named_shared_public_event_topic; one topic only; no private reaction, formal accession or continuous interval inferred', content_sensitivity: 'public_career_and_group_activity; no private motive or player relationship inferred', member_year_counted: true, research_target_tier: (personRecord.research_priority_groups ?? []).includes('historical_kami8') ? 'historical_kami8_8_topics' : num >= 1 && num <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics', participation_role: role, playability: 'research_only; this source-supported historical topic is not an implemented player encounter', date_precision: 'The dated tournament-related activity is sourced; no full membership interval is inferred.', scope_note: note };
  addExact(memberEvents, row, 'member event');
  memberRows.push(row);
  recordDatePresence(personRecord, date, sourceIds, `one-date janken tournament-related public activity (${role})`);
}
for (const member of akbPrelimPeople) addMemberTopic(member, prelimId, '2012-07-04', ['AKB15-S653'], ['AKB15-C648'], 'akb_2012_janken_akb_research_student_preliminary_shared_topic', 'named participant in the AKB48 21-person research-student preliminary; one winner was selected', 'One shared date-specific preliminary topic. Do not infer the member’s individual match sequence, private feelings, fan response or career trajectory.');
for (const member of akbFinalists) addMemberTopic(member, mainId, '2012-09-18', ['AKB15-S658','AKB15-S659'], ['AKB15-C653'], 'akb_2012_janken_top16_shared_selection_topic', 'named among the 14 AKB48 members selected into the 16-person final lineup', 'One shared result topic for a source-named finalist. Do not infer who the player supported, how they reached the final 16, or an individual highlight beyond the cited result.');
addMemberTopic(masuda, withdrawalId, '2012-07-08', ['AKB15-S655','AKB15-S656'], ['AKB15-C651'], 'akb_2012_janken_withdrawal_for_musical_work_topic', 'publicly reported withdrawal to prepare for a lead musical role', 'The reported work commitment and withdrawal are factual; blame, regret beyond her public statement, and fan consensus are not inferred.');
addMemberTopic(sashihara, hktId, '2012-09-16', ['AKB15-S657'], ['AKB15-C652'], 'akb_2012_hkt_janken_repechage_public_result_topic', 'reported as an HKT48 entrant who lost in the second round of the replacement qualification', 'This is an HKT48-side public tournament result for one canonical AKB member; it does not convert other HKT48 members into AKB generation identities.');
addMemberTopic(shimazaki, pressId, '2012-09-18', ['AKB15-S660'], ['AKB15-C655'], 'akb_2012_janken_winner_public_press_statement_topic', 'winner’s attributed public press conference statement', 'The scissors remark is an attributed public statement, not a verified winning method or proof of private personality.');
addMemberTopic(shimazaki, singleId, '2012-12-05', ['AKB15-S661','AKB15-S662'], ['AKB15-C656'], 'akb_2012_eien_pressure_release_and_first_center_topic', 'named center of the tournament-selected 29th single', 'This later release is a separate public-work topic from winning the tournament; product metadata does not prove player listening or purchase.');

const row = {
  id: 'H118', subject: '2012年第3回29th單曲じゃんけん大会：研究生／姊妹團預賽、工時退出、武道館票務、Center結果及延後回看', year_range: '2012-2013', claim_ids: batchClaims.map((claim) => claim.id), claim_source: `${dataRoot}/claims.json`,
  research_status: 'Official indexed announcement and directly opened official preliminary, ticket and product archives plus same-period Nikkan Sports, RBB TODAY, ORICON and MANTAN reports. Planned entry routes are separated from the contemporaneous 85-participant report; the source’s incomplete subgroup arithmetic is retained. The official preliminary roster names 21 AKB research students; two existing 13期 identities were not reconciled and are added only as provisional source candidates with date-specific presence. Shared topics are added only for source-named AKB participants and finalists.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the June announcement, AKB research-student preliminary, sister-group qualifiers, Masuda Yuka’s work-based withdrawal, HKT vacancy replacement, ticket application window, September 18 main tournament, next-day public interview, December single release and January 2013 DVD as separate dated events. Do not treat an official promotional claim of equal luck as measured odds; retain the 85-person report and unresolved subgroup count discrepancy. Ticket attendance depends on member eligibility, application, draw, identity, schedule, affordability and travel; preserve no-purchase, no-entry, miss-work, no-interest and delayed-media paths. Count only shared source-named topics; do not infer private feelings, full membership intervals or complete participant biographies. All content is research-only; runtime, save and replay are untouched.',
  evidence: [...batchSources.map(([id]) => `${dataRoot}/sources.json#${id}`), ...batchClaims.map((claim) => `${dataRoot}/claims.json#${claim.id}`), ...batchEvents.map((event) => `${dataRoot}/events.json#${event.id}`), ...memberRows.map((member) => `${dataRoot}/member-events.json#${member.id}`), 'docs/research/akb-2012-third-janken-tournament-h118.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds 12 sources, 11 claims, nine linked group events and 39 source-supported shared member topics: 21 AKB research-student participants, 14 AKB finalists, Masuda Yuka, Sashihara Rino, and Shimazaki Haruka’s post-event and single-release follow-ups. Two 13期 names become provisional candidates pending canonical identity reconciliation. All remain research-only; no runtime/save/replay implementation or game test.',
};
addExact(matrix.rows, row, 'history matrix row');
matrix.date = '2026-10-27';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((candidate) => candidate.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((candidate) => candidate.runtime_status === 'full' && candidate.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((candidate) => candidate.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((candidate) => candidate.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((candidate) => ['not_applicable_reference_study','reference_study_only'].includes(candidate.runtime_status)).length;

const reportPath = resolve(root, 'docs/research/akb-2012-third-janken-tournament-h118.md');
const report = [
  '# 2012：第3回29th單曲選拔じゃんけん大会', '',
  '更新：2026-10-27。H118研究批次。本稿把已核對的AKB48公開事件與虛構玩家遭遇分開；所有遭遇仍為research-only，沒有接入runtime、存檔或replay。', '',
  '## 一次活動如何連出多條人生路徑', '',
  '- **公告和入口**：AKB48於2012-06-24宣布9月18日在日本武道館舉行第3回29th單曲選拔じゃんけん大会。直入本戰的AKB正式成員、AKB研究生席位、SKE48／NMB48／HKT48預賽和兼任成員直入名額是不同入口。官方公告所寫「運」的宣傳語不是各路徑勝率的統計。',
  '- **研究生預賽**：7月4日AKB劇場的預賽列出12期、13期共21名研究生，サイード横田絵玲奈取得一席。官方頁轉述她形容自己是「21分之1」；研究中保留為得勝者當時的感受，不把它改寫成公平隨機機率。現有統一名冊未安全合併髙島祐利奈、村山彩希兩個13期姓名，因此新增兩個附來源、只有2012-07-04活動切片的暫存身份候選。',
  '- **工作令參賽名單改變**：増田有華為準備主演音樂劇「ウィズ～オズの魔法使い～」退出比賽，報道指出排練與演出期落在8至9月；對戰表因此出現不戰勝。玩家可以同時關注音樂劇和じゃんけん，也可以只追其中一邊或都不追。工作選擇不是應受懲罰的粉絲事件。',
  '- **地域分支不只一席**：同一屆由SKE48、NMB48、HKT48各自預賽選代表；兼任與姊妹團所屬安排影響入口。HKT48的江藤彩也香退出後，9月16日劇場公演後臨時補辦敗者復活賽，由下野由貴勝出；ORICON報道觀眾與成員都感到意外，並記指原莉乃第二輪落敗。退出原因只保留報道原文「一身上の都合」。',
  '- **票務也有現實條件**：官方9月7日票務公告列會員先行申請期、3,000円指定席、2,000円二樓後方立見、每次最多兩張、同行者資料和身份核對。開場16:30、17:30開演；輪班、上課、會員註冊、同伴安排、抽選結果、交通與住宿都可能改變玩家能否到場。中選率、玩家的請假結果、交通成本和是否入場未知。',
  '- **本戰與中心位**：MANTANWEB報道當日有85名參賽者、選出16人；ORICON列出的16人包括14名AKB48成員和2名SKE48成員。同期日刊スポーツ的姊妹團分項總數與括號明細相差一人；不將矛盾數字拼成名冊。本批只把來源實際點名的14名AKB入選者作一項共享事件題材，不替每人編造獨立名場面。島崎遥香在決賽擊敗仁藤萌乃，成為Center。',
  '- **勝負之外的媒體記憶**：翌日ORICON記錄島崎在TBS記者會說自己一直出剪刀；同篇的「ぽんこつ」屬記者提及的媒體／粉絲用語，並非客觀性格診斷。玩家可以記住猜拳策略、意外Center、自己推的落敗、輪班錯過賽事，或完全沒聽過。',
  '- **12月和隔年回看**：AKB48於12月5日發行「永遠プレッシャー」。官方介紹列島崎Center、A–C各收姊妹團新曲，DVD也包含粉絲票選「Music Video Request 2012」前三曲；這是與猜拳不同的群眾參與方式，但購買／投票都非必須。2013-01-22的官方DVD MAGAZINE VOL.11列預賽、本戰和幕後片段，提供新飯、錯過者或隔年回看的選擇，不代表玩家買過或看過。',
  '', '## 可以形成的玩家遭遇（尚未實裝）', '',
  '- 有人只看某一位推的對戰或最後幾輪；有人把整個賽程當成一年一次的杯賽追；有人因夜班只在翌日看新聞；也有人沒入場資格，從朋友轉述、節目或後來DVD才認識島崎的Center故事。',
  '- 一名學生可能要在放學後趕車，一名工廠輪班者可能無法換班，一名遠方或海外玩家可能只看到摘要；同一票務規則不會產生相同體驗。角色可以申請、抽不中、不申請、選擇省錢、追劇院公演或等後來媒體。',
  '- 増田的工作選擇讓玩家面對「演出名單的變動」；HKT臨時補賽讓在場觀眾遇到意外加場，晚看新聞的人只知道結果。事件可延遲揭露，也可完全略過；不以花費、熬夜或支持特定成員作唯一成功條件。',
  '- 對運氣的理解可以不同：有人把賽果當成一次不按總選順位出牌的機會，有人認為預賽席位和團體入口已使參賽路徑不同，也有人只當娛樂。官方「運」的宣傳語不會直接成為遊戲內的量化機率。',
  '', '## 成員與來源界線', '',
  `H118新增${batchSources.length}個來源、${batchClaims.length}項主張、${batchEvents.length}個團體事件和${memberRows.length}筆共用／公開事件成員題材。成員列包括21名AKB研究生預賽參賽者、14名AKB選拔入選者、増田有華、HKT側參加者指原莉乃，以及島崎遥香的記者會和單曲發行兩項後續公開題材；不把SKE48／NMB48／HKT48其他成員錯放入AKB數字期別身份。只有兩名13期名字以暫存候選保存，沒有推定完整在籍日期。`,
  '', '未解事項包括官方原公告現行直連404的內容只能按官方索引保存、2012參賽分項的同期來源不一致、正式中選率、玩家所在地媒體可及性、交通／請假／購買情況及完整玩家群體記憶。相關史實可支持後續創作，但目前未實裝為玩法。',
  '', '## 來源', '',
  '- [AKB48官方第3回じゃんけん大会預賽檔案](https://www.akb48.co.jp/janken/single_29th/primaries.php)',
  '- [AKB48官方會員票務公告](https://www.akb48.co.jp/news/detailpage/8095)',
  '- [日刊スポーツ：增田有華退出與對戰抽籤](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20120708-979946.html)',
  '- [RBB TODAY：增田有華為音樂劇工作退出](https://www.rbbtoday.com/article/2012/07/09/91483.html)',
  '- [ORICON：HKT48補賽](https://www.oricon.co.jp/news/2016853/)',
  '- [MANTANWEB：85人本戰與16人名單](https://mantan-web.jp/article/20120918dog00m200054000c.html)',
  '- [ORICON：選拔16人名單](https://www.oricon.co.jp/news/2016910/full/)',
  '- [ORICON：島崎遥香賽後記者會](https://www.oricon.co.jp/news/2016917/full/)',
  '- [AKB48官方唱片目錄](https://www.akb48.co.jp/about/discography/)',
  '- [AKB48官方DVD MAGAZINE VOL.11目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=188)',
].join('\n') + '\n';
if (existsSync(reportPath)) {
  if (readFileSync(reportPath, 'utf8') !== report) throw new Error('H118 report exists with different contents; inspect before changing');
} else writeFileSync(reportPath, report, 'utf8');

for (const [path, value] of [
  [`${dataRoot}/sources.json`, sources], [`${dataRoot}/claims.json`, claims], [`${dataRoot}/events.json`, events], [`${dataRoot}/member-events.json`, memberEvents], [`${dataRoot}/member-discoveries.json`, discoveries],
  ['data/research/2026-10-25-member-chronology/staged-members.json', staged], ['config/qa/history-interaction-matrix.json', matrix],
]) write(path, value);

console.log(JSON.stringify({ batch: 'H118', sources_added: batchSources.length, claims_added: batchClaims.length, group_events_added: batchEvents.length, member_event_rows_added: memberRows.length, provisional_member_identities_added: cohort13Candidates.filter((candidate) => discoveries.some((row) => row.id === candidate.id)).length, matrix: matrix.counts }));
