import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(path.resolve(root, file), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
if (summary.latest_research_batch !== 'H353' || validation.passed !== 359 || validation.failed !== 0 ||
    summary.sources !== 1465 || summary.claims !== 1474 || summary.group_event_research_rows !== 1108 ||
    summary.member_event_candidates !== 4127 || matrix.counts.rows !== 341 || matrix.counts.gap !== 324) {
  throw new Error('H353 must be fully validated at the expected cumulative baseline before syncing documentation.');
}

const backup = path.resolve(root, 'output/r15/backups/h353-before-doc-sync');
mkdirSync(backup, { recursive: true });
const docs = ['README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md'];
for (const file of docs) if (existsSync(path.resolve(root, file))) copyFileSync(path.resolve(root, file), path.join(backup, path.basename(file)));

const h353Title = '### 《Q10》：前田敦子走進團體節目以外的星期六晚間劇（H353；S1464–S1466／C1472–C1474）';
const h353Block = [
  h353Title,
  '- [x] 直讀放送ライブラリー第1集檔案、日テレ官方中國語節目頁及MANTAN 2010-10-18同期報道。分開首集已播、官方回顧演出者資料及媒體對「連ドラ初ヒロイン」的描述；關東15.3%保留為Video Research歸因的世帶收視，非粉絲／唯一觀眾數。官方中文頁刊日、各地排播與海外播映均unknown。',
  '- [x] 新增3來源／3主張／1個媒體演出事件／1筆前田敦子2010題材及1項日期限定公開工作證據；0新身份、人年或連續在籍區間。前田@2010由19題到20題，已達非強制8題參考線；新增資料不構成擴充配額。',
  '- [x] 累計1,465來源／1,474主張／1,108群體事件／4,127成員候選；421身份、993已核人年（完整分母unknown）、2,672日期事實；matrix 341列（340 checks／324 gap／16 partial／1 reference／0 full）；指定研究validator **359/359 PASS**。故事research-only；runtime／存檔／replay及凍結0.11未改。詳見[H353研究稿](docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md)。',
  '- [ ] 下一批進入H354：回到2005–2006年一期及早期二期的名冊、日期與公開工作核查；先交叉查重既有事件，只有來源直接具名的成員才增加個人題材，能證明團體工作時可共享，沒有代表工作就留白。只跑指定研究validator。',
].join('\n');

let report = read('docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md');
if (!report.includes('指定研究validator **359/359 PASS**')) {
  report += '\n\n## 驗收結果\n\n- 新增3來源／3主張／1個媒體演出事件／1筆前田敦子題材／1筆日期限定公開工作證據；0新身份、人年或連續在籍區間。\n- 總數1,465來源／1,474主張／1,108群體事件／4,127成員候選；421身份、993已核人年（完整人年分母unknown）、2,672日期事實。matrix 341列（340 checks／324 gap／16 partial／1 reference／0 full）。\n- 指定研究validator **359/359 PASS**；只驗來源、研究索引及凍結0.11完整性，不代表runtime已實裝或可實玩。\n';
  write('docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md', report);
}

for (const file of ['PROGRESS.md', 'TASKS.md']) {
  let content = read(file);
  const active = /### NMB48 1期生初公開：東京秋祭り與山本彩的具名自我介紹（H352；S1463／C1470–C1471）[\s\S]*?(?=\n\n### 劇場5周年：)/;
  if (!active.test(content)) throw new Error(`${file}: H352 active block missing.`);
  content = content.replace(active, h353Block);
  write(file, content);
}

let readme = read('README.md');
const status = '> 研究狀態（2026-11-16）：R15累積1,465來源／1,474主張／1,108團體事件／4,127成員事件候選；421身份、49條路徑、993個已核來源人年、2,672筆日期事實，完整名冊與人年分母仍unknown。matrix 341列（340檢查／324 gap／16 partial／1 reference／0 full）；指定研究validator 359/359 PASS。H353新增前田敦子《Q10》公開演出題材，以放送ライブラリー、日テレ官方回顧頁及MANTAN同期報道區分首播資料、角色與媒體描述；關東15.3%僅是歸因的世帶指標，地方台／海外收視及玩家接觸未知。新增3來源／3主張／1媒體事件／1成員題材與1筆公開工作日期證據；0新身份、人年或在籍區間。故事research-only；runtime／存檔／replay與凍結0.11未改。';
readme = readme.replace(/^> 研究狀態（2026-11-16）：.*$/m, status);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const index = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H353新增2010年《Q10》連續劇及前田敦子公開演出題材：放送ライブラリー記首集2010-10-16 21:00–22:09、全劇至12-11共九集，NTV官方中國語回顧頁列演出者與概要但刊日unknown；MANTAN 10-18報道把她的角色稱為連續劇初ヒロイン，並稱首集關東平均世帶收視率15.3%（歸因Video Research）。收視率非粉絲數或獨立觀眾；各地排播、香港／海外播放、字幕與玩家收看未核。新增3來源／3主張／1媒體演出事件／前田敦子@2010一個新題材及一筆日期限定公開工作證據；沿用現有人年及1期身份，0新人年／正式入退日／連續區間。總數1,465／1,474／1,108／4,127；421身份、993已核人年（完整分母unknown）、2,672日期事實；matrix 341／340／324 gap／16 partial／1 reference／0 full；validator 359/359 PASS。故事分支均research-only，未接runtime／存檔／replay，凍結0.11未改。詳見[H353研究稿](docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 index block missing.');
readme = readme.replace(indexPattern, (_match, heading) => `${heading}${index}`);
write('README.md', readme);

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.includes('### 《Q10》：前田敦子團體節目外的星期六晚間劇（H353）')) {
  const entry = [
    '### 《Q10》：前田敦子團體節目外的星期六晚間劇（H353）',
    '- S1464 [放送ライブラリー第1集節目記錄](https://www.bpcj.or.jp/program/detail/205898/)：2010-10-16 NTV首集21:00–22:09；全劇2010-10-16至12-11、共9集；前田敦子列於演出資料。檔案頁刊日與完整地方台範圍unknown。',
    '- S1465 [日本電視台官方中國語節目頁](https://www.ntv.co.jp/chinese/pc/2011/02/q10.html)：列九集、演出者與概要；無可見刊日，不作2010海外／中文字幕可得證據。',
    '- S1466 [MANTAN同期報道](https://mantan-web.jp/article/20101018dog00m200006000c.html)：2010-10-18報首集已於10-16播出，將前田角色描述為連續劇初ヒロイン；15.3%明確歸於關東地區Video Research世帶收視，不是粉絲／唯一觀眾數。',
    '- C1472–C1474分列節目檔案、日テレ回顧及同期媒體描述。新增3來源／3主張／1媒體事件／1成員topic／1日期限定公開工作證據；0身份／人年／入退日期／連續區間。總數1,465／1,474／1,108／4,127；421身份、993人年（分母unknown）、2,672日期事實；matrix 341／340／324 gap／16 partial／1 reference／0 full；指定研究validator 359/359 PASS。[H353研究稿](docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md)。',
    '',
  ].join('\n');
  inventory = `${entry}\n${inventory}`;
}
write('SOURCE_INVENTORY.md', inventory);

let codex = read('CODEX_HANDOFF.md');
const h352 = /- \*\*H352｜NMB48 1期生初公開：[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!h352.test(codex)) throw new Error('CODEX_HANDOFF active H352 block missing.');
const handoff = '- **H353｜《Q10》與前田敦子的團體外演出**（2026-11-16）：放送ライブラリー確認2010-10-16首集21:00–22:09、全劇至12-11共9集；NTV官方中文頁提供後來回顧；MANTAN 10-18稱前田敦子首次連續劇ヒロイン並報關東15.3%世帶收視。新增3來源／3主張／1媒體事件／1成員topic／1日期工作證據；沿用既有人年，0身份、人年或連續區間。總數1,465／1,474／1,108／4,127；421身份、993已核人年（分母unknown）、2,672日期事實；matrix 341／340／324 gap／16 partial／1 reference／0 full；指定研究validator 359/359 PASS。區域排播、海外／字幕、收視與個人玩家接觸分開標記；research-only，runtime／存檔／replay／凍結0.11未改。詳見[H353研究稿](docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md)。\n\n- **立即續做：**進入H354，回到2005–2006年一期及早期二期名冊、日期與公開工作核查；按H244交叉表去重，來源直接具名者才增加個人題材，群體工作可共享、無來源者留白。只跑`node scripts/validate-r15-research.mjs`，不跑build、simulation、save/replay或browser測試。';
codex = codex.replace(h352, handoff);
codex = codex.replace(/## 最新續做位置（2026-11-16）\n\n- H329紀錄：[\s\S]*?(?=\n\n- \*\*前批H328；)/,
  '## 最新續做位置（2026-11-16）\n\n- H353已完成並通過359/359研究validator；內容為《Q10》首播／前田敦子角色，地區播出及海外接收未知。H352是NMB第一期首次公開與山本彩具名自我介紹；兩批均research-only，0.11凍結未改。\n- H354按使用者1–4期優先次序，從2005–2006早期一期／二期的具名公開活動與名冊日期缺口續查；先查H244交叉表及事件索引，團體內容可共享，無來源的成員名場面留白。\n\n- **前批H328；');
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace(/^- H352新增[^\n]*/m,
  '- H353新增3來源／3主張／1媒體演出事件／前田敦子1個年度topic及1筆日期限定公開工作證據；0新身份／人年／正式入退日期或連續區間。總數1,465／1,474／1,108／4,127；421身份、993已核人年（分母unknown）、2,672日期事實；matrix 341／340／324 gap／16 partial／1 reference／0 full；指定研究validator 359/359 PASS。放送ライブラリー記首集10/16、NTV官方中國語回顧刊日unknown，MANTAN 10/18報道關東15.3%世帶收視並稱前田首次連續劇ヒロイン；不推全日本、海外播映或玩家收視。research-only，runtime／存檔／replay／凍結0.11未改。立即續做H354：依1–4期優先次序回到2005–2006具名公開活動及名冊日期核對。');
write('DEBUG_HANDOFF.md', debug);

console.log(`H353 documents synchronized at ${validation.passed}/${validation.passed + validation.failed} PASS; backup=${backup}`);
