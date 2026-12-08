import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = [
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md',
  'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2005-2008-timeline.md',
];
const backupDir = resolve(root, 'output/r15/backups/H386-2026-11-16');
mkdirSync(backupDir, { recursive: true });
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
for (const file of files) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H386 documentation missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const summary = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
need(summary.latest_research_batch === 'H386' && summary.sources === 1525 && summary.claims === 1557
  && summary.group_events === 1146 && summary.member_event_candidates === 4163
  && summary.member_date_evidence_facts === 2706 && matrix.counts.rows === 374
  && matrix.counts.checks === 373 && matrix.counts.gap === 356,
  'H386 summary/matrix counts differ from validated research data.');

const reportPath = 'docs/research/akb-2008-entama-store-clerks-and-oogoe-udx-live-h386.md';
let report = read(reportPath);
need(report.includes('抽選率未知') && report.includes('未接入runtime') && report.includes('並非獨立見證'), 'H386 report must preserve event uncertainty and runtime status.');
report = report.replace('# H386 report pending finalized validation.\n', '');
write(reportPath, report);

const h386Heading = '### H386｜秋葉原エンタまつり：一日店員與《大声ダイヤモンド》UDX現場記錄（2026-11-16）';
const compact = `- [x] 新增S1524–S1527／C1553–C1557、2筆group event、9筆共用成員工作候選及9筆10月25日日期presence。ASCII同期報道把UDX Special Live排於16:00–17:00；兩篇Note遷移日記保留2008原始時間戳，提供同一作者的10月18日店舖路線及10月25日到場／歌曲段落名單，並非獨立見證。九人只計一個共用《大声ダイヤモンド》段落topic，非全場名單；店舖官方公告、完整名冊、500日圓消費規則、入場抽選率與中選結果未知。2008年度題材數：篠田麻里子7→8、柏木由紀7→8、指原莉乃4→5；只更新來源索引，非完整人年覆蓋或強制目標。總庫1,525來源／1,557主張／1,146團體記錄／4,163成員候選；421身份／1,011已知人年列（完整分母unknown）／2,706日期證據；矩陣374列／373 checks／356 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **392/392 PASS**。research-only，未接runtime，不改存檔／replay／凍結v0.11。詳見[H386研究稿](docs/research/akb-2008-entama-store-clerks-and-oogoe-udx-live-h386.md)。`;
const nextTodo = '- [ ] H387：挑選另一條未重複的2008年媒體、成員公開工作或生活接觸入口；先直接核對來源、日期與地域條件，再把有證據邊界的不同人生路徑寫入研究稿，未獲官方機制前不造票務／抽選玩法。';

for (const file of ['TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  if (!text.includes(h386Heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Could not locate a title in ${file}.`);
    text = `${lines[0]}\n\n${h386Heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace(/^- \[ \] H386：.*$/m, nextTodo);
  write(file, text);
}

let progress = read('PROGRESS.md');
const progressSection = `${h386Heading}
- **已完成**：新增4來源、5主張、2團體活動記錄；《大声ダイヤモンド》歌曲段落中的九名成員各獲一筆共用公開工作候選與日期證據，沒有新增身份或人年列。更新H386研究稿、驗收矩陣、來源清單及2005–2008年表；舊批次驗收已改為容許新批次延伸。
- **證據／測試**：ASCII同期預告直讀；兩篇Note遷移頁直讀且保留2008原時間戳；tubokura只由搜尋索引取得。唯一指定指令 node scripts/validate-r15-research.mjs：392 passed、0 failed。這是資料一致性／凍結版本檢查，不是遊戲實玩。
- **未完成／缺漏**：10月18日主辦方原公告、店舖及參與者完整名冊、UDX正式票務規則與抽選率、完整演出名單、地區玩家實際接觸均未知；1,011個來源人年列不是完整分母。H386仍是research-only，未接runtime。
- **風險／待決策**：10月18日500日圓抽選券規則只見於單一粉絲記錄；除非找到主辦資料，不應變成確定遊戲規則。歌曲段落九人名單只來自單一到場報告，不能代表整場cast或普遍觀眾反應。沒有需負責人決策的阻塞項。
- **下一步**：H387另查未重複的2008媒體、成員工作或生活接觸題材；來源與日期先核，玩法保持研究草案直到runtime驗收。
`;
if (!progress.includes(h386Heading)) {
  const progressLines = progress.split(/\r?\n/);
  need(progressLines[0]?.startsWith('#'), 'Could not locate PROGRESS.md title.');
  progress = `${progressLines[0]}\n\n${progressSection}\n${compact}\n\n${progressLines.slice(1).join('\n')}`;
}
progress = progress.replace(/^- \[ \] H386：.*$/m, nextTodo);
write('PROGRESS.md', progress);

let debug = read('DEBUG_HANDOFF.md');
const checkpoint = `## Current checkpoint — after H386
- H386 directly reads ASCII’s contemporary schedule for the October 25, 2008 UDX 「大声ダイヤモンド」 live and two Note migration pages preserving original 2008 timestamps. The two diary pages belong to the same author; the 10/25 report names nine members only in one song segment. The 10/18 store-event title/task examples rely partly on a fan-calendar search excerpt; organizer notice and complete shop/cast list are not retrieved.
- Added 4 sources / 5 claims / 2 group records / 9 shared member candidates / 9 exact-date facts. No new identities or member-year rows. Coverage updates nine existing 2008 rows; 篠田麻里子 and 柏木由紀 move 7→8, 指原莉乃 4→5. Full member-year denominator remains unknown.
- Counts: 1,525 sources / 1,557 claims / 1,146 group records / 4,163 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,706 date facts. Matrix 374 rows / 373 checks / 356 gaps / 16 partial / 2 reference-only / 0 full.
- Approved validator: node scripts/validate-r15-research.mjs — 392 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. Runtime, old saves, replay and frozen v0.11 remain unchanged.
- Exact store purchase/lottery terms, UDX odds, full live cast and independent crowd record remain unknown. Next H387: investigate a different, non-duplicate 2008 media/member-work or player-contact route and preserve evidence limits.
`;
if (!debug.includes('## Current checkpoint — after H386')) {
  const start = debug.indexOf('## Current checkpoint — after H385');
  const end = debug.indexOf('## Current checkpoint — after H376', start + 1);
  need(start >= 0 && end > start, 'H385 current DEBUG_HANDOFF checkpoint not found.');
  debug = `${debug.slice(0, start)}${checkpoint}\n${debug.slice(end)}`;
  write('DEBUG_HANDOFF.md', debug);
}

let readme = read('README.md');
const overview = '> 研究狀態（2026-11-16，H386已整理）：R15有1,525來源／1,557主張／1,146團體事件／4,163成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,706筆日期證據。歷史互動矩陣374列（373 checks／356 gap／16 partial／2 reference-only／0 full），指定研究驗證器392項通過。H386記錄秋葉原店舖活動與《大声ダイヤモンド》UDX現場；九名被一位粉絲明列於歌曲段落的成員共用一題，票務條文及完整cast未知。research-only，未接runtime；舊存檔、replay及凍結v0.11不變。';
readme = readme.replace(/^> 研究狀態（2026-11-16，H385已整理）：.*$/m, overview);
need(readme.includes('H386已整理'), 'README research overview was not updated from H385.');
write('README.md', readme);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `
## H386｜秋葉原エンタまつり：店舖活動與《大声ダイヤモンド》UDX Live（S1524–S1527／C1553–C1557）
- [ASCII.jp同期報道](https://ascii.jp/elem/000/000/181/181246/)直讀，刊於2008-10-18 20:23，列10月25日16:00–17:00 AKIBA_SQUARE Special Live；它是預定表，不列實到cast。
- [10月18日現場記錄](https://note.com/akb48_party/n/n7e2a31fb172d)及[10月25日UDX記錄](https://note.com/akb48_party/n/n643f6736c859)為兩篇Note遷移頁，均直讀且保留原2008時間戳。它們來自同一作者：前篇是店舖路線與原文簡稱，後篇是到場報告及《大声ダイヤモンド》段落九名全名；不得當作獨立見證、完整cast或正式票務條文。
- [tubokura AKB48索引](https://tubokura.hatenablog.com/archive/category/AKB48)只讀到搜尋索引摘錄，直開cache miss；只作店舖活動名稱／工作例子的發現線索，不是官方公告。
- 新增4來源／5主張／2團體記錄／9筆共享成員工作候選／9筆日期presence；未新增identity／人年。正式抽選規則與中選率、完整店舖與演出名單未知。指定validator **392/392 PASS**；H386 runtime gap，未接入實玩、存檔或replay。
`;
if (!inventory.includes('## H386｜')) {
  inventory = inventory.replace('# R15 Source Inventory', `# R15 Source Inventory\n${inventoryBlock}`);
  write('SOURCE_INVENTORY.md', inventory);
}

let timeline = read('docs/research/akb-2005-2008-timeline.md');
timeline = timeline.split(/\r?\n/).filter((line) => !line.startsWith('| 2008-10-18／10-25／10-26 |')).join('\n');
const anchor = '| 2008-10-26 |';
need(timeline.includes(anchor), 'H386 October timeline insertion point missing.');
const timelineRow = '| 2008-10-18／10-25／10-26 | 同期ASCII報道把「大声ダイヤモンド」発売記念 Special Live@UDX排於10月25日16:00–17:00；一位粉絲在10月26日遷移網誌回報前日到場，明列九人在歌曲段落中演出。另一篇同作者10月18日記錄秋葉原店舖活動及部分簡稱。 | [ASCII同期報道](https://ascii.jp/elem/000/000/181/181246/)、[10月18日記錄](https://note.com/akb48_party/n/n7e2a31fb172d)、[10月25日記錄](https://note.com/akb48_party/n/n643f6736c859)、[tubokura索引](https://tubokura.hatenablog.com/archive/category/AKB48) | 兩篇日記同作者；店舖企劃官方通知與完整cast未核，抽選規則／概率未知。九人名單只屬單一目擊者所列歌曲段落，不能當全場名冊。H386新增一個共享topic給九人及9筆日期證據；成員身份總數、人年列不變。全部研究-only，見[H386研究稿](akb-2008-entama-store-clerks-and-oogoe-udx-live-h386.md)。 |\n';
timeline = timeline.replace(anchor, `${timelineRow}${anchor}`);
write('docs/research/akb-2005-2008-timeline.md', timeline);

console.log(JSON.stringify({ batch: 'H386', updatedDocumentationFiles: files.length,
  counts: { sources: summary.sources, claims: summary.claims, groupEvents: summary.group_events,
    memberCandidates: summary.member_event_candidates, identities: summary.unique_member_identity_records,
    knownMemberYears: summary.known_verified_member_year_records, dateFacts: summary.member_date_evidence_facts,
    matrix: matrix.counts, validation: summary.research_validation_note }, backupDirectory: backupDir }, null, 2));
