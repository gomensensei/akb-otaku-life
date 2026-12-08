import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H532-2026-11-19-preapply');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', readme: 'README.md',
  report: 'docs/research/akb-2007-odaiba-gakuen-high-school-wars-h532.md',
};
const backupFiles = Object.values(files).filter((name) => name !== files.report);
const read = (name) => JSON.parse(readFileSync(resolve(root, name), 'utf8'));
const write = (name, value) => writeFileSync(resolve(root, name), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const digest = (name) => createHash('sha256').update(readFileSync(name)).digest('hex');
const prepend = (name, text) => {
  const path = resolve(root, name), old = readFileSync(path, 'utf8'), block = text.trim();
  if (!old.startsWith(`${block}\n\n`)) writeFileSync(path, `${block}\n\n${old}`, 'utf8');
};

const sources = read(files.sources), claims = read(files.claims), events = read(files.events);
const matrix = read(files.matrix), summary = read(files.summary);
let validator = readFileSync(resolve(root, files.validator), 'utf8');
if (summary.latest_research_batch !== 'H531' || summary.h531_validated !== true || summary.h531_validation_passed !== 538 || sources.length !== 2115 || claims.length !== 2226 || events.length !== 1582 || matrix.counts.rows !== 516 || matrix.counts.checks !== 515 || matrix.counts.gap !== 498 || matrix.counts.runtime_verified_contracts !== 0) throw new Error('H532 pre-apply baseline changed; inspect before applying.');
if (matrix.rows.some((row) => row.id === 'H532') || sources.some((row) => row.id === 'AKB15-S2120') || claims.some((row) => row.id === 'AKB15-C2235') || events.some((row) => row.id === 'akb-2007-odaiba-gakuen-high-school-wars-broadcast')) throw new Error('H532 duplicate ID/event detected.');

const source = {
  id: 'AKB15-S2120', title: 'フジテレビ番組アーカイブ：お台場学園危機一髪！？ハイスクールウォーズ',
  url: 'https://www.fujitv.co.jp/b_hp/0430gakuen/', published_at: '2007-05-04',
  publication_date_status: 'Official page labels the programme 2007年5月4日(金)放送終了; airtime, broadcast region and replay window are not displayed.',
  retrieved_at: '2026-11-19',
  retrieval_status: 'Directly opened the official Fuji TV programme archive. It names お台場学園危機一髪！？ハイスクールウォーズ, labels it 2007-05-04(金)放送終了, describes a story set around お台場学園文化祭, and lists Chocolove from AKB48 among the cast. It does not identify individual Chocolove members, establish an in-person festival stage appearance, or give broadcast time, regional reach or replay access.',
  source_level: 'A_broadcaster_official_programme_archive', observed_via: 'Direct page open on 2026-11-19; title, end-date label, programme summary and cast list were visible. No episode or image was copied.',
  content_sensitivity: 'public_broadcast_metadata; group-unit credit only; no individual member inference',
  rights_status: 'Factual metadata and concise paraphrase only; no copyrighted episode or image copied.', claims: ['AKB15-C2235'],
};
const claim = {
  id: 'AKB15-C2235',
  claim: 'フジテレビ官方節目檔案將「お台場学園危機一髪！？ハイスクールウォーズ」標為2007年5月4日（星期五）放送終了。節目簡介以「お台場学園文化祭」為故事場景，出演者欄列出「Chocolove from AKB48」；頁面沒有分列Chocolove成員，也不能證明她們當日在實體文化祭舞台出現。節目播出時段、地域收視範圍、重播／保存可用性及玩家曾否收看均unknown。',
  source_ids: ['AKB15-S2120'], event_date: '2007-05-04', known_since: '2007-05-04',
  date_precision: 'The broadcaster archive labels 2007-05-04 as 放送終了; no airtime or regional schedule is shown.',
  verification_status: 'Directly verified from Fuji TV official programme archive for title, listed end date, premise and unit credit; individual member names and audience access are not given.',
  claim_type: 'AKB48_GROUP_UNIT_BROADCAST_PROGRAMME_ARCHIVE', module: 'MEDIA_AND_REGIONAL_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_broadcast_metadata; no individual member-specific event inferred', rights_status: 'Factual paraphrase only; no full script, episode video or image copied.',
  content_review_status: 'Keep the event at group-unit level. Do not convert the archive cast credit into a live festival appearance, individual member-year topic, nationwide broadcast access or a player viewing result. Regional reception branches remain research-only and unimplemented.',
};
const event = {
  id: 'akb-2007-odaiba-gakuen-high-school-wars-broadcast', generation: null, member_ids: [], member_names_ja: [],
  event_date: '2007-05-04', known_since: '2007-05-04', kind: 'fuji_tv_odaiba_gakuen_culture_festival_variety_programme',
  title: 'お台場学園危機一髪！？ハイスクールウォーズ：Chocolove from AKB48出演記録', venue: 'テレビ番組アーカイブ（フジテレビ）',
  source_ids: ['AKB15-S2120'], claim_ids: ['AKB15-C2235'],
  verification_status: 'Fuji TV official archive identifies the title, 2007-05-04 broadcast-end label, culture-festival setting and Chocolove from AKB48 unit credit. No individual names or regional viewing data are supplied.',
  actual_attendance: 'Not an in-person AKB48 event record. The archive does not say that a player or any particular audience member watched.',
  event_access: 'Broadcast time, regional carriage, household access, repeat schedule and contemporaneous recording availability are unknown.',
  scope_note: 'One shared media topic. The archive names Chocolove from AKB48 as a unit but does not name its members or establish their physical festival attendance.',
  playability: 'research_only; a future fictional route could depend on television access, regional schedule, school or work timing, and later discovery. No viewing, regional access or player reaction is established.',
};
const row = {
  id: 'H532', subject: '2007年フジテレビ「お台場学園危機一髪！？ハイスクールウォーズ」與Chocolove from AKB48出演記錄',
  year_range: '2007-05-04 broadcaster archive date; airtime and regional access unknown', claim_ids: ['AKB15-C2235'], claim_source: files.claims,
  research_status: 'one directly opened broadcaster archive; group-unit credit only', runtime_status: 'gap', runtime_verified: false,
  partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: '官方節目檔案支持2007-05-04放送終了標記、節目題名／文化祭場景與Chocolove from AKB48單位出演記錄；未列個別成員，也不證明實體文化祭演出。播出時間、地域收視性、重播／錄影與玩家觀看均unknown。未新增成員候選、人年、日期presence或runtime；玩家路線仍為research-only。',
  evidence: [`${files.sources}#AKB15-S2120`, `${files.claims}#AKB15-C2235`, `${files.events}#${event.id}`, files.report],
  note: '未知：個別出演成員姓名、播出時段、地域訊號、家庭接收條件、重播／錄影可用性及玩家是否觀看；不可把演員資料視為現場活動名單。',
};

const h532Check = [
  "check('H532 preserves the Fuji TV Odaiba Gakuen broadcast record at group-unit scope',()=>{",
  "const s=sources.find(x=>x.id==='AKB15-S2120'),c=claims.find(x=>x.id==='AKB15-C2235');",
  "const e=groupEvents.find(x=>x.id==='akb-2007-odaiba-gakuen-high-school-wars-broadcast'),r=historyMatrix.rows.find(x=>x.id==='H532');",
  "const report=readFileSync(resolve(root,'docs/research/akb-2007-odaiba-gakuen-high-school-wars-h532.md'),'utf8');",
  "requireValue(s?.url==='https://www.fujitv.co.jp/b_hp/0430gakuen/'&&s?.published_at==='2007-05-04'&&s?.source_level==='A_broadcaster_official_programme_archive'&&s?.retrieval_status.includes('Chocolove from AKB48')&&s?.retrieval_status.includes('does not identify individual Chocolove members'),'H532 source must preserve official broadcast metadata and group-only scope.');",
  "requireValue(c?.event_date==='2007-05-04'&&c?.source_ids.join('|')==='AKB15-S2120'&&c?.content_review_status.includes('Regional reception'),'H532 must not infer member attendance or regional access.');",
  "requireValue(e?.event_date==='2007-05-04'&&e?.member_ids.length===0&&e?.member_names_ja.length===0&&e?.playability.startsWith('research_only;')&&e?.actual_attendance.includes('Not an in-person'),'H532 must remain a group media topic, not a live event.');",
  "requireValue(r?.claim_ids.join('|')==='AKB15-C2235'&&r?.runtime_status==='gap'&&r?.runtime_verified===false&&r?.partial_mechanism_verified===false&&r?.tested_engine===null&&report.includes('不把它延伸成實體活動')&&report.includes('只屬研究構想'),'H532 matrix/report must preserve research-only status.');",
  "requireValue(sources.length===2116&&claims.length===2227&&groupEvents.length===1583&&historyMatrix.counts.rows===517&&historyMatrix.counts.checks===516&&historyMatrix.counts.gap===499&&latestResearchBatch==='H532'&&researchSummary.h532_sources_added===1&&researchSummary.h532_claims_added===1&&researchSummary.h532_group_events_added===1&&researchSummary.h532_member_event_candidates_added===0&&researchSummary.h532_new_member_years_added===0&&researchSummary.h532_date_evidence_facts_added===0&&researchSummary.h532_identity_records_added===0&&researchSummary.h532_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H532 corpus totals and frozen runtime/save/replay boundary must match.');",
  '});',
].join('\n') + '\n';
let expectedValidator = validator
  .replace("latestResearchBatch === 'H530' || latestResearchBatch === 'H531') researchSummary.latest_research_batch", "latestResearchBatch === 'H530' || latestResearchBatch === 'H531' || latestResearchBatch === 'H532') researchSummary.latest_research_batch")
  .replaceAll("latestResearchBatch==='H531'", "(latestResearchBatch==='H531'||latestResearchBatch==='H532')")
  .replace('sources.length===2115&&claims.length===2226&&groupEvents.length===1582&&memberEvents.length===5481', 'sources.length>=2115&&claims.length>=2226&&groupEvents.length>=1582&&memberEvents.length>=5481')
  .replace('historyMatrix.counts.rows===516&&historyMatrix.counts.checks===515&&historyMatrix.counts.gap===498', 'historyMatrix.counts.rows>=516&&historyMatrix.counts.checks>=515&&historyMatrix.counts.gap>=498')
  .replace('const result = {', `${h532Check}const result = {`)
  .replace('summary.h531_validation_scope = result.scope;', `summary.h531_validation_scope = result.scope;
summary.h532_validated = result.failed === 0;
summary.h532_validation_passed = result.passed;
summary.h532_validation_failed = result.failed;
summary.h532_validation_scope = result.scope;`);
if (!expectedValidator.includes("check('H532 preserves the Fuji TV") || expectedValidator === validator || !expectedValidator.includes("latestResearchBatch==='H532'")) throw new Error('Could not build a consistent H532 validator update.');

matrix.rows.push(row);
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((entry) => entry.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((entry) => entry.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((entry) => entry.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((entry) => ['reference_study_only', 'not_applicable_reference_study'].includes(entry.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((entry) => entry.runtime_status === 'full' && entry.runtime_verified === true).length;
sources.push(source); claims.push(claim); events.push(event);

const countLine = '**現時總數：** 2116來源／2227主張／1583群體事件／5481成員候選；421身份／1303已知人年（完整分母unknown）／3645日期事實；矩陣517列／516 checks／499 gap／16 partial／2 reference-only／0 full／0 runtime-verified。';
Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H532', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H532 records Fuji TV’s official archive entry for the 2007-05-04 broadcast-end listing of お台場学園危機一髪！？ハイスクールウォーズ. The page credits Chocolove from AKB48 as a unit but does not name members or establish regional viewing or an in-person festival performance.',
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 1, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_member_event_candidates_count: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_member_year_names: [], latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0, latest_batch_topic_counts: {}, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Directly opened the official Fuji TV programme archive; individual member names, broadcast area, airtime and replay window are not displayed.',
  latest_batch_note: 'One group-unit television programme record; viewing and regional access unknown; research-only.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, h532_sources_added: 1, h532_claims_added: 1, h532_group_events_added: 1,
  h532_member_event_candidates_added: 0, h532_new_member_years_added: 0, h532_date_evidence_facts_added: 0,
  h532_identity_records_added: 0, h532_runtime_changed: false, h532_validated: false,
  h532_validation_passed: null, h532_validation_failed: null,
  h532_validation_scope: 'R15 source/claim/event/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;

const report = [
  '# H532｜お台場学園危機一髪！？ハイスクールウォーズ：團體出演記錄（研究稿）',
  '',
  '## 核實內容',
  '',
  'フジテレビ官方節目頁將《お台場学園危機一髪！？ハイスクールウォーズ》標示為「2007年5月4日(金)放送終了」。簡介把故事放在「お台場学園文化祭」脈絡，出演者欄列出Chocolove from AKB48、桜塚やっくん、アンタッチャブル、本田朋子及嘉賓前田健。',
  '',
  '資料只點出團體單位，沒有列出Chocolove成員姓名；節目簡介亦不能證明她們在同一節日期間於文化祭現場登台。這裡只登記電視節目檔案的群體出演信用，不把它延伸成實體活動或具名人年題材。',
  '',
  '## 可作玩法研究的接觸分支',
  '',
  '若未來編寫，可把它視作一條媒體接觸線索：玩家可能從電視節目表得知、因家庭收視習慣或學校／工作時間錯過、只在同學討論中聽到團體名，或多年後才從可用的節目檔案重新認識。不同地區是否收到該節目、播出時間、重播／錄影可用性均無資料，故以上只屬研究構想，不設成必經事件或既定結局。',
  '',
  '## 資料登錄及缺口',
  '',
  '- 新增1來源／1主張／1群體事件／1矩陣gap；0成員候選、身份、人年、日期presence及runtime變更。',
  '- 來源：[フジテレビ官方節目頁](https://www.fujitv.co.jp/b_hp/0430gakuen/)。',
  '- 仍未知：實際播出時刻、地域訊號範圍、重播／錄影可用性、觀眾收視；個別Chocolove成員名單及任何實體舞台出席也不由本頁確認。',
  '- 指定 `node scripts/validate-r15-research.mjs` 預計539項檢查；研究資料／凍結v0.11完整性驗收不等於已進runtime或已實玩。存檔、replay、runtime未改；沒有build/game/browser tests。',
  '- 套用前備份：`output/r15/backups/H532-2026-11-19-preapply/`。',
].join('\n') + '\n';

const zh = [
  '## H532｜フジテレビ《お台場学園危機一髪！？ハイスクールウォーズ》團體出演記錄（研究驗收539項預期）', '',
  '- 直讀フジテレビ官方節目檔案：列出2007-05-04放送終了日期、文化祭場景及Chocolove from AKB48單位出演；無個別成員名單、收視地域或播放時刻。',
  '- 只記錄電視媒體接觸，不推論實體文化祭登台、玩家收看、全國播送或重播可用性。新增1來源／1主張／1群體事件／1矩陣gap；0成員候選、身份、人年、日期presence、runtime。',
  '- ' + countLine,
  '- H532研究稿：docs/research/akb-2007-odaiba-gakuen-high-school-wars-h532.md；套用前備份：output/r15/backups/H532-2026-11-19-preapply/。Research-only，runtime／存檔／replay／凍結v0.11不變。', '',
  '### 未完成／下一步', '',
  '- 個別成員出演、節目播放時刻、地域覆蓋、重播／錄影途徑、玩家接觸均unknown；不硬補成員年題材。',
  '- 下一批繼續查2007年不同地域／工作媒介，先核對已登錄群體事件，避免重複。',
].join('\n');
const en = [
  '## Latest research checkpoint — H532 (designated validator expected 539 checks)', '',
  'H532 records the official Fuji TV archive entry for お台場学園危機一髪！？ハイスクールウォーズ: the page labels 2007-05-04 as 放送終了, describes the お台場学園文化祭 setting, and credits Chocolove from AKB48 as a unit. It does not name individual members or establish a physical festival appearance, airtime, regional carriage, replay or player viewing. Adds 1 source / 1 claim / 1 group event / 1 matrix gap; no member candidates / identities / member-years / date-presence / runtime changes.', '',
  countLine + ' Run only node scripts/validate-r15-research.mjs. Research-only; frozen v0.11, saves and replay unchanged; no build/game/browser tests. H532 report: docs/research/akb-2007-odaiba-gakuen-high-school-wars-h532.md.',
].join('\n');
const inventory = [
  '## H532新增來源｜フジテレビ節目與Chocolove團體出演記錄', '',
  '| ID | 來源 | 用途與限制 |', '|---|---|---|',
  '| AKB15-S2120 | [フジテレビ《お台場学園危機一髪！？ハイスクールウォーズ》節目檔案](https://www.fujitv.co.jp/b_hp/0430gakuen/) | 官方頁列2007-05-04「放送終了」、文化祭場景及Chocolove from AKB48單位出演。無個別名單、播出時間、地域收視、重播或玩家觀看證據；不能視為實體活動。 |', '',
  'H532新增1來源／1主張／1群體事件／1矩陣gap；0成員候選／身份／人年／日期presence。',
].join('\n');

if (existsSync(backup)) {
  for (const name of backupFiles) {
    const saved = resolve(backup, name.replaceAll('/', '__'));
    if (!existsSync(saved) || digest(saved) !== digest(resolve(root, name))) throw new Error(`H532 backup mismatch; refusing overwrite: ${name}`);
  }
} else {
  mkdirSync(backup, { recursive: true });
  for (const name of backupFiles) {
    const target = resolve(backup, name.replaceAll('/', '__'));
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(root, name), target);
  }
}
writeFileSync(resolve(root, files.report), report, 'utf8');
prepend(files.progress, '# ' + zh);
prepend(files.tasks, [
  '## H532｜フジテレビ節目檔案、Chocolove單位出演與地域收視缺口', '',
  '- [x] 直讀フジテレビ官方節目檔案，記錄2007-05-04放送終了標記、節目文化祭場景及Chocolove from AKB48單位出演欄。',
  '- [x] 媒體記錄限於團體單位；不推定個別成員、現場文化祭演出、區域播出或玩家觀看。',
  '- [x] 新增1來源／1主張／1群體事件／H532矩陣gap；0成員候選／identity／人年／日期presence/runtime；寫入研究稿、來源庫、進度與交接。',
  '- [ ] 執行指定驗證器並更新實際通過數；節目時刻、地域覆蓋、重播／錄影及觀眾接觸仍unknown。下一步去重研究另一項2007媒介／地域工作。',
].join('\n'));
prepend(files.sourceInventory, inventory); prepend(files.readme, en); prepend(files.researchReport, en);
prepend(files.codexHandoff, [
  '## Latest research checkpoint — H532 (validator pending, expected 539 checks)', '',
  'H532 adds one official Fuji TV archive record for お台場学園危機一髪！？ハイスクールウォーズ, labelled 2007-05-04 放送終了 and crediting Chocolove from AKB48 as a unit. It does not name individuals or establish an in-person festival appearance, airtime, regional reach or player viewing. One source / one claim / one group event / one matrix gap; no member candidates, identities, member-years, date-presence or runtime changes. Report: docs/research/akb-2007-odaiba-gakuen-high-school-wars-h532.md. Backup: output/r15/backups/H532-2026-11-19-preapply/. Run only node scripts/validate-r15-research.mjs; research-only; frozen v0.11/save/replay unchanged.',
].join('\n'));
prepend(files.debugHandoff, [
  '## Latest research checkpoint — H532 (validator pending)', '',
  'H532 records one group-unit television entry from Fuji TV, dated by the archive as 2007-05-04 放送終了. It names Chocolove from AKB48 but not individual members and supplies no airtime, region, replay or viewer data. One source / claim / group event / matrix gap; no member candidates / identities / years / date presence / runtime. Run node scripts/validate-r15-research.mjs (expected 539 checks); research-only; frozen v0.11/save/replay untouched.',
].join('\n'));
write(files.sources, sources); write(files.claims, claims); write(files.events, events);
write(files.matrix, matrix); write(files.summary, summary);
writeFileSync(resolve(root, files.validator), expectedValidator, 'utf8');
console.log(JSON.stringify({ batch: 'H532', backup, source: source.id, claim: claim.id, event: event.id, memberCandidatesAdded: 0, runtimeChanged: false, totals: { sources: sources.length, claims: claims.length, events: events.length, matrix: matrix.counts } }, null, 2));


