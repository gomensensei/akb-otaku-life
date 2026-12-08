import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (name) => readFileSync(resolve(root, name), 'utf8');
const write = (name, text) => writeFileSync(resolve(root, name), text, 'utf8');
const progressLine = '- [x] H304（2026-11-15）：AKB48 Official Blog於2008-08-28預告8/31「24時間テレビ」連動日産本社ギャラリーlive／慈善拍賣，稱免費入場並列九名預定成員；一名同期Note移載日誌的搜尋索引摘錄稱作者在拍賣途中抵達，原頁本輪未能直開。拍賣價與人氣比較只記單一作者主觀觀察；「開場歌曲已演出」是作者轉述，幕張／劇場排程分流未獨立核實。新增2來源／2主張／1團體事件／9共享成員topic，0身份／人年／日期事實；大堀恵10/5、大島優子9/8、板野友美10/8、篠田麻里子6/8、小嶋陽菜8/8、峯岸みなみ8/5、高橋みなみ8/8、浦野一美6/5、渡辺麻友9/8；小嶋與高橋7→8跨過非強制歷代神8參考線。總數1,341／1,355／1,061／3,917／989／2,586；分母unknown；matrix 293／292／276 gap／16 partial／1 reference／0 full；指定研究validator 306/306 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H304稿](docs/research/akb-2008-24hour-tv-nissan-gallery-charity-event-h304.md)。';
const sourceSection = `### 2008年「24時間テレビ」連動・日産本社ギャラリー活動（H304；S1341–S1342／C1354–C1355）\n\n- AKB官方Blog直接公告8/31活動、免費入場、live／慈善拍賣及9名預定成員；一名同期Note移載日誌的搜尋索引摘錄稱其在拍賣途中抵達，原頁未能直開。作者對拍賣價格／人氣的聯想只作個人觀察；未把開場曲轉述或幕張／劇場排程當成已核實事實。新增1個九人共享的2008團體工作topic，0身份／人年／日期事實；沒有逐人舞台時序、容量、入場程序或主節目播出證據，未接runtime。詳見[H304稿](docs/research/akb-2008-24hour-tv-nissan-gallery-charity-event-h304.md)。\n\n`;
const handoffLine = '- **最新批次：H304；指定研究validator 306/306 PASS。**AKB官方Blog直接公告2008年日産本社ギャラリー連動活動、免費入場及九人預定名單；一名同期後記的搜尋索引摘錄報作者在慈善拍賣途中抵達，原Note未能直開。拍賣價／人氣比較仍是單一觀眾觀感，主節目播出、容量、票務與逐人出演時序unknown。新增2來源／2主張／1團體事件／9共享2008題材；小嶋陽菜、高橋みなみ由7→8達到非強制歷代神8參考線；0身份／人年／日期事實。累計1,341／1,355／1,061／3,917／989／2,586；分母unknown；matrix 293／292／276 gap／16 partial／1 reference／0 full。research-only，runtime／存檔／replay／0.11未改；詳見[H304稿](docs/research/akb-2008-24hour-tv-nissan-gallery-charity-event-h304.md)。下一步：換一個不同題材查2008–2009的地域媒體／學業或輪班時間衝突／成員團體工作；先查重和核實原頁，不因5／8題材參考線硬湊人名。';

function insertBeforeFirstLine(name, startsWith, addition) {
  const text = read(name);
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(startsWith));
  if (index < 0) throw new Error(`${name}: insertion anchor not found: ${startsWith}`);
  if (lines.some((line) => line.startsWith(addition.slice(0, 24)))) throw new Error(`${name}: H304 already inserted.`);
  lines.splice(index, 0, addition);
  write(name, `${lines.join('\n')}`);
}

insertBeforeFirstLine('PROGRESS.md', '- [x] H303（2026-11-15）', progressLine);
insertBeforeFirstLine('TASKS.md', '- [x] H303（2026-11-15）', progressLine);

{
  const text = read('SOURCE_INVENTORY.md');
  if (text.includes('H304；S1341–S1342')) throw new Error('SOURCE_INVENTORY.md already has H304.');
  write('SOURCE_INVENTORY.md', `${sourceSection}${text}`);
}
{
  const text = read('CODEX_HANDOFF.md');
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- **最新批次：H303；'));
  if (index < 0) throw new Error('CODEX_HANDOFF.md H303 anchor not found.');
  lines[index] = handoffLine;
  write('CODEX_HANDOFF.md', lines.join('\n'));
}
{
  const text = read('DEBUG_HANDOFF.md');
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- **H303 research-only'));
  if (index < 0) throw new Error('DEBUG_HANDOFF.md H303 anchor not found.');
  lines[index] = '- **H304 research-only；指定研究validator 306/306 PASS。**AKB官方Blog公告2008-08-31「24時間テレビ」連動日産本社ギャラリーlive／慈善拍賣、免費入場與9名預定成員；同期個人後記僅能從搜尋索引讀到，報作者在拍賣途中抵達。沒有觀眾數、容量、逐人舞台時序或AKB場內live播出證據；拍賣價格／人氣聯想不作量化史實。新增2來源／2主張／1團體事件／9共享成員topic；0身份、人年、日期事實。總數1,341／1,355／1,061／3,917／989／2,586；matrix 293／292／276 gap／16 partial／1 reference／0 full；完整分母unknown。runtime／存檔／replay／0.11未改；詳見[H304稿](docs/research/akb-2008-24hour-tv-nissan-gallery-charity-event-h304.md)。';
  write('DEBUG_HANDOFF.md', lines.join('\n'));
}
{
  const text = read('README.md');
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  if (index < 0) throw new Error('README.md research-status line not found.');
  lines[index] = '> 研究狀態（2026-11-15）：R15累積1,341來源、1,355主張、1,061團體事件、3,917成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H304續查2005–2008早期活動及地域／生活階段線索；H304記錄「24時間テレビ」連動日産本社ギャラリー慈善活動，官方免費入場／九人預定名單與單一觀眾的索引摘錄分層保存，沒有容量、逐人時序或主節目播出證據。History matrix 293列（292檢查／276 gap／16 partial／1 reference／0 full）；H304後指定研究validator 306/306 PASS。相關材料research-only，runtime／存檔／replay／凍結0.11未改。';
  write('README.md', lines.join('\n'));
}

const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.research_validation_passed = 306;
summary.research_validation_failed = 0;
summary.research_validation_note = '306/306 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.latest_research_batch = 'H304';
summary.latest_batch = 'H304';
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({ filesUpdated: ['PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'output/r15-summary.json'], batch: 'H304', validator: '306/306 PASS' }, null, 2));
