import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const milestone = '- H217 (2026-10-29)：直接重讀官方Chronicle，分開2005-12-07公開排練與12-08劇場開幕；整理2006周年回演／官方Blog原刊日期unknown及2018十三週年ORICON報道、峯岸みなみ一句公開回憶。新增S1208–S1209／C1198–C1200、3個群體事件、1個共享成員topic；0新增獨特人年（944）。72為官方列含關係人士總數，7為後來報道的一般觀眾口徑，並非同期驗票數；不推定玩家當年知情或入場。累積1209來源／1200主張／982群體事件／3684成員候選；矩陣218列（16局部／201缺口／1參考／0完整；計數欄217），研究validator 217/217 PASS。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H217研究稿](docs/research/akb-2005-theater-opening-anniversary-and-memory-h217.md)。';
const nextStep = '下一步：H218先查2006年劇場由低觀眾量走向首次滿席的具體日期、當時的入場／候補規則和同期宣傳材料，再考慮同一件事如何因學生、東京外居民、輪班工作或晚入坑而有不同遭遇；沒有同時期證據的規則和玩家曝光繼續保留unknown。';

for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = read(path);
  if (text.includes('H217 (2026-10-29)')) throw new Error(`${path} already has an H217 heading; inspect before syncing.`);
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(path === 'TASKS.md' ? '- [x] H216' : '- H216'));
  if (index < 0) throw new Error(`${path}: current H216 item not found`);
  const insertedMilestone = path === 'TASKS.md' ? milestone.replace('- H217 ', '- [x] H217 ') : milestone;
  lines.splice(index, 0, insertedMilestone, '');
  if (path === 'PROGRESS.md' || path === 'CODEX_HANDOFF.md' || path === 'DEBUG_HANDOFF.md') {
    const nextIndex = lines.findIndex((line) => line.startsWith('## 下一步') || line.startsWith('### 下一步'));
    if (nextIndex >= 0) lines.splice(nextIndex + 1, 0, '', nextStep);
    else {
      const insertAfter = lines.findIndex((line) => line === milestone);
      lines.splice(insertAfter + 2, 0, '', `### 下一步\n\n${nextStep}`);
    }
  } else {
    const indexH218 = lines.findIndex((line) => line.startsWith('- [ ] H218 '));
    if (indexH218 < 0) {
      const indexH217 = lines.findIndex((line) => line.startsWith('- [x] H217 '));
      lines.splice(indexH217 + 1, 0, `- [ ] H218：2006年劇場從低觀眾量到首次滿席的同期票務、宣傳和生活條件；先核日期與可知時間，再寫不同人生分支。`);
    }
  }
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  write(path, lines.join(newline));
}

let readme = read('README.md');
const statusLine = /^> 研究狀態：.*$/m;
if (!statusLine.test(readme)) throw new Error('README research status line not found');
readme = readme.replace(statusLine, '> 研究狀態：R15累積1209來源、1200主張、982團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H217新增2來源／3主張／3群體事件／1共享成員topic、0新增獨特人年；矩陣218列、研究驗收217/217 PASS；H217仍research-only，未接runtime／存檔。');
write('README.md', readme);

let inventory = read('SOURCE_INVENTORY.md');
const firstLine = inventory.split(/\r?\n/)[1] ?? '';
const updatedInventoryLine = '此索引為R15累積來源及AKB48史實研究。最新資料：1209來源、1200主張、982團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H217涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地、2021 ONLINE Asia Festival、17LIVE長直播分段回看及2022–2024年不同世代入坑、劇場／配信／付費個人內容與空間轉移。H217分開官方年表所載12月7日公開排練、12月8日開幕與2018年回溯報道；原刊日期unknown的周年Blog不當作2006玩家即時知情。History matrix 218列（16局部／201缺口／1參考／0完整；計數欄217），research validator 217/217 PASS（只驗研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。';
inventory = inventory.replace(firstLine, updatedInventoryLine);
const h217Heading = '### 劇場開荒、公開排練與後來的記憶（H217；新增S1208–S1209／C1198–C1200）';
if (inventory.includes(h217Heading)) throw new Error('SOURCE_INVENTORY already contains H217; inspect before syncing.');
const h216Index = inventory.indexOf('### 2024年AKB48劇場暫別與重開（H216');
if (h216Index < 0) throw new Error('SOURCE_INVENTORY H216 section not found');
const h217Section = `${h217Heading}\n\n- AKB48官方Chronicle現時直接分列2005-12-07公開排練和12-08劇場開幕；72人包含關係人士。ORICON 2018年回顧寫「20人對7人」，Real Sound 2021回顧寫65名相關人士加7名一般觀眾。統計口徑有別；沒有同期入場帳冊。\n- 官方2006周年Blog回憶同一歌單回演、免費派票和當年票價，但原刊時間及免費派票確切日期unknown；沒有把價格或票務規則指定至首演。\n- ORICON同期報道2018年劇場13週年演出109人及峯岸みなみ公開發言。本批增加一筆共享題材，不為所有早期成員複製獨立工作。新增3群體事件／1成員topic／0新增人年；全部research-only。詳見[H217研究稿](docs/research/akb-2005-theater-opening-anniversary-and-memory-h217.md)。\n\n`;
inventory = inventory.slice(0, h216Index) + h217Section + inventory.slice(h216Index);
write('SOURCE_INVENTORY.md', inventory);

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
const validation = JSON.parse(read('output/r15/research-validation.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
summary.date = '2026-10-29';
summary.implementation.source_count = 1209;
summary.implementation.claim_count = 1200;
summary.implementation.early_group_event_research_rows = 982;
summary.implementation.early_member_event_candidates = 3684;
summary.implementation.distinct_counted_member_topic_groups = new Set(JSON.parse(read('data/research/2026-10-25-akb-milestones/member-events.json')).filter((row) => row.member_year_counted && row.topic_group).map((row) => row.topic_group)).size;
summary.implementation.latest_research_batch = 'H217';
summary.implementation.current_history_matrix = { ...matrix.counts };
summary.implementation.history_matrix_checks = matrix.counts.checks;
summary.implementation.history_matrix_gap = matrix.counts.gap;
summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.implementation.latest_research_batch_note = 'H217 separates the official 2005-12-07 public rehearsal from the 12-08 grand opening, adds the 2006 first-anniversary official-blog retrospective with original post date unknown, and a dated 2018 theater-anniversary report with one attributed 峯岸みなみ topic. It adds two sources, three claims, three group events and one shared member topic; no unique member-year. The official 72-person ceremony total includes related parties; seven general spectators are a later media wording, not a contemporaneous ticket ledger. All content remains research-only; runtime, saves, replay and frozen 0.11 are unchanged.';
summary.implementation.latest_batch_runtime_changed = false;
summary.implementation.h217_sources_added = 2;
summary.implementation.h217_claims_added = 3;
summary.implementation.h217_group_events_added = 3;
summary.implementation.h217_member_event_candidates_added = 1;
summary.implementation.h217_new_member_years_added = 0;
summary.implementation.h217_runtime_changed = false;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = validation.scope;
summary.sources = 1209;
summary.claims = 1200;
summary.group_event_research_rows = 982;
summary.member_event_candidates = 3684;
summary.latest_research_batch = 'H217';
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.latest_research_batch_note = summary.implementation.latest_research_batch_note;
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 3;
summary.latest_batch_group_events_updated = 2;
summary.latest_batch_member_event_rows_added = 1;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_runtime_changed = false;
summary.current_history_matrix = { ...matrix.counts };
summary.latest = summary.latest_research_batch_note;
summary.member_year_coverage.sixth_verified_member_year_example.counted_topic_counts['2018'] = 2;
summary.member_year_coverage.known_verified_member_year_records = 944;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.denominator_unknown = true;
write(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);

const progress = read('PROGRESS.md');
const progressLine = progress.split(/\r?\n/).find((line) => line.includes('H217 (2026-10-29)'));
if (!progressLine || progress.includes('研究驗證器尚待本批結案')) throw new Error('Progress did not receive the current completed H217 state.');
console.log(JSON.stringify({ synced: ['README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', summaryPath], latestBatch: 'H217', validation: `${validation.passed}/${validation.passed + validation.failed}`, matrix: matrix.counts }, null, 2));
