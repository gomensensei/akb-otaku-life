import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const writeJson = (relative, value) => fs.writeFileSync(path.join(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const writeText = (relative, value) => fs.writeFileSync(path.join(root, relative), value, 'utf8');
const appendDistinct = (rows, id, row) => rows.some((value) => value.id === id) ? rows : [...rows, row];
const today = '2026-11-30';

const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const sourceFile = `${milestones}/sources.json`;
const claimFile = `${milestones}/claims.json`;
const eventFile = `${milestones}/events.json`;
const memberEventFile = `${milestones}/member-events.json`;
const coverageFile = `${chronology}/member-year-coverage.json`;
const ownerCrosswalkFile = `${chronology}/member-year-owner-topic-crosswalk-h889.json`;
const h865OutputFile = 'output/h889/h865-opportunity-scan.json';
const crosswalk = read(`${chronology}/member-year-owner-topic-crosswalk-h889.json`);
const scan = read('output/h889/h865-opportunity-scan.json');
const historyPath = 'config/qa/history-interaction-matrix.json';
const history = read(historyPath);
const h78 = history.rows.find((row) => row.id === 'H78');
if (!h78) throw new Error('H78 history-matrix row missing.');
h78.claim_ids = [...new Set([...(h78.claim_ids || []), 'AKB15-C2403'])];
h78.research_status = 'AKB official blog and two contemporaneous reports establish the Beijing Team B event; the contemporaneous articles say 16 members and six songs but do not name the full group. H889 adds a later fan compilation that lists 16 names matching the saved official 1st Stage recording cast. This is a secondary shared-group roster crosswalk, not individual as-run proof; 14 identities are canonical and two remain unresolved candidates. Twelve underfloor canonical 2007 member-year rows receive one shared topic link. The official stage-archive URL was not retrievable on the current recheck; its historic saved observation remains unchanged.';
h78.acceptance_contract = 'Separate the undated official September notice from the completed 2007-09-22 event. Nikkansports and Livedoor contemporaneously report 16 Team B members and six songs; neither gives the full names. The later fan compilation AKB15-S2405/C2403 names 16 people, matching the saved official Team B 1st Stage recording cast, but its visible page has no publication date or roster citation. Use that only as a labelled shared-group roster crosswalk for the 12 canonical underfloor 2007 rows; leave two candidate identities uncredited. Do not state that each owner row is an independently confirmed trip or as-run appearance, do not backdate player knowledge, and keep the central event member_ids/member_names_ja empty. Audience count and entry rules remain unverified/unknown. H689 runtime remains code-wired-unverified; no game acceptance was performed in H889.';
h78.evidence = [...new Set([...(h78.evidence || []),
  `${milestones}/sources.json#AKB15-S2405`,
  `${milestones}/claims.json#AKB15-C2403`,
  `${chronology}/member-year-owner-topic-crosswalk-h889.json`,
  'docs/research/akb-2007-beijing-team-b-shared-topic-h889.md',
])];
writeJson(historyPath, history);

const budgetPath = 'config/qa/content-budget-matrix.json';
const budget = read(budgetPath);
budget.acceptance = appendDistinct(budget.acceptance, 'H642-H889', {
  id: 'H642-H889',
  criterion: 'Record the 2007 Beijing Team B group topic as a bounded secondary roster crosswalk; give source-backed shared owner links only to canonical underfloor member-year rows, and keep individual as-run attendance unverified.',
  evidence: 'H889; AKB15-S2405/C2403; existing H78 event; H865 owner-topic scan',
  research_verified: true,
  runtime_verified: false,
});
budget.latest_2007_team_b_beijing_shared_owner_crosswalk_h889 = {
  id: 'H889',
  status: 'research_only_shared_group_topic_crosswalk',
  year: 2007,
  existing_event_id: 'akb-2007-beijing-team-b-overseas-live',
  existing_topic_id: 'akb_2007_beijing_team_b_first_overseas_live',
  new_sources: 1,
  new_claims: 1,
  new_central_events: 0,
  new_member_events: 12,
  new_member_year_rows: 0,
  new_distinct_event_families: 0,
  roster_crosswalk: { total_names: 16, canonical_identities: 14, unresolved_candidate_identities: 2 },
  owner_links_added: 12,
  floor_crossings: 8,
  baseline_known_rows_meeting_floor: '778/1413',
  updated_known_rows_meeting_floor: '786/1413',
  baseline_gap_slots: { minimum: 1210, preferred: 2571 },
  updated_gap_slots: { minimum: 1198, preferred: 2559 },
  denominator_complete: false,
  overall_completion_percent: null,
  runtime_verified: false,
  note: 'Two same-day reports confirm a 16-member Team B delegation but not the individual names. The later fan compilation has no visible page date or cited list basis; matching the historic official stage recording cast supports a labelled shared-group crosswalk only. H689 remains unverified in-game.',
};
writeJson(budgetPath, budget);

const researchDoc = `# H889｜北京Team B海外Live：以共享團體題材補2007低覆蓋人年\n\n## 結論\n\n2007-09-22北京演出已由同期新聞確認為Team B 16人、六首歌；但兩篇同期報道都沒有刊出完整姓名。後來的粉絲海外公演整理列出16人，與專案已保存的AKB48官方Team B 1st Stage「青春ガールズ」錄音收錄名單完全相同。官方Stage Archive目前直連回404，專案保留的是早前直接讀取的記錄，因此不更新其檢索日期。粉絲整理頁沒有可見出版日期，也沒有交代該名單的原始依據。\n\n本批只把這組資料用作**有來源標籤的共享Team B團體題材交叉表**，不宣稱12名owner各自已由同期報道逐人證實出席／出演，也不把後來名單倒推成2007年玩家當時可見。中央event仍保留空的` + '`member_ids`' + `與` + '`member_names_ja`' + `；兩個未解決candidate身份不入owner名單。\n\n## 來源分層與核對\n\n- [日刊スポーツ，2007-09-22](https://www.nikkansports.com/entertainment/f-et-tp0-20070922-259883.html)（AKB15-S515／C498）：同日報道北京演出、Team B 16人、六首歌及約600名當地觀眾；不列完整姓名表，數字沒有審計。\n- [livedoor，2007-09-23](https://news.livedoor.com/article/detail/3317718/)（AKB15-S516／C498）：報道前一日演出、16人及六首歌，另刊出歸因於渡辺麻友與平嶋夏海的演後公開感想；不列完整名單。\n- [事後粉絲彙整](https://ameblo.jp/tatsu959/entry-11191680387.html)（AKB15-S2405／C2403）：北京項列16個姓名。頁面可見內文沒有出版日期，也沒有列出名單依據。只作C級secondary roster。\n- AKB15-S326／C316：早前直接讀取的AKB官方Stage Archive記錄列「青春ガールズ」期間及16名錄音收錄成員；2026-11-22直連重開回404，原` + '`retrieved_at`' + `保留2026-10-25。錄音名單不等於北京as-run出演名單。\n\n## 對照與計數\n\n事後粉絲名單與既存Stage cast逐字相同：16名姓名位置中14個指向canonical person IDs、2個仍是候選身份。只在14個canonical身份中，再與H865的2007年priority underfloor清單求交集：12名有現成人年列且尚未達5題／8題floor。未把其餘已達floor的成員重覆加記。\n\n| 項目 | 寫入前 | 本批後 |\n|---|---:|---:|\n| H865已知人年達floor | 778/1,413（55.1%） | 786/1,413（55.6%） |\n| 已知列中未達floor | 635 | 627 |\n| minimum／preferred assignment gap | 1,210／2,571 | 1,198／2,559 |\n| priority underfloor列 | 212 | 204 |\n| 2007 priority underfloor列／差額槽 | 35／92 | 27／80 |\n| 新增owner topic links／floor crossings | — | 12／8 |\n| 新中央event／新事件family／新人年列 | — | 0／0／0 |\n\n8個人年由4/5升至5/5；3名由3/5升至4/5；柏木由紀由6/8升至7/8。完整AKB48成員年度分母及整體完成率仍未知；55.6%只指目前1,413筆已知人年列。\n\n## 資料接線\n\n- 沿用既有` + '`akb-2007-beijing-team-b-overseas-live`' + `／` + '`akb_2007_beijing_team_b_first_overseas_live`' + `；沒有建立新central event或玩法。\n- 新增1 source、1 claim、12筆帶` + '`member_year_counted`' + `標記的research-only shared-topic member events；不新增人年列。\n- 14個canonical姓名中只有12個在本輪H865 underfloor清單，另外2個已達floor；菊地彩香與渡辺麻友仍為candidate identity，不配成canonical人年。\n- 既有H689只呈現同期新聞，不新增當時可見的完整名單；成員選擇、玩家認識時間、到場與入場資格都不推定。\n\n## 下一個入口\n\n依更新後H865候選掃描，在1–7期／歷代神8優先列再找有明確as-run或已完成公開工作證據的既存團體event family；本批剩餘2007差額27列／80槽。先用來源與topic family去重，不把80個assignment slots當成80件獨立事件，也不以同一個不具名表格再做無邊界延伸。\n`;
const qaDoc = `# H889｜北京Team B共享團體題材靜態驗收\n\n**狀態：資料對帳已完成；研究-only；runtime verified=false。**\n\n- [x] 直接重開日刊スポーツ及livedoor同期頁：2007-09-22北京、Team B 16人、六首歌；兩篇均不提供完整姓名名單。\n- [x] 直接打開事後粉絲海外演出整理：頁內列出16人；出版日期及名單原始依據在可見頁面中未知。\n- [x] 與專案已存AKB官方Stage Archive錄音收錄16人名單比對，姓名多重集相同；該Archive在本輪回404，未更新其檢索日期或稱作本輪重開成功。\n- [x] roster crosswalk保留16人位置：14 canonical、2 candidate；12個canonical underfloor owner rows加共享topic，未達floor者限定按H865清單，沒有重覆給已達標者。\n- [x] ` + '`member_ids`' + `／` + '`member_names_ja`' + `仍為空；12筆member-event逐項標明其非逐人as-run出席證明及非2007玩家可見名單。\n- [x] H865前後核對：778/1,413→786/1,413；gap 1,210/2,571→1,198/2,559；2007 underfloor 35/92→27/80；floor crossings 8。\n- [x] H78只更新研究／接受條件與證據link；history rows/checks總數不變。content-budget記錄0新事件family、0新人年及runtime_verified=false。\n- [x] JSON由reconciler寫出並被H865 analyzer重新讀取；輸出保存於` + '`output/h889/h865-opportunity-scan.json`' + `。\n- [ ] 沒有執行build、compiler、unit tests、browser、遊戲互動、save/load或replay；H689及其他route仍未在本輪實玩。\n\n**研究資料靜態驗收，不等於玩法或遊戲接受驗收。**\n`;
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
writeText('docs/research/akb-2007-beijing-team-b-shared-topic-h889.md', researchDoc);
writeText('docs/qa/h889-beijing-team-b-shared-topic-static-acceptance.md', qaDoc);
const originalBeijingMemoPath = 'docs/research/akb-2007-beijing-first-overseas-live.md';
const originalBeijingMemo = fs.readFileSync(path.join(root, originalBeijingMemoPath), 'utf8');
const beijingAddendumHeading = '## H889後續名冊交叉表';
if (!originalBeijingMemo.includes(beijingAddendumHeading)) {
  writeText(originalBeijingMemoPath, `${originalBeijingMemo.trimEnd()}\n\n${beijingAddendumHeading}\n\nH889直接開啟一篇事後粉絲海外公演整理（AKB15-S2405／C2403），其中北京2007項列出Team B 16名。這份姓名表與專案先前保存的AKB官方Team B 1st Stage錄音收錄名單相同，但頁面可見部分沒有出版日期或名單依據；日刊スポーツ與livedoor只報道「Team B 16名」，沒有逐人姓名。因此本交叉表只為12個既有canonical、仍低於年度floor的2007人年記同一個shared group topic，不作12筆逐人as-run出演宣稱。另兩個姓名位置仍是candidate identity，不入帳；已達floor的canonical成員不重覆加記。中央event的個人名單保持空白，H689新聞閱讀路線不呈現後來整理名冊為2007年玩家當時可見資訊。\n`);
}

const progress = `# 最新進度｜H889（${today}：北京Team B共享題材補2007低覆蓋列）\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\n- **基線：**H888後H865有效union為778／1,413已知人年列達floor（55.1%），minimum／preferred gap 1,210／2,571；priority underfloor 212列；2007為35列／92槽。完整人年分母與整體完成率unknown。\n- **本輪新增：**新建H889二次名冊交叉表；新增AKB15-S2405／C2403及12筆共享Team B Beijing topic owner links；0中央event、0新event family、0新人年。事後粉絲表16名與保存的官方第一公演錄音名單相同，但只把14個canonical中仍underfloor的12人入帳；菊地彩香與渡辺麻友兩個candidate身份不入帳。\n- **實際核對：**直接開啟[日刊スポーツ](https://www.nikkansports.com/entertainment/f-et-tp0-20070922-259883.html)、[livedoor](https://news.livedoor.com/article/detail/3317718/)及[事後粉絲名單](https://ameblo.jp/tatsu959/entry-11191680387.html)。前兩者確認16人、六首歌但沒有全名；後者名單出版日／依據未知。AKB官方Stage Archive本輪回404，保留既有歷史觀察不更新retrieved_at。H865 reconciler寫入及重算：786／1,413（55.6%）、gap1,198／2,559、underfloor204；2007為27列／80槽；8個floor crossings。\n- **覆蓋／玩法界線：**12是同一共享group topic，不是12件獨立工作；沒有新event family。H78研究列更新而matrix總列數維持667／665；playable仍186／1,757、runtime verified 0。0 runtime moments/routes新增；H689未在本輪實玩。完整人年母數與全遊戲完成率unknown。\n- **未完成：**12筆共享連結受事後二級來源限制，個別as-run出演未獲同期姓名證明，未必能支持未來角色個人化呈現。2007優先列仍欠27列／80參考槽。\n- **下一入口：**沿H865更新後候選找一個來源級別更高、as-run更清楚、能批次補1–7期／歷代神8年度的既存團體題材；先去重已存在event family。\n\n產物：[H889研究稿](docs/research/akb-2007-beijing-team-b-shared-topic-h889.md)、[靜態驗收](docs/qa/h889-beijing-team-b-shared-topic-static-acceptance.md)、[owner crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h889.json)、[來源對帳腳本](scripts/reconcile-h889-beijing-team-b-shared-group-credit.mjs)、[H865掃描](output/h889/h865-opportunity-scan.json)。未執行build/compiler/tests/browser/gameplay/save-load/replay。\n\n---\n\n`;
const tasks = `# H889｜2007北京Team B共享題材owner補聯（research-only）\n\n- [x] 直接讀取兩篇同期報道及事後粉絲海外演出整理；把完整姓名表明確標為後來C級名冊，publication date與清單根據unknown。\n- [x] 與專案既存官方Stage錄音cast對照；只建立標籤清楚的共享團體題材交叉表，不宣稱12人逐一同期出席。\n- [x] 加1 source／1 claim／12 canonical owner links；新增central events 0、人年列0、topic families 0；14 canonical、2 unresolved candidates中只有12 underfloor得到owner link。\n- [x] H865重算：778→786／1,413達floor；1,210→1,198 minimum、2,571→2,559 preferred gaps；floor crossing 8；2007缺口35／92→27／80。\n- [x] 更新H78、content budget、來源清單、進度、README及handoff，並生成研究稿、QA與hash manifest。\n- [ ] 個別as-run、玩家在2007可得知名單、入場資格及出席仍未確定；不作runtime角色化。\n- [ ] 下一步由H865 updated scan挑下一個不同的1–7期／歷代神8共享公開工作，先按event family去重。\n\n---\n\n`;
const sourceInventory = `# H889｜2007北京Team B共享題材來源補充（${today}）\n\n- **同期報道：**AKB15-S515日刊スポーツ及S516 livedoor分別於2007-09-22、09-23刊出，報道北京演出、Team B 16名、六首歌；livedoor列出演後歸因於渡辺麻友、平嶋夏海的公開發言。兩篇均無完整姓名表。\n- **名單交叉：**AKB15-S2405為事後粉絲海外演出名單整理，列出16人並與已保存S326官方Stage Archive錄音cast完全相同。頁面日期與名單依據未知；S326在2026-11-22重開回404，保留過往retrieved_at。新增claim C2403只支持有來源標籤的shared-group crosswalk，非逐人as-run證明。\n- **owner去重：**H865在1,413個已知人年union上對照年度floor；12個canonical underfloor 2007 rows新增同一topic，8個跨floor；兩個candidate姓名及兩個已達floor姓名不新增。\n- 詳見[H889研究稿](docs/research/akb-2007-beijing-team-b-shared-topic-h889.md)及[H889靜態驗收](docs/qa/h889-beijing-team-b-shared-topic-static-acceptance.md)。\n\n---\n\n`;

const prependIfNew = (relative, heading, body) => {
  const existing = fs.readFileSync(path.join(root, relative), 'utf8');
  if (existing.startsWith(heading)) return;
  writeText(relative, body + existing);
};
prependIfNew('PROGRESS.md', '# 最新進度｜H889', progress);
prependIfNew('TASKS.md', '# H889｜', tasks);
prependIfNew('README.md', '# 最新進度｜H889', progress);
prependIfNew('SOURCE_INVENTORY.md', '# H889｜', sourceInventory);
prependIfNew('CODEX_HANDOFF.md', '# 最新交接｜H889', `# 最新交接｜H889（${today}；研究only／runtime未驗）\n\n- **資料批次：**既存` + '`akb-2007-beijing-team-b-overseas-live`' + `／` + '`akb_2007_beijing_team_b_first_overseas_live`' + `；新增AKB15-S2405／C2403與12個canonical owner links。新event family、人年、central event均0。\n- **來源界線：**同期日刊スポーツ／livedoor確認Team B 16人、六首歌，未列全名。事後粉絲整理有16名表，與保存的官方Stage錄音cast一致，但可見文章沒有日期與名單來源。這是shared-group roster crosswalk，不是individual as-run proof；官方Stage Archive本輪404，未刷新其舊檢索日期。\n- **身份／年度：**16姓名位置中14 canonical、2 candidate；只對H865現有underfloor的12個2007 canonical rows新增同一topic。8 crossings；3人由3/5→4/5，柏木由紀6/8→7/8。candidate identities不硬配。\n- **H865：**778→786／1,413達floor（55.1%→55.6%）；below-floor 635→627；minimum/preferred gaps 1,210／2,571→1,198／2,559；priority rows 212→204；2007為35／92→27／80。完整成員人年分母與overall completion unknown。\n- **Runtime：**沒有改engine、moments、存檔或既有H689路線；H78更新研究／驗收文字。Playable matrix維持186／1,757，history維持667／665、runtime verified0。沒有實玩、build、compiler、browser、save/load或replay驗收。\n- **產物：**研究` + '`docs/research/akb-2007-beijing-team-b-shared-topic-h889.md`' + `；QA ` + '`docs/qa/h889-beijing-team-b-shared-topic-static-acceptance.md`' + `；crosswalk ` + '`data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h889.json`' + `；reconciler ` + '`scripts/reconcile-h889-beijing-team-b-shared-group-credit.mjs`' + `；H865 ` + '`output/h889/h865-opportunity-scan.json`' + `。\n- **下一入口：**讀H865更新候選表，挑來源證據較清楚、能補早期／Kami8缺口的另一個既存團體工作family；勿將assignment槽當事件數。\n\n---\n\n`);
prependIfNew('DEBUG_HANDOFF.md', '# H889｜', `# H889｜研究資料handoff；沒有runtime變更\n\n- H889只寫research ledgers、H865 scan與矩陣／交接。Active engine仍growth-0.123.0／moments v106／schema1；H888凍結pair原樣保留。\n- H689北京新聞route沒有改；其code-wired-unverified狀態不升級。H78仍標runtime_verified=false，H889也未做實玩。\n- Rerun source/owner reconcile：` + '`node scripts/reconcile-h889-beijing-team-b-shared-group-credit.mjs --write`' + `只可在刻意重建資料時執行；當前source/claim IDs已存在會fail closed。讀取最新coverage：` + '`node scripts/analyze-h865-early-cohort-opportunities.mjs`' + `。\n- H865 scan輸出：` + '`output/h889/h865-opportunity-scan.json`' + `。寫前備份：` + '`output/h889/prewrite-2026-11-30/manifest.json`' + `；寫後manifest：` + '`output/h889/postwrite-2026-11-30/manifest.json`' + `。\n- S2405為C級後來粉絲整理，出版日期與名單依據unknown；S326的保存官方Archive觀察是歷史重開記錄，本輪直連404。不可據此宣稱16個人都有同期獨立出演證明。\n- 沒有build、compiler、unit test、browser、gameplay、save/load/replay。\n\n---\n\n`);

const tracked = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, ownerCrosswalkFile,
  'scripts/analyze-h865-early-cohort-opportunities.mjs',
  'scripts/reconcile-h889-beijing-team-b-shared-group-credit.mjs',
  'scripts/record-h889-research-status.mjs',
  'config/qa/history-interaction-matrix.json', budgetPath, 'PROGRESS.md', 'TASKS.md',
  'README.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'docs/research/akb-2007-beijing-team-b-shared-topic-h889.md',
  originalBeijingMemoPath,
  'docs/qa/h889-beijing-team-b-shared-topic-static-acceptance.md', h865OutputFile];
const preManifestPath = 'output/h889/prewrite-2026-11-30/manifest.json';
const postDir = 'output/h889/postwrite-2026-11-30';
fs.mkdirSync(path.join(root, postDir), { recursive: true });
const entries = tracked.map((relative) => {
  const bytes = fs.readFileSync(path.join(root, relative));
  return { path: relative, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
const pre = read(preManifestPath);
const preRows = pre.files || pre.entries || [];
const preByPath = new Map(preRows.map((row) => [row.path || row.relative_path || row.file, row]));
const compared = entries.filter((row) => preByPath.has(row.path)).map((row) => ({ path: row.path, baseline_present: true, current_sha256: row.sha256, prewrite_sha256: preByPath.get(row.path).sha256 || preByPath.get(row.path).hash, matches_prewrite: row.sha256 === (preByPath.get(row.path).sha256 || preByPath.get(row.path).hash) }));
const manifest = { batch: 'H889', created_at: today, scope: 'postwrite hashes for changed/new research artifacts; prewrite comparison is informational and includes only paths present in the existing manifest', files: entries, prewrite_comparison: { manifest: preManifestPath, compared_files: compared.length, unchanged_files: compared.filter((row) => row.matches_prewrite).length, changed_files: compared.filter((row) => !row.matches_prewrite).length, rows: compared } };
writeJson(`${postDir}/manifest.json`, manifest);

console.log(JSON.stringify({
  batch: 'H889',
  h865_baseline: crosswalk.baseline,
  h865_after: scan.baseline,
  h865_2007_after: scan.priority_deficits_by_year['2007'],
  history_rows: history.rows.length,
  history_check_total_added: 0,
  runtime_verified: false,
  playable_matrix_changed: false,
  postwrite_manifest: `${postDir}/manifest.json`,
  prewrite_compared: manifest.prewrite_comparison,
}, null, 2));
