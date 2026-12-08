import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = resolve(root, 'output/recovery/h238-pre-2026-11-06');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  scopes: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  report: 'docs/research/akb-2026-22nd-public-debut-snapshot-h238.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const unique = (values) => [...new Set(values)];
const backupFileCount = (dir) => {
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const child = resolve(dir, entry.name);
    count += entry.isDirectory() ? backupFileCount(child) : statSync(child).isFile() ? 1 : 0;
  }
  return count;
};
if (backupFileCount(backup) !== 18) throw new Error('Expected the verified 18-file H238 recovery snapshot before applying changes.');

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const scopes = read(paths.scopes);
const matrix = read(paths.matrix);
const members = [
  ['大西ゆな', 'akb-person:e10c60069e3b'],
  ['長谷川百々花', 'akb-person:1c6d97006275'],
  ['前田衣澄', 'akb-person:ae8734a12028'],
  ['山内利乃明', 'akb-person:9d362b4afb6c'],
];
const source = sources.find((row) => row.id === 'AKB15-S304');
const debutSource = sources.find((row) => row.id === 'AKB15-S305');
const claim = claims.find((row) => row.id === 'AKB15-C281');
const event = events.find((row) => row.id === 'akb-2026-22nd-handshake-schedule');
if (!source || !debutSource || !claim || !event) throw new Error('Missing existing 22nd debut/handshake source, claim, or schedule event.');
if (source.url !== 'https://cdn.akb48.co.jp/news/detailpage/485533917') throw new Error('Unexpected S304 source URL.');
if (debutSource.url !== 'https://cdn.akb48.co.jp/news/detailpage/484587463') throw new Error('Unexpected S305 source URL.');
source.retrieved_at = '2026-11-06';
source.retrieval_status = 'directly_opened';
source.observed_via = 'Directly opened the exact AKB48 official news page on 2026-11-06. It identifies the four 22期 research students, the 2026-10-04 Makuhari Messe event, 14:30–16:00 reception and 14:45–16:30 planned group-handshake window; it says 22期 do not join the live performance or bulk individual handshake, one serial-number ticket is used per queue, and health or capacity/timing conditions may change or end participation. This remains a schedule, not proof of the event-day attendance of each named member or any player.';
source.rights_status = 'Metadata and limited paraphrase only; no article body, photographs, video, or lyrics mirrored.';
debutSource.retrieval_status = 'directly_opened';
debutSource.retrieved_at = '2026-11-05';
debutSource.observed_via = 'Directly opened the exact AKB48 official announcement on 2026-11-05. It says the four named 22期 research students were unveiled at the daytime K-Arena Yokohama show on 2026-09-26 and lists future album photo-event schedules. This supports the event-bounded four-name public-presentation snapshot, not formal accession dates or a complete historical 22期 roster; later scheduled activities are not evidence of attendance.';
debutSource.rights_status = 'Metadata and limited paraphrase only; no article body, photographs, video, or lyrics mirrored.';
claim.claim = 'AKB48官方9月30日列明22期研究生四人預定參加10月4日幕張メッセ「東京握手会」的22期團體握手會：受理14:30–16:00、預定實施14:45–16:30；每次排隊使用一張応募抽選シリアルナンバー券。22期不參加舞台演出及まとめ出し個別握手；官方亦保留健康狀況、容量及時間變更的可能。這是預定安排，不證明四人當日實際出席、玩家持券／到場，亦不代表22期完整歷史名冊。';
claim.source_ids = unique([...(claim.source_ids ?? []), 'AKB15-S304']);
claim.verification_status = 'verified_direct_official_22nd_first_handshake_schedule; directly opened exact official detail page; schedule and limitations confirmed, individual attendance unconfirmed';
claim.date_precision = 'Official schedule is dated 2026-09-30 and planned for 2026-10-04; reception 14:30–16:00 and session 14:45–16:30 may change or close early.';
event.source_ids = unique([...(event.source_ids ?? []), 'AKB15-S304']);
event.scope_note = 'Official page directly lists four named 22期 research students for the scheduled 22期 group-handshake lane: 14:30–16:00 reception, 14:45–16:30 planned session, one serial-number ticket per queue; it excludes live performance and bulk individual handshake and warns schedules/cast may change. Preserve as an announcement, not proof of actual attendance or complete historical cohort membership.';
for (const [name, id] of members) {
  const row = memberEvents.find((item) => item.id === `akb15-member-2026-22-${name}-22nd-first-handshake-schedule`);
  if (!row || row.member_id !== id) throw new Error(`Expected existing canonical schedule row for ${name}.`);
  row.source_ids = unique([...(row.source_ids ?? []), 'AKB15-S304']);
  row.scope_note = 'The directly opened official schedule names this member for the planned 22期 group handshake at Makuhari Messe (reception 14:30–16:00; session 14:45–16:30), excludes stage performance and bulk individual handshake, and allows health/capacity/time changes. It is not proof of individual event-day participation or a player’s access.';
}

const scopeId = 'akb-2026-09-26-22nd-public-presentation-four-name-snapshot';
const snapshot = {
  id: scopeId,
  cohort_label: '22期',
  scope_type: 'official_event_scoped_public_presentation_named_snapshot',
  scope_date: '2026-09-26',
  official_announced_member_count: 4,
  scoped_roster_member_count: 4,
  count_status: 'official_article_names_four_22nd_research_students_unveiled_at_daytime_show',
  official_complete_name_list_available_to_this_review: true,
  name_list_capture_status: 'direct_official_page_opened_2026-11-05; bounded_to_the_four_people_named_as_unveiled_at_this_event',
  canonical_member_id_crosswalk_status: 'all_four_named_people_exactly_map_to_existing_canonical_member_ids',
  canonical_member_ids: members.map(([, id]) => id),
  member_name_rows: members.map(([name, id]) => ({ name_ja: name, canonical_member_id: id })),
  source_ids: ['AKB15-S305'],
  claim_ids: ['AKB15-C280'],
  scope_note: 'This is a four-person snapshot of the 2026-09-26 daytime public presentation named in the directly opened official announcement. The four identities map exactly to existing canonical rows. It is not the complete 22期 historical roster, not a formal accession-date record, and not proof that no other cohort members existed outside this event-scoped presentation. Keep the full historical cohort denominator unknown.',
  full_historical_cohort_denominator: null,
};
const existingScope = scopes.scopes.findIndex((row) => row.id === scopeId);
if (existingScope < 0) scopes.scopes.push(snapshot);
else scopes.scopes[existingScope] = snapshot;

const h24 = matrix.rows.find((row) => row.id === 'H24');
if (!h24) throw new Error('History matrix H24 is missing.');
h24.evidence = unique([...(h24.evidence ?? []), `${paths.scopes}#${scopeId}`, `${paths.sources}#AKB15-S304`]);
const scopeContract = ' H238 keeps the 2026-09-26 22期 four-name public-presentation snapshot event-scoped and distinct from a full generation roster; the full historical denominator remains null. The directly opened 10/4 schedule distinguishes reception from planned session times, serial-ticket eligibility, exclusions from stage and bulk individual handshake, and possible timing/cast changes. No attendance or runtime playability is inferred.';
if (!h24.acceptance_contract.includes('H238 keeps')) h24.acceptance_contract += scopeContract;

const report = `# H238 — 22期公開亮相名單快照與首次握手安排（2026-11-06）\n\n## 範圍與來源\n\n- [AKB48官方22期写真会公告](https://www.akb48.co.jp/news/detailpage/484587463/)（AKB15-S305）直讀記錄四名研究生於2026-09-26「AKB48 THREE CONCEPTS LIVE」昼公演公開亮相：大西ゆな、長谷川百々花、前田衣澄、山内利乃明。此處建成一個「公開亮相活動快照」，四名映射到既有canonical身份。\n- [AKB48官方22期東京握手會詳細公告](https://cdn.akb48.co.jp/news/detailpage/485533917)（AKB15-S304）已於本輪直讀；頁面日期為2026-09-30。它列明10月4日幕張メッセ的22期研究生グループ握手會，受理14:30–16:00、預定時段14:45–16:30；四名參與者、每次排隊一張序號券，22期不參加舞台演出或まとめ出し個別握手。健康、名額及時段變化保留；公告不證明任何一人當日完場或玩家到場。\n\n## 名冊與日期判讀\n\n此快照的完整性只限「官方該公告點名的四人公開亮相」，不是完整22期名單，也不是正式加入日／活動期起始日。四人2026人年本已在索引中；本批新增0人年、0成員候選，不以同一亮相或同一握手安排湊年度題材。22期完整名冊分母及完整人年分母仍為unknown。\n\n## 玩法研究（research-only）\n\n- 本地生活圈玩家要先衡量去幕張的交通、可支配收入、工作／課業與照顧安排；已有序號券仍須在有限受理窗口內到場。\n- 海外或遠距新飯可以只在消息中認識四人；即使觀看當日舞台直播，22期也不在舞台表演名單內，因此不能把「看直播」寫成看見她們演出或與她們握手。\n- 玩家可以跳過、等下一次照片會、因為錯過截止時間而只留下新聞片段，或日後由介紹影片回頭認識。這些是作者設計路徑，並非歷史玩家個案。\n- 未核實10月4日實際最終完成cast及四人個別參與狀態；截至世界資料截止日2026-10-23，11月／12月照片會仍只屬未來預告。\n\n## 資料變更與驗收邊界\n\n- 新增1筆event-scoped roster snapshot；更新既有S304的直讀狀態與C281、活動／四筆排程候選的來源說明。\n- source／claim／group-event/member-event候選／已核人年總數不變；範圍快照由3增至4，涵蓋cohort path由1增至2，有界具名名單由2增至3；cross-snapshot身份下限仍49。\n- 49/49完整歷史名冊分母、49/49完整人年分母均unknown。H24仍是research-only；不改runtime、存檔、replay或v0.11凍結。\n`;
write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.scopes, scopes);
write(paths.matrix, matrix);
write(paths.report, report);
console.log(JSON.stringify({ batch: 'H238', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, rosterScopeCount: scopes.scopes.length, addedScope: existingScope < 0, knownMemberYearsAdded: 0, runtimeChanged: false }, null, 2));
