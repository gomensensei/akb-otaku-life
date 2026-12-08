import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, data) => fs.writeFileSync(path.join(root, file), `${JSON.stringify(data, null, 2)}\n`, 'utf8');

const historyPath = 'config/qa/history-interaction-matrix.json';
const history = read(historyPath);
if (history.rows.some((row) => row.id === 'H885')) throw new Error('H885 history row already exists; inspect before editing.');
if (history.rows.length !== 663 || history.counts.rows !== 663 || history.counts.checks !== 661 || history.counts.code_wired_unverified !== 25 || history.counts.runtime_verified_contracts !== 0) {
  throw new Error(`H885 history baseline drift: ${JSON.stringify(history.counts)}`);
}
history.rows.push({
  id: 'H885',
  subject: '2016高橋みなみ畢業演唱會官方影像發售回顧卡',
  year_range: '2016-07-20',
  source_ids: ['AKB15-S91'],
  claim_ids: ['AKB15-C2399'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '官方目錄直接核對2016-07-20 DVD／Blu-ray發售、Disc 1橫浜演唱會、Disc 2劇場公演及產品描述中的具名成員。遊戲moment只作日期可知的資料回顧；0.12為遭遇假設，不是歷史觸及率。',
  runtime_status: 'code_wired_unverified',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.122.0',
  acceptance_contract: 'active moment在2016-07-20可被抽取；玩家可花2小時免費閱讀、免費保存日期或略過。保存及略過不增加隱藏興趣；閱讀只產生個人資料記憶及通用閱讀興趣，不推購買、觀看、入場或成員私人回應。凍結.121並保留schema1舊版分流；未實玩、未驗save/load/replay。',
  evidence: [
    'AKB15-S91', 'AKB15-C2399',
    'src/world/akb-moments-v105.ts',
    'src/sim/akb-life.ts',
    'src/sim/engine-v121.ts', 'src/sim/akb-life-v121.ts',
    'src/sim/engine.ts', 'src/sim/save.ts',
    'output/h885/prewrite-2026-11-30/manifest.json',
    'output/h885/frozen-v121-sha256.json',
    'docs/research/akb-2016-takahashi-video-release-player-route-h885.md',
    'docs/qa/h885-takahashi-video-release-route-static-acceptance.md',
  ],
  known_member_year_rows_reconciled: 0,
  shared_event_families: 0,
  candidate_families_reviewed: 0,
  source_roster_name_placements: 0,
  canonical_identity_matches: 0,
  owner_assignments_added: 0,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 0,
  preferred_deficit_slots_reduced: 0,
  floor_crossings: [],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 1,
  new_playable_events: 1,
  runtime_verified_contracts: 0,
  validation_status: 'Static wiring only. H885 acceptance criteria are implemented but runtime_verified remains false; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation was run.',
  validation_diff: 'docs/qa/h885-takahashi-video-release-route-static-acceptance.md',
});
history.counts.rows += 1;
history.counts.checks += 1;
history.counts.code_wired_unverified += 1;
history.date = '2026-11-30';
if (history.counts.rows !== history.rows.length || history.counts.checks !== history.rows.length - 2) throw new Error('H885 history counters disagree with row list.');

const playablePath = 'config/qa/playable-slice-matrix.json';
const playable = read(playablePath);
if (playable.features.some((feature) => feature.id === 'H885-takahashi-video-release-player-route')) throw new Error('H885 playable feature already exists; inspect before editing.');
const criteriaBefore = playable.features.reduce((sum, feature) => sum + (feature.acceptance?.length || 0), 0);
if (playable.features.length !== 184 || criteriaBefore !== 1741 || playable.engine_version !== 'growth-0.121.0') {
  throw new Error(`H885 playable baseline drift: features=${playable.features.length}, criteria=${criteriaBefore}, engine=${playable.engine_version}`);
}
playable.features.push({
  id: 'H885-takahashi-video-release-player-route',
  title: '2016高橋みなみ畢業影像發售：可延後的官方目錄回顧',
  status: 'runtime_code_wired_unverified',
  scope: 'At the verified 2016-07-20 official DVD／Blu-ray release date, offer a two-hour, no-cost source summary, a free save-for-later memory, or skip. Preserve personal-life pacing, no purchase/view/attendance assumption, and frozen .121/schema-1 dispatch.',
  acceptance: [
    { id: 'H885-A', criterion: '先保存active .121的engine／life／save／moment及交接hash；凍結engine-v121繼續呼叫akb-life-v121，frozen life仍使用moments v104。', implemented: true, runtime_verified: false, evidence: ['output/h885/prewrite-2026-11-30/manifest.json', 'src/sim/engine-v121.ts', 'src/sim/akb-life-v121.ts', 'output/h885/frozen-v121-sha256.json'] },
    { id: 'H885-B', criterion: 'active升至growth-0.122.0並將.121的create/resources/choiceReason/command路由至凍結engine-v121。', implemented: true, runtime_verified: false, evidence: ['src/sim/engine.ts'] },
    { id: 'H885-C', criterion: 'save schema維持1，接受.122及.121並透過版本dispatcher保留.121舊life replay；未實際載入或重播。', implemented: true, runtime_verified: false, evidence: ['src/sim/save.ts', 'src/sim/engine.ts'] },
    { id: 'H885-D', criterion: '新增moment僅於官方目錄發售日2016-07-20可知；敘述兩碟所收兩場公演與官方明列資訊，附AKB15-S91。0.12僅為遊戲遭遇權重。', implemented: true, runtime_verified: false, evidence: ['src/world/akb-moments-v105.ts', 'AKB15-S91', 'AKB15-C2399'] },
    { id: 'H885-E', criterion: '提供免費的兩小時資料閱讀、免費保存日期及略過；閱讀、存檔與略過不收商品／門票／旅費，不強迫到場。', implemented: true, runtime_verified: false, evidence: ['src/sim/akb-life.ts', 'docs/research/akb-2016-takahashi-video-release-player-route-h885.md'] },
    { id: 'H885-F', criterion: '選項以年齡、輪班／工時、照顧與生活節奏文字呈現；保存與略過不增加隱藏興趣，閱讀只增加通用閱讀興趣。', implemented: true, runtime_verified: false, evidence: ['src/sim/akb-life.ts'] },
    { id: 'H885-G', criterion: '只記玩家選擇讀取／保存官方公開資料；不推定商品持有、實際播放、舊年入坑、現場經歷、現役身份或成員私人回應。', implemented: true, runtime_verified: false, evidence: ['src/sim/akb-life.ts', 'src/world/akb-moments-v105.ts'] },
    { id: 'H885-H', criterion: 'history/playable matrix、來源庫、靜態QA、研究稿及handoff同步；所有H885 runtime_verified保持false。未執行build、tests、browser、gameplay、save/load、replay或R15。', implemented: true, runtime_verified: false, evidence: ['config/qa/history-interaction-matrix.json', 'config/qa/playable-slice-matrix.json', 'docs/qa/h885-takahashi-video-release-route-static-acceptance.md', 'PROGRESS.md', 'CODEX_HANDOFF.md'] },
  ],
  validation_note: 'Static wiring only. All acceptance criteria remain runtime_verified=false; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation was run.',
});
playable.engine_version = 'growth-0.122.0';
playable.updated_at = '2026-11-30';
write(historyPath, history);
write(playablePath, playable);
console.log(JSON.stringify({ history: history.counts, playableFeatures: playable.features.length, playableCriteria: playable.features.reduce((sum, feature) => sum + feature.acceptance.length, 0), engine_version: playable.engine_version }, null, 2));
