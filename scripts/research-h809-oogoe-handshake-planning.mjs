import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const graphPath = 'data/research/2026-10-25-akb-milestones/akb-2008-oogoe-handshake-planning-encounter-design-h809.json';
const reportPath = 'docs/research/akb-2008-oogoe-handshake-planning-encounter-design-h809.md';
const qaPath = 'docs/qa/h809-report.md';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => { const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8'); };
const writeText = (path, value) => { const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, value, 'utf8'); };
const insertBeforeOnce = (path, anchor, addition) => { const target = resolve(root, path); const text = readFileSync(target, 'utf8'); if (text.split(anchor).length !== 2) throw new Error(`${path}: expected exactly one anchor ${anchor}`); writeFileSync(target, text.replace(anchor, `${addition}${anchor}`), 'utf8'); };

const sourcesPath = 'data/research/2026-10-25-akb-milestones/sources.json';
const sources = readJson(sourcesPath);
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const event = events.find((x) => x.id === 'akb-2008-dai-goe-second-theater-handshake-2008-11-02-03');
const source = sources.find((x) => x.id === 'AKB15-S361');
const claim = claims.find((x) => x.id === 'AKB15-C351');
if (!event || !source || !claim || event.event_date !== '2008-11-02' || event.event_end_date !== '2008-11-03' || !event.source_ids.includes(source.id) || !event.claim_ids.includes(claim.id) || memberEvents.some((x) => x.related_event_id === event.id)) throw new Error('H809 expected the existing two-day official schedule event without individual member owners.');
if (matrix.research_design_notes?.some((x) => x.id === 'H809') || existsSync(resolve(root, graphPath)) || existsSync(resolve(root, reportPath)) || existsSync(resolve(root, qaPath))) throw new Error('H809 artifacts already exist; refusing to overwrite.');

const archivePaths = [sourcesPath, 'config/qa/history-interaction-matrix.json', 'output/r15-summary.json', 'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md'];
const archived = archivePaths.map((path) => { const target = resolve(root, path); if (!existsSync(target)) throw new Error(`Missing prewrite file ${path}`); const bytes = readFileSync(target); const archiveName = path.replaceAll('/', '__'); const backup = resolve(root, 'output/h809/prewrite-2026-11-26', archiveName); mkdirSync(dirname(backup), { recursive: true }); copyFileSync(target, backup); return { path, archive_name: archiveName, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() }; });
writeJson('output/h809/prewrite-2026-11-26/manifest.json', { id: 'H809-prewrite-manifest', created_at: '2026-11-26', file_count: archived.length, files: archived });

source.retrieved_at = '2026-11-26'; source.last_retrieval_attempt_at = '2026-11-26'; source.current_retrieval_status = 'directly_reopened_2026-11-26';
source.observed_via += ' H809 directly reopened the official notice on 2026-11-26. It schedules two evenings, four rounds each, 19:15–21:00 sales on Oct 31 and Nov 1, ¥1,600 including one participation ticket, a five-copy-per-round limit and limited stock; it says the members will be announced later. This confirms terms as announced, not actual sales, completed attendance or named participants.';
writeJson(sourcesPath, sources);

const design = {
  schema: 'akb-encounter-design-draft-v1', id: 'H809', as_of: '2026-11-26',
  title: '2008《大声ダイヤモンド》劇場握手會：名單未公布時要不要先選時段？',
  status: 'design_only_not_runtime_or_playable', existing_event_id: event.id,
  existing_source_ids: ['AKB15-S361'], existing_claim_ids: ['AKB15-C351'],
  source_scope: {
    verified: [
      'AKB48 Official Blog公告2008-11-02及11-03兩晚各四個握手時段：17:00–17:45、18:00–18:45、19:00–19:45、20:00–20:45。',
      '公告列劇場盤於10-31及11-01的19:15–21:00在劇場販售；每張1,600日圓並附一張握手券，每個場次每人最多五張，各場數量有限；有剩券時才在活動日17:00–20:30補售。',
      '該公告明說握手成員名單之後公布；目前此source不提供具名參與者、實際售罄、實際舉辦或玩家入場紀錄。',
    ],
    unknown: ['原始公告刊登時間及成員名單實際公布日期／完整名單。', '各時段發售數量、何時售罄、可購買資格、實際入場或活動是否逐場按排程完成。', '玩家所在地、交通時間與成本、工作排班、課業、照顧安排、可支配收入及是否真正買票。'],
    evidence_boundary: '只把官方公告視為預定排程和公告當時條款；沒有個人成員出席、實際售票／售罄、參加者感受、抽選機率或玩家入場證據。玩家時段偏好、預算與行程是COMPOSITE_FICTION/GAME_ASSUMPTION。',
  },
  proposed_state_keys: ['akb_interest', 'oshi_interest', 'residence_region', 'disposable_budget', 'work_schedule', 'school_schedule', 'care_schedule', 'travel_time', 'ticket_inventory_known', 'media_memories'],
  trigger_model: {
    scheduled_event_dates: ['2008-11-02', '2008-11-03'],
    sales_windows: ['2008-10-31T19:15/21:00+09:00', '2008-11-01T19:15/21:00+09:00'],
    rounds_each_day: ['17:00–17:45', '18:00–18:45', '19:00–19:45', '20:00–20:45'],
    price_yen_per_ticketed_disc: 1600, copies_per_person_per_round_limit: 5,
    roster_status: 'members to be announced later in the source notice; publication date unknown',
    stock_status: 'limited by round; event-day sales only if tickets remain; no stock counts or sellout time supplied',
    travel_rule: 'The scheduled venue is AKB48劇場; fictional travel time and cost may condition the player’s choice only if represented elsewhere in the simulation.',
    probability_rule: 'No lottery odds are listed for this product/ticket offer. Do not add an invented random win chance; scarcity is a stock-availability unknown, not a personal luck roll.',
  },
  graph: { start: 'NOTICE', nodes: {
    NOTICE: { line_id: 'H809_NOTICE', choices: [
      { id: 'review_terms', text_id: 'H809_CHOICE_REVIEW', to: 'PLAN', condition: 'player encounters the official schedule before the sales windows' },
      { id: 'skip_notice', text_id: 'H809_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    PLAN: { line_id: 'H809_PLAN', choices: [
      { id: 'choose_life_feasible_round', text_id: 'H809_CHOICE_PLAN', to: 'ROSTER', condition: 'at least one listed time could fit the fictional player’s life if other constraints allow' },
      { id: 'no_possible_schedule', text_id: 'H809_CHOICE_SKIP', to: 'NO_ATTEND', condition: 'work, school, care, distance or preference rules out all listed rounds' },
      { id: 'skip', text_id: 'H809_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    ROSTER: { line_id: 'H809_ROSTER', choices: [
      { id: 'buy_before_names', text_id: 'H809_CHOICE_BUY_NOW', to: 'BUY_NOW', condition: 'player accepts choosing a session before the member list is announced' },
      { id: 'wait_for_member_list', text_id: 'H809_CHOICE_WAIT', to: 'WAIT', condition: 'player wants the later announced roster first' },
      { id: 'keep_budget', text_id: 'H809_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    BUY_NOW: { line_id: 'H809_BUY_NOW', choices: [
      { id: 'buy_affordable_quantity', text_id: 'H809_CHOICE_BUY', to: 'TRAVEL', condition: 'player has the chosen number of 1,600-yen units in discretionary budget; respect five-copy per-round cap' },
      { id: 'do_not_spend', text_id: 'H809_CHOICE_SKIP', to: 'SKIP', condition: 'budget is needed for essentials or player prefers not to buy' },
    ] },
    WAIT: { line_id: 'H809_WAIT', choices: [
      { id: 'roster_announced_and_stock_remains', text_id: 'H809_CHOICE_CHECK_STOCK', to: 'DAY_STOCK', condition: 'a later official member list is available in the fictional timeline and the chosen round may still have tickets' },
      { id: 'no_verified_roster_in_time', text_id: 'H809_CHOICE_LATER', to: 'LATE_DISCOVERY', condition: 'no reliable member list is encountered before the advance sale window ends' },
      { id: 'move_on', text_id: 'H809_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    DAY_STOCK: { line_id: 'H809_STOCK', choices: [
      { id: 'tickets_remain', text_id: 'H809_CHOICE_BUY', to: 'TRAVEL', condition: 'the chosen round has unsold tickets; event-day sale is only stated if stock remains' },
      { id: 'sold_out_or_unknown', text_id: 'H809_CHOICE_MISS', to: 'NO_TICKET', condition: 'stock is exhausted or the player cannot verify availability' },
    ] },
    TRAVEL: { line_id: 'H809_TRAVEL', choices: [
      { id: 'get_to_theatre_on_time', text_id: 'H809_CHOICE_GO', to: 'ATTEND', condition: 'the player has a valid event ticket, feasible Tokyo travel and a schedule that reaches the chosen round' },
      { id: 'life_conflict', text_id: 'H809_CHOICE_MISS', to: 'NO_ATTEND', condition: 'shift, class, care or travel makes the selected session infeasible' },
    ] },
    ATTEND: { line_id: 'H809_ATTEND', end: true, outcome_class: 'fictional attendance branch conditional on an announced schedule, valid purchased ticket and life/travel feasibility; not a historical as-run or named-member appearance claim' },
    NO_TICKET: { line_id: 'H809_NO_TICKET', choices: [
      { id: 'save_for_next_notice', text_id: 'H809_CHOICE_LATER', to: 'LATE_DISCOVERY', condition: 'player keeps the title in memory for a later documented activity' },
      { id: 'let_it_pass', text_id: 'H809_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    NO_ATTEND: { line_id: 'H809_NO_ATTEND', choices: [
      { id: 'remember_offer', text_id: 'H809_CHOICE_LATER', to: 'LATE_DISCOVERY', condition: 'player remembers the offer but does not retroactively claim attendance' },
      { id: 'move_on', text_id: 'H809_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    LATE_DISCOVERY: { line_id: 'H809_LATER', end: true, outcome_class: 'later knowledge of an official planned campaign; does not prove the player saw the member list, that a slot sold out, or that the scheduled session ran' },
    SKIP: { line_id: 'H809_SKIP', end: true, outcome_class: 'no purchase, no ticket, no attendance and no fan-status penalty' },
  } },
  localization: { locale: 'zh-Hant', strings: {
    H809_NOTICE: '《大声ダイヤモンド》劇場盤握手會第二彈公布了兩晚時段。成員名單仍待公布；你要先看時間和規則，還是把這則通知放過？',
    H809_PLAN: '11月2日、3日各有17時至20時45分的四個場次。先對照上課、輪班、照顧、交通和休息，再看哪個時段真的可行。',
    H809_ROSTER: '官方說成員名單稍後公布。劇場盤每張1,600日圓、附一張參加券；每個場次每人最多五張，數量有限。先選時段等於接受名單尚未確定。',
    H809_BUY_NOW: '劇場盤在10月31日及11月1日19:15至21:00於劇場販售。按自己可負擔的張數考慮；一張券不保證與任何指定成員見面。',
    H809_WAIT: '你想先知道名單再決定。公告只說活動日17:00至20:30會在有剩券時補售，沒有各場庫存、售罄時間或名單公布日。',
    H809_STOCK: '活動日補售以仍有剩券為條件。你可以按遊戲中已知的庫存決定；若庫存未知，就把結果保持未知，不能擲一個假抽選率。',
    H809_TRAVEL: '你手上有對應時段的參加券。再核對到劇場的交通時間和當天安排；有票也不代表行程一定容許到場。',
    H809_ATTEND: '你的行程和票券條件剛好配合，這條玩家人生走到預定場次。此為遊戲中的假設經歷；史料沒有確認你會見到哪位成員或每一場實際舉行。',
    H809_NO_TICKET: '你等到較明確的消息時，所選場次已無法確認有券。公告沒有售罄時間或剩餘數量；你可以接受這次錯過，不必追買其他場次。',
    H809_NO_ATTEND: '輪班、課業、照顧或交通安排令你到不了所選時段。保留原安排，不會失去粉絲資格，也不會自動扣除興趣。',
    H809_LATER: '日後你只記得當年曾有這個握手會公告。知道官方排過時間，不等於你曾買票、見過成員或看過完整名單。',
    H809_SKIP: '你把預算留給生活，或只把歌曲加入播放清單。零購買、延後和略過都是完整選擇。',
    H809_CHOICE_REVIEW: '查看規則與時間', H809_CHOICE_SKIP: '今次不參加', H809_CHOICE_PLAN: '找一個可行時段',
    H809_CHOICE_BUY_NOW: '名單未出先考慮購票', H809_CHOICE_WAIT: '等成員名單', H809_CHOICE_BUY: '按可負擔數量購買',
    H809_CHOICE_CHECK_STOCK: '查詢仍有沒有參加券', H809_CHOICE_LATER: '保留記憶，日後再看',
    H809_CHOICE_GO: '安排交通並前往', H809_CHOICE_MISS: '讓行程／庫存作最後決定',
  } },
  design_limits: [
    'The source is an official schedule announcement, not proof that each planned session ran or that a player attended.',
    'Roster was explicitly pending in this notice; do not invent or retroactively assign named members to these eight rounds.',
    'The 1,600-yen price, one ticket per purchased item, five-copy per-round cap, sales windows and limited-stock statement belong to this offer only.',
    'No lottery odds are documented; do not model limited stock as a personal random win probability.',
    'No member dialogue, private response, intimacy, purchase requirement or spending-based affection is created.',
    'This graph is research design only; it is not wired into runtime or accepted as playable.',
  ],
  data_delta: { sources_added: 0, claims_added: 0, central_events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, acceptance_rows_added: 0, playable_events_added: 0, runtime_changed: false },
};
writeJson(graphPath, design);

writeText(reportPath, `# H809｜《大声ダイヤモンド》劇場握手會：名單未公布時的購票取捨\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH808基線：6,319 member-event rows、1,377已知member-year、最低／偏好assignment gap 1,509／2,956；acceptance 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime。H809直接重開既有AKB48官方公告AKB15-S361；沿用既有11月2–3日握手活動與claim C351，新增0 canonical source／claim／event／member row／year／acceptance／playable event，寫出12節點購票、名單等待、庫存不確定、工作／交通、到場與略過設計。\n\nR15待執行。整體completion仍null：member-year完整分母及unique event-family need未確定。\n\n## 官方公告實際支持的條件\n\n- [AKB48 Official Blog原公告](https://ameblo.jp/akihabara48/entry-10157728609.html)列2008-11-02及11-03，每晚四場：17:00–17:45、18:00–18:45、19:00–19:45、20:00–20:45。\n- 劇場盤在10月31日及11月1日19:15–21:00販售，標價¥1,600，附一張握手券；每時段每人最多買5張，各場數量有限。活動日17:00–20:30只在尚有參加券時補售。\n- 同一公告說成員名單日後公布。公告沒有售罄時間、逐場數量、實際出席、每個場次確實舉行、個人抽選率或海外玩家資格。\n\n## 玩家遭遇設計（COMPOSITE_FICTION／GAME_ASSUMPTION）\n\n- 先看日期、四個時段、劇場所在地和家庭／工作日曆；生活不合可直接略過。\n- 若玩家選擇先買，按¥1,600乘張數扣可支配預算，每個場次最多5張；購買不等同與特定成員會面，亦不增加私人好感。\n- 若玩家等待成員名單，遊戲只在出現後續可靠公告時再提供名單選項；活動日補售取決於是否尚有票。庫存未知就保持未知，沒有假造抽選機率。\n- 交通、班表、課業及照顧可以阻止出席，即使玩家已持票；玩家也可保留錢、等待其他活動、只聽歌曲或不追此題材。\n- 玩家可作新飯、既有飯、回坑者或路過者；真實成員對玩家的回應不被捏造。\n\n## 驗收限制\n\n- 本輪重開唯一既有官方來源AKB15-S361成功；只更新該來源重查 metadata。\n- 12個graph nodes需全部可抵達、分支有效且無循環；只指向現有event/source/claim。\n- 不新增成員名單或owner rows。名單在這則公告明確標為待公布；後續公告若可追到，另作新批次核實，不在本圖猜出名單。\n- 本圖不是runtime、存檔、replay、UI或可玩事件；沒有做玩法驗收。\n\n## 下一入口\n\n檢查2008年已登錄的release／handshake通知，按唯一event family及已存在member-year缺額找一條已知成員名單的後續官方公告；只有新增可量化covered rows時才加入人年交叉表。\n`);
writeText(qaPath, `# H809 QA｜《大声ダイヤモンド》劇場握手會取捨設計草案\n\n- 類型：研究／遭遇設計；非runtime、非playable acceptance。\n- 既有event：akb-2008-dai-goe-second-theater-handshake-2008-11-02-03；source AKB15-S361、claim AKB15-C351；沒有個別member owners。\n- 官方公告本輪直接重開：確認兩日各四個場次、劇場盤販售時段、¥1,600、附券、五張上限及有限庫存；公告中成員名單待公布。\n- 12節點graph納入先買／等名單／剩券／班表／交通／預算／到場／錯過／略過；無抽選率，無已知售罄時點，不讓某位成員必然出席。\n- 資料差量：0 source／claim／event／member-event／member-year／acceptance／playable additions；只更新S361 direct reopen metadata。\n- R15待跑，唯一可執行：node scripts/validate-r15-research.mjs。\n- Runtime/save/replay/UI/build/game/browser：未改、未測。\n`);

matrix.research_design_notes.unshift({ id: 'H809', as_of: '2026-11-26', title: '2008《大声ダイヤモンド》劇場握手會名單未知與庫存決策設計稿', status: 'design_only_not_playable', artifact: reportPath, machine_graph: graphPath, existing_event_id: event.id, sources: ['AKB15-S361', 'AKB15-C351'], sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false });
writeJson('config/qa/history-interaction-matrix.json', matrix);
const progress = `<!-- H809-STATUS-BEGIN -->\n# H809｜2008《大声ダイヤモンド》劇場握手會：名單未公布的購票決策\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H808 6,319 member-event rows／1,377已知member-years／gap 1,509–2,956；acceptance 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime → 重開既有AKB官方公告S361，寫12節點先買／等名單／售票庫存／出勤與略過遭遇；canonical新資料列0 → R15待驗證，沿用H808 snapshot對比 → 下一步找有確切成員名單且可減少已知人年缺口的共用事件。\n- **公告條件：**11月2–3日各4場、¥1,600附1張券、每時段最多5張、限量；10月31日及11月1日19:15–21:00販售；活動日只有剩券時補售；公告時成員名單待公布。\n- **設計界線：**不虛構抽選率、售罄時間、實際出席、完整cast、玩家必見首推或私情。收入、班表、照顧、交通與休息影響選擇；先買、等名單、略過均保留。\n- **凍結：**growth-0.90.0／moments v79／members v43／schema1；research-only，runtime/save/replay/UI未改。完整分母、unique event-family need及整體百分比null。\n<!-- H809-STATUS-END -->\n\n`;
const tasks = `<!-- H809-TASKS-BEGIN -->\n# H809｜2008劇場盤握手會「名單未公布」選擇圖\n\n- [x] 直接重開AKB官方公告，核兩日8場、售票窗口、價格、附券、限購、有限庫存與名單待公布。\n- [x] 寫12節點先買／等待成員名單／查剩券／交通與班表／略過設計，不造抽選機率或真人對話。\n- [x] 將來源重查記錄及research-only machine graph／QA／matrix note／進度交接存檔。\n- [ ] 執行R15研究驗證器，比對H808舊tuple並封存快照／差異／hash。\n<!-- H809-TASKS-END -->\n\n`;
const handoff = `<!-- H809-HANDOFF-BEGIN -->\n## H809 handoff｜2008《大声ダイヤモンド》劇場握手會預先購票\n\n- Baseline H808: 6,319 member-event rows / 1,377 known member-years / minimum-preferred gap 1,509 / 2,956; matrix acceptance 619/618, 0 full/71 partial/525 gap/26 reference-only/0 runtime; freeze growth0.90.0 / moments v79 / members v43 / schema1.\n- Reopened existing official source AKB15-S361. Existing event akb-2008-dai-goe-second-theater-handshake-2008-11-02-03 and claim C351 reused; source says two evenings, eight rounds, Oct31/Nov1 sale windows, ¥1,600 incl. ticket, five copies per round, limited stock/event-day sale only if stock remains; names to follow. No as-run roster or individual owner rows.\n- H809 creates 12-node design-only graph, zero source/claim/event/member/year/acceptance/playable additions; source metadata recheck only. Run only node scripts/validate-r15-research.mjs, compare all H808 tuples, then finalize report/snapshot/delta/postwrite manifest.\n- Do not infer actual ticket sales, session completion, member attendance, sellout times, or lottery odds. No build/game/browser/save/replay tests.\n<!-- H809-HANDOFF-END -->\n\n`;
const debug = `<!-- H809-DEBUG-BEGIN -->\n## H809 debug｜官方名單待公布與有限庫存\n\n- AKB15-S361 directly reopened 2026-11-26; it lists 8 planned rounds over two days, ¥1,600 ticketed CD, five per round limit, limited quantities, event-day sales only if stock remains, and says the roster will be announced later.\n- Existing event has no named members/owners. Do not invent a cast, as-run, ticket availability, sale odds or player attendance.\n- Research-only graph. R15 pending; use only the AGENTS-approved R15 validator.\n<!-- H809-DEBUG-END -->\n\n`;
const readme = `<!-- H809-README-BEGIN -->\n### H809設計研究｜《大声ダイヤモンド》劇場握手會先買還是等名單\n\n把官方兩晚、八個場次、售票時間、¥1,600附券、每場限購及名單待公布條件，轉成工作／學業／預算／交通取捨。數量有限但無售罄時間或抽選率；不保證任何特定成員出席。graph未接runtime、未新增可玩事件，R15待驗證。\n<!-- H809-README-END -->\n\n`;
const sourceNote = `<!-- H809-SOURCE-BEGIN -->\n## H809 official source reuse｜2008「大声ダイヤモンド」劇場握手會第二彈\n\n- AKB15-S361 [AKB48 Official Blog, second theater handshake notice](https://ameblo.jp/akihabara48/entry-10157728609.html): directly reopened 2026-11-26. Two dates, four rounds each, advance sale windows, ¥1,600 including one ticket, five-copy-per-round cap, limited stock and member roster pending.\n- Existing claim AKB15-C351 and event akb-2008-dai-goe-second-theater-handshake-2008-11-02-03 reused. No new canonical record or member owner; no actual sale/attendance inferred.\n<!-- H809-SOURCE-END -->\n\n`;
insertBeforeOnce('PROGRESS.md', '<!-- H808-STATUS-BEGIN -->', progress);
insertBeforeOnce('TASKS.md', '<!-- H808-TASKS-BEGIN -->', tasks);
insertBeforeOnce('CODEX_HANDOFF.md', '<!-- H808-HANDOFF-BEGIN -->', handoff);
insertBeforeOnce('DEBUG_HANDOFF.md', '<!-- H808-DEBUG-BEGIN -->', debug);
insertBeforeOnce('README.md', '<!-- H808-README-BEGIN -->', readme);
insertBeforeOnce('SOURCE_INVENTORY.md', '<!-- H808-SOURCE-BEGIN -->', sourceNote);
const summary = readJson('output/r15-summary.json');
summary.h809_design = { status: 'design_only_not_playable', artifact: reportPath, machine_graph: graphPath, existing_event_id: event.id, source_rechecks: 1, source_reopen_successes: 1, sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false, r15_status: 'pending' };
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ id: 'H809', status: 'design_created_validation_pending', graph_nodes: Object.keys(design.graph.nodes).length, official_source_reopened: true, canonical_data_added: 0, runtime_changed: false }, null, 2));
