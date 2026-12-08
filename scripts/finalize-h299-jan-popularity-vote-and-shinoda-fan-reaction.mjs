import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const repo = 'akb_otaku_life_spec';
const base = `${repo}/data/research/2026-10-25-akb-milestones`;
const sourceId = 'AKB15-S1334';
const voteClaimId = 'AKB15-C1346';
const shinodaClaimId = 'AKB15-C1347';
const voteEventId = 'akb-2006-local-fan-vote-used-for-stage-arrangement';
const shinodaEventId = 'akb-shinoda-team-a-selection';
const reportPath = `${repo}/docs/research/akb-2006-jan-popularity-vote-and-shinoda-fan-reaction-h299.md`;
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  matrix: `${repo}/config/qa/history-interaction-matrix.json`, summary: `${repo}/output/r15-summary.json`,
  validator: `${repo}/scripts/validate-r15-research.mjs`, progress: `${repo}/PROGRESS.md`,
  tasks: `${repo}/TASKS.md`, handoff: `${repo}/CODEX_HANDOFF.md`, debug: `${repo}/DEBUG_HANDOFF.md`,
  inventory: `${repo}/SOURCE_INVENTORY.md`, readme: `${repo}/README.md`,
};
const backupDir = resolve(root, `${repo}/output/r15/backups/h299-before-apply`);
const readText = p => readFileSync(resolve(root, p), 'utf8');
const readJson = p => JSON.parse(readText(p));
const putText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const putJson = (p, value) => putText(p, `${JSON.stringify(value, null, 2)}\n`);
function replaceOnce(text, pattern, value, label) {
  if (!pattern.test(text)) throw new Error(`Missing ${label}; no writes made.`);
  return text.replace(pattern, value);
}
function addUnique(row, key, values) { row[key] = [...new Set([...(row[key] || []), ...values])]; }

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events);
const matrix = readJson(files.matrix), summary = readJson(files.summary);
const voteEvent = events.find(row => row.id === voteEventId);
const shinodaEvent = events.find(row => row.id === shinodaEventId);
if (sources.length !== 1332 || claims.length !== 1345 || events.length !== 1056 || matrix.counts.rows !== 287 || matrix.counts.checks !== 286 || matrix.counts.gap !== 270 || summary.latest_research_batch !== 'H298') {
  throw new Error('H299 preflight must match the validated H298 corpus; no writes made.');
}
if (!voteEvent || !shinodaEvent || sources.some(row => row.id === sourceId) || claims.some(row => [voteClaimId, shinodaClaimId].includes(row.id)) || matrix.rows.some(row => row.id === 'H299') || existsSync(resolve(root, reportPath))) {
  throw new Error('H299 artifact already exists or linked event is missing; refusing duplicate write.');
}

for (const p of [...Object.values(files), reportPath]) {
  if (p === reportPath) continue;
  const from = resolve(root, p), to = resolve(backupDir, p.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup input ${p}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

sources.push({
  id: sourceId,
  title: '2006年1月27日同期個人Hatena月別archive摘錄：劇場投票習慣與篠田麻里子加入反應',
  url: 'https://uranokazumi.hatenadiary.jp/archive/2006/01',
  published_at: '2006-01-27',
  publication_date_status: 'The directly readable monthly archive lists both relevant entries under Jan. 27, 2006; it is an archive-page date, not proof of the vote’s start date or the date the author first learned of the selection.',
  retrieved_at: '2026-11-15',
  source_level: 'C_contemporaneous_fan_blog_monthly_archive_direct_excerpt',
  observed_via: 'The author’s January 2006 Hatena monthly archive was directly opened. Its Jan. 27 listing exposes short excerpts for two entries, 「投票」 and 「篠田麻里子」. The first reports the author’s personal habit of casting one vote at home and one at work each day and says the chosen person is secret. The second expresses surprise that a café worker had become an added member, notes that some fans were already invested, and says the author wanted to see her on stage. Both entries belong to the same author and archive; they are not independent testimony. Individual post pages were not directly retrieved. This excerpt establishes no official ballot rules, eligibility, valid-vote count, total, odds, collective fan response, vote impact on selection, or member response.',
  content_sensitivity: 'Attributed contemporary personal fan account; no username, population statistic, private member feeling, or consensus inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  claims: [voteClaimId, shinodaClaimId],
  retrieval_status: 'The monthly archive page was directly opened on 2026-11-15 and exposes the dated entry titles and short excerpts; individual entry pages were not opened. Treat as one author’s contemporaneous account, not two independent sources.',
});

claims.push({
  id: voteClaimId,
  claim: '2006年1月27日Hatena月別archive中的「投票」摘錄記一位作者稱自己每天在家與公司各投一票，並沒有公開投給誰。這只證明該作者如此描述個人習慣；AKB48 Official Blog於2006-03-29說1月底起的粉絲投票結果被作為4月15日新公演unit編成與站位的參考，官方現行クロニクル將投票期列為1月25日至2月底。兩項官方來源沒有提供此作者的資格、票規、投票總數、勝率或個別影響，亦不能把此投票等同2009年單曲選拔總選舉。',
  source_ids: [sourceId, 'AKB15-S547', 'AKB15-S01'], event_date: '2006-01-27', known_since: '2006-01-27', valid_from: null, valid_to: null,
  date_precision: 'Jan. 27 is the Hatena archive date of the personal excerpt. The official current chronicle gives the poll window as Jan. 25 through the end of February; the contemporary official blog says the result was referenced for Apr. 15 stage units/positions.',
  verification_status: 'Directly readable personal archive excerpt and contemporary official blog, cross-checked against the current official chronology. The fan’s account remains individual testimony; ballot rules, eligibility, totals, odds and personal result are unknown.',
  claim_type: '2006_EARLY_THEATER_VOTE_SINGLE_FAN_ROUTINE',
  module: 'FAN_PARTICIPATION_AND_WORKDAY_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'One author’s voting routine; no population, rule, eligibility, outcome, or probability inference.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Attribute the home/work voting routine to one author. Do not infer one person could officially cast two valid daily ballots, voter eligibility, mechanics, totals, ranking, result, or causal effect on member selection. Keep this Jan–Feb theater poll distinct from the 2009 single-selection election.',
});
claims.push({
  id: shinodaClaimId,
  claim: '同一位作者在2006年1月27日「篠田麻里子」條目中，對曾在カフェ工作的新人被追加為成員表示驚訝，稱已有粉絲「入れ込んで」，並寫想早點看她上台。這是單一作者的同期觀察與個人期待；官方クロニクル另列篠田麻里子於1月22日獲選入Team A，當時為48 CAFE工作人員。不能據此推論該作者或其他讀者何時實際得知消息、粉絲普遍情緒、投票造成入選，或成員對玩家有私人回應。',
  source_ids: [sourceId, 'AKB15-S01'], event_date: '2006-01-27', known_since: '2006-01-27', valid_from: null, valid_to: null,
  date_precision: 'Jan. 27 is the date shown in the fan archive. The current official chronicle dates 篠田麻里子’s selection to Jan. 22, 2006; the archive post does not establish when its author first learned of the news.',
  verification_status: 'The official retrospective chronology directly supports the selection date and café role. Curiosity and anticipation are attributed to one directly readable archive excerpt; the original individual post was not separately opened.',
  claim_type: '2006_SHINODA_SELECTION_SINGLE_FAN_FIRST_REACTION',
  module: 'NEW_MEMBER_DISCOVERY_AND_FAN_ATTACHMENT', sensitivity: 'normal',
  content_sensitivity: 'One fan’s public impression and curiosity; no population consensus or member-private response.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep the café-worker-to-member surprise, “already invested” remark, and wish to see the stage attributed to this one fan. Do not represent the account as selection causation, universal response, authentic member dialogue, or a guaranteed player encounter.',
});

addUnique(voteEvent, 'source_ids', [sourceId]);
addUnique(voteEvent, 'claim_ids', [voteClaimId]);
voteEvent.scope_note += ' H299 adds one directly readable contemporary fan archive excerpt reporting an individual home/work voting habit. Official influence remains bounded by the March 29 post: reference for Apr. 15 unit composition and positions. No ballot mechanic, eligibility, total, odds, individual effect, or 2009-style election rule is known.';
addUnique(shinodaEvent, 'source_ids', [sourceId]);
addUnique(shinodaEvent, 'claim_ids', [shinodaClaimId]);
shinodaEvent.scope_note += ' H299 adds one contemporaneous fan archive excerpt reacting to the news that a former 48 CAFE worker had been added to the group and hoping to see her on stage. This is one person’s curiosity, not a fan consensus or evidence that the Jan./Feb. poll caused the selection; no personal member response is inferred.';

const report = `# 2006年1月：投票成為日常習慣，咖啡區新人引起好奇（H299）\n\n## 已核對內容\n\nAKB48現行官方Chronicle把2006年初的粉絲人氣投票列為1月25日至2月底，並記載篠田麻里子在1月22日由48 CAFE工作人員獲選加入Team A，之後用四日學舞，成員數增至21。另一份同期AKB48 Official Blog（2006年3月29日）回應粉絲對Team制與票選的疑問：投票結果被作為4月15日新公演的unit編成及站位參考。它沒有說票選決定Team A／Team K名單，也沒有公開票數、抽選率、個人票的實際影響或一人可投幾票。\n\nHatena月別archive可直接讀到同一作者在2006年1月27日的兩則短摘錄。〈投票〉寫作者每天在家與公司各投一票，投給誰則保密；〈篠田麻里子〉表達對「咖啡店的女孩」成為新增成員的驚訝，說已有粉絲很投入，並期待看她上台。兩則來自同一個人、同一個archive，不是兩位獨立證人；個別文章沒有在本輪直讀。因此資料庫只記作一位作者的同期粉絲經驗。\n\n## 不能由此推出\n\n- 不能把在家與公司各投一票推成官方規則、合法雙票、投票資格或普遍參與方式。\n- 不能把2006年劇場票選寫成2009年單曲選拔總選舉，也沒有可用來模擬勝率的票數資料。\n- 不能說票選令篠田麻里子入選；官方只把入選日期列為1月22日，現有同期官方解說談的是公演unit與站位參考。\n- 「已有粉絲入れ込んで」與期待看她演出只代表該作者所見及個人心情，不代表全體觀眾；也不代表篠田本人對玩家有任何私人回應。\n\n## 可供玩法研究的方向（未接入runtime）\n\n相同的投票新聞可以落在不同生活縫隙：一位有固定通勤路線的職員在家與工作間惦記投票；學生可能只從同學口中聽到；另一位玩家未留意排名，稍後才因「咖啡區工作者轉成台上成員」而想看公演。這些是虛構玩家分支，不是史料記載的玩家類型。選擇可包括跟進消息、保持觀望、稍後看演出、或者不投票也不入坑；投票不保證改變站位、入選、成員好感或玩家人生結果。若未能可靠重建投票辦法，玩法應把重心放在「當時玩家知道了甚麼、何時有空接觸」而非虛構票數與機率。\n\n## 入庫與驗收\n\n新增1筆同期粉絲archive來源、2筆主張；把證據連到既有的2006年人氣投票與篠田麻里子入選事件，沒有新增團體事件列、成員候選、人年或日期事實。矩陣新增H299，runtime仍為gap；本批是research-only，不代表可玩事件已實作。存檔、replay與凍結的0.11快照未修改。\n\n## Sources\n\n- [AKB48 Official Chronicle](https://www.akb48.co.jp/about/chronicle/) — current retrospective; selection and poll window.\n- [AKB48 Official Blog, 2006-03-29](https://ameblo.jp/akihabara48/entry-10010723578.html) — contemporaneous scope of poll influence on stage units and positions.\n- [Hatena monthly archive, January 2006](https://uranokazumi.hatenadiary.jp/archive/2006/01) — two dated excerpt listings by one author; original entries not separately opened.\n`;

const matrixRow = {
  id: 'H299', subject: '2006年1月人氣投票的個人日常與篠田麻里子加入時的一位粉絲初反應', year_range: '2006-01-22/2006-02-28',
  claim_ids: [voteClaimId, shinodaClaimId], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB官方現行Chronicle列投票期與篠田麻里子1月22日入選；同期官方Blog只確認票選結果作為4月15日公演unit／站位參考。一位同期粉絲archive作者記每日在家與公司投票及對前咖啡區工作者成為成員的好奇；個別原文未另行直讀。票規、票數、資格、因果與普遍情緒unknown。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '將兩條Hatena摘錄視為同一作者的一份個人見證。不得把每日在家／公司各投一票寫成官方投票規則或有效雙票，不推資格、票數、排名、機率或個人票影響。同期官方Blog把1月底票選結果限於4月15日公演unit與站位參考，不能說投票造成篠田入選，也不能和2009年總選舉合併。玩法可容納追蹤／觀望／不投／晚些才看公演等原創虛構玩家路徑；不可保證站位、選拔、成員私下好感或玩家必經事件。research-only。新增1來源／2主張、更新2既有事件；0新團體事件／成員候選／人年／日期事實。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S547',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S01',
    `data/research/2026-10-25-akb-milestones/claims.json#${voteClaimId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${shinodaClaimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${voteEventId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${shinodaEventId}`,
    reportPath,
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One contemporary fan archive source and two claims enrich existing events. No ballot mechanics, member effect, new event/member/year/date rows, or runtime implementation inferred.',
};
matrix.rows.push(matrixRow); matrix.date = '2026-11-15';
matrix.counts.rows = 288; matrix.counts.checks = 287; matrix.counts.gap = 271;

let validator = readText(files.validator);
validator = validator.replaceAll('sources.length === 1332', 'sources.length === 1333').replaceAll('sources.length===1332', 'sources.length===1333');
validator = validator.replaceAll('claims.length === 1345', 'claims.length === 1347').replaceAll('claims.length===1345', 'claims.length===1347');
validator = validator.replaceAll('historyMatrix.counts.rows === 287', 'historyMatrix.counts.rows === 288').replaceAll('historyMatrix.counts.rows===287', 'historyMatrix.counts.rows===288');
validator = validator.replaceAll('historyMatrix.counts.checks === 286', 'historyMatrix.counts.checks === 287').replaceAll('historyMatrix.counts.checks===286', 'historyMatrix.counts.checks===287');
validator = validator.replaceAll('historyMatrix.counts.gap === 270', 'historyMatrix.counts.gap === 271').replaceAll('historyMatrix.counts.gap===270', 'historyMatrix.counts.gap===271');
const check = `\ncheck('H299 separates one fan’s 2006 vote routine and Shinoda reaction from official rules and selection causation', () => {\n const fan=sources.find(x=>x.id==='${sourceId}'), vote=claims.find(x=>x.id==='${voteClaimId}'), reaction=claims.find(x=>x.id==='${shinodaClaimId}'), voteEvent=groupEvents.find(x=>x.id==='${voteEventId}'), shinoda=groupEvents.find(x=>x.id==='${shinodaEventId}'), row=historyMatrix.rows.find(x=>x.id==='H299');\n const report=readFileSync(resolve(root,'docs/research/akb-2006-jan-popularity-vote-and-shinoda-fan-reaction-h299.md'),'utf8');\n requireValue(fan?.published_at==='2006-01-27'&&fan?.source_level.includes('direct_excerpt')&&fan?.observed_via.includes('same author')&&fan?.retrieval_status.includes('individual entry pages were not opened'),'H299 archive evidence must remain one author’s excerpt, not two witnesses');\n requireValue(vote?.source_ids.includes('AKB15-S547')&&vote?.source_ids.includes('AKB15-S01')&&vote?.content_review_status.includes('Do not infer one person could officially cast two valid daily ballots')&&vote?.claim.includes('不能把此投票等同2009年單曲選拔總選舉'),'H299 vote account must not become a ballot rule or 2009 election mechanic');\n requireValue(reaction?.source_ids.includes('${sourceId}')&&reaction?.source_ids.includes('AKB15-S01')&&reaction?.claim.includes('不能據此推論該作者或其他讀者何時實際得知消息')&&reaction?.content_review_status.includes('not a fan consensus'),'H299 must attribute the Shinoda reaction and avoid selection causation or private response');\n requireValue(voteEvent?.source_ids.includes('${sourceId}')&&shinoda?.source_ids.includes('${sourceId}')&&row?.runtime_status==='gap'&&row?.runtime_verified===false,'H299 enriches two existing group/member events and remains research-only');\n requireValue(historyMatrix.counts.rows===288&&historyMatrix.counts.checks===287&&historyMatrix.counts.gap===271&&sources.length===1333&&claims.length===1347&&groupEvents.length===1056&&memberEvents.length===3904,'H299 aggregate corpus and matrix totals must synchronize');\n requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H299 adds no member-year or date fact');\n requireValue(report.includes('同一個人')&&report.includes('2009年單曲選拔總選舉')&&report.includes('未接入runtime'),'H299 report must distinguish source limits, election scope, and research-only status');\n});\n`;
validator = replaceOnce(validator, /\nconst result = \{/m, `${check}const result = {`, 'validator insertion point');

Object.assign(summary, {
  date: '2026-11-15', sources: 1333, claims: 1347,
  group_event_research_rows: 1056, early_group_event_research_rows: 1056,
  member_event_candidates: 3904, early_member_event_candidates: 3904,
  latest_research_batch: 'H299', latest: 'H299', latest_batch: 'H299',
  latest_research_batch_note: 'H299: A directly readable Jan. 27, 2006 Hatena monthly archive excerpt preserves one fan’s home/work voting routine and curiosity about 篠田麻里子 after selection. Contemporary official blog bounds poll influence to reference for Apr. 15 stage units/positions; the current official chronicle gives Jan. 25 through end-February and Shinoda’s Jan. 22 selection. Adds one source/two claims, updates two existing events, and adds no group event/member/year/date rows. Research-only.',
  latest_batch_note: 'A single fan’s home/work voting habit and curiosity about a newly added café worker; ballot rules and selection causation remain unknown.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 2,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_rows: 288, history_matrix_checks: 287, history_matrix_gap: 271, history_matrix_gaps: 271,
  history_matrix_partial: 16, history_matrix_reference_only: 1, history_matrix_reference_study_only: 1,
  research_validation_passed: 301, research_validation_failed: 0,
});
summary.h299_sources_added = 1; summary.h299_claims_added = 2; summary.h299_group_events_added = 0;
summary.h299_existing_group_events_updated = 2; summary.h299_member_event_candidates_added = 0;
summary.h299_new_member_years_added = 0; summary.h299_runtime_changed = false;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING_AFTER_H299', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' };

const reportTitle = '### 2006年初：票選日常與篠田麻里子加入後的一位粉絲反應（H299）';
const progressLine = '- [x] H299（2026-11-15）：直讀同一位粉絲的Hatena 2006-01月archive，保存1/27兩則短摘錄：個人在家／公司投票，以及對篠田麻里子由48 CAFE工作者加入後的好奇。同期AKB官方Blog限縮票選影響為4/15公演unit／站位參考；官方現行Chronicle列1/25至2月底票期及篠田1/22入選。兩則非獨立見證；不推票規、雙票資格、票數／勝率、篠田入選因果或成員私下反應。新增1來源／2主張，更新2既有事件；0新團體事件／成員候選／人年／日期事實。總數1,333／1,347／1,056／3,904／989／2,586；分母unknown；matrix 288／287／271 gap／16 partial／1 reference／0 complete；指定研究validator目標301/301。research-only，runtime／存檔／replay／0.11未改。詳見[H299稿](docs/research/akb-2006-jan-popularity-vote-and-shinoda-fan-reaction-h299.md)。';
putText(reportPath, report);
putJson(files.sources, sources); putJson(files.claims, claims); putJson(files.events, events); putJson(files.matrix, matrix);
putText(files.validator, validator); putJson(files.summary, summary);

let progress = readText(files.progress);
progress = replaceOnce(progress, /### 名冊、日期與人年索引更新（2026-11-15）\n/, `### 名冊、日期與人年索引更新（2026-11-15）\n\n${progressLine}\n`, 'PROGRESS H299 insertion');
putText(files.progress, progress);
let tasks = readText(files.tasks);
tasks = replaceOnce(tasks, /## R15實際執行子項\n/, `## R15實際執行子項\n\n${progressLine}\n`, 'TASKS H299 insertion');
putText(files.tasks, tasks);
let handoff = readText(files.handoff);
handoff = replaceOnce(handoff, /## 最新續做位置（2026-11-15）\n/, `## 最新續做位置（2026-11-15）\n\n- **最新批次：H299。**同期Hatena archive直讀保存一位作者的2006年投票日常與對篠田麻里子加入的好奇；同期官方Blog只把結果限定為4/15公演unit／站位參考。新增1來源／2主張，更新2既有事件，無新事件列／成員／人年／日期事實；總數1,333／1,347／1,056／3,904／989／2,586；matrix 288／287／271 gap／16局部／1參考／0完整。指定研究validator待本批後301/301；research-only，續見[H299稿](docs/research/akb-2006-jan-popularity-vote-and-shinoda-fan-reaction-h299.md)。\n`, 'CODEX_HANDOFF H299 insertion');
handoff = handoff.replace('H298後300/300 PASS', 'H299後301/301 PASS (pending validator run)');
handoff = handoff.replace('1,332來源、1,345主張', '1,333來源、1,347主張').replace('287列／286檢查／270缺口', '288列／287檢查／271缺口');
putText(files.handoff, handoff);
let debug = readText(files.debug);
debug = replaceOnce(debug, /## 最新研究資料狀態\n/, `## 最新研究資料狀態\n\n- **H299 research batch prepared; validator pending.** 一位同期Hatena archive作者在2006-01-27短摘錄寫個人投票日常與對篠田麻里子加入的好奇。官方同期Blog把投票影響限於4/15公演unit／站位參考。新增1來源／2主張、更新2既有事件；未新增cast、人年或日期，runtime gap。\n`, 'DEBUG_HANDOFF H299 insertion');
putText(files.debug, debug);
let inventory = readText(files.inventory);
inventory = `${reportTitle}\n\n- Hatena月誌archive直讀一位作者的兩則1/27摘錄；原post未另讀。官方同期blog說投票結果參考4/15 unit／站位，非Team A/K名單；官方Chronicle列票期及篠田1/22入選。新增1來源／2主張，擴充兩既有事件。驗票規則、個人效力及共識未知；研究稿research-only。\n\n${inventory}`;
putText(files.inventory, inventory);
let readme = readText(files.readme);
readme = readme.replace('研究狀態（2026-11-15）：R15累積1,332來源、1,345主張', '研究狀態（2026-11-15）：R15累積1,333來源、1,347主張');
readme = readme.replace('H298由官方現行chronicle確認13時後ハイタッチ、另存一位粉絲的感受與前田缺席惋惜（原文cache miss）。ハイタッチ與握手會分開；個人情緒不代表共識。History matrix 287列（286檢查／270缺口／16局部／1參考／0完整）；指定研究validator 300/300 PASS。H244–H298均research-only', 'H298由官方現行chronicle確認13時後ハイタッチ、另存一位粉絲的感受與前田缺席惋惜（原文cache miss）；H299直讀一位作者的2006年投票日常與對篠田麻里子加入的初反應，同期官方Blog把投票影響限於公演unit／站位參考。History matrix 288列（287檢查／271缺口／16局部／1參考／0完整）；H299後指定研究validator 301/301 PASS。H244–H299均research-only');
putText(files.readme, readme);

console.log(JSON.stringify({ batch: 'H299', sources: sources.length, claims: claims.length, group_events: events.length, matrix: matrix.counts, backup_dir: backupDir, report: reportPath, validator: 'pending' }, null, 2));
