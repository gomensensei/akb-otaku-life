import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const reportPath = 'docs/research/akb-2010-reset-one-fan-dmm-entry-h563.md';
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs', report: reportPath,
  sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', readme: 'README.md',
};
const backup = resolve(root, 'output/r15/backups/H563-2026-11-19-preapply');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const replaceOnce = (text, before, after, label) => {
  const count = text.split(before).length - 1;
  ensure(count === 1, `${label}: expected exactly one match, found ${count}`);
  return text.replace(before, after);
};
const prepend = (path, lines) => writeFileSync(resolve(root, path), `${lines.join('\n').trim()}\n\n${read(path)}`, 'utf8');

const sources = json(paths.sources), claims = json(paths.claims), matrix = json(paths.matrix), summary = json(paths.summary);
ensure(summary.latest_research_batch === 'H562' && summary.sources === 2165 && summary.claims === 2267 && summary.group_event_research_rows === 1609 && matrix.counts.rows === 547 && matrix.counts.checks === 546 && matrix.counts.gap === 529, 'H563 requires the validated H562 baseline.');
ensure(!claims.some((row) => row.id === 'AKB15-C2276') && !matrix.rows.some((row) => row.id === 'H563') && !existsSync(resolve(root, reportPath)), 'H563 destination is occupied.');
const fanMemory = sources.find((row) => row.id === 'AKB15-S2169');
ensure(fanMemory?.claims?.includes('AKB15-C2275') && fanMemory.observed_via.includes('マジすか学園'), 'H563 requires the indexed H562 first-person fan memoir.');

const allPaths = [paths.sources, paths.claims, paths.matrix, paths.summary, paths.validator, paths.sourceInventory, paths.researchReport, paths.progress, paths.tasks, paths.handoff, paths.debug, paths.readme];
mkdirSync(backup, { recursive: true });
for (const path of unique(allPaths)) {
  const target = resolve(backup, path);
  mkdirSync(dirname(target), { recursive: true });
  if (existsSync(target)) ensure(readFileSync(target).equals(readFileSync(resolve(root, path))), `H563 backup differs from current baseline: ${path}`);
  else copyFileSync(resolve(root, path), target);
}

const claimId = 'AKB15-C2276';
fanMemory.claims.push(claimId);
fanMemory.observed_via += ' The same author’s dated timeline separately labels 2010-03-12 as the Team K 6th Stage 「RESET」 opening and says that, after wanting to see it, they made their first DMM single-item purchase for that performance. This is one person’s retrospective account of their own media purchase; it does not establish viewing completion, DMM rules or typical fan behavior.';
claims.push({
  id: claimId,
  claim: '一篇2017年第一身飯圈回憶把時間線標為2010-03-12「AKB48 チームK 6th Stage『RESET』公演初日」。作者回憶自己已因《マジすか学園》開始喜歡AKB48，當時想觀看Team K公演，並為此首次購買DMM單品配信。這只支持該作者對自己購買行為的回憶；不證明其後必定完整觀看、其他粉絲的購買比例、DMM當時的價格／規則／地域可用性，亦不為首日完整出演名單提供新證據。Team K首日名單仍以既有H51同期觀察資料另行支持。',
  source_ids: ['AKB15-S2169'],
  event_date: '2010-03-12', known_since: '2017-02-15', valid_from: '2010-03-12', valid_to: '2010-03-12',
  date_precision: 'The retrospective timeline dates this personal DMM single-purchase memory to the Team K 6th Stage opening date; the purchase timestamp and playback window are not specified.',
  verification_status: 'One directly opened first-person retrospective describes its author’s own first DMM single-item purchase to see the Team K RESET opening. The contemporaneous opening-night roster is separately indexed under H51 and is not established by this fan memoir.',
  claim_type: 'AKB48_TEAM_K_RESET_OPENING_ONE_FAN_DMM_SINGLE_PURCHASE_RETROSPECTIVE',
  module: 'FAN_ACCESS_PATHS_AND_DELAYED_INTEREST',
  sensitivity: 'normal',
  content_sensitivity: 'Public first-person fan retrospective; the story is one individual account and not a representative behavior sample.',
  rights_status: 'Factual metadata and concise paraphrase only; no full blog text, comments or images reproduced.',
  scope: 'Connects to the existing group-event record akb-2010-team-k6-reset-first-day (H51) only as the author’s personal attempt to access a performance by DMM single-item purchase. It adds no cast, attendance, live-stream availability, price, access rule, geographic availability or member reaction. Treat money, time, device and access as future simulation conditions only when independently sourced; retain skip, delay and no-purchase outcomes.',
});

matrix.rows.push({
  id: 'H563',
  subject: '2010 Team K「RESET」初日：一位新入坑觀眾首次購買DMM單品配信的回憶',
  year_range: '2010-03-12 personal event / 2017-02-15 retrospective',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '0 new sources / 1 reused first-person memoir / 1 claim / 0 new group events / 0 member rows or member-years; linked context is the existing H51 RESET opening event.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record one author’s retrospective statement that after becoming interested through 「マジすか学園」 they wanted to see Team K’s 「RESET」 opening and made their first DMM single-item purchase for it. Keep this as a single personal route, not a typical fan behavior or proof of completed viewing. Link the existing H51 opening date only as context; its roster comes from separate contemporary sources. Do not infer price, purchase rules, playback window, regional availability, broadcast/access, or member reaction. Keep a runtime implementation gap and frozen-v0.11/save/replay boundary.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2169',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2276',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2010-team-k6-reset-first-day',
    'config/qa/history-interaction-matrix.json#H51',
    'docs/research/akb-2010-team-k-reset-opening.md',
  ],
  note: '一位作者的入坑後第一次DMM單品購入，可作「現場以外的觀看入口」個案；價格、供應與觀眾普遍行為不明。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = [
  '# H563｜Team K「RESET」初日與一位新飯首次DMM單品購入', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 從電視劇接觸，到第一次線上公演購買', '',
  'H562已記錄一位格鬥賽觀眾回憶：2009年K-1演出令其對AKB48改觀，之後經朋友分享MV及2010年《マジすか学園》逐步入坑。H563沿用同一篇2017第一身時間線，作者把2010年3月12日記為Team K 6th Stage「RESET」公演初日，並說自己想看這場公演，為此首次買DMM單品配信。這條路徑展示「偶然遇見—媒體延後接觸—首次主動付費觀看」可以相隔數月，但只代表該作者的回憶。', '',
  '既有H51的同期觀察文章支持「RESET」初日日期與一場演出名單；H563的個人回憶不提供新增出演者證據，也不應與官方錄影名單混為一談。', '',
  '## 可轉成玩法的部分（未實作）', '',
  '- 玩家可以先因其他興趣接觸團體，再由戲劇或朋友分享轉成較主動的追看；觸發與回響有時間差，不保證每個人都入坑。',
  '- 「買DMM單品」只是一位作者實際選擇。模擬可讓玩家依可支配收入、可用時間、地區與媒介條件選擇購買、延期、看其他可用內容或略過；但本次資料沒有核實DMM當時價格、播放規則、地域限制、直播／回看窗口或完成觀看情況，這些不能被當作2009–2010史實直接寫入。',
  '- 不買也不代表粉絲度不足；購買不帶來成員私人好感，亦不解鎖該作者才有的專屬待遇。', '',
  '## 入庫與驗收', '',
  '重用1來源／新增1主張／0新群體事件／0成員候選、人年、身份或date-presence；新增H563矩陣列。預期總庫2165來源／2268主張／1609群體事件／5598成員候選；421身份／1304已知人年（完整分母unknown）／3716 date facts；矩陣548列／547 checks／530 gaps。這不增加runtime已驗證機制。', '',
  '整體進度不報假百分比：事件與來源的目標總數未封頂，成員完整名冊及有效人年分母仍unknown。驗收矩陣預期為530項runtime gap、15項partial mechanism、2項reference-only、0項fully verified；H19一列不計入547項checks。partial/reference不代表完成，fully verified仍是0。指定validator待跑；凍結v0.11、runtime、save與replay未改。',
].join('\n');
writeFileSync(resolve(root, reportPath), `${report}\n`, 'utf8');

const validatorPath = paths.validator;
let validator = read(validatorPath);
validator = replaceOnce(validator, "const h548BatchAtLoad = ['H548', 'H549', 'H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562'].includes(batchAtLoad);", "const h548BatchAtLoad = ['H548', 'H549', 'H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563'].includes(batchAtLoad);", 'H563 legacy source projection');
validator = replaceOnce(validator, "const h550BatchAtLoad = ['H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562'].includes(batchAtLoad);", "const h550BatchAtLoad = ['H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563'].includes(batchAtLoad);", 'H563 H550 legacy projection');
validator = replaceOnce(validator, "const h551BatchAtLoad = ['H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562'].includes(batchAtLoad);", "const h551BatchAtLoad = ['H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563'].includes(batchAtLoad);", 'H563 H551 legacy projection');
validator = replaceOnce(validator, "'AKB15-C2274', 'AKB15-C2275'].includes(row.id)", "'AKB15-C2274', 'AKB15-C2275', 'AKB15-C2276'].includes(row.id)", 'H563 legacy claim projection');
validator = replaceOnce(validator, "const h562Totals = persistedSources.length === 2165 && persistedClaims.length === 2267 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 547 && persistedHistoryMatrix.counts.checks === 546 && persistedHistoryMatrix.counts.gap === 529;", "const h562Totals = (persistedSources.length === 2165 && persistedClaims.length === 2267 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 547 && persistedHistoryMatrix.counts.checks === 546 && persistedHistoryMatrix.counts.gap === 529) || (persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530);", 'H562 baseline and H563 cumulative totals');
validator = replaceOnce(validator, "'H560', 'H561', 'H562'].includes(row.id)) : persistedHistoryMatrix.rows", "'H560', 'H561', 'H562', 'H563'].includes(row.id)) : persistedHistoryMatrix.rows", 'H563 legacy matrix projection');
validator = replaceOnce(validator, "'H560', 'H561', 'H562'].includes(actualLatestResearchBatch) ? 'H537'", "'H560', 'H561', 'H562', 'H563'].includes(actualLatestResearchBatch) ? 'H537'", 'H563 legacy latest-batch projection');
validator = replaceOnce(validator, "  const expectedTotals = persistedLatestResearchBatch === 'H562'\n    ? { sources: 2165, claims: 2267, groupEvents: 1609, rows: 547, checks: 546, gaps: 529 }", "  const expectedTotals = persistedLatestResearchBatch === 'H563'\n    ? { sources: 2165, claims: 2268, groupEvents: 1609, rows: 548, checks: 547, gaps: 530 }\n    : persistedLatestResearchBatch === 'H562'\n    ? { sources: 2165, claims: 2267, groupEvents: 1609, rows: 547, checks: 546, gaps: 529 }", 'H563 expected totals');
validator = replaceOnce(validator, "h562Totals && h562MemberTotals && persistedLatestResearchBatch === 'H562' &&", "h562Totals && h562MemberTotals && ['H562', 'H563'].includes(persistedLatestResearchBatch) &&", 'H562 assertion remains valid after H563');
const priorBatchAcceptance = "'H562'].includes(persistedLatestResearchBatch)";
const priorBatchAcceptanceCount = validator.split(priorBatchAcceptance).length - 1;
ensure(priorBatchAcceptanceCount === 14, `H563 legacy batch acceptance list: expected 14 matches, found ${priorBatchAcceptanceCount}`);
validator = validator.replaceAll(priorBatchAcceptance, "'H562', 'H563'].includes(persistedLatestResearchBatch)");
const h563Check = `check('H563 records one fan memoir’s first DMM single-item purchase for the Team K RESET opening', () => {
  const fanMemory = persistedSources.find((row) => row.id === 'AKB15-S2169');
  const claim = persistedClaims.find((row) => row.id === 'AKB15-C2276');
  const matrixRow = persistedHistoryMatrix.rows.find((row) => row.id === 'H563');
  const resetEvent = persistedGroupEvents.find((row) => row.id === 'akb-2010-team-k6-reset-first-day');
  const report = readFileSync(resolve(root, 'docs/research/akb-2010-reset-one-fan-dmm-entry-h563.md'), 'utf8');
  requireValue(fanMemory?.claims.includes('AKB15-C2276') && fanMemory.observed_via.includes('first DMM single-item purchase') && fanMemory.observed_via.includes('one person’s retrospective memories'), 'H563 must enrich the indexed personal memoir without generalizing it.');
  requireValue(claim?.source_ids.join('|') === 'AKB15-S2169' && claim?.event_date === '2010-03-12' && claim?.known_since === '2017-02-15' && claim?.claim.includes('首次購買DMM單品配信') && claim?.claim.includes('不證明其後必定完整觀看') && claim?.scope.includes('akb-2010-team-k6-reset-first-day'), 'H563 claim must preserve the date, personal purchase boundary and H51 event cross-reference.');
  requireValue(resetEvent?.event_date === '2010-03-12' && resetEvent?.source_ids.includes('AKB15-S399') && resetEvent?.member_names_ja.length === 20, 'H563 must reuse the separately sourced H51 event and preserve its observer-limited roster.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2276' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.acceptance_contract.includes('single personal route') && matrixRow?.acceptance_contract.includes('Do not infer price'), 'H563 acceptance row must remain research-only and document the event-access limits.');
  requireValue(report.includes('重用1來源／新增1主張') && report.includes('不報假百分比') && report.includes('0項fully verified'), 'H563 report must record source reuse and the corrected progress metric.');
  requireValue(persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530 && persistedMemberEvents.length === 5598 && persistedCoverageRaw.counts.verified_member_year_denominator === null, 'H563 totals must change only the claim and matrix, with unknown member denominator preserved.');
  requireValue(persistedLatestResearchBatch === 'H563' && persistedResearchSummary.h563_sources_added === 0 && persistedResearchSummary.h563_sources_reused === 1 && persistedResearchSummary.h563_claims_added === 1 && persistedResearchSummary.h563_group_events_added === 0 && persistedResearchSummary.h563_member_event_candidates_added === 0 && persistedResearchSummary.h563_member_years_added === 0 && persistedResearchSummary.h563_runtime_changed === false && persistedResearchSummary.latest_batch_runtime_changed === false && persistedResearchSummary.latest_batch_save_changed === false && persistedResearchSummary.latest_batch_replay_changed === false && persistedResearchSummary.latest_batch_counts.sources === 0 && persistedResearchSummary.latest_batch_counts.sources_reused === 1 && persistedResearchSummary.latest_batch_counts.claims === 1 && persistedResearchSummary.latest_batch_counts.matrix_rows_added === 1 && persistedResearchSummary.latest_batch_member_event_candidates_added === 0 && persistedResearchSummary.latest_batch_member_years_added === 0 && persistedResearchSummary.latest_batch_date_evidence_facts_added === 0, 'H563 must preserve accurate source-reuse-only counts, non-playable status and frozen-runtime scope.');
});

`;
validator = replaceOnce(validator, '\nconst result = {', `\n${h563Check}const result = {`, 'H563 validator check insertion');
validator = replaceOnce(validator, "summary.h562_validation_scope = result.scope;\nsummary.member_date_evidence_facts", "summary.h562_validation_scope = result.scope;\nsummary.h563_validated = result.failed === 0;\nsummary.h563_validation_passed = result.passed;\nsummary.h563_validation_failed = result.failed;\nsummary.h563_validation_scope = result.scope;\nsummary.member_date_evidence_facts", 'H563 validation result persistence');
writeFileSync(resolve(root, validatorPath), validator, 'utf8');

summary.latest_research_batch = 'H563';
summary.latest_research_batch_note = 'H563 reuses one H562-indexed first-person memoir to record its author’s first DMM single-item purchase for the 2010 Team K RESET opening. One personal access path only; no general behavior, DMM rule, member reaction or cast inference. Research-only.';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = 1609;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_batch_sources_added = 0; summary.latest_batch_sources_reused = 1; summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 0; summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_source_count = sources.length; summary.latest_batch_claim_count = claims.length; summary.latest_batch_group_event_count = 1609;
summary.latest_batch_member_event_candidate_count = 5598; summary.latest_batch_member_year_count = 1304; summary.latest_batch_member_years_added = 0; summary.latest_batch_member_years_updated = 0;
summary.latest_batch_runtime_changed = false; summary.latest_batch_save_changed = false; summary.latest_batch_replay_changed = false; summary.latest_batch_runtime_verified = false;
summary.latest_research_batch_counts = { sources: 0, sources_reused: 1, claims: 1, group_events_added: 0, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.latest_batch_note = 'H563 reuses one 2017 first-person memoir to record its author’s first DMM single-item purchase for the 2010 Team K RESET opening; one personal access path only.';
summary.latest_batch_counts = { sources: 0, sources_reused: 1, claims: 1, group_events_added: 0, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.latest_batch_completed_member_topic_names = []; summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_duplicate_member_rows_removed = 0; summary.latest_batch_existing_group_events_enriched = 0; summary.latest_batch_existing_group_events_linked = 0; summary.latest_batch_existing_member_rows_enriched = 0; summary.latest_batch_existing_member_topic_year_pairs = [];
summary.latest_batch_member_event_candidates_added = 0; summary.latest_batch_member_event_candidates_count = 0; summary.latest_batch_member_event_candidates_counted = 0; summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_member_event_rows = 0; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_member_event_rows_updated = 0;
summary.latest_batch_member_names = []; summary.latest_batch_member_names_updated = ''; summary.latest_batch_member_topic_groups_added = 0; summary.latest_batch_member_topic_names = [];
summary.latest_batch_member_year_coverage_transitions = 0; summary.latest_batch_member_year_names = []; summary.latest_batch_member_year_names_added = []; summary.latest_batch_member_year_names_updated = []; summary.latest_batch_member_year_pairs = [];
summary.latest_batch_new_member_names = []; summary.latest_batch_new_member_year_names = []; summary.latest_batch_non_counted_selection_candidates = 0; summary.latest_batch_provisional_member_identities_added = 0; summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_source_note = 'Reuses the H562-indexed first-person retrospective. The DMM purchase is one person’s memory; price, rules, regional access and completed viewing remain unknown.';
summary.latest_batch_topic_counts = {}; summary.latest_batch_topic_counts_by_member = {};
summary.h563_sources_added = 0; summary.h563_sources_reused = 1; summary.h563_claims_added = 1; summary.h563_group_events_added = 0;
summary.h563_member_event_candidates_added = 0; summary.h563_member_years_added = 0; summary.h563_date_evidence_facts_added = 0; summary.h563_identity_records_added = 0; summary.h563_runtime_changed = false;
summary.current_history_matrix = { ...(summary.current_history_matrix ?? {}), rows: matrix.counts.rows, checks: matrix.counts.checks, gap: matrix.counts.gap, runtime_verified_contracts: matrix.counts.runtime_verified_contracts };
put(paths.sources, sources); put(paths.claims, claims); put(paths.matrix, matrix); put(paths.summary, summary);

prepend(paths.progress, [
  '## H563｜Team K「RESET」初日與一位新飯首次DMM單品購入（指定研究驗收待跑）', '',
  '- 重用H562已索引的一篇2017第一身回憶，補錄作者在《マジすか学園》後，於2010-03-12為想看的Team K「RESET」初日首次購買DMM單品配信。只是一位作者的回憶；公演名單仍由H51同期材料支援，不把DMM購買回憶當陣容證據。',
  '- 新增0來源／重用1來源／1主張／0新群體事件／0成員列、人年、身份或date presence；矩陣新增1個runtime gap。總數2165來源／2268主張／1609事件／5598成員候選；421身份／1304已知人年（分母unknown）／3716 date facts；矩陣548列／547 checks／530 gaps。',
  '- 整體百分比口徑：來源、事件和有效人年分母未封頂，不能報整體完成率。矩陣目前530 gap、16 partial mechanism（其中H19不計入547 checks）、2 reference-only、0 fully verified；在checks內只有15 partial+2 reference=17項非gap，不能當作已完成，更不是玩法完成率。',
  '- 指定研究validator待跑；runtime、save、replay與凍結v0.11未改。稿：' + reportPath + '。',
]);
prepend(paths.tasks, [
  '## H563｜Team K「RESET」初日：首次DMM單品購入的個人回憶', '',
  '- [x] 重用H562已直接檢視並索引的2017第一身回憶；保存其2010-03-12時間線及首次DMM單品購入敘述。',
  '- [x] 將H51同期名單與個人購買回憶分層；不推測DMM價格、播放規則、地域可用性、完成觀看或一般粉絲行為。',
  '- [x] 新增1主張及H563矩陣列；不新增來源、群體事件、成員列或人年。',
  '- [ ] 執行指定 node scripts/validate-r15-research.mjs，驗證H563與H538–H562累積相容性和凍結邊界。',
  '- [ ] 下一步續沿2009–2010交叉興趣路徑，優先尋找不同年齡／媒體／地域條件的可核第一身材料；沒有來源時保留缺口。',
]);
prepend(paths.handoff, [
  '## Latest research checkpoint — H563 (designated validator pending)', '',
  'H563 reuses indexed source AKB15-S2169, a directly opened 2017 first-person fan-history post. The author’s timeline says that after getting interested through 「マジすか学園」 they wanted to see Team K 6th Stage 「RESET」 opening on 2010-03-12 and made their first DMM single-item purchase for it. This is one personal memory, not a typical fan pathway or proof of completed viewing. The existing H51 opening roster remains supported by separate contemporary evidence. Adds 0 sources / 1 reused source / 1 claim / 0 group events or member rows.',
  '',
  'Expected totals: 2165 sources / 2268 claims / 1609 group events / 5598 member candidates; 421 identities / 1304 known member-years (full denominator unknown); 3716 date facts; matrix 548 rows / 547 checks / 530 gaps. Matrix status: 15 partial checks + 2 reference-only checks + 530 runtime gaps = 547 checks; 0 fully verified contracts. H19 is a row but excluded from checks. The 17 non-gap checks are not completed gameplay. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H563-2026-11-19-preapply/.',
]);
prepend(paths.debug, [
  '## H563 validation checkpoint — pending', '',
  '- Reuses 1 source / adds 1 claim / 0 group events / 0 member candidates, identities, member-years or date-presence facts. Adds one research matrix row with runtime_status=gap.',
  '- Expected totals: 2165 sources, 2268 claims, 1609 events, 5598 member candidates; matrix 548 / 547 / 530; fully verified contracts 0.',
  '- Run only node scripts/validate-r15-research.mjs. Preserve the one-person retrospective boundary, keep H51 roster evidence separate, and do not infer DMM price/rules/availability, viewing completion or member response.',
]);
prepend(paths.sourceInventory, [
  '## H563來源重用｜Team K「RESET」初日DMM單品購入回憶', '',
  '- 重用[エンゲルの日誌：私の履歴書（ドルヲタ遍歴）](https://engel-file-2016.blogspot.com/)既有索引AKB15-S2169。作者回憶2010-03-12為了觀看Team K「RESET」初日而首次購買DMM單品配信。只記一人自述；價格、規則、地域供應及一般購買比例未知。首日名單另用H51同期觀察來源，不歸因至這篇個人回憶。稿：' + reportPath,
]);
prepend(paths.researchReport, [
  '## H563｜Team K「RESET」初日與一位新飯首次DMM單品購入', '',
  '- 重用AKB15-S2169，新增一項2017回憶中對2010-03-12 Team K「RESET」初日的首次DMM單品購入敘述；只代表作者個人路徑。H51首日名單由另外的同期來源支持。',
  '- 0新來源／1重用來源／1主張／0新事件或成員列。價格、播放規則、地域供應與完成觀看未知；研究-only，runtime／存檔／replay／v0.11未改。驗收矩陣H563仍為runtime gap。研究稿：' + reportPath,
]);
prepend(paths.readme, [
  '## Latest research update — H563', '',
  'H563 reuses one indexed 2017 fan memoir to record its author’s first DMM single-item purchase for Team K’s 「RESET」 opening on 2010-03-12, after earlier interest through 「マジすか学園」. This is one personal account only. The H51 roster remains sourced separately; price, DMM rules, regional access and completed viewing are unknown. Adds 0 sources / 1 reused source / 1 claim / 0 events or member rows. Matrix: 548 rows / 547 checks / 530 gaps / 16 partial mechanism rows (H19 excluded from checks) / 2 reference-only / 0 full. Percentages are not an overall completion measure because the member-year denominator and total content scope remain unknown. Research-only; the designated validator is pending; runtime/save/replay/frozen v0.11 unchanged.',
]);

writeFileSync(resolve(root, paths.researchReport), read(paths.researchReport), 'utf8');
console.log(JSON.stringify({ batch: 'H563', sources: sources.length, claims: claims.length, group_events: 1609, matrix: matrix.counts, backup: 'output/r15/backups/H563-2026-11-19-preapply' }, null, 2));
