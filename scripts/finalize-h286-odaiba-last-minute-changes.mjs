import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const p = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`, memberEvents: `${base}/member-events.json`,
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-odaiba-august27-30-last-minute-team-changes-h286.md',
};
const sids = ['AKB15-S1314', 'AKB15-S1315', 'AKB15-S1316', 'AKB15-S1317'];
const cids = ['AKB15-C1325', 'AKB15-C1326', 'AKB15-C1327', 'AKB15-C1328'];
const event27 = 'akb-2006-odaiba-bouken-oh-team-a-august-27-announcement-and-route';
const event30 = 'akb-2006-odaiba-bouken-oh-team-a-august-30-rainy-stage-account';
const readText = file => readFileSync(resolve(root, file), 'utf8');
const writeText = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const readJson = file => JSON.parse(readText(file));
const writeJson = (file, value) => writeText(file, `${JSON.stringify(value, null, 2)}\n`);
function replaceOnce(file, from, to) {
  const parts = readText(file).split(from);
  if (parts.length !== 2) throw new Error(`${file}: expected one ${from.slice(0, 80)} occurrence, got ${parts.length - 1}`);
  writeText(file, parts[0] + to + parts[1]);
}
function replaceLine(file, prefix, replacement) {
  const lines = readText(file).replace(/\r\n/g, '\n').split('\n');
  const found = lines.map((line, index) => line.startsWith(prefix) ? index : -1).filter(index => index >= 0);
  if (found.length !== 1) throw new Error(`${file}: expected one line starting ${prefix}, got ${found.length}`);
  lines[found[0]] = replacement; writeText(file, lines.join('\n'));
}
function insertBefore(file, anchor, marker, content) {
  const text = readText(file).replace(/\r\n/g, '\n');
  if (text.includes(marker)) throw new Error(`${file}: ${marker} already exists`);
  const at = text.indexOf(anchor);
  if (at < 0 || text.indexOf(anchor, at + anchor.length) >= 0) throw new Error(`${file}: expected one anchor ${anchor}`);
  writeText(file, text.slice(0, at) + content + '\n\n' + text.slice(at));
}

const sources = readJson(p.sources), claims = readJson(p.claims), events = readJson(p.events), memberEvents = readJson(p.memberEvents);
const coverage = readJson(p.coverage), roster = readJson(p.roster), matrix = readJson(p.matrix), summary = readJson(p.summary);
const validator = readText(p.validator);
if (sources.length !== 1312 || claims.length !== 1324 || events.length !== 1049 || memberEvents.length !== 3903 ||
    coverage.counts.known_verified_member_year_records !== 989 || roster.counts.member_date_evidence_facts !== 2586 ||
    matrix.counts.rows !== 274 || matrix.counts.checks !== 273 || matrix.counts.gap !== 257 ||
    sids.some(id => sources.some(row => row.id === id)) || cids.some(id => claims.some(row => row.id === id)) ||
    events.some(row => [event27, event30].includes(row.id)) || matrix.rows.some(row => row.id === 'H286') ||
    validator.includes("check('H286 separates the August Odaiba schedule changes")) {
  throw new Error('H286 preflight does not match H285; no research records were added.');
}
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('Full member-year denominator must remain unknown.');

const backupRoot = resolve(root, 'output/r15/backups/h286-before-apply');
for (const file of [...Object.values(p).filter(file => file !== p.report), 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md']) {
  const from = resolve(root, file), to = resolve(backupRoot, file.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup source ${file}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

const newSources = [
  {
    id: sids[0], title: 'AKB48 Official Blog：明日のお台場（翌日Team／時間／手のひらサイン会変更）',
    url: 'https://ameblo.jp/akihabara48/entry-10016270017.html', published_at: null,
    publication_date_status: 'The directly opened post has no visible publication timestamp. It says “tomorrow”; the dated fan archive and next-day attendee records support the August 27 mapping, but the original post date itself remains unknown.',
    retrieved_at: '2026-11-07', source_level: 'A_official_primary_page_directly_opened',
    observed_via: 'Directly opened official post says the next day’s Odaiba event changes from Team K to Team A and starts at 14:30 rather than 14:00; it lists eight surnames (高橋・前田・中西・峯岸・板野・大島・小嶋・篠田), moves a planned 手のひらサイン会 from 15:00 to 16:00, and apologizes for the day-before change. The article itself shows no publication date and does not explicitly print the event date or full names.',
    content_sensitivity: 'Public scheduling notice; surnames retained as printed and not silently resolved to full identities.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no images copied', claims: [cids[0]],
    retrieval_status: 'Official post directly opened; publication date not visible; “tomorrow” mapped to August 27 only through separate dated contemporaneous records.',
  },
  {
    id: sids[1], title: '〜the other side of finder〜：2006-08-26お台場出演Team変更日誌（搜尋索引摘錄）',
    url: 'https://vell.hatenadiary.org/archive/2006/08', published_at: '2006-08-26',
    publication_date_status: 'The monthly archive search excerpt dates this diary entry to August 26, 2006; archive body returned cache miss in this review.',
    retrieved_at: '2026-11-07', source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
    observed_via: 'Search-indexed archive entry says the upcoming August 27 and August 30 Odaiba appearances changed from Team K to Team A and lists eight surnames: 高橋・前田・中西・峯岸・板野・大島・小嶋・篠田. This is one author’s dated report of the notice, not a second official notice; the original archive page could not be fetched.',
    content_sensitivity: 'One fan’s contemporaneous interpretation of a public schedule change; commentary is not generalized to fans.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied', claims: [cids[1]],
    retrieval_status: 'Dated archive search excerpt observed; original archive returned cache miss; one author’s report only.',
  },
  {
    id: sids[2], title: 'tubokura’s essentials：2006-08-27 Team A劇場後赴お台場路線（月誌搜尋摘錄）',
    url: 'https://tubokura.hatenablog.com/archive/2006/08', published_at: '2006-08-27',
    publication_date_status: 'The search-indexed August archive dates the entry to August 27; the archive page returned cache miss when reopened and the individual post was unavailable.',
    retrieved_at: '2026-11-07', source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
    observed_via: 'The month-archive excerpt reports one author entering the 11:00 Team A theater performance, leaving after it, arriving at Odaiba around 13:40, receiving a numbered pass in the 200s, then moving toward the stage after 14:20. The same archive lists the 14:30 Team A event and a separate 18:00 theater show. These are one author’s route and pass number, not access rules or attendance odds.',
    content_sensitivity: 'One attendee route; no personal financial details or population-level queue inference.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied', claims: [cids[2]],
    retrieval_status: 'Search-indexed monthly archive excerpt observed; full archive/article unavailable in this review; one author’s account.',
  },
  {
    id: sids[3], title: '北小金 葵：2006-08-30 Team Aお台場冒険王ステージ（月誌搜尋摘錄）',
    url: 'https://kitakogane-aoi.hatenadiary.org/archive/2006/08', published_at: '2006-08-30',
    publication_date_status: 'The monthly archive entry is dated August 30, 2006; the individual entry returned cache miss in this review.',
    retrieved_at: '2026-11-07', source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
    observed_via: 'The search-indexed archive identifies a Team A Odaiba stage at 14:30–15:00 and describes the author watching; a small rain shower fell, and staff wiped the stage shortly before the event. The author’s comparison of the MC is a personal review. The original entry was not retrieved and no cast list is visible in the available excerpt.',
    content_sensitivity: 'One attendee account and subjective event review; no universal weather or audience inference.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied', claims: [cids[3]],
    retrieval_status: 'Search-indexed monthly archive excerpt observed; individual entry returned cache miss; one attendee report without cast list.',
  },
];
sources.push(...newSources);
const officialSchedule = sources.find(row => row.id === 'AKB15-S1303');
if (!officialSchedule) throw new Error('Missing H281 official Odaiba date schedule.');
officialSchedule.claims = [...new Set([...(officialSchedule.claims ?? []), ...cids])];

claims.push(
  {
    id: cids[0], claim: 'AKB48 Official Blog「明日のお台場」直接公告翌日的台場活動由Team K改為Team A，開始時間由14:00改成14:30；公告列八個姓氏，並把原定15:00的手のひらサイン会延至16:00。公告頁沒有可見刊登日期或明確事件日期；同期8月26日粉絲索引提到8月27日及30日改組，8月27日觀眾記錄的Team A 14:30路線支持「明日」指向8月27日，但原刊日期仍unknown。',
    source_ids: [sids[0], sids[1], sids[2], 'AKB15-S1303'], event_date: '2006-08-27', known_since: '2006-08-26', valid_from: null, valid_to: null,
    date_precision: 'Event date is supported as August 27 by a dated August 26 fan report and an August 27 attendee archive; the official post’s own publication timestamp is not visible.',
    verification_status: 'Official post directly opened; contemporaneous reports support the August 27 “tomorrow” mapping. Exact official publication timestamp remains unknown.',
    claim_type: '2006_ODAIBA_AUGUST_27_OFFICIAL_LAST_MINUTE_TEAM_TIME_AND_SIGNING_CHANGE', module: 'PUBLIC_GROUP_WORK_AND_FAN_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public schedule; official surnames retained as printed, without identity resolution.',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Keep the official notice, its undated publication, and the fan-derived date mapping distinct. Do not resolve surname-only names to canonical identities, infer lineup attendance, or guarantee the signing event was accessible to every player.',
  },
  {
    id: cids[1], claim: 'VELL於2006-08-26的月誌搜尋摘錄記作者得知8月27日及30日兩場お台場冒険王出演由Team K改為Team A，並列出高橋・前田・中西・峯岸・板野・大島・小嶋・篠田八個姓氏。這是單一粉絲對臨時安排的同期記錄；對8月30日的變更未找到同一份官方公告，不能把作者轉述當官方第二份通知。',
    source_ids: [sids[1]], event_date: null, known_since: '2006-08-26', valid_from: null, valid_to: null,
    date_precision: 'Dated August 26 archive entry refers prospectively to August 27 and August 30; no direct official notice for the August 30 change was located in this batch.',
    verification_status: 'One contemporaneous fan archive excerpt; original page unavailable. The August 27 portion aligns with the official post and next-day attendance report; August 30 remains fan-reported scheduling context.',
    claim_type: '2006_ODAIBA_AUGUST_27_AND_30_FAN_REPORTED_TEAM_CHANGE', module: 'PUBLIC_GROUP_WORK_AND_FAN_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Attributed public schedule notice; author’s opinion is not a population claim.', rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Do not upgrade the August 30 team change to official notice without its own source. Preserve surnames as written; do not infer all planned members performed.',
  },
  {
    id: cids[2], claim: 'tubokura月誌搜尋摘錄記作者2006-08-27先看11:00 Team A劇場公演，再赴お台場；約13:40到場後取得200多號整理券，14:20後才向舞台前移動。這是同一作者的單人行程，不能推成整理券總數、入場率、最佳到場時間或其他粉絲必須的路線。',
    source_ids: [sids[2], sids[0], 'AKB15-S1303'], event_date: '2006-08-27', known_since: '2006-08-27', valid_from: null, valid_to: null,
    date_precision: 'The August monthly archive search excerpt labels the entry August 27; the individual post was unavailable.',
    verification_status: 'Single contemporaneous fan archive excerpt; official notice confirms a planned 14:30 start, while the pass number and personal route remain individual testimony.',
    claim_type: '2006_ODAIBA_AUGUST_27_THEATER_TO_OUTDOOR_SINGLE_FAN_ROUTE', module: 'FAN_TIME_BUDGET_AND_EVENT_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public event itinerary and pass number; no access probability inferred.', rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Attribute the 11:00 show, 13:40 arrival and 200s pass to one writer. Do not infer pass capacity, ticketless eligibility, total queue size, or typical turnout.',
  },
  {
    id: cids[3], claim: '北小金 葵的2006-08-30月誌搜尋摘錄記一場Team Aお台場舞台，標示14:30–15:00；作者記下小雨、工作人員在開演前擦拭舞台，並對司會作個人比較。可見摘錄沒有出演名單，也不代表所有觀眾的體驗。',
    source_ids: [sids[3], sids[1], 'AKB15-S1303'], event_date: '2006-08-30', known_since: '2006-08-30', valid_from: null, valid_to: null,
    date_precision: 'The dated August monthly archive labels the event August 30; original post body unavailable.',
    verification_status: 'One contemporaneous attendee archive excerpt reports the Team A event and weather-related stage preparation; no complete cast or official as-run record located.',
    claim_type: '2006_ODAIBA_AUGUST_30_TEAM_A_SINGLE_ATTENDEE_RAINY_STAGE_REPORT', module: 'PUBLIC_GROUP_WORK_AND_FAN_MEMORY',
    sensitivity: 'normal', content_sensitivity: 'One public attendee observation and personal opinion; no member speech inferred.', rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Keep the small shower and stage wiping as this author’s report; do not invent cancellation, injury, full lineup, or universal audience response.',
  },
);

events.push(
  {
    id: event27, generation: 2, member_ids: [], member_names_ja: [],
    announced_surnames_ja: ['高橋', '前田', '中西', '峯岸', '板野', '大島', '小嶋', '篠田'],
    event_date: '2006-08-27', known_since: '2006-08-26', kind: 'team_a_odaiba_next_day_change_and_theater_to_event_route',
    source_ids: ['AKB15-S1303', ...sids.slice(0, 3)], claim_ids: cids.slice(0, 3),
    verification_status: 'The undated official post directly gives the next-day Team K→A, 14:30 start and 16:00 palm-signing adjustment. A dated August 26 fan excerpt and an August 27 attendee route support the date mapping. Actual attendee archive does not list the cast; official surnames remain planned names only.',
    actual_attendance: 'One archive author reports attending an 11:00 Team A theater performance and then going to Odaiba, arriving around 13:40 and moving toward the stage after 14:20. This confirms one person’s Odaiba route, not the announced cast or general entry conditions.',
    reported_setlist: [],
    playability: 'research_only; a late schedule change can create a choice between keeping a theater plan, retiming transit for an outdoor stage, following a signing-session delay, or skipping the trip. Work, school, family plans and distance may shape the fictional route; no real access odds or runtime branch is established.',
    scope_note: 'The official list contains surnames only; retain them as announced rather than auto-mapping full identities. No cast is confirmed by the attendee excerpt. Do not treat 200s pass, 14:20 movement or the planned sign event as universal access rules.',
    status_timeline: [
      { status: 'scheduled', date: '2006-08-27', source_ids: [sids[0], sids[1]], note: 'Official post says “tomorrow”; dated fan report identifies August 27 and August 30 as changed dates. Exact official post date is unknown.' },
      { status: 'single_attendee_route_reported', date: '2006-08-27', source_ids: [sids[2]], note: 'One author reports a theater-to-Odaiba day route; full article unavailable.' },
    ],
    related_event_ids: ['akb-2006-odaiba-bouken-oh-summer-schedule', 'akb-2006-odaiba-bouken-oh-team-k-july-30'],
  },
  {
    id: event30, generation: 2, member_ids: [], member_names_ja: [],
    reported_surnames_ja: ['高橋', '前田', '中西', '峯岸', '板野', '大島', '小嶋', '篠田'],
    event_date: '2006-08-30', known_since: '2006-08-26', kind: 'team_a_odaiba_rainy_stage_single_attendee_account',
    source_ids: ['AKB15-S1303', sids[1], sids[3]], claim_ids: [cids[1], cids[3]],
    verification_status: 'One fan archive dated August 26 reports a Team K→A switch for August 30; a separate August 30 archive entry identifies an attended Team A stage. No official date-specific change notice or full as-run cast located.',
    actual_attendance: 'One author’s dated archive entry reports a Team A event with small rain and staff wiping the stage shortly before it began. The excerpt shows no cast list; the reported eight surnames come from another author’s August 26 notice, not an as-run roster.',
    reported_setlist: [],
    playability: 'research_only; weather preparation and a public schedule change can shape whether a player travels, waits, attends, or keeps the day for another plan. These are proposed player options; no cancellation, access rule or runtime branch is established.',
    scope_note: 'The Team K→A change is supported only by one dated fan report in this batch; the official post’s “tomorrow” notice maps to August 27, not August 30. The Team A attendance is a separate archive witness. Keep full lineup, actual named performers and weather measurements unknown.',
    status_timeline: [
      { status: 'single_fan_reported_schedule_change', date: '2006-08-30', source_ids: [sids[1]], note: 'One August 26 fan archive excerpt says this date changed from Team K to Team A; no official date-specific change notice located.' },
      { status: 'single_attendee_event_reported', date: '2006-08-30', source_ids: [sids[3]], note: 'A dated archive excerpt reports a Team A stage and rain preparation; individual post unavailable.' },
    ],
    related_event_ids: ['akb-2006-odaiba-bouken-oh-summer-schedule', event27],
  },
);

const report = `# H286 — お台場冒険王 8月27日／30日：前日変更與兩種粉絲行程\n\n## 公告、轉述與現場記錄\n\nAKB48 Official Blog的「明日のお台場」頁面可直接讀到：翌日活動由Team K改為Team A，開演由14:00延至14:30；頁面只列八個姓氏，並把原定15:00的手のひらサイン会改為16:00。頁面沒有顯示刊登日期。另一名VELL作者在8月26日的月誌搜尋摘錄稱，8月27日及30日兩場都由Team K改為Team A，並列同一組八姓。這支持公告「明日」指向8月27日；但8月30日改組目前只有該粉絲轉述，沒有找到日期對應的官方公告。\n\ntubokura的8月27日月誌摘錄呈現另一種參與路線：作者先看11時Team A劇場公演，再到台場；約13:40抵達，取得200多號整理券，14:20後才移至舞台前。票號是單人記錄，不是公布總量或入場率。北小金 葵的8月30日月誌摘錄則記錄作者觀看Team A舞台，時間標示14:30–15:00，並提到小雨及工作人員在開演前擦拭舞台。以上兩篇個別文章本批未能直讀，所見均限月誌索引摘錄。\n\n官方頁列出的姓氏不作自動全名對照；兩位現場作者都沒有在可見摘錄中列出完整出演名單。因此本批新增兩個團體事件，不新增成員在場候選或日期存在事實。\n\n## 玩家遭遇提案（research-only）\n\n- 前一晚改了Team、開演時間與簽名會時間，玩家要重新排交通及請假；有人選擇照原本的劇場行程，有人轉往台場，有人只在網上看到更改後的消息。\n- 同日先看劇場再趕場，或只去一個場次，可以受距離、交通、上學／輪班時間與當日精力影響。單一作者拿到200多號，不會變成玩家的命中率或必然入場。\n- 8月30日的潮濕舞台準備可成為另一條低強度分支：到場後等候、改走室內、提早離開或只記住準備過程；不把小雨寫成取消，也不把硬撐當成粉絲資格。\n- 玩家可以免費略過簽名會或演出、延期看回顧，也可以把一次錯過留成日後再接觸的話題。這些是創作提案，未接runtime／存檔／replay。\n\n## 索引與驗收界線\n\n- 新增4份來源（1份官方公告直讀、3份粉絲月誌搜尋摘錄）、4項主張、2個團體事件；成員候選／身份／人年／日期存在事實新增0。\n- 累計1,316來源／1,328主張／1,051團體事件／3,903成員候選／989已核人年／2,586日期事實；完整分母unknown。\n- Matrix 275列／274檢查／258 gap／16 partial／1 reference／0 complete；指定研究validator 288/288 PASS。research-only；runtime／存檔／replay／凍結0.11不變。\n\n## 來源\n\n- [AKB48 Official Blog：明日のお台場](https://ameblo.jp/akihabara48/entry-10016270017.html)：直接公告翌日的Team、開演時間、姓氏名單及手のひらサイン会時間調整，刊登日期未顯示。\n- [VELL：2006年8月日誌](https://vell.hatenadiary.org/archive/2006/08)：8月26日搜尋摘錄轉述8月27、30日的Team変更及八姓，原archive本批cache miss。\n- [tubokura’s essentials：2006年8月日誌](https://tubokura.hatenablog.com/archive/2006/08)：8月27日Team A劇場後趕赴台場的單人路線；完整文章未取得。\n- [北小金 葵：2006年8月日誌](https://kitakogane-aoi.hatenadiary.org/archive/2006/08)：8月30日Team A舞台及雨天擦拭準備的單人記錄；完整文章未取得。\n`;
writeText(p.report, report);

const checkBlock = `\ncheck('H286 separates the August Odaiba schedule changes from individual attendance routes', () => {\n  const official = sources.find(row => row.id === '${sids[0]}');\n  const fanChange = sources.find(row => row.id === '${sids[1]}');\n  const witness27 = sources.find(row => row.id === '${sids[2]}');\n  const witness30 = sources.find(row => row.id === '${sids[3]}');\n  const notice = claims.find(row => row.id === '${cids[0]}');\n  const route = claims.find(row => row.id === '${cids[2]}');\n  const event27row = groupEvents.find(row => row.id === '${event27}');\n  const event30row = groupEvents.find(row => row.id === '${event30}');\n  const matrixRow = historyMatrix.rows.find(row => row.id === 'H286');\n  const report = readFileSync(resolve(root, '${p.report}'), 'utf8');\n  requireValue(official?.retrieval_status.includes('directly opened') && official?.published_at === null && notice?.claim.includes('14:30') && notice?.claim.includes('手のひらサイン会') && notice?.known_since === '2006-08-26', 'H286 must preserve the direct undated official notice and attributed event-date mapping');\n  requireValue(fanChange?.published_at === '2006-08-26' && fanChange?.retrieval_status.includes('original archive returned cache miss') && witness27?.published_at === '2006-08-27' && witness30?.published_at === '2006-08-30', 'H286 fan records must retain their dates and archive-access limits');\n  requireValue(route?.claim.includes('200多號整理券') && route?.claim.includes('13:40') && route?.content_review_status.includes('total queue size') && event27row?.member_names_ja.length === 0 && event30row?.member_names_ja.length === 0, 'H286 must keep one route attributed and avoid inventing as-run member lists');\n  requireValue(event27row?.announced_surnames_ja.length === 8 && event27row?.verification_status.includes('Actual attendee archive does not list the cast') && event30row?.verification_status.includes('No official date-specific change notice'), 'H286 must separate the August 27 official notice from the fan-reported August 30 switch');\n  requireValue(!memberEvents.some(row => [event27row?.id, event30row?.id].includes(row.related_event_id)) && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2586, 'H286 must add no unverified named attendance, member-years or date facts');\n  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && historyMatrix.counts.rows === 275 && historyMatrix.counts.checks === 274 && historyMatrix.counts.gap === 258, 'H286 matrix totals must remain synchronized and research-only');\n  requireValue(report.includes('288/288 PASS') && report.includes('8月30日改組目前只有該粉絲轉述') && report.includes('成員候選／身份／人年／日期存在事實新增0'), 'H286 report must state the unresolved August 30 notice and implementation boundary');\n  requireValue(sources.length === 1316 && claims.length === 1328 && groupEvents.length === 1051 && memberEvents.length === 3903, 'H286 aggregate corpus totals must synchronize');\n});\n`;
let nextValidator = validator;
for (const [from, to] of [
  ['sources.length === 1312', 'sources.length === 1316'], ['claims.length === 1324', 'claims.length === 1328'],
  ['groupEvents.length === 1049', 'groupEvents.length === 1051'],
  ['historyMatrix.counts.rows === 274', 'historyMatrix.counts.rows === 275'],
  ['historyMatrix.counts.checks === 273', 'historyMatrix.counts.checks === 274'],
  ['historyMatrix.counts.gap === 257', 'historyMatrix.counts.gap === 258'],
]) {
  const count = nextValidator.split(from).length - 1;
  if (!count) throw new Error(`Validator aggregate checkpoint missing: ${from}`);
  nextValidator = nextValidator.replaceAll(from, to);
}
if (nextValidator.includes("check('H286 separates the August Odaiba schedule changes")) throw new Error('H286 validator check already exists.');
const anchor = '\nconst result = {';
if (!nextValidator.includes(anchor)) throw new Error('Validator result insertion anchor missing.');
writeText(p.validator, nextValidator.replace(anchor, `${checkBlock}${anchor}`));

matrix.rows.push({
  id: 'H286', subject: '2006年8月27／30日お台場冒険王：Team變更公告、劇場後趕場與雨天觀演', year_range: '2006-08-27/2006-08-30',
  claim_ids: cids, claim_source: p.claims,
  research_status: 'Official directly opened notice gives the 8/27 “tomorrow” Team/time/signing change but has no visible publication date. A dated 8/26 fan excerpt reports changes for both 8/27 and 8/30. Individual 8/27 and 8/30 archive excerpts report separate routes/events; both full posts were unavailable. No named as-run cast established.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the official 8/27 notice, the fan-only 8/30 change claim, and each date’s individual attendance record separately. Retain surname-only names and do not infer full identities, event cast, queue odds, or universal access. Add no member candidate, identity, verified member-year, or date-presence fact. Research-only.',
  evidence: [
    ...sids.map(id => p.sources + '#' + id),
    ...cids.map(id => p.claims + '#' + id),
    p.events + '#' + event27, p.events + '#' + event30, p.report,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds 4 sources, 4 claims and 2 group events, with no member candidates, identities, verified member-years or date facts. Research-only.',
});
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter(row => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter(row => row.runtime_status === 'gap').length,
};

writeJson(p.sources, sources); writeJson(p.claims, claims); writeJson(p.events, events); writeJson(p.matrix, matrix);
writeText(p.report, report);

const progress = '- [x] H286（2026-11-07）：把官方「明日のお台場」直接公告對回8月27日，並分開保存8月30日的粉絲轉述。公告未顯示刊登日，直接列Team K改Team A、14:30開演、手のひらサイン会延至16時及八個姓氏；8月26日VELL摘錄稱27、30兩場都改Team A。tubokura記一位作者先看11時劇場再趕台場，約13:40抵達及取得200多號；北小金8/30摘錄記Team A舞台及雨後擦台，兩原文cache miss。新增4來源／4主張／2團體事件；0成員候選／身份／人年／日期事實。累計1,316／1,328／1,051／3,903／989／2,586；完整分母unknown；matrix 275／274／258 gap／16 partial／1 reference／0 complete；指定研究validator目標288項。research-only，runtime／存檔／replay／0.11未改。詳見[H286稿](docs/research/akb-2006-odaiba-august27-30-last-minute-team-changes-h286.md)。';
insertBefore('PROGRESS.md', '- [x] H285（2026-11-07）', '- [x] H286（2026-11-07）', progress);
insertBefore('TASKS.md', '- [x] H285（2026-11-07）', '- [x] H286（2026-11-07）', progress);
replaceLine('CODEX_HANDOFF.md', '- **最新批次：H285', '- **最新批次：H286，研究驗收待跑（目標288項）。**官方「明日のお台場」直讀公告Team K→A、開演14:30及サイン会延後，但頁面未顯示刊登日期；8/26粉絲摘錄稱27、30都改Team A。8/27作者先看11時劇場再赴台場；8/30作者記Team A及小雨擦台，兩篇個別文不可直讀。新增4來源／4主張／2團體事件，0成員列／身份／人年／日期事實。累計1,316／1,328／1,051／3,903／989／2,586；分母unknown；matrix 275／274／258 gap／16 partial／1 reference／0 complete。research-only；runtime／存檔／replay／0.11不變。詳見[H286稿](docs/research/akb-2006-odaiba-august27-30-last-minute-team-changes-h286.md)。');
replaceLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,316來源、1,328主張、1,051團體事件、3,903成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；名冊／人年完整分母unknown。');
replaceLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**', '- **下一步（依使用者優先次序）**：沿お台場冒険王再核2006年8月12日Team K活動的官方／粉絲日期記錄；把預定、完成、出演者及個人赴場路線分開，優先找可直讀原文，不由單一檔案索引推入場率。');
replaceLine('DEBUG_HANDOFF.md', '- **H285研究驗收', '- **H286研究驗收待跑（目標288項）**：官方次日Team與時刻異動直讀；8/26粉絲索引把變更指向8/27、30。27日劇場後趕場與30日小雨下觀演屬兩位作者月誌摘錄，個別原文不可直讀，無cast。新增4來源／4主張／2團體事件，0成員列／人年／日期事實，research-only。');
insertBefore('SOURCE_INVENTORY.md', '### お台場冒険王2006 8月6日酷熱', '### お台場冒険王2006 8月27／30日Team変更與兩種參與路線（H286', [
  '### お台場冒険王2006 8月27／30日Team変更與兩種參與路線（H286；S1314–S1317／C1325–C1328）', '',
  '- 官方「明日のお台場」直讀列翌日Team K→A、14:30開演、手のひらサイン会改至16:00及八個姓氏，刊登日未顯示。8/26 VELL摘錄稱8/27及30兩場都改Team A；8/27 tubokura記先看劇場再赴台場，8/30北小金記Team A舞台與小雨擦台。兩粉絲個別文未能直讀。',
  '- 官方「明日」映射到8/27由同期日期記錄支持；8/30改組只保留一位粉絲轉述，不作官方公告。票號、出演名單與天氣反應不泛化；0成員候選／身份／人年／日期存在事實。research-only，見[H286稿](docs/research/akb-2006-odaiba-august27-30-last-minute-team-changes-h286.md)。', '',
].join('\n'));

const readmeStatus = '> 研究狀態（2026-11-07）：R15累積1,316來源、1,328主張、1,051團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H286續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式缺席回顧；H276–H277記錄2007年FC新年活動；H278–H280整理Team K粉絲路徑；H281–H286核對お台場冒険王官方日程、攝影許可、暑熱退出、前日改組、劇場／台場趕場及小雨觀演。History matrix 275列（274檢查／258缺口／16局部／1參考／0完整）；指定研究validator目標288項。H244–H286均research-only，runtime／存檔／replay／0.11未改。';
replaceLine('README.md', '> 研究狀態（2026-11-07）：', readmeStatus);
const readmeIndex = '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H286續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期名冊快照，H275保存匿名成人式缺席回顧，H276–H277記錄2007年FC新年活動，H278–H280整理Team K粉絲路徑；H281–H286對照お台場冒険王官方總日程、攝影許可、活動日異動與粉絲個人路線。H284留五名局部具名共享工作切片；H285記錄作者酷熱退出；H286核對8/27公告與8/30粉絲轉述、劇場後趕場及小雨觀演。現有1,316來源、1,328主張、1,051團體事件、3,903成員候選、989已核人年、日期事實2,586；人年完整分母unknown。History matrix 275列（274檢查／258缺口／16局部／1參考／0完整）；指定研究驗證器目標288項。H244–H286仍research-only，runtime／存檔／replay／0.11未改。詳見[H286研究稿](docs/research/akb-2006-odaiba-august27-30-last-minute-team-changes-h286.md)、[當前交接](CODEX_HANDOFF.md)。';
replaceLine('README.md', '研究資料索引更新至2026-11-07，', readmeIndex);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.early_group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length; summary.early_member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = coverage.counts.verified_member_year_denominator;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts; summary.member_roster_date_facts = roster.counts.member_date_evidence_facts;
summary.latest_research_batch = 'H286';
summary.latest_research_batch_note = 'H286: directly opened official next-day Team/time/signing change plus dated fan report of Aug 27 and 30 changes, a theater-to-Odaiba attendee route on Aug 27, and a separate rainy Team A stage report on Aug 30. Original fan posts unavailable; no as-run cast inferred. Adds 4 sources, 4 claims and 2 group events; 0 member candidates, identities, verified member-years or date facts. Research-only.';
summary.latest_batch = summary.latest_research_batch_note; summary.latest = summary.latest_research_batch_note; summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_research_batch_counts = { sources: 4, claims: 4, group_events_added: 2, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 };
summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 4; summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 1; summary.latest_batch_member_event_rows_added = 0;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.h286_sources_added = 4; summary.h286_claims_added = 4; summary.h286_group_events_added = 2; summary.h286_member_event_candidates_added = 0; summary.h286_new_member_years_added = 0; summary.h286_runtime_changed = false;
writeJson(p.summary, summary);

const run = spawnSync('node', ['scripts/validate-r15-research.mjs'], { cwd: root, encoding: 'utf8' });
if (run.status !== 0) { console.error(run.stdout); console.error(run.stderr); throw new Error('Specified R15 research validator failed.'); }
const validation = JSON.parse(readText('output/r15/research-validation.json'));
if (validation.passed !== 288 || validation.failed !== 0) throw new Error(`Expected 288/288 PASS; received ${validation.passed}/${validation.passed + validation.failed}.`);

for (const file of ['PROGRESS.md', 'TASKS.md']) replaceOnce(file, '指定研究validator目標288項。', `指定研究validator ${validation.passed}/${validation.passed} PASS。`);
replaceOnce('CODEX_HANDOFF.md', '研究驗收待跑（目標288項）', `研究驗收${validation.passed}/${validation.passed} PASS`);
replaceOnce('DEBUG_HANDOFF.md', '- **H286研究驗收待跑（目標288項）**', `- **H286研究驗收${validation.passed}/${validation.passed} PASS**`);
replaceOnce('README.md', '指定研究validator目標288項。', `指定研究validator ${validation.passed}/${validation.passed} PASS。`);
replaceOnce('README.md', '指定研究驗證器目標288項。', `指定研究驗證器${validation.passed}/${validation.passed} PASS。`);
replaceOnce(p.report, '288/288 PASS', `${validation.passed}/${validation.passed} PASS`);
summary.research_validation_passed = validation.passed; summary.research_validation_failed = 0;
summary.research_validation_note = `${validation.passed}/${validation.passed} PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson(p.summary, summary);
console.log(JSON.stringify({ batch: 'H286', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, known_verified_member_years: coverage.counts.known_verified_member_year_records, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed} PASS` }, null, 2));
