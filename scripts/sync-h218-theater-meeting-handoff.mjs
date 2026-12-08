import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const h218 = '- H218 (2026-10-29)：直接讀取AKB官方Chronicle確認2006-04-25首次劇場MTG，並核對4月27日18:29官方議事錄。紀錄指出18:30後才到者可能失去入場抽選資格；咖啡店直播有候補條件；遠方前日預約只是待研究提議。會議明言意見不代表全體粉絲。新增S1210／C1201–C1203／1個團體事件／0成員候選／0人年；總數1210來源、1203主張、983團體事件、3684成員候選及944已核人年（完整人年母數unknown）。矩陣219列（218項檢查／202缺口／16局部／1參考／0完整），研究validator 218/218 PASS。全部research-only；runtime、存檔、replay和0.11凍結不變。詳見[H218研究稿](docs/research/akb-2006-first-theater-meeting-work-access-h218.md)。';
const h218Task = '- [x] ' + h218.slice(2);
const h219Task = '- [ ] H219：確認2006年AKB48第一次劇場外演唱會的公告、票務、每場實際演出與後來回看來源；先查既有研究避免重複，再按官方與同期證據分開預告、售票、完成演出及可知時間。';
const nextStep = '下一步：H219先檢查既有研究有否覆蓋2006年第一次劇場外演唱會；若仍有缺口，核對官方／同期公告、票務、實際演出與後來影像回看，分開不同日期與來源口徑，再設計受地域、假期、收入與媒體接觸影響的玩家路徑。';

const sourcesPath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimsPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventsPath = 'data/research/2026-10-25-akb-milestones/events.json';
const sources = JSON.parse(read(sourcesPath));
const claims = JSON.parse(read(claimsPath));
const events = JSON.parse(read(eventsPath));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0) throw new Error('Research validator has failures; do not sync a passing handoff.');
const totals = { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: JSON.parse(read('data/research/2026-10-25-akb-milestones/member-events.json')).length, rows: matrix.rows.length, checks: matrix.counts.checks, gaps: matrix.counts.gap, partial: matrix.counts.partial_mechanism, reference: matrix.counts.reference_study_only, validatorPassed: validation.passed };
const expected = { sources: 1210, claims: 1203, groupEvents: 983, memberEvents: 3684, rows: 219, checks: 218, gaps: 202, partial: 16, reference: 1, validatorPassed: 218 };
if (JSON.stringify(totals) !== JSON.stringify(expected)) throw new Error('Unexpected H218 totals; inspect before syncing: ' + JSON.stringify(totals));

const insertBefore = (text, prefix, linesToInsert) => {
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Cannot find insertion marker: ' + prefix);
  lines.splice(index, 0, ...linesToInsert);
  return lines.join(text.includes('\r\n') ? '\r\n' : '\n');
};

for (const path of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = read(path);
  if (text.includes('H218 (2026-10-29)')) throw new Error(path + ' already contains H218; inspect before syncing.');
  text = insertBefore(text, '- H217 (2026-10-29)', [h218, '']);
  if (text.includes('下一步：H218先查2006年劇場')) text = text.replace(/下一步：H218先查2006年劇場[^\r\n]*/u, nextStep);
  else if (path === 'CODEX_HANDOFF.md' || path === 'DEBUG_HANDOFF.md') {
    const lines = text.split(/\r?\n/);
    const markerIndex = lines.findIndex((line) => line.startsWith('### 下一步'));
    if (markerIndex >= 0) lines.splice(markerIndex + 1, 0, '', nextStep);
    else lines.splice(3, 0, '', '### 下一步', '', nextStep);
    text = lines.join(text.includes('\r\n') ? '\r\n' : '\n');
  }
  write(path, text);
}

{
  let text = read('TASKS.md');
  const lines = text.split(/\r?\n/);
  const taskIndex = lines.findIndex((line) => line.startsWith('- [ ] H218'));
  if (taskIndex < 0) throw new Error('TASKS.md pending H218 task not found.');
  lines.splice(taskIndex, 1, h218Task, h219Task);
  const totalIndex = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (totalIndex >= 0) lines[totalIndex] = '- [x] 最新總數：1210來源、1203主張、983團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H218新增1來源／3主張／1群體事件／0成員候選／0人年；矩陣219列（202缺口／16局部／1參考／0完整）、研究驗收218/218 PASS。';
  write('TASKS.md', lines.join(text.includes('\r\n') ? '\r\n' : '\n'));
}

{
  let text = read('SOURCE_INVENTORY.md');
  if (text.includes('H218；新增S1210')) throw new Error('SOURCE_INVENTORY already contains H218.');
  const totalIndex = text.split(/\r?\n/).findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (totalIndex >= 0) {
    const lines = text.split(/\r?\n/);
    lines[totalIndex] = '- [x] 最新總數：1210來源、1203主張、983團體事件、3684成員事件候選；49列cohort索引、944已核人年，完整母數unknown。H218新增1來源／3主張／1群體事件、0成員候選／0人年；矩陣219列，驗收218/218 PASS。';
    text = lines.join(text.includes('\r\n') ? '\r\n' : '\n');
  }
  const heading = '### 劇場開荒、公開排練與後來的記憶（H217；新增S1208–S1209／C1198–C1200）';
  const section = '### 第一次劇場MTG與工作時間門檻（H218；新增S1210／C1201–C1203）\n\n- 官方Chronicle列2006-04-25首次劇場MTG；同期官方Blog於4月27日18:29刊出議事錄。18:30後才到者可能失去該輪入場抽選資格；咖啡店直播只在候補仍無法入場時出現，遠方前日預約只是意見。\n- 會議明言出席意見只作參考，並非全體粉絲共識；不補出席者名冊或會議措施落實結果。工作者提前收工、遲到、改日及稍後閱讀均是原創研究分支，沒有抽選率／玩家入場證據。新增1群體事件、0成員題材／人年；全部research-only。詳見[H218研究稿](docs/research/akb-2006-first-theater-meeting-work-access-h218.md)。\n\n';
  text = insertBefore(text, heading, section.trimEnd().split('\n'));
  write('SOURCE_INVENTORY.md', text);
}

{
  let text = read('README.md');
  text = text.replace(/研究狀態：R15累積[^\r\n]*/u, '研究狀態：R15累積1210來源、1203主張、983團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H218新增1來源／3主張／1群體事件／0成員題材與人年；矩陣219列、研究驗收218/218 PASS；內容仍research-only，未接runtime／存檔。');
  write('README.md', text);
}

{
  const path = 'output/r15-summary.json';
  const summary = JSON.parse(read(path));
  summary.date = '2026-10-29';
  summary.implementation.source_count = totals.sources;
  summary.implementation.claim_count = totals.claims;
  summary.implementation.early_group_event_research_rows = totals.groupEvents;
  summary.implementation.early_member_event_candidates = totals.memberEvents;
  summary.implementation.distinct_counted_member_topic_groups = new Set(JSON.parse(read('data/research/2026-10-25-akb-milestones/member-events.json')).filter((row) => row.member_year_counted && row.topic_group).map((row) => row.topic_group)).size;
  summary.implementation.latest_research_batch = 'H218';
  summary.implementation.current_history_matrix = { ...matrix.counts };
  summary.implementation.history_matrix_checks = matrix.counts.checks;
  summary.implementation.history_matrix_gap = matrix.counts.gap;
  summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
  summary.implementation.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
  summary.implementation.history_matrix_reference_study_only = matrix.counts.reference_study_only;
  summary.implementation.latest_research_batch_note = 'H218 adds one contemporaneous official blog source, three claims and one research-only group event for the 2006-04-25 first theater meeting. The dated 2006-04-27 minutes describe an 18:30 lottery-entry barrier affecting some after-work arrivals; café monitor viewing was conditional and distant-fan advance booking remained a proposal. The minutes explicitly say attendees were not a representative consensus. Adds no member event or member-year. Runtime, saves, replay and frozen 0.11 are unchanged.';
  summary.implementation.latest_batch_runtime_changed = false;
  summary.implementation.h218_sources_added = 1;
  summary.implementation.h218_claims_added = 3;
  summary.implementation.h218_group_events_added = 1;
  summary.implementation.h218_member_event_candidates_added = 0;
  summary.implementation.h218_new_member_years_added = 0;
  summary.implementation.h218_runtime_changed = false;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
  summary.research_validation_passed = validation.passed;
  write(path, JSON.stringify(summary, null, 2) + '\n');
}

console.log(JSON.stringify({ ...totals, next: 'H219 first confirm coverage of the 2006 first concert outside the theater, then research any remaining gap.' }, null, 2));
