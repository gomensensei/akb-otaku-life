import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H560-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-japan-expo-paris-h560.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = { sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`, matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json' };
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'scripts/validate-r15-research.mjs'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), matrix = json(paths.matrix), summary = json(paths.summary);
const claimId = 'AKB15-C2272';
const eventId = 'akb-2009-japan-expo-paris-live-2009-07-03';
const reportAbsolute = resolve(root, reportPath);
ensure(summary.latest_research_batch === 'H559' && summary.h559_validated === true && summary.h559_validation_passed === 566 && summary.h559_validation_failed === 0, 'H560 requires the validated H559 baseline.');
ensure(sources.length === 2157 && claims.length === 2263 && events.length === 1606 && matrix.counts.rows === 544 && matrix.counts.checks === 543 && matrix.counts.gap === 526, 'H560 baseline changed; inspect before applying.');
ensure(!sources.some((row) => ['AKB15-S2162', 'AKB15-S2163', 'AKB15-S2164'].includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H560'), 'H560 destination is occupied or baseline changed.');
ensure(sources.some((row) => row.id === 'AKB15-S504' && row.url === 'https://ameblo.jp/akihabara48/entry-10249558281.html'), 'H560 requires the directly opened official itinerary mentioning the planned Paris appearance.');

for (const path of unique([...Object.values(paths), reportPath, ...docs])) {
  if (!existsSync(resolve(root, path))) continue;
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  mkdirSync(backup, { recursive: true });
  if (existsSync(destination)) ensure(readFileSync(destination).equals(readFileSync(resolve(root, path))), `H560 pre-apply backup differs from current baseline: ${path}`);
  else copyFileSync(resolve(root, path), destination);
}

const schedule = sources.find((row) => row.id === 'AKB15-S504');
schedule.retrieved_at = '2026-11-19';
schedule.claims = unique([...(schedule.claims ?? []), claimId]);
sources.push(
  {
    id: 'AKB15-S2162', title: 'AKB48官方新聞：Japan Expo 2009巴黎公演回顧與Anime Expo 2010公告',
    url: 'https://www.akb48.co.jp/news/detailpage/5646', published_at: '2010-04-30',
    publication_date_status: 'The official search-index excerpt displays 2010-04-30; the canonical page returned HTTP 404 during this pass.',
    retrieved_at: '2026-11-19', source_level: 'A_official_news_search_result_only_direct_open_404',
    retrieval_status: 'Official AKB48 news search excerpt dated 2010-04-30 retrospectively describes the July 2009 Paris Japan Expo appearance and reports two days / 12,000-plus local fans. Direct open of the official URL returned HTTP 404. Preserve the excerpt as an attributed official retrospective, not an independently audited attendance count.',
    observed_via: 'The official excerpt says AKB48 appeared as Music Guest of Honor at Japan Expo 2009 in Paris the prior July and that the two days drew more than 12,000 local fans. It does not allocate the figure by performance date or provide counting methodology. Direct page retrieval returned HTTP 404; do not treat the number as an audited event census or a July 3 per-show total.',
    content_sensitivity: 'public_official_event_retrospective; audience_figure_methodology_unstated',
    rights_status: 'Factual event metadata and concise paraphrase only; no images, full article, lyrics or footage reproduced.', claims: [claimId],
  },
  {
    id: 'AKB15-S2163', title: '日刊スポーツ：AKB48於巴黎Japan Expo演出報道',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20090704-513932.html', published_at: '2009-07-04',
    publication_date_status: 'The directly opened Nikkan Sports page prints 2009-07-04 08:52 and carries a Paris July 3 dateline.',
    retrieved_at: '2026-11-19', source_level: 'B_contemporaneous_national_press_directly_opened',
    retrieval_status: 'Directly opened contemporaneous Nikkan Sports report published July 4, 2009. It says AKB48 performed at Paris Japan Expo on July 3 and reports ten songs including 「涙サプライズ！」. The show is reported at group scope; the article does not supply a complete as-run member roster, ticket rules or audited attendance.',
    observed_via: 'Directly opened the article body. The July 4 report has a Paris July 3 dateline; describes the Japan Expo 2009 live as a special-guest appearance and says the group sang/danced 10 songs (ten songs) including 「涙サプライズ！」 (Namida Surprise!). It describes cheers and a Japanese-language audience response as the reporter’s scene observation, not a survey or claim about all French residents. It reports an expected festival-wide 150,000 visitors, which is not AKB attendance and is not used here.',
    content_sensitivity: 'public_contemporaneous_event_report; quoted audience responses attributed to one reporter',
    rights_status: 'Factual event metadata and concise paraphrase only; no full report, photograph, song lyrics or footage reproduced.', claims: [claimId],
  },
  {
    id: 'AKB15-S2164', title: 'Anime!Anime!：AKB48受邀為Japan Expo 2009特別嘉賓',
    url: 'https://s.animeanime.jp/article/2009/04/24/4546.html', published_at: '2009-04-24',
    publication_date_status: 'The dated search-result excerpt displays 2009-04-24 21:00; opening the article URL was unavailable in this pass.',
    retrieved_at: '2026-11-19', source_level: 'B_contemporaneous_pre_event_search_excerpt_only',
    retrieval_status: 'search-result excerpt from contemporaneous Japanese entertainment news dated 2009-04-24 says AKB48 was invited as a special guest to Japan Expo 2009, scheduled July 2–5 at Paris-Nord Villepinte. Direct page open was unavailable through the research tool; use only the indexed announcement summary and retain the limitation.',
    observed_via: 'Search-result excerpt states that AKB48 and manga artist 矢沢あい were invited as 「Special Guest」; Japan Expo was planned for July 2–5 at the exhibition centre in Paris-Nord Villepinte. The article is an advance report, not proof of the live event or attendance; its direct page was not retrievable in this pass.',
    content_sensitivity: 'public_pre_event_news_excerpt; direct_article_unavailable',
    rights_status: 'Metadata and concise paraphrase only; no article body, photos, lyrics or video copied.', claims: [claimId],
  },
);

claims.push({
  id: claimId,
  claim: 'AKB48官方最初行程把Team A在France的「Japan Expo 2009」出演列為計畫；2009-04-24 Anime!Anime!搜索摘錄報道AKB48獲邀作特別嘉賓，活動預定7月2–5日在Paris-Nord Villepinte。日刊スポーツ於2009-07-04刊出的同期報道以Paris 7月3日為現場日期，稱AKB48當天在Japan Expo演出並唱跳十首歌（10曲），其中包括「涙サプライズ！」；其現場反應描述是單篇新聞報道，不是法國社會或所有觀眾的統計。AKB48官方2010-04-30回顧搜索摘錄稱Japan Expo 2009以Music Guest of Honor形式演出、兩天吸引逾12,000名現地粉絲；官方頁直開返回404，該數字缺少計算方法，亦不按單場分配，不能套用到7月3日。Team A名單仍屬預告而非完整實演名冊；成員個人登台、入場規則、票價、逐場觀眾及玩家知情／出席均未核實。',
  source_ids: ['AKB15-S504', 'AKB15-S2164', 'AKB15-S2163', 'AKB15-S2162'],
  event_date: '2009-07-03', known_since: '2009-04-24', valid_from: null, valid_to: null,
  date_precision: 'Contemporaneous Nikkan Sports assigns the reported live to July 3; the official planned announcement gives only the Japan Expo July 2–5 window. The official retrospective says two days without naming or allocating both exact live dates.',
  verification_status: 'Directly opened contemporaneous national-press report verifies a July 3 group live and ten-song count; official April itinerary and dated secondary search excerpt establish the planned and advance-notice context; official 2010 search excerpt supplies an attributed two-day retrospective. Preserve the search-only sources and the unknown member/ticket/attendance details.',
  claim_type: 'AKB48_2009_JAPAN_EXPO_PARIS_GROUP_LIVE_AND_OVERSEAS_MEDIA_ENTRY',
  module: 'GROUP_EVENT_ARCHIVE_AND_INTERNATIONAL_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_group_live_and_attributed_press_reaction',
  rights_status: 'Factual event metadata and concise paraphrase only; no full article, photographs, lyrics or footage reproduced.',
  content_review_status: 'One group-level July 3 Paris live is supported by a directly opened contemporaneous report. The official Team A listing is scheduled-only; no member-level performance rows are counted. The official retrospective’s two-day 12,000-plus number remains attributed and is not allocated to a show. Fan awareness could predate the concert through the April 24 indexed announcement, but player awareness and access remain fictional/unimplemented.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2009-07-03', event_end_date: null, known_since: '2009-04-24',
  date_precision: 'Nikkan Sports’ directly opened July 4 report identifies a Paris July 3 live. The original AKB48 official post schedules Team A during Japan Expo July 2–5; official retrospection describes two days but does not allocate the 12,000-plus figure by date.',
  kind: 'akb48_japan_expo_paris_group_live_contemporaneous_report',
  title: 'AKB48 at Japan Expo 2009：Paris group live', venue: 'Paris-Nord Villepinte, France',
  source_ids: ['AKB15-S504', 'AKB15-S2164', 'AKB15-S2163', 'AKB15-S2162'], claim_ids: [claimId], related_event_ids: [],
  verification_status: 'A directly opened contemporary Nikkan Sports report places an AKB48 live in Paris on July 3 and reports ten songs including 「涙サプライズ！」. AKB48’s official schedule only identifies Team A as planned for the July 2–5 Japan Expo window. The later official two-day 12,000-plus figure is search-result evidence with direct-open HTTP 404 and is not a July 3 count.',
  actual_attendance: 'No individual player or member attendance is established. Nikkan Sports describes audience reactions at the July 3 live; the official 2010 excerpt reports more than 12,000 local fans over two days, without methodology or per-show allocation. The count is not treated as audited.',
  event_access: 'The event announcement identifies Japan Expo at Paris-Nord Villepinte and the July 2–5 dates. This batch did not verify an admission price, concert access rules, capacity, registration or any international visitor’s access; do not assume the stage was separately ticketed or automatically accessible.',
  scope_note: 'Keep one July 3 group live. The official Team A performer list is a plan, not a complete as-run cast; no individual member rows or date-presence facts are added. Retrospective 12,000-plus figure applies to two days as stated by the official excerpt and is not assigned to this show.',
  playability: 'research_only; a character in Japan may encounter the April 24 advance news and weigh interest in an overseas event against work, school, family and travel realities, but current sources do not establish ticket price, visa, lodging, schedule or admission mechanics. A France-based or already-at-the-expo character could have a different path only if independent access conditions are verified; otherwise they may read the July 4 report later, become curious, stay with other interests or remain unaware. No attendance, affordability or fandom reaction is guaranteed. Runtime/save/replay/frozen v0.11 unchanged.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The dated advance-report excerpt precedes the Paris convention; a directly opened Japanese newspaper report describes AKB48 singing ten songs at the July 3 live, including 「涙サプライズ！」; a later official excerpt attributes more than 12,000 local fans across two days.',
    optional_player_paths: [
      'a Japan-based student or worker may learn of the invitation but decide not to plan an international trip, then encounter the July 4 report after the show',
      'a character already near Paris or independently attending Japan Expo may consider finding the stage only when access and schedule are known',
      'a local fan may react to seeing Japanese-language reporting about the France event without becoming an AKB fan',
      'the character may skip the news, focus on another convention interest or discover the Paris show years later as a historical memory',
    ],
    boundaries: [
      'Do not treat the planned Team A roster as the actual cast or add individual member rows from it.',
      'The official two-day 12,000-plus statement has no counting method here and is not a July 3 per-show figure.',
      'The official retrospective and advance-report source are search excerpts; direct open returned 404 / unavailable, respectively.',
      'Expo prices, stage access, ticketing, capacity, player travel, awareness, attendance and reactions remain unverified.',
      'All narrative paths remain research-only; runtime/save/replay/frozen v0.11 are unchanged.',
    ],
  },
});

const report = [
  '# H560｜AKB48在巴黎Japan Expo 2009的海外現場入口', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 從預告到同期報道：分清計畫與實演', '',
  '[AKB48官方4月行程](https://ameblo.jp/akihabara48/entry-10249558281.html)說Team A預定在2009年7月2–5日舉行的France「Japan Expo 2009」出演。[Anime!Anime!於4月24日的預告搜索摘錄](https://s.animeanime.jp/article/2009/04/24/4546.html)稱AKB48獲邀作特別嘉賓，活動在Paris-Nord Villepinte舉行；頁面本次無法直讀，只保留可檢索到的預告摘要，不以此證明現場演出。', '',
  '[日刊スポーツ於2009年7月4日刊出的同期報道](https://www.nikkansports.com/entertainment/news/p-et-tp0-20090704-513932.html)把巴黎現場日期寫作7月3日，報道AKB48當天演出十首歌，包括「涙サプライズ！」。報道記錄台下歡呼及日語回應，這是記者所寫的一個現場片段，不代表全部觀眾或法國民意。', '',
  '[AKB48官方2010年新聞的搜索摘錄](https://www.akb48.co.jp/news/detailpage/5646)回顧AKB48以Music Guest of Honor身分出演，稱兩天有逾12,000名現地粉絲；官方頁本次直接開啟返回404。數字缺少計法，也沒有按每場分配，故只按官方回顧的兩日總稱述，不寫成7月3日觀眾數。', '',
  '官方行程的Team A名單只是預定陣容，新聞報道也沒有列出完整實演成員。這批不新增成員工作或日期presence。海外首演這種「從秋葉原的劇場團體到法國大型日本文化展會」的轉場可以成為團體史實入口，但不能宣稱全法國都認識AKB48。', '',
  '## 可玩的地域與生活差異（未實作）', '',
  '- 4月24日已有一則日期清楚但只可從搜索摘錄讀取的日本預告；日本的學生或上班族可能知道消息，卻因工作、學校、家中責任與跨國旅程成本而只在7月4日看同期新聞。現有來源沒有可採用的機票、住宿、簽證或Japan Expo票價，不能硬算可負擔性或入場機率。',
  '- 若角色當時已在Paris附近或本來就會去展會，可能出現「把AKB48舞台加進展會行程」的選擇；是否另需音樂活動票、容量及進場規則尚未核實，所以只能作待驗條件，不能保證可入場。',
  '- 也可能只對展會其他內容有興趣，讀完報道後仍不追AKB48；喜歡日本流行文化、會日文或住在巴黎都不等於自動成為粉絲。',
  '- 角色可以略過報道、之後再看「涙サプライズ！」、多年後補讀巴黎回顧，或只記得新聞中海外觀眾的反應。個人感受與遲來入坑屬虛構玩家記憶，不是史實。', '',
  '## 成員題材與資料界線', '',
  '這是團體級海外演出題材。未找到本批可核對的完整as-run成員名冊；因此不把官方預告的Team A排班轉成成員個人登台資料，不硬補成員逸事。同期報道的歌曲數與「涙サプライズ！」屬當場報道；官方「兩日12,000人以上」只作有來源層級的回顧說法。', '',
  '## 入庫與驗收', '',
  '新增3來源（兩項搜索摘錄、一篇直接開啟的同期日報）／重用1項官方行程／1項主張／1個群體事件／1個research-only矩陣gap；0成員候選、日期presence、身份或member-year；沒有成員個人題材。runtime、存檔、replay與凍結v0.11未改；未接入runtime。',
].join('\n');
mkdirSync(dirname(reportAbsolute), { recursive: true });
writeFileSync(reportAbsolute, report + '\n', 'utf8');

matrix.rows.push({
  id: 'H560', subject: '2009 Japan Expo Paris演出：海外媒體曝光、同期現場與地域入口',
  year_range: '2009-04-24 dated pre-event report excerpt / 2009-07-03 Paris live / 2010 official two-day retrospective',
  claim_ids: [claimId], claim_source: paths.claims,
  research_status: '3 new sources (1 directly opened contemporaneous report + 2 search-result-only excerpts) / 1 reused official schedule / 1 claim / 1 group event / 0 member rows, date-presence facts, identities or member-years.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Represent the July 3, 2009 Paris Japan Expo live at group scope from the directly opened July 4 contemporaneous report. Keep the official Team A roster as planned only. Preserve the April 24 search-result advance notice and the 2010 official search-result retrospective. Do not assign the retrospective 12,000-plus two-day figure to July 3 or call it an audited count. Preserve the 404/unavailable page retrieval limits. Do not infer ticket price, stage access, capacity, cast, travel cost, player awareness/attendance or universal local reaction. Work/school/family/geography routes are optional research-only branches; no runtime/save/replay/frozen v0.11 change.',
  evidence: [`${paths.sources}#AKB15-S504`, `${paths.sources}#AKB15-S2164`, `${paths.sources}#AKB15-S2163`, `${paths.sources}#AKB15-S2162`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, reportPath],
  note: '把海外展會視為新的接觸地理；記者的現場描述、官方回顧數字和角色感受分層保存，成員行程不能當實演名冊。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H560｜Japan Expo Paris 2009海外現場與新聞入口（指定研究驗收待跑）', '',
  '- 重用AKB48官方4月行程；新增2009-04-24 Anime!Anime!預告搜索摘錄、7月4日日刊スポーツ同期現場報道、AKB48官方2010年回顧搜索摘錄。同期報道把Paris live定於7月3日並報稱十首歌；官方回顧逾12,000人只屬兩日數字，未按場分配。',
  '- 兩項搜索來源分別保留不可直讀／404限制。Team A名單僅為官方預告，不增個人演出、日期presence或人年；票價、進場、完整cast、玩家知情與到場未知。',
  '- 新增3來源／重用1來源／1主張／1群體事件／1矩陣gap；0成員候選／身份／member-year／日期presence。預期總庫2160來源／2264主張／1607群體事件／5586成員候選；421身份／1304已知member-years（完整分母unknown）；矩陣545／544 checks／527 gaps。稿：' + reportPath + '。runtime、存檔、replay、v0.11未改。',
]);
prepend('TASKS.md', [
  '## H560｜Japan Expo Paris 2009海外現場與新聞入口', '',
  '- [x] 直讀官方行程、日刊スポーツ同期現場報道；保存Team A預定與7月3日現場報道的證據層級。',
  '- [x] 補查4月24日展會預告與2010官方回顧；把搜索摘錄與直接取頁失敗一併記錄，兩日12,000+不分攤至單場。',
  '- [x] 只建團體演出事件；不新增沒有as-run來源的成員題材，不推測海外票價／出入場、玩家交通或個人接觸。',
  '- [ ] 執行指定 `node scripts/validate-r15-research.mjs`，檢查H560及H538–H559累積相容性。',
  '- [ ] 下一步續查2009海外／地方媒體的其他去重入口；缺成員資料時保留團體或群體層級。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H560 (designated validator pending)', '',
  'H560 records one group-level Paris Japan Expo live on July 3, 2009. The directly opened Nikkan Sports report dated July 4 gives the Paris July 3 dateline and reports ten songs including 「涙サプライズ！」. Reused official AKB itinerary and a dated April 24 Anime!Anime! search excerpt establish planned/advance context; a 2010 AKB official search excerpt says two days and more than 12,000 local fans. The Anime!Anime! article was unavailable to open and the official retrospective returned 404. Do not assign that two-day figure to one performance or use it as an audited count. Team A remains scheduled-only; 0 member rows/date facts/identities/member-years. Adds 3 sources / reuses 1 / 1 claim / 1 group event.',
  '',
  'Expected totals: 2160 sources / 2264 claims / 1607 group events / 5586 member candidates; 421 identities / 1304 known member-years (full denominator unknown); matrix 545 rows / 544 checks / 527 gaps. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H560-2026-11-19-preapply/. Apply script: scripts/apply-r15-h560-japan-expo-paris.mjs. Run only `node scripts/validate-r15-research.mjs`; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H560 validation checkpoint — pending', '',
  '- Adds 3 sources / reuses 1 official itinerary / 1 claim / 1 group event / 1 matrix gap; no member candidates, date-presence facts, identities or member-years added. Full denominator unknown.',
  '- Expected totals: 2160 sources, 2264 claims, 1607 events, 5586 member candidates; matrix 545 / 544 / 527.',
  '- Run only `node scripts/validate-r15-research.mjs`. No build/game/browser tests. Keep the July 3 show report separate from the official two-day 12,000-plus retrospective, retain direct retrieval limits, and do not invent ticket access, cast or player attendance.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H560來源使用｜AKB48於2009 Japan Expo Paris的海外演出', '',
  '- 重用[AKB48官方巡演／海外行程預告](https://ameblo.jp/akihabara48/entry-10249558281.html)，只作Team A預定出演資料。新增[日刊スポーツ2009-07-04現場報道](https://www.nikkansports.com/entertainment/news/p-et-tp0-20090704-513932.html)，直接開啟後記錄其Paris 7月3日日期與十曲報道。',
  '- [Anime!Anime! 2009-04-24預告](https://s.animeanime.jp/article/2009/04/24/4546.html)以搜索摘錄保存（原頁無法讀取）；[AKB48官方2010回顧](https://www.akb48.co.jp/news/detailpage/5646)搜索摘錄保存「兩日逾12,000名現地粉絲」（官方頁直開404），不當作單場計數或已審計出席數。',
  '- 未核展會票價／舞台入場規則／capacity／完整cast／個人參與。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H560｜AKB48於Japan Expo Paris 2009的海外現場', '',
  '- 日刊スポーツ2009-07-04直接報道巴黎7月3日現場演出，稱十首歌含「涙サプライズ！」。官方首份日程把Team A列作預定出演；沒有as-run完整cast。',
  '- 官方2010回顧搜索摘錄稱兩日逾12,000名現地粉絲，直開404且未列計數方法／逐場數字；不分配至7月3日。Anime!Anime!4月24日預告亦只留search excerpt。票價、舞台入場、玩家知情與到場未知。',
  '- 新增3來源／重用1來源／1主張／1群體事件／1 matrix gap；0成員列／人年。指定驗收待跑；研究稿：[H560研究稿](' + reportPath + ')。',
]);
prepend('README.md', [
  '## Latest research update — H560', '',
  'H560 records the Paris Japan Expo group live reported on July 3, 2009, with a directly opened July 4 Nikkan Sports report of ten songs including 「涙サプライズ！」. The official Team A list remains planned only. The official retrospective search excerpt attributes more than 12,000 local fans across two days; its page returned 404, and the number is not assigned to one show. Ticket access, cast and individual attendance remain unknown. Research-only; designated validation pending; runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H560',
  latest_research_batch_note: 'H560 adds the Paris Japan Expo July 3 group live from a directly opened contemporary report and preserves planned Team A, search-only advance/official retrospective evidence, and the unallocated two-day audience claim. No member-year/presence rows or runtime contracts added.',
  sources: 2160, claims: 2264, group_event_research_rows: 1607, member_event_candidates: 5586,
  source_discovered_member_candidates: 17, known_verified_member_year_records: 1304, verified_member_year_denominator: null,
  history_matrix_rows: 545, history_matrix_checks: 544, history_matrix_gaps: 527, history_matrix_gap: 527,
  h560_sources_added: 3, h560_sources_reused: 1, h560_claims_added: 1, h560_group_events_added: 1,
  h560_member_event_candidates_added: 0, h560_new_member_years_added: 0, h560_date_evidence_facts_added: 0,
  h560_identity_records_added: 0, h560_matrix_rows_added: 1, h560_runtime_changed: false,
  h560_validated: false, h560_validation_passed: 0, h560_validation_failed: 0,
  h560_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2160, latest_batch_claim_count: 2264, latest_batch_group_event_count: 1607,
  latest_batch_member_event_candidate_count: 5586, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 3, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 3, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 3, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary]) {
  put(path, path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.matrix ? matrix : summary);
}
console.log(JSON.stringify({ batch: 'H560', backup, added: { sources: 3, reusedSources: 1, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2160, claims: 2264, groupEvents: 1607, memberCandidates: 5586, matrixRows: 545, checks: 544, gaps: 527 }, runtimeChanged: false }));
