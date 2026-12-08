import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');

const batch = `### H382｜京都造形芸術大学校園活動的預定出演、席位申請與中選延期（2026-11-16）
- [x] 新增S1511–S1514／C1540–C1543、1筆group-only預定活動及矩陣H382。三篇AKB官方Blog分別直接確認150個校方預留席的電郵申請規則、8月3日預定15人出演名單，以及原定當日公布的中選結果延期至翌日下午；同期粉絲日記索引補出春秋座與14:00入場、14:30–15:30預定時段，單篇連結cache miss。150是預留席數，非申請母數；結果、名單、活動完成、實際cast及觀眾均未知。原文縮寫保留，沒有新增成員候選／人年／身份／presence。總庫1,512來源／1,543主張／1,139團體事件／4,152成員候選；421身份／1,011已知來源人年（分母unknown）／2,695日期事實；矩陣370列／369 checks／352 gap／16 partial／2 reference-only／0 full；指定研究validator **388/388 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H382研究稿](docs/research/akb-2008-kyoto-art-university-open-campus-event-h382.md)。
- [ ] H383：另查一條不重複的2008地方演出／劇場／媒體接觸入口；只記錄可追來源支持的預定／完成狀態與玩家接觸界線，無個人材料時採團體題材，不硬造名場面。

`;

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  const h381 = text.indexOf('### H381｜');
  if (h381 < 0) throw new Error(`H381 section missing in ${file}.`);
  if (!text.includes('### H382｜')) text = `${text.slice(0, h381)}${batch}${text.slice(h381)}`;
  text = text.replace(/^- \[ \] H382：繼續找2008年夏季其他可直讀的電視／劇場資料；只在有來源能連結時才把既定收錄與播出集數相連，否則保留分離並擴查其他入口。$/gm,
    '- [x] H382已完成：直讀校園活動申請、預定出演與結果延期公告；實際結果與演出仍未知。');
  if (file === 'README.md') {
    text = text.replace(/^> 研究狀態（2026-11-16，H381已整理）：.*$/m,
      '> 研究狀態（2026-11-16，H382已整理）：R15現有1,512來源／1,543主張／1,139團體事件／4,152成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣370列（369 checks／352 gap／16 partial／2 reference-only／0 full），指定研究驗證器388項通過。H380–H382均research-only；H382核對京都造形芸術大学校園活動官方入場申請、15名預定出演名單及中選公告延期，另有一篇粉絲日記索引列春秋座與預定時段。150席是校方預留數，不是申請母數；抽選結果、活動完成、實際出演與觀眾均未知。runtime、舊存檔、replay及凍結v0.11未改。');
  }
  write(file, text);
}

{
  let text = read('SOURCE_INVENTORY.md');
  const marker = '## H381｜';
  if (!text.includes('## H382｜')) {
    const index = text.indexOf(marker);
    if (index < 0) throw new Error('H381 source inventory marker missing.');
    const entry = `## H382｜京都造形芸術大学校園活動與中選延期（S1511–S1514／C1540–C1543）
- [官方追加入場公告](https://ameblo.jp/akihabara48/entry-10120621208.html)及[官方出演公告](https://ameblo.jp/akihabara48/entry-10120287798.html)直讀：8月3日京都造形芸術大学open campus活動、150個預留席的申請窗口／10人一郵件／每人一次，以及15人預定出演名單。150是預留席數，不是抽選母數；出演是計劃，不是實到名冊。
- [官方中選公告延期](https://ameblo.jp/akihabara48/entry-10121757544.html)直讀稱公布延至翌日下午；文章絕對日期及最終結果不可見。[同期粉絲日記索引](https://tubokura.hatenablog.com/archive/2008/07)列春秋座及預定時段，單篇文章連結cache miss，只作活動前日程。
- 新增4來源／4主張／1筆group-only預定活動／0成員候選、人年、身份、presence；矩陣H382 runtime gap，指定研究validator **388/388 PASS**。見[H382研究稿](docs/research/akb-2008-kyoto-art-university-open-campus-event-h382.md)。

`;
    text = `${text.slice(0, index)}${entry}${text.slice(index)}`;
  }
  write('SOURCE_INVENTORY.md', text);
}

{
  let text = read('docs/research/akb-2005-2008-timeline.md');
  const marker = '| 2008-08-04／11 |';
  if (!text.includes('| 2008-07-27／08-03 |')) {
    const index = text.indexOf(marker);
    if (index < 0) throw new Error('H381 timeline row missing.');
    const row = '| 2008-07-27／08-03 | AKB48官方Blog公告8月3日京都造形芸術大学オープンキャンパス活動及150席電郵申請，並公布15名預定出演；後續官方文章稱原定公布中選者延期至翌日下午。同期粉絲日記索引列春秋座及14:00開場、14:30–15:30活動預定時段 | [官方入場公告](https://ameblo.jp/akihabara48/entry-10120621208.html)、[官方預定出演](https://ameblo.jp/akihabara48/entry-10120287798.html)、[延期通知](https://ameblo.jp/akihabara48/entry-10121757544.html)、[粉絲日記索引](https://tubokura.hatenablog.com/archive/2008/07) | 150席是保留名額，不是抽選母數；原文部分出演者只寫姓氏。中選結果、活動完成、成員實到與觀眾未知。S1514單篇連結cache miss；H382 research-only runtime gap。詳見[研究稿](akb-2008-kyoto-art-university-open-campus-event-h382.md) |\n';
    text = `${text.slice(0, index)}${row}${text.slice(index)}`;
  }
  write('docs/research/akb-2005-2008-timeline.md', text);
}

{
  let text = read('DEBUG_HANDOFF.md');
  const start = text.indexOf('## Current checkpoint — after H381');
  const end = text.indexOf('\n\n## Current checkpoint — after H376', start);
  if (start < 0 || end < 0) throw new Error('H381 DEBUG_HANDOFF block missing.');
  const block = `## Current checkpoint — after H382
- H382 added three directly read official Kyoto campus posts: an updated 150-seat application route, a 15-person planned lineup (source abbreviations retained), and a relative-date postponement of the result announcement. A directly opened contemporary fan archive preview lists 春秋座 and a planned 14:30–15:30 slot; its individual post returned cache miss.
- The event remains scheduled-only. The 150 seats are not an applicant count; the winner list, exact delay-post date, actual event completion, member attendance, audience, and player exposure are unknown. No member event/year/presence candidate was added.
- Corpus: 1,512 sources / 1,543 claims / 1,139 group-event records / 4,152 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,695 date facts. Matrix 370 rows / 369 checks / 352 gaps / 16 partial / 2 reference-only / 0 full.
- Approved research validator: node scripts/validate-r15-research.mjs — 388 passed, 0 failed. Research-data/frozen-file integrity only; not playability. No build/game/browser/save/replay tests.
- Next H383: investigate a distinct 2008 regional live, theatre, or media-contact source; keep scheduled/completed access distinct and use group-level content when no individual evidence exists.
`;
  text = `${text.slice(0, start)}${block}${text.slice(end)}`;
  write('DEBUG_HANDOFF.md', text);
}

{
  const file = 'docs/research/akb-2008-kyoto-art-university-open-campus-event-h382.md';
  let text = read(file);
  text = text.replace('指定研究驗證器執行結果待記錄。', '指定研究驗證器 `node scripts/validate-r15-research.mjs` **388/388 PASS**；這只是資料完整性與凍結檔檢查，不是玩法驗收。');
  if (!text.includes('388/388 PASS') || !text.includes('未接入runtime')) throw new Error('H382 report final validation/runtime markers missing.');
  write(file, text);
}

console.log('H382 progress, source inventory, timeline and handoffs finalized.');
