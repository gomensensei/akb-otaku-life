import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
must(summary.latest_research_batch === 'H473' && validation.passed === 481 && validation.failed === 0, 'Refusing to finalize without H473 validation 481/481.');
must(validation.scope.includes('not simulation tests or browser playthrough'), 'Validator scope must remain explicit.');

const totals = '5來源／7主張／2團體事件／5名具名成員共享一項題材；新增1點狀人年、更新4人年、5筆日期證據、0新身份。累計2001來源／2098主張／1518群體事件／5346成員候選；421身份／1280已核點狀人年（完整分母unknown）／3545日期事實。矩陣461列／460 checks／443 gap／16 partial／2 reference-only／0 complete。';
const progress = [
  '## H473完成／已驗收（481/481）｜震災十周年「誰かのために」直播與劇場公演', '',
  '### 已完成',
  '- ' + totals,
  '- 分開2021-03-11 13:20六團線上配信與18:00 AKB48劇場售票公演；保留六團群體數字、14:46默哀、「掌が語ること」、劇場票價／110席／平台路徑。',
  '- 五名具名AKB48成員只共用一個2021公開團體題材；佐藤朱新增一個有來源的點狀人年，峯岸みなみ、横山由依、向井地美音、柏木由紀更新既有人年。',
  '- 官方預定30名／舞台最多8名與媒體報告實演30名分層；完整實演姓名unknown。官方頁2020年份誤植已標示並排除。',
  '',
  '### 證據／測試',
  '- node scripts/validate-r15-research.mjs：481/481 PASS、0 FAIL；含來源引用、成員年／日期索引、H473接受條件與凍結v0.11檔案雜湊檢查。',
  '- 備份：output/r15/backups/H473-2026-11-17-preapply；歷史驗收器相容修改另備份於output/r15/backups/H473-2026-11-17-validator-compat。',
  '- 本批research-only；runtime／存檔／replay／凍結v0.11未改，未作遊戲或瀏覽器實玩驗收。詳見[H473研究稿](docs/research/akb-2021-dareka-project-tenth-anniversary-h473.md)。',
  '',
  '### 未完成／缺漏',
  '- 劇場完整實演名單、110席中選／入場結果、公告誤植申請截止日的正確值、實際募款與捐款額、線上直播地區資格及現時回看狀態、個人粉絲收看情況均unknown。',
  '- 成員完整年度分母仍unknown；每年題材數為非強制研究參考線，沒有根據本批數字宣稱完成率。',
  '- 來源題材尚未接入runtime，也未作玩家流程驗收。',
  '',
  '### 風險／待決策',
  '- 災難紀念與成員個人回憶須保持自願、可略過；不得提供消費、受苦、披露個人創傷或到場的獎勵。無待用戶決策事項。',
  '',
  '### 下一步',
  '- 繼續查找2021年未重複的歌曲、地域、媒體或粉絲生活入口；只在具名工作有來源時新增成員列，否則使用團體題材或明示缺口。',
  '',
].join('\n');
const replacePrefix = (file, marker, replacement) => {
  const existing = read(file);
  const at = existing.indexOf(marker);
  must(at > 0, 'Could not locate prior H472 checkpoint in ' + file);
  write(file, replacement + '\n' + existing.slice(at));
};

replacePrefix('PROGRESS.md', '## H472', progress);
replacePrefix('TASKS.md', '## H472完成', [
  '## H473完成／已驗收（481/481）｜震災十周年「誰かのために」配信與劇場公演', '',
  '- [x] 以官方劇場公告、官方Chronicle及2021-03-12當時報道分開確認活動預告、群體完成與具名回憶。',
  '- [x] 分開13:20六團線上直播與18:00劇場公演；保留默哀、歌曲、席位／票價與回看條款。',
  '- [x] 5名具名成員共用1項題材；1新增點狀人年、4更新人年；不把預定30人寫成完整實演名單。',
  '- [x] node scripts/validate-r15-research.mjs：481/481 PASS、0 FAIL；凍結v0.11完整性檢查通過。',
  '- [x] 更新來源索引、事件／成員資料、驗收矩陣、進度與交接。',
  '- [ ] runtime、存檔、replay及玩家實玩未驗；本批不得標示為可玩。', '',
].join('\n'));
replacePrefix('README.md', '## Latest research checkpoint — H472', [
  '## Latest research checkpoint — H473 (validated 481/481)', '',
  'The 2021 March 11 tenth-anniversary online broadcast and the evening ticketed AKB48 Theater show are separate. Five named AKB48 member roles share one sensitive group topic. Official planned names and reported as-run totals remain distinct; the complete as-run roster and individual access remain unknown. Research-only; no runtime or save/replay changes.', '',
].join('\n'));
replacePrefix('RESEARCH_REPORT.md', '# H472研究進度', [
  '# H473研究摘要｜震災十周年「誰かのために」配信與劇場公演', '',
  totals + ' node scripts/validate-r15-research.mjs: 481/481 PASS, 0 FAIL (research-data and frozen-v0.11 integrity only; not gameplay). See [H473研究稿](docs/research/akb-2021-dareka-project-tenth-anniversary-h473.md).', '',
].join('\n'));
replacePrefix('CODEX_HANDOFF.md', '## Latest checkpoint — H472', [
  '## Latest checkpoint — H473 (validated 481/481)',
  '- Backup: output/r15/backups/H473-2026-11-17-preapply; validator compatibility backup: output/r15/backups/H473-2026-11-17-validator-compat.',
  '- H473 separates the 13:20 six-group memorial stream from the 18:00 ticketed AKB48 Theater show. Five named AKB48 member roles share one topic.',
  '- Keep the 30-member planned lineup and maximum eight stage members separate from the reported 30-person as-run total; the complete actual named cast is unknown. The official notice misprints 2020 in the application/result dates; do not use those dates.',
  '- node scripts/validate-r15-research.mjs: 481/481 PASS, 0 FAIL; research data and frozen v0.11 integrity only. No build, game or browser tests. Research-only; runtime/save/replay unchanged.',
  '- Next: continue with an unresearched 2021 song, regional, media or fan-life route; do not force individual highlights or treat this batch as playable.',
  '',
].join('\n'));
replacePrefix('DEBUG_HANDOFF.md', '## Current checkpoint — H472', [
  '## Current checkpoint — H473 (validated 481/481)',
  '- Backup: output/r15/backups/H473-2026-11-17-preapply; no runtime changes.',
  '- 13:20 online broadcast and 18:00 ticketed theater performance remain separate; preserve the 2020 date typo, planned/as-run cast boundary, optional sensitivity skip and all unknown access outcomes.',
  '- node scripts/validate-r15-research.mjs: 481/481 PASS, 0 FAIL. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  '',
].join('\n'));

let sourceIndex = read('SOURCE_INVENTORY.md');
must(sourceIndex.startsWith('## H473來源'), 'H473 source inventory header missing.');
sourceIndex = sourceIndex.replace('## H473來源｜震災十周年配信與劇場公演（AKB15-S1999–S2003）', '## H473來源｜震災十周年配信與劇場公演（已驗收481/481；AKB15-S1999–S2003）');
write('SOURCE_INVENTORY.md', sourceIndex);

let report = read('docs/research/akb-2021-dareka-project-tenth-anniversary-h473.md');
must(report.includes('狀態：research-only；未接入runtime，未作實玩驗收。'), 'H473 report status marker missing.');
report = report.replace('狀態：research-only；未接入runtime，未作實玩驗收。', '研究驗收：node scripts/validate-r15-research.mjs 481/481 PASS、0 FAIL；僅驗來源索引、矩陣與凍結v0.11，不代表遊戲實玩。資料總量：2001來源／2098主張／1518群體事件／5346成員候選；421身份／1280點狀人年（完整分母unknown）／3545日期；矩陣461/460/443 gap。\n\n研究狀態：research-only；未接入runtime，未作玩家流程驗收。');
write('docs/research/akb-2021-dareka-project-tenth-anniversary-h473.md', report);

summary.h473_validation_passed = 481;
summary.h473_validation_failed = 0;
summary.h473_validated = true;
summary.research_validation_note = '481/481 PASS after H473; research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 481, failed: 0, artifact: 'output/r15/research-validation.json' };
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ batch: 'H473', validation: '481/481 PASS', sources: 2001, claims: 2098, groupEvents: 1518, memberCandidates: 5346, knownPointYears: 1280, pointYearDenominator: null, dateFacts: 3545, matrix: '461/460/443 gap', researchOnly: true, runtimeChanged: false }, null, 2));
