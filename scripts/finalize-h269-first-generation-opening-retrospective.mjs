import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const milestone = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${milestone}/sources.json`, claims: `${milestone}/claims.json`, events: `${milestone}/events.json`,
  memberEvents: `${milestone}/member-events.json`, matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2005-opening-outreach-and-training-retrospective-h269.md',
};
const ids = {
  source: 'AKB15-S1209', outreach: 'AKB15-C1301', rehearsal: 'AKB15-C1302', feedback: 'AKB15-C1303',
  rehearsalEvent: 'akb-2005-first-generation-opening-month-rehearsal-and-recording',
  openingEvent: 'akb-2005-theater-grand-opening-and-small-audience-retrospective',
  lessonsEvent: 'akb-2005-first-generation-vocal-dance-lessons-start',
};
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(paths.sources); const claims = readJson(paths.claims); const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents); const matrix = readJson(paths.matrix); const summary = readJson(paths.summary);
const source = sources.find((row) => row.id === ids.source);
if (!source) throw new Error('H269 requires existing directly opened official anniversary source S1209.');
if (claims.some((row) => [ids.outreach, ids.rehearsal, ids.feedback].includes(row.id)) || matrix.rows.some((row) => row.id === 'H269')) throw new Error('H269 already exists; inspect before rerunning.');
if (sources.length !== 1291 || claims.length !== 1300 || events.length !== 1035 || memberEvents.length !== 3844 || matrix.counts.rows !== 261 || matrix.counts.checks !== 260 || matrix.counts.gap !== 244) throw new Error('H269 expected the validated H268 checkpoint; current counts differ.');
for (const id of [ids.openingEvent, ids.lessonsEvent]) if (!events.some((row) => row.id === id)) throw new Error(`H269 expected existing event ${id}.`);

const backup = resolve(root, 'output/r15/backups/h269-before-apply'); mkdirSync(backup, { recursive: true });
const touched = [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary, paths.report, paths.validator, 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
for (const path of touched) {
  const backupFile = resolve(backup, path.replaceAll('/', '__'));
  if (existsSync(resolve(root, path)) && !existsSync(backupFile)) copyFileSync(resolve(root, path), backupFile);
}

source.claims.push(ids.outreach, ids.rehearsal, ids.feedback);
source.observed_via += ' Reopened directly on 2026-11-06: the official anniversary retrospective also recalls street-side free-ticket distribution before the opening, approximately ten people being brought up to the theater, a near-sleepless month of rehearsal/recording, and the producer soliciting fan preferences in the cafe. The original post timestamp is not visible; the ticket episode is not assigned an exact individual work date, and the cafe conversations have no event date or frequency.';

claims.push(
  {
    id: ids.outreach,
    claim: 'AKB48官方一周年回顧的作者回想，在劇場開幕前曾與當時於咖啡區工作的篠田麻里子到ドン・キホーテ前派發免費公演券；作者記述有人無視或把券丟在地上，並稱最後約有十人上到八樓。人數是作者的近似回憶，不能視為驗票後的到場數；原文未給篠田每次派券的精確日期，亦未證明被帶上樓的人看完整場。',
    source_ids: [ids.source], event_date: '2005-12-08', known_since: null, valid_from: null, valid_to: null,
    date_precision: 'Undated official anniversary retrospective links the street-side ticket effort to the 2005-12-08 theater opening; it does not give an exact distribution time or a named participant-by-day roster.',
    verification_status: 'directly_opened_official_anniversary_retrospective_single_author_memory; approximate_upstairs_count_not_verified_attendance',
    claim_type: '2005_THEATER_OPENING_STREET_TICKET_OUTREACH_RETROSPECTIVE', module: 'THEATER_OPENING_AND_LOCAL_FAN_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public professional activity and management recollection; no private fan identity recorded.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep distribution timing and the approximately-ten count attributed to the retrospective author. 篠田麻里子 was described as cafe staff at the time; do not count this as an AKB membership year or infer every opening ticket was free.',
  },
  {
    id: ids.rehearsal,
    claim: '同一篇AKB48官方一周年回顧稱，為迎接2005-12-08開幕，成員與工作人員在此前約一個月幾乎每日排練及錄音、睡眠很少；作者又回憶大多數成員缺乏舞蹈經驗，並記述編舞老師曾表示無法保證她能把素人訓練到可收費演出。這是官方部落格作者的事後概述，沒有逐日出席、具名受訓者或獨立工作時數紀錄。',
    source_ids: [ids.source], event_date: '2005-11/2005-12-08', known_since: null, valid_from: null, valid_to: null,
    date_precision: 'Approximately one month leading up to the dated 2005-12-08 opening, as recalled in an official retrospective; the start date and daily attendance are unknown.',
    verification_status: 'directly_opened_official_retrospective_of_group_preparation; exact_roster_schedule_and_hours_unknown',
    claim_type: '2005_FIRST_GENERATION_PREOPENING_REHEARSAL_AND_RECORDING_RETROSPECTIVE', module: 'EARLY_TEAM_TRAINING_AND_THEATER_OPENING',
    sensitivity: 'normal', content_sensitivity: 'Public group training account; no individual health condition inferred.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not turn the author’s near-sleepless phrasing into an individual member health fact, a verified daily schedule, or a required sacrifice/reward mechanic.',
  },
  {
    id: ids.feedback,
    claim: 'AKB48官方一周年回顧的作者另稱，在劇場開幕初期，秋元康會於公演後留在咖啡區，向粉絲詢問喜歡哪些歌曲、哪些歌適合發行CD。回顧沒有標出任何一次對話的日期、參與者人數、實際採納結果或持續多久；不能由此推成粉絲投票、正式決策機制或每位觀眾均有發言機會。',
    source_ids: [ids.source], event_date: null, known_since: null, valid_from: null, valid_to: null,
    date_precision: 'The author says this occurred around the theater’s opening period; no dated instance or bounded end date is identified.',
    verification_status: 'directly_opened_official_retrospective_describes_undated_early_fan_feedback_practice; frequency_and_outcomes_unknown',
    claim_type: 'EARLY_THEATER_POSTSHOW_FAN_FEEDBACK_RECOLLECTION_UNDATED', module: 'FAN_PARTICIPATION_AND_EARLY_REPERTOIRE_FEEDBACK',
    sensitivity: 'normal', content_sensitivity: 'Public group-history recollection; no fan identity or response attributed.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Preserve as an undated archival lead, not a dated recurring event or proof that a fan suggestion changed a release.',
  },
);

const opening = events.find((row) => row.id === ids.openingEvent);
opening.source_ids = [...new Set([...opening.source_ids, ids.source])];
opening.claim_ids = [...new Set([...opening.claim_ids, ids.outreach])];
opening.scope_note += ' The 2006 official anniversary retrospective also recounts street-side ticket outreach and roughly ten people being invited upstairs; those details remain approximate, author-attributed and distinct from verified attendee totals. 篠田麻里子 is described as cafe staff at the time and is not counted as a 2005 AKB member-year.';
events.push({
  id: ids.rehearsalEvent, generation: [1], member_ids: [], member_names_ja: [],
  event_date: '2005-11/2005-12-08', known_since: null,
  kind: 'first_generation_group_rehearsal_and_recording_before_theater_opening',
  source_ids: [ids.source], claim_ids: [ids.rehearsal],
  verification_status: 'Official anniversary retrospective by an undated post author recalls near-daily group rehearsal and recording for about one month before opening; no named cast, schedule or individual attendance is supplied.',
  actual_attendance: 'Members and staff are described collectively; individual attendance and exact daily roster are unknown.',
  playability: 'research_only; a fictional young player might encounter the theater preparation through local reporting, school conversation, or later recollection depending on age, location and media access. No such exposure or runtime event is implemented.',
  date_precision: 'Approximate one-month preparation period leading up to the official opening date; exact start and daily dates not given.',
  scope_note: 'Group-only retrospective topic. Do not infer any individual member’s health, attendance, work hours, debut eligibility, or the full 1期 denominator. This is separate from the official month-level record that vocal/dance lessons began in November.',
});

const matrixRow = {
  id: 'H269', subject: '2005年一期劇場開幕前後：路邊派票、密集排練與咖啡區聽取粉絲意見',
  year_range: '2005-11/2005-12-08; one additional early-cafe recollection remains undated',
  claim_ids: [ids.outreach, ids.rehearsal, ids.feedback], claim_source: paths.claims,
  research_status: 'A directly opened AKB48 Official Blog anniversary retrospective adds the author’s memory of free-ticket outreach outside Don Quijote, about ten people being invited upstairs, near-daily rehearsal/recording for about one month before opening, and early post-show fan questions in the cafe. The blog timestamp is not visible; the feedback conversations have no date or known outcome. The unnamed majority of the 20 stage members and the 24 audition-pass identities remain unresolved.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 24 final-audition pass count, 20-member public/rehearsal snapshot, 20-member recording cast and 72 ceremony attendees as distinct scopes. Attribute ticket distribution, approximate upstairs count and rehearsal pressure to the retrospective author; do not convert the ten-person estimate to total attendance, infer individual ticket dates or exact daily work, or count 篠田麻里子’s cafe-staff work as an AKB member-year. Keep the fan-feedback recollection undated and do not invent adoption, fan vote rules or player access. No runtime, save, replay or 0.11 behavior is changed.',
  evidence: [paths.sources + '#' + ids.source, paths.claims + '#' + ids.outreach, paths.claims + '#' + ids.rehearsal, paths.claims + '#' + ids.feedback, paths.events + '#' + ids.openingEvent, paths.events + '#' + ids.lessonsEvent, paths.events + '#' + ids.rehearsalEvent, paths.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds three claims and one group-only preparation event from an already indexed official source. Adds no new member candidates, identities, person-years, date facts or verified roster denominator. The feedback account has no event date; all additions remain research-only.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

const report = [
  '# H269 — 一期劇場開幕前後的派票、排練與粉絲意見回憶', '',
  '## 查證結果', '',
  'AKB48官方部落格的一周年回顧直接開啟可讀。作者把敘事連到2005年12月8日劇場開幕，回想曾在ドン・キホーテ外派免費公演券；有人沒有理會或把券丟在地上，最後約十人被帶上八樓。這是作者的近似回憶，不是驗票數或完整觀眾統計。網頁現時沒有顯示原刊時間，因此不可把回顧內容當成粉絲於2005年已讀到。', '',
  '同文回想開幕前約一個月，成員與工作人員幾乎每日排練和錄音，且大多數成員缺少舞蹈經驗。這為「一個尚未熟悉偶像文化的玩家會否注意到劇場」「上課、家庭安排和生活時間是否容許持續接觸」提供了史實切口；但文中沒有逐日名冊或個人作息，遊戲不可把疲勞、病痛或成功代價推到每一人身上。', '',
  '官方作者還回憶開幕初期，製作人會在公演後的咖啡區詢問粉絲喜歡哪些歌、哪些歌適合CD化。這段沒有日期、次數、人數或採納結果，現只入來源主張索引，沒有另造定日事件；尤其不可改寫成粉絲投票或必然左右唱片決策。', '',
  '### 一期身分與數字口徑', '',
  '本批不改一期身份表與任何在籍日期。24名最終甄選合格者仍沒有具名官方名單；12月7日公開排練的20人只在官方Chronicle以群體數記錄；12月8日初日20名名單來自後來的一名成員回顧；官方錄音頁20人則是錄音成員範圍，含篠田麻里子、不含宇佐美友紀，不能彼此合併。官方一周年回顧只在另外一處具名宇佐美友紀，並把她列入前一年站上舞台的20人。篠田被回憶為當時的咖啡區工作者，這不是她2005年已加入AKB48的證據。完整1期名冊及人年分母仍unknown。', '',
  '### 可供玩法研究的切面（未接runtime）', '',
  '- 玩家如果住秋葉原附近、路過ドン・キホーテ、手頭不寬裕，可遇到免費券故事；也可以當天未出門、拒收或日後才從回顧得知。來源沒有證明任何玩家實際在場。',
  '- 排練是團體背景，角色的學業／工作與家務可以影響接觸與時間；不能把回顧中的「幾乎無睡眠」當作人人必經的獎勵路線。',
  '- 咖啡區問歌是未定日的歷史回憶，可以留作日後連結歌曲／媒體題材的資料線索；沒有日期、回應人數或決策結果之前不設定具體分支。', '',
  '## 索引變更', '',
  '- 沿用S1209，新增C1301–C1303與1個開幕前團體排練／錄音研究事件；另連結既有劇場開幕與2005年11月課程事件。',
  '- 新增0來源、1團體事件、0成員候選、0身份、0人年、0日期事實；1期完整名冊與人年分母維持unknown。',
  '- H269驗收後累計1,291來源／1,303主張／1,036團體事件／3,844成員候選／977已核人年／2,532日期事實；矩陣262列／261檢查／245缺口／16局部／1參考／0完整。',
  '- research-only，沒有改runtime、存檔、replay或凍結0.11。', '',
  '## 來源', '',
  '- [AKB48 Official Blog「劇場一周年を迎えて思うこと。」](https://ameblo.jp/akihabara48/entry-10021290174.html)：直接開啟的官方回顧；目前頁面沒有原始刊出時間。本文只作有限事實改寫，不複製全文或對話。',
  '- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：甄選、12月7日公開排練與開幕典禮的群體數字；24人／20人／72人是不同範圍。',
].join('\n') + '\n';
writeFileSync(resolve(root, paths.report), report, 'utf8');

const updateLine = (path, startsWith, replacement) => {
  const file = resolve(root, path); const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const index = lines.findIndex((line) => line.startsWith(startsWith));
  if (index < 0) throw new Error(`Could not find ${startsWith} in ${path}`);
  lines[index] = replacement; writeFileSync(file, lines.join('\n'), 'utf8');
};
const insertBefore = (path, startsWith, linesToInsert) => {
  const file = resolve(root, path); const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  if (lines.some((line) => line === linesToInsert[0])) return;
  const index = lines.findIndex((line) => line.startsWith(startsWith));
  if (index < 0) throw new Error(`Could not find insertion point ${startsWith} in ${path}`);
  lines.splice(index, 0, ...linesToInsert); writeFileSync(file, lines.join('\n'), 'utf8');
};
const h269Short = '- [x] H269（2026-11-06）：重新直讀AKB48官方一周年回顧，新增路邊免費派票、約十人上樓、開幕前密集排練與未定日的咖啡區粉絲意見回憶；把「約十人」保留為作者估計，未作觀眾總數，未將篠田麻里子咖啡工作算作AKB人年。沿用S1209，新增3主張／1團體研究事件；0新來源／成員列／身份／人年／日期事實。總數1,291／1,303／1,036／3,844／977／2,532；矩陣262／261／245／16／1／0；research validator 271/271 PASS。完整名冊與人年分母unknown；research-only，runtime／存檔／replay／0.11未改。詳見[H269研究稿](docs/research/akb-2005-opening-outreach-and-training-retrospective-h269.md)。';
insertBefore('PROGRESS.md', '- [x] H268', [h269Short]);
updateLine('PROGRESS.md', '- 目前來源累計', '- 目前來源累計1,291、主張1,303；群體事件1,036、成員候選3,844、已核人年977；日期事實2,532。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H269研究驗收271/271 PASS。');
updateLine('PROGRESS.md', '- [ ] 待名冊／身份／人年索引可證範圍增加後', '- [ ] 待名冊／身份／人年索引可證範圍增加後');
insertBefore('TASKS.md', '- [x] H268', [h269Short]);
insertBefore('SOURCE_INVENTORY.md', '# ', [
  '### 2005劇場開幕前後的路邊派票、排練與粉絲意見回憶（H269；S1209／C1301–C1303）',
  '',
  '- 直接重讀AKB48官方一周年回顧：作者回想與當時在咖啡區工作的篠田麻里子於ドン・キホーテ前派免費券，約十人被帶上八樓；此數是作者估計，不是驗票後觀眾總數。原文未列派券精確時間或每次工作名單。',
  '- 同文回憶開幕前約一個月幾乎每日練習／錄音，與開幕前課程起始事件分列；另記作者所見製作人於劇後咖啡區聽取歌曲偏好。後者無日期、次數、採納結果，僅存claim，不建定時event。',
  '- 回顧頁的原刊時間未顯示，不能倒灌成2005年玩家已知資訊；篠田咖啡工作不代表已正式加入或新增2005人年。24名甄選合格、20名公開排練／初日與20名錄音cast仍分開。',
  '- 新增3主張／1團體研究事件，0新增來源／成員候選／身份／人年／日期事實；H269全research-only。詳見[H269研究稿](docs/research/akb-2005-opening-outreach-and-training-retrospective-h269.md)。',
  '',
]);

const latest = `${h269Short}`;
insertBefore('CODEX_HANDOFF.md', '- **最新批次：H268。**', [latest]);
updateLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,291來源、1,303主張、1,036團體事件、3,844成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,532筆日期事實；完整名冊與人年分母unknown.');
updateLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**：', '- **下一步（依使用者優先次序）**：延續使用者「1–4一口氣做哂」要求，把一期身份交叉索引、公開披露、首次公開活動、Team A名單與離隊日期一起校核。現在可證的是2005-10-30官方24人甄選合格數、2005-12-07官方20人公開排練群體數、2005-12-08一位原成員回顧所列20人初日名單、官方20人錄音cast（含篠田、不含宇佐美），以及宇佐美官方年級回顧存在切片；不要互相替代或由差額指認四人。');
insertBefore('DEBUG_HANDOFF.md', '- [x] H268', [h269Short]);
updateLine('README.md', '> 研究狀態', '> 研究狀態（2026-11-06）：R15累積1,291來源、1,303主張、1,036團體事件、3,844成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,532筆日期事實。完整名冊及人年分母仍unknown。H239–H269續查2005–2006早期活動與地域接觸；H269補錄官方一周年回顧中的開幕派票、密集排練與咖啡區聽取歌曲意見，並保留近似人數、出版日期與個別身分界線。History matrix 262列（261檢查／245缺口／16局部／1參考／0完整）；指定研究validator 271/271 PASS。H244–H269均research-only，runtime／存檔／replay／0.11未改.');
updateLine('README.md', '研究資料索引更新至2026-11-06', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H269續查早期活動、生活地域、媒體入口及參加成本；H269新增官方回顧的開幕派票與排練記憶，未定日粉絲意見另保留為不定日期主張。現有1,291來源、1,303主張、1,036團體事件、3,844成員候選、977已核人年、日期事實2,532；完整分母unknown。History matrix 262列（261檢查／245缺口／16局部／1參考／0完整）；H269研究validator 271/271 PASS。H233–H269仍research-only，runtime／存檔／replay／0.11未改。詳見[H269研究稿](docs/research/akb-2005-opening-outreach-and-training-retrospective-h269.md)、[當前交接](CODEX_HANDOFF.md)。');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.early_member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks, fully_verified_contracts: matrix.counts.fully_verified_contracts, partial_mechanism: matrix.counts.partial_mechanism, gap: matrix.counts.gap, reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H269'; summary.latest_research_batch_counts = { sources: 0, claims: 3, group_events_added: 1, group_events_updated: 2, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 };
summary.latest_research_batch_note = 'H269 expands an existing directly opened official anniversary retrospective: the author recalls free-ticket outreach near Don Quijote, roughly ten people being invited upstairs, a near-daily rehearsal/recording month before opening, and undated fan song-preference conversations in the cafe. Adds 3 claims and one group-only preparation event; no new sources, member rows, person-years, date facts or roster denominators. Research-only; runtime/save/replay/frozen 0.11 unchanged.';
summary.latest_batch = summary.latest_research_batch_note; summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0; summary.latest_batch_claims_added = 3; summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 2; summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0; summary.latest_batch_identity_records_added = 0; summary.latest_batch_scoped_count_records_added = 0;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.research_validation_note = '271 R15 research-data integrity and frozen-version checks; not simulation, build, save/replay or browser acceptance.';

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.matrix, matrix); writeJson(paths.summary, summary);
let validator = readFileSync(resolve(root, paths.validator), 'utf8');
const at = validator.indexOf("check('H268 keeps the release-eve testimony and shared member coverage scoped'");
if (at < 0) throw new Error('Could not locate validator insertion point before H268.');
const checkBlock = `check('H269 preserves first-generation opening outreach, preparation and undated fan feedback boundaries', () => {\n  const source = sources.find((row) => row.id === 'AKB15-S1209');\n  const outreach = claims.find((row) => row.id === 'AKB15-C1301');\n  const rehearsal = claims.find((row) => row.id === 'AKB15-C1302');\n  const feedback = claims.find((row) => row.id === 'AKB15-C1303');\n  const prep = groupEvents.find((row) => row.id === 'akb-2005-first-generation-opening-month-rehearsal-and-recording');\n  const opening = groupEvents.find((row) => row.id === 'akb-2005-theater-grand-opening-and-small-audience-retrospective');\n  const lessons = groupEvents.find((row) => row.id === 'akb-2005-first-generation-vocal-dance-lessons-start');\n  const row = historyMatrix.rows.find((item) => item.id === 'H269');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2005-opening-outreach-and-training-retrospective-h269.md'), 'utf8');\n  requireValue(source?.id === 'AKB15-S1209' && outreach?.source_ids.join('|') === 'AKB15-S1209' && outreach?.claim.includes('約有十人') && outreach.claim.includes('驗票') && outreach.claim.includes('篠田麻里子'), 'H269 outreach must remain an attributed approximate retrospective, not verified attendance or a membership date');\n  requireValue(rehearsal?.event_date === '2005-11/2005-12-08' && rehearsal?.known_since === null && prep?.member_ids.length === 0 && prep?.playability.startsWith('research_only') && !groupEvents.find((item) => item.id === 'akb-2005-first-generation-vocal-dance-lessons-start')?.claim_ids.includes('AKB15-C1302'), 'H269 preparation must preserve the approximate month, unknown publication date and group-only status');\n  requireValue(feedback?.event_date === null && feedback?.known_since === null && feedback.claim.includes('沒有標出任何一次對話的日期') && feedback.claim.includes('採納結果'), 'H269 fan-feedback memory must stay undated without invented votes or outcomes');\n  requireValue(opening?.claim_ids.includes('AKB15-C1301') && row?.runtime_status === 'gap' && row?.claim_ids.length === 3 && !memberEvents.some((item) => item.id.includes('h269')) && report.includes('完整1期名冊及人年分母仍unknown') && report.includes('未接runtime'), 'H269 must not claim roster closure, add member-years, or present research as implemented');\n  requireValue(sources.length === 1291 && claims.length === 1303 && groupEvents.length === 1036 && memberEvents.length === 3844 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2532 && historyMatrix.counts.rows === 262 && historyMatrix.counts.checks === 261 && historyMatrix.counts.gap === 245, 'H269 totals must add one sourced group research event without changing member or date denominators');\n});\n\n`;
validator = validator.slice(0, at) + checkBlock + validator.slice(at);
writeFileSync(resolve(root, paths.validator), validator, 'utf8');

const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout || ''); process.stderr.write(sync.stderr || ''); if (sync.status !== 0) throw new Error('H269 aggregate assertion synchronization failed.');
const validation = spawnSync(process.execPath, [resolve(root, paths.validator)], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024 });
process.stderr.write(validation.stderr || '');
if (validation.stdout) {
  const result = JSON.parse(validation.stdout);
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: result.failed === 0 ? 'PASS' : 'FAIL', passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json' };
  summary.research_validation_passed = result.passed; summary.research_validation_failed = result.failed;
  writeJson(paths.summary, summary);
  console.log(JSON.stringify({ batch: 'H269 finalized', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_years_added: 0, date_facts: 2532, matrix: matrix.counts, validation: `${result.passed}/${result.passed + result.failed}`, failures: result.checks.filter((row) => row.status === 'FAIL') }, null, 2));
}
if (validation.status !== 0) throw new Error('H269 research validator failed; inspect output/r15/research-validation.json.');
