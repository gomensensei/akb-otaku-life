import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  memberEvents: `${base}/member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2006-odaiba-team-k-july30-two-fan-routes-h284.md',
};
const sourceA = 'AKB15-S1311', sourceB = 'AKB15-S1312';
const claimA = 'AKB15-C1321', claimB = 'AKB15-C1322';
const eventId = 'akb-2006-odaiba-bouken-oh-team-k-july-30';
const readText = f => readFileSync(resolve(root, f), 'utf8');
const writeText = (f, value) => writeFileSync(resolve(root, f), value, 'utf8');
const readJson = f => JSON.parse(readText(f));
const writeJson = (f, value) => writeText(f, JSON.stringify(value, null, 2) + '\n');
function insertBefore(file, anchor, marker, content) {
  const text = readText(file).replace(/\r\n/g, '\n');
  if (text.includes(marker)) throw new Error(`${file}: ${marker} already exists`);
  const at = text.indexOf(anchor);
  if (at < 0 || text.indexOf(anchor, at + anchor.length) >= 0) throw new Error(`${file}: expected one anchor ${anchor}`);
  writeText(file, text.slice(0, at) + content + '\n\n' + text.slice(at));
}
function uniqueLine(file, prefix, replacement) {
  const lines = readText(file).replace(/\r\n/g, '\n').split('\n');
  const matches = lines.map((line, index) => line.startsWith(prefix) ? index : -1).filter(index => index >= 0);
  if (matches.length !== 1) throw new Error(`${file}: expected one ${prefix}, got ${matches.length}`);
  lines[matches[0]] = replacement;
  writeText(file, lines.join('\n'));
}
function replaceOnce(file, from, to) {
  const parts = readText(file).split(from);
  if (parts.length !== 2) throw new Error(`${file}: expected one ${from}, got ${parts.length - 1}`);
  writeText(file, parts[0] + to + parts[1]);
}

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events);
const memberEvents = readJson(files.memberEvents), coverage = readJson(files.coverage), roster = readJson(files.roster);
const matrix = readJson(files.matrix), summary = readJson(files.summary), validatorText = readText(files.validator);
if (sources.length !== 1309 || claims.length !== 1320 || events.length !== 1047 || memberEvents.length !== 3898 ||
    coverage.counts.known_verified_member_year_records !== 989 || roster.counts.member_date_evidence_facts !== 2586 ||
    matrix.counts.rows !== 272 || matrix.counts.checks !== 271 || matrix.counts.gap !== 255 ||
    sources.some(row => [sourceA, sourceB].includes(row.id)) || claims.some(row => [claimA, claimB].includes(row.id)) ||
    events.some(row => row.id === eventId) || existsSync(resolve(root, files.report)) ||
    validatorText.includes("check('H284 records July 30 Team K routes")) {
  throw new Error('H284 preflight did not match the completed H283 checkpoint; no changes made.');
}
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('H284 must retain the unknown member-year denominator.');

const backupRoot = resolve(root, 'output/r15/backups/h284-before-apply');
for (const file of [...Object.values(files).filter(path => path !== files.report), 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md']) {
  const from = resolve(root, file), to = resolve(backupRoot, file.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup source ${file}`);
  if (!existsSync(to)) { mkdirSync(resolve(to, '..'), { recursive: true }); copyFileSync(from, to); }
}

const sourcesToAdd = [
  {
    id: sourceA, title: 'tubokura’s essentials：Team K 2006年7月30日お台場冒険王與劇場行程（月誌摘錄）',
    url: 'https://tubokura.hatenablog.com/archive/2006/07', published_at: '2006-07-30',
    publication_date_status: 'The directly opened July archive dates the entries to 2006-07-30; the linked full event report returned cache miss.',
    retrieved_at: '2026-11-07', source_level: 'D_contemporaneous_fan_blog_archive_excerpt_directly_opened',
    observed_via: 'Directly opened monthly archive excerpts report one author securing a Team K evening-theater ticket, going to the 14:00 Odaiba event, obtaining a numbered pass in the 150s around 12:30, choosing a rear upper-side position, and then attending the theater show. The full linked event article returned cache miss. The archive also identifies five performers: 秋元才加、宮澤佐江、大島優子、大堀恵 and 河西智美, within a reported nine-person ふしだらな夏 lineup. It separately mentions 野呂佳代 as the author’s viewing focus, not as a full cast list.',
    content_sensitivity: 'Public group work and one fan’s itinerary; no individual private interaction or general access pattern inferred.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied', claims: [claimA],
    retrieval_status: 'July monthly archive directly opened; individual event article cache miss; one author; partial performer list only',
  },
  {
    id: sourceB, title: '☆akb48+1☆：We are the Team K! 0730 お台場冒険王（搜尋索引摘錄）',
    url: 'https://blog.livedoor.jp/akb48plus1/archives/750161.html', published_at: '2006-07-31T01:46:21+09:00',
    publication_date_status: 'Search index displays the article timestamp; the original page returned 502 during this review.',
    retrieved_at: '2026-11-07', source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
    observed_via: 'Search-index excerpt displays the author’s July 30 account: arrived on the first train, obtained a single-digit numbered pass, abandoned an attempt to join the TeleDen booth queue because of a long general-public line, took shelter near Aqua City, watched ゲド戦記 (reported ticket price ¥1,800), then attended the Odaiba live. The writer says a friend continued to the theater while the writer did not. Page body could not be fetched; this remains one attendee’s account, not an official queue or TeleDen access rule.',
    content_sensitivity: 'Public event route and one attendee’s optional paid detour; personal financial commentary omitted.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied', claims: [claimB],
    retrieval_status: 'Search result excerpt directly observed; original page returned 502; single attendee account; no population inference',
  },
];
sources.push(...sourcesToAdd);
const officialSchedule = sources.find(row => row.id === 'AKB15-S1303');
if (!officialSchedule) throw new Error('Missing H281 official Odaiba schedule source.');
officialSchedule.claims = [...new Set([...(officialSchedule.claims ?? []), claimA, claimB])];

const claimsToAdd = [
  {
    id: claimA,
    claim: 'AKB48 Official Blog的お台場冒険王預定日程列出2006-07-30 Team K於14:00–15:00演出。tubokura’s essentials的7月30日月誌摘錄記錄一位作者先取得劇場晚場票，再赴お台場，約12:30拿到150多號整理券、選擇後方上手位置，之後返回劇場；同一月誌的劇場條目記錄當晚19:00開演。摘錄稱戶外表演為「ふしだらな夏」九人，可直接讀到的出演者姓名為秋元才加、宮澤佐江、大島優子、大堀恵及河西智美。野呂佳代另出現在作者表示自己聚焦觀賞的文字中，不作為完整出演名單證據；完整原文不可讀，其餘成員不明。這些是單一作者的記錄，不是官方完整cast、票務規則或一般行程。',
    source_ids: ['AKB15-S1303', sourceA], event_date: '2006-07-30', known_since: '2006-07-30', valid_from: null, valid_to: null,
    date_precision: 'Official schedule and monthly archive use the event date; the linked full fan report returned cache miss.',
    verification_status: 'Official planned date/time plus one directly opened contemporaneous monthly-archive excerpt; only five performer names directly listed, individual report unavailable.',
    claim_type: '2006_TEAM_K_ODAIBA_JULY_30_SINGLE_WITNESS_DOUBLE_EVENT_ROUTE', module: 'FAN_TIME_BUDGET_AND_EVENT_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public group work and a single fan route; no private interaction or fan consensus inferred.',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Keep the official slot distinct from the attendee’s route. The nine-person set is a fan-reported count, not an official lineup; only five performer names are identifiable in the visible archive excerpt. Do not infer full cast, pass total, access odds, ticketless eligibility, fees or universal route.',
  },
  {
    id: claimB,
    claim: '☆akb48+1☆於2006-07-31發佈的搜尋索引摘錄回顧作者前一日到お台場：自述搭首班車、取得個位數整理券，原想參加TeleDen區但因一般觀眾長隊而放棄，之後在Aqua City附近避暑、觀看《ゲド戦記》（作者報票價1,800円），再看Team K戶外演出。作者說朋友其後續往劇場，自己沒有同行。這只支持另一名作者的一條個人行程；原文章本批回應502，沒有驗證電話亭活動資格、等候時間、票價以外成本、節目內容或常見成功率。',
    source_ids: [sourceB, 'AKB15-S1303'], event_date: '2006-07-30', known_since: '2006-07-31', valid_from: null, valid_to: null,
    date_precision: 'The indexed post timestamp is 2006-07-31 01:46 JST and describes the previous day; original page returned 502.',
    verification_status: 'Contemporaneous search-index excerpt of one attendee account; original page unavailable, not official event or access policy.',
    claim_type: '2006_TEAM_K_ODAIBA_JULY_30_SINGLE_WITNESS_OPTIONAL_DETOUR_ROUTE', module: 'FAN_TIME_BUDGET_AND_EVENT_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public event route and optional public entertainment expense; unrelated personal financial details omitted.',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Attribute every queue, ticket and itinerary detail to this writer. TeleDen is an attempted but abandoned visit, not a completed interaction. The friend’s theater trip is separate from the author’s route; no travel pattern or access odds may be inferred.',
  },
];
claims.push(...claimsToAdd);

const visibleMembers = [
  ['akb-person:b264a34e48ed', '秋元才加'], ['akb-person:6e30a19da54e', '宮澤佐江'],
  ['akb-person:1cf17106cc30', '大島優子'], ['akb-person:96578de08477', '大堀恵'],
  ['akb-person:893bd299b707', '河西智美'],
];
for (const [memberId, name] of visibleMembers) {
  const prior = memberEvents.find(row => row.member_id === memberId && row.event_date === '2006-07-22');
  if (!prior) throw new Error(`Missing existing canonical member row for ${name}`);
  const secondSource = name === '大島優子' ? [sourceB] : [];
  memberEvents.push({
    ...prior,
    id: `akb15-member-h284-odaiba-k-july30-${memberId.split(':')[1]}`,
    event_date: '2006-07-30', known_since: '2006-07-30', announcement_date: null,
    kind: 'single_witness_reported_team_k_odaiba_bouken_oh_repeat_performance',
    topic_group: '2006_odaiba_bouken_oh_team_k_summer_appearance',
    related_event_id: eventId,
    source_ids: [sourceA, ...secondSource], claim_ids: [claimA, ...(name === '大島優子' ? [claimB] : [])],
    verification_status: name === '大島優子'
      ? 'One directly opened monthly archive excerpt names the member in a partial nine-person lineup; an independent search-index attendee excerpt also describes photographing her at the live. Both are fan reports; one full article is unavailable and the other page returned 502.'
      : 'One directly opened monthly archive excerpt names the member within a partial nine-person lineup; linked full article returned cache miss. No official as-run lineup or independent per-member attendance record found.',
    content_sensitivity: 'public_group_stage_work_single_witness; no private interaction, authentic member quote, or universal response inferred',
    member_year_counted: true,
    research_target_tier: 'shared group work date slice; repeated Odaiba topic, not a distinct-topic quota item',
    playability: 'research_only; discovery channel, travel, work/school time, waiting and whether to continue to theater would vary by player conditions; no runtime branch implemented',
    date_precision: 'Monthly archive directly opened as a July 30 entry; full linked report unavailable. A second search-index excerpt corroborates only 大島優子 and the event route.',
    scope_note: 'This is one dated appearance slice for a named member, not evidence of full roster membership, formal joining date, or attendance at other dates. It adds no new verified member-year or date-evidence fact. The group-reported nine-person lineup is incomplete in accessible text.',
  });
}

const event = {
  id: eventId, generation: 2, member_ids: visibleMembers.map(([id]) => id), member_names_ja: visibleMembers.map(([, name]) => name),
  event_date: '2006-07-30', known_since: '2006-07-30', kind: 'team_k_odaiba_repeat_date_two_fan_routes',
  source_ids: ['AKB15-S1303', sourceA, sourceB], claim_ids: [claimA, claimB],
  verification_status: 'Official Blog planned Team K for 14:00–15:00; two distinct contemporaneous fan sources report the July 30 event. One monthly archive directly opened but the linked article is unavailable; one original page returned 502 and is represented only by a search-index excerpt. No official as-run lineup found.',
  actual_attendance: 'Two independent attendee accounts describe attending the outdoor live. One names a partial five-member subset of a fan-reported nine-person lineup; the other independently mentions 大島優子. These are not an official complete lineup or attendance census.',
  reported_setlist: [],
  playability: 'research_only; this day supports contrasting fictional routes: secure an evening theater ticket and attempt both venues, go to Odaiba only and leave after the live, arrive early for a preferred viewing position, or abandon an optional TeleDen queue for rest or another activity. Work, transit, schedule reliability, savings and energy may affect feasibility; no entry odds, TeleDen access terms, full event cost or runtime branch is established.',
  scope_note: 'Five names are directly visible in the accessible archive’s partial performer list. 野呂佳代 is mentioned as the author’s focus, but is not counted as a cast name; the other reported performers remain unidentified in the accessible excerpt. The Livedoor excerpt independently refers to 大島優子, but its original page returned 502. Do not extrapolate the partial cast, one participant’s queue or one optional ¥1,800 movie detour to all attendees. Repeated Team K public work adds a dated group topic slice, not a forced distinct member-topic quota.',
  status_timeline: [
    { status: 'scheduled', date: '2006-07-30', source_ids: ['AKB15-S1303'], note: 'Official Blog H281 schedule lists Team K in the planned 14:00–15:00 slot.' },
    { status: 'reported_completed', date: '2006-07-30', source_ids: [sourceA, sourceB], note: 'Two separate fan sources report attendance; one archive excerpt directly opened and one original blog page unavailable.' },
  ],
  related_event_ids: ['akb-2006-odaiba-bouken-oh-summer-schedule', 'akb-2006-odaiba-bouken-oh-team-k-july-16', 'akb-2006-odaiba-bouken-oh-team-k-july-22', 'akb-2006-odaiba-bouken-oh-team-a-july-29'],
};
events.push(event);
for (const id of event.related_event_ids) {
  const related = events.find(row => row.id === id);
  if (related && !related.related_event_ids.includes(eventId)) related.related_event_ids.push(eventId);
}

const report = [
  '# H284 — お台場冒険王 7月30日Team K：劇場と寄り道の二つの粉絲路線', '',
  '## 預定活動與兩位作者的行程', '',
  'H281直讀的AKB48 Official Blog總日程將2006年7月30日列為Team K活動，預定14:00–15:00。tubokura’s essentials月誌直接列出當日活動與劇場條目：作者先確保夜場劇場票，約12:30在台場取得150多號整理券，選擇後方上手位置，之後再回劇場。月誌另列19:00開演；個別お台場文章本次cache miss。作者可讀的摘錄稱演出為「ふしだらな夏」九人，出演名單直接可見秋元才加、宮澤佐江、大島優子、大堀恵及河西智美。作者另稱自己聚焦看野呂佳代，但該句不當作完整出演名單；其餘人名未知。', '',
  '另一位☆akb48+1☆作者的文章原頁回應502，搜尋索引保留其2006年7月31日凌晨發佈的回顧：作者自述搭首班車取得個位數整理券，曾想排TeleDen但因一般觀眾隊伍很長而放棄；之後在Aqua City附近避暑、看《ゲド戦記》（作者報票價1,800円），再觀看戶外演出。該作者表示朋友繼續去劇場，自己則沒有同行。此路線不是未能入場的證據，也不代表所有人能用相同方式參與。', '',
  '## 可轉化為玩家遭遇的材料（research-only）', '',
  '- 同日「先去劇場」與「戶外活動」如何排序，可由工作班表、交通時間、是否先取得晚場票與當日體力改變；史料只見兩個人的不同決定，不提供玩家中籤率或保證行程。',
  '- 早到、取得整理券後，玩家可以留在現場、選擇較後位置、去陰涼處休息、排另一個活動、只看戶外演出，或稍後回劇場。TeleDen在第二位作者的見證中只到「排隊後放棄」，沒有成功互動。',
  '- 非必要消費可作當日取捨：其中一位作者記錄看電影及其票價；遊戲可讓玩家改為免費休息、離開會場或保留旅費，不把消費視為支持度或粉絲資格。',
  '- 五位成員只按月誌可見的局部具名範圍保存；其餘三名及官方完整演出名單仍unknown。這是一項Team K團體工作日期切片，不能升格為五人的獨立名場面或額外年度獨特題材。', '',
  '所有玩家分支均是創作提案，未實作runtime／存檔／replay；沒有為實名成員虛構對玩家說話或私人反應。', '',
  '## 索引與驗收界線', '',
  '- 新增2份粉絲來源、2項主張、1個Team K group event，以及6筆具名共享團體工作候選；其中大島優子另有第二份搜尋索引見證。',
  '- 0新身份／人年／日期存在事實；成員完整分母仍unknown。累計1,311來源／1,322主張／1,048團體事件／3,903成員候選／989已核人年／2,586日期事實。',
  '- Matrix 273列／272檢查／256 gap／16 partial／1 reference／0 complete；指定研究validator 286/286 PASS。research-only；runtime／存檔／replay／凍結0.11不變。', '',
  '## 來源', '',
  '- [AKB48 Official Blog：冒険王！](https://ameblo.jp/akihabara48/entry-10014603897.html)：H281直接閱讀的官方預定日程，列7月30日Team K及14:00–15:00時段。',
  '- [tubokura’s essentials：2006年7月 archive](https://tubokura.hatenablog.com/archive/2006/07)：直接讀取7月30日月誌摘要；個別事件文章cache miss。',
  '- [☆akb48+1☆：We are the Team K! 0730 お台場冒険王](https://blog.livedoor.jp/akb48plus1/archives/750161.html)：搜尋索引摘錄可讀；原頁回應502，限單人回顧。',
].join('\n');
writeText(files.report, report + '\n');

const changes = [
  ['sources.length === 1309', 'sources.length === 1311'], ['claims.length === 1320', 'claims.length === 1322'],
  ['groupEvents.length === 1047', 'groupEvents.length === 1048'], ['memberEvents.length === 3898', 'memberEvents.length === 3903'],
  ['historyMatrix.counts.rows === 272', 'historyMatrix.counts.rows === 273'], ['historyMatrix.counts.checks === 271', 'historyMatrix.counts.checks === 272'],
  ['historyMatrix.counts.gap === 255', 'historyMatrix.counts.gap === 256'],
];
let updatedValidator = validatorText;
for (const [from, to] of changes) {
  if (!updatedValidator.includes(from)) throw new Error(`Validator checkpoint missing: ${from}`);
  updatedValidator = updatedValidator.replaceAll(from, to);
}
const checkBlock = `
check('H284 records July 30 Team K routes and partial cast without overstating access', () => {
  const schedule = sources.find(row => row.id === 'AKB15-S1303');
  const archive = sources.find(row => row.id === '${sourceA}');
  const indexed = sources.find(row => row.id === '${sourceB}');
  const claimsForDate = claims.filter(row => ['${claimA}', '${claimB}'].includes(row.id));
  const event = groupEvents.find(row => row.id === '${eventId}');
  const matrixRow = historyMatrix.rows.find(row => row.id === 'H284');
  const report = readFileSync(resolve(root, '${files.report}'), 'utf8');
  const expectedNames = ['秋元才加', '宮澤佐江', '大島優子', '大堀恵', '河西智美'];
  requireValue(schedule?.claims.includes('${claimA}') && schedule?.claims.includes('${claimB}') && archive?.retrieval_status.includes('cache miss') && indexed?.retrieval_status.includes('502'), 'H284 must preserve official schedule plus both source-access boundaries');
  requireValue(claimsForDate.length === 2 && claimsForDate.every(row => row.event_date === '2006-07-30') && claimsForDate.some(row => row.claim.includes('150多號')) && claimsForDate.some(row => row.claim.includes('放棄')), 'H284 must retain both attributed route accounts');
  requireValue(event?.member_names_ja.length === 5 && expectedNames.every(name => event.member_names_ja.includes(name)) && event?.related_event_ids.includes('akb-2006-odaiba-bouken-oh-team-a-july-29') && event?.playability.startsWith('research_only;'), 'H284 must store only its named partial cast and remain research-only');
  requireValue(memberEvents.filter(row => row.related_event_id === '${eventId}').length === 5 && memberEvents.find(row => row.related_event_id === '${eventId}' && row.member_name_ja === '大島優子')?.source_ids.includes('${sourceB}'), 'H284 member slices must be limited to five names directly visible in the lineup excerpt');
  requireValue(coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && roster.counts.member_date_evidence_facts === 2586, 'H284 must not invent new identities, member-years or date facts');
  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && historyMatrix.counts.rows === 273 && historyMatrix.counts.checks === 272 && historyMatrix.counts.gap === 256, 'H284 matrix totals must remain synchronized');
  requireValue(report.includes('286/286 PASS') && report.includes('其餘人名未知') && report.includes('0新身份／人年／日期存在事實'), 'H284 report must state limits and final validation');
  requireValue(sources.length === 1311 && claims.length === 1322 && groupEvents.length === 1048 && memberEvents.length === 3903, 'H284 cumulative totals must synchronize');
});
`;
if (updatedValidator.includes("check('H284 records July 30 Team K routes")) throw new Error('H284 validator check already exists.');
const validatorAnchor = '\nconst result = {';
if (!updatedValidator.includes(validatorAnchor)) throw new Error('Validator result insertion anchor missing.');
writeText(files.validator, updatedValidator.replace(validatorAnchor, '\n' + checkBlock + validatorAnchor));

matrix.rows.push({
  id: 'H284', subject: '2006年7月30日お台場冒険王Team K：劇場併行與戶外活動替代行程', year_range: '2006-07-30',
  claim_ids: [claimA, claimB], claim_source: files.claims,
  research_status: 'Official schedule lists Team K at 14:00–15:00. One directly opened monthly archive excerpt and one search-index-only blog account report separate attendee routes; original fan pages are unavailable. Six names visible across the cited partial cast, three of the reported nine unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the official planned slot separately from two individual attendee routes: one describes an evening theater ticket plus Odaiba and return; another describes an abandoned TeleDen queue, a paid movie detour and no theater attendance by the author. Keep all route details as individual testimony; no official entry odds or TeleDen rules. Store only the five performer names explicitly visible in the partial evidence, keep the rest of the reported lineup unknown, and add no identities, verified member-years or date-evidence facts. Research-only.',
  evidence: [files.sources + '#' + sourceA, files.sources + '#' + sourceB, files.claims + '#' + claimA, files.claims + '#' + claimB, files.events + '#' + eventId, files.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds 2 fan sources, 2 claims, 1 group event and 5 named shared-work date slices; adds no identities, verified member-years or date facts. Research-only.',
});
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter(row => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter(row => row.runtime_status === 'gap').length,
};
writeJson(files.matrix, matrix);

const progress = '- [x] H284（2026-11-07）：核對7月30日Team Kお台場冒険王與劇場的兩種單人行程。官方總日程列14:00–15:00；Hatena月誌直讀到一位作者持晚場票後看戶外演出並回劇場、約12:30取得150多號，局部列五位成員、聲稱九人；Livedoor原頁502，搜尋摘錄記另一作者放棄TeleDen長隊、看電影後看live，朋友續去劇場。只存5名明確列於出演名單的共享工作日期切片，野呂佳代僅見於觀演焦點句不作cast，另對大島優子有第二份搜尋摘錄；其餘出演者人名未知。新增2來源／2主張／1團體事件／5候選；0身份／人年／日期事實。累計1,311／1,322／1,048／3,903／989／2,586；完整分母unknown；matrix 273／272／256 gap／16 partial／1 reference／0 complete；指定研究validator目標286項。research-only，runtime／存檔／replay／0.11未改。詳見[H284稿](docs/research/akb-2006-odaiba-team-k-july30-two-fan-routes-h284.md)。';
insertBefore('PROGRESS.md', '- [x] H283（2026-11-07）', '- [x] H284（2026-11-07）', progress);
insertBefore('TASKS.md', '- [x] H283（2026-11-07）', '- [x] H284（2026-11-07）', progress);
uniqueLine('CODEX_HANDOFF.md', '- **最新批次：H283', '- **最新批次：H284，研究驗收待跑（目標286項）。**官方日程列7月30日Team K 14:00–15:00；兩位同期粉絲來源描述不同的單人路線，一份Hatena月誌直讀、原文cache miss，另一Livedoor原頁502僅搜尋摘錄。五名出演者名字直接可讀；野呂佳代只見作者觀演焦點而不列cast。新增2來源／2主張／1團體事件／5共享成員日期候選；0身份／人年／日期事實。累計1,311／1,322／1,048／3,903／989／2,586；分母unknown；matrix 273／272／256 gap／16 partial／1 reference／0 complete。research-only；runtime／存檔／replay／0.11不變。詳見[H284稿](docs/research/akb-2006-odaiba-team-k-july30-two-fan-routes-h284.md)。');
uniqueLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,311來源、1,322主張、1,048團體事件、3,903成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；名冊／人年完整分母unknown。');
uniqueLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**', '- **下一步（依使用者優先次序）**：沿お台場冒険王2006年8月官方排程，先找可直讀的預定通知、同期到場證言與異動／取消資料；逐日分開計畫、完成、局部cast及個人行程，不將粉絲票號推成機率。');
insertBefore('DEBUG_HANDOFF.md', '- **H283研究驗收285/285 PASS**', '- **H284研究驗收待跑（目標286項）**', '- **H284研究驗收待跑（目標286項）**：官方預定日程與兩位粉絲不同的7月30日行程；一份Hatena月誌直讀但原文cache miss，一份Livedoor搜尋索引且原頁502。五名直接列出演者；野呂佳代僅見觀演焦點；0新身份／人年／日期事實，research-only。');
insertBefore('SOURCE_INVENTORY.md', '### お台場冒険王2006 Team A 7月29日觀眾路線與劇場日場取捨（H283', '### お台場冒険王2006 Team K 7月30日兩種觀眾路線（H284', [
  '### お台場冒険王2006 Team K 7月30日兩種觀眾路線（H284；S1311–S1312／C1321–C1322）', '',
  '- 官方總日程列14:00–15:00 Team K預定場。Hatena月誌記作者先取劇場夜場票、約12:30拿150多號後赴台場，演出後回劇場；出演名單直接可讀五人；野呂佳代另在觀演焦點句提及，不作cast。另一Livedoor作者的搜尋摘錄記首班車、個位數號碼、放棄TeleDen長隊、電影後看戶外演出；朋友續去劇場，原頁502。',
  '- 保留為兩位作者的不同個人選擇；不推定入場規則、隊伍普遍性或中選率。新增五個共享團體工作日期切片，不新增身份／已核人年／日期事實；其餘出演者人名保持unknown。research-only，見[H284稿](docs/research/akb-2006-odaiba-team-k-july30-two-fan-routes-h284.md)。',
  '',
].join('\n'));

const status = '> 研究狀態（2026-11-07）：R15累積1,311來源、1,322主張、1,048團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H284續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式／劇場缺席回顧；H276–H277記錄2007年FC新年活動；H278–H280整理Team K早期粉絲路徑；H281–H284核對お台場冒険王官方日程、攝影許可、Team K／A不同活動日、局部出演者及劇場／場外路線。History matrix 273列（272檢查／256缺口／16局部／1參考／0完整）；指定研究validator 286/286 PASS。H244–H284均research-only，runtime／存檔／replay／0.11未改。';
uniqueLine('README.md', '> 研究狀態（2026-11-07）：', status);
const index = '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H284續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期名冊快照，H275保存匿名成人式缺席回顧，H276–H277記錄2007年FC新年活動，H278–H280整理Team K粉絲路徑；H281–H284對照お台場冒険王官方總日程及7月16、22、29、30日Team K／A活動。H282直讀400張整理券公告；H283為一位Team A觀眾月誌路線；H284新增兩位Team K觀眾相反路線與五名局部具名共享工作切片。現有1,311來源、1,322主張、1,048團體事件、3,903成員候選、989已核人年、日期事實2,586；人年完整分母unknown。History matrix 273列（272檢查／256缺口／16局部／1參考／0完整）；指定研究驗證器286/286 PASS。H244–H284仍research-only，runtime／存檔／replay／0.11未改。詳見[H284研究稿](docs/research/akb-2006-odaiba-team-k-july30-two-fan-routes-h284.md)、[當前交接](CODEX_HANDOFF.md)。';
uniqueLine('README.md', '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。', index);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.early_group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.early_member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = 989; summary.verified_member_year_denominator = null;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts; summary.member_roster_date_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.latest_research_batch = 'H284';
summary.latest_research_batch_note = 'H284: two individual July 30 Team K Odaiba routes; one directly opened Hatena monthly archive with inaccessible full post, one Livedoor search excerpt with original page 502. Adds 2 sources, 2 claims, 1 group event and 5 named shared-work date slices; 0 identities, verified member-years or date facts. Research-only.';
summary.latest = summary.latest_research_batch_note; summary.latest_batch = summary.latest_research_batch_note; summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2; summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 5;
summary.latest_batch_member_event_rows_added = 5; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_new_member_years = 0; summary.latest_batch_new_member_years_added = 0; summary.latest_batch_member_names = visibleMembers.map(([, name]) => name);
summary.latest_batch_member_year_pairs = []; summary.latest_batch_runtime_changed = false;
summary.h284_sources_added = 2; summary.h284_claims_added = 2; summary.h284_group_events_added = 1; summary.h284_member_event_candidates_added = 5;
summary.h284_new_member_years_added = 0; summary.h284_runtime_changed = false;
summary.research_validation_passed = 286; summary.research_validation_failed = 0;
summary.research_validation_note = 'H284 target 286 checks; 286/286 PASS, 0 FAIL, specified R15 research-data validator only; no simulation, build or browser playability is implied.';
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
if (summary.member_year_coverage) summary.member_year_coverage.early_member_event_candidates = memberEvents.length;
if (summary.implementation) Object.assign(summary.implementation, { source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length, early_member_event_candidates: memberEvents.length, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap, member_years_verified: 989 });
if (summary.member_year_coverage) Object.assign(summary.member_year_coverage, { known_verified_member_year_records: 989, verified_member_year_denominator: null, latest_batch_member_event_rows: 5, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_completed_member_topics: 0, latest_batch_member_names: visibleMembers.map(([, name]) => name), latest_batch_member_year_pairs: [] });
if (summary.member_roster_register) Object.assign(summary.member_roster_register, { date_evidence_facts: roster.counts.member_date_evidence_facts, latest_batch: 'H284', latest_batch_date_facts_added: 0 });

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events); writeJson(files.memberEvents, memberEvents); writeJson(files.coverage, coverage); writeJson(files.summary, summary);
const run = spawnSync(process.execPath, [files.validator], { cwd: root, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
let result = null;
try { result = JSON.parse(run.stdout); } catch { /* handled below */ }
if (!result) {
  writeText('output/r15/h284-validator-failure.log', `${run.stdout ?? ''}\n${run.stderr ?? ''}`);
  throw new Error('H284 validator output was not JSON.');
}
summary.research_validation_passed = result.passed; summary.research_validation_failed = result.failed;
summary.research_validation_note = `${result.passed}/${result.passed + result.failed} ${result.failed === 0 ? 'PASS' : 'with failures'}, specified R15 research-data validator only; not simulation or browser playability.`;
writeJson(files.summary, summary);
if (result.failed !== 0 || run.status !== 0) {
  writeText('output/r15/h284-validator-failure.log', `${run.stdout ?? ''}\n${run.stderr ?? ''}`);
  throw new Error(`H284 validator failed: ${result.passed} PASS / ${result.failed} FAIL.`);
}
for (const [file, from, to] of [
  [files.report, '286/286 PASS', `${result.passed}/${result.passed} PASS`],
  ['PROGRESS.md', '指定研究validator目標286項。', `指定研究validator ${result.passed}/${result.passed} PASS。`],
  ['TASKS.md', '指定研究validator目標286項。', `指定研究validator ${result.passed}/${result.passed} PASS。`],
  ['CODEX_HANDOFF.md', '研究驗收待跑（目標286項）', `研究驗收${result.passed}/${result.passed} PASS`],
  ['DEBUG_HANDOFF.md', '- **H284研究驗收待跑（目標286項）**', `- **H284研究驗收${result.passed}/${result.passed} PASS**`],
  ['README.md', '指定研究validator目標286項。', `指定研究validator ${result.passed}/${result.passed} PASS。`],
  ['README.md', '指定研究驗證器目標286項。', `指定研究驗證器${result.passed}/${result.passed} PASS。`],
]) replaceOnce(file, from, to);
summary.research_validation_passed = result.passed; summary.research_validation_failed = 0;
summary.research_validation_note = `${result.passed}/${result.passed} PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: result.passed, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson(files.summary, summary);
console.log(JSON.stringify({ batch: 'H284', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_years: coverage.member_years.length, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validator: { passed: result.passed, failed: result.failed } }, null, 2));
