import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const need = (condition, message) => { if (!condition) throw new Error(message); };
const replaceLine = (file, prefix, line) => {
  const path = resolve(root, file);
  const original = readFileSync(path, 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  const index = lines.findIndex((value) => value.startsWith(prefix));
  need(index >= 0, `Expected ${prefix} in ${file}`);
  lines[index] = line;
  writeFileSync(path, nl === '\n' ? lines.join('\n') : lines.join('\n').replace(/\n/g, nl), 'utf8');
};
const replaceAllLines = (file, prefix, line) => {
  const path = resolve(root, file);
  const original = readFileSync(path, 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  const indexes = lines.map((value, index) => value.startsWith(prefix) ? index : -1).filter((index) => index >= 0);
  need(indexes.length > 0, `Expected ${prefix} in ${file}`);
  for (const index of indexes) lines[index] = line;
  writeFileSync(path, nl === '\n' ? lines.join('\n') : lines.join('\n').replace(/\n/g, nl), 'utf8');
};
const addTopSection = (file, section) => {
  const path = resolve(root, file);
  const original = readFileSync(path, 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const normalized = original.replace(/\r\n/g, '\n');
  const firstBreak = normalized.indexOf('\n');
  need(firstBreak >= 0, `Missing title in ${file}`);
  writeFileSync(path, nl === '\n' ? `${normalized.slice(0, firstBreak + 1)}\n${section.trimEnd()}\n\n${normalized.slice(firstBreak + 1)}` : `${normalized.slice(0, firstBreak + 1)}\n${section.trimEnd()}\n\n${normalized.slice(firstBreak + 1)}`.replace(/\n/g, nl), 'utf8');
};

const dataDir = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${dataDir}sources.json`);
const claims = readJson(`${dataDir}claims.json`);
const events = readJson(`${dataDir}events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const summary = readJson('output/r15-summary.json');
need(sources.length === 1496 && claims.length === 1517 && events.length === 1128 && matrix.rows.some((row) => row.id === 'H373') && summary.latest_research_batch === 'H373', 'H373 data is not fully applied; do not finalize handoff.');
need(readFileSync(resolve(root, 'docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md'), 'utf8').includes('二手場景線索'), 'H373 report is missing.');

replaceLine('PROGRESS.md', '- [ ] H373：', '- [x] H373已完成；下一項H374接續補查其他非電台接觸，不將已知節目表重複入庫。');
addTopSection('TASKS.md', `### H373｜2006年《電車男DELUXE》電視曝光與延遲接觸
- [x] 新增S1496–S1497／C1515–C1517及2筆group-only研究紀錄、矩陣H373。Livedoor News播後報道確認團體出現，並定性稱官網訪問增加及9月25日開始手機配信「好調」但無數字；2018筑波大学論文對歌曲／個人戲中角色描述未經官方cast獨立核實，不加成員候選。全庫1,496／1,517／1,128／4,147；矩陣361／360 checks／343 gap／16 partial／2 reference；指定validator **379/379 PASS**。research-only，不代表地方收視、玩家觀看、粉絲轉化或runtime已實作；凍結0.11、存檔及replay不變。見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)。
- [ ] H374：由早期年度索引尋找另一條未重複的媒體／現場接觸，核實內容與玩家地域可及性後才入庫.`);
replaceLine('TASKS.md', '- [ ] H373：', '- [x] H373完成；原創玩家分支仍是研究草稿，未接runtime。');
addTopSection('CODEX_HANDOFF.md', `- **H373｜2006年《電車男DELUXE》電視曝光與延遲接觸**（2026-11-16）：新增S1496–S1497／C1515–C1517。同期Livedoor News稱AKB48出演9月23日播出的富士電視台系特別篇，並於10月3日定性報道官網訪問增加、9月25日開始的着うた／着ムービー配信表現良好；無流量或下載數，不能當粉絲人數或因果證明。筑波大学2018論文提供歌曲與高橋みなみ／中西里菜角色描述，僅作後出二手線索；未轉成個人候選。新增2筆group-only紀錄及H373；0成員候選／人年／identity／日期presence/runtime。總數1,496來源／1,517主張／1,128群體事件／4,147候選；421身份／1,011來源人年（完整分母unknown）／2,695日期事實；矩陣361／360 checks／343 gap／16 partial／2 reference／0 full；指定validator **379/379 PASS**。research-only；runtime、v0.11凍結、存檔、replay未改。見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)。
- **下一項H374**：由現存2006媒體索引繼續尋找未覆蓋的文化接觸或後續回響，去重後再入庫。`);
replaceAllLines('CODEX_HANDOFF.md', '- **下一項H373**', '- **H373已完成；下一項H374**');
replaceAllLines('CODEX_HANDOFF.md', '- **H372已完成；下一項H373**', '- **H372已完成；下一項H374**');
replaceLine('DEBUG_HANDOFF.md', '## Current checkpoint — after H372', '## Current checkpoint — after H373');
replaceLine('DEBUG_HANDOFF.md', '- Latest approved research validator:', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 379 passed, 0 failed.');
replaceLine('DEBUG_HANDOFF.md', '- Current corpus:', '- Current corpus: 1,496 sources / 1,517 claims / 1,128 group-event research rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.');
replaceLine('DEBUG_HANDOFF.md', '- History matrix:', '- History matrix: 361 rows / 360 checks / 343 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H373 remain research-only; runtime, v0.11 frozen hashes, saves and replay are unchanged.');
replaceLine('DEBUG_HANDOFF.md', '- H372 adds', '- H373 adds one contemporary media report of the September 23 TV appearance and post-broadcast qualitative digital response, plus one later university-journal scene description; metrics, reception, individual roles and player access remain unverified. No member row or runtime was added.');
replaceLine('DEBUG_HANDOFF.md', '- Next H373:', '- Next H374: continue from the existing 2006 media index, de-duplicate first, then source another distinct contact or aftereffect. Run only the specified research validator; no build/game/save/replay/browser tests.');
replaceLine('README.md', '> 研究狀態（2026-11-16', '> 研究狀態（2026-11-16，H373已整理）：R15現有1,496來源／1,517主張／1,128團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣361列（360 checks／343 gap／16 partial／2 reference-only／0 full），指定研究驗證器預期379項。H361–H373均research-only；H373保存《電車男DELUXE》同期播後報道及後出研究描述，未把定性流量說法當成實際粉絲數、未將二手角色描述升格為個人成員事件；runtime、舊存檔、replay及凍結0.11未改。');
replaceLine('README.md', '研究資料索引更新至2026-11-16，', '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H373均保留來源層級與research-only狀態。H373新增2筆group-only電視／數位回響研究紀錄；觀眾、流量統計、地方收視與成員角色未作個人事件。總庫1,496來源／1,517主張／1,128團體事件／4,147候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣361／360／343 gap／16 partial／2 reference-only／0 full；指定研究validator **379/379 PASS**。H361–H373均未實裝，runtime／存檔／replay／凍結0.11未改。見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)、[H372研究稿](docs/research/akb-2006-april-radio-and-foma-vlive-h372.md)及[當前交接](CODEX_HANDOFF.md)。');
addTopSection('SOURCE_INVENTORY.md', `## H373｜《電車男DELUXE》電視曝光與播後數位接觸（S1496–S1497／C1515–C1517）
- [Livedoor News：AKB48、“電車男”効果でアクセス殺到（2006-10-03）](https://news.livedoor.com/article/detail/2522900/)：同期播後報道說AKB48出演9月23日節目、官網訪問增加，並稱9月25日起手機配信表現良好；無流量／下載數或量測資料。
- [筑波大学『経済学論集』第70号：平山朝治〈アイドル150年―アイドル・ブームと長期波動―〉（2018-03）](https://tsukuba.repo.nii.ac.jp/record/45571/files/ter-70-01.pdf)：後出的學術文章描述《スカート、ひらり》演唱及兩名成員戲中角色；並非官方cast表，本批不作個人成員候選。收視率數字與其他目錄不一致，未採用。詳見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)。`);
console.log(`Prepared H373 documentation for ${sources.length} sources, ${claims.length} claims, ${events.length} group events, and ${matrix.counts.rows} matrix rows.`);
