import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const save = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const historyPath = 'config/qa/history-interaction-matrix.json';
const playablePath = 'config/qa/playable-slice-matrix.json';
const history = read(historyPath);
const playable = read(playablePath);
if (history.rows.some((row) => row.id === 'H879') || playable.features.some((row) => row.id === 'H879-himawari-year-end-route')) {
  throw new Error('H879 acceptance matrix row already exists; inspect before editing');
}
if (history.counts.rows !== 658 || history.counts.checks !== 656 || history.counts.code_wired_unverified !== 24) throw new Error('History matrix baseline drift');
if (playable.features.length !== 183 || playable.engine_version !== 'growth-0.120.0') throw new Error('Playable matrix baseline drift');

const row = {
  id: 'H879',
  subject: '2007年ひまわり組2nd年末最終公演：同期觀演紀錄、4期shared owner與玩家新聞route',
  year_range: '2007-12-26',
  source_ids: ['AKB15-S2399'],
  claim_ids: ['AKB15-C2395'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '直接開啟AKB48＠メモリスト同日報告。報告稱12月26日為該年最後一場劇場公演，列出14名成員及3名研究生；只替有既有2007列且仍低於底線的成瀬理沙、藤江れいな各加一個獨立年末場次topic。宮崎美穂以單日公開活動新增2007人年，不推正式加入或連續在籍；名單仍是一位觀演者所列，不是官方完整cast。',
  runtime_status: 'code_wired_unverified',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '新增一個2007-12-26年末最後公演的新聞遭遇。年末場次與全期stage、12月8日初日分開，不能把每一場重複演出湊成年度topic。單一同期觀演報告支撐具名參與；只有成瀬理沙、藤江れいな得到既有priority人年的shared owner credit。宮崎美穂新增一筆單日活動人年，不推連續在籍。玩家可花2小時讀報、用免費通用筆記記錄或略過；不推到場、票務、遠征、成員私人回應。靜態接線，未實玩。',
  evidence: [
    'AKB15-S2399', 'AKB15-C2395',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-himawari-2nd-year-end-final-performance',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h879-himawari-yearend-4c2e95c5fd27',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h879-himawari-yearend-e61474d7bdcf',
    'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h879.json',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#akb-person:10c4d382c1d4@2007',
    'src/world/akb-moments-v104.ts', 'src/sim/akb-life.ts', 'src/sim/engine.ts', 'src/sim/engine-v120.ts', 'src/sim/akb-life-v120.ts', 'src/sim/save.ts',
    'data/research/2026-10-25-member-chronology/player-route-h879.json',
    'docs/research/akb-2007-himawari-year-end-final-show-h879.md',
    'docs/qa/h879-himawari-year-end-route-static-acceptance.md',
  ],
  known_member_year_rows_reconciled: 2,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 17,
  canonical_identity_matches: 2,
  owner_assignments_added: 2,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 0,
  preferred_deficit_slots_reduced: 0,
  minimum_deficit_slots_net_increase: 2,
  preferred_deficit_slots_net_increase: 2,
  member_year_rows_added: 1,
  full_2007_priority_rows_after: 35,
  full_2007_priority_gap_slots_after: 92,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 1,
  new_playable_events: 1,
  runtime_verified_contracts: 0,
  validation_status: 'H879 reconciler write completed; H865 source-bounded scanner recomputed the effective overlay. Static code review only: no compiler, build, tests, browser, gameplay, save/load, replay, or R15 validator was run. Runtime remains unverified.',
  validation_diff: 'docs/qa/h879-himawari-year-end-route-static-acceptance.md',
};
history.rows.push(row);
history.counts.rows += 1;
history.counts.checks += 1;
history.counts.code_wired_unverified += 1;
history.runtime = 'growth-0.121.0';
history.current_engine = 'growth-0.120.0';
history.date = '2026-11-30';

const acceptance = [
  ['A', 'H879寫前快照包含19個原始檔案及SHA-256；active .120 pair另複製為frozen engine-v120／akb-life-v120。', ['output/h879/prewrite-2026-11-30/manifest.json','src/sim/engine-v120.ts','src/sim/akb-life-v120.ts']],
  ['B', 'Frozen engine-v120改為引用frozen life-v120；frozen life保留moments v103。凍結檔不帶入H879事件。', ['src/sim/engine-v120.ts','src/sim/akb-life-v120.ts','src/world/akb-moments-v103.ts']],
  ['C', 'Active升至growth-0.121.0及moments v104；新增2007-12-26事件，當日23:58為原報告顯示時間，遊戲只按日排序。', ['src/sim/engine.ts','src/sim/akb-life.ts','src/world/akb-moments-v104.ts']],
  ['D', 'create、resources、choiceReason及command將既有growth-0.120.0存檔分派至frozen v120；schema仍為1，save engine enum接受.120。這只是靜態相容路由，未做載入／replay。', ['src/sim/engine.ts','src/sim/save.ts','src/sim/engine-v120.ts']],
  ['E', '新增一個同期觀演來源、一項claim及一個中央事件；17位名單標為一位觀演者記錄，complete_official_cast_confirmed=false。', ['data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json']],
  ['F', '只為成瀬理沙與藤江れいな新增shared owner link，各由有效union 2/5到3/5；宮崎美穂新增一筆2007日期性活動人年與一項topic，joined_at及連續區間仍unknown。', ['data/research/2026-10-25-akb-milestones/member-events.json','data/research/2026-10-25-member-chronology/member-year-coverage.json','data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h879.json']],
  ['G', '年末最後一場是獨立單次事件；不把Stage全期、12月8日初日與每一場演出重複計數。作者主觀評語沒有轉成成員人設。', ['data/research/2026-10-25-akb-milestones/events.json','docs/research/akb-2007-himawari-year-end-final-show-h879.md']],
  ['H', '玩家可花2小時讀報，亦可用通用免費筆記或略過；12%為遊戲遭遇權重。生活提示涵蓋學生、輪班、工時／照護及遠方玩家，不推消費、假期、票務、出席或成員私人反應。', ['src/world/akb-moments-v104.ts','src/sim/akb-life.ts','data/research/2026-10-25-member-chronology/player-route-h879.json']],
  ['I', 'H865掃描後known row為775/1413=54.8%；minimum/preferred gap 1229/2590；2007 priority gap 35 rows/92 slots。分母擴張令gap淨增2，完整母數仍unknown。', ['scripts/analyze-h865-early-cohort-opportunities.mjs','output/h879/h865-opportunity-scan.json','data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h879.json']],
  ['J', 'History/playable matrix與交接更新；code-wired-unverified，不代表實玩。此批沒有執行compiler/build/tests/browser/gameplay/save-load/replay/R15。', ['config/qa/history-interaction-matrix.json','config/qa/playable-slice-matrix.json','docs/qa/h879-himawari-year-end-route-static-acceptance.md']],
].map(([letter, criterion, evidence]) => ({ id: `H879-${letter}`, criterion, implemented: true, runtime_verified: false, evidence }));

playable.engine_version = 'growth-0.121.0';
playable.updated_at = '2026-11-30';
playable.features.push({
  id: 'H879-himawari-year-end-route',
  title: '2007 ひまわり組2nd年末最後公演：現場報告與研究生代役',
  status: 'runtime_code_wired_unverified',
  scope: 'A source-bounded 2007-12-26 report encounter with a two-hour read choice, ordinary free note and skip. The same-day article is one observer’s record, not an official cast or player attendance. Share one distinct annual-closing-show topic only with two named, existing underfloor 4期 member-years. Add 宮崎美穂 2007 as a single date-specific public activity record without a formal joining date or continuous membership interval.',
  acceptance,
});

const route = {
  id: 'player-route-h879-himawari-2007-year-end-final-show',
  status: 'code_wired_unverified',
  event_id: 'akb-2007-himawari-2nd-year-end-final-performance',
  moment_id: 'akb-2007-himawari-2nd-year-end-final-show',
  event_date: '2007-12-26',
  available: '2007-12-26',
  publicly_known_from: '2007-12-26',
  source_ids: ['AKB15-S2399'],
  claim_ids: ['AKB15-C2395'],
  exposure_chance: 0.12,
  exposure_chance_status: 'game_assumption_not_historical_reach',
  historical_summary: 'An attendee report posted at 23:58 JST calls this the 2007 final theater performance, labels it Himawarigumi 2nd performance 13, and names 14 members plus three research students in its closing performer list. Its memo records 宮崎美穂 in a substitute position for M10–M12, three songs.',
  source_boundary: 'One attendee report only; named participants are not an official complete cast. Do not infer the reason for the date, other performance attendance, exact formal membership intervals, player attendance, or consensus fan reaction.',
  life_cues: ['school-age: read after school or the following day', 'rotating shift: postpone until rest time', 'employed/caregiving: fit reading around work and care', 'remote/overseas: read only; no trip required or historical reach assumed'],
  choices: [
    { id: 'akb-himawari-yearend-report', action: 'read', hours: 2, money: 0, leave: 0, effect: 'normal news encounter and source-linked player memory; interest follows existing quick-note/read mechanics', attendance: false },
    { id: 'akb-note', action: 'free_note', hours: 0, money: 0, leave: 0, effect: 'existing generic event note', attendance: false },
    { id: 'akb-ignore', action: 'skip', hours: 0, money: 0, leave: 0, effect: 'no missed-interest penalty', attendance: false },
  ],
  member_owner_links: [
    { member_id: 'akb-person:4c2e95c5fd27', name_ja: '成瀬理沙', year: 2007, before: '2/5', after: '3/5', event_reference: 'akb15-member-h879-himawari-yearend-4c2e95c5fd27' },
    { member_id: 'akb-person:e61474d7bdcf', name_ja: '藤江れいな', year: 2007, before: '2/5', after: '3/5', event_reference: 'akb15-member-h879-himawari-yearend-e61474d7bdcf' },
  ],
  new_member_year_record: { member_id: 'akb-person:10c4d382c1d4', name_ja: '宮崎美穂', year: 2007, topics: 1, target: 5, date_specific_only: true, formal_interval_inferred: false },
  runtime_verified: false,
};

if (history.counts.rows !== history.rows.length || history.counts.checks !== history.rows.length - 2) {
  throw new Error(`History matrix count mismatch: counts=${history.counts.rows}/${history.counts.checks}, rows=${history.rows.length}`);
}
if (playable.features.length !== 184 || playable.engine_version !== 'growth-0.121.0') {
  throw new Error(`Playable matrix count/version mismatch: features=${playable.features.length}, engine=${playable.engine_version}`);
}
history.runtime = 'growth-0.121.0';
history.current_engine = 'growth-0.120.0';
history.date = '2026-11-30';
save(historyPath, history);
save(playablePath, playable);
save('data/research/2026-10-25-member-chronology/player-route-h879.json', route);
console.log(JSON.stringify({
  history: history.counts,
  playable_features: playable.features.length,
  playable_criteria: playable.features.reduce((sum, feature) => sum + feature.acceptance.length, 0),
  route: route.id,
  runtime_verified: false,
}, null, 2));
