import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2019-fns-summer-festival-sustainable-first-tv-performance-as-run-h461.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H461-2026-11-17-preapply';
const SOURCE = (i) => 'AKB15-S' + (1955 + i);
const CLAIM = (i) => 'AKB15-C' + (2045 + i);
const CENTER_EVENT = 'akb-2019-56th-sustainable-center-first-performance';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(readText(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const text = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };
const addMany = (array, values) => values.forEach((value) => add(array, value));

const sources = json(P.sources), claims = json(P.claims), events = json(P.events),
  members = json(P.members), coverage = json(P.coverage), roster = json(P.roster),
  summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H460' && summary.sources === 1952 && summary.claims === 2037 &&
  summary.group_event_research_rows === 1495 && summary.member_event_candidates === 5273 &&
  summary.research_validation_passed === 468 && summary.research_validation_failed === 0,
  'H461 requires the validated H460 baseline.');
must(coverage.members.length === 421 && coverage.member_years.length === 1272 &&
  roster.date_evidence.length === 3523 && matrix.counts.rows === 448 &&
  matrix.counts.checks === 447 && matrix.counts.gap === 430,
  'H461 baseline indexes do not match.');
must(!matrix.rows.some((row) => row.id === 'H461') &&
  !sources.some((row) => row.id === SOURCE(0) || row.id === SOURCE(1)) &&
  !claims.some((row) => row.id === CLAIM(0) || row.id === CLAIM(1)) &&
  !existsSync(resolve(root, P.report)), 'H461 is already partially applied.');

if (!existsSync(resolve(root, backup))) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of [...Object.values(P), 'output/r15/research-validation.json', 'output/r15/H460-validator.log']) {
    if (!existsSync(resolve(root, path))) continue;
    const target = resolve(root, backup, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(root, path), target);
  }
} else {
  must(existsSync(resolve(root, backup, P.sources)) && existsSync(resolve(root, backup, P.events)) &&
    existsSync(resolve(root, backup, P.matrix)) && existsSync(resolve(root, backup, P.validator)),
    'H461 pre-apply backup exists but is incomplete.');
}

const urls = [
  'https://www.akb48team8.jp/news/list/20190723-374944005472057.php',
  'https://www.fujitv.co.jp/FNS/2019s/setlist.html',
];
const sourceDefs = [
  ['AKB48 Team 8官方：FNS「サステナブル」初披露預告與四名Team 8選拔成員', urls[0], '2019-07-23',
    'A_official_prebroadcast_notice_directly_opened',
    'Directly opened Team 8 official archive: names 坂口渚沙、岡部麟、小栗有以、倉野尾成美 as scheduled appearances and says the selection was to debut the new song; this remains a pre-broadcast notice, not an as-run member roster.'],
  ['フジテレビ官方：2019 FNSうたの夏まつり完成節目曲目表', urls[1], null,
    'A_official_completed_program_setlist_directly_opened',
    'Directly opened Fuji TV official setlist. The page labels the 2019-07-24 program as broadcast-completed and lists item 47 as AKB48「サステナブル」. It gives no individual member cast, exact clock-time, or live-versus-recorded status for this item.'],
];
const newSources = sourceDefs.map((row, index) => ({
  id: SOURCE(index), title: row[0], url: row[1], published_at: row[2],
  publication_date_status: row[2] ? 'The directly opened page states this notice date.' : 'Publication timestamp is not shown; do not substitute the broadcast date.',
  retrieved_at: '2026-11-17', retrieval_status: row[3], source_level: row[3], observed_via: row[4],
  content_sensitivity: 'public_group_broadcast_and_member_work_metadata',
  rights_status: 'Metadata and factual paraphrase only; no full article, photo, video, programme script, music or lyrics copied.',
  claims: [],
}));
const newClaims = [
  {
    id: CLAIM(0),
    claim: 'The AKB48 Team 8 official notice dated 2019-07-23 says 坂口渚沙、岡部麟、小栗有以 and 倉野尾成美 were scheduled to appear on the 2019-07-24 FNSうたの夏まつり as AKB48 selection members and planned to present「サステナブル」for the first time. This is a dated schedule notice only; it does not establish that these four were individually named in the final broadcast record.',
    source_ids: [SOURCE(0)], event_date: '2019-07-24', known_since: '2019-07-23', date_precision: 'day',
    verification_status: 'directly read official pre-broadcast notice; individual as-run presence not established by this notice',
    scope: 'Keep the planned Team 8 names separate from the later official setlist, which names AKB48 as a group only.',
  },
  {
    id: CLAIM(1),
    claim: 'Fuji TV’s official completed-program page for 2019-07-24 includes「サステナブル」as item 47 under AKB48. This confirms the song’s presence in the published as-run programme list. The page does not identify individual performers, a precise clock-time, viewer access in any particular region, or whether this item was live or pre-recorded.',
    source_ids: [SOURCE(1)], event_date: '2019-07-24', known_since: null, date_precision: 'day',
    verification_status: 'directly read official completed-program setlist; group-level entry only',
    scope: 'One group-level broadcast/setlist fact; no individual member-year or player-viewing fact is created.',
  },
];
for (const claim of newClaims) {
  for (const sourceId of claim.source_ids) {
    const source = newSources.find((row) => row.id === sourceId);
    must(source, 'H461 claim references a source outside the batch.');
    add(source.claims, claim.id);
  }
}

const event = events.find((row) => row.id === CENTER_EVENT);
must(event && event.event_date === '2019-07-22/2019-07-24', 'H461 expected the existing combined selection/FNS event.');
addMany(event.source_ids, [SOURCE(0), SOURCE(1)]);
addMany(event.claim_ids, [CLAIM(0), CLAIM(1)]);
event.verification_status = 'verified_official_selection_notice_and_completed_FNS_group_setlist; individual_as_run_cast_unknown';
event.actual_attendance = 'Fuji TV official completed-program list includes AKB48「サステナブル」as item 47 on 2019-07-24; individual as-run member cast, exact segment time, live-versus-recorded status and viewer access are not established.';
event.member_names_scope = 'The existing member_names_ja list is the 56th single selection roster, not an FNS as-run performer list.';
event.access = {
  ...(event.access || {}),
  broadcast_window_local: '2019-07-24 19:00–23:28 (official Team 8 schedule notice)',
  scheduled_team8_members_ja: ['坂口渚沙', '岡部麟', '小栗有以', '倉野尾成美'],
  scheduled_team8_source_id: SOURCE(0),
  as_run_program_item: { number: 47, performer_label: 'AKB48', song_title_ja: 'サステナブル', source_id: SOURCE(1) },
  as_run_member_names_ja: [],
  as_run_member_cast_status: 'The official setlist names AKB48 as a group only; individual performers are not listed.',
  exact_segment_time: 'not stated in the official setlist',
  item_live_or_recorded_status: 'not stated in the official setlist',
  regional_viewer_access: 'not established by these records',
  player_viewing_or_recording: 'unknown; do not infer from the broadcast schedule',
};
event.scope_note += ' H461 separates the July 23 four-person Team 8 pre-broadcast notice from Fuji TV’s completed July 24 group-level setlist entry (#47); the 19-person single selection is not an as-run broadcast cast. No exact airtime, individual as-run member, recording status or player viewing is inferred.';
event.playability = 'research_only; a player may catch the program live or via a lawful recording if locally available and their schedule permits, hear about the first performance later, or miss/skip it. The song setlist is confirmed, but exact segment time, replay availability, member-level as-run cast and player access are unknown.';

for (const claim of newClaims) claims.push(claim);
for (const source of newSources) sources.push(source);
const matrixRow = {
  id: 'H461',
  subject: '2019 FNSうたの夏まつり：サステナブル初披露の予定名單與官方完成節目曲目表',
  year_range: '2019-07-23 to 2019-07-24',
  claim_ids: newClaims.map((claim) => claim.id),
  claim_source: P.claims,
  research_status: 'Two official sources / two claims enrich one existing 56th-single event. Four Team 8 members are pre-broadcast scheduled names; Fuji TV’s completed programme confirms group-level AKB48「サステナブル」at list item 47. Zero individual as-run member rows, identities, point-years or date facts added. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the 2019-07-23 Team 8 notice’s four scheduled names distinct from Fuji TV’s 2019-07-24 group-only as-run setlist item. Preserve the selection roster separately from actual programme cast. Let broadcast schedule, school/work/family duties, local channel access, lawful recording and later discussion shape player exposure; allow live viewing, recording, later discovery, miss, skip and no-trigger. Do not invent individual as-run performers, precise airtime, live/recorded production status, replay availability or player access. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    ...newSources.map((source) => P.sources + '#' + source.id),
    P.events + '#' + CENTER_EVENT,
    P.members + '#No H461 individual member rows; H460 public song credits remain a separate topic',
    P.coverage + '#No new point-years',
    P.roster + '#No new individual date-presence facts',
  ],
  note: 'Exact FNS segment airtime, live-versus-recorded status for the AKB48 slot, final individual performers, viewer access by region and any individual player viewing/recording remain unknown.',
};
matrix.rows.unshift(matrixRow);
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0;
matrix.counts.fully_verified_contracts = 0;

const validatorPath = resolve(root, P.validator);
let validator = readText(P.validator);
const priorAllowLists = validator.match(/'H460'\]/g) || [];
must(priorAllowLists.length > 0, 'H461 could not find the H460 research batch allowlists.');
validator = validator.replaceAll("'H460']", "'H460','H461']");
const h461Check = [
  "check('H461 confirms the FNS group-level as-run entry without promoting the scheduled four to an individual cast',()=>{",
  " const e=groupEvents.find(x=>x.id==='" + CENTER_EVENT + "'),row=historyMatrix.rows.find(x=>x.id==='H461'),planned=['坂口渚沙','岡部麟','小栗有以','倉野尾成美'],h461Sources=['AKB15-S1955','AKB15-S1956'],h461Claims=['AKB15-C2045','AKB15-C2046'],report=readFileSync(resolve(root,'" + P.report + "'),'utf8');",
  " requireValue(h461Sources.every(id=>sourceIds.has(id))&&h461Claims.every(id=>claimIds.has(id))&&e.source_ids.includes('AKB15-S1955')&&e.source_ids.includes('AKB15-S1956')&&e.claim_ids.includes('AKB15-C2045')&&e.claim_ids.includes('AKB15-C2046'),'H461 sources and claims enrich the existing center/FNS event.');",
  " requireValue(e.access.scheduled_team8_members_ja.join('|')===planned.join('|')&&e.access.as_run_program_item.number===47&&e.access.as_run_program_item.performer_label==='AKB48'&&e.access.as_run_program_item.song_title_ja==='サステナブル'&&e.access.as_run_member_names_ja.length===0&&e.member_names_scope.includes('not an FNS as-run performer list'),'H461 keeps four scheduled names apart from the official group-only as-run setlist.');",
  " requireValue(e.actual_attendance.includes('item 47')&&e.actual_attendance.includes('individual as-run member cast')&&e.access.exact_segment_time==='not stated in the official setlist'&&e.access.item_live_or_recorded_status==='not stated in the official setlist'&&e.access.regional_viewer_access==='not established by these records','H461 preserves exact-time, recording-status and regional-access unknowns.');",
  " requireValue(!memberEvents.some(x=>x.id.includes('h461')||x.source_ids?.includes('AKB15-S1955')||x.source_ids?.includes('AKB15-S1956'))&&coverageRaw.members.length===421&&coverageRaw.member_years.length===" + coverage.member_years.length + "&&memberRosterRegister.date_evidence.length===" + roster.date_evidence.length + "&&row.runtime_status==='gap'&&row.runtime_verified===false&&researchSummary.h461_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.toLowerCase().includes('research-only'),'H461 adds no invented individual member rows or person-year facts and remains research-only.');",
  "});",
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) !== -1, 'H461 validator insertion point missing.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + '\n' + h461Check + '\n' + validator.slice(validator.lastIndexOf(marker) + 1);

const report = [
  '# H461｜FNSうたの夏まつり「サステナブル」初披露：預告與完成節目表',
  '',
  '## 核實紀錄',
  '',
  '- AKB48 Team 8官方頁於2019-07-23列出坂口渚沙、岡部麟、小栗有以、倉野尾成美，預告四人將以AKB48選拔成員身分參與翌日FNS並初披露新曲「サステナブル」。這是播出前公告，不等於逐人實際上台紀錄。',
  '- フジテレビ官方的2019-07-24完成節目曲目表第47項列「AKB48／サステナブル」。這確認歌曲列入該日完成節目表；來源沒有列個人出演名單，也沒有標出精確播出時間或這段是現場／預錄。',
  '- 原事件的19人名單是56th單曲選拔名單。四名Team 8預告出演者與官方完成節目表中的團體名稱分開保存，不把19名選拔全體寫成該場實際cast。',
  '',
  '## 可玩題材草稿（未接入runtime）',
  '',
  '新Center的初次披露有電視節目播出窗，但節目橫跨19:00至23:28，官方曲目表只給項目次序，沒有AKB48段落的精確時刻。玩家可能放學後回家守電視、先預約錄影再去補習、因輪班只能翌日看報導、在海外找不到當地轉播，或直到單曲發售才發現「サステナブル」早已在節目披露。播出窗與個人能否看見是兩回事；合法錄影、延後得知、錯過、略過都可保留。',
  '',
  '不為玩家虛構觀看或錄影，也不把四名預告出演者寫成官方確認的實際上台名單。若未來有可直讀的同日完整cast來源，再另行更新成員層資料；目前只新增團體級完成節目表記錄。',
  '',
  '## 成員／人年邊界',
  '',
  '- 新增2官方來源／2主張，更新既有Center與初披露事件1筆；0新增群體事件、0個人成員列、0身份、0點狀人年、0日期presence。',
  '- 既有19人歌唱credit仍屬歌曲公開作品題材，不替代FNS實際出演名單；預告中的四個名字不增加新的個人實演題材。完整人年分母仍unknown。',
  '',
  '## 驗收狀態',
  '',
  '- 指定研究驗收器待跑；本研究稿不代表資料已通過驗收或runtime可玩。',
  '- research-only；runtime／存檔／replay／凍結v0.11未改；沒有build或遊戲／瀏覽器測試。',
  '',
  '## 來源',
  '',
  '- Team 8官方2019-07-23預告：' + urls[0],
  '- フジテレビ官方2019 FNS完成節目曲目表：' + urls[1],
].join('\n');

const totals = {
  sources: sources.length, claims: claims.length, groups: events.length, members: members.length,
  identities: coverage.members.length, years: coverage.member_years.length, dates: roster.date_evidence.length,
  matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap,
};
const progressBlock = [
  '## H461｜FNS「サステナブル」初披露：預告與完成節目表（資料已寫入，驗收待跑）',
  '',
  '- 新增2官方來源／2主張，更新既有Center/FNS事件1筆；官方預告列4名Team 8成員，完成節目表確認AKB48「サステナブル」為第47項；不推定實際個人cast、時間或現場／預錄。',
  '- 0新增群體事件／成員列／身份／人年／日期presence。總庫：' + totals.sources + '來源／' + totals.claims + '主張／' + totals.groups + '群體事件／' + totals.members + '成員候選；' + totals.identities + '身份／' + totals.years + '已知點狀人年（分母unknown）／' + totals.dates + '日期；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap。',
  '- 指定研究驗收器待跑；research-only，runtime／存檔／replay／凍結v0.11未改，沒有build或遊戲／瀏覽器測試。',
  '- 下一步：沿2019年時間線查另一個不重複的媒體、地方或粉絲入口；詳見[H461研究稿](' + P.report + ')。',
].join('\n');
const prepend = (path, block) => {
  const original = readText(path), eol = original.includes('\r\n') ? '\r\n' : '\n';
  text(path, block.replace(/\n/g, eol) + eol + eol + original);
};

put(P.report, report + '\n');
prepend(P.progress, progressBlock);
prepend(P.tasks, progressBlock);
prepend(P.readme, '# H461研究進度｜FNS初披露與完成節目表\n\n' +
  '2 official sources / 2 claims / 1 existing event enriched; no new member rows, identities, point-years or date-presence facts. ' +
  totals.sources + ' / ' + totals.claims + ' / ' + totals.groups + ' / ' + totals.members + '; ' + totals.identities +
  ' identities / ' + totals.years + ' point-years (denominator unknown) / ' + totals.dates + ' date facts; matrix ' +
  totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap. Research-only; validator pending.');
prepend(P.index, '## H461｜FNSうたの夏まつり「サステナブル」官方完成節目表（驗收待跑）\n\n' +
  '- 新增2官方來源／2主張，更新原Center/FNS事件；四名Team 8成員僅為預告名單，官方完成節目表確認AKB48歌曲項目#47，個人as-run cast及精確時間unknown。0新增成員列／人年／日期。總庫' +
  totals.sources + '／' + totals.claims + '／' + totals.groups + '／' + totals.members + '；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap；research-only，驗收待跑。詳見[' +
  'H461研究稿](' + P.report + ')。');

const inventory = readText(P.inventory);
text(P.inventory, [
  '## H461來源｜FNS「サステナブル」初披露（AKB15-S1955–S1956）', '',
  '| ID | 來源 | URL | 層級與限制 |', '|---|---|---|---|',
  '| AKB15-S1955 | AKB48 Team 8 2019-07-23預告 | ' + urls[0] + ' | A；四人預定出演，非逐人完成演出證明。 |',
  '| AKB15-S1956 | フジテレビ2019 FNS完成曲目表 | ' + urls[1] + ' | A；第47項AKB48「サステナブル」，無個人名單／精確時刻／現場或預錄標記。 |',
].join('\n') + '\n\n' + inventory);

let handoff = readText(P.handoff);
handoff = handoff.replace(/^## Latest checkpoint — H460[^\r\n]*/m, '## Latest checkpoint — H461 (research applied; validator pending)');
const previousH460 = '## Previous checkpoint — H460 (validated 468/468)';
handoff = handoff.replace(/^## Latest checkpoint — H461[^\r\n]*\r?\n/m,
  '## Latest checkpoint — H461 (research applied; validator pending)\n' +
  '- Backup: ' + backup + '.\n- Sources S1955–S1956 / claims C2045–C2046; one existing 56th-single event enriched; no new event/member rows/identities/point-years/date facts.\n' +
  '- Totals: ' + totals.sources + ' sources / ' + totals.claims + ' claims / ' + totals.groups + ' group rows / ' + totals.members + ' member candidates; ' + totals.identities + ' identities / ' + totals.years + ' point-years (denominator unknown) / ' + totals.dates + ' dates; matrix ' + totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap.\n' +
  '- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n' + previousH460 + '\n');
text(P.handoff, handoff);
let debug = readText(P.debug);
debug = debug.replace(/^## Current checkpoint — H460[^\r\n]*/m, '## Current checkpoint — H461 (research applied; validator pending)');
debug = debug.replace(/^## Current checkpoint — H461[^\r\n]*\r?\n/m,
  '## Current checkpoint — H461 (research applied; validator pending)\n- Backup: ' + backup + '.\n' +
  '- S1955–S1956 / C2045–C2046; existing Center/FNS event enriched. Zero member rows, identities, point-years or date-presence facts.\n' +
  '- Pending designated research validator only. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n## Previous checkpoint — H460 (validated 468/468)\n');
text(P.debug, debug);

Object.assign(summary, {
  latest_research_batch: 'H461', latest_batch: 'H461', latest_batch_runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: members.length, known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H461 research-data and frozen-v0.11 integrity; not gameplay' },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H461; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
  latest_batch_counts: {
    sources: 2, claims: 2, group_events_added: 0, group_events_updated: 1,
    member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0,
    scheduled_only_member_candidates: 0, identity_unresolved_name_only_candidates: 0,
    member_years_added: 0, member_years_updated: 0, identities_added: 0,
    date_presence_facts_added: 0, date_evidence_rows_added: 0,
    matrix_rows_added: 1, annual_topic_counts_added: 0,
  },
  latest_batch_note: 'H461 confirms the scheduled July 24 FNS first-TV-presentation route from a Team 8 pre-broadcast notice and Fuji TV’s completed item-47 group setlist. The four named Team 8 members remain scheduled-only; no individual as-run lineup, exact airtime, live/recorded status or player access is inferred.',
  latest_batch_source_note: 'Two official sources: AKB48 Team 8 pre-broadcast notice (four scheduled names) and Fuji TV completed-program setlist (AKB48「サステナブル」at item 47).',
  latest_batch_sources_added: 2, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_existing_group_events_enriched: 1,
  latest_batch_member_event_rows: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_member_years_updated: 0,
  latest_batch_member_year_names_added: [], latest_batch_member_year_names_updated: [], latest_batch_member_year_pairs: [],
  latest_batch_member_names: [], latest_batch_topic_counts: {}, latest_batch_topic_counts_by_member: {},
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_facts_added: 0,
  latest_batch_date_evidence_rows_added: 0, latest_batch_identities_added: 0,
  latest_batch_runtime_changes: 0, latest_batch_runtime_changed: false,
  h461_sources_added: 2, h461_claims_added: 2, h461_group_events_added: 0, h461_group_events_updated: 1,
  h461_member_event_candidates_added: 0, h461_member_years_added: 0, h461_member_years_updated: 0,
  h461_identities_added: 0, h461_date_presence_facts_added: 0, h461_runtime_changed: false, h461_matrix_rows_added: 1,
});
summary.member_year_coverage = {
  ...(summary.member_year_coverage || {}),
  known_verified_member_year_records: coverage.member_years.length,
  source_member_event_candidate_rows: members.length,
  verified_member_year_denominator: null,
};

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.summary, summary);
put(P.matrix, matrix); text(P.validator, validator);
console.log(JSON.stringify({ batch: 'H461', sources: newSources.length, claims: newClaims.length,
  groupEventsAdded: 0, groupEventsUpdated: 1, memberRows: 0,
  totals: { ...totals, identities: coverage.members.length, pointYears: coverage.member_years.length, dateFacts: roster.date_evidence.length },
}, null, 2));
