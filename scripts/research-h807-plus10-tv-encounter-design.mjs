import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const paths = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'config/qa/history-interaction-matrix.json', 'output/r15-summary.json', 'scripts/validate-r15-research.mjs',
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
const event = events.find((row) => row.id === 'akb-2007-akb48-plus10-premiere');
const owners = memberEvents.filter((row) => row.related_event_id === event?.id);
const claimsForEvent = claims.filter((row) => event?.claim_ids.includes(row.id));
if (!event || event.event_date !== '2007-10-02' || event.member_names_ja.length !== 0 || owners.length !== 2 || claimsForEvent.length !== 2 || !event.source_ids.includes('AKB15-S330') || !event.source_ids.includes('AKB15-S1338')) {
  throw new Error('H807 current program archive event and bounded two-name crosswalk do not match expected source records.');
}

const manifest = (path, id) => {
  const files = paths.map((file) => {
    const target = resolve(root, file);
    if (!existsSync(target)) throw new Error(`Prewrite path missing: ${file}`);
    const bytes = readFileSync(target);
    return { path: file, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
  });
  writeJson(path, { id, created_at: '2026-11-26', file_count: files.length, files });
};
manifest('output/h807/prewrite-2026-11-26/manifest.json', 'H807-prewrite-manifest');

const appendAttempt = (id, text) => {
  const row = sources.find((item) => item.id === id);
  if (!row) throw new Error(`Missing source ${id}`);
  row.last_retrieval_attempt_at = '2026-11-26';
  if (!row.observed_via.includes(text)) row.observed_via += ` ${text}`;
};
appendAttempt('AKB15-S330', 'H807 attempted to reopen the exact official #1 archive page on 2026-11-26; the browser returned URL not accessible. Existing stored page observation remains the source for the listed times and description; current retrieval did not reconfirm its text.');
appendAttempt('AKB15-S1338', 'H807 attempted to reopen this retrospective media article on 2026-11-26; the browser fetch timed out and returned no article content. Its previously stored search-index excerpt remains secondary evidence only; the full article and its exact publication metadata were not rechecked.');
writeJson(sourcePath, sources);

const graph = {
  schema: 'akb-encounter-design-draft-v1',
  id: 'H807',
  title: '2007「AKB48＋10!」初回與重播：家庭頻道、日程與第一次看見Team B',
  status: 'design_only_not_runtime_or_playable',
  as_of: '2026-11-26',
  existing_event_id: event.id,
  existing_source_ids: ['AKB15-S330', 'AKB15-S1338'],
  existing_claim_ids: ['AKB15-C320', 'AKB15-C1351'],
  source_scope: {
    verified: [
      'CS959官方節目檔案先前已讀取，將「AKB48＋10! #1」列為2007-10-02 21:00 JST，並列10-07 16:00、10-09 21:00、10-14 16:00、10-19 14:00及10-26 14:00重播安排；本輪重開該頁失敗。',
      '官方檔案介紹Team B為新公演準備、拍攝幕後／off-shot素材並提出節目企劃；不列完整個人演出名單。',
      'GirlsNews現存搜尋摘要回顧2007年10月的首集副題「パーティーがはじまるよ」，稱自我介紹中包括平嶋夏海及渡辺麻友展示喜愛物品；此為二級媒體摘要，直接開頁本輪逾時。',
    ],
    unknown: [
      '節目頁原始刊登日期、所有列載時段是否逐一如期播出、各次實際收視或玩家是否看過。',
      '完整首集出鏡名單；目前只保留二級報道點名的兩位，不能補成Team B全員。',
      '2007年各都道府縣的頻道覆蓋、訂閱／接收設備、家庭方案、海外收看及個別家庭是否可看。',
      '玩家當時是否已知道AKB、家人是否控制電視、同學朋友是否分享節目。',
    ],
    evidence_boundary: '既有官方檔案證明的是節目資料與列載排程；媒體摘要只支持被點名的兩人。玩家收看、注意力、家庭設備與興趣變化是COMPOSITE_FICTION/GAME_ASSUMPTION。',
  },
  proposed_state_keys: ['interest', 'akb_interest', 'residence_region', 'television_access', 'household_media_rules', 'school_schedule', 'work_schedule', 'care_schedule', 'energy', 'media_memories'],
  trigger_model: {
    first_listed_slot: '2007-10-02T21:00:00+09:00',
    listed_repeat_slots: ['2007-10-07T16:00:00+09:00', '2007-10-09T21:00:00+09:00', '2007-10-14T16:00:00+09:00', '2007-10-19T14:00:00+09:00', '2007-10-26T14:00:00+09:00'],
    schedule_status: 'official archive listing; individual as-run transmissions not independently verified in this pass',
    access_rule: 'Use a fictional household television_access state only if its availability is modeled elsewhere. This event supplies no historical prefecture coverage or subscription price map.',
    discovery_rule: 'A new fan, existing Team B fan, casual viewer or person who hears about the program later can enter through different in-world discoveries; never assume all players were fans in October 2007.',
  },
  graph: {
    start: 'NOTICE',
    nodes: {
      NOTICE: { line_id: 'H807_NOTICE', choices: [
        { id: 'consider_first_slot', text_id: 'H807_CHOICE_FIRST', to: 'ACCESS', condition: 'fictional player encounters a programme listing before the first listed slot' },
        { id: 'learn_during_rerun_window', text_id: 'H807_CHOICE_REPEAT', to: 'ACCESS', condition: 'fictional player discovers the episode while at least one listed repeat slot remains' },
        { id: 'find_later_recap', text_id: 'H807_CHOICE_LATER', to: 'LATER', condition: 'fictional discovery occurs after the listed October slots' },
        { id: 'ignore_listing', text_id: 'H807_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      ACCESS: { line_id: 'H807_ACCESS', choices: [
        { id: 'home_channel_and_time_available', text_id: 'H807_CHOICE_ACCESS', to: 'SLOT', condition: 'game-assumed household channel access and a remaining schedule slot are available' },
        { id: 'household_or_region_cannot_receive', text_id: 'H807_CHOICE_NO_ACCESS', to: 'NO_ACCESS', condition: 'fictional television access is absent or still unknown' },
        { id: 'life_conflict', text_id: 'H807_CHOICE_CONFLICT', to: 'CONFLICT', condition: 'school, work, care, sleep or household viewing rules conflict with the time' },
      ] },
      SLOT: { line_id: 'H807_SLOT', choices: [
        { id: 'watch_first_airing', text_id: 'H807_CHOICE_WATCH', to: 'WATCH', condition: 'player has access and chooses the remaining first listed slot' },
        { id: 'choose_listed_repeat', text_id: 'H807_CHOICE_REPEAT', to: 'REPEAT', condition: 'a later listed repeat remains and fits the fictional schedule' },
        { id: 'pass', text_id: 'H807_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      CONFLICT: { line_id: 'H807_CONFLICT', choices: [
        { id: 'use_another_listed_slot', text_id: 'H807_CHOICE_REPEAT', to: 'REPEAT', condition: 'a later listed slot is reachable and household access remains available' },
        { id: 'keep_life_schedule', text_id: 'H807_CHOICE_SKIP', to: 'SKIP', condition: 'no listed time is suitable or the player prefers the current obligation' },
      ] },
      REPEAT: { line_id: 'H807_REPEAT', choices: [
        { id: 'watch_listed_repeat', text_id: 'H807_CHOICE_WATCH', to: 'WATCH', condition: 'player chooses one of the remaining listed repeats' },
        { id: 'miss_all_remaining', text_id: 'H807_CHOICE_MISS', to: 'MISSED', condition: 'no remaining time fits or access changes' },
      ] },
      WATCH: { line_id: 'H807_WATCH', choices: [
        { id: 'remember_team_b_prep', text_id: 'H807_CHOICE_MEMORY', to: 'MEMORY', condition: 'fictional viewer chooses to keep a memory of the programme' },
        { id: 'watch_and_move_on', text_id: 'H807_CHOICE_SKIP', to: 'SKIP', condition: 'viewer watches but does not keep an AKB memory' },
      ] },
      MEMORY: { line_id: 'H807_MEMORY', end: true, outcome_class: 'fictional viewing memory; only the known programme premise and two reported self-introductions may be named' },
      MISSED: { line_id: 'H807_MISSED', choices: [
        { id: 'save_program_title', text_id: 'H807_CHOICE_MEMORY', to: 'LATER', condition: 'player saves the programme title for possible future rediscovery' },
        { id: 'let_pass', text_id: 'H807_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      NO_ACCESS: { line_id: 'H807_NO_ACCESS', choices: [
        { id: 'read_later_media_recap', text_id: 'H807_CHOICE_LATER', to: 'LATER', condition: 'a later retrospective article is plausibly available in the fictional player’s media environment' },
        { id: 'move_on', text_id: 'H807_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
      ] },
      LATER: { line_id: 'H807_LATER', end: true, outcome_class: 'fictional late discovery; the 2010 GirlsNews search excerpt is not treated as a universally available archive or confirmed broadcast' },
      SKIP: { line_id: 'H807_SKIP', end: true },
    },
  },
  localization: { locale: 'zh-Hant', strings: {
    H807_NOTICE: '本月節目表多了一個名字：「AKB48＋10!」。你可能一直有留意Team B，也可能只是第一次把AKB48和一個電視節目連在一起。',
    H807_ACCESS: '先看家中能否收到該頻道、電視由誰安排，再對一對上課、輪班和休息時間。史料沒有各縣接收地圖，這條人生線只使用你的家庭媒體狀態。',
    H807_SLOT: '節目檔案列出的首個時段是10月2日晚上9時；其後同月另列五次重播。你不必趕首播，先選一個真正可行的時間。',
    H807_CONFLICT: '晚飯、功課、晚班或照顧安排剛好撞上播出時間。節目還列有其他時段；若都不合適，也可以讓這次機會經過。',
    H807_REPEAT: '你查看其餘列載重播：10月7日及14日下午、10月9日晚上，以及10月19日和26日下午。檔案列的是排程，並非每場播出的獨立記錄。',
    H807_WATCH: '節目檔案介紹Team B正準備新公演，也拍攝幕後內容、讓成員提出節目企劃。你把這次看到的事，和劇場舞台上的她們放在一起想。',
    H807_MEMORY: '一則其後的媒體回顧稱，首集副題是「パーティーがはじまるよ」，並點名平嶋夏海與渡辺麻友在自我介紹中展示喜愛的物品。它不是完整名單；你留下的記憶也可以只是節目名。',
    H807_MISSED: '重播時間全都不合，或者你最後沒有打開電視。沒有粉絲資格懲罰，也不會推定你當年已經認識這個團體。',
    H807_NO_ACCESS: '家中頻道、設備或所在地的接收條件目前沒有資料支持，你這條人生線暫時不能直接收看。這是媒體可達性限制，不是興趣不足。',
    H807_LATER: '多年後，你從一篇回顧重新看到這個節目名與少量首集資料。你可以把它存作新發現，亦可以略過，不需要假裝自己曾看過首播。',
    H807_SKIP: '你把節目表合起來，回到眼前的事。若AKB之後再出現在歌曲、朋友或其他媒體裡，你仍有機會重新留意。',
  } },
  design_limits: [
    '不將官方列載播出時間當作每個時段均有獨立as-run證據。',
    '不推定全Team B出鏡；只在節目主題描述中稱Team B，不將完整名冊塞入個人內容。',
    '只把平嶋夏海與渡辺麻友列為GirlsNews摘要所點名者；原文頁本輪逾時。',
    '不捏造地方頻道覆蓋、訂閱成本、家庭設備、海外收看或時差接收條件。',
    '本草案不接入runtime，不是可玩事件或玩法驗收。',
  ],
  data_delta: { sources_added: 0, claims_added: 0, central_events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, runtime_changed: false },
};
writeJson('data/research/2026-10-25-akb-milestones/akb-2007-plus10-tv-viewing-encounter-design-h807.json', graph);

const markdown = `# H807｜「AKB48＋10!」：家庭頻道、重播與第一次看見Team B設計草案\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH806基線：6,319 member-event rows、1,377已知member-year rows；最低／偏好assignment gap為1,509／2,956。H807重用既有節目檔案事件與兩位被回顧媒體點名的成員owner，不增加任何史實資料列；把官方列載首播／重播時間和受家庭頻道、日程限制的玩家收看串成情境圖。官方頁與回顧文章本輪均未能直接重開，沿用既有來源觀察並在資料列記下失敗重試。這是研究草案，不是遊戲完成率。\n\nR15驗收待本草案新增check後執行。矩陣acceptance維持619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；完整人年分母、unique event-family need及整體完成率仍未知。\n\n## 可確定的史實層\n\n- 既有CS959官方節目檔案記錄「AKB48＋10! #1」在2007-10-02 21:00 JST的列載時段，同月另列五次重播：10-07 16:00、10-09 21:00、10-14 16:00、10-19 14:00、10-26 14:00。這是節目檔案排程；本輪無法重開原頁，逐場實際播出未作獨立核實。\n- 官方檔案簡介指Team B準備新公演、拍攝幕後／off-shot素材及構思節目企劃；頁面沒有完整個人出演表。\n- GirlsNews既有搜尋摘要回顧首集副題「パーティーがはじまるよ」，並只點名平嶋夏海與渡辺麻友在自我介紹中展示喜愛物品。原文本輪逾時，故只作二級摘要，不補成全體名單。\n\n來源：[CS959官方節目檔案 AKB48＋10! #1](https://www.cs959.com/akb10/10000303_1.html)（沿用既有讀取，本輪網址無法重開）；[GirlsNews回顧報道](https://girlsnews.tv/akb/3776)（本輪逾時，沿用搜尋摘要）。\n\n## 玩家遭遇（COMPOSITE_FICTION / GAME_ASSUMPTION）\n\n- 先判斷玩家是否合理地收到節目消息；他可以是已追Team B的粉絲、剛接觸AKB的學生、只看電視的家庭觀眾，或完全不留意。\n- 家中是否有相應頻道、家人是否讓出電視、本人能否在晚上／下午收看，會改變選項。由於缺少2007年各縣頻道接收地圖，地域只透過遊戲內已確定的媒體狀態作用，不虛構某縣必定收得到。\n- 首播是星期二晚間9時；官方檔案另列星期日午後和工作日下午重播。課業、晚班或照顧責任可能令人錯過首播，仍可考慮稍後已列的場次；若都不合適即可跳過。\n- 收看者可將幕後公演準備與「劇場成員也有鏡頭外生活」連成個人記憶。這是玩家記憶，不宣稱節目改變了全國人氣。\n- 沒有媒體接收渠道的玩家可在較後時間從回顧報道得知節目存在，但不會回寫成自己看過節目。\n\n### 興趣變化與分支合流\n\n如採用隱藏AKB興趣值，觀看節目可以提高玩家之後主動留意節目表的可能性；沒有觀看或只讀到報道都可自然合流。家庭媒體設備、消息來源和地域是條件，不是固定身份劇本；不把任何成員的節目呈現等同私人性格。\n\n## 驗收與限制\n\n- 重用AKB15-S330／S1338、AKB15-C320／C1351及原有兩個成員owner rows；sources、claims、events、member rows、人年及playable events新增均為0。\n- 本輪兩個來源頁重開失敗：S330回傳URL not accessible；S1338逾時。保留舊有檔案觀察，沒有改稱本輪核實成功。\n- Runtime、存檔、replay及UI未改、未測。首集完整出演名單、各次as-run、頻道地方覆蓋、訂閱成本與家庭收看條件仍未知。\n\n## 下一入口\n\n用同一媒體可達性方法核一項後來更廣泛接觸AKB的地上波綜藝／音樂節目，分清網絡覆蓋、實際播出、各地延時播放與玩家當下時段；先按硬截止量現有來源再開新搜。\n`;
writeText('docs/research/akb-2007-plus10-tv-viewing-encounter-design-h807.md', markdown);
writeText('docs/qa/h807-report.md', `# H807 QA｜「AKB48＋10!」家庭收看遭遇設計草案\n\n- 類型：research-only narrative design；不是runtime、實作事件或玩法驗收。\n- 既有事件：AKB48＋10! #1；官方檔案列2007-10-02首個播出時段及同月五個重播時段，節目簡介說明Team B新公演準備與幕後企劃。\n- 名單限制：GirlsNews搜尋摘要只點名平嶋夏海及渡辺麻友；沒有完整as-run cast，本輪直接頁面逾時。\n- 本輪官方檔案重開回傳URL not accessible；媒體文章逾時。來源觀察日期不假裝刷新為成功。\n- 地域：沒有2007各都道府縣收訊、訂閱、設備、海外可得性或收看人口資料；只以遊戲中家庭media_access狀態作假設。\n- 資料差量：0 new source／claim／event／member-event／member-year／playable event；2 existing source retrieval attempts logged.\n- Runtime/save/replay/build/game/browser：未改、未測。\n- R15：pending；H806基線仍需比對。研究草案不算可玩。\n`);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrixData = readJson(matrixPath);
matrixData.research_design_notes ??= [];
if (matrixData.research_design_notes.some((row) => row.id === 'H807')) throw new Error('H807 matrix note already exists; refusing to duplicate.');
matrixData.research_design_notes.push({ id: 'H807', as_of: '2026-11-26', title: '2007「AKB48＋10!」家庭媒體接觸與重播設計稿', status: 'design_only_not_playable', artifact: 'docs/research/akb-2007-plus10-tv-viewing-encounter-design-h807.md', machine_graph: 'data/research/2026-10-25-akb-milestones/akb-2007-plus10-tv-viewing-encounter-design-h807.json', existing_event_id: event.id, sources: ['AKB15-S330', 'AKB15-S1338', 'AKB15-C320', 'AKB15-C1351'], sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false });
writeJson(matrixPath, matrixData);

const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
summary.h807_design = { status: 'design_only_not_playable', artifact: 'docs/research/akb-2007-plus10-tv-viewing-encounter-design-h807.md', machine_graph: 'data/research/2026-10-25-akb-milestones/akb-2007-plus10-tv-viewing-encounter-design-h807.json', existing_event_id: event.id, source_rechecks: 2, source_reopen_successes: 0, sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, runtime_verified: false, acceptance_matrix_rows_added: 0 };
writeJson(summaryPath, summary);

const prepend = (path, begin, end, content) => {
  const target = resolve(root, path);
  const old = readFileSync(target, 'utf8');
  if (old.includes(begin) || old.includes(end)) throw new Error(`Refusing to duplicate H807 block in ${path}`);
  writeText(path, `${begin}\n${content.trimEnd()}\n${end}\n\n${old}`);
};
prepend('PROGRESS.md', '<!-- H807-STATUS-BEGIN -->', '<!-- H807-STATUS-END -->', `# H807｜「AKB48＋10!」家庭媒體接觸與重播遭遇（設計研究）\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H806為6,319 member-event rows、1,377已知member-year、最低／偏好gap 1,509／2,956 → 重用既有節目首集event及兩個具名owner，寫出11節點電視接觸圖；0 new source／claim／event／member row／year／playable event，2個來源重開失敗 → R15待驗證；矩陣acceptance不變 → 下一步找一項有可靠地方播出資訊的地上波／音樂媒體觸發。\n- **史實界線：**官方節目檔案曾列首播與5個重播時段、Team B排練企劃；本輪官方檔案無法重開。GirlsNews舊搜尋摘要只點名平嶋夏海、渡辺麻友；文章本輪逾時。完整名單、as-run及各縣可達性unknown。\n- **創作界線：**玩家可能因家庭設備、家人安排、課業或輪班錯過首播但等重播；所在地只透過已有媒體接收狀態作條件，不臆造縣別覆蓋。\n- **凍結：**growth-0.90.0／moments v79／members v43／schema1；研究草案不接runtime。`);
prepend('TASKS.md', '<!-- H807-TASKS-BEGIN -->', '<!-- H807-TASKS-END -->', `# H807｜電視首播／重播與家庭媒體入口\n\n- [x] 用官方節目檔案既有首集日期、同月重播及Team B幕後簡介設計分支。\n- [x] 僅採用GirlsNews摘要點名的平嶋夏海、渡辺麻友；不擴成完整名冊。\n- [x] 保留官方頁無法重開、媒體原文逾時、各地接收與as-run未知。\n- [x] 建立家庭頻道／課表／輪班／重播／略過的11節點草案；資料差量0，runtime未動。\n- [ ] R15 H807 check尚待加入並重跑；完成後逐項比對H806。\n- [ ] 下一入口：有來源支持的地上波／音樂媒體接觸案例，先限定研究範圍。`);
prepend('CODEX_HANDOFF.md', '<!-- H807-HANDOFF-BEGIN -->', '<!-- H807-HANDOFF-END -->', `## H807 handoff｜2007「AKB48＋10!」家庭電視入口\n\n- Baseline H806: 6,319 member-event rows / 1,377 known member-years / minimum-preferred gap 1,509 / 2,956; runtime freeze growth0.90.0 / moments v79 / members v43 / schema1.\n- Existing event AKB48＋10! #1 and two named owner rows reused. Existing CS959 archive had been read earlier; it lists 2007-10-02 21:00 and five repeats plus Team B rehearsal/off-shot/idea description. GirlsNews search excerpt names only 平嶋夏海 and 渡辺麻友 in personal-item self-introductions. Both pages failed to reopen this pass (official URL inaccessible; media timeout), so old observations remain explicitly old.\n- H807 design graph has 11 nodes, zero historical source/claim/event/member/year/playable additions, zero acceptance rows, no runtime change. Missing prefecture-level access map, exact as-run, full cast, subscriptions and family viewing remain unknown.\n- Need add H807 validator check; run only node scripts/validate-r15-research.mjs, compare all H806 tuples, save result delta and postwrite manifest. Do not run build/game/browser/save/replay tests. The design is not playable.\n- Next: one bounded terrestrial-TV/music-contact lead with sourced regional timing.\n`);
prepend('DEBUG_HANDOFF.md', '<!-- H807-DEBUG-BEGIN -->', '<!-- H807-DEBUG-END -->', `## H807 debug｜排程清單、媒體摘要與家庭可達性分層\n\n- Official archive AKB15-S330 and GirlsNews AKB15-S1338 did not reopen on 2026-11-26; preserve their prior retrieval records and log failed attempts only.\n- The official program archive lists scheduled dates; do not treat every listing as independently verified as-run. The secondary article excerpt names two people, not a full cast.\n- Do not infer 2007 prefecture reception, subscriptions, overseas access, household hardware, or player viewing.\n- H807 remains research-design-only; no runtime/save/replay/UI/member-year/playable-event change. Only the AGENTS-prescribed R15 validator may be run.\n`);
prepend('README.md', '<!-- H807-README-BEGIN -->', '<!-- H807-README-END -->', `### H807設計研究｜「AKB48＋10!」家庭電視與重播\n\n將既有官方節目排程與Team B幕後簡介，整理成家庭頻道、課業／輪班時間、同月重播及錯過後回顧的遭遇草案。各地實際接收、完整出演名單和as-run未核實；graph未接入runtime、沒有可玩事件。見[H807研究稿](docs/research/akb-2007-plus10-tv-viewing-encounter-design-h807.md)及[QA](docs/qa/h807-report.md)。`);
prepend('SOURCE_INVENTORY.md', '<!-- H807-SOURCE-BEGIN -->', '<!-- H807-SOURCE-END -->', `H807於2026-11-26重試AKB15-S330官方首集節目檔案（URL not accessible）及AKB15-S1338 GirlsNews回顧（timeout）；既有來源觀察保留，沒有新增來源或宣稱本輪成功重驗。H807僅重用節目首集與兩筆既有member-owner資料。詳見[H807研究稿](docs/research/akb-2007-plus10-tv-viewing-encounter-design-h807.md)。`);

console.log(JSON.stringify({ id: 'H807', status: graph.status, graph_nodes: Object.keys(graph.graph.nodes).length, scheduled_slots: 6, existing_member_names: 2, sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, source_reopen_successes: 0, matrix_design_notes: matrixData.research_design_notes.length, runtime_changed: false, prewrite_manifest: 'output/h807/prewrite-2026-11-26/manifest.json' }, null, 2));
