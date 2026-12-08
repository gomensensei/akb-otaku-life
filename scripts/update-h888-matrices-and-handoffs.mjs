import fs from 'node:fs';

const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const save = (file, value) => fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const prepend = (file, text, marker) => {
  const current = fs.readFileSync(file, 'utf8');
  if (current.includes(marker)) throw new Error(`${file} already contains ${marker}`);
  fs.writeFileSync(file, `${text}\n\n---\n\n${current}`, 'utf8');
};

const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
if (!sources.some((row) => row.id === 'AKB15-S2404') || !claims.some((row) => row.id === 'AKB15-C2402')) {
  throw new Error('H888 source/claim must exist before publishing matrix records.');
}

const historyFile = 'config/qa/history-interaction-matrix.json';
const history = read(historyFile);
if (history.rows.some((row) => row.id === 'H888')) throw new Error('H888 history row already exists.');
history.rows.unshift({
  id: 'H888',
  subject: '2013第五屆總選官方64名結果摘要互動與既有owner去重',
  year_range: '2013-06-08',
  source_ids: ['AKB15-S2404', 'AKB15-S690'],
  claim_ids: ['AKB15-C2402'],
  runtime_status: 'runtime_code_wired_unverified',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'not run; active growth-0.123.0 / moments v106 / frozen growth-0.122.0 / schema1',
  research_status: 'Directly opened official result page lists all 64 final ranks and top three; official rule announcement specifies four 16-person groups. Eight underfloor 1–7期 rows already carry this exact owner topic in the H887 baseline, so source enrichment adds zero owner links and zero floor crossings.',
  acceptance_contract: 'Reuse the existing KFC_ELECTION_FINAL moment. Preserve the 16-name lineup path and add a one-hour official top-three/64-rank summary, free save, and free skip. Save/skip do not change hidden interest; reading is optional and records no ballot, purchase, attendance or private member response. Keep result rank facts separate from player history; preserve the 2013-08-21 release echo. Freeze .122 before .123; schema remains 1; runtime, UI, save/load, replay and old-save compatibility remain unverified.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2404',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2402',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2013-senbatsu-election-final-results-and-center-transition',
    'data/research/2026-10-25-akb-milestones/member-events.json#2013_32nd_single_senbatsu_election_final_results',
    'src/world/akb-moments-v106.ts', 'src/sim/akb-life.ts', 'src/sim/engine-v122.ts',
    'src/sim/akb-life-v122.ts', 'src/sim/engine.ts', 'src/sim/save.ts', 'output/h888/frozen-v122-sha256.json',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h888.json',
    'docs/research/akb-2013-fifth-election-result-summary-route-h888.md',
    'docs/qa/h888-2013-election-results-static-acceptance.md',
  ],
  known_member_year_rows_reconciled: 8,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 64,
  owner_assignments_added: 0,
  existing_topic_rows_enriched: 32,
  minimum_deficit_slots_reduced: 0,
  preferred_deficit_slots_reduced: 0,
  runtime_moments_added: 0,
  new_playable_events: 1,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Official source and existing-owner duplicate screen recorded; code/path and matrix wiring reviewed statically only. No build, tests, browser, gameplay, save/load or replay verification.',
});
history.counts.rows += 1;
history.counts.checks += 1;
history.counts.code_wired_unverified += 1;
history.runtime = 'growth-0.123.0';
history.current_engine = 'growth-0.123.0';
save(historyFile, history);

const playableFile = 'config/qa/playable-slice-matrix.json';
const playable = read(playableFile);
if (playable.features.some((row) => row.id === 'H888-2013-election-official-result-summary-route')) throw new Error('H888 playable feature already exists.');
const evidence = [
  'AKB15-S2404', 'AKB15-S690', 'AKB15-C2402', 'src/world/akb-moments-v106.ts',
  'src/sim/akb-life.ts', 'src/sim/engine.ts', 'src/sim/engine-v122.ts', 'src/sim/akb-life-v122.ts',
  'src/sim/save.ts', 'output/h888/frozen-v122-sha256.json',
];
playable.features.unshift({
  id: 'H888-2013-election-official-result-summary-route',
  title: '2013年第五回選拔總選舉：前16名與官方64名結果摘要',
  status: 'runtime_code_wired_unverified',
  scope: 'Extend the existing 2013 KFC_ELECTION_FINAL encounter. Keep the existing 16-person 32nd single selection list; add optional official result summary, free save and free skip. This reuses the existing election event/topic and does not add member-year credit.',
  acceptance: [
    { id: 'H888-A', criterion: 'AKB48官方結果公告直接支持2013-06-08開票、Nissan Stadium、64名最終名次及前三名；官方規則支持四組各16名及前16名選拔。', source: 'AKB15-S2404; AKB15-S690; AKB15-C2402', implemented: true, runtime_verified: false, evidence },
    { id: 'H888-B', criterion: '接入既有KFC_ELECTION_FINAL事件與既有32nd單曲發售回聲，不新增重複moment、central event或topic。', source: 'src/world/akb-moments-v106.ts; src/sim/akb-life.ts', implemented: true, runtime_verified: false, evidence },
    { id: 'H888-C', criterion: '保留原有2小時16人名單；新增1小時結果閱讀、免費保存和免費略過，選項均按玩家自行選擇。', source: 'src/sim/akb-life.ts', implemented: true, runtime_verified: false, evidence },
    { id: 'H888-D', criterion: '讀取回應只記前三名與64名次／四組規則；不顯示有差異的票數、不推定投票、購買、入場、觀看或成員私人回應。', source: 'src/world/akb-moments-v106.ts; src/sim/akb-life.ts', implemented: true, runtime_verified: false, evidence },
    { id: 'H888-E', criterion: '結果閱讀經既有KFC active response路徑增加興趣；保存／略過走passive路徑，不改興趣且無錯過懲罰。', source: 'src/sim/akb-life.ts', implemented: true, runtime_verified: false, evidence },
    { id: 'H888-F', criterion: '沿用既有學生、輪班、工作、照顧與地域life cue；不以東京出席、工時或粉絲資歷鎖定路線。', source: 'src/sim/akb-life.ts', implemented: true, runtime_verified: false, evidence },
    { id: 'H888-G', criterion: '凍結growth-0.122.0 engine/life pair，active升至growth-0.123.0；schema維持1並以dispatcher/save allowlist保留.122。', source: 'src/sim/engine-v122.ts; src/sim/akb-life-v122.ts; src/sim/engine.ts; src/sim/save.ts; output/h888/frozen-v122-sha256.json', implemented: true, runtime_verified: false, evidence },
    { id: 'H888-H', criterion: 'H865核對八名underfloor 1–7期成員已計過完全相同結果topic；因此owner links、人年與floor crossing均為0，完整分母維持unknown。', source: 'member-year-owner-topic-crosswalk-h888.json; output/h887/h865-opportunity-scan.json', implemented: true, runtime_verified: false, evidence },
  ],
  runtime_verified: false,
  verification_note: 'Code, data and matrix wiring only. No compiler/build/tests/browser/gameplay/save-load/replay run; .122 restore and .123 encounter behavior are not runtime verified.',
});
playable.updated_at = '2026-11-30';
playable.engine_version = 'growth-0.123.0';
save(playableFile, playable);

const budgetFile = 'config/qa/content-budget-matrix.json';
const budget = read(budgetFile);
if (budget.latest_2013_fifth_election_results_h888) throw new Error('H888 content budget record already exists.');
budget.latest_2013_fifth_election_results_h888 = {
  id: 'H888',
  status: 'source_enrichment_and_runtime_route_on_existing_2013_election_topic',
  year: 2013,
  baseline_group_topic_lower_bound: 10,
  new_distinct_source_backed_group_topic_families: 0,
  updated_group_topic_lower_bound: 10,
  source_id: 'AKB15-S2404',
  claim_id: 'AKB15-C2402',
  event_family_id: '2013_32nd_single_senbatsu_election_final_results',
  existing_underfloor_member_topic_links: 8,
  incremental_owner_links: 0,
  member_year_floor_crossings: 0,
  runtime_moments_added: 0,
  playable_routes_added: 1,
  full_2013_event_denominator: null,
  overall_completion_percent: null,
  runtime_verified: false,
  note: 'The official 64-rank result page corroborates the existing election family and extends its existing player interaction. H865 confirms the eight source-resolved underfloor 1–7期 rows already counted this exact topic; do not add the family a second time. The 2013 group/shared lower bound remains 10.',
};
save(budgetFile, budget);

fs.mkdirSync('docs/research', { recursive: true });
fs.mkdirSync('docs/qa', { recursive: true });
fs.mkdirSync('data/research/2026-10-25-member-chronology', { recursive: true });
fs.writeFileSync('docs/research/akb-2013-fifth-election-result-summary-route-h888.md', `# H888｜2013年第五回總選官方結果頁與可選摘要互動

## 基線

H887後的H865有效人年union為778／1,413列達floor（55.1%）；最低／preferred gap為1,210／2,571，2013 priority gap為22列／68槽。完整member-year分母與總體完成率unknown。

## 來源與既有題材去重

AKB48官方[結果公告](https://www.akb48.co.jp/news/detailpage/11255)於2013-06-08公布最終結果，記錄在Nissan Stadium舉行，並列出第1至64名。官方[選舉規則公告](https://www.akb48.co.jp/news/detailpage/10874)支持四組各16名，以及前16名作為32nd單曲選拔。前三名為指原莉乃、大島優子、渡辺麻友。本文不重製完整64名表或票數。

新增AKB15-S2404／C2402，更新兩個既有中央結果紀錄及32筆既有人年結果列的來源鏈；新中央事件0、新member-event 0。H865核對仍低於1–7期floor的岩佐美咲、佐藤すみれ、佐藤亜美菜、松井咲子、前田亜美、倉持明日香、梅田彩佳、片山陽加：八人都已連到完全相同的2013_32nd_single_senbatsu_election_final_results topic。這批只強化來源，不新增owner link、floor crossing或改變年度缺口。渡辺麻友在結果中以官方姓名呈現；既有候選身份政策仍禁止新建canonical owner link。

## 玩法接線

沿用既有KFC_ELECTION_FINAL卡及32nd發售日回聲，不另造重複總選事件。保留原來2小時閱讀前16名選拔；新增1小時官方結果摘要（前三名、64個名次與四組規則）、免費保存結果頁、免費略過。依玩家學生、輪班、工作、照顧及地域狀態提供生活提示。閱讀依現有active response累積少量興趣；保存和略過走passive response，不改興趣。所有選項均不推定玩家投票、購買CD、觀看直播、前往東京或得到成員私人回應。

## 版本／驗收界線

先凍結growth-0.122.0 engine／life pair；active升為growth-0.123.0，moment registry升至v106，save schema維持1，加入.122舊版分派與save allowlist。靜態檢視source、event、member-event、選項回應、記憶回聲、engine dispatcher及矩陣；沒有執行compiler、build、tests、browser、gameplay、save/load或replay，因此此route為code-wired-unverified，runtime verified仍0。

## 本輪數字

新增source 1、claim 1；既有中央event enrich 2、member-event rows enrich 32；新owner links 0、新member-year rows 0、新distinct group topic 0；新可選玩家route 1。known-row達floor維持778／1,413＝55.1%，minimum／preferred gap維持1,210／2,571，2013 gap維持22列／68槽。2013 group/shared研究lower bound維持10，full denominator unknown。

下一個入口：回到1–7期及歷代神8underfloor人年，先從具名且可證實已發生的群體演出／媒體as-run紀錄找真正未計topic；不能用Sony媒體安排頁代替已播／已出演證據，也不能從完整隊伍或工作表自行推出演出者。
`);
fs.writeFileSync('docs/qa/h888-2013-election-results-static-acceptance.md', `# H888 靜態驗收｜2013年第五回總選結果互動

| 檢查 | 結果 | 證據／界線 |
|---|---|---|
| 官方史實來源 | 通過 | AKB15-S2404官方64名最終結果；AKB15-S690官方四組／前16規則；AKB15-C2402。 |
| 來源與既有topic去重 | 通過 | 8名underfloor 1–7期成員的2013選舉topic已在H887基線；新增owner=0、floor crossing=0。 |
| 選項與反應路徑 | 靜態接線 | 原16名路線保留；結果閱讀、免費保存、免費略過新增。passive路徑不改興趣；未實玩。 |
| 記憶回聲 | 靜態接線 | 結果閱讀／保存可在32nd單曲發售卡形成個人閱讀回聲；不代表購買、投票或出席。 |
| 舊版相容 | 靜態接線 | .122凍結pair、.123active dispatcher、schema1 allowlist已更新；未載入／回放舊存檔。 |
| 建置／遊戲驗收 | 未執行 | 本輪沒有compiler、build、tests、browser、gameplay、save/load或replay。runtime_verified=false。 |

## 數量

- H865 known rows：778／1,413達floor（55.1%）；minimum／preferred gap 1,210／2,571；2013 gap 22 rows／68 slots。
- History matrix：667 rows／665 checks；reference-only 47；code-wired-unverified 27；runtime-verified 0。
- Playable matrix：186 features／1,757 criteria；H888為code-wired-unverified。
- 完整人年分母及overall completion percentage：unknown。
`);
fs.writeFileSync('data/research/2026-10-25-member-chronology/player-route-h888.json', `${JSON.stringify({
  schema: 'akb-player-route-1', id: 'H888', status: 'runtime_code_wired_unverified', engine_version: 'growth-0.123.0', frozen_previous_engine: 'growth-0.122.0', save_schema: 1,
  historical_moment_id: 'akb-2013-election-final', related_event_id: 'akb-2013-senbatsu-election-final-results-and-center-transition',
  source_ids: ['AKB15-S2404', 'AKB15-S690'], claim_ids: ['AKB15-C2402'],
  encounter: { available: '2013-06-08', reuse_existing_moment: true, new_moment: false, exposure_chance: 'existing moment value retained; H888 does not alter encounter RNG' },
  choices: [
    { id: 'akb-kfc-lineup-read', response: 'kfc-lineup-read', hours: 2, money: 0, interest: 'active existing path', description: 'Read existing 32nd single senbatsu top-16 roster.' },
    { id: 'akb-kfc-results-read', response: 'kfc-results-read', hours: 1, money: 0, interest: 'active path; small interest gain', description: 'Read official top three and 64-rank/four-group summary; no vote totals.' },
    { id: 'akb-kfc-results-save', response: 'kfc-results-save', hours: 0, money: 0, interest: 'unchanged', description: 'Save a free official result-page reminder.' },
    { id: 'akb-kfc-results-pass', response: 'kfc-results-pass', hours: 0, money: 0, interest: 'unchanged', description: 'Skip freely with no miss penalty.' },
    { id: 'akb-kfc-lineup-defer', response: 'kfc-lineup-defer', hours: 0, money: 0, interest: 'unchanged', description: 'Keep the existing August 21 release reminder.' },
    { id: 'akb-kfc-lineup-pass', response: 'kfc-lineup-pass', hours: 0, money: 0, interest: 'unchanged', description: 'Skip the existing top-16 roster route freely.' },
  ],
  life_cue: 'Existing cue adapts to school, rotating shifts, work, caregiving and region. No travel or broadcast access is assumed.',
  memory_echo: 'Saved/read result memory may echo at the existing 2013-08-21 32nd single release moment. It records prior in-game reading only.',
  owner_topic_delta: { new_member_event_rows: 0, new_owner_links: 0, new_member_year_rows: 0, floor_crossings: 0, denominator: null },
  verification: { static_wiring: true, runtime_verified: false, build_tests_browser_gameplay_save_replay: false },
}, null, 2)}\n`);

const prefix = `# H888｜2013年第五回總選官方64名結果摘要互動：來源補強與既有路線擴充

- AKB48官方結果公告AKB15-S2404／C2402核實2013-06-08於Nissan Stadium開票、64名最終順位及前三；沿用既有64名選舉topic與32nd單曲互動。
- H865去重後，八名仍低於1–7期年度floor的具名成員均已計過同一topic；今輪新增owner link 0、floor crossing 0。更新32筆既有人年結果列的來源鏈，不重複加成員年度覆蓋。
- 新增可選1小時官方結果摘要、免費保存及免費略過，保留原16人名單與8月發售回聲；凍結growth-0.122.0，active升至growth-0.123.0／moments v106／schema1。
- H865 coverage維持778／1,413＝55.1%，gap1,210／2,571，2013 22 rows／68 slots；history 667／665，47 reference-only、27 code-wired、runtime0；playable 186／1,757。完整人年分母unknown。
- 只有來源／資料帳目與靜態接線紀錄；未跑compiler/build/tests/browser/gameplay/save-load/replay。詳見[研究稿](docs/research/akb-2013-fifth-election-result-summary-route-h888.md)、[QA](docs/qa/h888-2013-election-results-static-acceptance.md)、[route JSON](data/research/2026-10-25-member-chronology/player-route-h888.json)及[交接](CODEX_HANDOFF.md)。`;
prepend('README.md', prefix, '# H888｜2013年第五回總選官方64名結果摘要互動');

prepend('PROGRESS.md', `# 最新進度｜H888（2026-11-30：2013第五回總選結果來源補強與可選玩家摘要）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H887後H865有效人年union為778／1,413列達floor（55.1%），minimum／preferred gap 1,210／2,571；2013 priority gap22列／68槽。完整member-year denominator與overall completion unknown。History matrix666／664、47 reference-only、26 code-wired-unverified、runtime0；playable185／1,749。Active growth-0.122.0／moments v105／schema1。
- **本輪新增：**新增AKB15-S2404／C2402，沿用兩個既有選舉中央event並補強32筆既有人年結果列的官方來源鏈；新中央event0、新member-event0、新owner link0、新人年0、新distinct group topic0。H865證實八名underfloor 1–7期名單均已計同一個2013選舉topic；重複入帳會錯誤縮小缺口。新增一條既有KFC_ELECTION_FINAL路線摘要：原16名選拔閱讀保留，另加1小時官方前三／64名次摘要、免費保存、免費略過；可於32nd發售卡回響。
- **實際驗證：**[AKB48官方結果公告](https://www.akb48.co.jp/news/detailpage/11255)列2013-06-08於Nissan Stadium開票及64名次；[官方規則公告](https://www.akb48.co.jp/news/detailpage/10874)支持四組各16名、前16名選拔。來源／資料對帳腳本執行前檢查通過並寫入；H865輸出維持778／1,413、gap1,210／2,571、2013 gap22／68。程式／矩陣僅作靜態接線檢視，未跑compiler/build/tests/browser/gameplay/save-load/replay。
- **版本／矩陣：**凍結growth-0.122.0 engine/life，SHA見output/h888/frozen-v122-sha256.json；active升growth-0.123.0、moments v106、schema1，save allowlist與engine dispatcher保留.122。History 667／665、47 reference-only、27 code-wired-unverified、runtime verified0；playable186／1,757。H888為code-wired-unverified，不是已實玩。
- **未完成／缺漏：**member-year known-row floor仍778／1,413＝55.1%，本輪不變；minimum／preferred gap1,210／2,571，2013 gap22列／68槽。full denominator及overall completion unknown。八位2013結果列來源增強不等於新topic。UI實際顯示、相容舊存檔、save/load/replay及行為尚未驗。沒有找到新的owner yield，不能宣稱priority group-work批次完成。
- **下一入口：**回到1–7期及歷代神8underfloor，查一個不同且未計過的公開群體工作家族；優先以as-run／實際演出來源證明具名參與者。Sony 2006媒體安排頁只證明列有預定節目及名單，播出與實際出席仍unknown，不可拿來補owner。接續檢查2006–2007同期節目／現場紀錄是否有可直接讀取的完成證據。

產物：[研究稿](docs/research/akb-2013-fifth-election-result-summary-route-h888.md)、[靜態QA](docs/qa/h888-2013-election-results-static-acceptance.md)、[route JSON](data/research/2026-10-25-member-chronology/player-route-h888.json)、[owner去重crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h888.json)、[來源／owner reconciler](scripts/reconcile-h888-2013-election-results-source-and-owner-screen.mjs)、[H865](output/h888/h865-opportunity-scan.json)。`, '# 最新進度｜H888');

prepend('TASKS.md', `# H888｜2013第五回總選官方64名結果摘要互動（code-wired-unverified）

- [x] 直接開啟AKB48官方最終結果公告及官方規則頁；核實2013-06-08、Nissan Stadium、64名次、前三名、四組各16與前16名單曲選拔規則。
- [x] H865 duplicate screen：八名underfloor 1–7期成員已連至同一選舉topic；32筆既有結果列補強來源，新增owner/member-event/member-year/group topic均0，floor crossing0。
- [x] 擴充既有KFC_ELECTION_FINAL：保留16人名單，新增1小時官方摘要、免費保存及免費略過；保存／略過無興趣或錯過懲罰，沿用發售日記憶回聲。
- [x] 凍結.122 engine/life；active升.123、moments v106、schema1，新增.122舊版engine分派與save allowlist。
- [x] 更新H865來源去重、history/playable/content matrices、source inventory、研究／QA/route JSON、README、PROGRESS及handoff。
- [ ] UI、runtime、save/load、replay與舊存檔載入相容未驗；本輪未執行compiler/build/tests/browser/gameplay/save-load/replay。
- [ ] 後續回到1–7期／歷代神8underfloor，搜尋未重複且可由as-run／實際演出來源證明的group-work；不以預定節目表推演出演。`, '# H888｜2013第五回總選官方64名結果摘要互動');

prepend('SOURCE_INVENTORY.md', `# H888｜2013年第五回總選官方64名結果來源補強（2026-11-30）

- **AKB15-S2404／C2402（A級官方同期結果公告）**：[AKB48官方結果頁](https://www.akb48.co.jp/news/detailpage/11255)直接開啟後確認日期2013-06-08、最終開票在Nissan Stadium、列出64名次，前三名依次為指原莉乃、大島優子、渡辺麻友。官方[規則公告AKB15-S690](https://www.akb48.co.jp/news/detailpage/10874)另支持四組各16名及前16名列入32nd選拔。只保存metadata／簡短改述，不複製完整票數表。
- **既有topic／owner去重：**該2013 final-election topic已在32筆member-event中計數；其中31筆為canonical person record，1筆渡辺麻友candidate identity。八名underfloor 1–7期人年均已持有同topic；H888因此補來源而非新增owner。candidate身份仍不硬配。
- **玩法：**沿用akb-2013-election-final，新增可選官方結果摘要、免費保存及略過；舊16人選拔route保留。對應來源、claim及owner screen見[H888研究稿](docs/research/akb-2013-fifth-election-result-summary-route-h888.md)。`, '# H888｜2013年第五回總選官方64名結果來源補強');

prepend('CODEX_HANDOFF.md', `# 最新交接｜H888（2026-11-30；官方2013總選結果摘要route，code-wired-unverified）

- **Runtime：**active growth-0.123.0／moments v106／save schema1。H888前凍結src/sim/engine-v122.ts＋src/sim/akb-life-v122.ts，manifest output/h888/frozen-v122-sha256.json；frozen life仍使用moments v105。Dispatcher與save allowlist靜態保留.122，未實際載入舊存檔。
- **Route：**沿用KFC_ELECTION_FINAL與既有akb-2013-election-final moment。AKB15-S2404/C2402補官方2013-06-08、Nissan Stadium、64名最終名次及前三；AKB15-S690支持四組各16、前16名選拔。保留原16人名單及32nd發售回聲；新增1h摘要、免費保存、免費略過。read走active興趣路徑；save/pass不改興趣，不推定投票、購買、到場或成員私下回應。
- **Owner screen：**S2404/C2402 source-enrich兩個既有central events及32筆既有人年結果列。H865證實underfloor岩佐美咲3/5、佐藤すみれ2/5、佐藤亜美菜2/5、松井咲子4/5、前田亜美3/5、倉持明日香4/5、梅田彩佳4/5、片山陽加3/5已計同topic；新增owner links0、floor crossings0。渡辺麻友仍為candidate identity不新連。
- **數據：**H865 778／1,413已知列達floor＝55.1%，gap1,210／2,571；2013 22 rows／68 slots。history 667／665、47 reference-only、27 code-wired-unverified、runtime verified0；playable186／1,757。完整分母／overall completion unknown。研究lower bound 2013 group/shared維持10。
- **產物：**研究稿docs/research/akb-2013-fifth-election-result-summary-route-h888.md；QA docs/qa/h888-2013-election-results-static-acceptance.md；player route data/research/2026-10-25-member-chronology/player-route-h888.json；owner crosswalk data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h888.json；reconciler scripts/reconcile-h888-2013-election-results-source-and-owner-screen.mjs。
- **驗收界線：**來源／owner reconciler已執行寫入；沒有跑compiler/build/tests/browser/gameplay/save-load/replay。不得稱runtime verified。下一入口：查2006–2007同期group-work as-run／實際演出證據；Sony媒體schedule只證明listed schedule，不確定播出或個人出演，不能自動計owner。`, '# 最新交接｜H888');

prepend('DEBUG_HANDOFF.md', `# 最新debug handoff｜H888；growth-0.123，code-wired-unverified

- H888凍結pair：src/sim/engine-v122.ts、src/sim/akb-life-v122.ts；hash與bytes見output/h888/frozen-v122-sha256.json。frozen life仍匯入moments v105。Active src/sim/engine.ts為growth-0.123.0，dispatcher四條路徑（create/resources/choiceReason/command）應將.122 session送回v122；save schema仍1並允許.122。
- 新moment registry src/world/akb-moments-v106.ts沿用既有KFC event，補AKB15-S2404。Active life v106 import；三個新responses為kfc-results-read/save/pass，在KFC_LINEUP_RESPONSES、active/passive/recall sets註冊；結果摘要選項在KFC_ELECTION_FINAL；發售日memory echo能讀results-read/save。
- 來源資料C2402附於兩個既有central result records及32筆topic rows；新owner credits是空陣列，刻意避免重計H779已有的2013結果topic。H865 writes output/h888/h865-opportunity-scan.json。
- 目前只有code/data/matrix靜態對照；未執行TypeScript compiler、build、unit tests、browser、gameplay、save/load或replay。往後驗收要核對資源（1h read／0h save/pass）、興趣變化（read +3、save/pass 0）、32nd release echo、舊v.122 session dispatcher及schema1載入。
- Known row metrics與H887相同：778/1413、55.1%、gap1210/2571；2013 priority 22 rows/68 slots。完整母數unknown。`, '# 最新debug handoff｜H888');

console.log(JSON.stringify({
  history: { rows: history.counts.rows, checks: history.counts.checks, code_wired: history.counts.code_wired_unverified, runtime_verified: history.counts.runtime_verified_contracts },
  playable: { features: playable.features.length, criteria: playable.features.reduce((total, feature) => total + (feature.acceptance?.length || 0), 0) },
  group_topic_lower_bound: budget.latest_2013_fifth_election_results_h888.updated_group_topic_lower_bound,
}, null, 2));
