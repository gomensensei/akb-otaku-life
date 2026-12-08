import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const newBatch = `### H381｜《AKB0じ59ふん!》2008年8月播出時段與地域留言（2026-11-16）
- [x] 重用既有S1348（ORICON），新增S1510／C1538–C1539、1筆group-only排程／地域接觸研究記錄及矩陣H381。ORICON直接列8月4日25:49–26:19與8月11日24:59–25:29；同期一篇粉絲網誌原頁404，搜尋索引僅保留一名作者稱關西看不到節目並徵求報告。此留言不是地域電視台名單，亦沒有證明觀眾收看或July 30收錄對應到任一集。全庫1,508來源／1,539主張／1,138團體事件／4,152成員候選；421身份／1,011已知來源人年（分母unknown）／2,695日期事實；矩陣369列／368 checks／351 gap／16 partial／2 reference-only／0 full；指定研究validator **387/387 PASS**。0成員候選／人年／身份／presence；research-only，runtime／存檔／replay／凍結0.11不變。見[H381研究稿](docs/research/akb-2008-akb059-august-broadcast-and-regional-fan-access-h381.md)。
- [ ] H382：繼續找2008年夏季其他可直讀的電視／劇場資料；只在有來源能連結時才把既定收錄與播出集數相連，否則保留分離並擴查其他入口。

`;

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  const h380 = text.indexOf('### H380｜');
  if (h380 < 0) throw new Error(`H380 section missing in ${file}.`);
  if (!text.includes('### H381｜')) text = `${text.slice(0, h380)}${newBatch}${text.slice(h380)}`;
  text = text.replace(/^- \[ \] H381：再查2008年7月30日預定收錄是否有可直讀的同期播出／完成記錄；沒有就保留未知並轉查另一個2008媒體或劇場入口。$/gm,
    '- [x] H381已完成：找到同期排程與一名粉絲地域接觸索引留言；未建立收錄與播出關係。');
  text = text.replace(/^- \[x\] H380原文核實亦已完成。$/gm, '- [x] H380原文核實及H381地域排程調查已完成。');
  if (file === 'README.md') {
    text = text.replace(/^> 研究狀態（2026-11-16，H380已整理）：.*$/m,
      '> 研究狀態（2026-11-16，H381已整理）：R15現有1,508來源／1,539主張／1,138團體事件／4,152成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣369列（368 checks／351 gap／16 partial／2 reference-only／0 full），指定研究驗證器387項通過。H375–H381均research-only；H380直讀官方《AKB0じ59ふん!》招募公告，H381另整理兩個ORICON夜間播出時段及一名關西觀眾的搜尋索引留言。粉絲原頁未能讀取，留言不能代表全關西；沒有證據連結7月30日收錄至8月4／11任何一集。runtime、舊存檔、replay及凍結0.11未改。');
  }
  write(file, text);
}

{
  let text = read('docs/research/akb-2005-2008-timeline.md');
  const marker = '| 2008-07-27–30 |';
  if (!text.includes('| 2008-08-04／11 |')) {
    const index = text.indexOf(marker);
    if (index < 0) throw new Error('H380 timeline marker missing.');
    const row = '| 2008-08-04／11 | ORICON TV出演情報列《AKB0じ59ふん!》兩個日本テレビ系列時段；8月5日一名關西粉絲網誌搜尋索引稱作者所在地沒有播出並請求節目報告 | [ORICON TV出演情報](https://www.oricon.co.jp/prof/385015/tv/p/59/)直接讀取；[關西觀眾網誌日期索引](https://route207.net/blog_tv/archives/date/2008/08/05)原頁404，僅有搜尋索引文字 | 排程不證明實播與區域接收；粉絲說法只代表單一作者，不能推為整個關西。沒有資料將7月30日劇場收錄連至8月4／11集。H381為research-only，runtime gap。詳見[H381研究稿](akb-2008-akb059-august-broadcast-and-regional-fan-access-h381.md) |\n';
    text = `${text.slice(0, index)}${row}${text.slice(index)}`;
  }
  write('docs/research/akb-2005-2008-timeline.md', text);
}

{
  let text = read('SOURCE_INVENTORY.md');
  const marker = '## H380｜';
  if (!text.includes('## H381｜')) {
    const index = text.indexOf(marker);
    if (index < 0) throw new Error('H380 source inventory marker missing.');
    const block = `## H381｜《AKB0じ59ふん!》2008年8月節目時段與單一地域留言（S1348／S1510／C1538–C1539）
- [ORICON TV出演情報](https://www.oricon.co.jp/prof/385015/tv/p/59/)直接讀取同一既有來源S1348，列2008-08-04 25:49–26:19及8月11日24:59–25:29。這是時段資料，不是完整實播或地域台網清單。
- [Mamire Scenes on TV 関西版](https://route207.net/blog_tv/archives/date/2008/08/05)搜尋索引保留一位作者稱關西未播並徵求報告；頁面本次直接瀏覽回傳404。僅作個人來源線索，不推成地域規則，也不連結到7月30日收錄。
- 重用1來源、新增1來源／2主張／1筆group-only研究事件／0成員候選及人年；矩陣H381 runtime gap，指定研究validator **387/387 PASS**。詳見[H381研究稿](docs/research/akb-2008-akb059-august-broadcast-and-regional-fan-access-h381.md)。

`;
    text = `${text.slice(0, index)}${block}${text.slice(index)}`;
  }
  write('SOURCE_INVENTORY.md', text);
}

{
  let text = read('DEBUG_HANDOFF.md');
  const start = text.indexOf('## Current checkpoint — after H380');
  const end = text.indexOf('\n\n## Current checkpoint — after H376', start);
  if (start < 0 || end < 0) throw new Error('H380 DEBUG_HANDOFF block missing.');
  const block = `## Current checkpoint — after H381
- H380 directly retrieved the official AKB0じ59ふん! viewer-cooperation notice; planned terms are verified, but application count, winners, attendance, filming completion and member cast remain unknown.
- H381 reused ORICON source S1348 for directly read 2008-08-04 and 2008-08-11 schedule rows, plus added a single fan-blog indexed regional note whose original page returned 404. Do not generalize the note or link the July 30 filming to either broadcast date.
- Corpus: 1,508 sources / 1,539 claims / 1,138 group-event records / 4,152 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,695 date facts. Matrix 369 rows / 368 checks / 351 gaps / 16 partial / 2 reference-only / 0 full.
- Approved research validator: \`node scripts/validate-r15-research.mjs\` — 387 passed, 0 failed. Research data/frozen-file integrity only; not playability. No build/game/browser/save/replay tests.
- Next H382: continue 2008 summer TV/theatre research; connect the July 30 filming to a particular episode only if a source explicitly supports it.
`;
  text = `${text.slice(0, start)}${block}${text.slice(end)}`;
  write('DEBUG_HANDOFF.md', text);
}

{
  const file = 'docs/research/akb-2008-akb059-august-broadcast-and-regional-fan-access-h381.md';
  let text = read(file);
  const old = '- H381 runtime status仍為gap，partial mechanism未驗證。研究驗證器完成後在交接中記錄結果；不改runtime、存檔、replay或凍結0.11。';
  const replacement = '- H381 runtime status仍為gap，partial mechanism未驗證。指定研究驗證器 `node scripts/validate-r15-research.mjs` **387/387 PASS**；此結果不是玩法驗收。不改runtime、存檔、replay或凍結0.11。';
  if (!text.includes(old)) throw new Error('H381 report pending validator line missing.');
  write(file, text.replace(old, replacement));
}

console.log('H381 research report, timeline, source inventory and handoffs finalized.');
