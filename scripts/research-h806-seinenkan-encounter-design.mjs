import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const paths = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'config/qa/history-interaction-matrix.json',
  'output/r15-summary.json',
  'scripts/validate-r15-research.mjs',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md',
];
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => {
  const target = resolve(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (path, value) => {
  const target = resolve(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, value, 'utf8');
};
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const sources = readJson(sourcePath);
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const event = events.find((row) => row.id === 'akb-2006-first-nippon-seinenkan-concert-night1');
const relevantClaims = claims.filter((row) => event?.claim_ids.includes(row.id));
const owners = memberEvents.filter((row) => row.related_event_id === event?.id);
if (!event || event.event_date !== '2006-11-03' || event.member_names_ja.length !== 36 || owners.length !== 36 || !event.source_ids.includes('AKB15-S524') || !event.source_ids.includes('AKB15-S525') || !event.source_ids.includes('AKB15-S1219') || relevantClaims.length !== 3) {
  throw new Error('H806 source event/cast preconditions do not match the current validated research rows.');
}

const writeManifest = (path, id) => {
  const files = paths.map((file) => {
    const target = resolve(root, file);
    if (!existsSync(target)) throw new Error(`Prewrite path missing: ${file}`);
    const bytes = readFileSync(target);
    return { path: file, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
  });
  writeJson(path, { id, created_at: '2026-11-26', file_count: files.length, files });
};
writeManifest('output/h806/prewrite-2026-11-26/manifest.json', 'H806-prewrite-manifest');

const appendObservation = (id, text, success) => {
  const row = sources.find((item) => item.id === id);
  if (!row) throw new Error(`Missing source ${id}`);
  row.last_retrieval_attempt_at = '2026-11-26';
  if (success) row.retrieved_at = '2026-11-26';
  if (!row.observed_via.includes(text)) row.observed_via += ` ${text}`;
};
appendObservation('AKB15-S524', 'H806 directly reopened the same-day attendee report on 2026-11-26. The page is dated 2006-11-03 23:37 and reports one observer’s 18:39 start after the scheduled 18:00 time, 36-member versions of the first three songs, two stage pillars removed during the opening song, and a single observer’s named MC/performance account. These observations are not official timing logs or general audience evidence.', true);
appendObservation('AKB15-S1219', 'H806 directly reopened the Sony Music Online Japan product page on 2026-11-26. It identifies DFBL-7086 as a DVD released 2007-01-31 at ¥6,090 tax included and lists the Nippon Seinenkan concert title. Its sellout wording remains attributed promotional copy, not an audited ticket record.', true);
appendObservation('AKB15-S525', 'H806 attempted to reopen the official 夏まゆみ site page on 2026-11-26; the browser fetch timed out and returned no page content. The prior stored observation is retained but was not independently rechecked in this pass.', false);
writeJson(sourcePath, sources);

const graph = {
  schema: 'akb-encounter-design-draft-v1',
  id: 'H806',
  title: '2006 日本青年館初演唱會至翌年 DVD：入場、錯過與延後重逢',
  status: 'design_only_not_runtime_or_playable',
  as_of: '2026-11-26',
  existing_event_id: event.id,
  existing_source_ids: ['AKB15-S524', 'AKB15-S525', 'AKB15-S1219'],
  existing_claim_ids: ['AKB15-C509', 'AKB15-C510', 'AKB15-C1213'],
  source_scope: {
    verified: [
      '一位2006-11-03當日觀演者記下預定18:00開演，自己觀察到18:39開演；對延誤原因只作推測。',
      '同一觀演記錄描述開場三曲以36人版本演出，並記下第一曲期間舞台兩根大柱被移走；這是單一觀察者經歷，不代表每位觀眾相同反應。',
      '既有跨來源事件列出36位當日報告內的成員姓名；編舞者官網的2006-11-01事前公告曾列11月3至4日及預定時間，但本輪重開逾時，沿用先前讀取記錄。',
      'Sony Music商品頁列「会いたかった～柱はないぜ！～」DVD，型號DFBL-7086，發售2007-01-31，含稅價¥6,090。',
    ],
    unknown: [
      '演出入場規則、一般售票細節、個別玩家可否購票與實際票源；一位觀演者的抽選經驗不能代表通用規則。',
      '演出確切結束時間、返程末班車、所有觀眾反應與場館官方時間紀錄。',
      '玩家是否在2006年已知道AKB、能否到東京，或2007年能否取得DVD。',
      '商品頁所述一般門票「即完售」沒有獨立售票台帳；不據此推算票券競爭率。',
    ],
    evidence_boundary: '真實層只保留官方商品目錄與一位同期觀演者所述；玩家到場、情緒和後來觀看DVD均屬COMPOSITE_FICTION/GAME_ASSUMPTION，不回寫成真實粉絲見聞。',
  },
  proposed_state_keys: ['interest', 'akb_interest', 'income', 'savings', 'disposable_income', 'work_schedule', 'school_schedule', 'leave_balance', 'work_flexibility', 'energy', 'health', 'family_obligations', 'residence_region', 'media_memories'],
  timing_model: {
    live_event_date: '2006-11-03',
    source_notice_date: '2006-11-01',
    notice_basis: 'Existing previously accessed official choreographer-site record; direct reopen timed out in this pass.',
    later_media_release: '2007-01-31',
    information_rule: 'The player must plausibly discover the event in-world; entering the late branch must not imply they knew AKB or the schedule at the time.',
    admission_rule: 'No ticketing or odds are supplied. A venue branch is eligible only if the game separately models the fictional player as having access; no universal lottery rule is invented here.',
  },
  graph: {
    start: 'NOTICE',
    nodes: {
      NOTICE: { line_id: 'H806_NOTICE', choices: [
        { id: 'heard_before_show', text_id: 'H806_CHOICE_TRY', to: 'PLAN', condition: 'fictional player plausibly learns about the scheduled show before 2006-11-03' },
        { id: 'discover_after_show', text_id: 'H806_CHOICE_LATE', to: 'LATE', condition: 'fictional discovery happens after 2006-11-03' },
        { id: 'pass', text_id: 'H806_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      PLAN: { line_id: 'H806_PLAN', choices: [
        { id: 'check_life_and_access', text_id: 'H806_CHOICE_ACCESS', to: 'ACCESS', condition: 'player wants to consider attending and game has a fictional access-state value' },
        { id: 'conflict', text_id: 'H806_CHOICE_CONFLICT', to: 'CONFLICT', condition: 'school, work, care, health or distance makes attendance impractical' },
        { id: 'stay_home', text_id: 'H806_CHOICE_SKIP', to: 'MISSED', condition: 'always' },
      ] },
      ACCESS: { line_id: 'H806_ACCESS', choices: [
        { id: 'access_granted', text_id: 'H806_CHOICE_ACCESS_OK', to: 'HALL', condition: 'game-assumed player access and travel feasibility are both true; no historical probability implied' },
        { id: 'access_unavailable', text_id: 'H806_CHOICE_NO_TICKET', to: 'MISSED', condition: 'game-assumed access state is false or unknown' },
      ] },
      HALL: { line_id: 'H806_HALL', choices: [
        { id: 'remember_opening', text_id: 'H806_CHOICE_MEMORY', to: 'PILLARS', condition: 'composite fictional attendee branch; source supports one observer’s report of the opening-stage change' },
      ] },
      PILLARS: { line_id: 'H806_PILLARS', end: true, outcome_class: 'fictional player attendance; visual memory based on one contemporaneous account, not a universal fan reaction' },
      CONFLICT: { line_id: 'H806_CONFLICT', choices: [
        { id: 'try_adjustment', text_id: 'H806_CHOICE_ASK', to: 'ACCESS', condition: 'a schedule change is plausible in the fictional life simulation' },
        { id: 'keep_obligation', text_id: 'H806_CHOICE_KEEP', to: 'MISSED', condition: 'leave or care adjustment is unavailable or not worth its cost' },
      ] },
      MISSED: { line_id: 'H806_MISSED', choices: [
        { id: 'follow_later_release', text_id: 'H806_CHOICE_DVD', to: 'DVD_RELEASE', condition: 'player notices the official DVD when it becomes available in 2007' },
        { id: 'leave_it', text_id: 'H806_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      LATE: { line_id: 'H806_LATE', choices: [
        { id: 'encounter_catalog', text_id: 'H806_CHOICE_DVD', to: 'DVD_RELEASE', condition: 'later discovery occurs after 2007-01-31 and the player plausibly encounters the catalog or title' },
        { id: 'archive_only', text_id: 'H806_CHOICE_ARCHIVE', to: 'ARCHIVE', condition: 'player saves the fact/title without obtaining the DVD' },
        { id: 'skip_late', text_id: 'H806_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      DVD_RELEASE: { line_id: 'H806_DVD_RELEASE', choices: [
        { id: 'buy_if_affordable', text_id: 'H806_CHOICE_BUY', to: 'WATCH', condition: 'fictional funds cover the listed ¥6,090 price and the DVD is reachable in the player’s setting' },
        { id: 'not_this_time', text_id: 'H806_CHOICE_KEEP', to: 'ARCHIVE', condition: 'price, access or interest makes purchase unsuitable; do not subtract guessed costs' },
      ] },
      WATCH: { line_id: 'H806_WATCH', end: true, outcome_class: 'fictional retrospective viewing of the listed official DVD; no purchase or player access is an historical claim' },
      ARCHIVE: { line_id: 'H806_ARCHIVE', end: true },
      SKIP: { line_id: 'H806_SKIP', end: true },
    },
  },
  localization: { locale: 'zh-Hant', strings: {
    H806_NOTICE: '2006 年 11 月，日本青年館有一場 AKB48 演唱會。這個時點，你可能是早已留意她們的粉絲，也可能只從朋友或一則消息第一次聽見名字。',
    H806_PLAN: '你把東京交通、課表或輪班表攤開。演出安排在晚上，但目前沒有可靠的入場規則、票源或散場時間可替你保證行程。',
    H806_ACCESS: '單一觀演者記錄過自己的抽選與進場經歷，這不等於人人都按同一方式買票。只有在這條虛構人生線已取得入場機會時，才會進入場內分支。',
    H806_HALL: '你走進場館，面前是比劇場更大的舞台。接下來留下什麼記憶，由你的視線和當天心情決定。',
    H806_PILLARS: '一位當晚觀演者記下：開場三曲以 36 人版本演出，第一曲期間兩根舞台大柱被移走。這是你的虛構觀眾記憶，並非全場一致感想。',
    H806_CONFLICT: '交通距離、晚間工時、課業、照顧安排或身體狀況，令你重新計算這趟行程。你可以問能否調整，也可以保留原有生活安排。',
    H806_MISSED: '你沒有進入這場演出。沒有因此失去粉絲資格；故事還會繼續，而這次錯過未必是最後一次重新接觸AKB的機會。',
    H806_LATE: '你在演出後才知道這一晚。你不是遲來的粉絲，只是從另一個年份遇見這段歷史。',
    H806_DVD_RELEASE: '2007 年 1 月 31 日，Sony Music商品頁列出演唱會 DVD，含稅價 ¥6,090。你可以依當時可支配金額和所在地的取得條件決定，不必用購買證明喜歡。',
    H806_WATCH: '你在這條虛構人生線裡買到並看了 DVD。現場記憶由畫面接替，或第一次變得具體；沒有額外的成員私人互動。',
    H806_ARCHIVE: '你只把演出標題和日期存下來，預算留給當下生活。知道它發生過，也可以成為一種記憶。',
    H806_SKIP: '你略過這段，日子照常向前。之後仍可能在歌曲、朋友或回顧裡遇見AKB。',
  } },
  design_limits: [
    '只把舞台柱移除、18:39開演及觀眾呼應留作單一觀演者所述，不推廣成普遍場面或全體粉絲記憶。',
    '不把一位作者的抽選經歷升格成普遍售票機制；入場分支依賴明確標記的遊戲假設。',
    'Sony目錄的售罄措辭是商品文案，不據此推算票券機率；散場時間及返程條件保持未知。',
    '不轉錄成員談話或整段觀演文章；不捏造玩家與實名成員的私下互動。',
    '本草案不接入runtime，不是可玩事件或遊戲驗收。',
  ],
  data_delta: { sources_added: 0, claims_added: 0, central_events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, runtime_changed: false },
};
writeJson('data/research/2026-10-25-akb-milestones/akb-2006-seinenkan-concert-encounter-design-h806.json', graph);

const markdown = `# H806｜2006 日本青年館演唱會：現場、錯過與延後重逢設計草案\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH805基線：6,319 member-event rows、1,377已知member-year rows；最低／偏好assignment gap為1,509／2,956。H806重用既有2006-11-03事件、3個claims與36個單一觀演者名單owner；沒有新增歷史列或可玩事件，只重開2個來源並記錄1次官方來源逾時。遭遇把現場選擇、生活衝突與2007 DVD延後接回串成條件圖，不是遊戲完成率。\n\nR15驗收待本草案新增check後執行。矩陣acceptance維持619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；成員完整人年分母、unique event-family need及整體完成率仍未知。\n\n## 可確定的史實層\n\n- 一位2006-11-03觀演者記錄原定18:00、自己觀察到18:39開演；「場內檢查」只係作者推測的延誤原因。其記錄描述開場三曲以36人版本演出，第一曲期間移走兩根大柱。這是同期單一目擊記錄，不是場館官方時間表或全場反應。\n- 既有跨來源事件列36名當日報告內的成員。編舞者夏まゆみ官網曾有11月1日預告，但本輪直接開啟逾時；此處保留舊有讀取結果，不稱本輪重驗成功。\n- Sony Music商品頁目前可重開：DVD型號DFBL-7086、2007-01-31發售、含稅標價¥6,090，商品名含「柱はないぜ！」。商品頁另有「一般票即完售」宣傳文案，但沒有獨立售票台帳，不用來推估中籤率。\n\n來源：[2006-11-03觀演者記錄](https://akb48.blog.fc2.com/blog-entry-302.html)、[夏まゆみ官方網站既有預告紀錄](https://www.natsufun-keyhearts.co.jp/andnow_2006.html)（本輪逾時，沿用舊觀察）、[Sony Music Online Japan商品頁](https://www.akb48-web.com/DFBL-7086/index.html)。\n\n## 玩家遭遇（COMPOSITE_FICTION / GAME_ASSUMPTION）\n\n- 如果玩家在演出前合理地得知消息，先看課表、輪班、家人安排、健康狀況、東京距離及遊戲內已知的入場狀態。來源沒有完整票務規則，因此不給抽選率或保證票源。\n- 有可行入場狀態的虛構人生線，才會走進場內記憶；舞台柱被移走只作一位目擊者提供的視覺線索。\n- 未能去、沒有入場、身處遠方或選擇留在工作／家庭安排，都可形成自然分支，沒有忠誠度懲罰。\n- 2007年1月31日再次遇見DVD商品目錄時，才依可支配金額與所在地域決定是否購買。價格取自商品頁；跨境取得、二手價格與當時玩家購買力仍未知。\n- 早已追AKB的人可把DVD當現場回看；新飯或多年後回坑者可以只從標題和回顧認識「柱はないぜ！」，不硬改成2006年已入坑。\n\n### 延後回響\n\n若玩家實際走過「現場」或「DVD」分支，才建立相應記憶。回響可影響之後是否留意劇場外演出或保存演唱會商品，不代表消費提高成員好感，也不把一名作者的反應當成全體粉絲文化。\n\n## 驗收與限制\n\n- 史實資料只重用AKB15-S524／S525／S1219、AKB15-C509／C510／C1213及既有事件／36名owner rows；新增來源、claim、event、member row、人年和playable event皆為0。\n- Runtime、存檔、replay及UI未改、未測。官方預告來源S525本輪開啟逾時，沒有替換原有觀察；S524與S1219本輪直接重開。\n- 圖的每個玩家成功／錯過結果均屬複合虛構；未驗證票務、散場、交通、海外購買或個人出席。\n\n## 下一入口\n\n把同一套場景條件套到一個「不能到場但能在電視／廣播／線上接觸」的已核實活動，對照不同媒體與地域的可達性；只有現存證據足夠時才建場景，不為湊年度數量造事件。\n`;
writeText('docs/research/akb-2006-seinenkan-concert-encounter-design-h806.md', markdown);
writeText('docs/qa/h806-report.md', `# H806 QA｜日本青年館演唱會遭遇設計草案\n\n- 類型：source-bound narrative design draft；不是runtime、實作事件或玩法驗收。\n- 既有研究：AKB15-S524／S525／S1219、AKB15-C509／C510／C1213；一場事件、36個當日觀演記錄內姓名owner。\n- 本輪來源：S524與S1219直接重開；S525官方編舞者網站重開逾時，保留原先紀錄並標示未重驗。\n- 單一觀演者的18:39開演、柱移除與MC觀察不推廣成普遍經歷；售票規則、場館時間、票率、散場與玩家行程未知。\n- 延後路徑：Sony頁列2007-01-31 DVD及含稅¥6,090；不假設海外取得或玩家買得起。\n- 資料差量：0 new source／claim／event／member-event／member-year／playable event；existing source observations updated only。\n- Runtime/save/replay/build/game/browser：未改、未測。\n- R15：pending，需比對H805基線；不能把設計研究計為可玩。\n`);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
matrix.research_design_notes ??= [];
if (matrix.research_design_notes.some((row) => row.id === 'H806')) throw new Error('H806 matrix note already exists; refusing to duplicate.');
matrix.research_design_notes.push({ id: 'H806', as_of: '2026-11-26', title: '2006 日本青年館演唱會：現場與DVD延後回響遭遇設計稿', status: 'design_only_not_playable', artifact: 'docs/research/akb-2006-seinenkan-concert-encounter-design-h806.md', machine_graph: 'data/research/2026-10-25-akb-milestones/akb-2006-seinenkan-concert-encounter-design-h806.json', existing_event_id: event.id, sources: ['AKB15-S524', 'AKB15-S525', 'AKB15-S1219', 'AKB15-C509', 'AKB15-C510', 'AKB15-C1213'], sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false });
writeJson(matrixPath, matrix);

const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
summary.h806_design = { status: 'design_only_not_playable', artifact: 'docs/research/akb-2006-seinenkan-concert-encounter-design-h806.md', machine_graph: 'data/research/2026-10-25-akb-milestones/akb-2006-seinenkan-concert-encounter-design-h806.json', existing_event_id: event.id, source_rechecks: 2, source_retrieval_timeout: 1, sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, runtime_verified: false, acceptance_matrix_rows_added: 0 };
writeJson(summaryPath, summary);

const prepend = (path, begin, end, content) => {
  const target = resolve(root, path);
  const old = readFileSync(target, 'utf8');
  if (old.includes(begin) || old.includes(end)) throw new Error(`Refusing to duplicate H806 block in ${path}`);
  writeText(path, `${begin}\n${content.trimEnd()}\n${end}\n\n${old}`);
};
prepend('PROGRESS.md', '<!-- H806-STATUS-BEGIN -->', '<!-- H806-STATUS-END -->', `# H806｜2006 日本青年館現場至DVD延後回響（設計研究）\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H805為6,319 member-event rows、1,377已知member-year、最低／偏好gap 1,509／2,956 → 重用2006-11-03既有36名觀演記錄crosswalk，寫現場／錯過／2007 DVD延後接觸的12節點草案；0 new source／claim／event／member row／year／playable event，2 source rechecks、1 official page timeout → R15待驗證；matrix acceptance不變 → 下一步建一個由非現場媒體觸發的有來源遭遇。\n- **事實界線：**單一觀演者記錄實際場面；不把18:39、柱移除、抽選或觀眾反應泛化。Sony目錄列DVD 2007-01-31／¥6,090；編舞者官網本輪逾時。\n- **創作界線：**生活安排與地域影響入場，未能到場者可在DVD發布或更晚接觸。未假設海外可取得、一般票務規則、玩家2006年已入坑或成員對玩家作私人回應。\n- **凍結：**growth-0.90.0／moments v79／members v43／schema1；研究草案不接入runtime。`);
prepend('TASKS.md', '<!-- H806-TASKS-BEGIN -->', '<!-- H806-TASKS-END -->', `# H806｜日本青年館演唱會現場與DVD回看設計\n\n- [x] 重開同期觀演記錄及Sony商品頁；分清單一目擊、正式目錄與逾時的官方預告來源。\n- [x] 把36名既有觀演記錄owner rows留作團體共用證據，不另造個人事件。\n- [x] 寫出現場／生活衝突／錯過／2007 DVD延後回響12節點設計；不寫成runtime。\n- [x] 保留¥6,090來源、未知票務／散場／地域取得界線與非消費分支。\n- [ ] R15 H806 check尚待加入並重跑；完成後逐項比對H805。\n- [ ] 下一入口：找一項已核實的非現場媒體接觸事件，先量度現有來源是否足夠。`);
prepend('CODEX_HANDOFF.md', '<!-- H806-HANDOFF-BEGIN -->', '<!-- H806-HANDOFF-END -->', `## H806 handoff｜2006 日本青年館到翌年DVD的延後回響\n\n- Baseline H805: 6,319 member-event rows / 1,377 known member-years / minimum-preferred gap 1,509 / 2,956; runtime freeze growth0.90.0 / moments v79 / members v43 / schema1.\n- Reopened same-day witness AKB15-S524 and Sony product page AKB15-S1219 on 2026-11-26. S524 describes one observer’s 18:39 start, 36-person first songs, pillars removed; S1219 lists DVD DFBL-7086, 2007-01-31, ¥6,090. S525 official choreographer archive timed out and retains previous observation only.\n- Existing group event and 36 event-owner rows reused. H806 adds design-only 12-node graph, no sources/claims/events/member/year/playable rows, no acceptance row, no runtime change.\n- Need add H806 design-integrity check to R15 validator; run only node scripts/validate-r15-research.mjs, compare all H805 tuples, then archive final delta and postwrite manifest. Do not run build/game/browser/save/replay tests.\n- After validation update H806 status in PROGRESS/TASKS/SOURCE_INVENTORY and preserve unknown ticket rules, end time, player access, and overseas DVD availability. Next bounded entrance: one sourced non-venue media contact scenario. The graph is not playable.\n`);
prepend('DEBUG_HANDOFF.md', '<!-- H806-DEBUG-BEGIN -->', '<!-- H806-DEBUG-END -->', `## H806 debug｜單一現場目擊與後續商品目錄分層\n\n- S524 is one same-day attendee report, not an official venue log; keep cause of the 39-minute delay and audience reactions attributed.\n- S525 official choreographer-site archive timed out on 2026-11-26; prior stored content was not reverified. S1219 product page was reopened and confirms format/date/price only.\n- No ticketing odds, general admission mechanism, show end-time, overseas access or player affordability inferred.\n- H806 is research-design-only; no runtime, save/replay, UI, member-year or playable-event change. Only the AGENTS-prescribed R15 research validator may be run.\n`);
prepend('README.md', '<!-- H806-README-BEGIN -->', '<!-- H806-README-END -->', `### H806設計研究｜日本青年館演唱會至DVD回看\n\n把2006年一位觀演者記錄與翌年Sony DVD商品資料，整理成受工作／課業／地域影響的「到場、錯過、延後回看」遭遇草案。票務規則和散場時間未知；此graph未接入runtime、沒有可玩事件，矩陣完成項不增加。見[H806研究稿](docs/research/akb-2006-seinenkan-concert-encounter-design-h806.md)及[QA](docs/qa/h806-report.md)。`);
prepend('SOURCE_INVENTORY.md', '<!-- H806-SOURCE-BEGIN -->', '<!-- H806-SOURCE-END -->', `H806於2026-11-26直接重開AKB15-S524同期觀演記錄與AKB15-S1219 Sony商品頁；S525夏まゆみ官方網站重開逾時、只保留舊觀察。只重用H806既有2006日本青年館事件、3 claims與36名觀演記錄owner rows；H806設計稿新增來源／claim／event／member-event／member-year／playable event均為0。詳見[H806研究稿](docs/research/akb-2006-seinenkan-concert-encounter-design-h806.md)。`);

console.log(JSON.stringify({ id: 'H806', status: graph.status, graph_nodes: Object.keys(graph.graph.nodes).length, sources_reopened: ['AKB15-S524', 'AKB15-S1219'], source_timeout: 'AKB15-S525', existing_members: owners.length, matrix_design_notes: matrix.research_design_notes.length, acceptance_rows_added: 0, runtime_changed: false, prewrite_manifest: 'output/h806/prewrite-2026-11-26/manifest.json' }, null, 2));
