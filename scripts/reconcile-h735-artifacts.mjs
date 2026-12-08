import fs from 'node:fs';

const read = (path) => fs.readFileSync(path, 'utf8');
const json = (path) => JSON.parse(read(path));
const writeJson = (path, data) => fs.writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const write = (path, text) => fs.writeFileSync(path, text, 'utf8');
const out = 'output/h735';
if (!read('src/sim/engine.ts').includes("ENGINE_VERSION = 'growth-0.85.0'")) throw new Error('Apply H735 runtime before reconciling its matrices.');

const candidates = [
  {
    id: 'akb-2010-kamikyokutachi-first-weekly-album-no1',
    category: 'music_and_products',
    sources: ['AKB15-S1387', 'AKB15-S1388', 'AKB15-S1389'],
    claims: ['AKB15-C1393', 'AKB15-C1394', 'AKB15-C1395'],
    decision: 'selected',
    rationale: 'Three existing sources cover the release, edition listings and dated first-week chart report; it supports a short, optional fan-life story without vote eligibility, event attendance, purchase, or a named-member claim.',
  },
  {
    id: 'akb-2010-election-appeal-comment-distribution-2010-05-19',
    category: 'selection_and_song_ranking',
    sources: ['AKB15-S1393'],
    claims: ['AKB15-C1400'],
    decision: 'reserve_for_later',
    rationale: 'A real official daily roster exists, but the printed 米沢瑠美 team label is unresolved and election participation routes need their own eligibility and timing design.',
  },
  {
    id: 'akb-2010-anime-expo-los-angeles-guest-appearance-and-reported-meet-and-greet',
    category: 'concerts_and_tours',
    sources: ['AKB15-S1452', 'AKB15-S1453', 'AKB15-S1454', 'AKB15-S1455', 'AKB15-S1456'],
    claims: ['AKB15-C1458', 'AKB15-C1459', 'AKB15-C1460', 'AKB15-C1461', 'AKB15-C1462'],
    decision: 'reserve_for_later',
    rationale: 'Official plans, one attendee report and separate event-wide estimates need more travel, roster and access separation than fits this small catalogue-first slice.',
  },
];
const criteria = [
  ['A', '先凍結 growth-0.84 engine/life，再啟用 growth-0.85；schema 1 保留。', 'output/h735/frozen-v84-sha256.json; src/sim/engine-v84.ts; src/sim/akb-life-v84.ts'],
  ['B', '0.84 保持可由 create、resources、choiceReason、command 四個 dispatcher 路由；舊版 aliases 保留。', 'src/sim/engine.ts; src/sim/save.ts'],
  ['C', '只在 ORICON 報道公開日 2010-04-13 之後觸發；事件日期 4/19 付榜期另存。', 'AKB15-S1389; src/world/akb-moments-v74.ts'],
  ['D', '「首次」只描述 AKB48 專輯週間榜首位，不寫成首次發行專輯或全體認知轉折。', 'AKB15-C1395; docs/research/akb-2010-kamikyokutachi-runtime-h735.md'],
  ['E', '29.5萬枚標成 ORICON 報道的初週作品銷量，不能推成人數、粉絲數、出貨量或累計量。', 'AKB15-S1389; src/world/akb-moments-v74.ts'],
  ['F', '通常盤與劇場盤的目錄差異各自歸因官方頁面，原頁刊登時間、當年庫存及地區供貨不推定。', 'AKB15-S1387; AKB15-S1388'],
  ['G', '玩家可免費讀榜、比較目錄或保存日期；也保留略過，不設購買／投票／到場選項。', 'src/sim/akb-life.ts'],
  ['H', '有學生、輪班與一般工作時段的不同時間提示，但不推定假期、收入、家中訊號或CD可得性。', 'src/sim/akb-life.ts'],
  ['I', '2008／2009舊歌記憶只在玩家曾實際留下該事件記憶時接回；新飯可由本日獨立開始。', 'src/sim/akb-life.ts'],
  ['J', '只在玩家先讀過本卡後，才將春季專輯週榜與年末單曲年度榜接成個人閱讀回聲，並區分榜種。', 'src/sim/akb-life.ts'],
  ['K', '玩家反應只改變自身興趣、時間與記憶；不改唱片銷量、榜單結果、成員履歷或人氣。', 'src/sim/akb-life.ts'],
  ['L', '不添加個人成員事件、名單或人年 credit；此卡是全團作品史料。', 'member-year-coverage.json; member-roster-register.json'],
  ['M', '重用 H324 已入庫來源、主張及 group event；沒有複製新的歷史列或重複計件。', 'H324 research; events.json; claims.json; sources.json'],
  ['N', '中央 group event 維持 research_only；QA 只標 partial mechanism，不標 runtime verified。', 'events.json; config/qa/history-interaction-matrix.json'],
  ['O', 'playable matrix 有獨立 H735 feature 並更新版本及數量；所有 runtime_verified 仍為 false。', 'config/qa/playable-slice-matrix.json'],
  ['P', 'history interaction matrix 增加 H735 並重算列數、partial/gap/reference，舊列狀態不變。', 'config/qa/history-interaction-matrix.json'],
  ['Q', '本輪如實比較3個既有候選，選擇 album/chart family；成員年度 reserve 仍 18 families／50 leads。', 'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h735.json'],
  ['R', 'source links、凍結 SHA、版本路由與回聲條件由 H735 靜態 audit 檢查。', 'scripts/audit-h735-static.mjs'],
  ['S', 'research、靜態接線、R15 資料驗證與實際遊戲／存檔驗證分開記錄。', 'docs/qa/h735-kamikyokutachi-report.md'],
];

const playable = json('config/qa/playable-slice-matrix.json');
if (playable.engine_version !== 'growth-0.84.0' || playable.features.some((feature) => feature.id.startsWith('H735-'))) throw new Error('Playable matrix baseline does not match H735 or already contains H735.');
const feature = {
  id: 'H735-2010-kamikyokutachi-album-chart-memory',
  title: 'Let an optional 2010 album-chart report connect a new fan or a player’s earlier song memories to the year-end single chart',
  status: 'runtime_code_wired_unverified',
  scope: 'On the source publication date, a Japan-scope ORICON news encounter reports the 4/19 weekly chart issue, AKB48’s first album weekly No. 1, and 295,000 first-week copies. The current official catalogue lists distinct regular and theater editions; its page does not prove 2010 regional stock or player access. Free reading, catalogue comparison, saving and skipping remain available.',
  acceptance: criteria.map(([letter, criterion, source]) => ({ id: `H735-${letter}`, criterion, source, implemented: true, runtime_verified: false })),
  runtime_verified: false,
  evidence: [
    ...candidates[0].sources,
    ...candidates[0].claims,
    'data/research/2026-10-25-akb-milestones/events.json#akb-2010-kamikyokutachi-first-weekly-album-no1',
    'docs/research/akb-2010-kamikyokutachi-first-weekly-album-no1-h324.md',
    'src/world/akb-moments-v74.ts', 'src/sim/akb-life.ts', 'src/sim/engine-v84.ts', 'src/sim/akb-life-v84.ts', 'src/sim/save.ts',
  ],
  verification_note: 'Static source/data/code/route/matrix audit only. No TypeScript compile, build, tests, browser, gameplay, save/load, old-save import or replay verification.',
};
playable.engine_version = 'growth-0.85.0';
playable.updated_at = '2026-11-24';
playable.features.unshift(feature);
writeJson('config/qa/playable-slice-matrix.json', playable);

const history = json('config/qa/history-interaction-matrix.json');
if (history.runtime !== 'growth-0.84.0' || history.rows.some((row) => row.id === 'H735')) throw new Error('History matrix baseline does not match H735 or already contains H735.');
history.runtime = 'growth-0.85.0';
history.date = '2026-11-24';
history.rows.unshift({
  id: 'H735',
  subject: '2010《神曲たち》官方版別目錄與 ORICON 首次專輯週榜第一：老飯／新飯的個人回看路徑',
  year_range: '2010',
  claim_ids: candidates[0].claims,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '重用 H324 已核實的三個來源、三項主張與團體 event；沒有新增 source/claim/event/member/year row。',
  runtime_status: 'partial_mechanism',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.85.0',
  acceptance_contract: 'At ORICON publication on 2010-04-13, offer a Japan-scope optional story about the 4/7 album release and 4/19 chart issue. State that the album is AKB48’s first album weekly No. 1 and ORICON reported 295,000 first-week copies; do not infer people or fandom size. Current official catalog pages list regular/theater contents but not historic stock or player access. Offer free chart reading, catalogue comparison or saving; a skip stays valid. Only player-specific earlier memories may connect the album to earlier song exposure or the December single chart. No purchase, attendance, private member response or popularity change is modeled.',
  evidence: [
    ...candidates[0].sources.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...candidates[0].claims.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2010-kamikyokutachi-first-weekly-album-no1',
    'docs/research/akb-2010-kamikyokutachi-first-weekly-album-no1-h324.md',
    'src/world/akb-moments-v74.ts', 'src/sim/akb-life.ts',
  ],
  note: 'One group catalogue/chart encounter only. Member assignment and member-year denominator unchanged; group-event row remains research_only. Runtime code-wired, not played or compatibility-verified.',
});
history.counts.rows = history.rows.length;
history.counts.checks = history.rows.length;
history.counts.partial_mechanism = history.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
history.counts.gap = history.rows.filter((row) => row.runtime_status === 'gap').length;
history.counts.reference_study_only = history.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
history.counts.runtime_verified_contracts = history.rows.filter((row) => row.runtime_verified).length;
writeJson('config/qa/history-interaction-matrix.json', history);

const manifest = {
  id: 'H735-runtime-vertical-slice',
  date: '2026-11-24',
  status: 'runtime_code_wired_unverified',
  runtime_verified: false,
  base_to_addition: {
    baseline: {
      package: '0.84.0', engine: 'growth-0.84.0', moments: 'v73', members: 'v43', playable_features: 151,
      history: { rows: 589, checks: 589, partial_mechanism: 65, gap: 522, reference_study_only: 2, runtime_verified: 0 },
      known_member_year_rows: 1331, known_lower_bound_meeting_reference_target: 526, remaining_topic_assignment_slots: 1689,
      candidate_reserve: { families: 18, assignment_leads: 50 },
    },
    additions: {
      package: '0.85.0', engine: 'growth-0.85.0', moments: 'v74', members: 'v43', new_runtime_moments: 1, playable_features: 152,
      history: { rows: history.rows.length, checks: history.rows.length, partial_mechanism: history.counts.partial_mechanism, gap: history.counts.gap, reference_study_only: history.counts.reference_study_only, runtime_verified: history.counts.runtime_verified_contracts },
      sources_added: 0, sources_reused: 3, claims_added: 0, claims_reused: 3, group_events_added: 0, group_events_reused: 1,
      member_events_added: 0, member_year_rows_added: 0, member_year_topic_credit_added: 0,
      member_year_rows_after: 1331, known_lower_bound_meeting_reference_target_after: 526, remaining_topic_assignment_slots_after: 1689,
      candidate_families_compared: 3, candidate_reserve: { families: 18, assignment_leads: 50 },
    },
  },
  selection: { source_index: 'data/research/2026-10-25-akb-milestones/akb-runtime-gap-and-candidate-reserve-h573.json', selected_event: candidates[0].id, candidates },
  compatibility: {
    frozen_version: 'growth-0.84.0', frozen_files: ['src/sim/engine-v84.ts', 'src/sim/akb-life-v84.ts'],
    freeze_hash_manifest: 'output/h735/frozen-v84-sha256.json', engine_dispatchers: ['create', 'resources', 'choiceReason', 'command'],
    save_schema: 1, previous_version_allowlist_kept: true, old_save_or_replay_loaded: false,
  },
  criteria: criteria.map(([letter, criterion, source]) => ({ id: `H735-${letter}`, criterion, evidence: source, implemented: true, runtime_verified: false })),
  verification: { static_audit: 'pending', r15_research_validator: 'pending', gameplay: false, save_load: false, replay: false, build_or_test_suite: false },
  limits: ['The ORICON number is a first-week work-copy measure, not a count of purchasers or fans.', 'The current official product pages do not establish 2010 local stock, international reach, or any player purchase.', 'No member event or member-year credit was created.', 'Runtime and compatibility remain unverified until an actual authorized play/load/replay check.'],
};
writeJson('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h735.json', manifest);

const research = `# H735｜2010《神曲たち》：首張專輯週榜第一成為可選玩家記憶\n\n**研究及編寫日期：2026-11-24｜事件資料截點：2010-04-07至2010-04-19｜狀態：runtime code-wired，未實玩**\n\n## 核實史實與來源\n\nAKB48現行官方唱片目錄列《神曲たち》通常盤於2010-04-07發售，目錄列16首CD曲目及三段振付映像DVD；另一頁列劇場盤14首與audio commentary CD。這兩個頁面證明官方目前列出的產品資料，不提供原頁刊載時間、2010年各地庫存、供貨渠道或玩家是否能買到。[官方通常盤](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=1)／[官方劇場盤](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=2)\n\nORICON於2010-04-13 04:00刊出的報道稱專輯在4月7日發售，取得4月19日付週榜首位，是AKB48首次取得專輯週間榜首；報道記作初週29.5萬枚。此處「首次」限定為專輯週間首位，29.5萬枚是作品銷售單位，不是人數、買家、聽眾、粉絲或累計銷量。[ORICON同期報道](https://www.oricon.co.jp/news/75255/full/)\n\n這三項來源、三項主張與團體事件已在H324研究批次入庫，本輪不複製歷史列。H735只把既有來源轉成一張可略過的runtime內容卡；中央事件仍為research_only。\n\n## 玩家故事設計\n\n玩家於2010-04-13可選擇讀榜、比較兩版官方目錄，或只記下發售日與榜期。三個選項花遊戲時間，不扣錢、不要求買碟、投票、請假或到場；一般略過仍有效。時間提示會按學生、輪班或工作狀況改寫，但不代表真實收入、休假或家庭資源。\n\n如果玩家此前確實留意過《大声ダイヤモンド》或《RIVER》，可把已保存的歌名記憶接到合輯；若沒有，這張專輯也可成為較晚入坑者認識舊曲的第一站。之後只有曾讀過本卡的玩家，才會在2010年末的單曲年度榜遭遇中看到專輯榜與單曲榜的個人閱讀回聲；兩者是不同類別。此處不虛構粉絲共識、成員私人反應或成員年事件。\n\nH735以三個已索引候選作比較：選用可直接支持合輯／榜單的H324 family；將選舉每日appeal roster留待另一切片處理；Anime Expo同時牽涉預定陣容、單一出席者記述及國際交通，先保留。三者比較屬有限候選決策，不是宣稱已研究完2010年全部事件。\n\n## 驗收狀態\n\n- 新增1張runtime moment、3個免費response；重用3 sources／3 claims／1 group event；source、claim、group-event及member-year資料列新增0。\n- 新增H735 playable與history matrix列。現有成員年分母仍unknown；已知人年1,331、參考下界526、剩餘topic slots 1,689；18 families／50 assignment leads是member-year reserve，本輪不動。\n- .84以engine-v84／akb-life-v84與SHA manifest凍結後升至.85；save schema維持1。矩陣與遊戲流程尚未執行驗證；靜態audit及R15結果後補。\n`;
write('docs/research/akb-2010-kamikyokutachi-runtime-h735.md', research);

const qa = `# H735 QA｜《神曲たち》專輯週榜第一互動\n\n- H735 靜態專項稽核：待執行。\n- 指定R15 research validator：待執行；需與H734既有失敗集合逐項比較。\n- TypeScript、build、tests、browser、gameplay、save/load、replay：未執行。runtime_verified仍為0。\n\n## 靜態驗收範圍\n\n1. .84 engine/life凍結SHA、.85 active version與四個舊版dispatcher。\n2. schema 1與先前engine aliases保留；沒有宣稱舊存檔實際載入成功。\n3. ORICON報道日、4月19日付榜期、4月7日發售日及「首次專輯週榜第一」各自分開。\n4. 29.5萬枚保持為ORICON初週作品銷售，不轉成人數／買家／粉絲。\n5. 通常盤與劇場盤目錄差異各自有來源，不推定歷史庫存或境外觸及。\n6. 讀榜、比目錄、存日期和skip均不要求消費、入場或請假；只保留玩家時間、興趣與記憶。\n7. 舊歌回聲須由玩家先前實際記憶觸發；新飯不補造早期歷史。\n8. 12月單曲年度榜的可選回聲與春季專輯榜分清；固定歷史排名不由選項改寫。\n9. H324三來源／三主張／一團體事件重用；無新成員或member-year credit。\n10. playable/history matrix新增H735且runtime_verified=false；中央事件仍research_only。\n\n## Known gaps\n\n本切片尚未跑H735專項靜態稽核與指定R15 validator，亦無任何實玩／相容性證據。海外2010即時新聞接觸與唱片供貨維持unknown。\n`;
write('docs/qa/h735-kamikyokutachi-report.md', qa);

const replaceLatest = (path, block, expectedMarker) => {
  const text = read(path);
  if (!text.startsWith(expectedMarker)) throw new Error(`${path} no longer has the expected latest block.`);
  const separator = text.indexOf('\n---\n');
  if (separator < 0) throw new Error(`${path} latest block has no separator.`);
  write(path, `${block}\n---\n${text.slice(separator + 5)}`);
};

const progress = `# H735 最新進度｜2010《神曲たち》專輯週榜第一互動\n\n## 基線 → 本輪新增 → 實際驗證 → 下一個入口\n\nH734基線：active .84／moments v73／members v43、Playable151、History589列／65 partial／522 gap／2 reference／0 runtime verified、known member-years1,331／526／1,689、成員reserve18/50、完整人年分母unknown → 從三個已索引2010 family比較後選H324《神曲たち》專輯週榜題材；重用3 sources／3 claims／1 group event、不添歷史列；加入1張新聞卡、3個免費response、條件式舊歌回聲與年末單曲榜個人回聲 → 凍結.84 engine/life後升至.85；矩陣新增1項feature／1項history row，moments v74、Playable152、History${history.counts.rows}/${history.counts.checks}/${history.counts.partial_mechanism}/${history.counts.gap}/${history.counts.reference_study_only}/0；R15及靜態audit待執行，實玩／存檔／replay未驗 → 下一入口：依已索引候選選一個不同年份／類型且來源完整的短切片；繼續限量比較三個候選並優先補強不同入坑年代的玩法。\n\n## 已完成\n\n- 直接重開[ORICON 2010-04-13報道](https://www.oricon.co.jp/news/75255/full/)：4/7發售、4/19付週間アルバムランキング、AKB48首次專輯週榜首位、初週29.5萬枚。這是作品銷售，不是人數。\n- 重開[官方通常盤目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=1)及[劇場盤目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=2)，保留兩版內容差異與庫存未知。\n- runtime加入2010-04-13新聞遭遇，讀榜／比目錄／存日期皆免費；學生、輪班及工作時間提示因生活情況不同。2008／2009歌曲舊記憶由玩家自己前置經歷決定；新飯能由此獨立入坑。12月年度榜只作已讀過此卡者的個人回聲。\n- .84已複製為engine-v84與akb-life-v84並記錄SHA，再升至package／engine .85；schema1與既有版本路由保留。\n- 來源／內容矩陣已列明本輪重用資料；無個人MB、成員事件或人年加項。\n\n## 未完成／缺漏\n\n- H735專項靜態audit與R15研究validator尚待跑；驗證結果未回填。\n- 2010海外即時文章觸及、實體唱片供應及玩家是否聽過／購買均unknown。\n- 新卡只有code-wired；沒有遊戲實玩、瀏覽器、存檔、replay或舊版相容性證據。\n- 完整成員人年分母及整體完成率unknown；不以H573舊runtime年度floor當目前完成率。\n\n## 下一步\n\n先完成H735靜態audit與指定R15資料驗證，保存逐項結果；然後從現有索引挑下一個不同類別，繼續直接提升玩家遭遇內容。\n`;
replaceLatest('PROGRESS.md', progress, '# H734 最新進度｜');

const tasks = `# 最新任務狀態 H735\n\n- [x] 從候選索引比較3個2010題材，選擇來源最完整、適合零消費玩家互動的《神曲たち》專輯週榜family。\n- [x] 核對ORICON報道日、榜期、首次專輯週榜首位與29.5萬枚初週銷量；分開官方兩版目錄資料及庫存未知。\n- [x] .84 engine/life快照已存並有SHA；.85版本啟用，schema 1與四路舊版dispatcher保留。\n- [x] 新增1 runtime moment、3個免費response、依玩家既有舊歌記憶的回聲及2010年末單曲年度榜回聲。\n- [x] H324來源／主張／團體事件重用；新增來源、主張、團體事件、成員事件、人年及topic credit皆0。\n- [x] 更新Playable/Historical interaction matrices至H735；所有runtime_verified維持false。\n- [ ] 執行H735專項靜態audit並存檔。\n- [ ] 執行指定R15 validator，對照H734失敗集合；逐項差異記錄。\n- [ ] 未執行實玩、build、tests、browser、save/load、replay；不得宣稱通過。\n- [ ] 驗證完後從既有索引比較最多3個下一類候選，持續推進。\n`;
replaceLatest('TASKS.md', tasks, '# 最新任務狀態 H734');

const handoff = `# 最新交接 H735｜growth-0.85：2010《神曲たち》專輯週榜第一互動\n\n- Active package/engine .85.0／moments v74／members v43／schema1。growth-0.84凍結於src/sim/engine-v84.ts及src/sim/akb-life-v84.ts；SHA見output/h735/frozen-v84-sha256.json；改寫前檔案見output/h735/prewrite-2026-11-24/manifest.json。\n- H735由H324已研究的事件接入：S1387/S1388是官方通常盤／劇場盤目錄；S1389是ORICON 2010-04-13 04:00報道，記4/7發售、4/19付專輯週榜、首次專輯週榜首位與29.5萬枚初週作品銷量。原頁時間、當年庫存、海外接觸與購買均未推定。\n- Three player-facing responses: chart read, catalogue compare, save date; skip remains. Early-song callback requires player’s prior 2008/2009 memory. December callback distinguishes album ranking from annual single ranking. All choices free of money cost or attendance claim. ExposureChance 0.20 is a simulation parameter only.\n- No central source/claim/group-event/member-event/member-year rows or credits added; H324 central group event remains research_only. No member is credited. Candidate comparison: 3; selected album family; member-year reserve unchanged 18/50.\n- Matrix top lines should read playable152, history590/590/66/522/2/0 (runtime verified0), known member-years1331/526/1689, denominator null. Exact totals in runtime-vertical-slice-h735.json.\n- H735 static audit and R15 validator are pending at handoff authoring. Runtime, browser, save/load/replay, TypeScript/build/tests remain unverified and were not run.\n- Detail: docs/research/akb-2010-kamikyokutachi-runtime-h735.md, docs/qa/h735-kamikyokutachi-report.md, data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h735.json.\n\n## 下一入口\n\n完成H735靜態audit及指定R15 research validator，之後從索引最多比較3個不同年份／類型候選。優先補能由新飯直接開始、又可在舊飯路線形成個人回聲的團體工作或公開媒體題材。\n`;
replaceLatest('CODEX_HANDOFF.md', handoff, '# 最新交接 H734｜');

const debug = `# 最新Debug交接 H735｜growth-0.85\n\n- .84 engine/life凍結：src/sim/engine-v84.ts、src/sim/akb-life-v84.ts；SHA見output/h735/frozen-v84-sha256.json。Active .85加入moments v74；members仍v43。\n- Active runtime moment id akb-2010-kamikyokutachi-first-weekly-album-no1；source IDs S1387/S1388/S1389；response IDs kamikyokutachi-chart-read、kamikyokutachi-editions-compare、kamikyokutachi-save-date。\n- Active life callback checks prior Oogoe/RIVER personal memories; new-fan route stands alone. 2010 annual-single callback checks previous album moment memory only. No state/schema change.\n- engine.ts should dispatch .84 to engine-v84 for create/resources/choiceReason/command; save schema remains 1 and all prior aliases stay in allowlist. Static audit pending.\n- Group event remains research_only; H735 history row partial_mechanism/unverified. No named member events or member-year changes.\n- Do not run build/TypeScript/tests/browser/gameplay/save-load/replay without a later explicit project instruction.\n`;
replaceLatest('DEBUG_HANDOFF.md', debug, '# 最新Debug交接 H734｜');

const readme = `# 最新版本｜H735 active growth-0.85\n\nH735將2010年《神曲たち》推出後的第一個AKB48專輯週間榜首位，寫成可略過的讀報遭遇。ORICON於4月13日刊出4月19日付榜單消息，報道初週29.5萬枚；這是作品銷售數，不是買家或粉絲人數。官方目前分列通常盤及劇場盤目錄，但頁面不證明當年各地存貨、境外觸及或玩家買過。\n\n玩家可免費讀榜、比較兩版目錄或只保存日期；先前真有《大声ダイヤモンド》／《RIVER》記憶者可由自己的舊歌記憶接入，新飯亦可從今天開始認識曲目。讀過本卡的玩家在年末單曲榜才會看到一次個人閱讀回聲，專輯榜與單曲榜分開。\n\nActive .85／moments v74／members v43／save schema 1；凍結.84並保留舊版路由。H735新增1 moment、3 response；重用3來源／3主張／1團體事件，無新成員人年。Playable152；History${history.counts.rows}/${history.counts.checks}/${history.counts.partial_mechanism}/${history.counts.gap}/${history.counts.reference_study_only}/0；H735仍未實玩。\n\n來源、驗收矩陣與進度見[H735研究](docs/research/akb-2010-kamikyokutachi-runtime-h735.md)、[QA](docs/qa/h735-kamikyokutachi-report.md)、[SOURCE_INVENTORY](SOURCE_INVENTORY.md)、[PROGRESS](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。\n`;
replaceLatest('README.md', readme, '# 最新版本｜H734 active growth-0.84');

const sourceSummary = `# H735來源狀態｜《神曲たち》專輯週榜第一互動\n\n- **AKB15-S1387**：[AKB48官方通常盤目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=1)，列2010-04-07發售、16首曲目、振付DVD與目錄價；頁面刊登日、2010庫存及供貨途徑unknown。\n- **AKB15-S1388**：[AKB48官方劇場盤目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=2)，與通常盤內容分開；不推定當年取得路徑。\n- **AKB15-S1389**：[ORICON同期報道](https://www.oricon.co.jp/news/75255/full/)，2010-04-13 04:00；記4/19付專輯榜第一與初週29.5萬枚。作品枚數不是人數或粉絲數。\n- 本批全部重用H324既有3來源／3主張／1團體事件；沒有增加史料列或成員年度 credit。H735 runtime code-wired；靜態/R15待驗，實玩未驗。\n`;
replaceLatest('SOURCE_INVENTORY.md', sourceSummary, '# H734來源狀態｜');

const report = `# H735研究批次｜2010《神曲たち》專輯榜首與兩版目錄\n\nORICON 2010-04-13報道專輯於4月7日發售，取得4月19日付週間アルバムランキング第一，並記AKB48首次專輯週榜首位、初週29.5萬枚。官方現行目錄分列通常盤與劇場盤。所有日付與版別差異依來源分開；作品枚數不是消費人數，官方頁不代表當年各地有貨。\n\nH735把H324既有來源轉成可選讀報、比目錄、存日期或略過；使用者的早期歌曲記憶可接合，新飯可即時入坑，年末單曲榜只在先讀過本卡時產生個人回聲。active .85／moment v74；重用3 sources、3 claims、1 group event；無成員／人年新增。事件仍research_only，runtime只標partial mechanism；結果與限制見PROGRESS及docs/qa/h735-kamikyokutachi-report.md。\n`;
replaceLatest('RESEARCH_REPORT.md', report, '# H734研究批次｜');

console.log(`H735 artifacts reconciled: playable=${playable.features.length}; history=${history.rows.length}/${history.counts.partial_mechanism}/${history.counts.gap}/${history.counts.reference_study_only}/0; candidate families compared=${candidates.length}.`);
