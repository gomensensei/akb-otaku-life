import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(path.resolve(root, file), text, 'utf8');
const replaceOnce = (text, oldText, newText, label) => {
  const at = text.indexOf(oldText);
  if (at < 0 || text.indexOf(oldText, at + oldText.length) >= 0) throw new Error(`${label}: expected one exact source block.`);
  return text.slice(0, at) + newText + text.slice(at + oldText.length);
};

const reportPath = 'docs/research/akb-2010-beginner-japan-record-awards-and-2011-callback-h347.md';
const summary = JSON.parse(read('output/r15-summary.json'));
Object.assign(summary, {
  research_validation_passed: 351,
  research_validation_failed: 0,
  research_validation_run_at: '2026-11-16',
  research_validation_note: 'Specified R15 research validator: 351/351 PASS. This validates archival indexes and freeze checks, not implementation, save/replay, probability calibration, or a playable route.',
});
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');

let report = read(reportPath).trimEnd();
if (!report.includes('指定研究validator')) report += '\n\n- 指定研究validator `node scripts/validate-r15-research.mjs`：**351/351 PASS**。只核研究索引與凍結資料，不代表已實裝、機率已校準或已實玩；runtime／存檔／replay／凍結0.11未改。';
write(reportPath, report + '\n');

const status = 'R15累積1,445來源／1,452主張／1,103團體事件／4,093成員事件候選；421身份、49條路徑、991個已核來源人年、2,638筆日期事實，完整名冊與人年分母仍unknown。matrix 335列（334檢查／318 gap／16 partial／1 reference／0 full）；指定研究validator 351/351 PASS。H347新增2010《Beginner》獲「優秀作品賞」及EXILE《I Wish For You》取得大賞的正式結果，並連到既有2011《フライングゲット》官方大賞事件作記憶回響。新增3來源／2主張／1群體事件、更新1條既有連結；無成員題材／身份／人年／presence。玩家路線research-only；runtime／存檔／replay與凍結0.11未改。';
let readme = read('README.md');
const statusPattern = /研究狀態（2026-11-16）：R15累積[\s\S]*?未改。/;
if (!statusPattern.test(readme)) throw new Error('README current status block not found.');
readme = readme.replace(statusPattern, `研究狀態（2026-11-16）：${status}`);
const indexPattern = /(### 最新研究索引（R15）\n\n)[\s\S]*?(?=\n\n共用矩陣執行規則：)/;
const indexText = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H347核實第52回日本レコード大賞：MANTANWEB 11月20日預告《Beginner》為十項「優秀作品賞」之一及TBS 12月30日轉播計劃；日本作曲家協會結果頁確認《Beginner》獲該類別獎，EXILE《I Wish For You》獲大賞；同日MANTAN報道確認最終審查舉行。與既有2011《フライングゲット》官方大賞事件相連，只為有先前記憶的角色提供延後回響。新增3來源／2主張／1群體事件，更新1個既有活動連結；無成員題材／身份／人年／presence。現累計1,445／1,452／1,103／4,093；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 335／334／318 gap／16 partial／1 reference／0 full；validator 351/351 PASS。玩家故事research-only，runtime／存檔／replay／凍結0.11未改。詳見[H347研究稿](docs/research/akb-2010-beginner-japan-record-awards-and-2011-callback-h347.md)。';
if (!indexPattern.test(readme)) throw new Error('README R15 research index block not found.');
readme = readme.replace(indexPattern, `$1${indexText}`);
write('README.md', readme);

const batch = `### 《Beginner》獲優秀作品賞、與大賞擦身而過的年末（H347；S1444–S1446／C1451–C1452）\n\n- [x] MANTANWEB 11月20日記TBS公布第52回獎項，AKB48《Beginner》列十項「優秀作品賞」及大賞候選，12月30日TBS系18:30直播屬會前預定。日本作曲家協會官方結果頁確認12月30日《Beginner》獲優秀作品賞、EXILE《I Wish For You》獲大賞；MANTAN同日報道確認最終審查舉行。獎項類別分清，不寫全敗或玩家影響裁決。\n- [x] 新增3來源／2主張／1個群體事件；更新1條2011《フライングゲット》既有事件互連，0成員題材／身份／人年／日期presence。2011大賞只對有先前記憶的角色形成回響；新飯可首次遇到該新聞。玩家路線research-only。\n- [x] 總數1,445來源／1,452主張／1,103群體事件／4,093成員候選；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 335列（334 checks／318 gap／16 partial／1 reference／0 full）；指定研究validator **351/351 PASS**。無runtime／存檔／replay變更，凍結0.11未改。詳見[H347研究稿](docs/research/akb-2010-beginner-japan-record-awards-and-2011-callback-h347.md)。\n`;
let progress = read('PROGRESS.md');
if (!progress.startsWith('# R15')) throw new Error('PROGRESS heading changed; refusing an unsafe insert.');
progress = progress.replace(/^# R15[^\n]*\n/, (heading) => `${heading}\n${batch}\n`);
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = replaceOnce(tasks, '- [ ] 下一批進入H347：查重後找另一條2010有獨立史料支撐的地域／歌曲／節目／日常生活入口；保留群體層事件，無具名資料就不增加成員題材。', '- [ ] 下一批進入H348：查重後另找一條可追溯的AKB史實事件線；優先尋找可由官方、同期媒體或具名個人來源支撐的不同題材與後續回響，缺口明示、不硬湊成員工作。', 'TASKS next batch');
tasks = tasks.replace(/^#.*\n/, (heading) => `${heading}\n\n${batch}\n`);
write('TASKS.md', tasks);

const inventory = `### 第52回日本レコード大賞：《Beginner》優秀作品賞與2011延後回響（H347）\n\n- S1444 [日本作曲家協會第52回官方結果](https://www.jacompa.or.jp/record/52.php)：直讀確認2010-12-30，「Beginner」列「優秀作品賞」，EXILE「I Wish For You」為大賞。\n- S1445 [MANTANWEB 2010-11-20](https://mantan-web.jp/article/20101119dog00m200054000c.html)：同期會前公告記錄十項優秀作品賞、12/30新國立劇場、TBS系18:30直播預定；不推每位粉絲可收看。\n- S1446 [MANTANWEB 2010-12-30](https://mantan-web.jp/article/20101230dog00m200014000c.html)：同日報道確認最終審查舉行，內容重點為最優秀新人賞。\n- 新增C1451–C1452、1群體事件；連至既有2011第53回AKB「フライングゲット」大賞事件。0成員題材／身份／人年／日期presence；research validator 351/351 PASS。[H347研究稿](${reportPath})。\n`;
let inventoryText = read('SOURCE_INVENTORY.md');
inventoryText = inventoryText.replace(/^# SOURCE_INVENTORY[^\n]*\n/, (heading) => `${heading}\n${inventory}\n`);
write('SOURCE_INVENTORY.md', inventoryText);

const handoff = `- **H347｜《Beginner》優秀作品賞、與大賞擦身而過的年末**（2026-11-16）：MANTANWEB 11/20會前報道、12/30會後報道及日本作曲家協會第52回官方檔案直讀。新增3來源／2主張／1群體事件，並連接既有2011《フライングゲット》官方大賞事件；0成員題材／身份／人年／presence。2010《Beginner》獲「優秀作品賞」，大賞由EXILE《I Wish For You》取得；不寫成全敗。TBS 18:30直播是會前預定，玩家收看不推定。總數1,445／1,452／1,103／4,093；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 335／334／318 gap／16 partial／1 reference／0 full；指定研究validator 351/351 PASS。玩家路線以工作／家中媒體／回坑時間與記憶改變是否接觸，非用消費或投票改變結果；research-only，runtime／存檔／replay／凍結0.11未改。詳見[H347稿](${reportPath})。\n\n- **立即續做：**進入H348，查重後另找一條有可靠來源的AKB史實及可用的玩家媒體／生活路徑；有來源才增加成員題材，不為覆蓋數硬湊。只跑指定R15研究validator，不跑build／game／browser測試；runtime／存檔／replay／凍結0.11保持不變。`;
let codex = read('CODEX_HANDOFF.md');
const oldLatest = /- \*\*H346｜首爾亞洲歌謠祭：海外票券與媒體回響\*\*[\s\S]*?(?=\n\n- \*\*前批H329；)/;
if (!oldLatest.test(codex)) throw new Error('CODEX_HANDOFF H346 block missing.');
codex = codex.replace(oldLatest, handoff);
write('CODEX_HANDOFF.md', codex);

let debug = read('DEBUG_HANDOFF.md');
const debugOld = /^- H346新增[^\n]*/m;
const debugNew = '- H347新增3來源／2主張／1群體事件，並連到既有2011獲獎事件；0成員題材／身份／人年／date presence。總數1,445來源／1,452主張／1,103團體事件／4,093候選、421身份、991已核人年（分母unknown）、2,638日期presence；matrix 335／334／318 gap／16 partial／1 reference／0 full；指定validator 351/351 PASS。官方結果：《Beginner》獲優秀作品賞，EXILE《I Wish For You》獲大賞，兩者不可混成勝負二分。TBS直播為會前排程，不代表玩家看過。連至既有2011《フライングゲット》大賞，只有先前記憶才有延後回響。research-only，runtime／存檔／replay／凍結0.11未改；不跑build、simulation、save/replay或browser測試。立即續做H348。詳見H347研究稿。';
if (!debugOld.test(debug)) throw new Error('DEBUG_HANDOFF H346 line missing.');
debug = debug.replace(debugOld, debugNew);
write('DEBUG_HANDOFF.md', debug);

console.log('H347 documentation and status synchronized; 351/351 PASS, research-only.');
