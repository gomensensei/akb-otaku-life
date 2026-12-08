import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const reportPath = 'docs/research/akb-2010-asia-song-festival-seoul-akb-overseas-exposure-h346.md';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: reportPath,
  tasks: 'TASKS.md', progress: 'PROGRESS.md', readme: 'README.md', inventory: 'SOURCE_INVENTORY.md',
  codex: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(['sources', 'claims', 'events', 'matrix', 'summary'].map((key) => [key, read(files[key])]));

assert(data.sources.length === 1440 && data.claims.length === 1447 && data.events.length === 1101, 'H346 expected the validated H345 corpus baseline.');
assert(data.matrix.counts.rows === 333 && data.matrix.counts.checks === 332 && data.matrix.counts.gap === 316, 'H346 expected the passed H345 matrix baseline.');
assert(data.summary.latest_research_batch === 'H345' && data.summary.research_validation_passed === 349 && data.summary.research_validation_failed === 0, 'H346 expected the passed H345 validator baseline.');
const needle = /Asia Song Festival|아시아송페스티벌|아시아송 페스티벌|アジアソングフェスティバル|アジア・ソング・フェスティバル/;
assert(![data.sources, data.claims, data.events].some((rows) => rows.some((row) => needle.test(JSON.stringify(row)))), 'H346 topic already exists; stop rather than duplicate it.');
assert(!data.matrix.rows.some((row) => row.id === 'H346'), 'H346 matrix row already exists.');

const S = ['AKB15-S1442', 'AKB15-S1443'];
const C = ['AKB15-C1448', 'AKB15-C1449', 'AKB15-C1450'];
const eventId = 'akb-2010-asia-song-festival-seoul-performance';
const reportExists = existsSync(path.resolve(root, reportPath));
assert(!S.some((id) => data.sources.some((x) => x.id === id)) && !C.some((id) => data.claims.some((x) => x.id === id)) && !data.events.some((x) => x.id === eventId) && !reportExists, 'H346 IDs/report already exist; stop rather than overwrite.');

const sources = [
  {
    id: S[0], title: '대한민국 문화체육관광부 2010-10-14：2010 아시아송페스티벌／Let’s go G20 콘서트會前新聞稿',
    url: 'https://www.mcst.go.kr/site/s_notice/press/pressView.jsp?pSeq=10908', published_at: '2010-10-14',
    publication_date_status: 'The Ministry page displays 2010.10.14.', retrieved_at: '2026-11-16',
    source_level: 'A_official_ministry_press_release_directly_opened',
    observed_via: 'Directly opened the South Korean Ministry of Culture, Sports and Tourism press release. It schedules the main concert for 2010-10-23 at 17:00 at Jamsil Olympic Main Stadium, names six Asian countries and twelve main-act teams including AKB48 as Japan representative, and lists a separate rookie showcase. It forecasts more than 50,000 attendees; this is a pre-event projection. The release says foreigner ticket-download rounds on Oct 7 and Oct 12 had sold out within 30 minutes, but gives no quota, odds, price, full eligibility terms or individual result. It lists broadcasters as showing interest/expected coverage; it does not confirm a completed broadcast.',
    content_sensitivity: 'Public event announcement and media/ticket summary.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: C.slice(0, 2),
    retrieval_status: 'Official ministry press-release page directly opened; date, venue, schedule, lineup, forecast, foreign ticket-download statement and expected broadcaster interest visible.',
  },
  {
    id: S[1], title: '연합뉴스 2010-10-24：2010 Asia Song Festival會後現場報道',
    url: 'https://www.yna.co.kr/view/AKR20101024018700005', published_at: '2010-10-24',
    publication_date_status: 'The article page displays 2010-10-24 10:09 KST.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporary_named_report_directly_opened',
    observed_via: 'Directly opened contemporary Yonhap report. It confirms the Oct 23 event at Jamsil and names six countries and twelve act teams. It attributes an estimated 40,000 total domestic and international attendees, including an estimated 15,000 foreign attendees, to the Korea Foundation for International Culture Exchange. It describes AKB48’s first performance in Korea and reports that some in the audience shouted the group name after the group greeted them in halting Korean. This is a reporter’s account and an attributed estimate, not an audited count, a census of AKB fans, a complete audience reaction, or a named individual-member appearance list.',
    content_sensitivity: 'Contemporary public event coverage; crowd counts are attributed estimates.', rights_status: 'limited_factual_paraphrase_only', claims: [C[2]],
    retrieval_status: 'Named contemporary news article directly opened; publication time, event, attributed estimates and the reported Korean greeting/crowd moment visible.',
  },
];

const claims = [
  {
    id: C[0], claim: '韓國文化體育觀光部於2010-10-14預告「Let’s go G20 Concert／2010 아시아송페스티벌」定於2010-10-23 17:00在蠶室奧林匹克主競技場舉行；會前稿列6個亞洲國家、12組主要演出者，AKB48列作日本代表，並把新人showcase另行介紹。新聞稿預計超過5萬名觀眾，屬會前預測，不是事後實到人數。',
    source_ids: [S[0]], event_date: '2010-10-23', known_since: '2010-10-14', date_precision: 'Official pre-event schedule and forecast; no inference about realized time or crowd size.',
    verification_status: 'Direct official ministry press release confirms the scheduled time, venue, country/team framing, AKB48 as Japan representative, separate rookie showcase and expected attendance.',
    scope: 'A forecast over 50,000 is not attendance; listed media interest is not proof of a broadcast or a player watching. Do not infer an AKB-only crowd, audience composition, full access rules, or the success of a fan’s trip.',
  },
  {
    id: C[1], claim: '同一份韓國文化體育觀光部10月14日新聞稿回顧，外國人門票下載在10月7日首輪及10月12日第二、三輪於30分鐘內售罄。來源沒有列每輪配額、中選率、售票／下載網站細節、價格、資格全文或任何個人取得門票結果。新聞稿同時只表示NHK、日本テレビ、CCTV、香港TVB、台灣AZIO與GTV、泰國CH9等媒體表示關注；不能由「關注／預計」推成確認轉播或實際收看。',
    source_ids: [S[0]], event_date: '2010-10-07/2010-10-12', known_since: '2010-10-14', date_precision: 'The release reports two earlier foreigner ticket-download windows and expected media interest; it does not give a player-level transaction record.',
    verification_status: 'Direct official ministry press release reports the earlier download windows and sell-out timing; the exact allotment and access mechanics are unspecified.',
    scope: 'Do not invent lottery odds, ticket quantity, price, eligibility beyond the official foreigner-ticket wording, live broadcast completion, or any player’s purchase/entry.',
  },
  {
    id: C[2], claim: '연합뉴스於2010-10-24報道，前一日的2010亞洲歌謠祭已在蠶室舉行，6國12組演出者登台；報道引用韓國文化產業交流財團估算約4萬名國內外觀眾，另估約1.5萬名外國觀眾。報道稱AKB48首次在韓國演出，並記者敘述：成員以不流利的韓語問候後，觀眾席有人呼喊團名。這個現場片段不具名成員、也不代表所有觀眾或所有粉絲的反應。',
    source_ids: [S[1]], event_date: '2010-10-23', known_since: '2010-10-24', date_precision: 'Contemporary article published the following morning; crowd totals are the source-attributed foundation estimates.',
    verification_status: 'Contemporary Yonhap post-event report directly confirms the event and describes the greeting; attendance figures remain attributed estimates.',
    scope: 'Do not treat 40,000 or 15,000 as audited counts, AKB attendance, unique fans or player access. Do not identify a member, invent dialogue, or generalize the reported shout to a universal fan response.',
  },
];

const event = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-10-23', known_since: '2010-10-24',
  kind: 'international_group_performance_and_overseas_audience_route', source_ids: S, claim_ids: C,
  verification_status: 'The ministry documents the announced international event and advance foreign-ticket information; Yonhap confirms the performance and reports attributed crowd estimates plus one observed greeting/reaction moment. Forecast, event completion, estimates and audience anecdote remain separate evidence types.',
  actual_attendance: 'Pre-event ministry forecast: more than 50,000. Post-event Yonhap report: about 40,000 total and about 15,000 foreign attendees, attributed to the Korea Foundation for International Culture Exchange. These are differently timed forecast/attributed-estimate figures, not a verified AKB audience count.',
  playability: 'research_only; international reach can enter a character’s story only if their time, media access and location make the announcement/report plausible. A Japan-based or overseas character may hear of the planned Seoul stage without being able to travel; a person already in Korea may still lack confirmed entry access. The ministry reported foreigner ticket-download rounds had sold out within 30 minutes, but provides no odds, quota or remaining-ticket route. Later press can be a second-hand encounter, while planned broadcaster interest does not guarantee a broadcast. The reported Korean greeting and some audience shouts are one news account, not a named-member dialogue or universal response. Characters may follow the report, attempt to learn more, miss it, stay with local AKB media, or skip it without a fandom penalty.',
  related_event_ids: [], scope_note: 'Keep the >50,000 advance forecast separate from the next-day report of 40,000 total / 15,000 foreign estimated attendees. Neither figure counts AKB fans or the player. No complete performance roster, setlist, access rules, player ticket outcome or confirmed broadcast is established.',
};

const row = {
  id: 'H346', subject: '2010 Seoul Asia Song Festival：AKB48首次韓國演出、外國票券下載窗口與媒體回響', year_range: '2010-10-07/2010-10-24', claim_ids: C,
  claim_source: `${corpus}/claims.json`,
  research_status: '韓國文化體育觀光部會前稿直讀：10月23日蠶室演出、AKB48日本代表、6國12組主要演出者、外國票券下載輪次及逾5萬人預測；연합뉴스翌日確認活動舉行，報導基金會估算4萬總觀眾／1.5萬外國觀眾，並描述韓語問候後有人喊AKB48團名。預測、估算、個別記者現場描述與玩家能否接觸分開。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '事件只能在角色有合理媒體接觸或位於相關地域時形成遭遇；公告所列NHK等媒體「關注」不代表實際轉播。10月14日新聞稿確認先前10月7及12日外國人票券下載30分鐘內售罄，但配額、機率、售價、完整資格、一般售票及個人入場結果unknown；不可保證玩家抽中或已到韓國者可進場。把官方逾5萬預估與연합뉴스事後引用財團的4萬總觀眾／1.5萬外國觀眾估算分開。只寫報道所述的群體韓語問候片段，不具名成員、不捏造對白、不概括所有觀眾。可讀報、尋找後續資訊、錯過、留在日本／本地追蹤或略過；不以遠征／消費作唯一成功路線。全批research-only，runtime／存檔／replay未接入，凍結0.11不改。',
  evidence: [...S.map((id) => `${corpus}/sources.json#${id}`), ...C.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${eventId}`, reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One group-only international performance and second-hand media route; no member-level cast, setlist, ticket outcome or confirmed broadcast; research-only.',
};

const report = `# H346｜首爾亞洲歌謠祭：AKB48首次韓國演出與海外媒體入口\n\n**研究日期：2026-11-16｜韓國文化體育觀光部會前新聞稿與연합뉴스翌日報道已直讀。會前逾5萬人是預測；會後約4萬總觀眾／1.5萬外國觀眾是연합뉴스引用基金會的估算。報道描述一段韓語問候與部分觀眾反應，沒有具名成員或完整演出名單。本稿只入研究索引及故事草稿，未接runtime。**\n\n## 史實：從「海外遠征」到跨國媒體\n\n韓國文化體育觀光部於2010年10月14日公告，「Let’s go G20 콘서트／2010 아시아송페스티벌」預定10月23日17時在蠶室奧林匹克主競技場舉行，列出6個亞洲國家、12組主要演出者，AKB48是日本代表；新人showcase另列6組。官稿預計現場超過5萬名觀眾，這是活動前的預估，不是活動後統計。[韓國文化體育觀光部會前新聞稿](https://www.mcst.go.kr/site/s_notice/press/pressView.jsp?pSeq=10908)\n\n同一份新聞稿回顧，外國人門票下載在10月7日首輪和10月12日第二、三輪於30分鐘內售罄。這提供了跨境活動入口曾出現快速關閉的證據，卻沒有配額、中選率、價格、資格全文或個別粉絲結果。新聞稿也說NHK、日本テレビ、CCTV、香港TVB、台灣AZIO、GTV及泰國CH9等媒體表示關注；這不是演出已由這些台轉播或玩家看過的證據。\n\n연합뉴스在10月24日的會後報道確認演出於前一日在蠶室舉行，並列出6國12組。它引用韓國文化產業交流財團的估算，稱約4萬名國內外觀眾到場、其中約1.5萬名為外國觀眾；這是媒體轉述的估算，不是獨立審計，也不是AKB48專屬觀眾數。報道稱這是AKB48首次在韓國演出，並描述成員以較不流利的韓語問候後，觀眾席有人呼喊團名。這是記者記錄的一個群體現場片段，不具名成員、不提供逐字台詞，也不代表每個觀眾的反應。[연합뉴스會後報道，2010-10-24](https://www.yna.co.kr/view/AKR20101024018700005)\n\n兩種人數說法不必硬合併：逾5萬是會前預測；約4萬及其中約1.5萬外國觀眾是會後轉述估算。它們的時間與口徑不同，不能改寫成「AKB有4萬／5萬粉絲到場」。\n\n## 可供模擬的玩家路線（未實裝）\n\n**觸發分兩層：**角色先要在適合的年代接觸到演出消息，之後才可能遇到10月24日的會後報道。住日本、韓國或其他地區會改變交通與媒體環境，但地點不保證取得消息、假期、門票或入場資格。\n\n- **想把偶像活動當作海外遠征：**角色可能在家庭／工作安排容許時查旅程，也可能發現自己看到消息時外國人門票下載已售罄，或沒有預算、護照／行程條件而放棄。來源沒有一般售票與個人入場規則，遊戲不得自行保證入場。\n- **在韓國生活、讀書或出差的人：**場地接近只縮短交通距離，不等同有票。角色可尋找更多資訊、只在媒體報道中跟進，或因學業／輪班／家庭事務錯過。票務路線缺口補齊前，不判定抽中率。\n- **無法遠征的海外粉絲：**可以留意本地媒體是否實際報道；目前只有官方「媒體表示關注」的會前紀錄，未核實各地實際轉播。若沒有節目表或報道入口，角色可以完全不知道這場演出。\n- **演出後才看到新聞：**角色可以記住「AKB在韓國舞台用韓語問候、有人應聲」這個群體場景，或只把它看成一則國際演出消息。角色的感受可以是個人反應，不當作所有粉絲共識，也不能把未具名成員改寫成虛構的真人對白。\n- **不參與遠征或錯過話題：**玩家可以照常追劇場、聽歌、關心日本本地活動，甚至略過海外演出；不扣忠誠、不把旅費或長途移動當成功門檻。\n\n這一條內容適合把「遠征可及性」拆成消息、時間、交通、票務和媒體回看幾個條件；目前來源只能支持部分環節。所有玩家遭遇、選擇及記憶仍是虛構故事提案，不是runtime玩法或實玩結果。\n\n## 索引、驗收與缺口\n\n- 新增2來源／3主張／1個團體事件；沒有成員姓名、成員年度題材、人年或日期presence新增。\n- H346的玩家故事仍為research-only；不新增身份，不改runtime、存檔、replay或凍結0.11。\n- 待查：外國票下載的配額／資格／價格、一般售票、現場入場紀錄、實際完整歌單與完整AKB名單、各廣播機構最終播出、海外觀眾接收記錄，以及地方媒體／語言渠道。沒有資料就標示unknown，不推測。\n- 驗收只核來源索引、事件、矩陣與資料狀態，不能當作遊戲已實裝、機率已校準或已實玩。\n`;

const backupDir = path.resolve(root, 'output/r15/backups/h346-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const full = path.resolve(root, file);
  if (existsSync(full)) copyFileSync(full, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sources); data.claims.push(...claims); data.events.push(event);
data.matrix.rows.push({ ...JSON.parse(JSON.stringify(data.matrix.rows.find((x) => x.id === 'H345'))), ...row });
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((x) => x.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((x) => x.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((x) => ['reference_study_only', 'not_applicable_reference_study'].includes(x.runtime_status)).length;

Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap,
  history_matrix_gap: data.matrix.counts.gap, history_matrix_partial: data.matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism, history_matrix_reference_only: data.matrix.counts.reference_study_only,
  history_matrix_reference_study_only: data.matrix.counts.reference_study_only, history_matrix_full: data.matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...data.matrix.counts }, latest_research_batch: 'H346', latest_batch: 'H346',
  latest_research_batch_note: 'H346 adds the 2010 Seoul Asia Song Festival: Ministry advance notice, foreign-ticket download timing, Yonhap post-event estimates and a reported Korean greeting. Forecast, estimated crowd and audience anecdote remain distinct; player routes are research-only.',
  latest_batch_note: 'H346 adds a group-only international performance and second-hand media route; no member name or member-year is inferred.',
  latest: 'H346: 2010 Seoul Asia Song Festival verified through a Korean ministry advance release and Yonhap post-event report. The planned >50,000 forecast is separate from attributed post-event estimates of 40,000 total / 15,000 foreign attendees. Research-only.',
  latest_batch_runtime_changed: false, latest_batch_sources_added: 2, latest_batch_claims_added: 3, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: [],
  latest_batch_member_year_pairs: [], latest_batch_topic_counts: {}, latest_batch_date_presence_facts_added: 0,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H346 ingested; run only the specified R15 research validator. This is not runtime or gameplay verification.', research_validation_run_at: null,
});

for (const key of ['sources', 'claims', 'events']) write(files[key], data[key]);
write(files.matrix, data.matrix); write(files.summary, data.summary);
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
console.log(JSON.stringify({ batch: 'H346', added: { sources: sources.length, claims: claims.length, groupEvents: 1, memberTopics: 0, identities: 0, personYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
