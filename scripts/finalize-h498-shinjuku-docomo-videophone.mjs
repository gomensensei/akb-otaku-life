import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const h498 = validation.checks.find((row) => row.name.startsWith('H498 '));
must(summary.latest_research_batch === 'H498' && validation.passed === 505 && validation.failed === 0 && h498?.status === 'PASS', 'H498 needs the full 505/505 research validation pass before finalizing.');
must(summary.sources === 2058 && summary.claims === 2170 && summary.group_event_research_rows === 1545 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 485 && summary.history_matrix_gaps === 467, 'H498 summary counters do not match the validated batch.');

Object.assign(summary, {
  h498_validated: true,
  h498_validation_passed: validation.passed,
  h498_validation_failed: validation.failed,
  h498_validation_scope: validation.scope,
  h498_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '505/505 PASS after H498; research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, phone service or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H498 adds official reporting for the Shinjuku DoCoMo event and a temporary FOMA video-message offer, plus one contemporary attendee record available only as a search excerpt to anchor Feb. 11. Adds two group-only events and no member/year/date-presence facts; event access, call fees, device eligibility and call outcomes remain unknown.',
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
put('output/r15-summary.json', summary);

const status = `## H498｜新宿DoCoMo活動與FOMA電視電話留言互動（研究驗收505/505 PASS）

- 新增3份來源／3項主張、2個group-only事件及1筆矩陣缺口。兩頁AKB48 Official Blog直接開啟：官方預告新宿高島屋タイムズスクエア活動（預計21人、11:00–19:00、分批時段約12:00–17:00、其後預告19:00劇場公演）；另一篇官方帖稱活動當日已舉行，並宣布FOMA視像電話企劃開始至3月底，未接聽時可播放影片留言並供來電者留影片。官方正文未顯示文章發文時間；2006-02-11日期由一篇同期粉絲日記索引摘錄定位，原頁HTTP 502，故只當單一個人記錄。
- 電話費、來電裝置／電訊商資格、服務時段、能否指定成員、接通率、實際觀看時間及回覆皆unknown。官方作者所稱「很多人」不換算人數；預告21人不當出席名單。新增0成員候選／人年／身份／日期presence；索引合計2058來源／2170主張／1545群體事件／5399成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣485列／484 checks／467 gaps。
- [H498研究稿](docs/research/akb-2006-shinjuku-docomo-videophone-h498.md)分出新宿活動、遠端手機路線與有限期留言備援，提出學生、遠方居住者、輪班者和照顧責任者的不同故事條件；這些是玩家設計草案，尚非runtime玩法。runtime、存檔、replay、凍結v0.11均未改。
- 僅執行指定驗收器node scripts/validate-r15-research.mjs：505/505 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表電話服務、玩法或瀏覽器實測；未跑build／game／browser tests。
- 下一步：沿2006年2月至3月找可直接追溯的同期地方活動及季節互動；保持官方預告、官方事後敘述及單一粉絲回憶分層，不把無名預告名額轉為個人出席。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H497｜')) write(path, status + text);
  else must(text.startsWith('## H498｜') && text.includes('[H498研究稿]'), `${path} is missing the H498 checkpoint.`);
}

const codexCheckpoint = `## Latest checkpoint — H498 (research validator 505/505 PASS)

H498 adds the official 2006 Shinjuku Takashimaya DoCoMo schedule and same-day report of a temporary FOMA member videophone/video-message offer through March-end. The official Ameba pages were directly opened, but the retrieved body does not expose posting timestamps; an individual contemporaneous fan page search excerpt dates the event Feb. 11 and describes using an on-site FOMA phone, while the original page returned HTTP 502. No fee, caller eligibility, compatible devices, hours, selected-member path, call success, response, full cast or crowd count is established. Two group-only events and one matrix gap; zero member candidates, identities, years or date-presence facts. Totals: 2058 sources / 2170 claims / 1545 group events / 5399 member candidates; 421 identities / 1298 known source-backed member-years (complete denominator unknown) / 3612 date facts; history ledger 485 rows / 484 checks / 467 gaps.

- Report: docs/research/akb-2006-shinjuku-docomo-videophone-h498.md
- Backup: output/r15/backups/H498-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 505/505 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged; no gameplay verified.

`;
const debugCheckpoint = `## Current checkpoint — H498 (research validator 505/505 PASS)

H498 records a scheduled and later officially reported 2006 Shinjuku DoCoMo promotion event plus the temporary FOMA video-message offer. Official posts are direct-opened but have no visible page-body timestamp; Feb. 11 is anchored by one search-index-only attendee account whose original page returned HTTP 502. Access terms, charges, device eligibility and personal responses remain unknown. Two group-only events, no member/year/date-presence additions; runtime/save/replay/frozen v0.11 unchanged. Research validator 505/505 PASS, not a game or browser test.

`;
for (const [path, checkpoint, latest] of [
  ['CODEX_HANDOFF.md', codexCheckpoint, '## Latest checkpoint — H498'],
  ['DEBUG_HANDOFF.md', debugCheckpoint, '## Current checkpoint — H498'],
  ['README.md', '## Latest research checkpoint — H498 (validator 505/505 PASS)\n\nH498 records the official Shinjuku DoCoMo schedule and same-day FOMA video-message campaign report, plus one indexed-only contemporary fan account for the Feb. 11 date. Two group-only events; no member/year/date-presence additions. Fees, user eligibility and call outcomes remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H498 report](docs/research/akb-2006-shinjuku-docomo-videophone-h498.md).\n\n', '## Latest research checkpoint — H498'],
]) {
  const text = read(path);
  if (text.startsWith(latest)) must(text.includes('H498') && text.includes('505/505'), `${path} H498 checkpoint is incomplete.`);
  else write(path, checkpoint + text);
}

const reportSummary = `# H498研究摘要｜新宿DoCoMo活動與FOMA電視電話留言企劃

新增3來源、3主張、2個group-only事件及1項研究矩陣缺口。官方預告與官方當日報告都直接開啟；官方文章頁面正文未顯示日期時間，同期粉絲頁索引摘錄把活動日指向2006-02-11，原文HTTP 502。官方稱FOMA電視電話企劃延續至3月底，留言備援與觀看承諾只按官方原意記錄；服務條款、電話費、使用資格、接通與回覆皆unknown。新增0成員候選／身份／人年／日期presence。2058來源／2170主張／1545群體事件／5399成員候選；421身份／1298已知人年（完整分母unknown）／3612日期事實；矩陣485列／484 checks／467 gap。指定研究驗收505/505 PASS，只驗研究資料與凍結v0.11完整性，不代表玩法已實裝。詳見[H498](docs/research/akb-2006-shinjuku-docomo-videophone-h498.md)。

`;
for (const path of ['RESEARCH_REPORT.md']) {
  const text = read(path);
  if (text.startsWith('# H497研究摘要')) write(path, reportSummary + text);
  else must(text.startsWith('# H498研究摘要'), `${path} H498 report summary missing.`);
}

const inventory = `## H498新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2058 | AKB48 Official Blog，〈明日のイベント！〉 | https://ameblo.jp/akihabara48/entry-10008943313.html | A；直接讀取官方預告，新宿DoCoMo活動時窗及翌晚劇場安排；正文使用「明日」，未取回精確發文時間，不作票務／完成／人數證明。 |
| AKB15-S2059 | AKB48 Official Blog，〈タイムズスクエア〉 | https://ameblo.jp/akihabara48/entry-10008983228.html | A；直接讀取官方活動回報及FOMA電話留言企劃，稱活動當日已舉行、留言企劃開始至3月底；沒有電話費、用戶資格、完整時段、回覆或成功率資料。 |
| AKB15-S2060 | T’s Cafe，〈2006年02月11日〉DoCoMoイベント参加記 | https://blog.livedoor.jp/tyny228/?p=42 | C；單一同期粉絲到場及FOMA電話經驗，只見搜尋索引摘錄，原頁HTTP 502；不外推至全體觀眾或官方接入規則。 |

`;
const inventoryText = read('SOURCE_INVENTORY.md');
if (inventoryText.startsWith('## H497新增來源')) write('SOURCE_INVENTORY.md', inventory + inventoryText);
else must(inventoryText.startsWith('## H498新增來源'), 'SOURCE_INVENTORY.md H498 source block missing.');

let qa = read('docs/qa/history-interactions.md');
must(qa.includes('484列／483項檢查／466項研究缺口') && qa.includes('H487–H497'), 'QA matrix H497 baseline wording changed.');
qa = qa.replace('484列／483項檢查／466項研究缺口', '485列／484項檢查／467項研究缺口');
qa = qa.replace('H487–H497', 'H487–H498');
const oldLink = '[H497お台場粉絲攝影回顧](../research/akb-2006-odaiba-photo-retrospective-h497.md)屬研究／創作草案';
must(qa.includes(oldLink), 'QA matrix H497 design link missing.');
qa = qa.replace(oldLink, `${oldLink}、[H498新宿DoCoMo與FOMA視像電話](../research/akb-2006-shinjuku-docomo-videophone-h498.md)屬研究／創作草案`);
write('docs/qa/history-interactions.md', qa);

console.log(JSON.stringify({ batch: 'H498', validated: validation.passed, failed: validation.failed, scope: validation.scope, totals: { sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows, memberCandidates: summary.member_event_candidates, historyMatrix: summary.current_history_matrix }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md', 'docs/qa/history-interactions.md'] }, null, 2));
