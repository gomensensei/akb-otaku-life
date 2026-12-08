import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const files = {
  report505: 'docs/research/akb-2006-densha-otoko-extra-casting-h505.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md',
  inventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  qa: 'docs/qa/history-interactions.md', summary: 'output/r15-summary.json',
};
const backupDir = 'output/r15/backups/H506-2026-11-18-prefinalize';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const path of Object.values(files)) {
    const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}
const summary = json(files.summary);
const validation = json('output/r15/research-validation.json');
must(summary.latest_research_batch === 'H506' && validation.passed === 513 && validation.failed === 0, 'H506 research validator must pass 513/513 before finalizing current-status documents.');

const checkpointZh = `## H506｜《電車男》拍攝完成、延時與劇場招待券（研究驗收513/513 PASS）\n\n- 直接開啟1份AKB48 Official Blog〈撮影終了〉及2006年5月月檔，新增1項主張、更新H505既有群體事件、同步更新2筆未計數成員候選，並新增1項矩陣缺口。官方稱拍攝已結束，參與臨演自07:30到場，原訂16:00結束但實際延誤。\n- 當日到場者獲6月1–30日劇場公演招待券作歉意；由第21位起入場，翌日起到劇場預約，每場最多5名，超額申請同日則抽選，並可填多個希望日期。實際結束時間、臨演人數、券使用／抽選結果unknown。H505的5月26日與H506公告日期配對根據同月月檔及相同07:30／16:00安排；H506正文自身只寫「本日」，刊登日仍unknown。\n- H506未點名高橋みなみ或中西里菜，兩人仍為預定工作候選，不計人年topic或日期presence。沒有另建重複拍攝事件。索引合計2067來源／2180主張／1553群體事件／5401成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期事實；矩陣493列／492 checks／475 gaps。\n- [H506研究稿](docs/research/akb-2006-densha-otoko-shoot-followup-h506.md)提出拍攝延時與多日期招待券抽選的虛構玩家路線，仍未接入runtime。凍結v0.11、存檔與replay未改。\n- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：513/513 PASS、0 FAIL；只驗研究資料與凍結版本完整性，不代表玩家實玩或招待券確實使用。未跑build／game／browser tests。\n\n`;
const checkpointEn = `## Latest research checkpoint — H506 (validator 513/513 PASS)\n\nH506 directly opens the official May 2006 follow-up to the Densha Otoko theater shoot. It confirms the group shoot finished after its planned 16:00 end and records a June 1–30 theater invitation voucher for those present: entry from position 21, reservation at the theater from the next day, five invitees per show, and a same-date lottery when requests exceed five. Actual finish time, extra headcount, voucher use and member attendance remain unknown. The post itself says 本日 with no visible day; it is matched to H505’s May 26 schedule from the shared May archive and identical 07:30/16:00 details. The notice names no members, so 高橋みなみ and 中西里菜 remain uncounted scheduled candidates. H506 updates the existing group event rather than duplicating it; runtime/save/replay/frozen v0.11 unchanged. Validator 513/513 PASS, not a gameplay test. See [H506 report](docs/research/akb-2006-densha-otoko-shoot-followup-h506.md).\n\n`;
const inventorySection = `## H506新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2069 | AKB48 Official Blog，〈撮影終了〉 | https://ameblo.jp/akihabara48/entry-10012903106.html | A；直接開啟2006年5月官方拍攝完成後續及月檔，確認團體拍攝完成、早上07:30到場、晚於原定16:00結束，並公告6月招待券、每場5人、同日超額抽選及預約規則。正文無精確日期；與H505同一活動為時程配對推論。成員名單、實際延誤時長、臨演人數及券使用結果unknown。 |\n\n`;
const summaryZh = `# H506研究摘要｜《電車男》拍攝完成與劇場招待券規則\n\n新增1份官方來源及1項主張；更新H505既有群體事件和2筆未計數成員候選，新增1項矩陣研究缺口。官方後續稱拍攝完成、臨演自07:30到場、原定16:00但延誤；到場者獲6月1–30日劇場招待券，無抽選號碼、由第21位起入場，翌日起到劇場預約，每場最多5名，同日超額者抽選並可填多日。正文只寫「本日」且無刊登timestamp；與H505排程依同月檔案及重複時程配對，不把推論當作文章日期。未證明實際結束時間、臨演數、券使用結果或高橋みなみ／中西里菜實際出席。成員候選5401不變；已知人年1298、分母unknown；日期presence 3612。矩陣493列／492 checks／475 gap。驗收513/513 PASS，研究資料完整性檢查不等於runtime／遊戲驗收。詳見[H506](docs/research/akb-2006-densha-otoko-shoot-followup-h506.md)。\n\n`;

const prependOnce = (path, text, marker) => { const current = read(path); if (!current.includes(marker)) write(path, text + current); };
prependOnce(files.readme, checkpointEn, 'Latest research checkpoint — H506');
prependOnce(files.progress, checkpointZh, '## H506｜');
prependOnce(files.tasks, checkpointZh, '## H506｜');
prependOnce(files.codexHandoff, checkpointEn, 'Latest checkpoint — H506');
prependOnce(files.debugHandoff, checkpointEn, 'Latest checkpoint — H506');
prependOnce(files.inventory, inventorySection, '## H506新增來源');
prependOnce(files.researchReport, summaryZh, '# H506研究摘要');

let report505 = read(files.report505);
const addendum = `\n## H506後續核對\n\n後續官方〈撮影終了〉確認團體拍攝已完成且晚於預定16時，但沒有列出成員名單。因此本稿兩筆排程候選依舊不計入成員個人題材；實際出席者與招待券使用情況見[H506後續研究稿](akb-2006-densha-otoko-shoot-followup-h506.md)。`;
if (!report505.includes('## H506後續核對')) report505 += addendum;
write(files.report505, report505);

let qa = read(files.qa);
must(qa.includes('492列／491項檢查／474項研究缺口') && qa.includes('H487–H505增補'), 'QA matrix baseline text changed unexpectedly.');
qa = qa.replace('492列／491項檢查／474項研究缺口', '493列／492項檢查／475項研究缺口');
qa = qa.replace('H487–H505增補', 'H487–H506增補');
const oldTail = '[H504單場劇場椅席配置](../research/akb-2006-theater-seating-layout-h504.md)均屬研究／創作草案；尚無runtime';
must(qa.includes(oldTail), 'QA matrix H21 reference tail changed unexpectedly.');
qa = qa.replace(oldTail, '[H504單場劇場椅席配置](../research/akb-2006-theater-seating-layout-h504.md)、[H505《電車男》臨演招募與排定成員工作](../research/akb-2006-densha-otoko-extra-casting-h505.md)、[H506拍攝完成及劇場招待券規則](../research/akb-2006-densha-otoko-shoot-followup-h506.md)均屬研究／創作草案；尚無runtime');
write(files.qa, qa);

summary.h506_validated = true; summary.h506_validation_passed = validation.passed; summary.h506_validation_failed = validation.failed;
summary.h506_validation_scope = validation.scope;
put(files.summary, summary);
console.log(JSON.stringify({ batch: 'H506', validator: `${validation.passed}/${validation.passed + validation.failed}`, docsUpdated: Object.keys(files), backup: backupDir }, null, 2));
