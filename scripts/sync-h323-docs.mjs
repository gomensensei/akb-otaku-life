import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (relative) => readFileSync(path.resolve(root, relative), 'utf8');
const write = (relative, value) => writeFileSync(path.resolve(root, relative), value, 'utf8');
const currentCounts = '1,385來源／1,392主張／1,075團體事件／4,008成員事件候選；420身份、49條路徑、990個已核來源人年、2,587筆日期事實。完整名冊與人年分母仍unknown。matrix 311列（310檢查／294 gap／16 partial／1 reference／0 full）；指定研究validator 325/325 PASS。';
const latestSummary = `- [x] H323（2026-11-15）：核對横浜アリーナ「満席祭り希望 賛否両論」三場抽選公告、無票物販、同期公演報道及場館檔案。官方「柱の会」先行抽選限已收到會員證者，6,800円、三場均在平日；無票亦可於指定時間到2F「センテニアルホール」購物，1Fロビー物販須持公演票。同期媒體報兩日「3万人以上」及票券「即日完売」，均保留歸因、未知唯一人數／具體售票日。報道記公開彩排及高橋みなみ、大島優子、前田敦子、松井珠理奈四人的公開發言，不當完整cast。新增5來源／5主張／1團體事件／4共享成員topic；補松井珠理奈@2010一項3月24日單日活動presence，不推定正式加入或連續在籍；0身份。人年由989→990、日期事實2,586→2,587；分母仍unknown；5/8參考達標491／低於499。總數1,385／1,392／1,075／4,008；matrix 311／310／294 gap／16 partial／1 reference／0 full；指定validator 325/325 PASS。無票購物不等於觀演；所有玩家選擇仍research-only，runtime／存檔／replay／凍結0.11未改。詳見[H323稿](docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md)。`;
const h323Task = `### 2010「満席祭り希望 賛否両論」横浜アリーナ抽選／無票物販／媒體報道（H323；S1382–S1386／C1388–C1392）

- 官方「柱の会」公告列3月24日18時、25日13時與18時三場及6,800円票價；只限會員證已到手者申請先行抽選，沒有中選率或完整一般售票資料。官方3月23日另明確列出無票可用的2F「センテニアルホール」物販，與須票進入的1F場內ロビー銷售不同。
- 横浜アリーナ檔案及同期WEBザテレビジョン報道確認兩日公演；30,000+是媒體報述。ORICON稱即日完賣但未指具體售票時段；另報《神曲たち》日榜第一。公開彩排面向媒體，報道有四位成員公開發言但無完整cast。
- 新增5來源／5主張／1團體事件／4共享成員topic；松井珠理奈@2010新增單日活動presence人年及日期事實，0身份。總數1,385／1,392／1,075／4,008；990已核人年、完整分母unknown、2,587日期事實；matrix 311／310／294 gap／16 partial／1 reference／0 full；指定validator 325/325 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H323稿](docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md)。

`;

let readme = read('README.md');
readme = readme.replace(/^> 研究狀態（2026-11-15）：.*$/m,
  `> 研究狀態（2026-11-15）：R15累積${currentCounts} H323新增五來源／五主張／一團體公演事件及四位成員公開發言topic；官方資料支持「柱の会」抽選條件與無票2F物販路徑，媒體估算及售罄說法保留歸因。松井珠理奈增加2010-03-24單日活動presence，不推定連續在籍。runtime／存檔／replay／凍結0.11未改。`);
readme = readme.replace(/研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H322以[\s\S]*?詳見\[H322研究稿\]\(docs\/research\/akb-2010-sakura-no-shiori-yomiuriland-handshake-h322\.md\)\./,
  `研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H323以5來源／5主張記錄「満席祭り希望 賛否両論」抽選、無票物販、公演、媒體報道與四位成員公開發言；松井珠理奈只新增3月24日單日活動presence。累計1,385來源、1,392主張、1,075團體事件、4,008成員候選；420身份、49條路徑、990已核人年、2,587日期事實，完整分母unknown。History matrix 311列（310檢查／294 gap／16 partial／1 reference／0 full）；指定研究validator 325/325 PASS。Research-only，runtime／存檔／replay／凍結0.11未改。詳見[H323研究稿](docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md)。`);

let progress = read('PROGRESS.md');
progress = progress.replace('### 名冊、日期與人年索引更新（2026-11-15）\n\n', `### 名冊、日期與人年索引更新（2026-11-15）\n\n${latestSummary}\n\n`);

let inventory = read('SOURCE_INVENTORY.md');
inventory = inventory.replace('### 2010《桜の栞》よみうりランド東京握手會及全國路線（H322；S1378–S1381／C1384–C1387）', `${h323Task.trimEnd()}\n\n### 2010《桜の栞》よみうりランド東京握手會及全國路線（H322；S1378–S1381／C1384–C1387）`);

let tasks = read('TASKS.md');
tasks = tasks.replace('## R15實際執行子項\n\n', `## R15實際執行子項\n\n${h323Task}`);

let codexHandoff = read('CODEX_HANDOFF.md');
codexHandoff = codexHandoff.replace('## 最新續做位置（2026-11-15）\n\n', `## 最新續做位置（2026-11-15）\n\n- **最新批次：H323；指定研究validator 325/325 PASS。**${latestSummary.slice(latestSummary.indexOf('核對'), latestSummary.length - 1)} 下一步：沿2010年其他同期媒體／劇場／唱片事件查重，找不同生活入口及成員公開題材；保持官方排程、媒體估算、完整cast與玩家接觸分層。\n`);
codexHandoff = codexHandoff.replace('- **最新批次：H322；', '- **前批：H322；');

let debugHandoff = read('DEBUG_HANDOFF.md');
debugHandoff = debugHandoff.replace('## 最新研究資料狀態\n\n', `## 最新研究資料狀態\n\n- **H323 research-only；指定研究validator 325/325 PASS。**${currentCounts} 官方票務與物販規則直讀；無票2F購物不等於公演入場。四個成員topic來自同期公開報道；松井珠理奈新增2010-03-24點狀活動presence，不推正式加入或連續在籍。ORICON即日完賣與ザテレビジョン30,000+維持媒體歸因；未知售票窗口及唯一到場人數。runtime／存檔／replay／凍結0.11未改；詳見[H323稿](docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md)。\n`);
debugHandoff = debugHandoff.replace('- **H322 research-only；', '- **前批H322 research-only；');

let report = read('docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md');
report = report.replace('指定研究validator預期325/325、0 FAIL；最終值待驗證器執行後同步。', '指定研究validator 325/325 PASS、0 FAIL。');

const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.member_year_coverage.latest_batch_member_years_added = 1;

for (const [file, value] of [
  ['README.md', readme], ['PROGRESS.md', progress], ['SOURCE_INVENTORY.md', inventory], ['TASKS.md', tasks],
  ['CODEX_HANDOFF.md', codexHandoff], ['DEBUG_HANDOFF.md', debugHandoff], ['docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md', report],
]) {
  if (value === read(file)) throw new Error(`H323 documentation update did not change ${file}; refusing partial sync.`);
  write(file, value);
}
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('Updated H323 progress, task, source inventory, README, handoffs, report and summary.');
