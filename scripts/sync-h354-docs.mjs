import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(path.resolve(root, file), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
if (summary.latest_research_batch !== 'H354' || validation.passed !== 360 || validation.failed !== 0 ||
    summary.sources !== 1466 || summary.claims !== 1475 || summary.group_event_research_rows !== 1108 ||
    summary.member_event_candidates !== 4127 || matrix.counts.rows !== 342 || matrix.counts.gap !== 325) {
  throw new Error('H354 must be fully validated at 360/360 before syncing project documents.');
}

const backup = path.resolve(root, 'output/r15/backups/h354-before-doc-sync-r3');
if (existsSync(backup)) throw new Error('H354 documentation backup already exists; refusing to overwrite it.');
mkdirSync(backup, { recursive: true });
const docs = ['README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'docs/research/akb-2006-team-k-public-introduction-crosscheck-h354.md'];
for (const file of docs) if (existsSync(path.resolve(root, file))) copyFileSync(path.resolve(root, file), path.join(backup, path.basename(file)));

const activeTitle = '### Team K公開初亮相：夏まゆみ同日記錄的17人團體範圍與可變週排程（H354；S1467／C1475）';
const activeBlock = [
  activeTitle,
  '- [x] 直讀夏まゆみ本人官方網站的2006-04-01年表條目：記新甄選17人在秋葉原48劇場以Team K公開お披露目，週二／四／六是可變的預定公演日。來源沒有姓名、初日完整cast、開演時間、票務或個別出席；與H90既有官方預告／目錄交叉，不建立重複事件。',
  '- [x] 新增1來源／1主張，補強既有Team K排程事件；新增0群體事件、0成員topic、身份、人年或日期presence。19名暫定合格者、17名公開介紹及16名錄音credit維持各自範圍；不把匿名17人分派到共用身份表。',
  '- [x] 累計1,466來源／1,475主張／1,108群體事件／4,127成員候選；421身份、993已核人年（完整分母unknown）、2,672日期事實；matrix 342列（341 checks／325 gap／16 partial／1 reference／0 full）；指定研究validator **360/360 PASS**。故事research-only；runtime／存檔／replay及凍結0.11未改。詳見[H354研究稿](docs/research/akb-2006-team-k-public-introduction-crosscheck-h354.md)。',
  '- [ ] 下一批H355：按使用者優先次序盤點1–4期與1.5期在共用canonical身份表中的2005–2008來源範圍、具名事件與日期缺口；把團體來源與個人證據分開，對來源不足者保留unknown，不按5題參考線硬補。只跑指定研究validator。',
].join('\n');

for (const file of ['PROGRESS.md', 'TASKS.md']) {
  let content = read(file);
  const h353 = /### 《Q10》：前田敦子走進團體節目以外的星期六晚間劇（H353；S1464–S1466／C1472–C1474）[\s\S]*?(?=\n\n### 劇場5周年：)/;
  if (h353.test(content)) {
    content = content.replace(h353, activeBlock);
    write(file, content);
  } else if (!content.includes(activeTitle)) throw new Error(`${file}: neither H353 nor H354 active block exists.`);
}

let readme = read('README.md');
const status = '> 研究狀態（2026-11-16）：R15累積1,466來源／1,475主張／1,108團體事件／4,127成員事件候選；421身份、49條路徑、993個已核來源人年、2,672筆日期事實，完整名冊與人年分母仍unknown。matrix 342列（341檢查／325 gap／16 partial／1 reference／0 full）；指定研究validator 360/360 PASS。H354以夏まゆみ2006-04-01本人官方年表補強Team K公開初亮相及可變週排程：17人僅為匿名團體範圍，沒有具名cast或個人出席證據。新增1來源／1主張、更新既有團體事件；0新事件／成員題材／身份／人年／日期presence。故事research-only；runtime／存檔／replay與凍結0.11未改。';
readme = readme.replace(/^> 研究狀態（2026-11-16）：.*$/m, status);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const index = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H354以夏まゆみ本人官方網站在2006-04-01刊出的年表項目，補強Team K首次公開お披露目：17名新甄選成員於秋葉原48劇場公開亮相；該頁列星期二、四、六為可變預定公演日。沒有姓名、開演時間、初日完整cast、票務條件或逐人出席證據。新增1來源／1主張，更新既有Team K排程事件，不另開事件、不新增成員候選或人年。總數1,466／1,475／1,108／4,127；421身份、993已核人年（完整分母unknown）、2,672日期事實；matrix 342／341／325 gap／16 partial／1 reference／0 full；validator 360/360 PASS。故事research-only，未改runtime／存檔／replay，凍結0.11未改。詳見[H354研究稿](docs/research/akb-2006-team-k-public-introduction-crosscheck-h354.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 index block missing.');
readme = readme.replace(indexPattern, (_match, heading) => `${heading}${index}`);
write('README.md', readme);

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.includes('### Team K公開初亮相：夏まゆみ同日記錄（H354）')) {
  inventory = `### Team K公開初亮相：夏まゆみ同日記錄（H354）\n- S1467 [夏まゆみ官方年表](https://www.natsufun-keyhearts.co.jp/andnow_2006.html)：條目標示2006-04-01；記17名新甄選成員當日起在秋葉原48劇場以Team K公開お披露目，並列可變的週二／四／六公演日；未具名、無初日cast／票務證據。\n- C1475補強既有H90 Team K排程／Stage事件。新增1來源／1主張／0新事件、成員候選、人年或日期presence；總數1,466／1,475／1,108／4,127，matrix 342／341／325 gap，validator 360/360 PASS。[H354研究稿](docs/research/akb-2006-team-k-public-introduction-crosscheck-h354.md)。\n\n${inventory}`;
}
write('SOURCE_INVENTORY.md', inventory);

let codex = read('CODEX_HANDOFF.md');
const latest = /- \*\*H353｜《Q10》與前田敦子的團體外演出\*\*[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!latest.test(codex)) throw new Error('CODEX_HANDOFF top H353 block missing.');
const handoff = '- **H354｜Team K 2006公開初亮相與17人團體口徑**（2026-11-16）：夏まゆみ本人官方年表同日記錄17名新甄選成員在秋葉原48劇場以Team K公開お披露目，列出可更改的週二／四／六公演日。新增S1467／C1475，補強H90既有排程事件；0新群體事件、成員候選、身份、人年或日期presence。匿名團體範圍未被映射到個人，票務／初日cast／個別出席未知。總數1,466／1,475／1,108／4,127；421身份、993已核人年（分母unknown）、2,672日期事實；matrix 342／341／325 gap／16 partial／1 reference／0 full；指定validator 360/360 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H354研究稿](docs/research/akb-2006-team-k-public-introduction-crosscheck-h354.md)。\n\n- **立即續做：**H355按1–4期優先次序盤點共用canonical身份表及2005–2008來源範圍、日期和具名事件缺口；先分清已知公開活動、點狀presence、未知分母與正式入離日期。來源不足不硬補，團體來源不轉成個人出席。只跑`node scripts/validate-r15-research.mjs`。';
codex = codex.replace(latest, handoff);
const position = /## 最新續做位置（2026-11-16）\n\n[\s\S]*?(?=\n\n- \*\*前批H328；(?:當批)?指定研究validator 332\/332 PASS)/;
if (!position.test(codex)) throw new Error('CODEX_HANDOFF latest continuation section missing.');
codex = codex.replace(position, '## 最新續做位置（2026-11-16）\n\n- H354已完成並通過360/360研究validator；Team K 17人是同日年表中的匿名團體範圍，沒有新增個人出席或身份。現行R15研究資料累計1,466來源／1,475主張／1,108群體事件／4,127成員候選；完整名冊與人年分母unknown。\n- H355續查使用者優先的1–4期／1.5期共用身份表與2005–2008具名活動及日期缺口；不硬派匿名cast、不按參考題數湊例子。\n');
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace(/^- H353新增[^\n]*/m, '- H354新增夏まゆみ本人官方網站同日活動記錄S1467／C1475，記2006-04-01 Team K由17名新甄選者在秋葉原48劇場公開お披露目及可更改的週二／四／六日程；補強既有Team K排程事件而不另開事件。沒有個人姓名、初日完整cast、票務或逐人出席證據，0成員候選／人年／日期presence。總數1,466／1,475／1,108／4,127；421身份、993已核人年（分母unknown）、2,672日期事實；matrix 342／341／325 gap／16 partial／1 reference／0 full；validator 360/360 PASS。research-only，runtime／存檔／replay／凍結0.11未改。立即續做H355：盤點1–4期與1.5期共用身份表及2005–2008日期／具名事件來源缺口。');
write('DEBUG_HANDOFF.md', debug);

console.log(`H354 documentation synchronized at ${validation.passed}/${validation.passed + validation.failed} PASS; backup=${backup}`);
