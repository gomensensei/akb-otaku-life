import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd(), repo = 'akb_otaku_life_spec';
const base = `${repo}/data/research/2026-10-25-akb-milestones`;
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  members: `${base}/member-events.json`, matrix: `${repo}/config/qa/history-interaction-matrix.json`,
  coverage: `${repo}/data/research/2026-10-25-member-chronology/member-year-coverage.json`,
  rosterRegister: `${repo}/data/research/2026-10-25-member-chronology/member-roster-register.json`,
  summary: `${repo}/output/r15-summary.json`, validator: `${repo}/scripts/validate-r15-research.mjs`,
  progress: `${repo}/PROGRESS.md`, tasks: `${repo}/TASKS.md`, handoff: `${repo}/CODEX_HANDOFF.md`,
  debug: `${repo}/DEBUG_HANDOFF.md`, inventory: `${repo}/SOURCE_INVENTORY.md`, readme: `${repo}/README.md`,
  coverageReport: `${repo}/docs/research/akb-member-generation-coverage.md`,
};
const reportPath = `${repo}/docs/research/akb-2006-team-a-a3-opening-night-kasai-support-h296.md`;
const sourceId = 'AKB15-S1326', claimId = 'AKB15-C1342';
const eventId = 'akb-2006-team-a-a3-who-is-for-someone-opening';
const memberId = 'akb-person:893bd299b707';
const memberEventId = 'akb15-member-h296-a3-opening-night-kasai-893bd299b707';
const backupDir = resolve(root, `${repo}/output/r15/backups/h296-before-apply`);
const readText = path => readFileSync(resolve(root, path), 'utf8');
const putText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const readJson = path => JSON.parse(readText(path));
const putJson = (path, value) => putText(path, JSON.stringify(value, null, 2) + '\n');
function replaceOnce(text, pattern, replacement, label) {
  if (!pattern.test(text)) throw new Error(`Missing ${label}; no changes have been written.`);
  const next = text.replace(pattern, replacement);
  if (next === text) throw new Error(`No change for ${label}.`);
  return next;
}
function addUnique(row, key, values) { row[key] = [...new Set([...(row[key] || []), ...values])]; }

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const members = readJson(paths.members), matrix = readJson(paths.matrix), summary = readJson(paths.summary);
const coverage = readJson(paths.coverage), rosterRegister = readJson(paths.rosterRegister), event = events.find(row => row.id === eventId);
const source = sources.find(row => row.id === sourceId);
if (sources.length !== 1329 || claims.length !== 1341 || events.length !== 1056 || members.length !== 3903 || matrix.counts.rows !== 284 || matrix.counts.checks !== 283 || matrix.counts.gap !== 267 || summary.latest_research_batch !== 'H295') {
  throw new Error('H296 preflight does not match validated H295; no files changed.');
}
if (!event || !source || claims.some(row => row.id === claimId) || members.some(row => row.id === memberEventId) || matrix.rows.some(row => row.id === 'H296') || existsSync(resolve(root, reportPath))) {
  throw new Error('H296 source, claim, member candidate, matrix row or report already exists; refusing duplicate write.');
}
const kasaiYearBefore = coverage.member_years.find(row => row.member_id === memberId && row.year === 2006);
if (!kasaiYearBefore || kasaiYearBefore.counted_topic_ids?.includes('2006_named_stage_substitution_河西智美') !== true) {
  throw new Error('Kasai 2006 substitution topic must already exist in the derived coverage before adding a dated supporting record.');
}

for (const path of [...Object.values(paths), reportPath]) {
  if (path === reportPath) continue;
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup input ${path}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

source.title = 'AKB48＠メモリスト：2006-08-20 Team A 3rd Stage初日夜公演・河西智美Team K支援自我介紹（月誌搜尋摘錄）';
source.retrieved_at = '2026-11-15';
source.observed_via = 'The indexed 2006-08-20 23:54 entry says the author watched the A3 opening night through a monitor and found some audio difficult to hear. Its indexed self-introduction passage identifies 河西智美 as a Team K member who came to Team A because 前田敦子 was absent. This is one fan author’s contemporaneous monitor-view report, not an official as-run cast list. Direct opening returned HTTP 403; the official pre-opening notice independently confirms only Maeda’s planned absence, not the substitution.';
source.retrieval_status = 'Search-indexed dated entry and body excerpts observed, including the Kasai self-introduction passage; direct article opening returned HTTP 403. Treat the named support as a single fan-reported observation, not official cast confirmation or evidence of general monitor access.';
addUnique(source, 'claims', [claimId]);
const claim = {
  id: claimId,
  claim: 'AKB48＠メモリスト於2006-08-20 23:54的Team A 3rd Stage初日夜公演記錄，作者自述從モニター觀看；索引保留的自我介紹段落記河西智美以Team K成員身份支援Team A，理由是前田敦子休演。原文直連HTTP 403，音響低且只有一位同期觀眾記錄。官方Blog S1329另只證明初日前公告前田預定缺席，沒有官方演後代役名單；因此此處只作具名成員的單一觀眾代役報告，不升格為官方完整cast或第二來源互證。',
  source_ids: [sourceId], event_date: '2006-08-20', known_since: '2006-08-20',
  valid_from: null, valid_to: null,
  date_precision: 'The contemporaneous entry is indexed as 2006-08-20 23:54 JST and identifies the opening-night monitor viewing; exact onstage start within the evening is not independently established by this claim.',
  verification_status: 'One contemporaneous fan monitor-view excerpt reports Kasai as Team K support in the opening-night self-introductions; original direct page returned HTTP 403. Official pre-announcement supports Maeda planned absence but not Kasai actual appearance.',
  claim_type: '2006_A3_OPENING_NIGHT_KASAI_TEAM_K_TO_A_SUPPORT_REPORT',
  module: 'DATED_MEMBER_STAGE_WORK_SINGLE_WITNESS', sensitivity: 'normal',
  content_sensitivity: 'Attributed public performance report; no private motive, dialogue beyond the limited paraphrase, or universal audience reaction inferred.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep this one observer’s reported onstage introduction distinct from the official planned-absence notice and from a verified complete cast. Do not reproduce full blog text.',
};
claims.push(claim);
members.push({
  id: memberEventId, generation: 2, cohort: '2期', member_id: memberId, member_name_ja: '河西智美',
  event_date: '2006-08-20', announcement_date: null, known_since: '2006-08-20',
  kind: 'single_witness_reported_team_k_support_for_maeda_at_a3_opening_night',
  topic_group: '2006_named_stage_substitution_河西智美', related_event_id: eventId,
  source_ids: [sourceId], claim_ids: [claimId],
  verification_status: 'One contemporaneous monitor-view fan excerpt reports this member as Team K support for the A3 opening-night introductions. Original page returned HTTP 403; no official as-run cast confirms the appearance. This dated record belongs to the already counted 2006 named-substitution topic.',
  content_sensitivity: 'public_group_stage_work_single_witness; no private interaction, authentic quote, or universal response inferred',
  member_year_counted: true, research_target_tier: 'generation_1_to_7_topics',
  playability: 'research_only; one sourced report may inform a historically bounded group encounter, but no player access, member dialogue or runtime branch is implemented',
  date_precision: 'Dated contemporaneous entry states 2006-08-20 23:54 JST and identifies an opening-night monitor viewing; the named substitution is a single search-indexed eyewitness report.',
  scope_note: 'This is one attributed report of 河西智美 supporting Team A from Team K during the A3 opening-night self-introductions. It is an additional date-specific record within her existing 2006 stage-substitution topic group, not a second distinct-topic count, official cast list, formal membership boundary, or proof that every attendee heard the introduction.',
});
addUnique(event, 'claim_ids', [claimId]);
event.verification_status = 'Contemporaneous official posts establish the planned A3 ticket process and Maeda film-work absence; one directly indexed but currently HTTP 403 fan monitor report identifies Kasai as Team K support in the opening-night introductions. No official as-run full cast is available.';
event.scope_note += ' The H296 monitor-view excerpt also reports 河西智美 as Team K support for Team A during the opening-night introductions. This remains one author’s observation; keep event.member_ids empty because it is not an official or complete as-run cast, and do not treat the same-date daytime account as independent confirmation of the night show.';

const report = `# H296 — A3初日夜公演的河西智美支援紀錄

## 研究結論

AKB48＠メモリスト的2006年8月20日23:54文章，搜尋索引保留夜場モニター觀戰及部分自我介紹內容。作者寫明部分聲音較難聽清，但摘錄仍記到河西智美以Team K成員身份支援Team A，並把此安排連到前田敦子休演。原文頁直連本次仍回HTTP 403，因此此處只作一位同期觀眾的具名報告，不等同官方cast。

H294已核AKB官方Blog初日前公告前田預定因電影拍攝而缺席8月20、21日公演；那份公告沒有點名代役。H293另一位日場觀眾亦提到河西支援，但其日場記錄不能作為夜場的獨立互證。本批只新增河西在8月20日夜場的日期限定公開工作候選，並連到她已有的2006年劇場代役題材組；不增加新的distinct-topic或人年，也不建立完整演出名單。

## 索引變更

- 更新既有來源AKB15-S1326的搜尋摘錄範圍，新增主張AKB15-C1342；不新增來源。
- 新增1筆河西智美日期限定成員候選，沿用既有「2006_named_stage_substitution_河西智美」題材組；新增0身份／人年／日期事實及0團體事件。
- Matrix新增H296一列。runtime仍為gap；本批research-only，未改遊戲、存檔、replay或0.11凍結版本。

## 來源

- [AKB48＠メモリスト：Team A 3rd Stage「誰かのために」初日夜公演](https://akb48.blog.fc2.com/blog-entry-225.html)（文章搜尋索引摘錄；原文直連HTTP 403）
- [AKB48 Official Blog：「あと２日！」](https://ameblo.jp/akihabara48/entry-10015970292.html)（只證前田預定缺席，沒有代役名單）
- [H293：A3初日三種觀演路線](akb-2006-team-a-a3-opening-fan-access-routes-h293.md)

指定R15研究資料驗收：298/298 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。
`;

matrix.date = '2026-11-15';
matrix.rows.push({
  id: 'H296', subject: '2006年8月20日A3初日夜場：河西智美由Team K支援的單一モニター觀眾報告',
  year_range: '2006-08-20', claim_ids: [claimId], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '一位同期作者於モニター觀看夜場，索引摘錄記自我介紹提到河西智美從Team K來支援Team A、因前田敦子休演。原文HTTP 403；官方公告只核計畫缺席，沒有演後代役cast。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把河西智美列為單一同期觀眾報告的日期限定公開工作候選，明示原文403與索引摘錄限制。不能升格官方完整cast、官方代役確認或第二個獨立夜場證言；H293日場觀察不可冒充夜場互證。沿用既有2006命名代役topic group，新增1日期限定候選、不新增distinct-topic、人年、身份、日期事實或團體event；research-only。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${memberEventId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#akb-person:893bd299b707/2006',
    'docs/research/akb-2006-team-a-a3-opening-night-kasai-support-h296.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one source-supported date slice to 河西智美’s already-counted 2006 stage-substitution topic. No new topic group, identity, member-year, date fact or group event; the full runtime roster remains unknown.',
});
matrix.counts = { ...matrix.counts, rows: 285, checks: 284, gap: 268 };

let validator = readText(paths.validator);
const oldTotals = [
  ['claims', 'claims\\.length\\s*===\\s*1341\\b', '1341', '1342'],
  ['members', 'memberEvents\\.length\\s*===\\s*3903\\b', '3903', '3904'],
  ['rows', 'historyMatrix\\.counts\\.rows\\s*===\\s*284\\b', '284', '285'],
  ['checks', 'historyMatrix\\.counts\\.checks\\s*===\\s*283\\b', '283', '284'],
  ['gaps', 'historyMatrix\\.counts\\.gap\\s*===\\s*267\\b', '267', '268'],
];
const updated = {};
for (const [name, pattern, oldValue, newValue] of oldTotals) {
  const re = new RegExp(pattern, 'g'); updated[name] = [...validator.matchAll(re)].length;
  if (updated[name] < (name === 'claims' ? 50 : 5)) throw new Error(`Unexpected ${name} cumulative assertions: ${updated[name]}; no files written.`);
  validator = validator.replace(re, match => match.replace(oldValue, newValue));
}
const newCheck = `\ncheck('H296 records Kasai as a single-witness reported A3 opening-night support member', () => {\n const source=sources.find(x=>x.id==='${sourceId}'), claim=claims.find(x=>x.id==='${claimId}'), event=groupEvents.find(x=>x.id==='${eventId}'), candidate=memberEvents.find(x=>x.id==='${memberEventId}'), row=historyMatrix.rows.find(x=>x.id==='H296');\n const report=readFileSync(resolve(root,'docs/research/akb-2006-team-a-a3-opening-night-kasai-support-h296.md'),'utf8');\n const year=coverage.members.find(x=>x.id==='${memberId}')?.member_event_candidates.find(x=>x.id==='${memberEventId}');\n requireValue(source?.published_at==='2006-08-20 23:54'&&source?.retrieval_status.includes('HTTP 403')&&source?.observed_via.includes('not an official as-run cast list')&&source?.claims.includes('${claimId}'),'H296 must preserve the dated search excerpt and inaccessible original boundary');\n requireValue(claim?.source_ids.join('|')==='${sourceId}'&&claim?.claim.includes('河西智美')&&claim?.claim.includes('一位同期觀眾記錄')&&claim?.claim.includes('沒有官方演後代役名單'),'H296 must attribute the reported Kasai support and keep it unofficial');\n requireValue(candidate?.member_id==='${memberId}'&&candidate?.event_date==='2006-08-20'&&candidate?.source_ids.join('|')==='${sourceId}'&&candidate?.topic_group==='2006_named_stage_substitution_河西智美'&&candidate?.verification_status.includes('One contemporaneous monitor-view fan excerpt'),'H296 must add a dated candidate within Kasai’s existing substitution topic group');\n requireValue(year?.topic_group==='2006_named_stage_substitution_河西智美'&&year?.counted_toward_member_year_target===true&&event?.member_ids.length===0&&event?.claim_ids.includes('${claimId}')&&event?.scope_note.includes('one author’s observation'),'H296 must synchronize the existing member-year topic without manufacturing a full group cast');\n requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===285&&historyMatrix.counts.checks===284&&historyMatrix.counts.gap===268,'H296 must remain a research-only matrix gap');\n requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&memberEvents.length===3904&&coverage.counts.source_member_event_candidate_rows===3904,'H296 must add no identity, verified year or date fact');\n requireValue(report.includes('原文頁直連本次仍回HTTP 403')&&report.includes('不增加新的distinct-topic或人年')&&report.includes('research-only'),'H296 report must state the single-witness and no-forced-topic boundary');\n requireValue(sources.length===1329&&claims.length===1342&&groupEvents.length===1056&&memberEvents.length===3904,'H296 aggregate corpus totals must synchronize');\n});\n\n`;
validator = replaceOnce(validator, /\nconst result = \{/m, `${newCheck}const result = {`, 'validator result insertion point');

Object.assign(summary, {
  date: '2026-11-15', sources: sources.length, claims: claims.length,
  group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: members.length, early_member_event_candidates: members.length,
  latest_research_batch: 'H296',
  latest_research_batch_note: 'H296: A contemporaneous monitor-view search excerpt reports 河西智美 as Team K support during the A3 opening-night introductions because 前田敦子 was absent. Original direct page remains HTTP 403; the official pre-announcement confirms only planned absence, not the as-run substitute. Adds one dated member record within Kasai’s existing 2006 substitution topic group, one claim and one matrix row; adds no distinct topic, identity, verified member-year or date fact. Research-only.',
  latest_batch: 'H296', latest: 'H296',
  latest_batch_note: 'Single-witness monitor-view report names Kasai as Team K support at the A3 opening-night introductions; not an official full cast.',
  latest_batch_sources_added: 0, latest_batch_claims_added: 1, latest_batch_group_events_added: 0,
  latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 1,
  latest_batch_member_event_candidates_added: 1, latest_batch_new_member_years_added: 0,
  latest_batch_member_names: ['河西智美'], latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap,
  latest_research_batch_counts: { sources: 0, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 1, member_years_added: 0, identities_added: 0 },
  h296_sources_added: 0, h296_claims_added: 1, h296_group_events_added: 0, h296_existing_group_events_updated: 1,
  h296_member_event_candidates_added: 1, h296_new_member_years_added: 0, h296_runtime_changed: false,
});

const batch = '- [x] H296（2026-11-15）：擴讀メモリスト 2006-08-20夜場モニター文章的搜尋索引，作者記河西智美以Team K身份支援Team A並提及前田敦子休演；原頁仍HTTP 403，故列單一觀眾報告，官方只有預告缺席、沒有演後代役cast。更新S1326並新增C1342／1筆成員日期切片，連到河西既有2006命名代役題材組；0新來源／團體事件／distinct-topic／人年／日期事實。累計1,329／1,342／1,056／3,904／989／2,586；分母unknown；matrix 285／284／268 gap／16 partial／1 reference／0 complete；指定研究validator 298/298 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H296稿](docs/research/akb-2006-team-a-a3-opening-night-kasai-support-h296.md)。';
let progress = readText(paths.progress);
progress = replaceOnce(progress, /^# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-07）$/m, '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-15）', 'PROGRESS date heading');
progress = replaceOnce(progress, /^### 名冊、日期與人年索引更新（2026-11-07）$/m, '### 名冊、日期與人年索引更新（2026-11-15）', 'PROGRESS roster heading');
progress = replaceOnce(progress, /^(- \[x\] H295（2026-11-07）.*)$/m, `${batch}\n$1`, 'PROGRESS H295 insertion point');
let tasks = readText(paths.tasks);
tasks = replaceOnce(tasks, /^> \*\*目前R15／UI0\.12\.0、growth-0\.12\.0，2026-11-07\*\*/m, '> **目前R15／UI0.12.0、growth-0.12.0，2026-11-15**', 'TASKS date status');
tasks = replaceOnce(tasks, /^(- \[x\] H295（2026-11-07）.*)$/m, `${batch}\n$1`, 'TASKS H295 insertion point');
let handoff = readText(paths.handoff);
handoff = replaceOnce(handoff, /^# CODEX_HANDOFF — R15／v0\.12\.0（2026-11-07）$/m, '# CODEX_HANDOFF — R15／v0.12.0（2026-11-15）', 'CODEX_HANDOFF date heading');
handoff = replaceOnce(handoff, /^## 最新續做位置（2026-11-07）$/m, '## 最新續做位置（2026-11-15）', 'CODEX_HANDOFF latest heading');
handoff = replaceOnce(handoff, /^- \*\*最新批次：H295，研究驗收297\/297 PASS。\*\*.*$/m,
  '- **最新批次：H296，研究驗收298/298 PASS。**一篇同期夜場モニター文章的搜尋索引記河西智美從Team K支援Team A的自我介紹；作者報前田敦子休演。原文仍HTTP 403；官方只核預告缺席，未確認代役或完整cast。新增1主張／1日期限定成員候選，沿用既有2006命名代役topic group；0新來源／團體事件／distinct-topic／人年／日期事實。累計1,329／1,342／1,056／3,904／989／2,586，分母unknown；matrix 285／284／268 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H296稿](docs/research/akb-2006-team-a-a3-opening-night-kasai-support-h296.md).', 'CODEX_HANDOFF latest batch');
handoff = replaceOnce(handoff, /^- \*\*目前索引總數：\*\*.*$/m,
  '- **目前索引總數：**1,329來源、1,342主張、1,056團體事件、3,904成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；matrix 285列／284檢查／268缺口／16局部／1參考／0完整；研究validator 298/298 PASS。', 'CODEX_HANDOFF totals');
handoff = replaceOnce(handoff, /^- 研究驗證器 `node scripts\/validate-r15-research\.mjs`：.*$/m,
  '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H296 298/298 PASS；只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。', 'CODEX_HANDOFF validator');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*：.*$/m,
  '- **下一步（依使用者優先次序）**：繼續找可直讀的同期演後報導或第二位觀眾報告，核對初日兩場的實際演出差異；日場與夜場分開，沒有名單就保留unknown。', 'CODEX_HANDOFF next step');
let debug = readText(paths.debug);
debug = replaceOnce(debug, /^# DEBUG_HANDOFF — R15／v0\.12\.0（2026-11-07）$/m, '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-15）', 'DEBUG_HANDOFF date heading');
debug = replaceOnce(debug, /^## 最新研究資料狀態\n/m,
  '## 最新研究資料狀態\n\n- **H296研究驗收298/298 PASS**：同期夜場モニター文章搜尋索引記河西智美從Team K支援Team A，原頁HTTP 403；只列單一觀眾報告，與官方預告缺席分層。更新1來源描述／新增1主張／1成員候選；沿用同一命名代役topic group，新增0 distinct-topic／人年／日期事實；runtime／存檔／replay／0.11不變。\n', 'DEBUG latest batch');
let inventory = readText(paths.inventory);
inventory = '### Team A A3初日夜場河西智美支援報告（H296；S1326／C1342）\n\n- メモリスト夜場モニター文章的搜尋索引摘錄報河西智美以Team K身份支援Team A；同作者報前田敦子休演。原頁直開HTTP 403，僅一位觀眾記錄；官方公告只證預定缺席，不是演後代役cast。新增1主張／1個日期限定候選，沿用河西既有2006命名代役topic group；0新來源／團體事件／distinct-topic／人年／日期事實。research-only，見[H296稿](docs/research/akb-2006-team-a-a3-opening-night-kasai-support-h296.md)。\n\n' + inventory;
let readme = readText(paths.readme);
readme = replaceOnce(readme, /^> 研究狀態（2026-11-07）：.*$/m,
  '> 研究狀態（2026-11-15）：R15累積1,329來源、1,342主張、1,056團體事件、3,904成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H296續查2005–2007早期活動與地域／生活階段線索；H281–H291核對お台場冒険王日程與粉絲路線；H292–H295分層保存A3初日觀感、官方預定缺席與票務方案；H296新增河西智美夜場支援的單一觀眾報告，原文403、官方演後cast仍未核實。該日期切片併入既有代役題材，不另算distinct-topic。History matrix 285列（284檢查／268缺口／16局部／1參考／0完整）；指定研究validator 298/298 PASS。H244–H296均research-only，runtime／存檔／replay／0.11未改。', 'README status line');
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-07，.*$/m,
  '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H296續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H291對照お台場冒険王日程與個人路線。H292–H295分層保存A3初日觀感、前田預定缺席及票務公告；H296把夜場河西智美支援列為單一觀眾的日期限定工作報告，原文403且非官方cast。此日期列沿用既有代役題材組，不新增distinct-topic、人年或日期事實。matrix 285列（284檢查／268缺口／16局部／1參考／0完整）；指定研究驗證器298/298 PASS；完整成員／人年分母unknown。H244–H296仍research-only，runtime／存檔／replay／0.11未改。詳見[H296研究稿](docs/research/akb-2006-team-a-a3-opening-night-kasai-support-h296.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest index line');

putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events);
putJson(paths.members, members); putJson(paths.matrix, matrix); putJson(paths.summary, summary);
putText(paths.validator, validator); putText(reportPath, report); putText(paths.progress, progress);
putText(paths.tasks, tasks); putText(paths.handoff, handoff); putText(paths.debug, debug);
putText(paths.inventory, inventory); putText(paths.readme, readme);
console.log(JSON.stringify({ batch: 'H296', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: members.length, memberYears: coverage.counts.known_verified_member_year_records, dateFacts: rosterRegister.counts.member_date_evidence_facts, matrix: matrix.counts, cumulativeAssertionsUpdated: updated }, null, 2));
