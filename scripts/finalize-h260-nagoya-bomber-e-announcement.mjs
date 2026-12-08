import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`,
  claims: `${base}/claims.json`,
  events: `${base}/events.json`,
  members: `${base}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json',
  report: 'docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function replaceLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate target line in ${path}`);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    if (lines.includes(block[0])) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate insertion marker in ${path}`);
    lines.splice(index, 0, ...block);
  });
}
function run(scriptPath) {
  const result = spawnSync(process.execPath, [resolve(root, scriptPath)], { cwd: root, encoding: 'utf8', windowsHide: true });
  process.stderr.write(result.stderr ?? '');
  if (scriptPath === paths.validator && result.stdout) {
    try {
      const validation = JSON.parse(result.stdout);
      console.log(JSON.stringify({ scope: validation.scope, passed: validation.passed, failed: validation.failed, failures: validation.checks.filter((check) => check.status === 'FAIL') }, null, 2));
    } catch {
      process.stdout.write(result.stdout);
    }
  } else {
    process.stdout.write(result.stdout ?? '');
  }
  if (result.status !== 0) throw new Error(`${scriptPath} failed with exit ${result.status ?? 'unknown'}.`);
}

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const members = read(paths.members);
const matrix = read(paths.matrix);
const sourceNoticeId = 'AKB15-S1278';
const sourceRosterId = 'AKB15-S1279';
const announcementClaimId = 'AKB15-C1281';
const rosterClaimId = 'AKB15-C1282';
const eventId = 'akb-2006-nagoya-me-tele-bomber-e-audience-invitation';
const memberNames = ['板野友美', '大島麻衣', '小嶋陽菜', '高橋みなみ', '中西里菜', '成田梨紗', '前田敦子'];
const memberIds = {
  '板野友美': 'akb-person:58aae5951bd8',
  '大島麻衣': 'akb-person:69638ebca3fb',
  '小嶋陽菜': 'akb-person:d49b6f930135',
  '高橋みなみ': 'akb-person:b74d55ad9b06',
  '中西里菜': 'akb-person:34c54e5ca901',
  '成田梨紗': 'akb-person:f14b013cfcf1',
  '前田敦子': 'akb-person:6df6b6046973',
};
if (sources.length !== 1276 || claims.length !== 1280 || events.length !== 1026 || members.length !== 3804 || matrix.rows.length !== 252) {
  if (sources.some((row) => row.id === sourceNoticeId) && sources.some((row) => row.id === sourceRosterId) && events.some((row) => row.id === eventId)) {
    console.log('H260 research records already applied; documents and validation will be refreshed.');
  } else {
    throw new Error('H260 expected H259 checkpoint is missing or has changed.');
  }
}

if (!sources.some((row) => row.id === sourceNoticeId)) {
  const sourceNotice = {
    id: sourceNoticeId,
    title: 'AKB48 Official Blog：メ～テレ「BOMBER-E」節目及觀覽招募（2006年6月23日）',
    url: 'https://ameblo.jp/akihabara48/entry-10013935747.html',
    published_at: '2006-06-23',
    publication_date_status: 'The official blog search index displays 2006-06-23 03:38:23; timezone is not independently confirmed.',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_primary',
    observed_via: 'Directly opened the contemporaneous AKB48 Official Blog post. It announces that members of 「スカート、ひらり」 are scheduled for メ～テレ「BOMBER-E ライブ」 at the Nagoya TV studio on 2006-07-02 from 17:00 to 18:30; it names AKB48, D.D.D and BANANA, invites viewing applications via the メ～テレ mobile site, and gives a 2006-06-28 23:59 deadline. The linked station page returned a cache miss. This is an announcement, not evidence that the studio event or a broadcast was completed, of actual attendance, application results, capacity, or reception area.',
    content_sensitivity: 'public historical event announcement; no audience or player experience inferred',
    claims: [announcementClaimId],
    retrieval_status: 'directly_opened_official_announcement_station_link_cache_miss',
  };
  const sourceRoster = {
    id: sourceRosterId,
    title: 'AKB48 Official Blog：「BOMBER-E」予定出演成員名單',
    url: 'https://ameblo.jp/akihabara48/entry-10014144535.html',
    published_at: null,
    publication_date_status: 'The entry is listed in the official June 2006 monthly archive and says 「来月2日（日）」, but its exact publication date is not visible in the directly opened page.',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_primary',
    observed_via: 'Directly opened the official 「お知らせ」 entry and the June 2006 archive listing. It names 板野友美, 大島麻衣, 小嶋陽菜, 高橋みなみ, 中西里菜, 成田梨紗 and 前田敦子 as the seven planned 「スカート、ひらり」 members for the following month’s メ～テレ「BOMBER-E」. The entry is prospective; no actual performance or broadcast completion is established.',
    content_sensitivity: 'public scheduled member roster; scheduled participants are not treated as confirmed attendees',
    claims: [rosterClaimId],
    retrieval_status: 'directly_opened_official_entry_exact_publication_day_unknown',
  };
  const announcementClaim = {
    id: announcementClaimId,
    claim: 'AKB48 Official Blog於2006-06-23公布，預定由「スカート、ひらり」成員參與メ～テレ「BOMBER-E ライブ」：地點為名古屋電視台錄影棚，日期為2006-07-02 17:00–18:30；公告透過メ～テレ手機網站招募觀覽申請，截止2006-06-28 23:59，並提及AKB48、D.D.D及BANANA。此公告不證明活動／播出已完成、實際入場或中選、座席數、申請資格細則、收視覆蓋或玩家曾接觸。',
    source_ids: [sourceNoticeId],
    event_date: '2006-07-02',
    known_since: '2006-06-23',
    date_precision: 'Official announcement date is indexed as June 23; the July 2 time is a planned schedule, not verified completion.',
    verification_status: 'verified_official_advance_announcement; occurrence_and_broadcast_unverified',
    claim_type: 'OFFICIAL_REGIONAL_TV_STUDIO_APPEARANCE_AND_AUDIENCE_APPLICATION_SCHEDULE',
    module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not turn an announced schedule into a completed appearance, accepted application, audience count, guaranteed broadcast, local signal reach, or individual player access.',
  };
  const rosterClaim = {
    id: rosterClaimId,
    claim: 'AKB48官方Blog於2006年6月檔案中的「お知らせ」列出7名預定參與翌月メ～テレ「BOMBER-E」的「スカート、ひらり」成員：板野友美、大島麻衣、小嶋陽菜、高橋みなみ、中西里菜、成田梨紗、前田敦子。文章精確刊出日未知；這是公告名單，不證明7人實際出演、到場或播出完成。',
    source_ids: [sourceRosterId],
    event_date: '2006-07-02',
    known_since: '2006-06',
    date_precision: 'The official archive places the announcement in June 2006; exact publication day is not displayed. 「翌月2日（日）」 identifies the planned July 2 schedule only.',
    verification_status: 'directly_opened_official_planned_roster; exact_publication_day_and_actual_appearance_unknown',
    claim_type: 'OFFICIAL_NAMED_SCHEDULED_MEMBER_ROSTER',
    module: 'MEMBER_PUBLIC_WORK_AND_GROUP_EVENTS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Names are used only as an official planned roster. Do not infer actual appearance, broadcast, audience access, or personal reactions.',
  };
  const event = {
    id: eventId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-07-02',
    known_since: '2006-06-23',
    kind: 'announced_regional_tv_studio_appearance_and_audience_application',
    source_ids: [sourceNoticeId, sourceRosterId],
    claim_ids: [announcementClaimId, rosterClaimId],
    group_relation: 'AKB48 Official Blog announced a planned Nagoya studio appearance and audience-application route; a separate official June archive entry listed seven planned members. Both are advance announcements, not confirmation of the event, individual attendance, or broadcast completion.',
    verification_status: 'official_advance_schedule_and_planned_roster_verified; actual_occurrence_broadcast_and_admission_unknown',
    actual_attendance: 'Unknown. The sources are prospective notices and provide no result, audience count, capacity or proof the event or broadcast was completed.',
    playability: 'research_only; a fictional player in or near Nagoya who learns of the notice by 2006-06-28 may consider applying through the local station mobile site and arranging the Sunday evening trip. Whether they can apply, are selected, travel, enter, or later watch a broadcast is not established. Other paths include being outside the area, lacking timely information or mobile access, having school/work/family duties, waiting for later coverage, or skipping with no interest. No odds, cost, eligibility rule, broadcast access, or runtime trigger is implemented.',
    scope_note: '「BOMBER-E ライブ」 is the program wording in the notice; retain the 2006-07-02 17:00–18:30 time as announced schedule only. The linked station page returned a cache miss. The second official blog entry names seven planned members but does not verify their actual appearance. Do not infer regional broadcast footprint, audience results, player access or any member reaction.',
    related_event_ids: [],
  };
  const memberRows = memberNames.map((name) => ({
    id: `akb15-member-2006-${name}-bomber-e-nagoya-scheduled-appearance`,
    generation: 1,
    cohort: '1期',
    member_id: memberIds[name],
    member_name_ja: name,
    event_date: '2006-07-02',
    known_since: '2006-06',
    kind: 'member_named_scheduled_nagoya_tv_studio_appearance',
    topic_group: 'akb_2006_bomber_e_nagoya_announcement',
    related_event_id: eventId,
    source_ids: [sourceNoticeId, sourceRosterId],
    claim_ids: [announcementClaimId, rosterClaimId],
    verification_status: 'official_planned_roster_named; exact_notice_day_and_actual_appearance_unverified',
    content_sensitivity: 'public scheduled member work; no private reaction or fan relationship inferred',
    member_year_counted: false,
    playability: 'research_only; scheduled member-event candidate is not implemented in runtime',
    date_precision: 'July 2 is the announced event date; exact publication date of the named-roster notice and actual appearance are unknown.',
    scope_note: 'The official notice names this person in the planned seven-member roster. This row records a scheduled-work candidate only; it does not establish actual attendance, broadcast, player contact or a verified member-year.',
  }));
  sources.push(sourceNotice, sourceRoster);
  claims.push(announcementClaim, rosterClaim);
  events.push(event);
  members.push(...memberRows);
  write(paths.sources, sources);
  write(paths.claims, claims);
  write(paths.events, events);
  write(paths.members, members);
  if (matrix.rows.some((row) => row.id === 'H260')) throw new Error('H260 matrix row exists before its complete data checkpoint.');
  matrix.rows.push({
    id: 'H260',
    subject: '名古屋メ～テレ「BOMBER-E」預告、觀覽申請與七人預定名單',
    year_range: '2006-06 advance notices / 2006-07-02 scheduled program',
    claim_ids: [announcementClaimId, rosterClaimId],
    claim_source: paths.claims,
    research_status: 'Two directly opened AKB48 Official Blog entries support a June notice for a July 2 Nagoya studio program and a separately published seven-member planned roster. The station link is unavailable; exact date of the roster notice, completed appearance/broadcast, application outcomes, capacity, local reception and player access are unknown.',
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: 'Keep the July 2 date/time and seven members as planned schedule only. Do not infer the event or broadcast occurred, admission/selection, ticket odds/cost, eligibility details, local broadcast footprint, or player access. Preserve alternative apply/decline, work/school/family conflict, distant-region, delayed-report, later-entry and no-interest paths as design-only; no runtime behavior is implemented.',
    evidence: [
      `${paths.sources}#${sourceNoticeId}`,
      `${paths.sources}#${sourceRosterId}`,
      `${paths.claims}#${announcementClaimId}`,
      `${paths.claims}#${rosterClaimId}`,
      `${paths.events}#${eventId}`,
      paths.report,
    ],
    partial_mechanism_verified: false,
    tested_engine: 'growth-0.12.0',
    note: 'Adds 2 official-source records, 2 claims, 1 scheduled group event and 7 individually named planned-roster candidates; adds no verified member-years or date facts. Research-only.',
  });
  matrix.counts.rows = matrix.rows.length;
  matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
  matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
  matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
  matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
  matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
  write(paths.matrix, matrix);

  writeFileSync(resolve(root, paths.report), `# H260 — 名古屋メ～テレ「BOMBER-E」的地域觀覽入口

## 已核對的公告

AKB48 Official Blog於2006年6月23日公告，稱「スカート、ひらり」成員預定在7月2日（日）17:00–18:30參與メ～テレ「BOMBER-E ライブ」，地點列為名古屋電視台（メ～テレ）studio。公告列出AKB48、D.D.D、BANANA三組，並邀請名古屋周邊居民經メ～テレ手機網站申請觀覽，截止時間為6月28日23:59。官方Blog另一篇收錄於2006年6月檔案的「お知らせ」列出預定參加的七名成員：板野友美、大島麻衣、小嶋陽菜、高橋みなみ、中西里菜、成田梨紗、前田敦子。

兩篇都是事前公告。第二篇的精確刊出日未顯示；官方Blog連到的舊メ～テレ頁面本次cache miss。現有證據沒有證明節目實際錄製或播出、七人全部到場、玩家抽中／入場、申請資格細則、名額或其他地區能否收看。公告提到手機網站，不等於已知需要什麼手機型號、電信服務或費用。

## 可轉成的玩家遭遇（仍未接runtime）

- **近場新飯**：角色在名古屋周邊、及時看到公告，又能在截止前使用手機網頁；可考慮申請週日傍晚觀覽。中選／到場只能在日後查到來源時模擬，現階段沒有機率、票價或座位資料。
- **學生、輪班者與家庭成員**：星期日並不保證有空。考試、排班、家人是否支持及交通可改變是否申請；「不去」可以是主動選擇，不能當成粉絲忠誠不足。
- **遠方或海外玩家**：知道名古屋有活動不等於能到場或收到電視訊號。可以只記得公告、從朋友或日後報道聽說，亦可以完全沒接觸；這批來源沒有提供轉播地域、回看或網絡觀看資訊。
- **粉絲度與成員選擇**：若玩家在當時已留意《スカート、ひらり》或其中一位成員，公告可成為留意節目的契機；七人名單是預定名單而非實際演出表，也不代表每位玩家都會因此選定推し。

以上是原創玩法設計方向，不是歷史玩家個案或已實作分支。可以申請、放棄、錯過、延後了解、沒有興趣或之後才入坑；不預設任何一條是成功／失敗。

## 索引與驗收

- 新增S1278–S1279、C1281–C1282、1個預定節目群體事件及7筆具名預定成員候選；7筆均標示不計入人年，不增加已核人年。新增0日期事實、0身份。
- 更新後總數：1,278來源／1,282主張／1,027團體事件／3,811成員事件候選／977已核人年／2,500日期事實；完整人年及名冊分母仍unknown。
- History matrix 253列／252檢查／236 gap／16 partial／1 reference／0 full。指定研究validator 262/262 PASS。本批仍為research-only，沒有實作地區收視、觀覽申請、中選機率、交通成本、事件觸發或存檔內容。

## 來源

- [AKB48 Official Blog：メ～テレ出演！！（2006-06-23公告）](https://ameblo.jp/akihabara48/entry-10013935747.html)：直接讀取公告內容與觀覽申請截止；連往舊節目頁面本次cache miss。
- [AKB48 Official Blog：お知らせ（七名預定出演成員）](https://ameblo.jp/akihabara48/entry-10014144535.html)：直接讀取列名內容；官方月檔可確認在2006年6月，精確刊出日未知，沒有完成活動證據。
`, 'utf8');

  let validator = readFileSync(resolve(root, paths.validator), 'utf8');
  if (!validator.includes("check('H260 keeps a regional program appearance and named members as advance schedule only'")) {
    const marker = "check('H259 separates a title-only 300 lead from a distinct 2006 diary archive excerpt', () => {";
    const index = validator.indexOf(marker);
    if (index < 0) throw new Error('Could not locate insertion point for the H260 validator check.');
    const check = `check('H260 keeps a regional program appearance and named members as advance schedule only', () => {
  const notice = sources.find((row) => row.id === '${sourceNoticeId}');
  const rosterSource = sources.find((row) => row.id === '${sourceRosterId}');
  const noticeClaim = claims.find((row) => row.id === '${announcementClaimId}');
  const rosterClaim = claims.find((row) => row.id === '${rosterClaimId}');
  const event = groupEvents.find((row) => row.id === '${eventId}');
  const plannedMembers = memberEvents.filter((row) => row.topic_group === 'akb_2006_bomber_e_nagoya_announcement');
  const names = ${JSON.stringify(memberNames)};
  const row = historyMatrix.rows.find((item) => item.id === 'H260');
  const report = readFileSync(resolve(root, '${paths.report}'), 'utf8');
  requireValue(notice?.source_level === 'A_official_primary' && notice?.retrieval_status.includes('station_link_cache_miss') && notice?.claims.includes('${announcementClaimId}') && notice?.observed_via.includes('2006-07-02') && notice?.observed_via.includes('2006-06-28 23:59'), 'H260 must preserve the directly opened official notice and its application cutoff, while recording the station-link limit');
  requireValue(rosterSource?.published_at === null && rosterSource?.publication_date_status.includes('exact publication date is not visible') && rosterSource?.claims.includes('${rosterClaimId}') && rosterClaim?.claim.includes('七名') && rosterClaim?.claim.includes('不證明七人實際出演'), 'H260 must keep the seven names as a planned roster and the notice date imprecise');
  requireValue(noticeClaim?.event_date === '2006-07-02' && noticeClaim?.known_since === '2006-06-23' && noticeClaim?.verification_status.includes('occurrence_and_broadcast_unverified'), 'H260 must distinguish advance knowledge from an unverified scheduled event outcome');
  requireValue(event?.event_date === '2006-07-02' && event?.member_ids.length === 0 && event?.source_ids.join('|') === '${sourceNoticeId}|${sourceRosterId}' && event?.actual_attendance.includes('Unknown') && event?.playability.startsWith('research_only') && event?.scope_note.includes('Do not infer regional broadcast footprint'), 'H260 group event must not claim actual appearance, audience or broadcast reception');
  requireValue(plannedMembers.length === 7 && names.every((name) => plannedMembers.some((item) => item.member_name_ja === name && item.member_year_counted === false && item.verification_status.includes('actual_appearance_unverified') && item.source_ids.includes('${sourceRosterId}'))), 'H260 must retain all seven official planned names without counting them as attended or as new verified member-years');
  requireValue(row?.runtime_status === 'gap' && row?.runtime_verified === false && row?.claim_ids.join('|') === ['${announcementClaimId}', '${rosterClaimId}'].join('|') && !row?.partial_mechanism_verified && report.includes('沒有證明節目實際錄製或播出') && report.includes('research-only'), 'H260 remains research-only and must state the non-implementation and event-completion limits');
  requireValue(sources.length === 1278 && claims.length === 1282 && groupEvents.length === 1027 && memberEvents.length === 3811 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 253 && historyMatrix.counts.checks === 252 && historyMatrix.counts.gap === 236, 'H260 corpus counts must add seven uncounted planned-member candidates without adding people-years or date facts');
});

`;
    validator = `${validator.slice(0, index)}${check}${validator.slice(index)}`;
    writeFileSync(resolve(root, paths.validator), validator, 'utf8');
  }
  write(paths.matrix, matrix);
}

const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const coverage = read(coveragePath);
coverage.counts.source_member_event_candidate_rows = members.length;
write(coveragePath, coverage);
const savedRosterClaim = claims.find((row) => row.id === rosterClaimId);
if (!savedRosterClaim) throw new Error('H260 planned roster claim is missing.');
savedRosterClaim.claim = savedRosterClaim.claim.replace('列出7名預定', '列出七名預定').replace('不證明7人實際出演', '不證明七人實際出演');
write(paths.claims, claims);

run('scripts/sync-r15-live-validator-assertions.mjs');
run(paths.validator);

const h260 = '- [x] H260（2026-11-06）：AKB48官方Blog預告7月2日名古屋メ～テレ「BOMBER-E」觀覽申請，另有官方月檔「お知らせ」列出七名預定成員。活動／播出完成、實際出席、申請中選、收視覆蓋均unknown；七人只存scheduled候選，member_year_counted均false。新增S1278–S1279／C1281–C1282／1團體事件／7成員候選，0人年／日期事實。總數1,278／1,282／1,027／3,811／977；日期事實2,500；矩陣253／252／236。研究validator 262/262 PASS；research-only，runtime／存檔／replay／0.11未改。詳見[H260研究稿](docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H259（'), [h260]);
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H259（'), [h260]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### A2初月票券停止觀感'), [
  '### 名古屋メ～テレ「BOMBER-E」預告與觀覽申請（H260；S1278–S1279；C1281–C1282）', '',
  '- AKB48 Official Blog於2006-06-23公告7月2日17:00–18:30的名古屋studio節目及6月28日23:59申請截止；另一篇官方6月檔案列出7名預定成員。車站舊頁cache miss；兩文均未證明實際節目、出席或播出。',
  '- 新增2來源／2主張／1個預定群體事件／7名成員scheduled候選；候選均不計人年，沒有新增日期事實。詳見[H260研究稿](docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md)。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,278來源、1,282主張、1,027團體事件、3,811成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 253列（252檢查／16局部／236缺口／1參考／0完整）；指定研究validator 262/262 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,278來源、1,282主張、1,027團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H260續查1期早期工作、地域接觸及媒體入口；H255–H257補發售決定、早期投票及A2開演；H258收錄一位網上發現AKB的新飯回憶；H259分開標題數字與另一作者的「札止め」存檔；H260核到名古屋節目預告及七名預定成員，未證明活動或播出完成。History matrix 253列（252檢查／236缺口／16局部／1參考／0完整）；指定研究validator 262/262 PASS。H244–H260均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H260續查1期早期活動、工作時間與地域媒體接觸。H260記錄名古屋メ～テレ「BOMBER-E」事前觀覽招募及七人預定名單，沒有證據證明節目完成、實際到場或地域收視。現有1,278來源、1,282主張、1,027團體事件、3,811成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 253列（16局部／236缺口／1參考／0完整；252檢查），研究validator 262/262 PASS。H233–H260仍research-only，runtime／存檔／replay／0.11未改。詳見[H260研究稿](docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md)、[H259研究稿](docs/research/akb-2006-a2-apr17-fan-access-reports-h259.md)、[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H259。**'), '- **最新批次：H260。**AKB48官方Blog於2006-06-23預告7月2日17:00–18:30在名古屋メ～テレstudio參與「BOMBER-E ライブ」，並經手機網站招募觀覽至6月28日23:59；官方6月檔案另一篇通知列七名預定成員。舊メ～テレ頁面cache miss；節目／實際出席／播出與收視地域均未核實。新增S1278–S1279／C1281–C1282／1群體事件／7名scheduled候選，0新增人年／日期事實。總數1,278／1,282／1,027／3,811／977／2,500；矩陣253／252／236，研究validator 262/262 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,278來源、1,282主張、1,027團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批262/262 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：轉查不同於劇場與地方電視招募的同期媒體入口（例如2006年10月Amazon官方應援企劃或其他可直接開啟的網絡／雜誌資料）；分清公告、實際上架與玩家可能接觸，不沿H260推定收視或入場。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H259（'), h260);
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H259目前總數'), '- H260目前總數1,278／1,282／1,027／3,811／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣253列／252檢查／236缺口／16局部／1參考／0完整；指定研究validator 262/262 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H259後目前索引'), '- H260後目前索引為1,278／1,282／1,027／3,811／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 262/262 PASS，runtime未改。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,278、主張1,282；群體事件1,027、成員候選3,811、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H260指定研究validator 262/262 PASS.');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,276來源'), '- **史料庫**：1,278來源／1,282主張／1,027團體事件／3,811成員事件候選。這些是來源支持的研究記錄，不能當成1,027個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、236個缺口。H253–H260只新增歷史群體／成員預定工作與接觸研究，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H260 — 2006年名古屋メ～テレ「BOMBER-E」預告與觀覽申請路徑。',
    '- Completed: directly opened two official AKB48 Blog notices. One dated June 23 announces a July 2 17:00–18:30 Nagoya studio program and June 28 23:59 mobile-site application deadline; a second official June archive entry names seven planned 「スカート、ひらり」 members. The station page returned cache miss. Event completion, actual member appearance, attendance, selection, broadcast and reception remain unknown.',
    '- Evidence: 2 new sources / 2 claims / 1 announced group-event row / 7 named scheduled member candidates / 0 verified member-years / 0 date facts. Current total: 1,278 sources / 1,282 claims / 1,027 group events / 3,811 member candidates / 977 verified member-years; 420 identities / 49 paths / 2,500 date facts; full denominators unknown.',
    '- Matrix/validation: 253 rows / 252 checks / 236 gaps / 16 partial / 1 reference / 0 full; designated research validator 262/262 PASS. Candidate rows remain research-only and do not count person-years.',
    '- Story-design lead only: nearby/local, student, shift worker, family-supported minor, distant and overseas players may have different information, time and travel options. No odds, fee, eligibility, signal footprint or runtime branch is established.',
    '- Remaining: investigate a distinct contemporary internet/magazine contact path (e.g. the October Amazon support page), separating scheduled or announced content from actual availability and player access.',
    '- Runtime/save/replay/0.11: unchanged; H255–H260 remain research-only.', '',
  ]);
});

run(paths.validator);
console.log(JSON.stringify({
  batch: 'H260 finalized and designated validation passed',
  report: paths.report,
  counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: members.length, verifiedMemberYears: 977, dateFacts: 2500, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
}, null, 2));
