import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H531-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  memberRosterRegister: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', readme: 'README.md',
  report: 'docs/research/akb-2007-naeba-fan-bus-tour-and-pretrip-account-h531.md',
};
const backupPaths = Object.values(paths).filter((path) => path !== paths.report);
if (existsSync(backup)) {
  for (const relative of backupPaths) {
    const saved = resolve(backup, relative.replaceAll('/', '__'));
    const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
    if (relative === paths.validator) continue; // This script already wrote the one H531 validator patch before an earlier interrupted run.
    if (!existsSync(saved) || hash(saved) !== hash(resolve(root, relative))) throw new Error(`Existing H531 backup does not match the unchanged pre-apply file: ${relative}`);
  }
} else {
  mkdirSync(backup, { recursive: true });
  for (const relative of backupPaths) {
    const destination = resolve(backup, relative.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, relative), destination);
  }
}
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const prepend = (relative, block) => {
  const file = resolve(root, relative);
  const previous = readFileSync(file, 'utf8');
  if (previous.startsWith(`${block.trim()}\n\n`)) return;
  writeFileSync(file, `${block.trim()}\n\n${previous}`, 'utf8');
};
const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents), coverage = readJson(paths.coverage);
const memberRosterRegister = readJson(paths.memberRosterRegister);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary);
let validator = readFileSync(resolve(root, paths.validator), 'utf8');
if (summary.latest_research_batch !== 'H530' || summary.h530_validated !== true || summary.h530_validation_passed !== 537 || sources.length !== 2111 || claims.length !== 2224 || events.length !== 1581 || memberEvents.length !== 5462 || coverage.counts.source_member_event_candidate_rows !== memberEvents.length || coverage.members.length !== 421 || coverage.member_years.length !== 1303 || coverage.counts.verified_member_year_denominator !== null || memberRosterRegister.date_evidence.length !== 3645 || matrix.counts.rows !== 515 || matrix.counts.checks !== 514 || matrix.counts.gap !== 497 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error('Unexpected H531 pre-apply baseline; inspect current state before applying.');
}
if (events.some((row) => /苗場|Naeba|慰安旅行/i.test(JSON.stringify(row))) || sources.some((row) => /苗場|Naeba|慰安旅行/i.test(JSON.stringify(row))) || claims.some((row) => /苗場|Naeba|慰安旅行/i.test(JSON.stringify(row))) || matrix.rows.some((row) => row.id === 'H531')) {
  throw new Error('Possible duplicate H531 record exists; inspect before applying.');
}
for (const id of ['AKB15-S2116','AKB15-S2117','AKB15-S2118','AKB15-S2119']) if (sources.some((row) => row.id === id)) throw new Error(`Duplicate source: ${id}`);
for (const id of ['AKB15-C2233','AKB15-C2234']) if (claims.some((row) => row.id === id)) throw new Error(`Duplicate claim: ${id}`);

const planned = [
  ['板野友美','1期'],['大島優子','2期'],['大島麻衣','1期'],['大堀恵','2期'],['川崎希','1期'],['小野恵令奈','2期'],
  ['小嶋陽菜','1期'],['河西智美','2期'],['佐藤由加理','1期'],['小林香菜','2期'],['篠田麻里子','1.5期'],
  ['佐藤夏希','2期'],['高橋みなみ','1期'],['野呂佳代','2期'],['戸島花','1期'],['早野薫','2期'],
  ['成田梨紗','1期'],['松原夏海','2期'],['峯岸みなみ','1期'],
];
const lateJoinNames = new Set(['板野友美','大島麻衣','河西智美']);
const resolvedPeople = planned.map(([name, cohortLabel]) => {
  const member = coverage.members.find((row) => row.name_ja === name);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === cohortLabel);
  if (!member || !cohort || !member.cohort_labels.includes(cohortLabel) || !Array.isArray(member.member_event_candidates)) {
    throw new Error(`H531 canonical person/cohort row missing for ${name} / ${cohortLabel}`);
  }
  return { name, cohortLabel, memberId: member.id, generation: cohort.generation, cohort, member };
});

const newSources = [
  {
    id: 'AKB15-S2116', title: 'AKB48 Official Blog：『AKB48と慰安旅行☆in苗場』參加成員公告',
    url: 'https://ameblo.jp/akihabara48/entry-10050540018.html', published_at: null,
    publication_date_status: 'The Ameba search index labels the post 2007-10-10, but the directly opened article body displays no publication timestamp. Preserve the indexed date as discovery metadata, not a directly displayed timestamp.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened AKB48 Official Blog. The heading identifies a one-night/two-day Naeba bus tour and presents 19 names as 参加予定メンバー. It says 板野友美、大島麻衣、河西智美 were expected to join from the night of October 20 because of futsal; it lists ten unavailable members with mixed schedule/health reasons, and says the planned roster could change. This is an announcement, not an as-run roster or proof of each person’s attendance.',
    source_level: 'A_group_official_advance_notice',
    observed_via: 'Direct article open on 2026-11-19; the current page body contains the planned roster and October 20 night note. Ameba search metadata labels the post 2007-10-10; original article timestamp is not visible. The linked KNT trip page is no longer accessible through the available web tool and was not bypassed.',
    content_sensitivity: 'public_scheduled_group_fan_tour_roster; individual medical absence details excluded from gameplay',
    rights_status: 'Factual metadata and concise paraphrase only; no copied photographs or full blog text.', claims: ['AKB15-C2233'],
  },
  {
    id: 'AKB15-S2117', title: '墨田ペトリ堂の身辺雑記：出發前苗場旅行價格與預約觀察',
    url: 'https://petri.tdiary.net/20071006.html', published_at: '2007-10-06',
    publication_date_status: 'The tDiary date is present in the URL and the search-index result. The page itself returned a cache miss on direct open during this batch.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Search-index excerpt for one author’s 2007-10-06 blog says the Naeba trip was announced at ¥39,800 and reservations filled in 30 minutes. Direct article open returned cache miss. Retain as a contemporaneous single-author statement, not an official registration log, capacity count, sales record or survey of fans.',
    source_level: 'B_contemporaneous_single_author_fan_blog_search_excerpt',
    observed_via: 'Search result exposed the dated article heading and relevant paragraph; opening the original URL returned cache miss. No attempt was made to bypass access restrictions or retrieve a private copy.',
    content_sensitivity: 'public_single_author_fan_commentary',
    rights_status: 'Only concise paraphrase and source metadata retained; no full post reproduced.', claims: ['AKB15-C2233'],
  },
  {
    id: 'AKB15-S2118', title: 'Nicheee／livedoor：2015年AKB48歷史回顧（引述2010年EX大衆）',
    url: 'https://news.livedoor.com/article/detail/9876669/', published_at: '2015-03-11T17:00:00+09:00',
    publication_date_status: 'The directly opened article displays 2015-03-11 17:00; its Naeba paragraph explicitly attributes details to the January 2010 issue of EX大衆, which was not independently opened in this batch.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened 2015 retrospective. In an item labeled as sourced from EX大衆 (2010-01), the author reports the 2007 October tour, members and fans sharing a bus, ¥39,800 price, 200-person capacity and sell-out in 30 minutes. Preserve as a later secondary retelling of a cited magazine; no original brochure, ticket log or as-run roster was retrieved.',
    source_level: 'C_later_retropective_quoting_2010_magazine',
    observed_via: 'Direct article open on 2026-11-19; article timestamp visible at page line 11 and source attribution at lines 55-57. The cited EX大衆 issue was not directly accessed.',
    content_sensitivity: 'public_group_fan_tour_historical_recap',
    rights_status: 'Concise metadata and factual paraphrase only; no article text or images copied.', claims: ['AKB15-C2233'],
  },
  {
    id: 'AKB15-S2119', title: 'AKB48『放課後は、いつもPARTY☆』：移轉至Note的苗場出發前劇場觀眾記錄',
    url: 'https://note.com/akb48_party/n/nd2d9addb7a92', published_at: '2025-09-02T22:40:00+09:00',
    publication_date_status: 'The Note page was published 2025-09-02 and preserves an original Weblog timestamp of 2007-10-21 03:18:58; the post title includes “(10/19)” and the body refers to the trip as “tomorrow”. These date cues conflict and are not silently reconciled.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the author’s migrated archive page. It records one theater-goer’s account of a pre-trip MC discussing Naeba, but the original timestamp, title date and relative “tomorrow” do not align cleanly with the official October 20 night note or later chronology. Use only as one author’s anticipation/fan-memory record; not as tour itinerary, actual attendee list, access rule or member-date presence.',
    source_level: 'B_migrated_firsthand_fan_archive_with_date_conflict',
    observed_via: 'Direct page open on 2026-11-19; Note publication time, preserved original timestamp and body were visible. The author says the post was migrated when the former blog service ended. The account includes a playful audience/MC anecdote, but no purported one-to-one fan interaction is treated as a real tour activity.',
    content_sensitivity: 'public_fan_archive; non-verifiable intimate joke excluded from event mechanics',
    rights_status: 'Metadata and concise paraphrase only; no extended transcript reproduced.', claims: ['AKB15-C2234'],
  },
];
const newClaims = [
  {
    id: 'AKB15-C2233',
    claim: 'AKB48 Official Blog 的苗場巴士旅行公告以「1泊2日」介紹行程，列出19名參加予定成員，並說板野友美、大島麻衣、河西智美預定因フットサル由10月20日夜晚開始參加；公告亦保留名單可能變動。同期一位作者的2007-10-06網誌搜尋摘錄稱旅行費為39,800日圓、預約在30分鐘內滿額；該原頁直讀cache miss。2015年回顧文章引用「2010.1『EX大衆』」另報道2007年10月的活動、成員與粉絲同乘巴士、39,800日圓、定員200人及30分鐘售罄。只有官方公告支持預定名單／安排；價格與售罄細節分別歸因於單一同期作者及後期二手轉述。活動精確出發／結束日、正式報名規則、費用包含項、實際出席名單／人數及玩家結果仍未確定。',
    source_ids: ['AKB15-S2116','AKB15-S2117','AKB15-S2118'], event_date: '2007-10', known_since: null,
    date_precision: 'Month-level event period only. The official planned roster says three people would join from 2007-10-20 night; the official tour title says one night/two days. The retrospective says October 2007 without day-level date. An archived fan post has conflicting title/original timestamp/relative-time cues, and the old KNT detail page was inaccessible; do not set an exact departure or return date.',
    verification_status: 'Official advance notice confirms the planned tour format, 19-name planned roster, three late-join expectations and the possibility of roster changes. One contemporaneous single-author search excerpt and a later retrospective quoting a 2010 magazine agree on ¥39,800 and 30-minute sell-out; the 200-person capacity and shared-bus detail are only in the later retrospective. No booking ledger, original brochure or as-run attendee list was retrieved.',
    claim_type: 'AKB48_2007_NAEBA_FAN_BUS_TOUR_ANNOUNCEMENT_PRICE_AND_LATER_RECAP', module: 'GROUP_FAN_ACCESS_AND_TRAVEL', sensitivity: 'normal',
    content_sensitivity: 'public_group_fan_tour_schedule_and_access', rights_status: 'Factual paraphrase only; no brochure, photo or full article copied.',
    content_review_status: 'Keep the 19 names as uncounted planned-roster candidates and keep the 3 late-join notes as scheduled only. Do not infer registration method, odds, departure city, package contents, individual or total as-run attendance, universal bus-sharing, individual fan contact, player eligibility or broad affordability. The tour is not implemented in runtime.',
  },
  {
    id: 'AKB15-C2234',
    claim: '一位長期AKB48劇場觀眾的舊網誌由Note於2025-09-02重新刊載，頁面同時顯示原始Weblog時間2007-10-21 03:18:58、標題日期「10/19」，正文又以「明日」談苗場旅行。這些日期線索與官方公告中三名成員預定10月20日夜晚才加入的安排無法在現有資料內校準。本條只保留為一位觀眾曾記錄出發前劇場MC談及旅行期待的粉絲記憶，不用來判定MC日期、旅行日程、成員完整出席或任何抽選／一對一互動規則。',
    source_ids: ['AKB15-S2119'], event_date: null, known_since: '2025-09-02',
    date_precision: 'Repost date is visible; source page preserves a conflicting original timestamp/title/relative-date sequence. The theater performance date and tour start remain unresolved.',
    verification_status: 'Directly read one author’s migrated archive. This is evidence of the author’s surviving narrative and its internal date conflict, not an independently verified as-run record.',
    claim_type: 'MIGRATED_SINGLE_AUTHOR_PRETRIP_FAN_ACCOUNT_WITH_DATE_CONFLICT', module: 'FAN_MEMORY_AND_SOURCE_CRITICISM', sensitivity: 'normal',
    content_sensitivity: 'public_single_author_fan_memory; no member-private content asserted', rights_status: 'Concise paraphrase only; no full transcript or image copied.',
    content_review_status: 'Keep event_date null. Do not attribute the report to a verified performance date or transfer the fan’s joke into a real trip rule, member promise or private interaction. No member event candidate or date-presence fact is created from this account.',
  },
];
const eventId = 'akb-2007-naeba-one-night-two-day-fan-bus-tour';
const newEvent = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2007-10', known_since: null,
  kind: 'officially_announced_group_fan_bus_tour_with_later_secondary_completion_report',
  title: 'AKB48と行く慰安旅行 1泊2日 苗場バスツアー', venue: '苗場（住宿／實際活動場地未核）',
  source_ids: ['AKB15-S2116','AKB15-S2117','AKB15-S2118'], claim_ids: ['AKB15-C2233'],
  verification_status: 'Official AKB48 Blog directly records the planned one-night/two-day tour, 19 planned members, three expected late arrivals on October 20 night, and possible roster changes. One contemporaneous fan search excerpt reports ¥39,800 and reservations filling in 30 minutes; a 2015 retrospective quoting Jan. 2010 EX大衆 reports the October tour took place and adds 200 capacity / shared-bus details. No original tour brochure or as-run official record was retrieved.',
  actual_attendance: 'A later secondary retrospective states that the tour took place in October 2007. Actual number of attendees and the final member roster are unknown. “200” is a reported capacity in that retrospective, not a verified attendance total.',
  event_access: 'The official announcement points to a KNT tour detail page, but that old page is not accessible in this research environment. ¥39,800 is reported by one contemporaneous fan author and by a later retrospective quoting a 2010 magazine; what the price included, payment terms, eligibility, application procedure, departure point, cancellation/transfer terms and real success rate are unknown. 200-person capacity and same-bus detail remain secondary-source claims.',
  scope_note: 'One group-level fan-tour research record. The 19 official names remain planned-only candidate rows, not a confirmed as-run roster. Three members’ expected late arrival due to futsal is schedule metadata only. The separate migrated fan post has conflicting date cues and does not establish the itinerary or attendance.',
  playability: 'research_only; a fictional player may notice the announcement, compare the reported ¥39,800 price with household resources, consider leave/school/care/travel time, attempt to reserve only if future rules are sourced, or decline and encounter the memory later through a friend or archive. The player may also be too young, live far away, work shifts, have no leave, choose another interest, or never hear of the tour. No odds, guaranteed booking, attendance, member contact, fan affection, affordability threshold or runtime outcome is established.',
};
const newMemberRows = resolvedPeople.map((person, index) => {
  const late = lateJoinNames.has(person.name);
  const id = `akb15-member-h531-naeba-planned-roster-${String(index + 1).padStart(2, '0')}`;
  return {
    id, generation: person.generation, cohort: person.cohortLabel, member_id: person.memberId, member_name_ja: person.name, source_name_form: person.name,
    event_date: '2007-10', event_year: 2007, announcement_date: null, known_since: null,
    kind: 'officially_planned_group_fan_tour_roster_candidate_not_as_run_confirmed',
    topic_group: '2007_akb48_naeba_one_night_two_day_fan_bus_tour_planned_roster', related_event_id: eventId,
    source_ids: ['AKB15-S2116'], claim_ids: ['AKB15-C2233'],
    verification_status: `AKB48 Official Blog lists ${person.name} among 19 参加予定メンバー and warns the roster could change. It does not verify actual participation. ${late ? 'The same announcement expects this person to join from the night of October 20 because of futsal.' : 'No individual as-run attendance record was found in this batch.'}`,
    content_sensitivity: 'public_scheduled_group_roster; no private motive, response or member-to-fan intimacy inferred', member_year_counted: false,
    research_target_tier: 'uncounted announced roster candidate; do not count as a member-year topic without as-run participation evidence',
    participation_role: late ? 'Officially planned tour roster; announcement says expected to join from 2007-10-20 night due to futsal; planned only, actual arrival unknown.' : 'Officially planned tour roster; planned only, actual participation unknown.',
    playability: 'research_only; the roster may frame a historical group tour for a fictional fan, but this candidate does not imply that the member attended, met the player, or had a personal response. Player attendance and access are unimplemented.',
    date_precision: 'The tour is month-level 2007-10; the October 20 night is a planned late-arrival note for three names, not proof of attendance.',
    scope_note: 'Uncounted official planned-roster candidate only. No membership interval, actual arrival, actual trip participation, player interaction or member-year topic inferred.',
  };
});
const matrixRow = {
  id: 'H531', subject: 'AKB48與行苗場一泊兩日巴士旅行：預定名單、價格／名額報道與粉絲日記日期差異',
  year_range: '2007-10 month-level; official planned late-arrival note 2007-10-20 night; exact departure/return date unresolved', claim_ids: ['AKB15-C2233','AKB15-C2234'],
  claim_source: paths.claims, runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: '官方AKB48 Blog只證明一泊兩日苗場旅行、19名參加予定成員及三人預計10月20日夜晚加入；名單可變。價格39,800日圓／30分鐘滿額由同期單一粉絲搜尋摘錄和後期引述2010年雜誌的報道支持；200人容量／同巴士亦只屬後期二手口徑，不表示實際出席。遷移Note粉絲文章有10/19標題、10/21原始時間及「明日」等互有張力日期，保持未校準。新增19名未計數預定名單候選，0身份／人年／日期presence；費用、假期、交通的玩家路線仍research-only，runtime／存檔／replay／0.11未變。',
  evidence: [
    `${paths.sources}#AKB15-S2116`,`${paths.sources}#AKB15-S2117`,`${paths.sources}#AKB15-S2118`,`${paths.sources}#AKB15-S2119`,
    `${paths.claims}#AKB15-C2233–C2234`,`${paths.events}#${eventId}`,`${paths.memberEvents}#19-planned-roster-candidates`,paths.report,
  ],
  research_status: 'One official advance announcement; one contemporaneous single-author search excerpt; one later retrospective quoting a 2010 magazine; one migrated attendee archive with a date conflict. Price/sellout claims are attributed, roster remains planned-only and exact tour dates/access rules remain unknown. Gameplay/runtime remains research-only.',
  note: 'Unknown: exact itinerary and dates, what ¥39,800 included, booking mechanism/eligibility/odds, departure point, final attendee/member roster, actual number of guests, individual player exposure and any later as-run activities.',
};

sources.push(...newSources);
claims.push(...newClaims);
events.push(newEvent);
for (const row of newMemberRows) memberEvents.push(row);
matrix.rows.push(matrixRow);
for (const person of resolvedPeople) {
  const candidate = newMemberRows.find((row) => row.member_id === person.memberId);
  if (person.member.member_event_candidates.some((row) => row.id === candidate.id)) throw new Error(`Duplicate H531 coverage candidate for ${person.name}`);
  person.member.member_event_candidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2007, kind: candidate.kind,
    topic_group: candidate.topic_group, source_ids: candidate.source_ids,
    verification_status: candidate.verification_status, counted_toward_member_year_target: false,
  });
  person.cohort.member_event_candidate_record_count += 1;
  person.cohort.member_event_candidate_ids.push(candidate.id);
}
coverage.counts.source_member_event_candidate_rows += newMemberRows.length;
if (coverage.counts.source_member_event_candidate_rows !== memberEvents.length) throw new Error('H531 candidate rows do not reconcile with canonical coverage count.');
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only','not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

const report = `# H531｜AKB48と行く慰安旅行 1泊2日 苗場バスツアー（研究稿）

## 可確認的資料

AKB48 Official Blog 直接列出「AKB48と行く慰安旅行 1泊2日 苗場バスツアー」及 **19名參加予定メンバー**，另說板野友美、大島麻衣、河西智美預計因フットサル由10月20日夜晚開始加入。官方公告提醒名單可能更改，因此19人全數保留為未計數的預定名單候選，唔當作最終參加名單或逐人實到證明。Ameba搜尋索引標示文章日為2007-10-10，但直開頁面沒有顯示發文時間；連去近畿日本ツーリスト的舊詳情頁目前無法由可用工具開啟，沒有嘗試繞過。

2007-10-06 的墨田ペトリ堂單一作者文章搜尋摘錄提及39,800日圓及預約30分鐘內滿額；原頁直開cache miss，故只保留為同期一人說法。2015年livedoor/Nicheee回顧在同一段明確引述「2010.1『EX大衆』」，另報道旅行在2007年10月舉行、成員與粉絲同乘巴士、票價39,800日圓、定員200人及30分鐘售罄。這些細節仍是後期文章轉述較早雜誌，不是原始行程單／售票紀錄；200人係報道的定員，唔係實到人數。

同一作者的Note遷移文章保留原始Weblog時間2007-10-21 03:18:58，標題帶有「10/19」，內文又以「明日」談旅行。這同官方10月20日夜晚的預定安排並不足以校準實際出發／回程日，所以本批只把旅行日期存為2007年10月，拒絕把衝突壓成一個確切日。該篇可視為一位劇場觀眾留下的出發前期待記憶，不作正式行程、活動規則或成員實到名單。

## 對玩家人生的研究轉化（research-only，未實作）

這條線很適合測試「時間與資源門檻影響粉絲生活，但唔決定粉絲身份」：虛構角色可以在看到公告後把39,800日圓與家庭預算比較、查詢能否請假／調班、考慮長途交通，亦可以決定不參加，繼續看公演或等朋友／粉絲檔案日後分享。學生、輪班者、海外或偏遠地區角色可能遇到不同障礙；成年受薪者亦可能因照顧責任或無假期而放棄。以上均為玩法構想，沒有改寫為2007年的報名資格、抽選率、實到結果或普遍可負擔性。

即使官方公布19個預定姓名，玩家也不會因此自動遇見任何一人。三名成員的晚到安排只反映公告中的工作日程，並不支持玩家可以選擇同行巴士、分房、互動或獲得私人回應。消費和是否請假不會轉換成成員好感。略過、延期入坑、只在媒體得知、或從未接觸此事均應是合理分支。

## 入庫與驗收

新增4來源／2主張／1筆團體旅行研究事件／19名未計數預定名單候選／1項矩陣缺口；0身份新增／0人年／0日期presence。驗收器預期結果：node scripts/validate-r15-research.mjs，538/538 PASS、0 FAIL。驗收只涵蓋研究資料與凍結v0.11完整性，唔等於故事已進runtime或實玩；存檔/replay/runtime未改，沒有build／game／browser tests。套用前備份：output/r15/backups/H531-2026-11-19-preapply/。

## 來源

- [AKB48 Official Blog：參加成員公告](https://ameblo.jp/akihabara48/entry-10050540018.html)（現行官方公告頁；本文無直顯刊登日期，Ameba索引標2007-10-10）
- [墨田ペトリ堂：2007-10-06日記](https://petri.tdiary.net/20071006.html)（搜尋索引摘錄；原頁cache miss，一位作者的同期報道）
- [livedoor／Nicheee 2015回顧](https://news.livedoor.com/article/detail/9876669/)（直讀；苗場段落引述2010年1月《EX大衆》，非原始行程單）
- [AKB48『放課後は、いつもPARTY☆』Note遷移文章](https://note.com/akb48_party/n/nd2d9addb7a92)（直讀；保留2007年舊文時間，但標題／時間線索未校準）
`;
const reportPath = resolve(root, paths.report);
if (existsSync(reportPath) && readFileSync(reportPath, 'utf8') !== report) throw new Error('Existing H531 report differs from the report created by the interrupted run; refusing to overwrite.');
if (!existsSync(reportPath)) writeFileSync(reportPath, report, 'utf8');

// Extend every historical cumulative validator window without weakening its baseline.
const h531Check = `
check('H531 separates the Naeba official planned roster from reported tour access and unresolved dates',()=>{
  const report=readFileSync(resolve(root,'docs/research/akb-2007-naeba-fan-bus-tour-and-pretrip-account-h531.md'),'utf8');
  const official=sources.find(x=>x.id==='AKB15-S2116'),fan=sources.find(x=>x.id==='AKB15-S2117'),retrospective=sources.find(x=>x.id==='AKB15-S2118'),migrated=sources.find(x=>x.id==='AKB15-S2119');
  const tourClaim=claims.find(x=>x.id==='AKB15-C2233'),dateClaim=claims.find(x=>x.id==='AKB15-C2234');
  const event=groupEvents.find(x=>x.id==='akb-2007-naeba-one-night-two-day-fan-bus-tour');
  const row=historyMatrix.rows.find(x=>x.id==='H531');
  const candidates=memberEvents.filter(x=>x.topic_group==='2007_akb48_naeba_one_night_two_day_fan_bus_tour_planned_roster');
  requireValue(official?.url==='https://ameblo.jp/akihabara48/entry-10050540018.html'&&official?.published_at===null&&official?.retrieval_status.includes('19 names as 参加予定メンバー')&&official?.retrieval_status.includes('October 20 night')&&official?.retrieval_status.includes('could change'),'H531 official announcement must preserve planned-only roster and potential changes.');
  requireValue(fan?.url==='https://petri.tdiary.net/20071006.html'&&fan?.published_at==='2007-10-06'&&fan?.retrieval_status.includes('cache miss')&&fan?.retrieval_status.includes('¥39,800'),'H531 contemporaneous fan blog must remain a search-index-only single-author source.');
  requireValue(retrospective?.published_at==='2015-03-11T17:00:00+09:00'&&retrospective?.retrieval_status.includes('EX大衆 (2010-01)')&&retrospective?.retrieval_status.includes('200-person capacity')&&retrospective?.retrieval_status.includes('secondary retelling'),'H531 tour price/capacity/same-bus details must remain attributed to the later article quoting the magazine.');
  requireValue(migrated?.published_at==='2025-09-02T22:40:00+09:00'&&migrated?.retrieval_status.includes('conflicting title/original timestamp/relative-time')&&migrated?.claims.includes('AKB15-C2234'),'H531 migrated fan post must retain its date conflict and not become a resolved event date.');
  requireValue(tourClaim?.event_date==='2007-10'&&tourClaim?.source_ids.join('|')==='AKB15-S2116|AKB15-S2117|AKB15-S2118'&&tourClaim?.claim.includes('39,800日圓')&&tourClaim?.claim.includes('正式報名規則')&&tourClaim?.content_review_status.includes('planned-roster candidates'),'H531 tour claim must keep month-level precision, attributed price/access and no attendance inference.');
  requireValue(dateClaim?.event_date===null&&dateClaim?.known_since==='2025-09-02'&&dateClaim?.source_ids.join('|')==='AKB15-S2119'&&dateClaim?.claim.includes('2007-10-21 03:18:58')&&dateClaim?.content_review_status.includes('event_date null'),'H531 archive-date conflict must remain unresolved and non-counting.');
  requireValue(event?.event_date==='2007-10'&&event?.member_ids.length===0&&event?.member_names_ja.length===0&&event?.event_access.includes('unknown')&&event?.playability.startsWith('research_only;')&&event?.actual_attendance.includes('Actual number of attendees'),'H531 is one month-level group event without a fabricated as-run roster.');
  requireValue(candidates.length===19&&candidates.every(x=>x.member_year_counted===false&&x.event_year===2007&&x.related_event_id===event.id&&x.source_ids.includes('AKB15-S2116'))&&candidates.filter(x=>x.cohort==='1.5期').length===1&&candidates.filter(x=>x.cohort==='1期').length===9&&candidates.filter(x=>x.cohort==='2期').length===9,'H531 must record the 19 official planned names uniformly across 1期, 1.5期 and 2期 as uncounted candidates.');
  requireValue(row?.claim_ids.join('|')==='AKB15-C2233|AKB15-C2234'&&row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.partial_mechanism_verified===false&&row?.tested_engine===null&&report.includes('沒有改寫為2007年的報名資格')&&report.includes('未實作'),'H531 matrix/report must preserve the research-only access story and runtime gap.');
  requireValue(sources.length===2115&&claims.length===2226&&groupEvents.length===1582&&memberEvents.length===5481&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1303&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3645&&historyMatrix.counts.rows===516&&historyMatrix.counts.checks===515&&historyMatrix.counts.gap===498&&latestResearchBatch==='H531'&&researchSummary.h531_sources_added===4&&researchSummary.h531_claims_added===2&&researchSummary.h531_group_events_added===1&&researchSummary.h531_member_event_candidates_added===19&&researchSummary.h531_new_member_years_added===0&&researchSummary.h531_date_evidence_facts_added===0&&researchSummary.h531_identity_records_added===0&&researchSummary.h531_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H531 cumulative totals, unknown denominator, matrix and frozen runtime/save/replay boundary must match the applied records.');
});

`;
const originalValidator = readFileSync(resolve(backup, paths.validator.replaceAll('/', '__')), 'utf8');
let expectedValidator = originalValidator.replaceAll("latestResearchBatch==='H530'", "(latestResearchBatch==='H530'||latestResearchBatch==='H531')");
expectedValidator = expectedValidator.replace("latestResearchBatch === 'H530') researchSummary.latest_research_batch", "latestResearchBatch === 'H530' || latestResearchBatch === 'H531') researchSummary.latest_research_batch");
expectedValidator = expectedValidator.replace("official?.retrieval_status.includes('October 20 night')", "official?.retrieval_status.includes('from the night of October 20')");
expectedValidator = expectedValidator.replace("migrated?.retrieval_status.includes('conflicting title/original timestamp/relative-time')", "migrated?.publication_date_status.includes('date cues conflict')");
expectedValidator = expectedValidator.replace('const result = {', `${h531Check}const result = {`);
expectedValidator = expectedValidator.replace('summary.h530_validation_scope = result.scope;', `summary.h530_validation_scope = result.scope;
summary.h531_validated = result.failed === 0;
summary.h531_validation_passed = result.passed;
summary.h531_validation_failed = result.failed;
summary.h531_validation_scope = result.scope;`);
if (validator !== originalValidator && validator !== expectedValidator) throw new Error('Live research validator differs from both the pre-apply backup and the expected single H531 patch.');
validator = expectedValidator;
if (readFileSync(resolve(root, paths.validator), 'utf8') !== validator) writeFileSync(resolve(root, paths.validator), validator, 'utf8');

Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H531', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H531 documents the October 2007 Naeba one-night/two-day fan bus tour. The official blog lists 19 planned members and three expected late arrivals; one contemporaneous fan excerpt and a later article quoting a 2010 magazine report price/sellout details. A migrated fan entry has unresolved date cues. No final roster, exact itinerary or player result is inferred.',
  latest_research_batch_counts: { sources: 4, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 19, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
  latest_batch_sources_added: 4, latest_batch_sources_reused: 0, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 19, latest_batch_member_event_rows_added: 19,
  latest_batch_member_event_candidates_added: 19, latest_batch_member_event_candidates_count: 19, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_member_year_names: [], latest_batch_member_year_pairs: [],
  latest_batch_member_topic_names: [], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_member_topic_groups_added: 0, latest_batch_topic_counts: {}, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Directly opened the official planned-roster announcement, the later Livedoor/Nicheee retrospective and migrated fan archive; the 2007 contemporaneous price excerpt is search-index-only.',
  latest_batch_note: 'One group tour; 19 official planned names are uncounted candidates; exact itinerary, booking mechanics, attendee/member attendance and player access are unknown; research-only.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  member_date_evidence_facts: memberRosterRegister.date_evidence.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts },
  h531_sources_added: 4, h531_claims_added: 2, h531_group_events_added: 1, h531_member_event_candidates_added: 19,
  h531_new_member_years_added: 0, h531_date_evidence_facts_added: 0, h531_identity_records_added: 0, h531_runtime_changed: false,
  h531_validated: false, h531_validation_passed: null, h531_validation_failed: null,
  h531_validation_scope: 'R15 source/claim/event/member-candidate/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.implementation.source_count = sources.length; summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;

const stats = `**現時總數：** ${sources.length}來源／${claims.length}主張／${events.length}群體事件／${memberEvents.length}成員候選；${coverage.members.length}身份／${coverage.counts.known_verified_member_year_records}已知人年（完整分母unknown）／${memberRosterRegister.date_evidence.length}日期事實；矩陣${matrix.counts.rows}列／${matrix.counts.checks} checks／${matrix.counts.gap} gap／${matrix.counts.partial_mechanism} partial／${matrix.counts.reference_study_only} reference-only／${matrix.counts.fully_verified_contracts} full／0 runtime-verified。`;
const latestZH = `## H531｜苗場一泊兩日粉絲旅行、預定名單與票務門檻（研究驗收預期538/538）\n\n- 官方公告標題為「1泊2日」，列19名參加予定成員，板野友美、大島麻衣、河西智美預計10月20日夜晚才加入；公告明示名單可改。此為預定，不是最終名單。\n- 同期墨田ペトリ堂搜尋摘錄報告39,800日圓、30分鐘滿額，但原頁直讀cache miss；2015年livedoor/Nicheee另引述2010年1月《EX大衆》，補充定員200人、成員與粉絲同巴士。保留報道層級，不把名額寫成實到人數。\n- 一篇遷移Note舊文有「10/19」標題、2007-10-21原始時間及「明日」等未校準日期。本批只把旅行定位為2007年10月，不推定確切出發／回程日。新增4來源／2主張／1群體事件／19個未計數預定名單候選／1矩陣gap；0新增身份、人年、日期presence、runtime。\n- ${stats}\n- 研究稿：[H531](docs/research/akb-2007-naeba-fan-bus-tour-and-pretrip-account-h531.md)；套用前備份：\`output/r15/backups/H531-2026-11-19-preapply/\`。研究驗收只檢查來源與資料結構；runtime／存檔／replay／v0.11不變。\n\n### 未完成／下一步\n\n- 原始KNT行程詳情頁、確切日期與路線、報名／抽選規則、費用包含項、最後成員／粉絲名單、實到人數均unknown；19名候選不計成員年度題材。\n- 下一批查核2007年另一媒介或地域來源，先去重，保留未核實細節為缺口，不硬湊逐人成就。`;
const latestEN = `## Latest research checkpoint — H531 (designated validator expected 538/538)\n\nH531 records the October 2007 Naeba one-night/two-day fan bus tour. AKB48 Official Blog names 19 planned members and says three were expected to join from Oct 20 night; the roster could change. A contemporaneous fan search excerpt reports ¥39,800 and a 30-minute sellout, while a 2015 Livedoor/Nicheee retrospective quoting Jan. 2010 EX大衆 adds 200 capacity and same-bus details. A migrated fan diary has conflicting date cues, so canonical precision remains month-only. Adds 4 sources / 2 claims / 1 group event / 19 uncounted planned-roster candidates / 1 matrix gap; 0 identities / member-years / date-presence / runtime changes.\n\n${stats} Designated command: \`node scripts/validate-r15-research.mjs\`. Research-only; no player attendance/access, exact dates, itinerary or booking odds inferred. Runtime/save/replay/frozen-v0.11 unchanged; no build/game/browser tests. [H531 report](docs/research/akb-2007-naeba-fan-bus-tour-and-pretrip-account-h531.md).`;
prepend(paths.progress, `# ${latestZH}`);
prepend(paths.tasks, `## H531｜苗場旅行預定名單與報名／時間門檻\n\n- [x] 直讀AKB48官方成員預告，確認一泊兩日、19名預定名單、3名預計10月20日夜晚晚到及名單可改。\n- [x] 將同期單一粉絲搜尋摘錄、2015年轉述2010年雜誌的票價／名額資料分層；將遷移粉絲日記內的日期衝突保持未解。\n- [x] 新增4來源／2主張／1團體事件／19個未計數預定名單候選／H531矩陣gap；0人年／identity／日期presence/runtime。研究故事保留預算、請假、交通、錯過與日後得知等可選條件，未接runtime。\n- [x] 建立套用前備份、研究稿、來源索引、驗收斷言及交接。指定驗證器預期538/538；待本批執行結果確認。\n- [ ] 原始KNT行程單、確切出發與回程日、正式報名規則、費用內容及實到名單仍unknown。下一批另查重後研究2007未覆蓋媒介／地域來源。`);
prepend(paths.sourceInventory, `## H531新增來源｜苗場巴士旅行公告、價格報道與日期衝突\n\n| ID | 來源 | 用途與限制 |\n|---|---|---|\n| AKB15-S2116 | [AKB48 Official Blog：參加成員公告](https://ameblo.jp/akihabara48/entry-10050540018.html) | 官方直讀公告：一泊兩日、19名參加予定成員、三人預計10月20日夜晚加入、名單可能更改。直頁無刊登日期；Ameba搜尋索引標2007-10-10。舊KNT詳情頁無法存取。 |\n| AKB15-S2117 | [墨田ペトリ堂 2007-10-06日記](https://petri.tdiary.net/20071006.html) | 搜尋索引摘要報39,800日圓與30分鐘內預約滿額；原頁直讀cache miss，單一作者同期說法，無官方售票紀錄。 |\n| AKB15-S2118 | [livedoor／Nicheee 2015回顧](https://news.livedoor.com/article/detail/9876669/) | 直讀文章在苗場段落引述2010年1月《EX大衆》：200人定員、39,800日圓、30分鐘售罄及同巴士；不是原始行程單／實到紀錄。 |\n| AKB15-S2119 | [AKB48『放課後は、いつもPARTY☆』遷移文章](https://note.com/akb48_party/n/nd2d9addb7a92) | 直讀遷移粉絲日記；保留2007-10-21原始時間，但標題「10/19」及「明日」措辭有日期衝突。只作一位觀眾的出發前記憶，不定行程、名單或入場規則。 |\n\nH531新增4來源／2主張／1群體事件／19個未計數預定名單候選；0新增身份／人年／日期presence。\n`);
prepend(paths.readme, latestEN);
prepend(paths.researchReport, latestEN);
prepend(paths.codexHandoff, `## Latest research checkpoint — H531 (expected validator 538/538)\n\nH531 records the October 2007 Naeba one-night/two-day fan bus tour. The official announcement lists 19 planned names (three expected late from Oct 20 night) and warns the roster may change. A 2007 fan-search excerpt and a 2015 retrospective quoting Jan. 2010 EX大衆 report ¥39,800 / 30-minute sellout; the latter alone supplies 200 capacity and same-bus detail. A migrated fan diary has unresolved title/timestamp/relative-date cues. Four sources / two claims / one group event / 19 uncounted planned-roster candidates / one matrix gap; no identity/member-year/date-presence/runtime additions. Exact itinerary, registration and final roster remain unknown. Report: \`docs/research/akb-2007-naeba-fan-bus-tour-and-pretrip-account-h531.md\`. Pre-apply backup: \`output/r15/backups/H531-2026-11-19-preapply/\`. Run only \`node scripts/validate-r15-research.mjs\`; research-only; frozen v0.11/save/replay unchanged.\n`);
prepend(paths.debugHandoff, `## Latest research checkpoint — H531 (validator pending)\n\nH531 adds the official planned Naeba bus-tour roster, attributed price/sellout details and a migrated fan record with unresolved date cues. Nineteen official planned names are uncounted candidates only. Event month is 2007-10; exact tour dates, itinerary, KNT terms, final roster and actual attendance remain unknown. Adds 4 sources / 2 claims / 1 group event / 19 uncounted candidates / 1 matrix gap; no identities/member-years/date-presence/runtime. Expected ` + '`node scripts/validate-r15-research.mjs`' + `: 538 checks. Research-only; frozen v0.11/save/replay untouched.\n`);

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents); writeJson(paths.coverage, coverage); writeJson(paths.matrix, matrix); writeJson(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H531', backup, sourcesAdded: newSources.length, claimsAdded: newClaims.length, groupEventsAdded: 1, plannedRosterCandidatesAdded: newMemberRows.length, newMemberYears: 0, newIdentities: 0, dateFacts: 0, runtimeChanged: false, totals: { sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length, identities: coverage.members.length, memberYears: coverage.counts.known_verified_member_year_records, dateFacts: memberRosterRegister.date_evidence.length, matrix: matrix.counts } }, null, 2));
