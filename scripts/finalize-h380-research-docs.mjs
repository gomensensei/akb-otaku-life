import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const requiredReplace = (text, oldText, newText, label) => {
  if (!text.includes(oldText)) throw new Error(`Could not find ${label}.`);
  return text.replace(oldText, newText);
};

const newBatch = `### H380｜《AKB0じ59ふん!》官方觀眾協力公告原文直讀（2026-11-16）
- [x] 直接讀取既有S1508原文，更新C1537及預定事件，新增矩陣H380一列；新增0來源／主張／團體事件／成員候選／人年／身份／presence／日期證據。原文顯示2008-07-27 21:11:52發文，公告預定7月30日劇場收錄，列最多230人、免費、電郵申請／結果通知、核對身份及當日時間表。230是容量上限，並非申請人數；抽選結果、到場／完成拍攝及成員cast皆未知。總庫1,507來源／1,537主張／1,137團體事件／4,152成員候選；421身份／1,011已知來源人年（母數unknown）／2,695日期事實；矩陣368列／367 checks／350 gap／16 partial／2 reference-only／0 full；指定研究validator **386/386 PASS**。research-only，runtime／存檔／replay／凍結0.11不變。詳見[H380研究稿](docs/research/akb-2008-akb059-official-notice-direct-retrieval-h380.md)。
- [ ] H381：再查2008年7月30日預定收錄是否有可直讀的同期播出／完成記錄；沒有就保留未知並轉查另一個2008媒體或劇場入口。

`;

const updatedH379 = '- [x] H379新增S1507–S1508／C1536–C1537及group-only預定活動記錄與矩陣H379。初次收錄時原文不可讀，詳情依搜尋索引暫存；H380已直接讀到官方公告並更新S1508／C1537，不改事件數或成員資料。官方公告只證明預定日程，230名額不是報名母數；抽選／到場／完成／成員cast仍未知。矩陣H379 runtime gap；research-only。';
const topStatus = '### H380｜《AKB0じ59ふん!》官方觀眾協力公告原文直讀（2026-11-16）';

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  const firstHeadingEnd = text.indexOf('\n');
  if (firstHeadingEnd < 0) throw new Error(`No document heading in ${file}.`);
  if (!text.includes(topStatus)) text = `${text.slice(0, firstHeadingEnd + 1)}\n${newBatch}${text.slice(firstHeadingEnd + 1)}`;
  text = text.replace(/^- \[x\] H379已完成；下一項H380：核對可直讀的2008公開參與／媒體工作資料。$/gm, '- [x] H379已完成；H380原文核實亦已完成。');
  text = text.replace(/^- \[x\] 新增S1507–S1508／C1536–C1537／1筆group-only預定活動記錄及矩陣H379。.*$/gm, updatedH379);
  text = text.replace(/^- \[ \] H380：接續尋找能直讀的2008公開參與／媒體工作資料；優先補核H379原始文章或獨立同期完成記錄，未核前不升格選拔機率與成員presence。$/gm, '- [x] H380已完成：官方原文直讀與預定程序核實，實際完成及參與者仍未知。');
  text = text.replace(/^- \[ \] H379：延續2008年非重複成員工作與地域接觸研究；優先尋找官方／同期公開資料能支援、又可形成作息或媒體入口分支的題材，不把排程推成玩家實際觀看。$/gm, '- [x] H379後續原文核實已由H380完成；玩家接觸與活動結果仍無資料支持。');
  text = text.replace(/^- \[x\] H378已完成；三名一期生的共同主演作品、地域播送、深夜問答與2010關東重播均按來源分層入庫。下一項H379：延續2008年非重複工作／媒體入口研究。$/gm, '- [x] H378及H379後續核實已完成；目前續查H381。');
  if (file === 'README.md') {
    text = text.replace(/^> 研究狀態（2026-11-16，H379已整理）：.*$/m,
      '> 研究狀態（2026-11-16，H380已整理）：R15現有1,507來源／1,537主張／1,137團體事件／4,152成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣368列（367 checks／350 gap／16 partial／2 reference-only／0 full），指定研究驗證器386項通過。H375–H380均research-only；H380直接讀到《AKB0じ59ふん!》官方招募公告，確認的是免費參與邀請與預定日程，230為容量上限，沒有報名母數、抽選率、到場名單、完成證明或成員cast；runtime、舊存檔、replay及凍結0.11未改。');
  }
  write(file, text);
}

{
  let text = read('docs/research/akb-2005-2008-timeline.md');
  const row = text.split('\n').find((line) => line.startsWith('| 2008-07-28–30 |'));
  if (!row) throw new Error('H379 timeline row missing.');
  const replacement = '| 2008-07-27–30 | AKB48官方Blog於7月27日刊出《AKB0じ59ふん!》節目協力公告，預定7月30日劇場收錄；最多230名、免費、短期電郵申請與當日身份核對／日間時間表均已從原文直讀 | [AKB48 Official Blog原文](https://ameblo.jp/akihabara48/entry-10120758794.html)與[7月索引](https://ameblo.jp/akihabara48/archive-200807.html)；原頁時間顯示21:11:52，未明示時區 | 官方預定公告不證明拍攝完成、中選／到場人數或成員cast；230是容量上限，申請母數與抽選率未知。H380已核公告、runtime仍gap，未接玩法。詳見[H380研究稿](akb-2008-akb059-official-notice-direct-retrieval-h380.md) |';
  text = text.replace(row, replacement);
  write('docs/research/akb-2005-2008-timeline.md', text);
}

{
  let text = read('SOURCE_INVENTORY.md');
  const start = text.indexOf('## H379｜');
  const end = text.indexOf('## H378｜', start);
  if (start < 0 || end < 0) throw new Error('H379/H378 inventory boundaries missing.');
  const inventory = `## H380｜《AKB0じ59ふん!》官方招募公告原文直讀（既有S1508／C1537）
- [AKB48 Official Blog原文](https://ameblo.jp/akihabara48/entry-10120758794.html)：瀏覽器直接讀取；頁面顯示2008-07-27 21:11:52，未標示時區。公告列2008-07-30預定劇場收錄、最多230名免費協力、電郵申請／通知期限、身份確認及日間時段。是官方預告，不是完成或到場紀錄。
- 230是名額上限，非申請人數；抽選方式／率、實際中選與到場名單、拍攝完成及成員cast未知。H380更新S1508／C1537及既有事件，新增矩陣row；來源／主張／事件／成員資料新增數皆0。矩陣H380 runtime gap；指定研究validator **386/386 PASS**。詳見[H380研究稿](docs/research/akb-2008-akb059-official-notice-direct-retrieval-h380.md)。

## H379｜《AKB0じ59ふん!》劇場收錄觀眾協力招募（S1507–S1508／C1536–C1537）
- H379當時以官方月索引直讀及搜尋索引摘錄建立預定活動記錄；H380已直接讀取S1508原文，並更新詳細安排及來源狀態。索引與原文均不提供報名母數、中選率、參與者名單、實際完成或成員cast。
- 新增2來源／2主張／1筆group-only預定活動／0成員候選、人年、身份或日期事實。H379與H380為runtime gap；H380 validator **386/386 PASS**。見[H379研究稿](docs/research/akb-2008-akb059-viewer-filming-cooperation-h379.md)及[H380研究稿](docs/research/akb-2008-akb059-official-notice-direct-retrieval-h380.md)。

`;
  text = `${text.slice(0, start)}${inventory}${text.slice(end)}`;
  write('SOURCE_INVENTORY.md', text);
}

{
  let text = read('DEBUG_HANDOFF.md');
  const start = text.indexOf('## Current checkpoint — after H379');
  const end = text.indexOf('\n\n## Current checkpoint — after H376', start);
  if (start < 0 || end < 0) throw new Error('DEBUG_HANDOFF H379 checkpoint boundaries missing.');
  const block = `## Current checkpoint — after H380
- H380 directly retrieved the official 2008-07-27 AKB0じ59ふん! viewer-cooperation post in the browser UI; it states a planned 2008-07-30 theatre filming, a 230-person capacity, free participation, an email application/result window, ID check, and daytime schedule.
- This verifies the announcement, not actual filming, applicants, selections, attendance or member cast. No member candidate/year/identity/presence/date evidence or runtime record was added. H379–H380 remain research-only; save/replay and frozen v0.11 unchanged.
- Corpus: 1,507 sources / 1,537 claims / 1,137 group-event records / 4,152 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,695 date facts. Matrix 368 rows / 367 checks / 350 gaps / 16 partial / 2 reference-only / 0 full.
- Approved research validator: \`node scripts/validate-r15-research.mjs\` — 386 passed, 0 failed. This validates data integrity/frozen files, not runtime or playability. No build/game/browser/save/replay tests.
- Next H381: look for a directly readable contemporaneous broadcast/completion record; if none, retain outcome as unknown and move to another 2008 media/theatre entry point.
`;
  text = `${text.slice(0, start)}${block}${text.slice(end)}`;
  write('DEBUG_HANDOFF.md', text);
}

{
  const file = 'docs/research/akb-2008-akb059-official-notice-direct-retrieval-h380.md';
  let text = read(file);
  text = requiredReplace(text, '指定研究驗證器：`node scripts/validate-r15-research.mjs`，結果記錄於本批完成後更新。', '指定研究驗證器：`node scripts/validate-r15-research.mjs`，**386/386 PASS**。', 'H380 pending validator note');
  write(file, text);
}

console.log('H380 research notes, timeline, source inventory and handoffs finalized.');
