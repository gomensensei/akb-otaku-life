import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (path) => resolve(root, path);
const read = (path) => JSON.parse(readFileSync(rel(path), 'utf8'));
const writeJson = (path, value) => {
  const old = readFileSync(rel(path), 'utf8');
  const nl = old.includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(rel(path), `${JSON.stringify(value, null, 2).replace(/\n/g, nl)}${nl}`, 'utf8');
};
const prependBlock = (path, marker, block) => {
  const old = readFileSync(rel(path), 'utf8');
  if (old.includes(marker)) throw new Error(`H818 block already exists in ${path}`);
  const nl = old.includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(rel(path), `${block.replace(/\n/g, nl)}${nl}${old}`, 'utf8');
};

const rootData = 'data/research/2026-10-25-akb-milestones/';
const ledgerPath = rootData + 'akb-2016-member-work-canonical-ingest-h818.json';
const ledger = read(ledgerPath);
const content = read('config/qa/content-budget-matrix.json');
const history = read('config/qa/history-interaction-matrix.json');
const summary = read('output/r15-summary.json');
if (content.latest_2016_member_work_canonical_ingest_h818 || history.research_design_notes.some((note) => note.id === 'H818')) {
  throw new Error('H818 matrix or budget entry already exists; refusing to overwrite.');
}
if (summary.latest_research_batch !== 'H804') throw new Error(`Unexpected latest research batch: ${summary.latest_research_batch}`);

const h818Budget = {
  id: 'H818',
  title: '2016 source-backed member public-work families: bounded canonical ingestion',
  status: 'canonical_research_index_ingested_pending_validation',
  artifact: ledgerPath,
  report: 'docs/research/akb-2016-member-work-canonical-ingest-h818.md',
  qa: 'docs/qa/h818-report.md',
  baseline: 'H817',
  source_event_families_added: ledger.counts.group_events_added,
  sources_added: ledger.counts.sources_added,
  claims_added: ledger.counts.claims_added,
  owner_topic_rows_added: ledger.counts.member_event_rows_added,
  unique_owner_year_rows_updated: ledger.counts.unique_owner_year_rows_updated,
  member_year_rows_added: ledger.counts.member_year_rows_added,
  active_owner_topic_assignments: ledger.counts.member_event_rows_added,
  alumni_echo_families_excluded: ledger.exclusions.alumni_echo_families_not_ingested,
  withheld_name_variants: ledger.exclusions.withheld_identity_links,
  historical_kami8_known_rows: ledger.h8_rollup.known_rows,
  historical_kami8_gap_before: ledger.h8_rollup.gap_before,
  historical_kami8_gap_after: ledger.h8_rollup.gap_after,
  historical_kami8_gap_reduction: ledger.h8_rollup.gap_reduction,
  unique_event_demand: null,
  playable_events_added: ledger.counts.playable_events_added,
  acceptance_rows_added: ledger.counts.acceptance_rows_added,
  runtime_verified: ledger.counts.runtime_verified,
  full_2016_member_year_denominator: null,
  overall_completion_percent: null,
  validation: { status: 'pending', command: 'node scripts/validate-r15-research.mjs', runtime_verified: false },
  note: 'Ten source-backed public-work families are indexed for research, not player exposure. One shared CROW’S BLOOD family keeps eight exact owner links; 木崎／木﨑 remains withheld. Five alumni echoes and three group-only candidates stay outside active owner counts. H8 minimum assignment gap changes 36→34 only because two 渡辺麻友 topics are now adopted;柏木由紀 was already above the floor. Assignment slots are not event demand or completion percentage.',
};
content.latest_2016_member_work_canonical_ingest_h818 = h818Budget;

const historyNote = {
  id: 'H818',
  title: '2016 source-backed member public-work families: bounded canonical ingestion',
  status: 'canonical_research_index_ingested_pending_validation',
  artifact: ledgerPath,
  report: 'docs/research/akb-2016-member-work-canonical-ingest-h818.md',
  baseline: 'H817',
  source_event_families: ledger.counts.group_events_added,
  sources_added: ledger.counts.sources_added,
  claims_added: ledger.counts.claims_added,
  member_event_rows_added: ledger.counts.member_event_rows_added,
  updated_owner_year_rows: ledger.counts.unique_owner_year_rows_updated,
  new_member_year_rows: ledger.counts.member_year_rows_added,
  historical_kami8_gap_before: ledger.h8_rollup.gap_before,
  historical_kami8_gap_after: ledger.h8_rollup.gap_after,
  unique_event_demand: null,
  playable_events_added: 0,
  acceptance_rows_added: 0,
  runtime_verified: false,
  note: 'Source-backed 2016 group/member public works only. A member credit does not imply physical attendance, individual fan viewing/purchase, private familiarity, or universal local access. Five alumni echoes are excluded; unresolved source-name variant remains withheld. No runtime encounters, choices or acceptance criteria were added.',
};
history.research_design_notes.push(historyNote);
history.date = '2026-11-26';

summary.latest_research_batch = 'H818';
summary.latest_research_batch_date = '2026-11-26';
summary.latest_research_batch_note = 'H818 ingests ten bounded 2016 public-work families using eleven official/contemporary source records, ten claims and seventeen member-topic links across thirteen existing owner-year rows. The CROW’S BLOOD 25:30 schedule preserves source-listing date versus civil date; uncertain publication timing and 木崎／木﨑 identity are not forced. Five alumni echoes and three group-only candidates remain excluded. H8 assignment gap 36→34 reflects two adopted 渡辺麻友 topics, not unique event demand. Research-only; frozen runtime 0.11 and acceptance rows unchanged.';
summary.latest_research_batch_counts = {
  sources_added: 11,
  claims_added: 10,
  group_events_added: 10,
  member_event_rows_added: 17,
  member_year_rows_added: 0,
  owner_year_rows_updated: 13,
  playable_events_added: 0,
  acceptance_rows_added: 0,
  runtime_verified: false,
};

writeJson('config/qa/content-budget-matrix.json', content);
writeJson('config/qa/history-interaction-matrix.json', history);
writeJson('output/r15-summary.json', summary);

const sources = read(rootData + 'sources.json');
const claims = read(rootData + 'claims.json');
const events = read(rootData + 'events.json');
const sourcesById = new Map(sources.map((source) => [source.id, source]));
const eventsById = new Map(events.map((event) => [event.id, event]));
const familyRows = ledger.families.map((family) => {
  const event = eventsById.get(family.event_id);
  const sourceLinks = family.source_ids.map((id) => {
    const source = sourcesById.get(id);
    return `[${source.title}](${source.url})`;
  }).join('；');
  return `| ${event.title} | ${family.date} | ${family.owner_assignments.map((owner) => owner.name_ja).join('、')} | ${sourceLinks} |`;
}).join('\n');

const researchDoc = `# H818｜2016 成員公開工作：有界去重後的 canonical research index\n\n## 結果\n\n**H817 基線 → 本輪新增 → 實際驗證 → 下一入口：**10 個 bounded candidate families／17 個 owner-topic assignments／13 個既有人年 → 對 canonical topic 去重後納入 10 個 source-backed families、11 個來源、10 項 claims、17 條 member-event rows；更新 13 個既有人年，新增人年 0 → R15 指定驗證待跑；runtime、acceptance rows、playable events 均為 0 → H819 將已核題材做成一個不依賴消費、可錯過／延後／免費接觸的 conditional encounter design。\n\n## 已納入的作品家族\n\n| 家族／公開作品 | 日期口徑 | 成員歸屬（source-backed credit） | 主要來源 |\n|---|---|---|---|\n${familyRows}\n\n## 查證和資料界線\n\n- 官方目錄搜尋索引支持者與直接重開正文者分開記錄；講談社舊商品頁曾回403、Hulu作品頁用官方目錄結果支持，沒有標成全文直接抓取。山本彩唱片目錄與朝長美桜作品頁亦保留索引支持層級。\n- HKT月曆把日本テレビ《CROW’S BLOOD》25:30排在2016-07-23；該時刻換成民用日期為2016-07-24。本批保留原月曆標記並明示跨日，未把月曆日期當成頁面公告日期。\n- 兒玉遥東京、福岡兩場活動與写真集發售合併為一個出版家族；山本彩巡演依官方回顧只採確證的2016-11-22大阪最終場，2017 DVD是延後回看入口，不假設玩家在2016年已掌握全部場次。\n- 《CROW’S BLOOD》是單一共享作品家族，8 個 exact owner links；來源的「木崎ゆりあ」與 canonical「木﨑ゆりあ」仍不合併。沒有把8個演員 credit 寫成8段獨立名場面。\n- 五個畢業後 alumni echoes 和三個 group-only candidates 未計入 H818 active rows。獨立代表工作不足者只共享有來源的團體作品，不以人氣、消費或虛構私交補缺。\n- H8 known rows 仍為8；兩條渡辺麻友題材採納後最低 assignment gap 36→34。柏木由紀已有 H816 overlay 題材，H818兩條不再減少該差額。slot gap 不是獨立事件需求、母數或完成率。\n- 所有新增 records 標記 research-only。成員出演 credit 不代表每個地區能收看、玩家已觀看、成員實際到場、抽選成功或成員對玩家有私人認識。\n\n## 檔案和驗收\n\n- Ledger: ${ledgerPath}\n- Importer: scripts/ingest-h818-member-work.mjs\n- Partial-write recovery audit: output/h818/partial-write-recovery-2026-11-26/partial-write-audit.json\n- Prewrite snapshot: output/h818/prewrite-2026-11-26/manifest.json\n- R15 validator: node scripts/validate-r15-research.mjs（pending）\n- No build/game/browser/save/replay tests run; 0.11 runtime remains frozen.\n`;
const qaDoc = `# H818 QA｜2016 成員公開工作家族索引\n\n## 基線 → 新增 → 實際驗證 → 下一入口\n\n- **基線：**H817：694 checks／506 PASS／188 inherited FAIL；既有 694 個 check tuples unchanged，新增／變更 failure 0。\n- **本輪新增：**10 public-work families、11 sources、10 claims、17 member-event rows、13 existing owner-year rows updated、0 new member-year rows。\n- **實際驗證：**待執行 node scripts/validate-r15-research.mjs；需比較 H817 全部舊 tuple，並確認 H818 新 check、來源／claim／owner references、prewrite hashes。\n- **下一入口：**H819 將已核內容整理成遭遇設計；保持 research-only，獨立 gameplay/UI/save acceptance 尚未進行。\n\n## 保留的限制與失敗證據\n\n- 第一輪匯入在寫完五個 canonical JSON 後，因 ledger 新檔沒有 newline-source 而遇 ENOENT；五個檔案已與 H818 prewrite hashes 核對，審計記錄後從快照回復，再以修正版重做。原錯誤和恢復證據保存在 output/h818/partial-write-recovery-2026-11-26/partial-write-audit.json。\n- 講談社/Hulu/朝長/山本彩部分頁面只以官方搜尋索引支持，沒有冒稱直接讀取全文；每筆 source 保留 retrieval status。\n- 歷史來源沒有證明玩家接觸、地區平台資格、抽選中選或實際出席；Hulu schedule 的 25:30 另記民用跨日。\n- 五個 alumni echoes、三個無法給精確 member owner 的 group-only candidates、木崎／木﨑字形差異均未強行升級。\n- 狀態：canonical research index only；playable events 0、acceptance rows 0、runtime_verified=false。\n`;
writeFileSync(rel('docs/research/akb-2016-member-work-canonical-ingest-h818.md'), researchDoc, 'utf8');
writeFileSync(rel('docs/qa/h818-report.md'), qaDoc, 'utf8');

const statusBlock = `<!-- H818-STATUS-BEGIN -->\n# H818｜2016成員公開作品的有界 canonical 收錄\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H817 為 694 checks／506 PASS／188 inherited FAIL → 從10個候選家族納入10個可追來源的公開作品家族、11 sources、10 claims、17 member-topic列，更新13個既有人年、新人年0 → H818指定驗證 pending；partial-write回復審計已存檔 → 驗證完成後做H819遭遇設計，仍不改0.11 runtime。\n- **界線：**H8 assignment gap由36降至34，只因收錄兩個渡辺麻友topic；不是 unique event demand。木崎／木﨑仍未連結；五個畢業後echo及三個group-only候選不計入owner rows。所有新增均 research-only，不能當成可玩／已實玩。\n- **成果：**${ledgerPath}、docs/research/akb-2016-member-work-canonical-ingest-h818.md、docs/qa/h818-report.md、output/h818/partial-write-recovery-2026-11-26/partial-write-audit.json。\n<!-- H818-STATUS-END -->`;
for (const file of ['README.md', 'PROGRESS.md']) prependBlock(file, '<!-- H818-STATUS-BEGIN -->', statusBlock);

const taskBlock = `<!-- H818-TASKS-BEGIN -->\n# H818｜2016成員公開工作：有界去重收錄\n\n- [x] 依H817固定的10個family候選去重，納入11個來源、10 claims、10 events、17 owner rows；來源檢索層級與跨日時間口徑留在records。\n- [x] 只更新13個既有人年；新member-year、runtime event、choice node及acceptance row皆0；0.11不變。\n- [x] 修正匯入器新ledger首次寫入的ENOENT；確認5個局部JSON只含本批追加後，以H818 prewrite snapshot回復並保留partial-write audit，再成功重跑。\n- [x] 增加H818來源／claim／event／owner／coverage驗證，並令H815–H817歷史比較對照H818 prewrite。\n- [ ] 跑唯一指定驗證器，逐項比較H817的694個舊check tuples；封存delta及postwrite hashes。\n- [ ] 下一入口H819：以其中一個史實家族寫出可按地域、時間、生活資源改變的遭遇草圖，免費／略過／延後路線保留；仍不當作runtime已實作。\n<!-- H818-TASKS-END -->`;
prependBlock('TASKS.md', '<!-- H818-TASKS-BEGIN -->', taskBlock);
const oldTasks = readFileSync(rel('TASKS.md'), 'utf8');
const correctedTasks = oldTasks.replace('- [ ] 下一入口H818逐項核對10個候選與既有canonical topic，裁定只升級身份、日期和來源可完整支持者。', '- [x] H818逐項核對並完成有界canonical收錄；驗證結果見H818區塊。');
if (correctedTasks !== oldTasks) writeFileSync(rel('TASKS.md'), correctedTasks, 'utf8');

const handoffBlock = `<!-- H818-HANDOFF-BEGIN -->\n## H818 handoff｜2016 bounded public-work canonical index\n\n- H817 baseline 694 checks／506 PASS／188 inherited FAIL. H818 prewrite archive is output/h818/prewrite-2026-11-26/manifest.json; failed first attempt and rollback audit: output/h818/partial-write-recovery-2026-11-26/partial-write-audit.json.\n- Imported 10 families／11 sources／10 claims／17 member-event rows across 13 existing 2016 owner-years; zero new year, playable event, choice or acceptance rows. Added ` + '`木崎／木﨑`' + ` spelling stays withheld. Five alumni echoes and three group-only candidates excluded.\n- HKT schedule’s 25:30 entry remains explicitly linked to the July 23 schedule label and July 24 civil date. Indexed catalogue support is labelled as indexed, not full-page retrieval. Sayaka tour finale is 2016-11-22; official 2017 DVD is delayed-access context.\n- H8 assignment gap 36→34 reflects two adopted 渡辺麻友 topics; 柏木由紀’s candidate topics do not reduce it. This is not unique event demand or a completion rate.\n- Runtime frozen 0.11; research-only. Run only node scripts/validate-r15-research.mjs; verify all prior H817 tuples and preserve the 188 inherited failures.\n- H819 next: write one source-backed, region/time/resources-sensitive encounter design with free/skip/delay branches, without claiming runtime implementation.\n<!-- H818-HANDOFF-END -->`;
prependBlock('CODEX_HANDOFF.md', '<!-- H818-HANDOFF-BEGIN -->', handoffBlock);
prependBlock('DEBUG_HANDOFF.md', '<!-- H818-HANDOFF-BEGIN -->', handoffBlock.replace('## H818 handoff', '## H818 debug handoff'));

console.log(JSON.stringify({status:'H818 matrices and handoff artifacts recorded; validation pending',families:10,sources:11,claims:10,memberEventRows:17,ownerYearsUpdated:13,newMemberYears:0},null,2));
