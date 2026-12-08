import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const day = '2026-11-26';
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  sourceInventory: 'SOURCE_INVENTORY.md',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md',
  design: 'data/research/2026-10-25-akb-milestones/akb-2007-bingo-encounter-design-h805.json',
  report: 'docs/research/akb-2007-bingo-handshake-encounter-design-h805.md',
  qa: 'docs/qa/h805-report.md',
};
const out = 'output/h805';
const pre = out + '/prewrite-2026-11-26';
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').toUpperCase();
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const put = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const putText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (list) => [...new Set(list)];

const sourceId = 'AKB15-S2129';
const archiveSourceId = 'AKB15-S2130';
const claimId = 'AKB15-C2243';
const eventId = 'akb-2007-bingo-release-handshake-campaign-schedule';
const topic = '2007_bingo_release_handshake_schedule_candidates';
const sources = read(files.sources);
const claims = read(files.claims);
const events = read(files.events);
const memberEvents = read(files.memberEvents);
const coverage = read(files.coverage);
const matrix = read(files.matrix);
const summary = read(files.summary);
const source = sources.find((x) => x.id === sourceId);
const event = events.find((x) => x.id === eventId);
const claim = claims.find((x) => x.id === claimId);
const candidates = memberEvents.filter((x) => x.related_event_id === eventId && x.topic_group === topic);
const slotKeys = unique(candidates.flatMap((x) => (x.planned_session_slots || []).map((s) => s.date + '|' + s.start + '|' + s.end + '|' + s.venue)));

ensure(summary.latest_research_batch === 'H804' && summary.h804?.runtime_verified === false, 'H805 requires sealed H804 baseline.');
ensure(events.length === 1665 && memberEvents.length === 6319 && coverage.counts.known_verified_member_year_records === 1377, 'H805 baseline counts changed; stop and review.');
ensure(matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.research_budget_checkpoints.length === 61, 'H805 acceptance matrix baseline changed.');
ensure(!matrix.research_design_notes?.some((x) => x.id === 'H805') && !fs.existsSync(path.join(root, files.design)) && !fs.existsSync(path.join(root, files.report)), 'H805 artifacts already exist; inspect before reapplying.');
ensure(source && claim && event && candidates.length === 41 && slotKeys.length === 19, 'H540 event/source/candidate baseline no longer matches the official schedule crosswalk.');
ensure(event.event_date === '2007-07-17/2007-07-22' && event.member_names_ja.length === 41 && event.source_ids.includes(sourceId) && event.claim_ids.includes(claimId), 'H540 event scope has drifted.');

const touched = [
  files.sources, 'scripts/validate-r15-research.mjs', files.matrix, files.summary, files.sourceInventory,
  files.progress, files.tasks, files.handoff, files.debug, files.readme,
  'output/r15/research-validation.json', 'output/h804/r15-current-after-h804.json',
  'docs/research/akb-2007-bingo-release-handshake-schedule-h540.md',
  'scripts/research-h805-bingo-encounter-design.mjs',
];
fs.mkdirSync(path.join(root, pre), { recursive: true });
const manifestPath = pre + '/manifest.json';
ensure(!fs.existsSync(path.join(root, manifestPath)), 'H805 prewrite manifest exists; do not overwrite.');
const snapshots = [];
for (const file of touched) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) continue;
  const backup = path.join(root, pre, file.replaceAll('/', '__'));
  fs.copyFileSync(full, backup);
  snapshots.push({ path: file, bytes: fs.statSync(full).size, sha256: sha(file) });
}
put(manifestPath, { id: 'H805-prewrite', created_at: day, file_count: snapshots.length, files: snapshots });

const recheck = 'Directly reopened the official AKB48 Official Blog schedule on 2026-11-26. Confirmed the 19 listed session slots, 41-name candidate crosswalk, eligible「BINGO!」CD purchase condition, limited tickets/stock, queue and time limitations, one chosen member per handshake, and that planned members/content can change or the event may be cancelled. The page shows no exact publication date and is not an as-run or attendance record.';
source.retrieved_at = day;
source.last_retrieval_attempt_at = day;
source.retrieval_status = 'directly_reopened_2026-11-26_schedule_terms_rechecked; exact publication date and as-run remain unknown';
if (!source.observed_via.includes(recheck)) source.observed_via += ' ' + recheck;
put(files.sources, sources);

const design = {
  schema: 'akb-encounter-design-draft-v1',
  id: 'H805',
  title: '2007「BINGO!」發售週握手會：生活條件遭遇圖',
  status: 'design_only_not_runtime_or_playable',
  as_of: day,
  existing_event_id: eventId,
  existing_source_ids: [sourceId, archiveSourceId],
  existing_claim_id: claimId,
  data_delta: { sources_added: 0, claims_added: 0, central_events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, runtime_changed: false },
  source_scope: {
    verified: [
      '官方公告列出2007-07-17至2007-07-22的19個預定握手時段，地點為石丸ソフト１、石丸ソフト２及ヤマギワソフト；既有名單crosswalk有41個唯一姓名。',
      '公告指定購買「BINGO!」對應CD以領取活動參加券；店舖發券方法不同且數量有限，現場追加販售亦有限量。',
      '公告提醒排隊與時間限制可能令到場者未能完成購買或握手；每次只能在該場名單中選一人。',
      '預定成員或內容可能更改，天災或主辦方因素亦可能取消。',
    ],
    unknown: [
      '公告原始發布的確切日期及虛構玩家何時得知。',
      '19個時段是否全數實際舉行、最終名單及個別成員出席。',
      '實際排隊時間、票券機率、CD價格、玩家資格與海外購買／到場可行性。',
      '玩家是否聽過歌曲、看過公告或有朋友轉告。',
    ],
    evidence_boundary: '只記錄官方預定安排及通行條款。分支中的玩家行動、臨場結果和記憶屬COMPOSITE_FICTION/GAME_ASSUMPTION，不補寫成真實粉絲見聞或成員反應。',
  },
  proposed_state_keys: {
    from_world_model: ['interest', 'fan_participation', 'income', 'savings', 'disposable_income', 'work_schedule', 'leave_balance', 'work_flexibility', 'energy', 'health', 'family_obligations', 'residence_region', 'media_memories'],
    optional_hidden_key: 'akb_interest',
    hidden_key_rule: '如採用，只影響玩家留意AKB消息的可能性；不代表成員好感，也不因消費而自動增加。',
    pending_price_key: 'eligible_cd_cost_jpy',
    pending_price_status: 'unknown_from_this_source; do not subtract a guessed yen amount',
  },
  trigger_model: {
    event_dates: '2007-07-17/2007-07-22',
    announcement_precision: 'July 2007 archive only; exact publication date unknown.',
    live_trigger_rule: 'Only show a real-time attempt if the fictional player plausibly learns about the schedule while a future slot remains. Otherwise use a later archive/retrospective path; do not reveal the schedule to the player before an in-world discovery.',
    life_rule: 'School, work, shift pattern, care, health, location and money gate or shape options; no player identity receives a fixed biography route.',
  },
  graph: {
    start: 'NOTICE',
    nodes: {
      NOTICE: { line_id: 'H805_NOTICE', choices: [
        { id: 'inspect_schedule', text_id: 'H805_CHOICE_INSPECT', to: 'PLAN', condition: 'fictional player discovers the schedule before at least one future slot' },
        { id: 'save_without_buying', text_id: 'H805_CHOICE_SAVE', to: 'REMOTE', condition: 'always' },
        { id: 'discover_late', text_id: 'H805_CHOICE_LATE', to: 'LATE', condition: 'fictional discovery occurs after 2007-07-22' },
      ] },
      PLAN: { line_id: 'H805_PLAN', choices: [
        { id: 'ask_for_time', text_id: 'H805_CHOICE_ASK_TIME', to: 'SHIFT', condition: 'a work/school/family conflict exists and a request or swap is plausible' },
        { id: 'check_route_and_budget', text_id: 'H805_CHOICE_TRY', to: 'PURCHASE', condition: 'at least one listed time/venue is reachable within fictional player resources' },
        { id: 'follow_from_afar', text_id: 'H805_CHOICE_REMOTE', to: 'REMOTE', condition: 'always' },
        { id: 'skip', text_id: 'H805_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      SHIFT: { line_id: 'H805_SHIFT', choices: [
        { id: 'time_freed', text_id: 'H805_SHIFT_OK', to: 'PURCHASE', condition: 'game-assumed leave or schedule change succeeds' },
        { id: 'time_not_freed', text_id: 'H805_SHIFT_NO', to: 'REMOTE', condition: 'leave is unavailable, declined, or not worth the cost' },
      ] },
      PURCHASE: { line_id: 'H805_PURCHASE', choices: [
        { id: 'eligible_cd_and_ticket_available', text_id: 'H805_CHOICE_BUY_TRY', to: 'CHOOSE_ONE', condition: 'fictional funds cover a source-priced eligible CD and a ticket remains available' },
        { id: 'stock_or_time_fails', text_id: 'H805_CHOICE_NO_ACCESS', to: 'NO_ACCESS', condition: 'game-assumed limited stock, queue or time limit prevents access' },
        { id: 'leave_budget_untouched', text_id: 'H805_CHOICE_STOP', to: 'REMOTE', condition: 'always' },
      ] },
      CHOOSE_ONE: { line_id: 'H805_CHOOSE_ONE', choices: [
        { id: 'select_one_member_slot', text_id: 'H805_CHOICE_SELECT_ONE', to: 'SCENARIO_SUCCESS', condition: 'member is listed for the chosen slot and this scenario assumes it runs without a roster change' },
        { id: 'notice_schedule_change', text_id: 'H805_CHOICE_CHANGE', to: 'NO_ACCESS', condition: 'game-assumed schedule or member change removes the preferred option' },
      ] },
      SCENARIO_SUCCESS: { line_id: 'H805_SUCCESS', end: true, outcome_class: 'composite fictional player experience; never an archival attendance claim' },
      NO_ACCESS: { line_id: 'H805_NO_ACCESS', end: true, outcome_class: 'composite fictional access failure; no probability supplied' },
      REMOTE: { line_id: 'H805_REMOTE', end: true },
      LATE: { line_id: 'H805_LATE', end: true },
      SKIP: { line_id: 'H805_SKIP', end: true },
    },
  },
  localization: {
    locale: 'zh-Hant',
    strings: {
      H805_NOTICE: '你在七月的消息裡看到「BINGO!」發售週握手會排程。公布日未能查清；目前只知道官方列出 7 月 17 日至 22 日的時段。',
      H805_PLAN: '你把時段、地點同生活安排對在一起。公告說參加券數量有限；到場排隊亦不保證能在時間內買到或完成握手。',
      H805_SHIFT: '你先望一望課表、輪班表或家中安排。你可以問能否調整；如果不可行，行程就留在紙上。',
      H805_PURCHASE: '參加券與指定「BINGO!」CD 購買相連。價格未由這份公告確認；買到CD也不能保證能握手。',
      H805_CHOOSE_ONE: '這個時段只能在名單中選一位成員。握手會的預定名單可能更改。',
      H805_SUCCESS: '在這條虛構人生線裡，時段按計劃舉行，你完成一次握手。留下來的記憶是那天怎樣安排時間與交通；沒有成員私下回應或好感數值。',
      H805_NO_ACCESS: '你到了店或排進隊伍，最後仍未能參加。CD與時間的取捨已經發生；這不代表你不夠喜歡AKB。',
      H805_REMOTE: '你先保存歌名與排程，把預算和休息留給當下生活。消息可以稍後再看，興趣不需要靠購買證明。',
      H805_LATE: '你看到這份排程時，預定日期已過。你可以把它存成一頁早期記憶，也可以略過，沒有補課或重來懲罰。',
      H805_SKIP: '你決定不安排這次活動。生活照常向前，之後仍可能因歌曲、朋友或其他活動重新接觸AKB。',
    },
  },
  design_limits: [
    '不複製官方文章全文、相片、歌曲或影音。',
    '不替真實成員寫對玩家的台詞、私訊、謝意、調侃或好感。',
    '不以消費、熬夜、請假、遠征或完成握手作唯一成功條件。',
    '不顯示票券機率、CD價格、旅費或歷史交通時間，除非另有日期相符來源。',
    '本草案不接入runtime，不是已實玩或已驗收的事件。',
  ],
};
put(files.design, design);

const report = [
  '# H805｜2007「BINGO!」握手會：生活條件遭遇設計草案', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一個入口', '',
  'H804研究基線為6,319條member-event rows、1,377個已知member-year rows；最低／偏好assignment gap為1,509／2,956。H805沒有新增史實來源、claim、central event、member row、人年或可玩事件；只重開既有官方排程來源，並把H540事件整理成10節點條件遭遇草案。這是研究與敘事設計增量，不是遊戲完成率。', '',
  'R15正式驗收待執行後填入實際結果。矩陣acceptance維持619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；完整人年分母、unique event-family need及整體完成率仍為null。', '',
  '## 可確定的史實層', '',
  '- AKB48 Official Blog列出2007-07-17至2007-07-22的19個預定時段，地點為石丸ソフト１、石丸ソフト２及ヤマギワソフト；既有名單crosswalk有41個不重複姓名。',
  '- 指定「BINGO!」CD購買與活動參加券；各店發券方法不同、券與現場追加販售數量有限。',
  '- 官方提醒排隊和時間限制可能令到場者未能完成購買或握手；每次只能選一位；預定名單或活動內容可能更改，天災或主辦方因素亦可能取消。',
  '- 公告沒有顯示確切發布日，不證明全部時段實際舉行，也不證明個人出席、票券成功率、價格或海外玩家資格。', '',
  '來源：[AKB48 Official Blog「握手会参加メンバー決定」](https://ameblo.jp/akihabara48/entry-10039921936.html)（本輪直接重開）；[官方2007年7月索引](https://ameblo.jp/akihabara48/archive3-200707.html)只作月份索引。完整來源語境見[H540原研究稿](akb-2007-bingo-release-handshake-schedule-h540.md)。', '',
  '## 玩家遭遇圖（COMPOSITE_FICTION / GAME_ASSUMPTION）', '',
  '- 注意到排程仍早於可選時段：查看地點、日期、時間、旅程與預算。',
  '- 學生或家庭零用有限：比較課表、家人安排與可負擔範圍；可以只存日期、不買或略過。',
  '- 固定工時、輪班或照顧工作：可以嘗試問能否換班；若不行就遠距跟進或放棄這次，不預設雇主一定批准。',
  '- 遠離東京或海外：旅程條件可讓選項變成不去、等朋友消息或稍後回顧；不假設跨境買券與赴場可行。',
  '- 有可行時段且願意支出：指定CD購買與參加券相連；限量、隊列和時限使到場仍不保證完成握手。每次只選一位成員。',
  '- 消息來得太遲：只留存歷史回顧或略過，不給補課、重來或粉絲資格懲罰。',
  '',
  '### 因果與延後記憶', '',
  '若後續採用隱藏AKB興趣值，它只影響玩家留意消息、搜尋官方資訊或記住歌名；不代表成員好感，也不因消費自動增加。候選記憶包括「第一次把活動日期與生活排班對照」、「第一次因班表錯過一個時段」、「先存錢而沒有到場」。只有玩家實際經歷該分支才形成。', '',
  '成功握手分支若日後實作，必須明確當作遊戲中的虛構玩家結果；不能回寫成史實上活動已如期舉行或某真實成員曾對玩家說話。', '',
  '## 驗證與邊界', '',
  '- 官方Blog本輪直接重開；核對19個場次、購買券／限量／排隊時間限制、每次一人及可能更改／取消。官方月索引本輪未能由瀏覽工具打開，沒有聲稱已重查成功。',
  '- source／claim／event／member-event／member-year：新增均為0；只有既有S2129重查metadata 1。',
  '- Runtime、存檔、replay及遊戲UI未改、未測；本輪沒有playable addition。',
  '- R15：待正式驗收後補入實際checks、PASS／FAIL及H804 tuple對照。', '',
  '## 下一個入口', '',
  '把同一遭遇圖方法套用到另一個已有明確日期、可靠來源及實際參與名單的作品／活動；先做完整roster crosswalk，再寫不同生活條件的分支。H540握手排程不轉成41人的已完成工作。', '',
].join('\n');
putText(files.report, report);

const qa = [
  '# H805 QA｜2007「BINGO!」握手會遭遇設計稿', '',
  '- 類型：source-bound narrative design draft；不是實作事件，也不是玩法驗收。',
  '- 直接來源：AKB15-S2129官方Blog，本輪重開；19個預定時段、41人crosswalk、指定CD／參加券條款、限量、時間限制、一人一次及更改／取消核對。',
  '- 日期／結果限制：公告確切發布日、as-run時段、最終名單、個別出席、價格、票券機率和海外可及性未知。',
  '- 設計覆蓋：消息發現、時間表衝突、調班、交通／預算、買與不買、單人選擇、錯過、遠距和略過。',
  '- 人物倫理：沒有實名成員對白、私下互動、好感或人氣結論；玩家遭遇標為複合虛構／設計假設。',
  '- 資料差量：0 new source／claim／event／member row／member-year／playable event；1 existing source metadata recheck。',
  '- Runtime/save/replay/build/game/browser：未改、未測。',
  '- R15：pending。',
].join('\n');
putText(files.qa, qa);

matrix.research_design_notes ??= [];
matrix.research_design_notes.push({
  id: 'H805',
  as_of: day,
  title: '2007「BINGO!」握手會：依玩家生活條件分支的遭遇設計稿',
  status: 'design_only_not_playable',
  artifact: files.report,
  machine_graph: files.design,
  existing_event_id: eventId,
  sources: [sourceId, archiveSourceId, claimId],
  sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0,
  playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false,
});
put(files.matrix, matrix);
summary.h805_design = {
  status: 'design_only_not_playable',
  artifact: files.report,
  machine_graph: files.design,
  existing_event_id: eventId,
  source_rechecks: 1,
  sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0,
  playable_events_added: 0, runtime_verified: false, acceptance_matrix_rows_added: 0,
};
put(files.summary, summary);

const progressBlock = [
  '<!-- H805-STATUS-BEGIN -->',
  '# H805｜2007「BINGO!」握手會生活條件遭遇圖（設計研究）',
  '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H804為6,319 member-event rows、1,377已知member-year；最低／偏好owner-topic gap 1,509／2,956 → 以既有H540事件寫出10節點條件遭遇圖；0新source／claim／event／member-event／member-year／playable event，1個既有官方來源重查 → R15待驗證；矩陣acceptance 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime，未變 → 下一步選一項具實際名單的公開作品／活動完成owner crosswalk，再寫生活條件分支。',
  '- **史實界線：**官方頁直接重開，核19個預定時段、41人名crosswalk、指定CD／參加券、限量、時間／排隊限制、一人一次及變更／取消可能。公告發布日、as-run、實際出席、價格、機率和海外資格unknown。',
  '- **創作界線：**工作／課業／照顧／地理／收入／健康影響可行選項；遠距、等朋友、留錢、略過與錯過都可自然合流。不建立成員對玩家私情；隱藏興趣只影響玩家注意力。graph為設計草案，不是runtime。',
  '- **凍結：**growth-0.90.0／moments v79／members v43／schema1；runtime/save/replay/UI未改。完整人年分母、unique event-family need、overall completion仍null。',
  '<!-- H805-STATUS-END -->',
].join('\n');
const taskBlock = [
  '<!-- H805-TASKS-BEGIN -->',
  '# H805｜「BINGO!」握手會遭遇圖設計稿',
  '',
  '- [x] 重開AKB48 Official Blog並確認19個預定時段、購買券／限量／時間限制、一人一次、名單可能變動與取消條款。',
  '- [x] 保留精確發佈日、as-run、實際出席、票價、機率與海外資格unknown。',
  '- [x] 設計生活條件可行性分支、略過／遠距／延後路徑與延後記憶；不寫真實成員對白或私人好感。',
  '- [x] 寫入機器可讀graph、研究稿、QA、matrix設計備註及交接。',
  '- [ ] 完成R15唯一允許研究驗證器並更新實際PASS／FAIL結果。',
  '- [ ] 下一入口：擇一已有實際公開參演名單的作品／活動，完成來源與人年crosswalk。',
  '<!-- H805-TASKS-END -->',
].join('\n');
const handoffBlock = [
  '<!-- H805-HANDOFF-BEGIN -->',
  '## H805 handoff｜2007「BINGO!」握手會生活分支草案',
  '',
  '- H804 sealed baseline: 6,319 owner rows / 1,377 known member-years / minimum-preferred gap 1,509 / 2,956; runtime freeze growth0.90.0 / moments v79 / members v43 / schema1.',
  '- Reopened existing official schedule AKB15-S2129. 19 planned slots / 41 unique names; eligible「BINGO!」CD purchase tied to a limited ticket; queue/time constraints, one chosen member per handshake, planned roster/content may change, possible cancellation. Exact post date, as-run, individual attendance, price and odds remain unknown.',
  '- H805 adds a research-only 10-node design graph at data/research/2026-10-25-akb-milestones/akb-2007-bingo-encounter-design-h805.json plus narrative/QA. All historical source/claim/event/owner/year/playable counts remain unchanged; source metadata recheck only.',
  '- The graph conditions school/work/shift/care, distance, disposable money, health/energy and awareness; it preserves buy/try, schedule swap, remote follow-up, late discovery and skip. A successful handshake path is explicitly a fictional simulation result, not a verified as-run record or real member reply.',
  '- The matrix has a research_design_notes entry only; acceptance counts remain 619/618/0 full/71 partial/525 gap/26 reference-only/0 runtime. Member-year denominator and overall completion stay null.',
  '- Run only node scripts/validate-r15-research.mjs; compare all H804 tuples before updating final evidence. Do not run build/game/browser/save/replay tests. The draft is not playable.',
  '- Next: one source-backed owner crosswalk for an actual named group work event; do not count H540 planned roster as completed attendance.',
  '<!-- H805-HANDOFF-END -->',
].join('\n');
const debugBlock = [
  '<!-- H805-DEBUG-BEGIN -->',
  '## H805 debug｜設計稿與史實owner分層',
  '',
  '- The official 2007 schedule is planned-only. H540 has 41 uncounted candidate owner rows; no H805 conversion to completed public work or member-year credit.',
  '- S2129 directly reopened on 2026-11-26; S2130 archive page was not opened in this pass. Preserve exact publication day, as-run and attendee status as unknown.',
  '- H805 is outside runtime and does not add an acceptance row. research_design_notes is separate from acceptance counts and research-budget checkpoints.',
  '- Only the AGENTS-prescribed R15 research validator may be run; no gameplay, save/replay, browser, build or TypeScript tests.',
  '<!-- H805-DEBUG-END -->',
].join('\n');
const readmeBlock = [
  '<!-- H805-README-BEGIN -->',
  '### H805設計研究｜2007「BINGO!」握手會',
  '',
  '把既有官方排程轉成依課業、輪班、照顧、地理、預算、疲勞和消息發現時點分支的遭遇草案，包含買與不買、嘗試調班、遠距跟進、太遲得知及略過。官方只確認預定時段和參加條款；實際舉行／出席不明。研究graph未接入runtime、沒有可玩事件，驗收矩陣不增加完成項。見[H805研究稿](docs/research/akb-2007-bingo-handshake-encounter-design-h805.md)及[QA](docs/qa/h805-report.md)。',
  '<!-- H805-README-END -->',
].join('\n');
const sourceBlock = [
  '<!-- H805-SOURCE-BEGIN -->',
  'H805本輪直接重開 AKB15-S2129（2026-11-26）：頁面列19個「BINGO!」預定握手時段和既有crosswalk的41個唯一姓名，指定CD／參加券、限量、排隊／時間上限、一名選擇、名單可變與可能取消。本輪未能用瀏覽工具打開AKB15-S2130官方月索引；不推定公告確切發布日、as-run或個人出席。設計稿[H805](docs/research/akb-2007-bingo-handshake-encounter-design-h805.md)只用現有來源及事件。',
  '<!-- H805-SOURCE-END -->',
].join('\n');
const insert = (file, block, marker) => {
  const target = path.join(root, file);
  const text = fs.readFileSync(target, 'utf8');
  ensure(!text.includes('<!-- ' + marker + '-BEGIN -->'), marker + ' marker already exists in ' + file);
  putText(file, block + '\n\n' + text);
};
insert(files.progress, progressBlock, 'H805-STATUS');
insert(files.tasks, taskBlock, 'H805-TASKS');
insert(files.handoff, handoffBlock, 'H805-HANDOFF');
insert(files.debug, debugBlock, 'H805-DEBUG');
insert(files.readme, readmeBlock, 'H805-README');
insert(files.sourceInventory, sourceBlock, 'H805-SOURCE');

console.log(JSON.stringify({
  id: 'H805',
  status: design.status,
  graph_nodes: Object.keys(design.graph.nodes).length,
  source_rechecked: sourceId,
  planned_sessions: slotKeys.length,
  unique_name_candidates: candidates.length,
  data_delta: design.data_delta,
  acceptance_counts_unchanged: matrix.counts,
  prewrite_manifest: manifestPath,
}, null, 2));
