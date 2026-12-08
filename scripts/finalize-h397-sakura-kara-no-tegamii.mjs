import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(read(path));
const writeJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
need(summary.latest_research_batch === 'H397' && summary.sources === 1552 && summary.claims === 1587
  && summary.group_event_research_rows === 1162 && summary.member_event_candidates === 4237
  && summary.member_date_evidence_facts === 2734 && summary.history_matrix_rows === 385
  && summary.history_matrix_checks === 384 && summary.history_matrix_gaps === 367
  && summary.known_verified_member_year_records === 1012 && summary.verified_member_year_denominator === null,
  'H397 summary counters do not match the imported corpus or unknown member-year denominator.');
need(validation.passed === 403 && validation.failed === 0
  && validation.scope.includes('not simulation tests or browser playthrough'),
  'The approved H397 research validator must pass 403/403 before finalization.');

summary.research_validation_passed = 403;
summary.research_validation_failed = 0;
summary.research_validation_run_at = '2026-11-16';
summary.research_validation_note = '403/403 PASS after H397; research-data integrity and frozen-0.11 checks only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 403, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

const report = `# H397｜《桜からの手紙》：九夜短篇劇、手機AR互動與後來補看

## 節目與成員工作（2011-02-26 至 2011-03-06）

日本テレビ現行節目頁索引把《桜からの手紙～AKB48 それぞれの卒業物語～》列作連續九夜、17話短篇劇，以「卒業」為題、主題歌為「桜の木になろう」；頁面列出25位3年C組學生及四位班級外角色。網頁直接開啟只回傳嵌入頁框，本批保留其官方搜尋索引全文，不假裝已直讀原始節目頁。MANTANWEB於首播日介紹大多數單話約10分鐘、首話30分鐘、末話60分鐘；這是同期節目介紹，不是逐話播出日誌或收視證明。[日本テレビ節目頁索引](https://www.ntv.co.jp/akbsakura/)／[MANTANWEB同期介紹](https://mantan-web.jp/article/20110226dog00m200026000c.html)

本批依官方名單為29人各建一項共同戲劇工作題材。28人已有2011人年列；名單中的奥真奈美之前沒有2011列，今以官方cast索引、同期播出範圍及官方完成DVD商品頁建立一筆有來源的2011公開作品年。這只證明她與該年度作品相連，不建立正式加入日、完整在籍區間或每一話的出場。其餘成員亦不按角色推斷真實性格或個人經歷。

## AR、數據放送與深夜短篇：不同媒介造成不同入口

クウジット2011年2月18日新聞稿宣布免費Android應用預定於2月20日至3月6日提供，部分機種可能有限制；iPhone用戶使用另一個GnG應用。新聞稿逐項列出四段微內容及標記排程：小嶋陽菜、板野友美、宮澤佐江、秋元才加。標記會出現在讀売新聞紙面、宣傳節目或日本テレビ非連動數據放送；「宣布提供」不代表玩家下載、掃描或成功播放。[クウジット官方新聞稿](https://www.koozyt.com/press/2011/pr110218.html)

MANTANWEB另報道數據放送可放大所選成員畫面、按觀看話數集印章並透過手機網站觀看拍攝花絮；集齊後有480個最終畫面姓名名額的抽選。報道預告3月5日凌晨1時日本テレビ41Ch／42Ch各播5分鐘短篇，分別有大島優子與板野友美。現有資料沒有申請總數、地域播出／收訊範圍、玩家集印結果或得獎名單；官方DVD只確認兩個multi-channel版本作為特典收錄，不能代替完整播出證明。[MANTANWEB同期介紹](https://mantan-web.jp/article/20110226dog00m200026000c.html)／[AKB48官方DVD資料](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=161)

## 可寫成多種人生條件的相遇，不是固定九晚腳本

- 中學生可能在放學後跟同學追每夜短篇，但遇到補習、考試、家中只有一部電視而錯過其中幾話；玩家可以只聽主題歌、看同學談論、或完全沒留意。這些是虛構玩家情境，不是當年普遍收視情況。
- 輪班者可能無法守住指定時段，只在休息日使用家庭錄影、後來問朋友劇情，或到DVD發售才補看；成人新飯也可因DVD／同事談論而較晚接觸，無須從早期劇場入坑。
- 有相容手機的人可選掃描手邊報紙或電視標記、只挑一段、調整電視最愛成員畫面、嘗試集印；也可因機種、網絡、家人共用裝置、下班太晚或不想用手機而略過。
- 深夜五分鐘節目可以選擇熬夜、設定錄影（如當時設備可行）、翌日只看朋友摘要，或者保留睡眠與工作狀態。480名額只記為報道所述抽選席位，不計中獎率、成就或個人曝光。
- 玩家可以後來購買／借看官方DVD，也可因價格、商品供應、住所沒有播放設備而不看。官方豪華版列17,048日圓（未稅），並有實體AKB48 SHOP限定照片；價格只作當年商品選項，不變成課金必要條件。

故事內容含敏感題材；同期報道提及自傷描寫。本企劃不把此類情節改成挑戰、稱號或獎勵，保留內容提示與略過路線。所有情緒、朋友推薦、漏看和回看記憶均屬玩家虛構經歷；不聲稱成員曾向玩家個別說話、注意或回應。

## 入庫、驗收與仍未知

- 新增4來源（S1551–S1554）、5主張（C1583–C1587）、4筆group event、33筆成員候選：29名cast各一筆共同作品topic，另有4名AR內容只列scheduled-only、不計年度題材。新增1個來源支持的成員年（奥真奈美@2011），但不增正式加入／離隊區間；新增0個精確日期presence fact，故日期證據仍2,734。
- 總庫1,552來源／1,587主張／1,162群體研究記錄／4,237成員候選；421身份／1,012已知來源成員年（完整分母unknown）／2,734日期證據；矩陣385列／384 checks／367 gap／16 partial／2 reference-only／0 full。指定研究validator **403/403 PASS**；只檢查研究資料一致性與凍結v0.11，不是遊戲實玩。
- 仍未知：官方節目頁最初發布日、逐話播出與地域接收、各地數據放送、節目功能as-run、AR下載／掃描／成功播放、480人抽選母數與結果、每位成員逐話角色、DVD庫存及玩家接觸。本批未接runtime。
`;
write('docs/research/akb-2011-sakura-kara-no-tegamii-tv-ar-interaction-h397.md', report);

const compact = '- [x] H397新增S1551–S1554／C1583–C1587、4筆group event、33筆member-event候選及1列研究矩陣。日本テレビ現行節目頁索引列《桜からの手紙》九夜17話及29名cast；MANTANWEB同期介紹節目格式、數據放送印章／480名抽選及41/42Ch深夜短篇；クウジット2011-02-18一手新聞稿列四名成員AR標記時間；AKB48官方片目確認5月4日DVD及大島優子／板野友美multi-channel特典。29個cast共同作品topic中，奥真奈美新增一筆來源支持的2011公開作品年；另4筆AR候選仍scheduled-only、不計年度topic。實際播出／地域收訊、下載掃描、集印、抽選結果與玩家接觸未知；0新身份／精確日期presence。總庫1,552來源／1,587主張／1,162群體記錄／4,237成員候選；421身份／1,012已知人年（完整分母unknown）／2,734日期證據；矩陣385／384 checks／367 gap／16 partial／2 reference-only／0 full；指定研究validator **403/403 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H397研究稿](docs/research/akb-2011-sakura-kara-no-tegamii-tv-ar-interaction-h397.md)。';
for (const path of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(path);
  if (!text.includes('- [x] H397新增S1551')) {
    const marker = '### H396｜「つながれ母校選手権」';
    const at = text.indexOf(marker);
    need(at >= 0, `Cannot locate H396 header in ${path}.`);
    text = `${text.slice(0, at)}### H397｜《桜からの手紙》九夜短篇劇、手機AR與數據放送互動（2026-11-16）\n${compact}\n\n\n${text.slice(at)}`;
  }
  write(path, text);
}

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.includes('## H397｜')) {
  const marker = '## H396｜'; const at = inventory.indexOf(marker);
  need(at >= 0, 'Cannot locate H396 source inventory header.');
  const item = `## H397｜《桜からの手紙》劇集與互動媒介（S1551–S1554／C1583–C1587）
- [日本テレビ官方節目頁](https://www.ntv.co.jp/akbsakura/)：直接開啟只回傳iframe，本輪以官方頁搜尋索引取得九夜17話、主題歌及出演者全文；原頁首發日期及各話播後資訊未取回。
- [MANTANWEB同期報道](https://mantan-web.jp/article/20110226dog00m200026000c.html)：直讀2011-02-26節目介紹，列各話時長、數據放送最愛成員／印章／480個姓名展示抽選名額，以及3月5日01:00 41/42Ch各5分鐘外傳預告；無抽選母數、結果、完整地域收視或as-run證明。
- [クウジット2011-02-18官方新聞稿](https://www.koozyt.com/press/2011/pr110218.html)：直讀PDF，列免費Android應用與iPhone GnG路徑、部分機種限制、四名成員AR微內容及報紙／電視標記日期；排程不是實際下載／掃描紀錄。
- [AKB48官方DVD商品頁](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=161)：直讀，確認2011-05-04豪華版DVD、九夜17話、183分鐘、17,048日圓未稅與大島優子／板野友美多頻道特典。商品資料不證明庫存或玩家購買。
- 新增4來源／5主張／4群體記錄／33成員候選／1來源支持人年（奥真奈美@2011）／0 point-presence日期事實／1矩陣列；29個戲劇cast topic計數，四個AR候選不計數。validator 403/403 PASS；H397 research-only。詳見[H397研究稿](docs/research/akb-2011-sakura-kara-no-tegamii-tv-ar-interaction-h397.md)。

`;
  inventory = `${inventory.slice(0, at)}${item}${inventory.slice(at)}`;
}
write('SOURCE_INVENTORY.md', inventory);

let progress = read('PROGRESS.md');
progress = progress.replace('總庫預期1,548來源', '總庫1,548來源');
write('docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md', read('docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md').replace('總庫預期1,548來源', '總庫1,548來源'));

let tasks = read('TASKS.md');
tasks = tasks.replace(/- \[ \] H397：檢索2011年校園活動以外的AKB48成員個人／團體話題；[^\r\n]*/, `${compact}\n\n- [ ] H398：檢索2011年不同於校園企劃、紀錄片與《桜からの手紙》的音樂節目、綜藝或劇場公開題材；先去重現有事件索引，再優先找有同期來源的播後／觀眾紀錄，按地域、播時、工作排班及延後回看寫多種可略過／錯過路線，無cast或as-run證據就保留unknown。`);
write('TASKS.md', tasks);

let debug = read('DEBUG_HANDOFF.md');
const checkpoint = `## Current checkpoint — after H397
- H397 records the 2011 drama 「桜からの手紙」, its official indexed 29-name cast list, four scheduled GnG AR micro-scenes, reported data-broadcast/480-name lottery mechanics, a planned 41/42Ch late-night special, and the official May 4 DVD catch-up route.
- Added 4 sources / 5 claims / 4 group records / 33 member candidates. Twenty-nine shared drama-work rows are counted; four individual AR rows remain scheduled-only. Added one source-supported 2011 public-work year for 奥真奈美; formal join/departure and continuous interval remain distinct. No exact-date presence facts were added.
- Totals: 1,552 sources / 1,587 claims / 1,162 group records / 4,237 member candidates; 421 identities / 1,012 known member-years (full denominator unknown) / 2,734 date facts. Matrix 385 rows / 384 checks / 367 gaps / 16 partial / 2 reference-only / 0 full.
- Approved validator (node scripts/validate-r15-research.mjs): **403/403 PASS**. It checks research-data integrity and frozen-0.11 invariants only, not build/game/browser/playthrough. Some earlier milestone checks now use lower bounds for the growing member-year count and allow H397 as latest; H397 asserts the exact current totals.
- Sensitive fictional themes are not gameplay rewards. Broadcast as-run, regional reception, AR scans, stamps, lottery pool/results, and individual episode appearances are unknown. Runtime/save/replay/frozen-0.11 remain unchanged.
- Next H398: find a distinct 2011 music-show, variety, or theater public-work/access thread after checking the event index for duplicates. No build/game/save/replay/browser tests.

`;
if (!debug.includes('## Current checkpoint — after H397')) {
  const marker = '## Current checkpoint — after H396'; const at = debug.indexOf(marker);
  need(at >= 0, 'Cannot locate H396 debug checkpoint.');
  debug = `${debug.slice(0, at)}${checkpoint}${debug.slice(at)}`;
}
write('DEBUG_HANDOFF.md', debug);

let handoff = read('CODEX_HANDOFF.md');
if (!handoff.includes('### H397｜')) throw new Error('H397 handoff header missing after compact log insertion.');
handoff = handoff.replace('### H397｜', `### H397｜`);
write('CODEX_HANDOFF.md', handoff);

console.log(JSON.stringify({ batch: 'H397', validator: '403/403 PASS', totals: {
  sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, memberYears: summary.known_verified_member_year_records,
  dateFacts: summary.member_date_evidence_facts, matrixRows: summary.history_matrix_rows,
  matrixChecks: summary.history_matrix_checks, matrixGaps: summary.history_matrix_gaps,
  memberYearDenominator: summary.verified_member_year_denominator,
}, filesUpdated: ['PROGRESS.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2011-sakura-kara-no-tegamii-tv-ar-interaction-h397.md', 'docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md'] }, null, 2));
