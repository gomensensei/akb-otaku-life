import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const reportPath = 'docs/research/akb-2010-ske-strongest-radio-feature-h564.md';
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: reportPath,
  sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', readme: 'README.md',
};
const backup = resolve(root, 'output/r15/backups/H564-2026-11-19-preapply');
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

const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), matrix = json(paths.matrix), summary = json(paths.summary);
ensure(summary.latest_research_batch === 'H563' && summary.sources === 2165 && summary.claims === 2268 && summary.group_event_research_rows === 1609 && matrix.counts.rows === 548 && matrix.counts.checks === 547 && matrix.counts.gap === 530, 'H564 requires the validated H563 baseline.');
const sourceId = 'AKB15-S2170', claimId = 'AKB15-C2277', eventId = 'ske48-2010-weekend-shuffle-ske48-strongest-feature-scheduled-20100828';
ensure(!sources.some((row) => row.id === sourceId) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H564'), 'H564 data destination is occupied.');

const allPaths = [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary, paths.validator, paths.sourceInventory, paths.researchReport, paths.progress, paths.tasks, paths.handoff, paths.debug, paths.readme];
mkdirSync(backup, { recursive: true });
for (const path of unique(allPaths)) {
  const target = resolve(backup, path);
  mkdirSync(dirname(target), { recursive: true });
  if (existsSync(target)) ensure(readFileSync(target).equals(readFileSync(resolve(root, path))), `H564 backup differs from current baseline: ${path}`);
  else copyFileSync(resolve(root, path), target);
}

sources.push({
  id: sourceId,
  title: 'RHYMESTER staff blog：「タマフル大決戦！ SKE48最強説」',
  url: 'https://starplayers.jp/rhymester-blog/2010/08/27/%E3%82%BF%E3%83%9E%E3%83%95%E3%83%AB%E5%A4%A7%E6%B1%BA%E6%88%A6%EF%BC%81%E3%80%80ske48%E6%9C%80%E5%BC%B7%E8%AA%AC/',
  published_at: '2010-08-27T02:45:00+09:00',
  publication_date_status: 'The official RHYMESTER staff blog search result displays 2010-08-27 02:45 JST; its direct page returned a cache miss in this research pass.',
  retrieved_at: '2026-11-19',
  source_level: 'B_official_artist_staff_advance_program_notice_search_excerpt_direct_open_cache_miss',
  retrieval_status: 'The RHYMESTER staff blog search excerpt exposes the dated advance notice and its full program schedule for TBS Radio on Aug 28, including the planned SKE48 feature in the 23:00 hour and BUBKA editor as guest. Direct page retrieval returned a cache miss; this is a primary host-staff search excerpt, not proof that the segment aired as announced.',
  observed_via: 'The official RHYMESTER staff blog notice dated 2010-08-27 schedules ライムスター宇多丸のウィークエンド・シャッフル for Saturday 2010-08-28, 21:30–24:30. It lists an 11pm-hour 「サタデーナイトラボ」 feature about SKE48, framed by the promotional question 「AKB48を超えた!?」 and the phrase 「SKE48最強説」, with the BUBKA editor as guest. The notice does not name SKE48 members as guests, specify a precise segment start, establish as-run completion, or give audience size, regional reception, streaming or archive access.',
  content_sensitivity: 'Public advance radio schedule and promotional framing about SKE48.',
  rights_status: 'Factual metadata and short title phrases only; no full article text, audio, photos or lyrics reproduced.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: 'RHYMESTER官方staff blog於2010-08-27 02:45刊出翌日TBSラジオ「ライムスター宇多丸のウィークエンド・シャッフル」節目預告，排期為2010-08-28（星期六）21:30–24:30，並預告11時台「サタデーナイトラボ」特集SKE48，列出「AKB48を超えた!?」與「SKE48最強説」等宣傳框架，來賓為BUBKA編集長。原頁本輪直開cache miss，故只以官方staff blog搜尋摘錄保存排期；這不證明特集實際播出、SKE48成員登台、精確起播時間、地區收聽或觀眾反應。標題屬節目包裝，不是客觀團體排名或全體媒體共識。',
  source_ids: [sourceId], event_date: '2010-08-28', known_since: '2010-08-27', valid_from: '2010-08-27', valid_to: '2010-08-28',
  date_precision: 'The staff notice gives a specific broadcast date and overall show slot; the feature is identified only as within the 23:00 hour, with no exact segment start.',
  verification_status: 'Official RHYMESTER staff-blog search excerpt supports the advance schedule and planned feature. Direct page retrieval returned cache miss; the as-run programme, regional access and listener response are not established.',
  claim_type: 'SKE48_2010_TBS_RADIO_FEATURE_ADVANCE_SCHEDULE_ONLY',
  module: 'GROUP_MEDIA_DISCUSSION_AND_REGIONAL_DISCOVERY',
  sensitivity: 'normal',
  content_sensitivity: 'Public programme schedule and promotional framing.',
  rights_status: 'Factual metadata and brief programme-title phrases only.',
  scope: 'Treat 「SKE48最強説」 and 「AKB48を超えた!?」 as the staff notice’s promotional framing, not a factual ranking or consensus. The source schedules a feature with a BUBKA editor but does not name group members as guests or prove the segment aired. No reach, regional reception, broadcast stream/archive, or player listening is inferred.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2010-08-28', event_end_date: null, known_since: '2010-08-27',
  date_precision: 'The RHYMESTER staff advance notice schedules the radio programme on Aug 28 from 21:30 to 24:30 and places the SKE48 feature in the 23:00 hour; exact segment timing and as-run status are unknown.',
  kind: 'scheduled_radio_group_feature',
  title: 'TBSラジオ「ウィークエンド・シャッフル」：SKE48特集の予定告知',
  venue: 'TBSラジオ broadcast; studio location unknown',
  source_ids: [sourceId], claim_ids: [claimId], related_event_ids: [],
  verification_status: 'Official artist-staff advance notice lists the feature in the planned Aug 28 radio schedule. The page returned a cache miss when directly opened; as-run completion is unverified.',
  actual_attendance: 'Not an in-person event. No listener count, regional reach, or audience response is documented.',
  event_access: 'The notice lists a TBS Radio programme schedule, but does not establish regional reception, streaming or archive access, device availability, or whether a listener heard the planned feature.',
  scope_note: 'Preserve 「SKE48最強説」 and 「AKB48を超えた!?」 as promotional copy from the advance notice. The BUBKA editor is the named guest; no SKE48 member is named as a guest. The notice proves a planned feature only, not as-run broadcast or a universal AKB–SKE rivalry narrative.',
  playability: 'research_only; a time-and-media discovery candidate only if a future setting can verify the player’s location, reception and access conditions. No broadcast or audience interaction is implemented.',
});

matrix.rows.push({
  id: 'H564', subject: '2010年「SKE48最強説」廣播特集：官方預告與未核as-run狀態',
  year_range: '2010-08-27 advance notice / 2010-08-28 scheduled broadcast',
  claim_ids: [claimId], claim_source: `${data}/claims.json`,
  research_status: '1 official artist-staff search-excerpt source / 1 claim / 1 scheduled-only group media event / 0 member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record the official staff notice as a scheduled 2010-08-28 TBS Radio feature, with the show slot and planned 23:00-hour SKE48 topic. Direct page retrieval was a cache miss. Keep 「SKE48最強説」 as promotional framing, not a factual ranking. Do not infer an as-run segment, member guests, exact feature start, listener, regional reach, broadcast/archive access or rivalry consensus. Preserve a runtime implementation gap and frozen-v0.11/save/replay boundary.',
  evidence: [
    `${data}/sources.json#${sourceId}`, `${data}/claims.json#${claimId}`,
    `${data}/events.json#${eventId}`,
  ],
  note: '可作跨團體媒體敘事入口：節目以AKB為比較框架介紹SKE；因未核as-run及接收範圍，玩家遭遇只能列作條件式設計候選。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = [
  '# H564｜TBSラジオ「ウィークエンド・シャッフル」SKE48預告特集', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 在AKB比較框架內聽見SKE48', '',
  'RHYMESTER官方staff blog的2010年8月27日預告列出翌日「ライムスター宇多丸のウィークエンド・シャッフル」21:30–24:30節目，並排定11時台「サタデーナイトラボ」介紹SKE48，請來BUBKA編集長。預告使用「AKB48を超えた!?」與「SKE48最強説」作宣傳框架。由於原頁本輪直開cache miss，這裡只記錄官方staff blog搜尋摘錄的排期與宣傳字眼；不能確認特集是否按預告播出或完整內容。', '',
  '此題材值得保留，因為姊妹團可透過不同媒體被玩家認識，而媒體會用AKB作比較脈絡。比較標題只代表當時節目宣傳語，不等於真實排名、團體對立、成員感受或全體粉絲共識。沒有SKE48成員具名為來賓，故不建立個人成員事件。', '',
  '## 可轉成玩法的部分（未實作）', '',
  '- 若玩家所在區域、收音／播放器材與生活時間都允許接觸該節目，或可出現「透過音樂評論節目第一次留意名古屋姊妹團」的條件式事件；任何地區的可收聽性、網路回播及錄音資料仍待核，不能預設全日本或海外可聽。',
  '- 事件後果可依玩家原本對AKB／SKE的興趣、當晚工作或家庭作息，走向點開搜尋、無感略過、延後再接觸或只記住媒體用語；這些是玩法推論，不是本來源證明的觀眾反應。',
  '- 不把「最強」作硬性團體排行，也不以消費、成員好感或必然入坑作獎勵。', '',
  '## 入庫與驗收', '',
  '新增1來源／1主張／1項scheduled-only群體媒體事件／1矩陣gap；0成員候選、人年、身份或date-presence。預期總數2166來源／2269主張／1610群體事件／5598成員候選；421身份／1304已知人年（完整分母unknown）／3716 date facts；矩陣549列／548 checks／531 gaps。矩陣另有15項partial checks、2項reference-only、0項fully verified；H19 row不計入checks。', '',
  '整體百分比仍不能可靠計算：有效成員人年分母未知，史實事件與來源總目標未封頂。17項非gap中partial/reference均不等同完成；玩法完整驗證為0項。指定validator待跑；runtime、存檔、replay及凍結v0.11未改。',
].join('\n');
const reportFileContent = `${report}\n`;
if (existsSync(resolve(root, reportPath))) ensure(read(reportPath) === reportFileContent, 'Existing H564 report differs from this batch content.');
else writeFileSync(resolve(root, reportPath), reportFileContent, 'utf8');

const validatorPath = paths.validator;
let validator = read(validatorPath);
const edits = [
  ["const h548BatchAtLoad = ['H548', 'H549', 'H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563'].includes(batchAtLoad);", "const h548BatchAtLoad = ['H548', 'H549', 'H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563', 'H564'].includes(batchAtLoad);", 'H564 H548 baseline'],
  ["const h550BatchAtLoad = ['H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563'].includes(batchAtLoad);", "const h550BatchAtLoad = ['H550', 'H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563', 'H564'].includes(batchAtLoad);", 'H564 H550 baseline'],
  ["const h551BatchAtLoad = ['H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563'].includes(batchAtLoad);", "const h551BatchAtLoad = ['H551', 'H552', 'H553', 'H554', 'H555', 'H556', 'H557', 'H558', 'H559', 'H560', 'H561', 'H562', 'H563', 'H564'].includes(batchAtLoad);", 'H564 H551 baseline'],
  ["'AKB15-S2167', 'AKB15-S2168', 'AKB15-S2169'].includes(row.id)", "'AKB15-S2167', 'AKB15-S2168', 'AKB15-S2169', 'AKB15-S2170'].includes(row.id)", 'H564 legacy source projection'],
  ["'AKB15-C2274', 'AKB15-C2275', 'AKB15-C2276'].includes(row.id)", "'AKB15-C2274', 'AKB15-C2275', 'AKB15-C2276', 'AKB15-C2277'].includes(row.id)", 'H564 legacy claim projection'],
  ["'akb-2009-k1-world-gp-2009-final-river-halftime'].includes(row.id)", "'akb-2009-k1-world-gp-2009-final-river-halftime', 'ske48-2010-weekend-shuffle-ske48-strongest-feature-scheduled-20100828'].includes(row.id)", 'H564 legacy event projection'],
  ["'H560', 'H561', 'H562', 'H563'].includes(row.id)) : persistedHistoryMatrix.rows", "'H560', 'H561', 'H562', 'H563', 'H564'].includes(row.id)) : persistedHistoryMatrix.rows", 'H564 legacy matrix projection'],
  ["'H560', 'H561', 'H562', 'H563'].includes(actualLatestResearchBatch) ? 'H537'", "'H560', 'H561', 'H562', 'H563', 'H564'].includes(actualLatestResearchBatch) ? 'H537'", 'H564 latest batch projection'],
  ["const h562Totals = (persistedSources.length === 2165 && persistedClaims.length === 2267 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 547 && persistedHistoryMatrix.counts.checks === 546 && persistedHistoryMatrix.counts.gap === 529) || (persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530);", "const h562Totals = (persistedSources.length === 2165 && persistedClaims.length === 2267 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 547 && persistedHistoryMatrix.counts.checks === 546 && persistedHistoryMatrix.counts.gap === 529) || (persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530) || (persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531);", 'H562-H564 cumulative totals'],
  ["const expectedTotals = persistedLatestResearchBatch === 'H563'", "const expectedTotals = persistedLatestResearchBatch === 'H564'\n    ? { sources: 2166, claims: 2269, groupEvents: 1610, rows: 549, checks: 548, gaps: 531 }\n    : persistedLatestResearchBatch === 'H563'", 'H564 expected totals'],
  ["persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530 && persistedMemberEvents.length === 5598", "((persistedSources.length === 2165 && persistedClaims.length === 2268 && persistedGroupEvents.length === 1609 && persistedHistoryMatrix.counts.rows === 548 && persistedHistoryMatrix.counts.checks === 547 && persistedHistoryMatrix.counts.gap === 530) || (persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531)) && persistedMemberEvents.length === 5598", 'H563 cumulative count compatibility'],
  ["['H562', 'H563'].includes(persistedLatestResearchBatch)", "['H562', 'H563', 'H564'].includes(persistedLatestResearchBatch)", 'H562 H564 continuity'],
  ["persistedLatestResearchBatch === 'H563' && persistedResearchSummary.h563_sources_added", "['H563', 'H564'].includes(persistedLatestResearchBatch) && persistedResearchSummary.h563_sources_added", 'H563 latest batch continuity'],
];
for (const [before, after, label] of edits) validator = replaceOnce(validator, before, after, label);
const oldCheckCountNeedle = "'H563'].includes(persistedLatestResearchBatch)";
const oldCheckCount = validator.split(oldCheckCountNeedle).length - 1;
ensure(oldCheckCount === 14, `H564 historical acceptance lists: expected 14, found ${oldCheckCount}`);
validator = validator.replaceAll(oldCheckCountNeedle, "'H563', 'H564'].includes(persistedLatestResearchBatch)");
validator = replaceOnce(validator, " && persistedResearchSummary.latest_batch_counts.sources === 0 && persistedResearchSummary.latest_batch_counts.sources_reused === 1 && persistedResearchSummary.latest_batch_counts.claims === 1 && persistedResearchSummary.latest_batch_counts.matrix_rows_added === 1 && persistedResearchSummary.latest_batch_member_event_candidates_added === 0 && persistedResearchSummary.latest_batch_member_years_added === 0 && persistedResearchSummary.latest_batch_date_evidence_facts_added === 0", '', 'H563 test independent of later latest-batch counters');
const h564Check = `check('H564 records the scheduled SKE48 feature in the 2010 TBS Radio programme while preserving its unverified as-run status', () => {
  const source = persistedSources.find((row) => row.id === 'AKB15-S2170');
  const claim = persistedClaims.find((row) => row.id === 'AKB15-C2277');
  const event = persistedGroupEvents.find((row) => row.id === 'ske48-2010-weekend-shuffle-ske48-strongest-feature-scheduled-20100828');
  const matrixRow = persistedHistoryMatrix.rows.find((row) => row.id === 'H564');
  const report = readFileSync(resolve(root, 'docs/research/akb-2010-ske-strongest-radio-feature-h564.md'), 'utf8');
  requireValue(source?.published_at === '2010-08-27T02:45:00+09:00' && source?.source_level.includes('search_excerpt') && source?.retrieval_status.includes('cache miss') && source?.observed_via.includes('21:30–24:30') && source?.observed_via.includes('BUBKA'), 'H564 must preserve the official staff notice and its retrieval limitation.');
  requireValue(claim?.source_ids.join('|') === 'AKB15-S2170' && claim?.event_date === '2010-08-28' && claim?.known_since === '2010-08-27' && claim?.claim.includes('排期') && claim?.claim.includes('不證明特集實際播出'), 'H564 claim must remain a planned schedule, not an as-run assertion.');
  requireValue(event?.event_date === '2010-08-28' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.source_ids.join('|') === 'AKB15-S2170' && event?.claim_ids.join('|') === 'AKB15-C2277' && event?.playability.startsWith('research_only;'), 'H564 event must be group-level, scheduled-only and non-playable.');
  requireValue(event?.scope_note.includes('promotional copy') && event?.event_access.includes('regional reception') && matrixRow?.claim_ids.join('|') === 'AKB15-C2277' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('不等於真實排名'), 'H564 must preserve the promotional framing and the access/as-run gap.');
  requireValue(persistedLatestResearchBatch === 'H564' && persistedSources.length === 2166 && persistedClaims.length === 2269 && persistedGroupEvents.length === 1610 && persistedHistoryMatrix.counts.rows === 549 && persistedHistoryMatrix.counts.checks === 548 && persistedHistoryMatrix.counts.gap === 531 && persistedMemberEvents.length === 5598 && persistedCoverageRaw.counts.verified_member_year_denominator === null, 'H564 totals must add only its schedule/source/event/matrix records and preserve the unknown denominator.');
  requireValue(persistedResearchSummary.h564_sources_added === 1 && persistedResearchSummary.h564_claims_added === 1 && persistedResearchSummary.h564_group_events_added === 1 && persistedResearchSummary.h564_member_event_candidates_added === 0 && persistedResearchSummary.h564_member_years_added === 0 && persistedResearchSummary.h564_runtime_changed === false && persistedResearchSummary.latest_batch_runtime_changed === false && persistedResearchSummary.latest_batch_save_changed === false && persistedResearchSummary.latest_batch_replay_changed === false && persistedResearchSummary.latest_batch_counts.sources === 1 && persistedResearchSummary.latest_batch_counts.claims === 1 && persistedResearchSummary.latest_batch_counts.group_events_added === 1 && persistedResearchSummary.latest_batch_counts.matrix_rows_added === 1, 'H564 summary must retain exact counts and frozen runtime/save/replay boundary.');
});

`;
validator = replaceOnce(validator, '\nconst result = {', `\n${h564Check}const result = {`, 'H564 validator check insertion');
validator = replaceOnce(validator, "summary.h563_validation_scope = result.scope;\nsummary.member_date_evidence_facts", "summary.h563_validation_scope = result.scope;\nsummary.h564_validated = result.failed === 0;\nsummary.h564_validation_passed = result.passed;\nsummary.h564_validation_failed = result.failed;\nsummary.h564_validation_scope = result.scope;\nsummary.member_date_evidence_facts", 'H564 validation result persistence');
writeFileSync(resolve(root, validatorPath), validator, 'utf8');

summary.latest_research_batch = 'H564';
summary.latest_research_batch_note = 'H564 adds an official RHYMESTER staff-blog search excerpt announcing a planned SKE48 feature in the 2010 TBS Radio programme. The page was not directly retrievable and the as-run feature, member guests, regional access and audience are unknown.';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_batch_sources_added = 1; summary.latest_batch_sources_reused = 0; summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_source_count = sources.length; summary.latest_batch_claim_count = claims.length; summary.latest_batch_group_event_count = events.length;
summary.latest_batch_member_event_candidate_count = 5598; summary.latest_batch_member_year_count = 1304;
summary.latest_batch_runtime_changed = false; summary.latest_batch_save_changed = false; summary.latest_batch_replay_changed = false; summary.latest_batch_runtime_verified = false;
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.latest_batch_note = 'Adds an official radio programme advance notice for a planned SKE48 feature; search-excerpt only, as-run and access unknown.';
summary.latest_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.latest_batch_completed_member_topic_names = []; summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_duplicate_member_rows_removed = 0; summary.latest_batch_existing_group_events_enriched = 0; summary.latest_batch_existing_group_events_linked = 0; summary.latest_batch_existing_member_rows_enriched = 0; summary.latest_batch_existing_member_topic_year_pairs = [];
summary.latest_batch_member_event_candidates_added = 0; summary.latest_batch_member_event_candidates_count = 0; summary.latest_batch_member_event_candidates_counted = 0; summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_member_event_rows = 0; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_member_event_rows_updated = 0;
summary.latest_batch_member_names = []; summary.latest_batch_member_names_updated = ''; summary.latest_batch_member_topic_groups_added = 0; summary.latest_batch_member_topic_names = [];
summary.latest_batch_member_year_coverage_transitions = 0; summary.latest_batch_member_year_names = []; summary.latest_batch_member_year_names_added = []; summary.latest_batch_member_year_names_updated = []; summary.latest_batch_member_year_pairs = []; summary.latest_batch_member_years_added = 0; summary.latest_batch_member_years_updated = 0;
summary.latest_batch_new_member_names = []; summary.latest_batch_new_member_year_names = []; summary.latest_batch_non_counted_selection_candidates = 0; summary.latest_batch_provisional_member_identities_added = 0; summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_source_note = 'RHYMESTER staff-blog search excerpt schedules the SKE48 feature; direct open returned cache miss. As-run status, regional availability and listener response are unknown.';
summary.latest_batch_topic_counts = {}; summary.latest_batch_topic_counts_by_member = {};
summary.h564_sources_added = 1; summary.h564_claims_added = 1; summary.h564_group_events_added = 1; summary.h564_member_event_candidates_added = 0; summary.h564_member_years_added = 0; summary.h564_runtime_changed = false;
summary.h564_validated = false; summary.h564_validation_passed = 0; summary.h564_validation_failed = 0;
summary.current_history_matrix = { ...(summary.current_history_matrix ?? {}), rows: matrix.counts.rows, checks: matrix.counts.checks, gap: matrix.counts.gap, runtime_verified_contracts: matrix.counts.runtime_verified_contracts };
put(paths.sources, sources); put(paths.claims, claims); put(paths.events, events); put(paths.matrix, matrix); put(paths.summary, summary);

prepend(paths.progress, [
  '## H564｜2010年TBSラジオ預告SKE48特集（指定研究驗收待跑）', '',
  '- 已完成：新增RHYMESTER官方staff blog搜尋摘錄，記錄2010-08-27預告的翌日TBSラジオ節目與SKE48特集。只保留預告與節目宣傳字眼，不宣稱特集已播、成員到場或媒體排名成立。新增1來源／1主張／1 scheduled-only群體事件／0成員列、人年、身份或date presence。',
  '- 證據／測試：RHYMESTER staff blog搜尋摘錄列8月28日21:30–24:30節目、11時台特集與BUBKA編集長；本輪直開cache miss。指定validator待跑；尚未做遊戲或瀏覽器實玩。',
  '- 未完成／缺漏：是否as-run、節目實際內容、地區收聽、stream／archive、精確特集起播時間及觀眾反應未知。總數2166來源／2269主張／1610事件／5598成員候選；421身份／1304已知人年（分母unknown）／3716 date facts；矩陣549列／548 checks／531 gaps。',
  '- 進度口徑：矩陣531項gap、16項partial mechanism（H19不計入checks）、2項reference-only、0項fully verified；checks內15 partial+2 reference=17項非gap，約3.1%，但不等於完成。成員人年分母及史料目標總量未知，不能報整體完成率；完整玩法驗證0項。',
  '- 風險／待決策：無需決策；保留宣傳語與客觀事實分層，地區收聽／回看規則須另找同期資料。',
  '- 下一步：沿2010姊妹團媒體入口及地域接觸條件去重擴充；如只有預告就維持scheduled-only，不補as-run或成員反應。研究稿：' + reportPath + '。',
]);
prepend(paths.tasks, [
  '## H564｜2010年SKE48「最強説」廣播特集預告', '',
  '- [x] 保存RHYMESTER官方staff blog的2010-08-27節目預告搜尋摘錄及cache miss狀態。',
  '- [x] 分開排期、宣傳用語與as-run；不推成員出演、排名、收聽範圍或觀眾反應。',
  '- [x] 新增1來源、1主張、1 scheduled-only event及1 runtime gap；0成員列、人年或presence。',
  '- [ ] 執行指定 `node scripts/validate-r15-research.mjs`，驗證H564與H538–H563相容性及凍結邊界。',
  '- [ ] 下一個入口續查2010年SKE48地域媒體或公開活動；缺乏as-run資料時保留預告狀態。',
]);
prepend(paths.handoff, [
  '## Latest research checkpoint — H564 (designated validator pending)', '',
  'H564 adds the RHYMESTER official staff blog’s 2010-08-27 search-excerpt advance notice for the Aug 28 TBS Radio programme, including a planned 23:00-hour feature framed as 「SKE48最強説」 and 「AKB48を超えた!?」 with a BUBKA editor. The source page returned a cache miss; this is scheduled-only, not proof of as-run content, member guesting, ranking, regional reception, archive access or audience reaction. Adds 1 source / 1 claim / 1 scheduled-only group media event / 0 member rows or years.',
  '',
  'Expected totals: 2166 sources / 2269 claims / 1610 group events / 5598 member candidates; 421 identities / 1304 known member-years (full denominator unknown); 3716 date facts; matrix 549 rows / 548 checks / 531 gaps. Current checks include 15 partial + 2 reference-only + 531 gaps; 0 fully verified. The 17 non-gap items are not gameplay completion. Run only `node scripts/validate-r15-research.mjs`; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H564-2026-11-19-preapply/.',
]);
prepend(paths.debug, [
  '## H564 validation checkpoint — pending', '',
  '- Adds 1 official staff-blog search-excerpt source / 1 claim / 1 scheduled-only group event / 1 matrix gap; 0 member candidates, identities, years or date-presence facts.',
  '- Expected totals: 2166 sources, 2269 claims, 1610 events, 5598 member candidates; matrix 549 / 548 / 531; fully verified contracts 0.',
  '- Run only `node scripts/validate-r15-research.mjs`. Preserve the direct-open cache-miss status and do not infer as-run broadcast, member guests, ranking, region reach, archive access or player exposure.',
]);
prepend(paths.sourceInventory, [
  '## H564來源使用｜2010 TBSラジオ的SKE48預告特集', '',
  '- [RHYMESTER官方staff blog：タマフル大決戦！ SKE48最強説](https://starplayers.jp/rhymester-blog/2010/08/27/%E3%82%BF%E3%83%9E%E3%83%95%E3%83%AB%E5%A4%A7%E6%B1%BA%E6%88%A6%EF%BC%81%E3%80%80ske48%E6%9C%80%E5%BC%B7%E8%AA%AC/)搜尋摘錄列2010-08-28 TBS Radio節目與預定特集，直開cache miss。只保存排期及宣傳框架；as-run、收聽範圍與觀眾未知。稿：' + reportPath,
]);
prepend(paths.researchReport, [
  '## H564｜2010年TBSラジオ預告SKE48特集', '',
  '- RHYMESTER官方staff blog搜尋摘錄預告2010-08-28「ウィークエンド・シャッフル」節目與SKE48特集；直開cache miss。BUBKA編集長列為來賓；不把「最強説」當客觀排名或全體共識。',
  '- 新增1來源／1主張／1 scheduled-only群體媒體事件／0成員列或人年；as-run、地區收聽、archive與觀眾均未知。research-only，runtime／存檔／replay／v0.11未改。研究稿：' + reportPath,
]);
prepend(paths.readme, [
  '## Latest research update — H564', '',
  'H564 records an RHYMESTER staff-blog search-excerpt notice for an Aug 28, 2010 TBS Radio SKE48 feature. The official blog page returned a cache miss. The feature was framed with 「SKE48最強説」 and 「AKB48を超えた!?」, with a BUBKA editor; this is promotional copy and an advance schedule only. As-run status, member guests, reception, archive access and audience response are unknown. Adds 1 source / 1 claim / 1 scheduled-only group event / 0 member rows. Totals: 2166 sources / 2269 claims / 1610 events; matrix 549 / 548 / 531; 0 fully verified contracts. Research-only; validator pending; runtime/save/replay/frozen v0.11 unchanged.',
]);
console.log(JSON.stringify({ batch: 'H564', sources: sources.length, claims: claims.length, group_events: events.length, matrix: matrix.counts, backup: 'output/r15/backups/H564-2026-11-19-preapply' }, null, 2));
