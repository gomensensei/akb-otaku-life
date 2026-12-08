import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const jsonPath = 'data/research/2026-10-25-akb-milestones/akb-2008-akbingo-regional-encounter-design-h808.json';
const docPath = 'docs/research/akb-2008-akbingo-regional-encounter-design-h808.md';
const qaPath = 'docs/qa/h808-report.md';
const pathsToArchive = [
  'data/research/2026-10-25-akb-milestones/sources.json', 'config/qa/history-interaction-matrix.json',
  'output/r15-summary.json', 'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md',
];
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => {
  const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (path, value) => {
  const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, value, 'utf8');
};
const insertBeforeOnce = (path, anchor, addition) => {
  const target = resolve(root, path); const text = readFileSync(target, 'utf8');
  if (text.split(anchor).length !== 2) throw new Error(`${path}: expected exactly one insertion anchor ${anchor}`);
  writeFileSync(target, text.replace(anchor, `${addition}${anchor}`), 'utf8');
};

const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const members = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const event = events.find((row) => row.id === 'akb-2008-akbingo-regional-broadcast-access-note');
const linkedClaim = claims.find((row) => row.id === 'AKB15-C1558');
if (!event || !linkedClaim || event.event_date !== '2008-10-08' || !event.source_ids.includes('AKB15-S1528') || !event.source_ids.includes('AKB15-S368') || members.some((row) => row.related_event_id === event.id)) {
  throw new Error('H808 expected the existing 2008-10-08 AKBINGO schedule/access event and its claim, without member-owner rows.');
}
if (matrix.research_design_notes?.some((row) => row.id === 'H808')) throw new Error('H808 design note already exists; refusing to overwrite.');
if (existsSync(resolve(root, jsonPath)) || existsSync(resolve(root, docPath)) || existsSync(resolve(root, qaPath))) throw new Error('H808 artifact already exists; refusing to overwrite.');

const prewriteDir = 'output/h808/prewrite-2026-11-26';
const archived = pathsToArchive.map((path) => {
  const target = resolve(root, path); if (!existsSync(target)) throw new Error(`Missing prewrite input ${path}`);
  const bytes = readFileSync(target); const archiveName = path.replaceAll('/', '__');
  const archivedPath = resolve(root, prewriteDir, archiveName); mkdirSync(dirname(archivedPath), { recursive: true }); copyFileSync(target, archivedPath);
  return { path, archive_name: archiveName, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson(`${prewriteDir}/manifest.json`, { id: 'H808-prewrite-manifest', created_at: '2026-11-26', file_count: archived.length, files: archived });

const findSource = (id) => { const row = sources.find((item) => item.id === id); if (!row) throw new Error(`Missing source ${id}`); return row; };
for (const id of ['AKB15-S367', 'AKB15-S368', 'AKB15-S369']) {
  const row = findSource(id);
  row.retrieved_at = '2026-11-26'; row.last_retrieval_attempt_at = '2026-11-26'; row.current_retrieval_status = 'directly_reopened_2026-11-26';
  row.observed_via += ' H808 directly reopened this existing page on 2026-11-26; the official/retrospective statements cited in the H808 design were rechecked. No full broadcast transmission or prefecture-by-prefecture carriage map was found.';
}
const blog = findSource('AKB15-S1528');
blog.last_retrieval_attempt_at = '2026-11-26';
blog.observed_via += ' H808 attempted another direct open on 2026-11-26; the browser returned a cache miss again. The 2008-10-07 search-index excerpt remains a single author’s programme-listing observation, not a station log or regional survey.';
writeJson('data/research/2026-10-25-akb-milestones/sources.json', sources);

const graph = {
  schema: 'akb-encounter-design-draft-v1', id: 'H808', as_of: '2026-11-26',
  title: '2008《AKBINGO!》深夜收視與地域消息：先聽見節目名，再決定是否追看',
  status: 'design_only_not_runtime_or_playable', existing_event_id: event.id,
  existing_source_ids: ['AKB15-S367', 'AKB15-S368', 'AKB15-S369', 'AKB15-S1528'],
  existing_claim_ids: ['AKB15-C358', 'AKB15-C359', 'AKB15-C360', 'AKB15-C361', 'AKB15-C1558'],
  source_scope: {
    verified: [
      '日本テレビ官方檔案直接重開：2008-10-01單集頁列出「AKB48のフリー百科事典! Akepedia―エケペディア」與「最高齢アイドル 大堀めしべ25歳 ソロ・デビューへの道」；官方十月索引列10-08、10-15節目及大堀めしべ企劃標題。這是節目資料，不是完整腳本或全員出鏡名單。',
      'ORICON所載日本モニター節目表，本輪直接查看10-08《AKBINGO!》記錄為NTV 24:59–25:29；保留節目表原格式，不把排程當實際收視或逐戶可收。此頁只放在本設計的補充來源註，不新增中央source/claim。',
      'J-CAST 2019年沿革回顧本輪直接重開：把《AKBINGO!》置於2008年10月，稱初期為關東地方節目、之後擴展；這是回顧媒體說法，不提供逐台、逐縣擴播日期。',
      '2008-10-07一位電視觀察博客作者的搜尋索引摘錄稱其在關西節目表找不到《AKBINGO!》，並說連結中的CTV表似列10-07開始；原頁本輪仍cache miss，CTV表未取得。只能以一位作者的當時查表記錄作低層級線索。',
    ],
    supplemental_reference_not_ingested: { title: 'ORICON / Nippon Monitor television listings', url: 'https://www.oricon.co.jp/prof/385015/tv/p/58/', observation: 'The page lists 2008-10-01, 10-08 and 10-15 NTV entries and the 10-08 slot as 24:59–25:29; this is a programme-listing observation, not a recovered as-run record. It was not added to the canonical R15 source ledger in H808.' },
    unknown: [
      '各縣／各家戶的實際頻道覆蓋、收視率、節目是否按表播出及逐台首次播映日期。',
      '2008年10月01、08、15各集完整出演者與完整播出內容；只有官方索引所列企劃標題可用。',
      '關西「沒有播出」與中京CTV「10月7日開始」的實際狀況；目前原文、CTV節目表及as-run均未取得。',
      '玩家有沒有電視／錄影設備、當晚是否收看、是否已是粉絲，或是否因《AKBINGO!》而入坑。',
    ],
    evidence_boundary: '劇集日期與企劃只按NTV檔案描述；「關東地方起步、後來擴展」只歸屬J-CAST回顧。blog所見地方差異不當作地區事實。收看、睡眠、課業、輪班、家庭電視權限和興趣變化均屬COMPOSITE_FICTION/GAME_ASSUMPTION。',
  },
  proposed_state_keys: ['akb_interest', 'first_contact_year', 'residence_region', 'local_media_access_confidence', 'household_tv_access', 'school_schedule', 'shift_schedule', 'care_schedule', 'sleep_need', 'media_memories'],
  trigger_model: {
    anchor_event_date: '2008-10-08',
    official_archive_dates: ['2008-10-01', '2008-10-08', '2008-10-15'],
    media_listing_slot: { date_label: '2008-10-08', time_label: '24:59–25:29 JST', source_url: 'https://www.oricon.co.jp/prof/385015/tv/p/58/', status: 'supplemental listing observation; no independent as-run evidence' },
    regional_evidence: 'J-CAST retrospective says Kanto-local initially and later expanded; one contemporaneous blog search excerpt reports a Kansai listing search and a linked CTV schedule. Neither is a complete affiliate/prefecture map.',
    access_rule: 'Ask the fictional player media-access layer whether local reception is known, unavailable, or uncertain. Never infer reception from prefecture alone using this evidence.',
    time_rule: 'Late-night listing can conflict with school/work, sleep, shifts and household television use. The player may watch, record only if that capability is already in the world model, seek an authorized later recap if available, or skip. Recording is not asserted by history.',
    discovery_rule: 'The player may first meet AKB via this programme, already follow the group, hear about it from a household/friend, or discover the archive later. No one is assumed to have been a fan in 2008.',
  },
  graph: { start: 'NOTICE', nodes: {
    NOTICE: { line_id: 'H808_NOTICE', choices: [
      { id: 'see_listing', text_id: 'H808_CHOICE_LISTING', to: 'ACCESS', condition: 'player plausibly encounters an October 2008 programme listing' },
      { id: 'hear_about_it', text_id: 'H808_CHOICE_WORD_OF_MOUTH', to: 'ACCESS', condition: 'fictional household member or friend mentions the show; no real-person dialogue is implied' },
      { id: 'find_archive_later', text_id: 'H808_CHOICE_LATER', to: 'LATER', condition: 'first discovery occurs years after the listed broadcasts' },
      { id: 'ignore', text_id: 'H808_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    ACCESS: { line_id: 'H808_ACCESS', choices: [
      { id: 'known_available', text_id: 'H808_CHOICE_ACCESS_YES', to: 'TIME', condition: 'game world already knows the household can receive this local station' },
      { id: 'known_unavailable', text_id: 'H808_CHOICE_ACCESS_NO', to: 'NO_ACCESS', condition: 'game world already knows reception is unavailable' },
      { id: 'regional_uncertain', text_id: 'H808_CHOICE_ACCESS_UNKNOWN', to: 'UNCERTAIN', condition: 'historical or fictional reception status is unknown' },
    ] },
    TIME: { line_id: 'H808_TIME', choices: [
      { id: 'late_slot_possible', text_id: 'H808_CHOICE_WATCH', to: 'WATCH', condition: 'player chooses to stay up and sleep/household conditions allow' },
      { id: 'obligation_conflict', text_id: 'H808_CHOICE_CONFLICT', to: 'CONFLICT', condition: 'school, shift, care, sleep or household use conflicts with the late slot' },
      { id: 'skip', text_id: 'H808_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    CONFLICT: { line_id: 'H808_CONFLICT', choices: [
      { id: 'change_schedule', text_id: 'H808_CHOICE_ADJUST', to: 'WATCH', condition: 'a safe and feasible schedule adjustment is available in the game state' },
      { id: 'look_for_recap_if_available', text_id: 'H808_CHOICE_LATER', to: 'LATER', condition: 'player prefers to keep sleep/work/care routine and a later recap is available in the fictional media context' },
      { id: 'keep_routine', text_id: 'H808_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    WATCH: { line_id: 'H808_WATCH', choices: [
      { id: 'remember_program_project', text_id: 'H808_CHOICE_MEMORY', to: 'MEMORY', condition: 'viewer notices or remembers the official listed project title' },
      { id: 'watch_without_kept_memory', text_id: 'H808_CHOICE_PASS', to: 'PASS', condition: 'viewer watches casually without changing long-term interest' },
    ] },
    MEMORY: { line_id: 'H808_MEMORY', choices: [
      { id: 'follow_next_episode_if_known', text_id: 'H808_CHOICE_FOLLOW', to: 'FOLLOW', condition: 'player later notices another official archive-listed episode' },
      { id: 'remember_only', text_id: 'H808_CHOICE_PASS', to: 'PASS', condition: 'always' },
    ] },
    FOLLOW: { line_id: 'H808_FOLLOW', end: true, outcome_class: 'fictional recurring-media-interest memory; official archive lists programme topics, player response is fictional' },
    UNCERTAIN: { line_id: 'H808_UNCERTAIN', choices: [
      { id: 'wait_for_verified_local_information', text_id: 'H808_CHOICE_LATER', to: 'LATER', condition: 'player hears a later schedule report without treating one fan observation as a full region map' },
      { id: 'do_other_things', text_id: 'H808_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    NO_ACCESS: { line_id: 'H808_NO_ACCESS', choices: [
      { id: 'later_recap_if_available', text_id: 'H808_CHOICE_LATER', to: 'LATER', condition: 'a later authorized recap or media contact exists in the fictional world' },
      { id: 'move_on', text_id: 'H808_CHOICE_SKIP', to: 'SKIP', condition: 'always' },
    ] },
    LATER: { line_id: 'H808_LATER', end: true, outcome_class: 'fictional delayed discovery; no retroactive claim that the player watched the original broadcast' },
    PASS: { line_id: 'H808_PASS', end: true, outcome_class: 'watched or encountered without a required interest increase' },
    SKIP: { line_id: 'H808_SKIP', end: true, outcome_class: 'no penalty; future contact remains possible' },
  } },
  localization: { locale: 'zh-Hant', strings: {
    H808_NOTICE: '十月的節目表出現《AKBINGO!》。你可能已經認識AKB48，也可能第一次把這個名字和深夜綜藝放在一起。',
    H808_ACCESS: '先看遊戲已知的家中收視狀態。回顧資料只說節目初期以關東地方播出、其後擴展；一篇同期博客的查表記述不足以證明整個關西收不到或中京一定播出。',
    H808_TIME: 'ORICON所載節目表把10月8日一集排在24:59至25:29。這個時段可能撞上翌日上課、輪班、照顧或睡眠；你可以看、調整可行安排，亦可以略過。',
    H808_CONFLICT: '夜更剛下班、明早要上課，或者家人已安排使用電視。若有安全而可行的調整，你再考慮；否則保留休息或責任，不會失去粉絲資格。',
    H808_WATCH: '日本テレビ檔案記下《AKBINGO!》的節目企劃，也有「最高齢アイドル 大堀めしべ25歳 ソロ・デビューへの道」這個公開企劃標題。這次觀看是你的玩家經歷，不等於你知道全部出演者或完整內容。',
    H808_MEMORY: '你記住的可以只是《AKBINGO!》這個節目名，或者官方檔案列出的企劃標題。節目呈現不替任何真人的私下性格作結論。',
    H808_FOLLOW: '之後你又在節目表看到新的AKB企劃。若興趣因此慢慢增加，這是遊戲中由多次接觸形成的玩家變化，不是一次收視便保證入坑。',
    H808_UNCERTAIN: '手上的地方節目表資料不足以判定你能否收看。你可等可靠消息、找其他入口，或者先忙自己的生活；這份不確定不會被當成拒絕AKB。',
    H808_NO_ACCESS: '目前世界資料顯示你家收不到這個地方頻道。只有在遊戲中確實存在後續媒體入口時才可延後接觸，不會自動補成你看過原播。',
    H808_LATER: '多年後你才從節目檔案、朋友整理或可取得的回顧認識這段節目史。你可以把它記成一次新發現，無須改寫成當年已經追看。',
    H808_PASS: '你看過節目，但今次沒有留下特別的AKB記憶；日後仍可能由歌曲、校園話題或另一個節目重新留意。',
    H808_SKIP: '你把節目留在節目表上，先處理眼前的生活。沒有扣分、失眠獎勵，也沒有錯過唯一一次入坑機會。',
    H808_CHOICE_LISTING: '看看節目表', H808_CHOICE_WORD_OF_MOUTH: '聽朋友提起', H808_CHOICE_LATER: '留待之後再找',
    H808_CHOICE_SKIP: '今次略過', H808_CHOICE_ACCESS_YES: '家中確認收得到', H808_CHOICE_ACCESS_NO: '已知收不到',
    H808_CHOICE_ACCESS_UNKNOWN: '所在地收視未明', H808_CHOICE_WATCH: '按生活狀況收看', H808_CHOICE_CONFLICT: '時間撞上日常責任',
    H808_CHOICE_ADJUST: '安排可行時間', H808_CHOICE_MEMORY: '記住這個企劃', H808_CHOICE_PASS: '看過但沒有留下紀錄',
    H808_CHOICE_FOLLOW: '之後再留意節目',
  } },
  design_limits: [
    'ORICON/Nippon Monitor page is a supplemental schedule reference not ingested into canonical R15 sources; exact listed slot is not an independently confirmed as-run.',
    'J-CAST retrospective is attributed for its broad Kanto-local-to-expanded description; do not turn it into a prefecture or affiliate coverage table.',
    'The 2008-10-07 fan blog is still search-index-only and the linked CTV schedule was not retrieved; never use it as proof of Kansai unavailability or Chukyo transmission.',
    'Do not infer the full cast or a separate member-year event for each repeated 大堀めしべ project listing.',
    'All work/school/sleep/access/interest branches are fictional player conditions. No real member dialogue, private feelings, or spend/health reward is invented.',
    'This graph is design-only and not connected to runtime, saves, replay, UI or playable event content.',
  ],
  data_delta: { sources_added: 0, claims_added: 0, central_events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, acceptance_rows_added: 0, playable_events_added: 0, runtime_changed: false },
};
writeJson(jsonPath, graph);

const report = `# H808｜《AKBINGO!》深夜時段與地域收視遭遇設計草案\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH807基線：6,319 member-event rows、1,377已知member-year；最低／偏好assignment gap 1,509／2,956；研究驗收矩陣619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime。H808沿用既有2008-10-08事件及AKB15-S367/S368/S369/S1528、C358–C361/C1558，不新增史實source、claim、event、member row、人年、acceptance或playable row。新建12節點設計稿，含地區可達性未知、深夜時間衝突、初次接觸、延後接觸及略過路徑；runtime未改。\n\nR15本輪待執行；通過結果、舊check逐項差異及新失敗數待validator／finalizer回填。整體完成百分比仍為null：人年完整分母與unique event-family need均未知。\n\n## 可直接核對的資料與來源層級\n\n- **NTV官方單集頁 AKB15-S367：**2008-10-01檔案列有「AKB48のフリー百科事典! Akepedia―エケペディア」及「最高齢アイドル 大堀めしべ25歳 ソロ・デビューへの道」等企劃標題。本輪直接重開；這不代表完整節目逐字稿或出演名單。\n- **NTV官方十月索引 AKB15-S368：**列出10月8日及15日節目條目，並列大堀めしべ公開企劃。本輪直接重開；重複出現的企劃仍視為同一持續話題線索，不機械拆成多個個人事件。\n- **J-CAST回顧 AKB15-S369：**本輪直接重開的2019回顧將《AKBINGO!》放在2008年10月，概括為初期關東地方播出、其後擴展；沒有逐台逐縣的開始日期。\n- **ORICON／日本モニター節目表補充觀察：**[頁面](https://www.oricon.co.jp/prof/385015/tv/p/58/)列10月8日NTV時段24:59–25:29。此補充頁沒有匯入canonical R15 source table，該時間只當排程標記，非as-run或逐戶收視證明。\n- **同期地域博客 AKB15-S1528：**索引片段歸於2008-10-07作者一次查表；稱關西列表未見該節目，並轉述CTV節目表似列10月7日開始。原頁本輪仍cache miss、CTV表未取得；此內容只能當單一作者的低層級觀察。\n\n## 玩家遭遇設計（COMPOSITE_FICTION／GAME_ASSUMPTION）\n\n1. 玩家可能本來已是AKB粉絲、剛看見節目表、由朋友／家庭提起，或多年後才在檔案遇見。\n2. 若遊戲地區模型已有可靠的地方媒體狀態，才按已知收視／不可收／未知處理；地名本身不推導頻道覆蓋。尤其不能把一篇博客寫成整個關西都不能收、或中京必定實播。\n3. 晚間24:59–25:29的節目表時間會令學生、輪班工作者、照顧家人者及重視睡眠的玩家作不同選擇。看、在安全可行時調整、延後找資料和略過都保留；不獎勵熬夜、不懲罰生活責任。\n4. 如玩家看見公開節目企劃，可記住節目名或企劃標題；不補全出演者、不寫真實成員對玩家對白，也不把媒體人設推成私人性格。興趣提升只可作遊戲假設，並由長期接觸形成。\n5. 延後發現不會倒填成玩家在2008年看過首播；沒有接觸或沒有印象亦可自然合流。\n\n## 驗收與限制\n\n- 12個graph nodes；節點分支引用有效、所有節點可由入口抵達、無循環；只使用既有central event與既有source/claim IDs。\n- 本輪來源重開：NTV episode頁、NTV月份索引及J-CAST回顧成功；同期地域博客直接重開仍cache miss。未新增或更改canonical來源／claim／事件／人年資料列，只更新原有source的重查狀態。\n- ORICON節目表為設計稿補充連結，不新增中央source列；日本モニター頁時段與其他媒體的地方敘述不合併為一張覆蓋地圖。\n- Runtime、save/replay、UI及playable event未改未測；本稿不增加驗收矩陣已完成項。\n\n## 下一入口\n\n依同一「先估必納事件、再限候選池」原則，挑一項2008年必納的歌曲／綜藝話題，先查existing event與成員owner重複，再只補能明確減少未知缺口的來源和覆蓋。\n`;
writeText(docPath, report);
writeText(qaPath, `# H808 QA｜《AKBINGO!》地域／深夜遭遇設計草案\n\n- 類型：研究及敘事設計；不是runtime、可玩事件或玩法驗收。\n- 重用既有事件：\u0060akb-2008-akbingo-regional-broadcast-access-note\u0060；來源AKB15-S367/S368/S369/S1528，既有claims C358–C361/C1558；沒有member-event owners。\n- 本輪成功重開NTV 2008-10-01 episode archive、NTV October archive、J-CAST retrospective；同期region blog重開仍cache miss。ORICON/Nippon Monitor為設計稿外部補充節目表頁，未新增canonical來源列。\n- 地方界線：J-CAST概述初期關東地方、其後擴展；單一blog索引提及關西查表及CTV排程，不能推論prefecture／affiliate coverage或實際播出。\n- 史料範圍：只用官方公開企劃標題；沒有完整出演名單、as-run、收視率或家戶收訊資料。\n- 玩家分支：首次接觸／已入坑／事後發現；已知收視／無法收視／未知；深夜時段受課業、輪班、照顧、家庭電視安排影響，可觀看、可行地調整、延後或略過。\n- 資料差量：0 new source／claim／central event／member-event／member-year／acceptance／playable event；canonical sources只更新3次成功重查及1次cache-miss重試metadata。\n- R15：待執行，僅可使用\u0060node scripts/validate-r15-research.mjs\u0060；對照H807 snapshot。\n- Runtime/save/replay/UI/build/game/browser：未改、未測。研究設計不得當作已實玩。\n`);

matrix.research_design_notes.unshift({ id: 'H808', as_of: '2026-11-26', title: '2008《AKBINGO!》深夜收視與地域消息遭遇設計稿', status: 'design_only_not_playable', artifact: docPath, machine_graph: jsonPath, existing_event_id: event.id, sources: [...graph.existing_source_ids, ...graph.existing_claim_ids], sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false });
writeJson('config/qa/history-interaction-matrix.json', matrix);

const progressBlock = `<!-- H808-STATUS-BEGIN -->\n# H808｜《AKBINGO!》深夜時段／地域收視遭遇（設計研究）\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H807：6,319 member-event rows、1,377已知member-year、最低／偏好gap 1,509／2,956，R15 684/684分佈為496 PASS／188既有FAIL，matrix acceptance 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime → 重用2008-10-08既有event與5個既有claim/source，寫成12節點深夜收視／地域接觸草案，canonical歷史資料列新增0；NTV官方兩頁與J-CAST回顧重開成功、同期地域blog cache miss → R15待跑，預期差異待finalizer → 下一步查一項2008必納歌曲／綜藝話題，先對已有事件和owner去重。\n- **地區與時間：**不把一篇博客推成整個關西無播或中京必播；J-CAST只作「初期關東地方、其後擴展」回顧。ORICON節目表24:59–25:29只標為排程。\n- **玩家邏輯：**接觸年份可以不同；收視已知／未知／無法收看；深夜班表、課業、照顧、家庭電視及睡眠影響選擇。看、可行地調整、延後、略過皆可，不獎勵熬夜或消費。\n- **凍結：**growth-0.90.0／moments v79／members v43／schema1；research design only，runtime/save/replay/UI未改。完整人年分母、unique event-family need及整體完成率仍null。\n<!-- H808-STATUS-END -->\n\n`;
const taskBlock = `<!-- H808-TASKS-BEGIN -->\n# H808｜深夜電視／地域可達性遭遇\n\n- [x] 直接重開NTV單集與月索引、J-CAST沿革回顧；分清節目表、回顧說法、同期間博客索引。\n- [x] 嚴格限制地域推論：不從博客一則查表記述製作全縣／全台覆蓋表。\n- [x] 寫12節點首次／延後接觸、家庭收視狀態、深夜課業／輪班／照顧／睡眠與略過分支；0可玩事件、0 acceptance row。\n- [ ] 執行唯一允許的R15研究驗證器，對比H807全部舊status/reason tuples並封存證據。\n- [ ] 下一入口：對一項2008必納歌曲／綜藝事件檢查已有topics與owner，再開新缺口。\n<!-- H808-TASKS-END -->\n\n`;
const handoffBlock = `<!-- H808-HANDOFF-BEGIN -->\n## H808 handoff｜2008《AKBINGO!》地域／深夜入口\n\n- Baseline: H807 6,319 member-event rows / 1,377 known member-years / minimum-preferred gap 1,509 / 2,956; matrix 619/618, 0 full/71 partial/525 gap/26 reference-only/0 runtime; freeze growth0.90.0 / moments v79 / members v43 / schema1.\n- Existing event akb-2008-akbingo-regional-broadcast-access-note and sources/claims reused; no member owners. NTV official pages S367/S368 and J-CAST S369 reopened; S1528 fan blog direct open cache-missed again. ORICON/Nippon Monitor schedule is linked only from the design, not ingested centrally.\n- Created 12-node research-only graph; zero source/claim/event/member-event/member-year/acceptance/playable additions. No runtime change. Need run only node scripts/validate-r15-research.mjs, compare against H807 snapshot, update results and manifests.\n- Do not infer prefecture/affiliate carriage from a single blog listing. 24:59–25:29 is a programme listing, not as-run. Full cast/access unknown.\n- Next bounded task: deduplicate a 2008 must-cover music/variety fact against existing group events and owner topics before sourcing.\n<!-- H808-HANDOFF-END -->\n\n`;
const debugBlock = `<!-- H808-DEBUG-BEGIN -->\n## H808 debug｜地域媒體說法與深夜節目表\n\n- Directly reopened NTV episode page, NTV October archive, and J-CAST retrospective. The 2008 fan blog remains search-index-only; H808 logged the failed direct reopen without upgrading its evidence.\n- ORICON/Nippon Monitor page offers a supplemental 10/08 24:59–25:29 listing. It was intentionally not added to canonical R15 sources/claims; no as-run or viewer fact inferred.\n- H808 graph is research-design-only. R15 pending; run only the AGENTS-approved research validator; do not run build/game/browser/save/replay tests.\n<!-- H808-DEBUG-END -->\n\n`;
const readmeBlock = `<!-- H808-README-BEGIN -->\n### H808設計研究｜《AKBINGO!》地域／深夜收視入口\n\n把2008年官方節目檔案、節目表時間與一則同期地域查表線索，整理成「所在地收視已知／未知、深夜時間可否配合、初次或延後接觸」設計草案。單一博客不能代表整個關西或中京收視；沒有完整出演名單或as-run。graph未接runtime，沒有可玩事件；R15待驗證。見[H808研究稿](docs/research/akb-2008-akbingo-regional-encounter-design-h808.md)及[QA](docs/qa/h808-report.md)。\n<!-- H808-README-END -->\n\n`;
const sourceBlock = `<!-- H808-SOURCE-BEGIN -->\n## H808 reused-source crosswalk｜2008《AKBINGO!》播映及地域線索\n\n- AKB15-S367 [日本テレビ 2008-10-01 episode archive](https://www.ntv.co.jp/AKBINGO/oa/2008/10/01/) and AKB15-S368 [October archive index](https://www.ntv.co.jp/AKBINGO/oa/index_84.html): directly reopened 2026-11-26; metadata titles only, not full cast or as-run.\n- AKB15-S369 [J-CAST 2019 retrospective](https://www.j-cast.com/2019/10/01369034.html?=p2): directly reopened; broad initial Kanto-local/later expansion description, not affiliate-by-affiliate dates.\n- AKB15-S1528 [2008-10-07 contemporaneous blog index](https://route207.net/blog_tv/archives/548): direct open again returned cache miss; one author’s programme-listing observation only. Linked CTV table unretrieved.\n- Supplemental direct observation [ORICON/Nippon Monitor TV listing](https://www.oricon.co.jp/prof/385015/tv/p/58/): lists 2008-10-08 24:59–25:29; design-only reference, deliberately not added to canonical R15 ledger.\n- No new canonical source/claim/event/member/year record; graph is research-only, not playable.\n<!-- H808-SOURCE-END -->\n\n`;
insertBeforeOnce('PROGRESS.md', '<!-- H807-STATUS-BEGIN -->', progressBlock);
insertBeforeOnce('TASKS.md', '<!-- H807-TASKS-BEGIN -->', taskBlock);
insertBeforeOnce('CODEX_HANDOFF.md', '<!-- H807-HANDOFF-BEGIN -->', handoffBlock);
insertBeforeOnce('DEBUG_HANDOFF.md', '<!-- H807-DEBUG-BEGIN -->', debugBlock);
insertBeforeOnce('README.md', '<!-- H807-README-BEGIN -->', readmeBlock);
insertBeforeOnce('SOURCE_INVENTORY.md', '<!-- H807-SOURCE-BEGIN -->', sourceBlock);

const summary = readJson('output/r15-summary.json');
summary.h808_design = { status: 'design_only_not_playable', artifact: docPath, machine_graph: jsonPath, existing_event_id: event.id, sources_rechecked: 4, source_reopen_successes: 3, sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 0, member_year_rows_added: 0, playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false, r15_status: 'pending' };
writeJson('output/r15-summary.json', summary);

console.log(JSON.stringify({ id: 'H808', status: 'research_design_created_validation_pending', graph_nodes: Object.keys(graph.graph.nodes).length, source_reopens: { success: 3, cache_miss: 1 }, canonical_data_added: 0, matrix_acceptance_rows_added: 0, runtime_changed: false }, null, 2));
