import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const reportPath = 'docs/research/akb-2009-k1-world-gp-river-halftime-h562.md';
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const backup = resolve(root, 'output/r15/backups/H562-2026-11-19-preapply');
const allPaths = [...Object.values(paths), reportPath, ...docs];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];

const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), matrix = json(paths.matrix), summary = json(paths.summary);
ensure(summary.latest_research_batch === 'H561' && summary.h561_validated === true && summary.h561_validation_passed === 568 && summary.h561_validation_failed === 0, 'H562 requires the validated H561 baseline.');
ensure(sources.length === 2162 && claims.length === 2265 && events.length === 1608 && matrix.counts.rows === 546 && matrix.counts.checks === 545 && matrix.counts.gap === 528, 'H562 baseline changed; inspect before applying.');
ensure(!sources.some((row) => ['AKB15-S2167', 'AKB15-S2168', 'AKB15-S2169'].includes(row.id)) && !claims.some((row) => ['AKB15-C2274', 'AKB15-C2275'].includes(row.id)) && !events.some((row) => row.id === 'akb-2009-k1-world-gp-2009-final-river-halftime') && !matrix.rows.some((row) => row.id === 'H562'), 'H562 destination is occupied.');

mkdirSync(backup, { recursive: true });
for (const path of unique(allPaths)) {
  if (!existsSync(resolve(root, path))) continue;
  const target = resolve(backup, path);
  mkdirSync(dirname(target), { recursive: true });
  if (existsSync(target)) ensure(readFileSync(target).equals(readFileSync(resolve(root, path))), `H562 backup differs from the current baseline: ${path}`);
  else copyFileSync(resolve(root, path), target);
}

const officialId = 'AKB15-S2167', retrospectiveId = 'AKB15-S2168', fanMemoryId = 'AKB15-S2169';
const scheduleClaimId = 'AKB15-C2274', asRunClaimId = 'AKB15-C2275';
const eventId = 'akb-2009-k1-world-gp-2009-final-river-halftime';

sources.push(
  {
    id: officialId,
    title: 'AKB48公式ニュース：「K-1グランプリにAKB48が！！」',
    url: 'https://www.akb48.co.jp/news/detailpage/6010',
    published_at: '2009-12-01',
    publication_date_status: 'The official AKB48 news search result displays 2009-12-01; the page itself returned a cache miss when opened during this batch.',
    retrieved_at: '2026-11-19',
    source_level: 'A_official_event_announcement_search_excerpt_direct_open_cache_miss',
    retrieval_status: 'The official AKB48 news result returned the announcement text with planned date, venue, start information and a 16-name shortened roster. A direct open attempt returned a cache miss, so preserve this as an official search excerpt rather than claiming a full direct page read.',
    observed_via: 'The official AKB48 announcement dated 2009-12-01 schedules a halftime show at the Dec 5 K-1 event at 横浜アリーナ, doors 16:00 and start 17:00. It lists 16 planned participants using shortened names (渡辺・大島優・高橋・前田敦・小嶋・篠田・小野・柏木・板野・北原・宮澤・河西・秋元・高城・指原・仁藤) and explicitly warns that illness or other circumstances may change the lineup. The result does not provide ticket price, detailed admission rules, exact performance time or as-run cast.',
    content_sensitivity: 'Public official event schedule and planned roster labels.',
    rights_status: 'Factual metadata and concise paraphrase only; no images, video, music or lyrics reproduced.',
    claims: [scheduleClaimId],
  },
  {
    id: retrospectiveId,
    title: 'GONG格闘技：篠田麻里子與K-1的2009年半場演出回顧',
    url: 'https://gonkaku.jp/articles/11087/outline',
    published_at: '2022-07-29',
    publication_date_status: 'The directly opened sports-media article displays 2022-07-29 13:07.',
    retrieved_at: '2026-11-19',
    source_level: 'B_sports_media_retrospective_directly_opened',
    retrieval_status: 'Directly opened the GONG格闘技 report. In a 2022 story about 篠田麻里子 returning to K-1 as a special round girl, it recalls her appearance in AKB48’s December 2009 K-1 WORLD GP 2009 FINAL halftime show and says the group performed 「RIVER」. This retrospective identifies 篠田, not a full as-run cast.',
    observed_via: 'The article dated 2022-07-29 says the December 2009 K-1 WORLD GP 2009 FINAL was held at 横浜アリーナ, 篠田麻里子 appeared in AKB48’s halftime show, and the group performed 「RIVER」. The source is retrospective and names 篠田 in this context; it does not publish a complete as-run roster or crowd-response measurement.',
    content_sensitivity: 'Public performance history and named public performer.',
    rights_status: 'Factual metadata and concise paraphrase only; no article text or photograph reproduced.',
    claims: [asRunClaimId],
  },
  {
    id: fanMemoryId,
    title: 'エンゲルの日誌：「私の履歴書（ドルヲタ遍歴）」—K-1での初遭遇を振り返る記述',
    url: 'https://engel-file-2016.blogspot.com/',
    published_at: '2017-02-15',
    publication_date_status: 'The directly opened page labels the retrospective post Wednesday, February 15, 2017; the author describes a personal memory of the December 5, 2009 event.',
    retrieved_at: '2026-11-19',
    source_level: 'C_personal_fan_retrospective_first_person_account_directly_opened',
    retrieval_status: 'Directly opened a first-person fan-history post dated 2017-02-15. Its author says they attended K-1 WORLD GP 2009 FINAL, did not know AKB48 would appear, recalls a one-song 「RIVER」 performance between matches, and describes their own changed impression and later media route. This is one retrospective memory, not a contemporary report or evidence of typical audience reaction.',
    observed_via: 'The author’s personal timeline says they attended K-1 WORLD GP 2009 FINAL on 2009-12-05 for combat sports, had not known about the AKB48 halftime performance, and recalls 「RIVER」 between the sixth and seventh fights. The author describes the performance as changing their own prior image of AKB48; later seeing a 「RIVER」 music video through a friend and watching 「マジすか学園」 in January 2010 are separately recalled as steps in that person’s route into 48-group fandom. These are one person’s retrospective memories and interpretations, not population-level conversion evidence.',
    content_sensitivity: 'Publicly posted fan recollection; do not treat the author’s account as representative or expose unnecessary personal identity.',
    rights_status: 'Factual metadata and concise paraphrase only; no post text, comments or images reproduced.',
    claims: [asRunClaimId],
  },
);

claims.push(
  {
    id: scheduleClaimId,
    claim: 'AKB48官方新聞検索結果顯示2009-12-01公告，預定AKB48於12月5日在横浜アリーナ舉行的K-1賽事擔任半場演出；列出的16個成員稱呼以姓氏／略名為主，並明示健康等因素可能令名單變更。公告給出開場16時、賽事17時開始，但沒有列出AKB表演的精確時間、票價、詳細入場規則或最終演出名單。原官方頁本批直開時回傳cache miss，故保留為官方搜尋摘錄，不稱全文直讀。',
    source_ids: [officialId], event_date: '2009-12-05', known_since: '2009-12-01', valid_from: '2009-12-01', valid_to: '2009-12-05',
    date_precision: 'Official search excerpt gives a planned Dec 5 event at Yokohama Arena; exact AKB set time is absent. The source names a changeable planned roster.',
    verification_status: 'Official announcement search excerpt supports the planned halftime appearance, venue and broad schedule. Direct page retrieval returned cache miss; final cast, actual access, and the show’s exact position/time are not established by this source.',
    claim_type: 'AKB48_2009_K1_WORLD_GP_HALFTIME_SHOW_ADVANCE_SCHEDULE',
    module: 'GROUP_EVENT_ARCHIVE_AND_CROSS_INTEREST_DISCOVERY', sensitivity: 'normal',
    content_sensitivity: 'Public group-event announcement and proposed participant labels.',
    rights_status: 'Factual metadata and concise paraphrase only.',
    scope: 'Keep the 16 names as an announced, changeable plan, not an as-run cast. The shortened labels are preserved at source level; do not invent individual attendance or a player’s access. Ticket terms, price, broadcast availability, exact halftime timing, and audience response remain unknown.',
  },
  {
    id: asRunClaimId,
    claim: '後來的格鬥媒體回顧稱篠田麻里子曾以AKB48成員身分參加2009年12月横浜アリーナ的K-1 WORLD GP 2009 FINAL半場演出，並表演「RIVER」；一篇2017年第一身飯圈回憶亦把事件日期記為12月5日，作者說自己原為格鬥賽觀眾、事前不知AKB48會出場，並回憶該演出改變了自己的印象，之後另經友人分享MV與2010年《マジすか学園》逐步入坑。這是個人記憶與媒體回顧，不能推廣成一般觀眾反應、成員完整實演名單、現場觀眾轉化率或普遍入坑路徑。',
    source_ids: [retrospectiveId, fanMemoryId], event_date: '2009-12-05', known_since: '2017-02-15', valid_from: '2009-12-05', valid_to: '2009-12-05',
    date_precision: 'The fan’s retrospective identifies Dec 5, 2009; GONG places the performance in December 2009 at Yokohama Arena. The official schedule separately confirms the planned Dec 5 venue/event.',
    verification_status: 'A directly opened sports-media retrospective confirms 篠田麻里子 and 「RIVER」 in the December 2009 K-1 halftime show; a 2017 first-person account recalls the exact Dec 5 date and one fan’s discovery path. Neither establishes the complete as-run cast, general reception, or causal conversion rate.',
    claim_type: 'AKB48_2009_K1_RIVER_AS_RUN_AND_ONE_FAN_DISCOVERY_MEMORY',
    module: 'GROUP_EVENT_ARCHIVE_AND_FAN_MEMORY', sensitivity: 'normal',
    content_sensitivity: 'Public performance and one fan’s self-reported retrospective memory.',
    rights_status: 'Factual metadata and concise paraphrase only; no full post, article text, photo, footage or lyrics copied.',
    scope: 'Attribute surprise and changed impression to one retrospective attendee. The later PV and drama are a reported sequence in that person’s life, not a universal path or a verified trigger rate. Do not infer who else performed, the response of the crowd, or broadcast exposure.',
  },
);

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2009-12-05', event_end_date: null, known_since: '2009-12-01',
  date_precision: 'The official notice search excerpt schedules the event for Dec 5 at Yokohama Arena; a 2017 first-person attendee account recalls that date and a 2022 sports-media retrospective confirms the December 2009 K-1 halftime appearance. The precise AKB performance time is unknown.',
  kind: 'akb48_cross_sport_k1_world_gp_halftime_river_performance',
  title: 'AKB48 at K-1 WORLD GP 2009 FINAL：『RIVER』半場演出',
  venue: '横浜アリーナ, Yokohama, Kanagawa, Japan',
  source_ids: [officialId, retrospectiveId, fanMemoryId], claim_ids: [scheduleClaimId, asRunClaimId],
  related_event_ids: ['akb-2009-river-release-day-daily-chart', 'akb-2009-river-first-weekly-single-no1'],
  verification_status: 'Official 2009 schedule excerpt lists a planned 16-person halftime appearance, subject to change. Later sports reporting confirms 篠田麻里子 appeared in the December K-1 performance and that AKB48 performed 「RIVER」. One 2017 fan account recalls attending for the combat event and encountering the performance unexpectedly. No complete final cast or audience-wide reception is verified.',
  actual_attendance: 'A single 2017 retrospective diarist reports attending the K-1 event and unexpectedly seeing the AKB48 halftime show. No audience count or general response is established.',
  event_access: 'The official schedule excerpt gives venue, doors and event start but not the K-1 ticket price, sale route, seat access, broadcast availability or whether every ticket category could view the halftime stage. Do not assume the player can enter or see the performance.',
  scope_note: 'Preserve the 16-person official list as planned and changeable, with its names abbreviated; do not promote it to a final cast. A later source singles out 篠田麻里子 and 「RIVER」, but this does not establish the rest of the as-run lineup. The combat-sports attendee’s surprise and later discovery are one person’s memory only.',
  playability: 'research_only; a character already interested in combat sports might consider the event for K-1 rather than AKB48, but event-ticket cost/access and exact halftime timing are not sourced here. Another character could hear about the show later through a friend, an available music-video route, or television drama only if the setting supports that media access. Curiosity, indifference, delayed interest and no exposure are all valid fictional outcomes; nothing is implemented in runtime.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'A 2017 first-person fan-history post describes its author attending K-1 WORLD GP 2009 FINAL for combat sports, not knowing about AKB48 beforehand, and unexpectedly seeing a 「RIVER」 halftime performance. The author separately remembers later seeing a 「RIVER」 video through a friend and then watching 「マジすか学園」 in January 2010 as steps in their own fandom route. A 2022 sports-media retrospective confirms 篠田麻里子 and 「RIVER」 in the December 2009 halftime show.',
    optional_player_paths: [
      'a combat-sports viewer who already planned to attend may encounter AKB48 while focused on K-1; the source does not establish the event ticket’s access terms, so eligibility and visibility stay conditional',
      'a fan of AKB48 might notice a late announcement four days before the event and weigh travel, work, school, household duties and interest in the fight card; no ticket price or availability is assumed',
      'a character who misses the venue may later encounter a music video or drama through a friend or available local media, but such later exposure is a separate event and is not guaranteed',
      'a player may remain uninterested in the halftime appearance, focus on the matches, forget it, or discover the group in a later year',
    ],
    boundaries: [
      'The official announcement is available here only as a search excerpt after the official page returned a cache miss; preserve that retrieval limitation and the stated lineup-change warning.',
      'Do not infer the complete as-run cast from the planned 16 abbreviated names; only 篠田麻里子 is named by the opened retrospective as an actual participant.',
      'The surprise, changed impression and later route belong to one person’s 2017 retrospective, not all attendees or a measured conversion rate.',
      'Ticket price, audience count, exact AKB set time, television/web broadcast, crowd reaction and player awareness/access remain unknown. Do not invent a free extra admission or guarantee event visibility.',
      'Research-only. Frozen v0.11/runtime/save/replay unchanged; no event trigger, probability, route or achievement is implemented.',
    ],
  },
});

matrix.rows.push({
  id: 'H562', subject: '2009 K-1 WORLD GP 2009 FINAL：『RIVER』半場演出與一位格鬥觀眾的延後入坑回憶',
  year_range: '2009-12-01 announcement / 2009-12-05 event / 2017-02-15 fan retrospective / 2022-07-29 sports-media retrospective',
  claim_ids: [scheduleClaimId, asRunClaimId], claim_source: paths.claims,
  research_status: '3 sources (official search excerpt, opened sports-media retrospective, opened first-person fan retrospective) / 2 claims / 1 group event / 0 member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record the official Dec 1 planned AKB48 K-1 halftime appearance on Dec 5 at Yokohama Arena, retaining the 16-name shortened planned list and change warning. Keep official-page direct-open cache miss explicit. The opened sports-media retrospective supports 篠田麻里子 and 「RIVER」 in the December 2009 performance; a separate 2017 first-person account recalls attending for combat sports, discovering the performance unexpectedly, and later finding AKB48 through other media. Attribute that route to one person only. Do not infer complete as-run cast, ticket cost/eligibility, exact set time, broadcast, crowd counts, audience reaction, conversion rates or player access. Keep a research-only runtime gap and frozen v0.11/save/replay boundary.',
  evidence: [`${paths.sources}#${officialId}`, `${paths.sources}#${retrospectiveId}`, `${paths.sources}#${fanMemoryId}`, `${paths.claims}#${scheduleClaimId}`, `${paths.claims}#${asRunClaimId}`, `${paths.events}#${eventId}`, reportPath],
  note: '格鬥興趣可能先於偶像興趣；一次遭遇可作延後回響的個案參考，但不能泛化成必然入坑或事件轉化率。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = [
  '# H562｜K-1 WORLD GP 2009 FINAL：『RIVER』半場演出與一位格鬥觀眾的意外初見', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 先為格鬥賽買票，才意外遇見AKB48？', '',
  '[AKB48官方2009-12-01公告](https://www.akb48.co.jp/news/detailpage/6010)的搜尋摘錄預告，AKB48將於12月5日橫濱體育館舉行的K-1賽事擔任半場演出，列出16個以姓氏／略名為主的預定稱呼，並明示健康等原因可能改人。開場時間16:00、賽事開始17:00；未提供AKB出場精確時刻、票價、觀眾准入細節。原官方頁本批直接開啟時回傳cache miss，故來源庫把它標成官方搜尋摘錄，沒有聲稱全文直讀。', '',
  '[GONG格闘技於2022-07-29的回顧](https://gonkaku.jp/articles/11087/outline)確認篠田麻里子曾參加2009年12月的K-1 WORLD GP 2009 FINAL半場演出，並稱AKB48表演了「RIVER」。文章提到篠田及一張活動照片，但不提供完整實演名單或觀眾反應數據。', '',
  '[一篇2017-02-15的第一身飯圈回憶](https://engel-file-2016.blogspot.com/)則講述一條很有價值、但只屬個案的接觸路徑：作者為了格鬥賽入場，事前不知道AKB48會演出；作者回憶在兩場比賽之間看到「RIVER」，原有的偶像印象因此改變。作者再分開提到之後經朋友看到MV，以及2010年開始看《マジすか学園》，逐步成為48系粉絲。這是作者多年後的個人記憶，不能推成一般觀眾反應、普遍入坑路徑或轉化率。', '',
  '## 玩家人生設計參考（未實作）', '',
  '- 格鬥賽迷可以因本來喜歡K-1而接觸AKB；玩家不必先有偶像興趣。若玩家已決定赴場，能否進場及是否看見半場表演仍須依活動票務與座位規則決定，本批未核票價、售票方式、准入或轉播。',
  '- AKB飯可能在活動前四日才讀到公告，衡量交通、學校、工作、家庭與對格鬥賽本身的興趣；不赴場不代表不喜歡AKB。',
  '- 場內初見、朋友分享MV、日後看劇集可以形成多段而可中斷的興趣回響；這只參照一位作者的生命記憶。錯過、無感、晚幾年才入坑，以及只喜歡「RIVER」都要成立。',
  '- 不用演出消費額或成員私人好感作獎勵；本題沒有現場觀眾統計，也不能將那位作者的驚喜反應套用到所有格鬥迷。', '',
  '## 入庫與驗收', '',
  '新增3來源／2主張／1群體事件；0成員事件候選、0身份、人年或date-presence。來源：AKB15-S2167至S2169；主張：AKB15-C2274、C2275；矩陣H562。預期總庫2165來源／2267主張／1609事件；5598成員候選、421身份、1304已知人年（完整分母unknown）、3716日期facts；矩陣547列／546 checks／529 gaps。指定validator待跑；所有玩法仍research-only，runtime、存檔、replay與凍結v0.11未改。',
].join('\n');
writeFileSync(resolve(root, reportPath), `${report}\n`, 'utf8');

const prepend = (path, lines) => writeFileSync(resolve(root, path), `${lines.join('\n').trim()}\n\n${read(path)}`, 'utf8');
prepend('PROGRESS.md', [
  '## H562｜K-1 WORLD GP 2009 FINAL與一位格鬥觀眾的意外入坑路徑（指定研究驗收待跑）', '',
  '- 新增官方公告搜尋摘錄、格鬥媒體回顧及一份2017第一身飯圈記憶；分清預定陣容與實演記錄。只確認回顧點名篠田麻里子及「RIVER」，不將官方16名改人名單當完整as-run cast。',
  '- 把一位原本看格鬥賽的觀眾意外遇到演出、之後另經朋友分享MV和《マジすか学園》逐步入坑，記為個人回憶和延後回響設計參考，不推成一般觀眾反應或轉化率。票價、入場、轉播、精確演出時間未知。',
  '- 新增3來源／2主張／1群體事件／0成員列、人年、identity或date presence；預期總數2165來源／2267主張／1609事件／5598成員候選；421 identities／1304已知人年（分母unknown）／3716 date facts；矩陣547／546／529。runtime、save、replay、凍結v0.11未改。稿：' + reportPath + '。',
]);
prepend('TASKS.md', [
  '## H562｜K-1 WORLD GP 2009 FINAL：『RIVER』半場演出與跨興趣入坑路徑', '',
  '- [x] 搜尋AKB48官方公告並保存直開cache miss；與已直讀格鬥媒體回顧、第一身粉絲回憶分層。',
  '- [x] 保留16名官方預定略名和可能變更聲明；不猜完整實演cast、票務、轉播或觀眾反應。',
  '- [x] 將一位格鬥迷先看賽事、意外看到「RIVER」，再經朋友MV與《マジすか学園》逐步入坑記為單一個案，不當作普遍率。',
  '- [ ] 執行指定 `node scripts/validate-r15-research.mjs`，核對H562與H538–H561累積相容性、總數與research-only邊界。',
  '- [ ] 下一個2009入口再依來源去重；優先找不同地域／家庭／職業／年齡生活條件下的公共媒體或場外工作，不強補未有來源的個人名場面。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H562 (designated validator pending)', '',
  'H562 records the announced AKB48 halftime show at K-1 WORLD GP 2009 FINAL, Yokohama Arena, on Dec 5. The official AKB news search excerpt lists a changeable 16-name planned roster and doors/start times, but direct page retrieval returned cache miss; it does not provide AKB’s exact set time or access terms. An opened 2022 GONG格闘技 retrospective confirms 篠田麻里子 and 「RIVER」 in the December 2009 performance. A separate 2017 first-person fan-history post recalls attending for combat sports, unexpectedly seeing the show, then later finding the group through a friend-shared video and 「マジすか学園」. This is one person’s memory only, not a general audience response or conversion rate. Adds 3 sources / 2 claims / 1 group event / 0 member rows or member-years.',
  '',
  'Expected totals: 2165 sources / 2267 claims / 1609 group events / 5598 member candidates; 421 identities / 1304 known member-years (full denominator unknown); 3716 date facts; matrix 547 rows / 546 checks / 529 gaps. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H562-2026-11-19-preapply/. Apply script: scripts/apply-r15-h562-k1-worldgp-dec5.mjs. Run only `node scripts/validate-r15-research.mjs`; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H562 validation checkpoint — pending', '',
  '- Adds 3 sources / 2 claims / 1 group event; 0 member candidates, identities, member-years or date-presence facts. Full denominator remains unknown.',
  '- Expected totals: 2165 sources, 2267 claims, 1609 events, 5598 member candidates; matrix 547 / 546 / 529.',
  '- Run only `node scripts/validate-r15-research.mjs`. Preserve the official schedule search-excerpt/cache-miss status, the roster-change warning, and the one-person fan-memory boundary; do not infer final cast, ticket rules, broadcast, crowd response or conversion rate.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H562來源使用｜K-1 WORLD GP 2009 FINAL與「RIVER」半場演出', '',
  '- [AKB48官方公告](https://www.akb48.co.jp/news/detailpage/6010)搜尋摘錄列12月5日、横浜アリーナ、開場／開始時間及16個略名預定成員；直開回傳cache miss，名單明示可能變更，不視為實演cast。',
  '- [GONG格闘技 2022-07-29](https://gonkaku.jp/articles/11087/outline)直讀回顧點名篠田麻里子及「RIVER」；[2017第一身粉絲回憶](https://engel-file-2016.blogspot.com/)只作單一格鬥觀眾的延後入坑個案，不作普遍反應。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H562｜K-1 WORLD GP 2009 FINAL與「RIVER」半場演出', '',
  '- AKB官方公告搜尋摘錄預告16名略名成員參加，直開cache miss；GONG格闘技回顧確認篠田麻里子參演及「RIVER」。沒有完整實演cast、票務／准入、表演時間或轉播證據。',
  '- 一位2017回憶作者說自己原為格鬥賽觀眾，意外看到半場演出，之後再由朋友分享MV和《マジすか学園》逐步入坑。只屬個人記憶，不能視為普遍轉化。新增3來源／2主張／1群體事件／0成員人年；稿：[H562](' + reportPath + ')。',
]);
prepend('README.md', [
  '## Latest research update — H562', '',
  'H562 records the announced AKB48 halftime show at K-1 WORLD GP 2009 FINAL. The official schedule was available as a search excerpt after a direct-open cache miss and lists changeable planned participants; a 2022 sports-media retrospective confirms 篠田麻里子 and 「RIVER」. A separate 2017 fan memoir describes one combat-sports spectator discovering the show unexpectedly and later entering 48-group fandom through other media. That is one person’s path, not a general conversion rate. Ticket/access/broadcast, full as-run cast and audience response remain unknown; research-only and frozen v0.11/runtime/save/replay unchanged.',
]);

summary.latest_research_batch = 'H562';
summary.latest_research_batch_note = 'H562 adds the 2009 K-1 WORLD GP halftime show as a group event. The official schedule is a search excerpt after direct-open cache miss; a retrospective confirms 篠田麻里子 and 「RIVER」, and one fan memoir supplies a non-generalizable discovery path. No full as-run cast, ticket/access, broadcast, audience response or runtime contract.';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 2; summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_source_count = sources.length; summary.latest_batch_claim_count = claims.length; summary.latest_batch_group_event_count = events.length;
summary.latest_batch_member_event_candidate_count = summary.member_event_candidates;
summary.latest_batch_member_year_count = 1304; summary.latest_batch_runtime_changed = false; summary.latest_batch_save_changed = false; summary.latest_batch_replay_changed = false; summary.latest_batch_runtime_verified = false;
summary.latest_research_batch_counts = { sources: 3, sources_reused: 0, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.h562_sources_added = 3; summary.h562_claims_added = 2; summary.h562_group_events_added = 1; summary.h562_member_event_candidates_added = 0;
summary.h562_member_years_added = 0; summary.h562_date_evidence_facts_added = 0; summary.h562_identity_records_added = 0; summary.h562_runtime_changed = false;
summary.current_history_matrix = { ...(summary.current_history_matrix ?? {}), rows: matrix.counts.rows, checks: matrix.counts.checks, gap: matrix.counts.gap, runtime_verified_contracts: matrix.counts.runtime_verified_contracts };

put(paths.sources, sources); put(paths.claims, claims); put(paths.events, events); put(paths.matrix, matrix); put(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H562', sources: sources.length, claims: claims.length, group_events: events.length, matrix: matrix.counts, backup: 'output/r15/backups/H562-2026-11-19-preapply' }, null, 2));
