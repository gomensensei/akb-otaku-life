import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2021-valentine-live-battle-and-schedule-change-h471.md',
};
const backup = 'output/r15/backups/H471-2026-11-17-preapply';
const docs = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docs];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events);
const summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H470' && sources.length === 1990 && claims.length === 2080 && events.length === 1511, 'H471 requires the validated H470 baseline; stop if research data changed.');
must(summary.member_event_candidates === 5335 && summary.known_verified_member_year_records === 1278 && matrix.counts.rows === 458 && matrix.counts.checks === 457 && matrix.counts.gap === 440, 'H471 baseline changed; reconcile before applying.');
must(!existsSync(resolve(root, backup)), 'H471 backup already exists; inspect it before retrying.');
must(existsSync(resolve(root, P.report)) && read(P.report).includes('H471') && read(P.report).includes('research-only'), 'H471 research report is missing or does not match this batch.');
const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const file of touched) {
  if (!existsSync(resolve(root, file))) continue;
  const target = resolve(backupRoot, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}
writeFileSync(resolve(backupRoot, 'preexisting-report.txt'), `${P.report}\n`, 'utf8');

const sourceDefs = [
  {
    id: 'AKB15-S1993', title: 'AKB48官方：17LIVE手作りバレンタインバトル配信表與2月12日16:00調動',
    url: 'https://www.akb48.co.jp/news/detailpage/46111873', published_at: '2021-02-12',
    publication_date_status: 'Official announcement directly opened; page states an update at 2021-02-12 16:00 JST.',
    retrieval_status: 'directly_opened_official_schedule_update_and_live_terms', source_level: 'A_official_event_schedule_and_access_notice',
    observed_via: 'Direct official page lists all seven 2021-02-12 to 2021-02-14 sessions and scheduled MC/commentator/cooking pairs. The 16:00 JST update swaps the 2021-02-13 noon and 18:00 session assignments. It states a 60-minute paired cooking contest, audience/commentator/MC vote categories, free 17LIVE exclusive livestream, live-only/no archive, and a free login gift on the three event dates. A scheduled list is not an as-run roster or individual viewing evidence.',
  },
  {
    id: 'AKB15-S1994', title: 'AKB48官方：3月白色情人節公告回述二月料理對決三天七場已配信',
    url: 'https://www.akb48.co.jp/news/detailpage/47165566', published_at: '2021-03-04',
    publication_date_status: 'Official announcement directly opened and dated 2021-03-04.',
    retrieval_status: 'directly_opened_official_retrospective_in_following_event_notice', source_level: 'A_official_later_group_event_retrospective',
    observed_via: 'The official March 4 White Day notice describes the preceding February 12–14 Valentine cooking battle as streamed across three days, seven sessions in total. It supports group-level completion, not the complete individual as-run roster, winners, audience/vote outcomes or any player’s access.',
  },
].map((source) => ({
  ...source, retrieved_at: '2026-11-17', content_sensitivity: 'public_group_event_schedule_and_stream_access',
  rights_status: 'Factual metadata and paraphrase only; no event video, photographs, full news text, music or choreography mirrored.', claims: [],
}));
must(sourceDefs.every((source) => !sources.some((row) => row.id === source.id)), 'H471 source IDs already exist.');

const claimDefs = [
  {
    id: 'AKB15-C2088',
    claim: '2021年2月12–14日「AKB48 どっちが食べたい？手作りバレンタインバトル！」預告為兩隊各兩人、每場60分鐘的料理對決；公告把觀眾、解說者及主持各列為一票判定來源，勝隊預定可在2月15–21日每天21:00的「17Q」節目VTR出演。這是規則和後續安排預告，勝隊及VTR實際出演結果未知。',
    source_ids: ['AKB15-S1991', 'AKB15-S1993'], event_date: '2021-02-12/2021-02-14', known_since: '2021-02-09',
    date_precision: 'dated event notice and planned follow-up window; JST', verification_status: 'provider announcement and updated official AKB schedule directly reviewed',
    scope: 'Do not convert the three vote categories into a claim about each viewer’s individual vote weight or paid influence; no winning team or actual 17Q clip is established here.',
  },
  {
    id: 'AKB15-C2089',
    claim: '料理對決以17LIVE免費獨家直播，官方註明只作即時直播、沒有archive；2021年2月12–14日登入的用戶可獲「AKB48チョコ」免費禮物。官方未在此證明所有海外地區、帳戶或裝置均能觀看，也沒有觀眾數或個人收看結果。',
    source_ids: ['AKB15-S1991', 'AKB15-S1993'], event_date: '2021-02-12/2021-02-14', known_since: '2021-02-09',
    date_precision: 'three dated live days and service terms announced before broadcast', verification_status: 'provider notice and official AKB page agree on free live-only access and the gift',
    scope: 'No purchase is required by the stated free login gift; do not infer overseas eligibility, app uptime, account restrictions or an individual gift recipient.',
  },
  {
    id: 'AKB15-C2090',
    claim: 'AKB48官方頁於2021年2月12日16:00更新2月13日兩場安排：12:00場由原公布的中西智代梨／村山彩希與山根涼羽／西川怜／千葉恵里組合，改為行天優莉奈主持、岡部麟與篠崎彩奈對武藤十夢與岩立沙穂；18:00場則接收原12:00場的主持與兩隊。頁面稱為出演者變更，不能推論任何玩家已看見通知或實際錯過。',
    source_ids: ['AKB15-S1993'], event_date: '2021-02-13', known_since: '2021-02-12',
    date_precision: 'officially timestamped same-day schedule update at 16:00 JST', verification_status: 'directly opened official before-and-after schedule table',
    scope: 'Retain the changed schedule as public event metadata; scheduled people remain scheduled-only and no individual response is inferred.',
  },
  {
    id: 'AKB15-C2091',
    claim: 'AKB48官方3月4日後續公告回述2月12–14日三天共7場「手作りバレンタインバトル！」已配信；官方Chronicle亦逐日列出2月12、13、14日的17 Live Valentine活動。這可支持團體活動完成，不提供逐場勝隊、完整實演名單、觀眾數或個人投票／收看結果。',
    source_ids: ['AKB15-S1992', 'AKB15-S1994'], event_date: '2021-02-12/2021-02-14', known_since: '2021-03-04',
    date_precision: 'later official retrospective gives three days and seven sessions; chronology lists each date', verification_status: 'official later retrospective and official chronology',
    scope: 'The seven streamed sessions are a group-level retrospective claim; do not upgrade the advance scheduled cast to a verified as-run roster.',
  },
  {
    id: 'AKB15-C2092',
    claim: '配信公告設有28張成員直筆簽名拍立得抽選；參加者需在2月12日18:00至2月14日20:00於Twitter加上「#AKBバレンタイン」並附直播截圖或感想。抽選率、得獎者、寄送及成員是否讀到某篇投稿均未在已查來源確認。',
    source_ids: ['AKB15-S1991', 'AKB15-S1993'], event_date: '2021-02-12/2021-02-14', known_since: '2021-02-09',
    date_precision: 'dated campaign submission window in JST', verification_status: 'announced official campaign; outcomes not established',
    scope: 'Treat social posting as an optional separate route; do not imply a purchase, guaranteed interaction, favorable odds or member affection.',
  },
].map((claim) => ({ ...claim, content_sensitivity: 'public_group_event_and_optional_fan_participation' }));
must(claimDefs.every((claim) => !claims.some((row) => row.id === claim.id)), 'H471 claim IDs already exist.');
for (const source of sourceDefs) source.claims = claimDefs.filter((claim) => claim.source_ids.includes(source.id)).map((claim) => claim.id);
sources.push(...sourceDefs);
claims.push(...claimDefs);

const schedule = [
  { date: '2021-02-12', time_jst: '18:00-19:00', mc: ['浅井七海', '田口愛佳'], commentator: '福岡聖菜', team_a: ['小栗有以', '吉川七瀬'], team_b: ['久保怜音', '大盛真歩'], schedule_status: 'announced' },
  { date: '2021-02-13', time_jst: '12:00-13:00', mc: ['浅井七海', '行天優莉奈'], commentator: '清水麻璃亜', team_a: ['岡部麟', '篠崎彩奈'], team_b: ['武藤十夢', '岩立沙穂'], schedule_status: 'updated_2021-02-12_16:00_jst' },
  { date: '2021-02-13', time_jst: '15:00-16:00', mc: ['浅井七海', '多田京加'], commentator: '清水麻璃亜', team_a: ['長友彩海', '永野恵'], team_b: ['込山榛香', '福岡聖菜'], schedule_status: 'announced' },
  { date: '2021-02-13', time_jst: '18:00-19:00', mc: ['浅井七海', '中西智代梨'], commentator: '清水麻璃亜', team_a: ['村山彩希', '山根涼羽'], team_b: ['西川怜', '千葉恵里'], schedule_status: 'updated_2021-02-12_16:00_jst' },
  { date: '2021-02-14', time_jst: '12:00-13:00', mc: ['浅井七海', '田口愛佳'], commentator: '清水麻璃亜', team_a: ['岡田奈々', '向井地美音'], team_b: ['大竹ひとみ', '橋本陽菜'], schedule_status: 'announced' },
  { date: '2021-02-14', time_jst: '15:00-16:00', mc: ['浅井七海', '田口愛佳'], commentator: '清水麻璃亜', team_a: ['横山由依', '横山結衣'], team_b: ['大家志津香', '馬嘉伶'], schedule_status: 'announced' },
  { date: '2021-02-14', time_jst: '18:00-19:00', mc: ['浅井七海', '田口愛佳'], commentator: '清水麻璃亜', team_a: ['倉野尾成美', '坂口渚沙'], team_b: ['山内瑞葵', '稲垣香織'], schedule_status: 'announced' },
];
events.push({
  id: 'akb-2021-valentine-cooking-battle-announced', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-02-12/2021-02-14', known_since: '2021-02-09', title: 'AKB48 どっちが食べたい？手作りバレンタインバトル！：七場直播預告與臨時調動',
  kind: 'valentine_cooking_battle_live_schedule_and_fan_access', source_ids: ['AKB15-S1991', 'AKB15-S1993'], claim_ids: ['AKB15-C2088', 'AKB15-C2089', 'AKB15-C2090', 'AKB15-C2092'],
  verification_status: 'official schedule directly reviewed including the February 12 16:00 update; retrospective group completion recorded separately',
  actual_attendance: 'The announced schedule contains seven sessions and the updated assignments below. A later official notice confirms the event ran across three days and seven sessions, but this event record keeps the named cast at schedule level; winners, viewer votes, individual cast attendance and access are unknown.',
  playability: 'research_only; a player may hear the announcement, pick one live slot, check a same-day schedule change, receive a free login gift without purchasing, post for an optional lottery, be unavailable for one or all slots, or learn of the event later. No route implies universal access or member recognition.',
  scope_note: 'Only the group-level schedule and platform rules are represented here. Listed members are scheduled names only, not verified individual performance records; no one is given a fabricated personal reaction.',
  access: {
    platform: '17LIVE', distribution: 'free exclusive livestream', archive: false, archive_note: 'official notice says live only; no archive',
    schedule, announced_session_count: 7, each_contest_duration_minutes: 60, contest_format: 'two teams of two cook original Valentine dishes',
    vote_categories: { audience: 1, commentator: 1, mc: 1, individual_audience_vote_weight: 'not specified' },
    gift: { name_ja: 'AKB48チョコ', access: 'free gift for users logging in on 2021-02-12 through 2021-02-14', purchase_required_by_notice: false, recipient_stream: 'AKB48 or another stream', individual_claim_or_send_result: 'unknown' },
    '17q_followup': { planned_window: '2021-02-15 to 2021-02-21', planned_time_jst: '21:00 daily', format: 'winning team VTR on 17Q', winning_teams: 'unknown', as_run_vtr: 'unknown' },
    photo_lottery: { announced_count: 28, submission_window_jst: '2021-02-12 18:00 to 2021-02-14 20:00', channel: 'Twitter', hashtag: '#AKBバレンタイン', entry: 'stream screenshot or comment', odds_and_outcome: 'unknown' },
    overseas_eligibility: 'unknown', viewer_count: 'unknown', individual_player_viewing: 'unknown',
  },
});
events.push({
  id: 'akb-2021-valentine-cooking-battle-as-run-group-history', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-02-12/2021-02-14', known_since: '2021-03-04', title: '手作りバレンタインバトル：官方回述三天七場配信完成',
  kind: 'valentine_cooking_battle_group_as_run_retrospective', source_ids: ['AKB15-S1992', 'AKB15-S1994'], claim_ids: ['AKB15-C2091'],
  verification_status: 'later official AKB notice states the three-day seven-session event had streamed; official chronology indexes all three dates',
  actual_attendance: 'Official group-level retrospective states the February 12–14 event had been streamed across three days and seven sessions. It does not identify the full as-run participant roster, each result, winners, 17Q VTR appearances, viewer or individual vote outcomes.',
  playability: 'research_only; an individual may have watched a chosen stream, missed it because live-only timing conflicted with life, heard a summary later, or had no exposure. These are fictional player paths, not evidence about actual people.',
  scope_note: 'As-run completion is supported only at the group/date-window and seven-session level. Keep every scheduled member name out of member-year event counts unless separate as-run participation evidence is found.',
  access: {
    group_event_window_supported: true, three_days_seven_sessions_stated_by_later_official_notice: true,
    official_chronicle_listed_dates: ['2021-02-12', '2021-02-13', '2021-02-14'],
    individual_as_run_roster: 'unknown', session_by_session_results: 'unknown', winning_teams: 'unknown',
    '17q_vtr_as_run_members': 'unknown', viewer_count: 'unknown', individual_vote_results: 'unknown',
    overseas_eligibility: 'unknown', individual_player_viewing: 'unknown', archive: false,
  },
});

matrix.rows.unshift({
  id: 'H471', subject: '情人節料理對決七場即時直播、免費禮物、抽選及臨時節目表調動',
  year_range: '2021-02-09 to 2021-03-04', claim_ids: claimDefs.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Two new official sources / five claims / two group event rows; zero individual member event rows, identities, point-years or member-date facts. Seven named sessions remain schedule-level; later official retrospective supports group-level completion only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate the announced seven-session roster from the later official group-level confirmation. Preserve the 2021-02-12 16:00 schedule change, live-only free platform access, no archive, optional no-purchase login gift, audience/commentator/MC vote categories, 17Q planned echo and Twitter photo draw. Keep winners, individual cast as-run, vote mechanics beyond stated categories, odds, viewer/access results unknown. Preserve student, shift-work, parent/care, overseas and casual-viewer options to watch one slot, skip, miss, or learn later. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceDefs.map((source) => `${P.sources}#${source.id}`), ...claimDefs.map((claim) => `${P.claims}#${claim.id}`), `${P.events}#akb-2021-valentine-cooking-battle-announced`, `${P.events}#akb-2021-valentine-cooking-battle-as-run-group-history`],
  note: 'Unknown: complete individual as-run list, per-session winners, whether and when each 17Q VTR appeared, individual audience vote aggregation, gift claims/sends, photo draw odds/winners/delivery, app and overseas eligibility, audience totals, or player access and outcomes.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
const latestAllowlist = "'H470'].includes(researchSummary.latest_research_batch)";
must(validator.includes(latestAllowlist), 'H471 cannot find the current latest-batch allowlists.');
validator = validator.replaceAll(latestAllowlist, "'H470','H471'].includes(researchSummary.latest_research_batch)");
const h471Check = [
  "check('H471 separates the scheduled Valentine cooking battle from its later group-level completion retrospective',()=>{",
  ` const sourceIdsExpected=['AKB15-S1993','AKB15-S1994'],claimIdsExpected=['AKB15-C2088','AKB15-C2089','AKB15-C2090','AKB15-C2091','AKB15-C2092'],scheduled=groupEvents.find(x=>x.id==='akb-2021-valentine-cooking-battle-announced'),live=groupEvents.find(x=>x.id==='akb-2021-valentine-cooking-battle-as-run-group-history'),row=historyMatrix.rows.find(x=>x.id==='H471'),report=readFileSync(resolve(root,'${P.report}'),'utf8');`,
  " requireValue(sourceIdsExpected.every(id=>sourceIds.has(id))&&claimIdsExpected.every(id=>claimIds.has(id))&&scheduled&&live,'H471 official sources, claims, scheduled row and separate group-level retrospective exist.');",
  " requireValue(scheduled.access.schedule.length===7&&scheduled.access.schedule.filter(x=>x.schedule_status==='updated_2021-02-12_16:00_jst').length===2&&scheduled.access.schedule.find(x=>x.date==='2021-02-13'&&x.time_jst==='12:00-13:00')?.team_a.join('|')==='岡部麟|篠崎彩奈'&&scheduled.access.schedule.find(x=>x.date==='2021-02-13'&&x.time_jst==='18:00-19:00')?.team_a.join('|')==='村山彩希|山根涼羽','H471 preserves all seven scheduled slots and the official 16:00 same-day changes.');",
  " requireValue(scheduled.access.platform==='17LIVE'&&scheduled.access.archive===false&&scheduled.access.vote_categories.audience===1&&scheduled.access.gift.purchase_required_by_notice===false&&scheduled.access.photo_lottery.announced_count===28&&scheduled.access['17q_followup'].winning_teams==='unknown','H471 retains free live-only access, stated vote categories, optional free gift, announced draw and unknown results.');",
  " requireValue(live.access.three_days_seven_sessions_stated_by_later_official_notice===true&&live.access.individual_as_run_roster==='unknown'&&live.access.session_by_session_results==='unknown'&&live.access.viewer_count==='unknown'&&live.access.individual_player_viewing==='unknown','H471 supports group completion while preserving roster, result, audience and individual-viewing unknowns.');",
  " requireValue(scheduled.member_ids.length===0&&live.member_ids.length===0&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1278&&memberRosterRegister.date_evidence.length===3535&&historyMatrix.counts.rows>=459&&historyMatrix.counts.checks>=458&&historyMatrix.counts.gap>=441&&row.runtime_status==='gap'&&row.runtime_verified===false&&researchSummary.h471_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H471 adds no member identities or person-years and remains research-only with the frozen runtime unchanged.');",
  '});',
].join('\n');
must(!validator.includes("check('H471 separates the scheduled Valentine cooking battle"), 'H471 validator block already exists.');
must(validator.includes('const result = {'), 'H471 validator result block not found.');
validator = validator.replace('const result = {', `${h471Check}\nconst result = {`);

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  latest_research_batch: 'H471',
  latest_research_batch_note: 'H471 separates the February 2021 seven-slot Valentine cooking-battle schedule and same-day changes from the later official group-level confirmation; as-run member roster, results, viewing and draw outcomes remain unknown.',
  latest_batch_sources_added: 2, latest_batch_claims_added: 5, latest_batch_group_events_added: 2, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_member_years_updated: 0, latest_batch_identities_added: 0,
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 0, latest_batch_runtime_changed: false,
  latest_research_batch_counts: { sources: 2, claims: 5, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  h471_sources_added: 2, h471_claims_added: 5, h471_group_events_added: 2, h471_group_events_updated: 0,
  h471_member_rows_added: 0, h471_identities_added: 0, h471_point_years_added: 0, h471_point_years_updated: 0, h471_date_facts_added: 0,
  h471_runtime_changed: false, h471_backup: backup,
});

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator);
write('PROGRESS.md', `## H471｜情人節料理直播、免費禮物與節目表調動（研究資料已寫入，驗收待跑）\n\n- 新增2條官方來源／5項主張／2個群體事件列；沒有新增個人成員事件、身份、人年或日期事實。\n- 分開保存2月9日節目預告、2月12日16:00正式調動及3月4日官方回述三天七場已配信；逐場勝隊、完整實演名單、觀眾結果與海外觀看資格保留unknown。\n- 暫計總數：1992來源／2085主張／1513群體事件／5335成員候選；421身份／1278點狀人年（完整分母unknown）／3535日期；矩陣459/458/441 gap。\n- H471 research-only；指定研究驗收器待跑；runtime／存檔／replay未改。詳見[H471研究稿](${P.report})。\n\n${read('PROGRESS.md')}`);
write('TASKS.md', `## H471｜情人節料理直播：已入庫，驗收待跑\n\n- [x] 核對官方七場預告、2月12日16:00兩場調動、免費禮物與無archive規則。\n- [x] 用3月4日官方回述確認團體層級三天七場曾配信；不把預告出演者轉成個人成員實演列。\n- [ ] 跑指定研究驗收器並更新完成交接；runtime／存檔／replay未驗，不標示為可玩。\n\n${read('TASKS.md')}`);
write('README.md', `## Latest research checkpoint — H471 (research applied; validator pending)\nFebruary 2021’s seven-session Valentine cooking livestream, its same-day schedule update, no-archive/free entry terms and later group-level completion are recorded separately. Individual as-run roster, winners and viewing outcomes remain unknown. Research-only.\n\n${read('README.md')}`);
write('SOURCE_INVENTORY.md', `## H471來源｜情人節料理直播與2月12日16:00臨時調動（AKB15-S1993–S1994）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n| AKB15-S1993 | AKB48官方：17LIVE料理對決七場安排、16:00調動與直播／禮物規則 | https://www.akb48.co.jp/news/detailpage/46111873 | A；官方直接開啟，名單為排程；不證明個別出席或收看。 |\n| AKB15-S1994 | AKB48官方：白色情人節公告回述料理對決三天七場已配信 | https://www.akb48.co.jp/news/detailpage/47165566 | A；後續團體層級回述，不提供逐場名單、勝隊或觀眾結果。 |\n\n${read('SOURCE_INVENTORY.md')}`);
write('RESEARCH_REPORT.md', `# H471研究進度｜情人節料理直播與臨時節目表調動\n\n2 official sources / 5 claims / 2 group event rows; zero member rows, identities, point-years or date facts. 1992 / 2085 / 1513 / 5335; 421 identities / 1278 point-years (denominator unknown) / 3535 date facts; matrix 459 / 458 / 441 gap. Research-only; validator pending. See [H471 report](${P.report}).\n\n${read('RESEARCH_REPORT.md')}`);
write('CODEX_HANDOFF.md', `## Latest checkpoint — H471 (research applied; validator pending)\n- Backup: ${backup}.\n- Two official sources confirm the scheduled seven Valentine cooking streams, February 12 16:00 schedule swaps and later group-level three-day/seven-session completion.\n- Keep the scheduled cast separate from the as-run unknown roster; do not invent winners, vote aggregation, 17Q VTR outcomes, audience or individual viewing.\n- Run only \`node scripts/validate-r15-research.mjs\`; no build, game or browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n${read('CODEX_HANDOFF.md')}`);
write('DEBUG_HANDOFF.md', `## Current checkpoint — H471 (research applied; validator pending)\n- Backup: ${backup}; no runtime changes.\n- Official 2021-02-12 page states its 16:00 JST schedule update and all seven planned slots; March 4 official retrospective says the event was streamed across three days/seven sessions. This does not establish an as-run individual roster or outcomes.\n- Run only \`node scripts/validate-r15-research.mjs\`; do not run build/game/browser tests.\n\n${read('DEBUG_HANDOFF.md')}`);
console.log(JSON.stringify({ batch: 'H471', sources: sourceDefs.length, claims: claimDefs.length, groupEventsAdded: 2, memberRows: 0, baselineTotals: { sources: sources.length, claims: claims.length, groupEvents: events.length, matrix: matrix.counts }, backup }, null, 2));
