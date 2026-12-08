import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const batch = 'H802';
const date = '2026-11-26';
const dataRoot = 'data/research/2026-10-25-akb-milestones/';
const chronologyRoot = 'data/research/2026-10-25-member-chronology/';
const sourcesPath = dataRoot + 'sources.json';
const claimsPath = dataRoot + 'claims.json';
const eventsPath = dataRoot + 'events.json';
const memberEventsPath = dataRoot + 'member-events.json';
const coveragePath = chronologyRoot + 'member-year-coverage.json';
const priorBudgetPath = chronologyRoot + 'member-year-priority-budget-h801.json';
const ownerPath = chronologyRoot + 'member-year-owner-credit-h802.json';
const budgetPath = chronologyRoot + 'member-year-priority-budget-h802.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const eventId = 'akb-2007-boku-no-taiyou-release-handshake-advance-schedule-2007-08-07-12';
const topic = 'akb_2007_boku_no_taiyou_release_handshake_scheduled_roster_shared_topic';
const sourceIds = ['AKB15-S2361', 'AKB15-S2362', 'AKB15-S2363', 'AKB15-S2364'];
const claimIds = ['AKB15-C2356', 'AKB15-C2357', 'AKB15-C2358', 'AKB15-C2359'];
const outRoot = 'output/h802';
const preRoot = outRoot + '/prewrite-2026-11-26';
const touched = [
  'scripts/research-h802-boku-no-taiyou-handshake-crosswalk.mjs', validatorPath,
  sourcesPath, claimsPath, eventsPath, memberEventsPath, coveragePath, priorBudgetPath, matrixPath, summaryPath,
  'output/r15/research-validation.json', 'output/h801/r15-current-after-h801.json',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  'output/h801/postwrite-2026-11-26/manifest.json',
];

fs.mkdirSync(path.join(root, preRoot), { recursive: true });
const preManifestPath = preRoot + '/manifest.json';
if (!fs.existsSync(path.join(root, preManifestPath))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: sha(file) });
  }
  write(preManifestPath, { id: 'H802-prewrite', created_at: date, file_count: files.length, files });
} else {
  const pre = read(preManifestPath);
  assert(pre.id === 'H802-prewrite', 'Unexpected H802 prewrite manifest exists.');
  for (const item of pre.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && fs.statSync(archived).size === item.bytes && sha(archived) === item.sha256,
      'H802 prewrite SHA mismatch: ' + item.path);
  }
}

const sources = read(sourcesPath);
const claims = read(claimsPath);
const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const coverage = read(coveragePath);
const budget = read(priorBudgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
assert(budget.id === 'H801' && budget.known_member_year_rows.total_rows === 1377 &&
  budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1537 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 2985,
  'H801 owner-budget baseline changed; stop and inspect before applying H802.');
assert(summary.latest_research_batch === 'H801' && summary.latest_research_batch_counts?.member_event_rows_added === 32 &&
  matrix.research_budget_checkpoints.length === 58 && !matrix.research_budget_checkpoints.some((x) => x.id === batch),
  'H802 baseline or checkpoint has already changed.');
assert(coverage.counts.known_verified_member_year_records === 1377 && coverage.counts.verified_member_year_denominator === null,
  'H802 expected the H801 known-row count and unknown full denominator.');
assert(!events.some((x) => x.id === eventId) && !memberEvents.some((x) => x.topic_group === topic) &&
  !sources.some((x) => sourceIds.includes(x.id)) && !claims.some((x) => claimIds.includes(x.id)),
  'H802 event/topic/source/claim IDs already exist; stop and inspect.');
assert(Math.max(...sources.map((x) => Number(x.id.match(/S(\d+)$/)?.[1] || 0))) === 2360 &&
  Math.max(...claims.map((x) => Number(x.id.match(/C(\d+)$/)?.[1] || 0))) === 2355,
  'H802 source/claim sequence changed; allocate new IDs after manual review.');

const urls = {
  initial: 'https://ameblo.jp/akihabara48/entry-10042264092.html',
  revised: 'https://ameblo.jp/akihabara48/entry-10042373430.html',
  addition: 'https://ameblo.jp/akihabara48/entry-10042611712.html',
  archive: 'https://ameblo.jp/akihabara48/archive5-200708.html',
};
sources.push(
  { id: sourceIds[0], title: 'AKB48 Official Blog：『僕の太陽』発売記念握手会首版預定名單', url: urls.initial,
    published_at: '2007-08-05T06:00:06+09:00', publication_date_status: 'AKB48官方Ameblo月索引標示2007-08-05 06:00:06 JST；正文列出8月7日至12日活動預定時段及名單。',
    retrieved_at: date, source_level: 'A_official_event_schedule_directly_opened',
    observed_via: '直接開啟AKB48 Official Blog正文；公告稱「僕の太陽」將於8月8日發售，轉介8月3日ヤマギワ的參加券派發與販售注意事項。正文提供首版六日握手會時段、地點與參加予定名單。該頁是事前計劃，沒有證明實際舉行、個別成員實際出場或玩家購買／到場。',
    claims: [claimIds[0]], retrieval_status: 'directly_opened_official_advance_schedule', last_rechecked_at: date,
    content_sensitivity: 'public_group_event_schedule_and_member_names',
    rights_status: '僅保存來源metadata與事實摘要；不複製文章全文、照片、影片、音樂、歌詞或版面。' },
  { id: sourceIds[1], title: 'AKB48 Official Blog：因前田敦子可參加而重發握手會預定時刻表', url: urls.revised,
    published_at: '2007-08-06T03:50:15+09:00', publication_date_status: 'AKB48官方Ameblo月索引標示2007-08-06 03:50:15 JST；正文稱重新公告並刊出更新名單。',
    retrieved_at: date, source_level: 'A_official_event_schedule_revision_directly_opened',
    observed_via: '直接開啟AKB48 Official Blog正文；標題與正文稱8月7日起的握手會中前田敦子可以參加，並再次刊出8月7日至12日各時段的參加予定成員。該公告支持更新後的預定安排，不支持當日實際出演。正文內「野口玲奈」與「野口玲菜」兩種字形均有出現，未在本批擅自合併或校正。',
    claims: [claimIds[1]], retrieval_status: 'directly_opened_official_schedule_revision', last_rechecked_at: date,
    content_sensitivity: 'public_group_event_schedule_and_member_names',
    rights_status: '僅保存來源metadata與事實摘要；不複製文章全文、照片、影片、音樂、歌詞或版面。' },
  { id: sourceIds[2], title: 'AKB48 Official Blog：『僕の太陽』握手會當日追加參加成員公告', url: urls.addition,
    published_at: '2007-08-08T03:00:00+09:00', publication_date_status: 'AKB48官方Ameblo月索引標示2007-08-08 03:00:00 JST；正文說明本日17時場次的臨時追加。',
    retrieved_at: date, source_level: 'A_official_event_schedule_addendum_directly_opened',
    observed_via: '直接由官方2007年8月文章索引開啟正文。公告稱當日17:00ヤマギワソフト館場次追加Team B的菊地與早乙女；為臨時發布的預定變更，沒有確認二人實際出場。菊地的姓名本批仍未映射至canonical member-year identity。',
    claims: [claimIds[2]], retrieval_status: 'directly_opened_official_same_day_schedule_addendum', last_rechecked_at: date,
    content_sensitivity: 'public_group_event_schedule_and_member_names',
    rights_status: '僅保存來源metadata與事實摘要；不複製文章全文、照片、影片、音樂、歌詞或版面。' },
  { id: sourceIds[3], title: 'AKB48 Official Blog：2007年8月文章索引（列出握手會改動公告）', url: urls.archive,
    published_at: null, publication_date_status: '官方2007年8月月索引列出2007-08-05 07:24「僕の太陽」握手會參加成員變更，以及2007-08-07 12:06「明日の握手会参加メンバー変更について」；本輪只直接核對索引標題與時間。',
    retrieved_at: date, source_level: 'A_official_archive_index_directly_opened',
    observed_via: '直接開啟AKB48 Official Blog 2007年8月官方文章索引；索引同時列出8月5日首版公告、8月6日重發表、8月8日追加及前述兩篇改動通知。8月5日07:24與8月7日12:06文章正文在本輪無法讀取；不推斷其改動內容。',
    claims: [claimIds[3]], retrieval_status: 'official_archive_titles_and_timestamps_only_for_two_unreadable_notices', last_rechecked_at: date,
    content_sensitivity: 'public_archive_metadata_only',
    rights_status: '只保存索引標題、時間與URL metadata；未保存文章全文或媒體。' },
);

claims.push(
  { id: claimIds[0], claim: 'AKB48 Official Blog於2007-08-05刊出「僕の太陽」發售紀念握手會首版安排，列出8月7日至12日的東京ヤマギワ／ソフマップ會場時段及參加予定成員；內容屬事前排程。',
    source_ids: [sourceIds[0], sourceIds[3]], event_date: '2007-08-07/2007-08-12', known_since: '2007-08-05', valid_from: null, valid_to: null,
    date_precision: 'The official monthly archive gives the initial post timestamp as 2007-08-05 06:00:06 JST; the roster covers six scheduled dates. No as-run report was inspected.',
    verification_status: 'Direct official announcement opened; schedule and named participants are verified as a published plan only. Ticket distribution and sales details are referred to a separate Yamagiwa notice not audited in this batch.',
    claim_type: 'AKB48_SINGLE_RELEASE_HANDSHAKE_ADVANCE_SCHEDULE', module: 'GROUP_EVENTS_AND_FAN_ACCESS_RESEARCH',
    content_sensitivity: 'public_group_event_schedule_metadata', rights_status: 'Factual metadata and concise paraphrase only; no full blog text or media copied.',
    scope: 'Initial planned schedule, not evidence of completed sessions, member attendance, ticket purchase, admission, player knowledge or fan attendance.' },
  { id: claimIds[1], claim: 'AKB48 Official Blog於2007-08-06 03:50:15 JST重發握手會時刻表，正文指出前田敦子可參加，並刊出8月7日至12日更新後的參加予定名單；野口玲奈／野口玲菜兩種寫法均照錄為來源拼寫差異。',
    source_ids: [sourceIds[1]], event_date: '2007-08-07/2007-08-12', known_since: '2007-08-06', valid_from: null, valid_to: null,
    date_precision: 'Official monthly archive timestamp 2007-08-06 03:50:15 JST; event sessions remain future plans in the notice.',
    verification_status: 'Direct official schedule revision opened. The notice records an announced change and schedule; actual appearances are unknown. Two spellings of 野口玲菜 in the notice are retained without alias-resolution inference.',
    claim_type: 'AKB48_SINGLE_RELEASE_HANDSHAKE_SCHEDULE_REVISION', module: 'GROUP_EVENTS_AND_FAN_ACCESS_RESEARCH',
    content_sensitivity: 'public_group_event_schedule_metadata', rights_status: 'Factual metadata and concise paraphrase only; no full blog text or media copied.',
    scope: 'Supports announcement of Maeda’s planned participation and the revised roster, not actual appearance, completed handshake, player interaction or a private response.' },
  { id: claimIds[2], claim: 'AKB48 Official Blog於2007-08-08 03:00 JST公告，當日17:00ヤマギワソフト館的「僕の太陽」握手會預定追加Team B的菊地與早乙女；公告稱此為臨時追加，沒有as-run確認。',
    source_ids: [sourceIds[2], sourceIds[3]], event_date: '2007-08-08', known_since: '2007-08-08', valid_from: null, valid_to: null,
    date_precision: 'Official archive timestamp 2007-08-08 03:00 JST; the post says the change applies to the planned 17:00 session that day.',
    verification_status: 'Direct official same-day advance addendum opened. Name 菊地 is not mapped to an existing canonical identity in this batch; scheduled role only.',
    claim_type: 'AKB48_SINGLE_RELEASE_HANDSHAKE_SAME_DAY_ROSTER_ADDENDUM', module: 'GROUP_EVENTS_AND_FAN_ACCESS_RESEARCH',
    content_sensitivity: 'public_group_event_schedule_metadata', rights_status: 'Factual metadata and concise paraphrase only; no full blog text or media copied.',
    scope: 'Proves a same-day planned roster addition, not actual participation, completed session, ticket holder count, admission or player attendance.' },
  { id: claimIds[3], claim: 'AKB48 Official Blog 2007年8月索引列出8月5日07:24的「僕の太陽」握手會成員變更公告及8月7日12:06的次日握手會成員變更公告；兩篇正文在本輪不可讀，改動內容與是否影響特定時段均屬未知。',
    source_ids: [sourceIds[3]], event_date: '2007-08-05/2007-08-07', known_since: '2007-08-05', valid_from: null, valid_to: null,
    date_precision: 'Archive index timestamps are 2007-08-05 07:24:21 and 2007-08-07 12:06:23 JST; contents were not recovered.',
    verification_status: 'Official archive index directly opened; title/time existence only. No change details are inferred from the titles.',
    claim_type: 'AKB48_OFFICIAL_ARCHIVE_NOTICE_EXISTENCE_ONLY', module: 'GROUP_EVENTS_AND_FAN_ACCESS_RESEARCH',
    content_sensitivity: 'public_archive_metadata_only', rights_status: 'Only archive metadata and concise paraphrase stored.',
    scope: 'Known unknown: notice content unavailable; not evidence that any named person withdrew, appeared, or was replaced.' },
);

const sourceNames = [
  '渡辺麻友','菊地彩香','野口玲奈','野口玲菜','早乙女美樹','松岡由紀','井上奈瑠','前田敦子','柏木由紀','多田愛佳','仲川遥香','渡邊志穂','浦野一美','平嶋夏海','小嶋陽菜',
  '小林香菜','川崎希','佐藤由加理','戸島花','大堀恵','松原夏海','大江朝美','大島麻衣','板野友美','増田有華','増山加弥乃','駒谷仁美','佐藤夏希','野呂佳代','小野恵令奈','成田梨紗',
  '片山陽加','田名部生来','仲谷明香','米沢瑠美','河西智美','大島優子','秋元才加','宮澤佐江','篠田麻里子','高橋みなみ','中西里菜','峯岸みなみ','奥真奈美','早野薫',
];
const uniqueSourceNames = [...new Set(sourceNames)];
assert(uniqueSourceNames.length === 45, 'H802 expected 45 distinct literal source-name strings, including both spellings of 野口.');
const coverageByName = new Map(coverage.members.map((x) => [x.name_ja, x]));
const yearsByMember = new Map(coverage.member_years.filter((x) => x.year === 2007).map((x) => [x.member_id, x]));
const unresolvedSourceNames = uniqueSourceNames.filter((name) => !coverageByName.has(name));
assert(JSON.stringify(unresolvedSourceNames) === JSON.stringify(['菊地彩香', '野口玲奈']),
  'H802 expected only two exact-name unresolved strings and must not create aliases or new identities.');
const identities = uniqueSourceNames.filter((name) => coverageByName.has(name)).map((name) => coverageByName.get(name));
assert(identities.length === 43 && identities.every((x) => yearsByMember.has(x.id)),
  'H802 must map exactly 43 existing 2007 member-year identities; no point-years are added.');
const rosterCandidateNames = new Set(['渡辺麻友','増田有華']);
const rosterCandidates = identities.filter((x) => x.id.startsWith('akb-candidate:'));
assert(rosterCandidates.length === 2 && rosterCandidates.every((x) => rosterCandidateNames.has(x.name_ja)),
  'H802 expected only existing unresolved candidate identities 渡辺麻友 and 増田有華.');

const event = {
  id: eventId, generation: null, member_ids: identities.map((x) => x.id), member_names_ja: uniqueSourceNames,
  event_date: '2007-08-07/2007-08-12', known_since: '2007-08-05',
  date_precision: 'A six-day advance schedule published 2007-08-05, revised 2007-08-06 and amended on 2007-08-08; sessions ran from Aug 7 through Aug 12. An Aug 5 change notice and Aug 7 next-day change notice are visible only by title/time in the official archive.',
  kind: 'single_release_handshake_multi_day_advance_schedule_with_roster_revisions',
  title: '5th single「僕の太陽」發售週握手會：六日23個預定時段及多次公告更新',
  source_ids: sourceIds, claim_ids: claimIds,
  topic_group: topic,
  verification_status: 'Official advance plans verified from the initial and revised AKB48 blog notices. The official same-day addendum identifies two planned additions. Two other change-notice bodies are unavailable; actual as-run roster, event completion and player attendance are unknown.',
  schedule: { scheduled_days: 6, scheduled_sessions_in_2007_08_06_revision: 23, locations_by_date: {
    '2007-08-07':'ヤマギワソフト館8F', '2007-08-08':'ヤマギワソフト館8F', '2007-08-09':'ヤマギワソフト館8F', '2007-08-10':'ヤマギワソフト館8F',
    '2007-08-11':'ヤマギワソフト（ソフマップ8号館入居の朝風ビル内3F）', '2007-08-12':'ヤマギワソフト（ソフマップ8号館入居の朝風ビル内3F）' },
    schedule_versions: [
      { announcement_date:'2007-08-05',source_id:sourceIds[0],status:'initial planned roster' },
      { announcement_date:'2007-08-06',source_id:sourceIds[1],status:'reissued schedule; 前田敦子 added as a scheduled participant; other roster/session updates preserved in source' },
      { announcement_date:'2007-08-08',source_id:sourceIds[2],status:'same-day planned 17:00 session addendum names 菊地 and 早乙女' },
      { announcement_date:'2007-08-05/2007-08-07',source_id:sourceIds[3],status:'two additional change-notice titles/timestamps are visible; bodies and change details unknown' },
    ],
    literal_source_name_count: uniqueSourceNames.length, source_name_to_existing_identity_count: identities.length,
    unresolved_source_names: unresolvedSourceNames, ambiguous_source_spelling_pair: ['野口玲奈','野口玲菜'],
    lineup_subject_to_change: true, actual_as_run_roster: 'unknown', actual_session_completion: 'unknown',
  },
  member_owner_topic_group: topic, member_owner_count: identities.length,
  actual_attendance: 'unknown; sources are advance schedule notices and one same-day planned addendum only',
  playability: 'research_only; no runtime choice, ticket eligibility, purchase, event completion or player attendance implemented',
  scope_note: 'The 2007-08-08 single release catalogue event is a separate factual date and is not conflated with this 2007-08-07 to 2007-08-12 planned handshake schedule. Owner rows represent one shared scheduled-roster topic per exactly matched existing 2007 member-year; two literal unresolved source names remain unlinked, and the two spellings of 野口 are not merged. No planned role is presented as an as-run appearance.',
};
events.push(event);

const earlyCohorts = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8Names = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (year) => kami8Names.has(year.name_ja) ? 'historical_kami8' :
  (year.cohort_labels || []).some((x) => earlyCohorts.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const ownerRows = [];
for (const identity of identities) {
  const year = yearsByMember.get(identity.id);
  assert(!year.counted_topic_ids.includes(topic) && !memberEvents.some((x) => x.member_id === identity.id && x.topic_group === topic),
    'H802 duplicate topic for ' + identity.name_ja);
  const tierName = tierFor(year);
  const budgetMember = budget.target_tiers[tierName].members.find((x) => x.member_id === identity.id);
  assert(budgetMember, 'H802 member-year absent from inherited budget: ' + identity.name_ja);
  const beforeCount = year.counted_topic_count;
  const minTarget = budget.target_tiers[tierName].target_topics.minimum;
  const preferredTarget = budget.target_tiers[tierName].target_topics.preferred;
  const suffix = identity.id.replace(/^akb-(?:person|candidate):/, '');
  const rowId = 'akb15-member-h802-boku-no-taiyou-handshake-2007-' + suffix;
  const row = {
    id: rowId, generation: year.generation, cohort: year.cohort_label, member_id: identity.id, member_name_ja: identity.name_ja,
    event_date: '2007-08-07/2007-08-12', known_since: '2007-08-05', kind: 'named_member_in_multi_day_handshake_advance_roster',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId,'akb-2007-5th-single-release-catalogue'],
    source_ids: sourceIds, claim_ids: claimIds,
    verification_status: 'AKB48 Official Blog advance schedule names this member in the revised or planned roster; roster-change notices exist, and actual as-run participation is unknown.',
    content_sensitivity: 'public_scheduled_group_work_metadata; no attendance, purchase, player exposure or private interaction inferred',
    member_year_counted: true, research_target_tier: tierName,
    participation_role: 'Named participant in at least one published planned session during the six-day 「僕の太陽」 release-week handshake schedule; the 23 individual planned sessions are not counted as separate personal topics.',
    date_precision: 'Event dates 2007-08-07 through 2007-08-12; public schedule announced 2007-08-05 and revised 2007-08-06; actual session appearance unverified.',
    scheduled_only: true, actual_as_run_participation: 'unknown',
    playability: 'research_only; a future player may encounter the early notice, follow updates, compare a school/work shift with one of the published time slots, save, travel, choose a different date, follow reports later, skip or miss the event. Ticket distribution/sales terms were referred to a separate Yamagiwa notice not audited here; no purchase, access, travel, attendance or member response is inferred and no runtime trigger is implemented.',
    scope_note: 'One shared event/topic per member-year across all 23 scheduled sessions and subsequent notices; schedule variants and repeated time slots are not multiplied into personal events. Source spelling 野口玲奈 is unresolved, while 野口玲菜 exactly matches an existing row; no alias is inferred. The two existing candidate identities remain candidates.',
  };
  memberEvents.push(row);
  year.counted_topic_ids.push(topic);
  year.counted_topic_ids.sort((a,b)=>a.localeCompare(b));
  year.counted_topic_count += 1;
  identity.event_count_by_verified_year = identity.event_count_by_verified_year || {};
  identity.event_count_by_verified_year['2007'] = (identity.event_count_by_verified_year['2007'] || 0) + 1;
  identity.member_event_candidates = identity.member_event_candidates || [];
  identity.member_event_candidates.push({ id:rowId,event_date:row.event_date,event_year:2007,kind:row.kind,topic_group:topic,source_ids:sourceIds,verification_status:row.verification_status,counted_toward_member_year_target:true });
  budgetMember.current_topic_assignments += 1;
  ownerRows.push({ member_id:identity.id,member_name_ja:identity.name_ja,row_id:rowId,cohort:year.cohort_label,target_tier:tierName,
    before_topic_count:beforeCount,after_topic_count:beforeCount+1,
    before_minimum_slots:Math.max(0,minTarget-beforeCount),after_minimum_slots:Math.max(0,minTarget-beforeCount-1),
    before_preferred_slots:Math.max(0,preferredTarget-beforeCount),after_preferred_slots:Math.max(0,preferredTarget-beforeCount-1),
    exact_name_mapping:true,identity_status:identity.id.startsWith('akb-candidate:')?'existing_unresolved_candidate_identity':'existing_identity_record' });
}
assert(ownerRows.length === 43 && new Set(ownerRows.map((x) => x.member_id)).size === 43, 'H802 must write 43 unique existing owner rows.');

const beforeMin = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = ownerRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = ownerRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = ownerRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const row of ownerRows) {
  const tier = byTier[row.target_tier] || (byTier[row.target_tier] = { owner_links:0,minimum_reduction:0,preferred_reduction:0,rows_crossing_minimum:0 });
  tier.owner_links += 1;
  if (row.before_minimum_slots > 0) tier.minimum_reduction += 1;
  if (row.before_preferred_slots > 0) tier.preferred_reduction += 1;
  if (row.before_minimum_slots === 1) tier.rows_crossing_minimum += 1;
}
for (const [tierName, delta] of Object.entries(byTier)) {
  const tier = budget.target_tiers[tierName];
  tier.minimum_topic_assignment_slots_remaining -= delta.minimum_reduction;
  tier.preferred_topic_assignment_slots_remaining -= delta.preferred_reduction;
  tier.rows_meeting_minimum += delta.rows_crossing_minimum;
  tier.rows_below_minimum -= delta.rows_crossing_minimum;
  tier.known_row_meeting_rate_percent = Number((tier.rows_meeting_minimum / tier.known_member_year_rows * 100).toFixed(1));
  for (const item of [tier.yearly_deficits['2007'], budget.yearly_rollup['2007'][tierName]]) {
    item.topic_assignment_slots_remaining -= delta.minimum_reduction;
    item.rows_meeting_minimum += delta.rows_crossing_minimum;
    item.rows_below_minimum -= delta.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += crossed;
budget.known_member_year_rows.rows_below_minimum -= crossed;
budget.known_member_year_rows.unique_member_topic_group_assignments += ownerRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += ownerRows.length;
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_official_2007_boku_no_taiyou_handshake_schedule_owner_crosswalk_research_only';
budget.sources.boku_no_taiyou_release_handshake_schedule_owner_credit = ownerPath;
budget.newly_added_member_event_rows = ownerRows.length;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 4;
budget.newly_added_claims = 4;
budget.newly_added_events = 1;
budget.reused_group_events = 0;
budget.playable_events_added = 0;
budget.next_entry = '2007年六日握手會證據只核到公告排程與一則臨時追加；兩篇官方改動公告正文仍未知，實際名單和入場規則亦未核。下一步優先查找可直接讀取的2007官方單曲／演出事件，按實際來源限制候選，不以23個時段或人年缺額膨脹事件數。';
budget.validation = { status:'pending_single_permitted_R15_research_validator',runtime_verified:false };

const owner = {
  schema:1,id:'H802-2007-boku-no-taiyou-handshake-schedule-owner-credit',created_at:date,
  status:'verified_official_2007_advance_schedule_owner_crosswalk_research_only',event_id:eventId,topic_group:topic,
  source_ids:sourceIds,claim_ids:claimIds,planned_event_dates:['2007-08-07','2007-08-12'],initial_notice_date:'2007-08-05',
  revised_notice_date:'2007-08-06',same_day_addendum_date:'2007-08-08',official_scheduled_days:6,official_revised_sessions:23,
  literal_source_name_count:45,mapped_existing_2007_member_years:43,unmapped_literal_source_names:unresolvedSourceNames,
  ambiguous_spelling_pair:['野口玲奈','野口玲菜'],existing_candidate_identity_owner_rows:rosterCandidates.length,
  new_member_event_rows:ownerRows.length,new_member_year_rows:0,newly_added_sources:4,newly_added_claims:4,newly_added_events:1,
  unique_event_families_added:1,event_families_reused:0,minimum_assignment_slot_reduction:minReduction,
  preferred_assignment_slot_reduction:prefReduction,rows_crossing_minimum_target:crossed,by_tier:byTier,
  before_all_tier_minimum_assignment_slots:beforeMin,after_all_tier_minimum_assignment_slots:beforeMin-minReduction,
  before_all_tier_preferred_assignment_slots:beforePref,after_all_tier_preferred_assignment_slots:beforePref-prefReduction,
  owner_crosswalk:ownerRows,
  evidence_limits:{
    initial_and_revised_advance_schedule:'Direct official notices; planned participants only.',
    addendum:'Official same-day planned addition of 菊地 and 早乙女 to the Aug 8 17:00 session; actual participation unknown.',
    unreadable_change_notices:'Official archive titles/times only: Aug 5 07:24 and Aug 7 12:06; bodies and detailed changes unknown.',
    name_resolution:'菊地彩香 and 野口玲奈 remain unresolved exact strings; 野口玲菜 maps by exact match to an existing 3期 record; spelling pair is not merged.',
    ticket_rules:'The official schedule refers readers to a separate Yamagiwa ticket-distribution/sales notice; it was not audited in this batch.',
    as_run_and_player:'No as-run roster, completed appearance, ticket purchase, venue admission, travel or player attendance established.',
  },
  source_scope:'The 8/8 release catalogue fact remains a separate event. The 45 literal source strings arise from the official revised schedule; 43 exact names match existing 2007 member-year identities, two do not. Candidate identities stay unresolved.',
  playable_design_scope:'Research-only player constraints include regional distance, school/work shift overlap with one-hour time windows, budget, travel/leave planning, last-minute roster-news exposure, waiting for reports, changing date, opting out or missing the chance. Ticket rules and resources have not been implemented or fully sourced.',
  unchanged_scope:{complete_member_year_denominator:null,full_member_year_denominator:null,exact_v79_event_family_gap:null,unique_event_family_need:null,overall_completion_percent:null},
  runtime_changed:false,save_schema_changed:false,runtime_verified:false,frozen_boundary:'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};

const checkpoint = {
  id:batch,scope:'Create one source-backed 2007 「僕の太陽」 release-week advance handshake schedule event; preserve initial/revised/addendum notices, 23 planned sessions, two archive-only change notice unknowns, 45 literal name strings, and map only 43 exact existing 2007 identities.',
  report:'docs/research/akb-2007-boku-no-taiyou-handshake-schedule-owner-crosswalk-h802.md',
  qa_report:'docs/qa/h802-report.md',machine_inventory:ownerPath,priority_budget:budgetPath,
  generator:'scripts/research-h802-boku-no-taiyou-handshake-crosswalk.mjs',prewrite_manifest:preManifestPath,
  source_url:urls.revised,event_id:eventId,literal_source_name_count:45,known_2007_member_year_rows:43,
  new_member_event_rows:43,new_member_year_rows:0,new_event_families:1,reused_event_families:0,
  minimum_assignment_slot_reduction:minReduction,preferred_assignment_slot_reduction:prefReduction,rows_crossing_minimum:crossed,
  by_tier:byTier,all_tier_minimum_assignment_slots_before_after:[beforeMin,beforeMin-minReduction],
  all_tier_preferred_assignment_slots_before_after:[beforePref,beforePref-prefReduction],
  full_member_year_denominator:null,unique_event_family_need:null,overall_completion_percentage:null,
  sources_added:4,claims_added:4,central_events_added:1,runtime_moments_added:0,playable_events_added:0,
  playability_status:'Research-only planned roster. No as-run participation, ticket rules, purchase, access or player attendance inferred.',
  runtime_verified:false,research_command:'node scripts/research-h802-boku-no-taiyou-handshake-crosswalk.mjs',
  validation_result:'Pending the single permitted R15 research validator.',frozen_boundary:'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);

summary.date=date;
summary.latest_research_batch=batch;
summary.latest_research_batch_date=date;
summary.latest_batch_member_event_rows_added=ownerRows.length;
summary.latest_batch_runtime_changed=false;
summary.latest_research_batch_counts={sources_added:4,claims_added:4,group_event_records_updated:0,group_events_added:1,
  member_event_rows_added:ownerRows.length,member_year_rows_added:0,minimum_slots_reduced:minReduction,preferred_slots_reduced:prefReduction,
  runtime_moments_added:0,playable_events_added:0};
summary.known_verified_member_year_records=1377;
summary.member_year_coverage={...(summary.member_year_coverage||{}),known_verified_member_year_records:1377,verified_member_year_denominator:null};
summary.h802={literal_source_name_count:45,mapped_existing_2007_member_years:43,unmapped_literal_source_names:unresolvedSourceNames,
  official_scheduled_days:6,official_revised_sessions:23,member_event_rows_added:43,member_year_rows_added:0,
  sources_added:4,claims_added:4,central_events_added:1,new_event_families:1,minimum_assignment_slots_reduced:minReduction,
  preferred_assignment_slots_reduced:prefReduction,rows_crossing_minimum:crossed,
  minimum_assignment_gap_before_after:[beforeMin,beforeMin-minReduction],preferred_assignment_gap_before_after:[beforePref,beforePref-prefReduction],
  runtime_changed:false,runtime_verified:false,playable_events_added:0,full_member_year_denominator:null,unique_event_family_need:null,overall_completion_percent:null,
  validation_status:'pending_single_permitted_R15_research_validator'};

coverage.counts.member_years_meeting_assigned_topic_target += crossed;
coverage.counts.member_years_below_assigned_topic_target -= crossed;

write(sourcesPath,sources); write(claimsPath,claims); write(eventsPath,events); write(memberEventsPath,memberEvents);
write(coveragePath,coverage); write(ownerPath,owner); write(budgetPath,budget); write(matrixPath,matrix); write(summaryPath,summary);
console.log(JSON.stringify({id:batch,added:{sources:4,claims:4,central_events:1,owner_rows:ownerRows.length,member_year_rows:0},
  source_names:uniqueSourceNames.length,mapped_identities:identities.length,unresolved_source_names:unresolvedSourceNames,
  candidate_identity_owner_rows:rosterCandidates.length,minimum_gap:[beforeMin,beforeMin-minReduction],
  preferred_gap:[beforePref,beforePref-prefReduction],rows_crossing_minimum:crossed,byTier,
  matrix_checkpoints:matrix.research_budget_checkpoints.length,runtime_verified:false},null,2));
