import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = ['README.md','PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','docs/research/nmb48-2010-first-generation-public-introduction-h352.md'];
const read = (file) => readFileSync(path.resolve(root,file),'utf8');
const write = (file,text) => writeFileSync(path.resolve(root,file),text,'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch!=='H352'||summary.sources!==1462||summary.claims!==1471||summary.group_event_research_rows!==1107||
    summary.member_event_candidates!==4126||summary.known_verified_member_year_records!==993||summary.member_date_evidence_facts!==2671||
    summary.history_matrix_rows!==340||summary.history_matrix_checks!==339||summary.history_matrix_gaps!==323||summary.research_validation_passed!==356||summary.research_validation_failed!==0) {
  throw new Error('H352 totals are not at the validated 356/356 baseline.');
}
const backup = path.resolve(root,'output/r15/backups/h352-before-doc-sync');
mkdirSync(backup,{recursive:true});
for (const file of files) if (existsSync(path.resolve(root,file))) copyFileSync(path.resolve(root,file),path.join(backup,path.basename(file)));

const block = [
  '### NMB48 1期生初公開：東京秋祭り與山本彩的具名自我介紹（H352；S1463／C1470–C1471）','',
  '- [x] 直讀Mynavi 2010-10-10同期報道、MANTAN 10/9報道及NMB官方現行mobile介紹頁。只把山本彩在首次公開介紹中的媒體歸因發言列個人題材；完整NMB 1期名單仍缺。同期報道寫26人，無刊日的現行官方頁寫25人，保留差異不推測退出或變動時點。',
  '- [x] 擴充既有東京秋祭り群體事件，新增1來源／2主張／1個具名成員題材及一筆2010-10-09日期presence與來源人年；0新身份、0新群體事件、0正式入退日期／連續區間。山本彩@2010只記1題，維持低於2題參考線，不為達標硬湊。',
  '- [x] 累計1,462來源／1,471主張／1,107團體事件／4,126成員候選；421身份、993已核人年（完整分母unknown）、2,671日期事實；matrix 340列（339 checks／323 gap／16 partial／1 reference／0 full）；指定研究validator **356/356 PASS**。所有故事research-only；runtime／存檔／replay與凍結0.11未改。詳見[H352研究稿](docs/research/nmb48-2010-first-generation-public-introduction-h352.md)。',
  '', '- [ ] 下一批進入H353：查重並沿已核成員路徑或另一個2010年入口繼續補公開事件；當來源只支持團體工作時沿用共享題材，沒有獨立名場面就留空。更新內容覆蓋索引與驗收，不跑runtime／遊戲／瀏覽器測試。'
].join('\n');

let report = read('docs/research/nmb48-2010-first-generation-public-introduction-h352.md');
if (!report.includes('指定研究validator **356/356 PASS**')) {
  report += '\n\n## 驗收結果\n\n- 累計1,462來源／1,471主張／1,107團體事件／4,126成員候選；421身份、993已核來源人年（完整分母unknown）、2,671筆日期事實；matrix 340列（339 checks／323 gap／16 partial／1 reference／0 full）。\n- 本批新增1來源／2主張／更新1群體事件／1名成員共享公開題材及1筆日期presence／人年；0新身份或完整連續在籍區間。\n- 指定研究validator **356/356 PASS**；只驗研究資料、索引與0.11凍結完整性，不代表runtime已實裝或故事可玩。\n';
  write('docs/research/nmb48-2010-first-generation-public-introduction-h352.md',report);
}

const status = '研究狀態（2026-11-16）：R15累積1,462來源／1,471主張／1,107團體事件／4,126成員事件候選；421身份、49條路徑、993個已核來源人年、2,671筆日期事實，完整名冊與人年分母仍unknown。matrix 340列（339檢查／323 gap／16 partial／1 reference／0 full）；指定研究validator 356/356 PASS。H352補強東京秋祭り的NMB48區域新團入口，Mynavi直接點名山本彩的具名公開自我介紹；官方現行介紹頁無刊日且寫25人，同期報道寫26人，差異未解。新增1來源／2主張／更新1團體事件／1具名成員題材及1筆日期presence／人年；0新身份、0正式入退日。故事仍research-only；runtime／存檔／replay與凍結0.11未改。';
let readme = read('README.md');
const statusPattern = /研究狀態（2026-11-16）：R15累積[\s\S]*?未改。/;
if (!statusPattern.test(readme)) throw new Error('README current status block missing.');
readme = readme.replace(statusPattern,status);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const index = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H352擴充既有2010-10-09東京秋祭り事件：Mynavi翌日報道稱NMB48第1期研究生首次逐一自我介紹，直接點名山本彩並摘要其公開的練習／應援發言；這是她一個具名公開題材，不是對玩家的私人對話。MANTAN同期報道和Mynavi均記26人；NMB官方現行mobile介紹頁回述活動開始日並記25人，但沒有刊出日期或完整名單，故25／26差異未解，也不推測成員離隊。新增官方回顧來源1、主張2、更新1既有群體事件、山本彩@2010一題與一筆日期presence／人年；沒有新增身份、正式加入日期或連續在籍區間。累計1,462／1,471／1,107／4,126；421身份、993已核人年（完整分母unknown）、2,671日期事實；matrix 340／339／323 gap／16 partial／1 reference／0 full；validator 356/356 PASS。大阪／近畿、東京、海外與不同生活安排的接觸情境仍research-only；未接runtime／存檔／replay，凍結0.11未改。詳見[H352研究稿](docs/research/nmb48-2010-first-generation-public-introduction-h352.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 index block missing.');
readme = readme.replace(indexPattern,(_match,heading)=>`${heading}${index}`);
write('README.md',readme);

for (const file of ['PROGRESS.md','TASKS.md']) {
  let content=read(file);
  const pattern=/### Anime Festival Asia X 2010：新加坡演出、遠征條件與區域回望（H351；S1457–S1462／C1463–C1469）[\s\S]*?(?=\n\n### 劇場5周年：)/;
  if(!pattern.test(content)) throw new Error(`${file} active H351 block missing.`);
  content=content.replace(pattern,block).replaceAll('下一批進入H352','下一批進入H353');
  write(file,content);
}

let inventory=read('SOURCE_INVENTORY.md');
if(!inventory.includes('### NMB48 1期生初公開：東京秋祭り與山本彩')) {
  const entry=[
    '### NMB48 1期生初公開：東京秋祭り與山本彩具名自我介紹（H352）',
    '- S1463 [NMB48官方mobile介紹頁](https://www.nmb48.com/mobile/about.html)：現行頁稱NMB48自2010-10-09開始活動，位於大阪・難波，寫第一期25人、応募7,256；頁面沒有刊出日期，不能當2010年玩家已知資料或完整點名名冊。',
    '- 重用S460 [Mynavi同期報道](https://news.mynavi.jp/article/20101010-a006/)：10/10刊出，回報前一日在東京秋祭り首次公開介紹26名NMB48第一期研究生，並具名山本彩及其公開自我介紹。S461 [MANTAN同期報道](https://mantan-web.jp/article/20101009dog00m200029000c.html)同報26人；25／26差異未解。',
    '- C1470保留現行官方頁與同期26人報道之口徑差異；C1471只支持山本彩一項具名公開工作。新增1來源／2主張／1位成員題材／1日期presence及來源人年，0新身份、0入退日期／連續區間；擴充既有東京秋祭り，不另建群體事件。總數1,462／1,471／1,107／4,126；993已核人年（完整分母unknown）、2,671日期事實；matrix 340／339／323 gap／16 partial／1 reference／0 full；研究validator 356/356 PASS。[H352稿](docs/research/nmb48-2010-first-generation-public-introduction-h352.md)。', ''
  ].join('\n');
  inventory=`${entry}\n${inventory}`;
}
write('SOURCE_INVENTORY.md',inventory);

const handoffEntry='- **H352｜NMB48 1期生初公開：東京秋祭り與山本彩具名自我介紹**（2026-11-16）：新增1官方回顧來源／2主張，擴充既有群體事件並新增1個具名成員題材、1筆2010-10-09日期presence及來源人年；0身份或入退日期。Mynavi與MANTAN同期報道寫26名，NMB現行無刊日官方頁寫25名；差異未解。山本彩@2010只記一題，其他未具名成員不硬湊。總數1,462／1,471／1,107／4,126；421身份、993已核人年（分母unknown）、2,671日期事實；matrix 340／339／323 gap／16 partial／1 reference／0 full；指定研究validator 356/356 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H352研究稿](docs/research/nmb48-2010-first-generation-public-introduction-h352.md)。';
let codex=read('CODEX_HANDOFF.md');
const codexPattern=/- \*\*H351｜AFA X 2010 新加坡：[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if(!codexPattern.test(codex)) throw new Error('CODEX_HANDOFF active H351 entry missing.');
codex=codex.replace(codexPattern,`${handoffEntry}\n\n- **立即續做：**進入H353，查重後沿已核成員路徑或另一個2010年事件繼續；團體題材可共用，沒有來源的獨立名場面留空。只跑指定研究validator，不跑build、simulation、save/replay或browser測試。`);
write('CODEX_HANDOFF.md',codex);

let debug=read('DEBUG_HANDOFF.md');
const debugPattern=/^- H351新增[^\n]*/m;
const debugLine='- H352新增1來源／2主張／擴充1群體事件／1名成員題材及1筆日期presence／人年；0新身份或連續在籍區間。總數1,462／1,471／1,107／4,126；421身份、993已核人年（分母unknown）、2,671日期事實；matrix 340／339／323 gap／16 partial／1 reference／0 full；指定研究validator 356/356 PASS。NMB官方現行頁25人與兩份同期報道26人差異未解；只新增山本彩一筆公開自我介紹，其他名單不補猜。research-only，runtime／存檔／replay／凍結0.11未改。立即續做H353。詳見H352研究稿。';
if(!debugPattern.test(debug)) throw new Error('DEBUG_HANDOFF active H351 line missing.');
debug=debug.replace(debugPattern,debugLine);
write('DEBUG_HANDOFF.md',debug);

console.log(`H352 documents synchronized at 356/356 PASS; backup=${backup}`);
