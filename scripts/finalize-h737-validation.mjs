import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s, 'utf8');
const json = (p) => JSON.parse(read(p));
const staticReport = json('output/h737/static-audit-2026-11-24.json');
const firstRun = json('output/h737/r15-first-run/research-validation.json');
const r15 = json('output/h737/research-validation-final.json');
const diff = json('output/h737/r15-diff-2026-11-24.json');
const backup = json('output/h737/pre-r15-2026-11-24/manifest.json');
if (staticReport.passed !== 28 || staticReport.failed !== 0) throw new Error('H737 static audit is not 28/28 PASS.');
if (firstRun.passed !== 432 || firstRun.failed !== 222) throw new Error('Unexpected H737 R15 first-run counts.');
if (r15.passed !== 433 || r15.failed !== 221 || diff.new_failures.length || diff.cleared_failures.length) throw new Error('H737 R15 rerun differs from H736 baseline.');
if (backup.files.length !== 2) throw new Error('H737 pre-R15 backup manifest is incomplete.');

const manifestPath = 'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h737.json';
const manifest = json(manifestPath);
manifest.verification = {
  static_audit: { path: 'output/h737/static-audit-2026-11-24.json', passed: 28, failed: 0, runtime_verified: false },
  research_validator_first_run: { path: 'output/h737/r15-first-run/research-validation.json', passed: firstRun.passed, failed: firstRun.failed, only_new_failure: 'The top-level summary matrix counters were stale before the validator refreshed them.' },
  research_validator_rerun: { path: 'output/h737/research-validation-final.json', passed: r15.passed, failed: r15.failed, baseline: 'H736 R15 final', new_failures: diff.new_failures.length, cleared_failures: diff.cleared_failures.length, unchanged_failures: diff.unchanged_failure_count, exit_code: 1 },
  no_gameplay_or_compatibility_runtime_checks: true,
};
write(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

write('docs/qa/h737-report.md', `# H737 QA｜洛杉磯 Anime Expo 海外新飯入口\n\n- 專項靜態稽核：${staticReport.passed}/${staticReport.passed + staticReport.failed} PASS，詳見\`output/h737/static-audit-2026-11-24.json\`。\n- R15首跑：${firstRun.passed}/${firstRun.passed + firstRun.failed} PASS、${firstRun.failed} FAIL；新增檢查只指出總表矩陣計數在首跑前落後一列。validator刷新總表後重跑。\n- R15重跑：${r15.passed}/${r15.passed + r15.failed} PASS、${r15.failed} FAIL、exit code 1。與H736基線新增${diff.new_failures.length}、清除${diff.cleared_failures.length}、既有失敗${diff.unchanged_failure_count}；逐項差異見\`output/h737/r15-diff-2026-11-24.json\`。\n- R15只驗研究資料與凍結資料完整性，不是遊戲或瀏覽器實玩驗收。\n- TypeScript、build、tests、browser、gameplay、save/load、舊save及replay均未執行；runtime_verified仍為0。\n- 專項檢查涵蓋凍結.86、.87路由/schema、兩個moments與四個responses、來源日期／清單口徑、全展會估算與個人遊記的證據層級、矩陣和寫前備份。\n`);

const latest = {
  heading: '# H737 最新進度｜2010洛杉磯Anime Expo海外新飯入口',
  body: `\nH736基線 .86／Playable153／History591/591/67/522/2/0／member-year 1,331、下界526、slot1,689、分母unknown → 重開官方暫定名單、LA Times會前指南、LAist全展會估計及一位到場者遊記；原官方邀請URL本輪回404 → 新增2 moments及4個免費response，重用4 sources／4 claims／1 group event，中央史料、成員／人年新增0 → 凍結.86後升.87／v76／Playable154／History592/592/68/522/2/0 → H737 static audit 28/28 PASS；R15首跑432/654、222 fail（總表落後一列），刷新後重跑433/654、221既有fail，對照H736新增0／清除0 → 未實玩、runtime verified 0 → 下一入口比較至多3個已索引且不同年份／類型候選，優先具來源的單曲發售、個人公開工作或劇場題材。\n\n## 已核實與玩法\n\n官方5/27頁列7/1 Nokia Theatre預定演出及可變更的16名暫定名單；LA Times 6/29列45美元單日／85美元四日展會證，並預估全展會100,000人；LAist 7/2報道開幕日近35,000人，兩數均非AKB演唱會觀眾數。一位7/7到場者自述換票排隊約兩小時及Meet & Greet經歷，不代表官方規則或勝率。LA Times所稱「首次海外演出」與已索引2009巴黎公演矛盾，故排除。來源及限制見\`docs/research/akb-2010-anime-expo-runtime-h737.md\`。\n\n## 計數與缺漏\n\nH737新增2 moments／4 responses；來源與claims沿用4筆，中央group-event維持\`research_only\`；member-year 1,331／參考下界526／assignment slots 1,689，完整分母unknown。Playable154；History592列／592 checks／68 partial／522 gap／2 reference-only／0 runtime verified。R15的221項全庫舊失敗仍在；本輪新增0、清除0。S1452現行URL回404；最終出演、演唱會票務、旅費／簽證、M&G確切日期及廣泛海外觸及unknown。\n\n## 驗證與下一步\n\n專項稽核28/28 PASS；R15刷新總表後重跑433/654 PASS、221 FAIL，與H736 R15基線新增0／清除0。沒有跑TypeScript、build、tests、browser、gameplay、save/load、舊save或replay；code-wired不等於實玩。下一輪由最多3個已索引候選選不同類型的一項，估量可納入事件後封頂追料。`,
};
function replaceLatestTop(file, heading, body) {
  const old = read(file);
  const marker = old.indexOf('\n---\n');
  const history = marker >= 0 ? old.slice(marker) : '\n';
  write(file, `${heading}\n${body.trim()}\n${history}`);
}
replaceLatestTop('PROGRESS.md', latest.heading, latest.body);
replaceLatestTop('README.md', '# 最新版本｜H737 active growth-0.87', `H737新增2010洛杉磯Anime Expo的兩個可略過入口：5月暫定名單／行程、7月媒體與單一到場者回憶。展會pass、全展會人流及個人遊記各自標出來源與尺度；沒有假定玩家赴場或取得票券。\n\nActive .87／moments v76／members v43／schema1；凍結.86且保留舊版路由。新增2 moments、4 responses；Playable154；History592/592/68/522/2/0；member-year 1,331／下界526／slots1,689、分母unknown。H737專項audit28/28 PASS；R15重跑433/654、221項既有FAIL，相對H736新增0／清除0。runtime verified0，未實玩。詳見\`docs/research/akb-2010-anime-expo-runtime-h737.md\`、\`docs/qa/h737-report.md\`、\`PROGRESS.md\`與\`CODEX_HANDOFF.md\`。`);
replaceLatestTop('TASKS.md', '# 最新任務狀態 H737', `- [x] 重開官方暫定名單、同期洛杉磯會前指南、事後全展會報道與一位到場者遊記；區分證據層級及人數尺度。\n- [x] 凍結.86，升級.87／v76；schema 1及舊版dispatcher保留。\n- [x] 新增2 moments／4個免費response，重用4 sources／claims及1 group event；中央史料列、成員／人年credit新增0。\n- [x] Playable154；History592/592/68/522/2/0；known member-year1,331／下界526／slots1,689，完整分母unknown。\n- [x] H737 static audit28/28 PASS。\n- [x] R15首跑432/654（summary落後一列）；刷新後重跑433/654、221既有FAIL；對照H736新增0／清除0。\n- [x] 明確保留research_only／runtime_verified0，沒有執行編譯、build、tests、browser、gameplay、save/load或replay。\n- [ ] 從最多3個已索引候選挑下一個不同年份／類型事件，先確認既有玩法和來源再封頂追料。`);
replaceLatestTop('CODEX_HANDOFF.md', '# 最新交接 H737｜growth-0.87：Anime Expo海外新飯路線', `- Active .87／moments v76／members v43／schema1；凍結.86於\`src/sim/engine-v86.ts\`、\`src/sim/akb-life-v86.ts\`；SHA及寫前備份在\`output/h737/\`。\n- H737重用S1453–S1456／C1459–C1462及event \`akb-2010-anime-expo-los-angeles-guest-appearance-and-reported-meet-and-greet\`。S1452原官方邀請URL當前回404，沒有放入runtime來源。\n- 新增2 moments／4 responses；central event仍research_only。Playable154；History592/592/68/522/2/0；member-year1,331／526／1,689、reserve18/50、分母unknown。\n- 專項static audit28/28 PASS。R15首跑432/654（總表計數舊一列）；刷新後重跑433/654、221 FAIL，與H736基線新增0／清除0。\n- 沒有編譯、build、tests、browser、gameplay、save/load、舊save或replay；runtime_verified0。\n- 細節及輸出：\`docs/research/akb-2010-anime-expo-runtime-h737.md\`、\`docs/qa/h737-report.md\`、\`output/h737/\`、\`data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h737.json\`。\n\n## 下一入口\n\n按最多3個已索引候選比較後選不同年份／類型，優先核實單曲發行／銷售紀錄、成員公開工作或劇場題材。代表工作不足時共享可證明的團體題材，不強行湊數。`);
replaceLatestTop('DEBUG_HANDOFF.md', '# 最新Debug交接 H737｜growth-0.87', `- Frozen .86 engine/life SHA見\`output/h737/frozen-v86-sha256.json\`；active .87／moments v76／members v43／schema1。\n- IDs: moments akb-2010-anime-expo-provisional-live-lineup-and-la-planning, akb-2010-anime-expo-local-reports-and-one-attendee-memory; responses anime-expo-notice-read, anime-expo-plan-check, anime-expo-post-report-read, anime-expo-report-save.\n- S1453–S1456／C1459–C1462；S1452當前URL 404且未進卡片來源。\n- H737 audit28/28 PASS；R15首跑432/654，刷新summary後重跑433/654、221既有fail，對H736新增0／清除0。\n- No compile/build/tests/browser/gameplay/save-load/replay. Runtime and compatibility remain unverified. Output及R15前寫備份雜湊見\`output/h737/\`。`);

const inventory = read('SOURCE_INVENTORY.md');
replaceLatestTop('SOURCE_INVENTORY.md', '# H737來源狀態｜2010洛杉磯Anime Expo', `\n- **AKB15-S1453**：[AKB48官方5月27日名單頁](https://www.akb48.co.jp/news/detailpage/5577)，載有邀請身分、展期、7月1日Nokia Theatre預定演出及可變更的16人暫定名單。\n- **AKB15-S1454**：[LA Times會前指南](https://www.latimes.com/archives/blogs/hero-complex-blog/story/2010-06-29/anime-expo-will-animate-downtown-l-a-this-weekend)，45／85美元為展會pass；100,000是會前全展會預估，不是AKB觀眾數。「首次海外演出」與2009巴黎既有記錄矛盾，未納入。\n- **AKB15-S1455**：[LAist／KPCC事後報道](https://laist.com/shows/airtalk/anime-expo-2010)，近35,000是開幕日全展會估計。\n- **AKB15-S1456**：[單一到場者遊記](https://morningberryz48.wordpress.com/2010/07/07/guest-feature-akb48-anime-expo-2010-mano-erina-club-nokia-my-la-experience/)，個人報告排隊及Meet & Greet經歷，非規則／勝率。S1452現行官方邀請URL本輪回404，H737不使用。\n- 重用4 sources／4 claims／1 group event；新增中央史料列、member event、member-year及credit均0。H737來源只支撐分層的閱讀遭遇，非場景到場或廣泛海外知名度。`, inventory);

replaceLatestTop('RESEARCH_REPORT.md', '# H737｜2010洛杉磯Anime Expo與海外新飯入口', `\n從既有reserve挑出海外接觸family，把官方事前名單、同期會前資料、事後全展會統計及單一到場者記憶分成兩個可選遭遇。官方暫定16人名單可能變更；45／85美元是展會通行證；100,000是會前預估，近35,000是開幕日全展會估值。兩者都不是AKB演唱會觀眾數。個人遊記記載其換票隊約兩小時及Meet & Greet經歷，不推作政策、勝率或普遍粉絲體驗。LA Times「首次海外演出」措辭與已索引2009巴黎公演衝突，故排除。\n\n新增2 moments／4 responses，沿用4 sources／4 claims／1 group event，沒有新增central research或成員／人年credit。Playable154；History592/592/68/522/2/0；member-year1,331／參考下界526／slots1,689，完整分母unknown。Static audit28/28 PASS；R15首跑432/654（summary滯後一列），刷新後重跑433/654、221既有fail，對照H736新增0／清除0。runtime verified0，未實玩。\n\n詳見[H737研究](docs/research/akb-2010-anime-expo-runtime-h737.md)、[QA](docs/qa/h737-report.md)、[來源索引](SOURCE_INVENTORY.md)、[進度](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。`, inventory);

console.log('H737 validation and handoff finalized.');
