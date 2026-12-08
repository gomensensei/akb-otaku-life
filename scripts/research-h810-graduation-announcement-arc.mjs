import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const today = '2026-11-26';
const readJson = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const writeJson = (p, v) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, JSON.stringify(v, null, 2) + '\n', 'utf8'); };
const writeText = (p, v) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, v, 'utf8'); };
const dataDir = 'data/research/2026-10-25-akb-milestones';
const announcementId = 'akb-2008-five-first-generation-members-graduation-announced';
const finalStageId = 'akb-2008-five-first-generation-members-nhk-hall-final-stage';
const topic = '2008-five-first-generation-members-graduation-arc';
const membersPath = dataDir + '/member-events.json';
const members = readJson(membersPath);
const events = readJson(dataDir + '/events.json');
const sources = readJson(dataDir + '/sources.json');
const announcement = events.find((x) => x.id === announcementId);
const finalStage = events.find((x) => x.id === finalStageId);
const source = sources.find((x) => x.id === 'AKB15-S338');
if (!announcement || !finalStage || !source || announcement.member_ids.length !== 5 || finalStage.member_ids.join('|') !== announcement.member_ids.join('|')) throw new Error('Expected paired, same-five-member announcement and final-stage records.');
if (members.some((x) => x.id.startsWith('akb15-member-h810-announce-'))) throw new Error('H810 owner rows already exist; refusing to overwrite.');
if (!readFileSync(resolve(root, 'PROGRESS.md'), 'utf8').includes('H809-STATUS-BEGIN')) throw new Error('Expected H809 progress anchor.');

const archivePaths = [membersPath, dataDir + '/sources.json', 'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs', 'output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md'];
const archiveDir = 'output/h810/prewrite-' + today;
const archiveFiles = archivePaths.map((path) => {
  const target = resolve(root, path);
  if (!existsSync(target)) throw new Error('Missing prewrite input: ' + path);
  const bytes = readFileSync(target);
  const backup = resolve(root, archiveDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backup), { recursive: true });
  copyFileSync(target, backup);
  return { path, archive_name: path.replaceAll('/', '__'), bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson(archiveDir + '/manifest.json', { id: 'H810-prewrite-manifest', created_at: today, file_count: archiveFiles.length, files: archiveFiles });

source.retrieved_at = today;
source.last_retrieval_attempt_at = today;
source.current_retrieval_status = 'directly_reopened_2026-11-26';
if (!source.observed_via.includes('H810 directly reopened')) source.observed_via += ' H810 directly reopened the complete official post on 2026-11-26. It identifies 成田梨紗、駒谷仁美、大江朝美、戸島花 and 中西里菜; states the last theater performance was planned for Oct 11 and AKB48 graduation was planned for the Nov 23 NHK Hall concert; and reproduces messages attributed to each member. These are public statements and planned dates, not proof of player awareness, attendance, private motives, or independent medical assessment.';
writeJson(dataDir + '/sources.json', sources);

const finalRows = members.filter((x) => x.related_event_id === finalStageId);
if (finalRows.length !== 5 || new Set(finalRows.map((x) => x.member_id)).size !== 5) throw new Error('Expected one existing final-stage owner per named member.');
const added = finalRows.map((old) => ({
  id: 'akb15-member-h810-announce-' + old.member_id.split(':')[1],
  generation: old.generation, cohort: old.cohort, member_id: old.member_id, member_name_ja: old.member_name_ja,
  event_date: '2008-10-06', announcement_date: '2008-10-06', known_since: '2008-10-06',
  kind: 'official_graduation_announcement_and_attributed_member_statement',
  topic_group: topic, related_event_id: announcementId, source_ids: ['AKB15-S338'], claim_ids: ['AKB15-C327', 'AKB15-C329'],
  verification_status: 'official announcement and member-attributed messages verified; supplementary non-credit stage link to the same 2008 graduation arc already counted at the later final-stage record',
  content_sensitivity: 'public_member_graduation_statement; any health wording remains attributed to the original public message',
  member_year_counted: false, research_target_tier: old.research_target_tier,
  playability: 'research_only; no runtime appearance, player awareness, attendance, or member-player conversation implemented',
  date_precision: 'Official blog JSON-LD publication date 2008-10-06; the five members had announced the plan at a Team A performance on the previous day; Oct 11 is a planned last-theater date, while Nov 23 is the separately documented AKB48 graduation concert.',
  scope_note: 'This announcement-stage link shares the existing five-person graduation topic_group with the later final-stage owner row and deliberately has member_year_counted=false. It adds no second topic credit. Player discovery, work or school conflict, travel, and attendance remain game assumptions. Do not treat planned Oct 11 as a verified completed performance.',
}));
members.push(...added);
writeJson(membersPath, members);

const graph = {
  schema: 'akb-encounter-design-draft-v1', id: 'H810', as_of: today,
  title: '2008 五位一期生宣布畢業：消息先到，告別場還有一段距離',
  status: 'design_only_not_runtime_or_playable', existing_event_id: announcementId, followup_event_id: finalStageId,
  existing_source_ids: ['AKB15-S338', 'AKB15-S339', 'AKB15-S340', 'AKB15-S341', 'AKB15-S342', 'AKB15-S569'],
  existing_claim_ids: ['AKB15-C327', 'AKB15-C329', 'AKB15-C328', 'AKB15-C330', 'AKB15-C331', 'AKB15-C332', 'AKB15-C559'],
  source_scope: {
    verified: [
      '官方博客於2008-10-06發布五人畢業消息，稱她們前一日於Team A公演宣布安排。',
      '公告把10月11日寫作預定最後劇場公演，並把11月23日NHK Hall演唱會寫作AKB48畢業日期；兩個日期及階段不可混為一談。',
      '同一頁刊出五位成員各自署名／歸屬的公開訊息；中西里菜的腰部狀況只依本人訊息歸屬，不外推診斷。',
      '後續既有資料另記錄五人於2008-11-23 NHK Hall最終舞台及畢業；玩家到場與否未知。',
    ],
    unknown: [
      '個別玩家何時從何處得知公告；玩家入坑時間、推し與實際情緒。',
      '玩家能否取得或負擔11月23日入場安排；各取得路徑對特定玩家是否可用。',
      '公告所述10月11日預定千秋樂是否按原定方式完成；不以預定日代替as-run證據。',
      '成員私人動機、健康診斷、私下感受或對個別粉絲的回應。',
    ],
    evidence_boundary: '官方公告與成員公開自述是固定世界資料；玩家接觸路徑、記憶、選擇和情緒是COMPOSITE_FICTION/GAME_ASSUMPTION。不得替真實成員添加對白或私人感情。',
  },
  target_member_ids: announcement.member_ids, shared_topic_group: topic,
  proposed_state_keys: ['akb_interest', 'member_interest', 'discovery_channel', 'memory_log', 'school_schedule', 'work_schedule', 'care_schedule', 'residence_region', 'travel_time', 'disposable_budget', 'media_access', 'privacy_respect'],
  trigger_model: {
    historical_anchor: '2008-10-06',
    eligible_when: 'player is alive in the simulation timeline; knowledge may be reached through available notice, news, friend discussion, or later archive; never assume every player is already a fan',
    life_constraints: 'Life stage can shape access and language; household rules, school, shifts, care, distance, money, rest and health decide feasible actions. Identity does not lock the player to a script.',
    no_trigger_paths: ['not yet interested', 'notice not encountered', 'player opts out', 'player focused on unrelated life events'],
    topic_deduplication: 'Oct 6 announcement and Nov 23 final stage are two timeline beats in one five-person graduation topic_group. Announcement owner rows are supplementary and member_year_counted=false.',
    followup_rule: 'Attendance is fictional only where the simulation separately supplies a feasible access route. Otherwise the player may follow later reporting or move on. Do not invent ticket odds.',
  },
  graph: { start: 'NOTICE', nodes: {
    NOTICE: { line_id: 'H810_NOTICE', choices: [
      { id: 'open_notice', text_id: 'H810_OPEN', to: 'READ', condition: 'player encounters a dated notice or friend mentions it; AKB interest affects attention but does not guarantee exposure' },
      { id: 'miss_notice', text_id: 'H810_MISS', to: 'LATER', condition: 'always; player may not see the news at the time' },
    ] },
    READ: { line_id: 'H810_READ', choices: [
      { id: 'read_public_messages', text_id: 'H810_READ_MESSAGES', to: 'REFLECT', condition: 'player chooses to read the official announcement and attributed messages' },
      { id: 'close_without_reading', text_id: 'H810_CLOSE', to: 'LATER', condition: 'player is busy, not ready, or prefers not to follow graduation news' },
    ] },
    REFLECT: { line_id: 'H810_REFLECT', choices: [
      { id: 'keep_private_memory', text_id: 'H810_KEEP', to: 'PLAN', condition: 'record own impression without claiming to know private motives' },
      { id: 'talk_with_friends', text_id: 'H810_TALK', to: 'PLAN', condition: 'discuss public news with friends; reactions are fictional individual viewpoints' },
      { id: 'avoid_speculation', text_id: 'H810_BOUNDARY', to: 'PLAN', condition: 'focus on stated dates and avoid unsupported speculation' },
    ] },
    PLAN: { line_id: 'H810_PLAN', choices: [
      { id: 'check_final_date', text_id: 'H810_CHECK', to: 'ACCESS', condition: 'player considers the separately announced Nov 23 NHK Hall event' },
      { id: 'stay_with_daily_life', text_id: 'H810_LIFE', to: 'MEMORY', condition: 'schedule, care, health, distance, budget or preference makes follow-up infeasible or unwanted' },
    ] },
    ACCESS: { line_id: 'H810_ACCESS', choices: [
      { id: 'route_exists', text_id: 'H810_ROUTE', to: 'ATTEMPT', condition: 'simulation has an explicitly modeled feasible access path; no real ticket odds inferred' },
      { id: 'no_route_or_unknown', text_id: 'H810_NO_ROUTE', to: 'LATER', condition: 'access route is unavailable, unknown, unaffordable, or conflicts with obligations' },
      { id: 'prefer_not_to_go', text_id: 'H810_LIFE', to: 'MEMORY', condition: 'player chooses not to attend' },
    ] },
    ATTEMPT: { line_id: 'H810_ATTEMPT', choices: [
      { id: 'feasible_trip', text_id: 'H810_GO', to: 'ATTEND', condition: 'valid modeled admission route, transport, schedule and funds' },
      { id: 'life_conflict', text_id: 'H810_NO_GO', to: 'LATER', condition: 'shift, class, care, health, travel or household constraint prevents the trip' },
    ] },
    ATTEND: { line_id: 'H810_ATTEND', end: true, outcome_class: 'fictional attendance branch with modeled valid access; no claim that a particular fan attended or saw a named member' },
    LATER: { line_id: 'H810_LATER', choices: [
      { id: 'catch_up_later', text_id: 'H810_CATCH_UP', to: 'MEMORY', condition: 'player encounters announcement or retrospective later; knowledge updates without retroactive attendance' },
      { id: 'let_news_pass', text_id: 'H810_MOVE_ON', to: 'MEMORY', condition: 'player declines further coverage and continues other interests' },
    ] },
    MEMORY: { line_id: 'H810_MEMORY', end: true, outcome_class: 'personal memory may carry into later re-entry; no spending, sleeplessness, grief intensity, or member affection is a success metric' },
  } },
  accounting: {
    data_delta: { sources: 0, claims: 0, events: 0, member_event_rows: 5, member_event_topic_credits: 0, member_years: 0, playable_events: 0, acceptance_rows: 0, runtime_changed: false, save_schema_changed: false },
    coverage_note: 'Five supplementary official-announcement owner links connect the opening beat to the already counted final-stage topic. All have member_year_counted=false; the unique topic gap and year count are unchanged.',
  },
};
writeJson(dataDir + '/akb-2008-graduation-announcement-arc-design-h810.json', graph);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
if (matrix.research_design_notes.some((x) => x.id === 'H810')) throw new Error('H810 matrix note already exists.');
matrix.research_design_notes.push({
  id: 'H810', as_of: today, title: graph.title, status: 'design_only_not_playable',
  artifact: 'docs/research/akb-2008-graduation-announcement-arc-design-h810.md',
  machine_graph: dataDir + '/akb-2008-graduation-announcement-arc-design-h810.json',
  existing_event_id: announcementId, followup_event_id: finalStageId, sources: graph.existing_source_ids,
  sources_added: 0, claims_added: 0, events_added: 0, member_event_rows_added: 5, member_year_rows_added: 0,
  topic_credit_rows_added: 0, playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false,
});
writeJson(matrixPath, matrix);

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = readFileSync(resolve(root, validatorPath), 'utf8');
const countNeedle = 'rows.length === 6319';
const countOccurrences = validator.split(countNeedle).length - 1;
if (countOccurrences !== 4) throw new Error('Expected four H806-H809 owner-count ancestry checks; found ' + countOccurrences);
validator = validator.replaceAll(countNeedle, "rows.filter((x) => !x.id.startsWith('akb15-member-h810-announce-')).length === 6319");
const validatorAnchor = "  check('H809 keeps the Oogoe Diamond handshake purchase plan source-bounded and non-playable', () => {";
const validatorBlock = [
"  check('H810 links the five-member graduation announcement to the existing shared arc without duplicate topic credit', () => {",
"    const sources = readCurrent('data/research/2026-10-25-akb-milestones/sources.json');",
"    const events = readCurrent('data/research/2026-10-25-akb-milestones/events.json');",
"    const rows = readCurrent('data/research/2026-10-25-akb-milestones/member-events.json');",
"    const matrix = readCurrent('config/qa/history-interaction-matrix.json');",
"    const design = readCurrent('data/research/2026-10-25-akb-milestones/akb-2008-graduation-announcement-arc-design-h810.json');",
"    const announcement = events.find((x) => x.id === 'akb-2008-five-first-generation-members-graduation-announced');",
"    const finalStage = events.find((x) => x.id === 'akb-2008-five-first-generation-members-nhk-hall-final-stage');",
"    const source = sources.find((x) => x.id === 'AKB15-S338');",
"    const added = rows.filter((x) => x.id.startsWith('akb15-member-h810-announce-'));",
"    const finalRows = rows.filter((x) => x.related_event_id === finalStage?.id);",
"    const note = matrix.research_design_notes?.find((x) => x.id === 'H810');",
"    const nodeIds = Object.keys(design.graph?.nodes ?? {});",
"    const nodeSet = new Set(nodeIds);",
"    const edgesValid = nodeIds.every((id) => (design.graph.nodes[id].choices ?? []).every((x) => nodeSet.has(x.to)));",
"    const reachable = new Set([design.graph.start]);",
"    let changed = true;",
"    while (changed) { changed = false; for (const id of [...reachable]) for (const edge of design.graph.nodes[id]?.choices ?? []) if (!reachable.has(edge.to)) { reachable.add(edge.to); changed = true; } }",
"    const sourceAndClaims = added.every((x) => x.source_ids.includes('AKB15-S338') && ['AKB15-C327','AKB15-C329'].every((id) => x.claim_ids.includes(id)));",
"    requireValue(design.id === 'H810' && design.status === 'design_only_not_runtime_or_playable' && nodeIds.length === 9 && nodeSet.has(design.graph?.start) && edgesValid && reachable.size === 9, 'H810 graph must be a reachable nine-node design draft.');",
"    requireValue(announcement?.event_date === '2008-10-06' && finalStage?.event_date === '2008-11-23' && announcement.member_ids.length === 5 && announcement.member_ids.join('|') === finalStage.member_ids.join('|') && source?.retrieved_at === '2026-11-26' && source?.last_retrieval_attempt_at === '2026-11-26' && source?.current_retrieval_status === 'directly_reopened_2026-11-26', 'H810 must preserve the source-confirmed five-person announcement and later final-stage timeline.');",
"    requireValue(added.length === 5 && new Set(added.map((x) => x.member_id)).size === 5 && finalRows.length === 5 && added.every((x) => announcement.member_ids.includes(x.member_id) && x.related_event_id === announcement.id && x.topic_group === '2008-five-first-generation-members-graduation-arc' && x.member_year_counted === false) && sourceAndClaims, 'H810 must link each named person once as a non-credit announcement beat in the same shared graduation topic.');",
"    requireValue(rows.length === 6324 && note?.member_event_rows_added === 5 && note?.topic_credit_rows_added === 0 && note?.playable_events_added === 0 && note?.acceptance_rows_added === 0 && note?.runtime_verified === false && matrix.counts.rows === 619 && matrix.counts.checks === 618 && design.accounting.data_delta.member_event_topic_credits === 0 && design.accounting.data_delta.runtime_changed === false, 'H810 must add five owner links without topic credits, acceptance changes or runtime integration.');",
"  });",
].join('\n');
if (validator.split(validatorAnchor).length !== 2) throw new Error('Expected one H809 validator insertion anchor.');
writeFileSync(resolve(root, validatorPath), validator.replace(validatorAnchor, validatorBlock + '\n' + validatorAnchor), 'utf8');

writeText('docs/research/akb-2008-graduation-announcement-arc-design-h810.md',
  '# H810｜五位一期生宣布畢業：公告與告別舞台之間\n\n' +
  '## 事實錨點\n\n' +
  'AKB48 Official Blog 於 2008-10-06 發布公告，稱五位成員前一日於 Team A 公演公布安排：10-11 是預定最後劇場公演，11-23 則是 AKB48 畢業場。頁面附上五位成員各自公開訊息。中西里菜關於腰部狀況的說法只按本人公開文字歸屬，不外推診斷；其他人的夢想、舞台／DVD計劃及轉折理由亦只按官方刊出的訊息轉述。[官方公告](https://ameblo.jp/akihabara48/entry-10148058474.html)\n\n' +
  '既有資料另以來源記錄 11-23 NHK Hall 最終舞台。10-06 公告、10-11 預定千秋樂、11-23 畢業舞台須保持為不同時間點。事件順序是史實，玩家是否知道、如何反應及能否入場是模擬分支。\n\n' +
  '## 可做成的遭遇\n\n' +
  '- 對已入坑玩家，公告可能令熟悉的劇場日常突然帶上倒數意味；對剛入坑者，它可能是認識早期成員的第一個入口；未接觸新聞的人則可在回顧時才知道。\n' +
  '- 玩家可細讀五段公開自述、只記住日期、找朋友談、把感受留作日記、避免揣測私人動機、考慮告別場，或繼續原有生活。\n' +
  '- 年齡／生活階段、所在地、課業、輪班、照顧、收入、健康、媒體接觸及交通共同決定可行選項；身份只改變條件，不鎖定悲傷、消費或出席腳本。\n' +
  '- 未能赴會、選擇不去、沒有遇到公告、之後才補看都能形成合理記憶；真實成員不會對玩家作未有來源支持的私人回應。\n\n' +
  '## 成員連結與去重\n\n' +
  '本輪在公告事件下新增五條 member-events 關聯列，五人與 11-23 最終舞台相同，沿用 2008-five-first-generation-members-graduation-arc。公告列 member_year_counted=false：它只補時間線與來源關聯，不另增每人年度題材數。因此 owner rows +5、unique topic credits +0、已知 member-years 不變，目標差額不縮小。\n\n' +
  '## 實作界線\n\nH810 是研究／事件設計稿，不是可玩內容。沒有 runtime、UI、save、replay 或 acceptance 改動。接入遊戲前仍要把條件圖映射至現有事件引擎，並驗證已入坑／新飯／未接觸消息三種路徑與資料存檔相容。\n');
writeText('docs/qa/h810-report.md',
  '# H810 QA｜公告階段成員關聯\n\n' +
  '- 歷史來源：AKB48官方博客S338於2026-11-26直接重開；記錄五人、10-11預定最後劇場公演、11-23畢業場與本人公開訊息。\n' +
  '- 關聯資料：新增5條公告階段owner links，皆沿用既有五人畢業topic_group並標記不計新topic；既有11-23最終舞台owner rows保留。\n' +
  '- 事件覆蓋：unique member-year topic credits +0；known member-years、最低／偏好gap、來源數、claim數及中央event數不變。\n' +
  '- 狀態：9節點 research design only；0 playable event／0 acceptance row／runtime false。\n' +
  '- 唯一允許驗證：node scripts/validate-r15-research.mjs。預期新增H810一項PASS，祖先H809 tuples不變；既有失敗保持原狀。\n' +
  '- 不外推：玩家入場、10-11實際演出、抽票機率、私人動機／醫療診斷、真人對粉絲的私下回應。\n');

console.log(JSON.stringify({ id: 'H810', archived_files: archiveFiles.length, announcement_links_added: added.length, unique_topic_credits_added: 0, member_years_added: 0, runtime_changed: false }, null, 2));
