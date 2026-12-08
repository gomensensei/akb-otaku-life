import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H559-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-bunshin-no-jutsu-team-k-osaka-h559.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events);
const matrix = json(paths.matrix), summary = json(paths.summary);
const officialLineupId = 'AKB15-S2159', catalogueId = 'AKB15-S2161', releaseNoticeId = 'AKB15-S757';
const claimId = 'AKB15-C2271';
const eventId = 'akb-2009-bunshin-no-jutsu-team-k-osaka-namba-hatch-2009-08-11';
const relatedNagoyaId = 'akb-2009-bunshin-no-jutsu-team-b-zepp-nagoya-2009-08-12';
const reportAbsolute = resolve(root, reportPath);
ensure(summary.latest_research_batch === 'H558' && summary.h558_validated === true && summary.h558_validation_passed === 565 && summary.h558_validation_failed === 0, 'H559 requires the validated H558 baseline.');
ensure(sources.length === 2156 && claims.length === 2262 && events.length === 1605 && matrix.counts.rows === 543 && matrix.counts.checks === 542 && matrix.counts.gap === 525, 'H559 baseline changed; inspect before applying.');
ensure(!sources.some((row) => row.id === catalogueId) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H559'), 'H559 destination is occupied or baseline changed.');
ensure(sources.some((row) => row.id === 'AKB15-S504' && row.url === 'https://ameblo.jp/akihabara48/entry-10249558281.html'), 'H559 requires the existing directly opened official regional itinerary.');
ensure(sources.some((row) => row.id === officialLineupId && row.url === 'https://ameblo.jp/akihabara48/entry-10309858930.html'), 'H559 requires the existing official planned Team K lineup.');
ensure(sources.some((row) => row.id === releaseNoticeId && row.url === 'https://www.akb48.co.jp/news/detailpage/6118'), 'H559 requires the existing official retrospective DVD notice.');

const backupPaths = unique([...Object.values(paths), reportPath, ...docs]);
mkdirSync(backup, { recursive: true });
for (const path of backupPaths) {
  if (!existsSync(resolve(root, path))) continue;
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  if (existsSync(destination)) ensure(readFileSync(destination).equals(readFileSync(resolve(root, path))), `H559 pre-apply backup differs from current baseline: ${path}`);
  else copyFileSync(resolve(root, path), destination);
}

const schedule = sources.find((row) => row.id === 'AKB15-S504');
schedule.retrieved_at = '2026-11-19';
schedule.claims = unique([...(schedule.claims ?? []), claimId]);
const lineup = sources.find((row) => row.id === officialLineupId);
lineup.retrieved_at = '2026-11-19';
lineup.claims = unique([...(lineup.claims ?? []), claimId]);
const releaseNotice = sources.find((row) => row.id === releaseNoticeId);
releaseNotice.retrieved_at = '2026-11-19';
releaseNotice.source_level = 'A_official_release_notice_search_result_direct_open_404';
releaseNotice.retrieval_status = 'Official AKB48 news search excerpt dated 2009-10-31 was retrieved and its event/DVD details were used. Opening the canonical URL during this pass returned HTTP 404. Keep the official search-excerpt evidence and direct-fetch limitation together; the page is not represented as directly opened, and the notice does not establish inventory, a buyer or audience counts.';
releaseNotice.observed_via = 'The official search excerpt says the August 11, 12 and 15 「分身の術ツアー」 had taken place and announces DVD/photo-book sales beginning November 1; web/mobile acceptance was open from the October 31 notice and AKB48 Theater sales were scheduled from noon November 1. It identifies the 3-disc tour DVD as Osaka Namba Hatch (大阪・なんばHatch) Team K performance + making (about 117min), Nagoya Team B (about 109min) and Fukuoka Team A (about 123min), priced at ¥10,000 tax included / ¥9,524 before tax. Direct open returned 404. This confirms the later official product description, not complete as-run member roster, ticket terms, audience count, stock or any player purchase.';
releaseNotice.claims = unique([...(releaseNotice.claims ?? []), claimId]);

sources.push({
  id: catalogueId,
  title: 'AKB48官方唱片目錄：「分身の術ツアー DVD 3枚組 フルヴァージョン」',
  url: 'https://www.akb48.co.jp/about/discography/detail_dvd/media_id-81/po-2/',
  published_at: null,
  publication_date_status: 'The official catalogue excerpt gives a product release date of 2009-11-01; it does not display an original page publication timestamp.',
  retrieved_at: '2026-11-19',
  source_level: 'A_official_discography_search_excerpt_only_direct_open_cache_miss',
  retrieval_status: 'The official AKB48 discography search excerpt identifies the three-disc 「AKB48 分身の術ツアー DVD 3枚組 フルヴァージョン」 and 2009-11-01 release date. Direct open of the catalogue URL returned a cache miss during this pass. Use only the search-indexed catalogue fields and preserve that retrieval limitation.',
  observed_via: 'Official catalogue search-result excerpt gives RELEASE : 2009.11.01, a three-disc 「AKB48 分身の術ツアー DVD 3枚組 フルヴァージョン」 and describes the 大阪・なんばHatch Team K performance + making at about 117min. This is an official catalogue search-result excerpt, not a directly opened page or proof of stock, purchase, full cast or individual viewing.',
  content_sensitivity: 'public_discography_metadata; catalogue_page_not_directly_retrieved',
  rights_status: 'Factual catalogue metadata and concise paraphrase only; no DVD content, artwork, setlist or footage reproduced.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: 'AKB48官方初始日程列2009年8月11日大阪・なんばHatch；其後官方出演預告把Team K及16名AKB48成員排為該站預定出演者，並列有未具名SKE48 guest，同時明言可能臨時變更。AKB48官方2009-10-31 DVD發售公告的搜索索引摘錄回顧「分身の術ツアー」已於8月11、12、15日舉行，並列DVD於11月1日發售：大阪なんばHatch Team K公演+Making約117分鐘、全三碟售價含稅¥10,000；Web／Mobile已開始受理，AKB48劇場11月1日中午開始銷售。官方目錄搜索摘錄另列三碟DVD及2009-11-01發售日；目錄頁直接開啟返回cache miss，官方新聞頁本次直接開啟返回404。資料支持大阪站與其後影片商品描述，但預定Team K名單不等於完整出演名單（as-run roster）；實際個別出演者、SKE客演身份、入場規則、觀眾數與任何玩家的知情、購買或到場均未核實。',
  source_ids: ['AKB15-S504', officialLineupId, catalogueId, releaseNoticeId],
  event_date: '2009-08-11', known_since: null, valid_from: null, valid_to: null,
  date_precision: 'The directly opened official first itinerary and planned-lineup notice specify August 11, 2009; an official October 31 search-indexed release notice retrospectively lists the tour as held on August 11, 12 and 15. The later official page itself returned 404 during this pass.',
  verification_status: 'Official scheduled date and planned Team K roster cross-referenced with an official retrospective DVD-release search excerpt and the official discography search excerpt. Preserve both official-page retrieval failures; planned lineup is not an as-run roster. No independent attendee account, ticket notice or audience count is included.',
  claim_type: 'AKB48_2009_BUNSHIN_TEAM_K_OSAKA_LATER_DVD_CATCHUP',
  module: 'GROUP_EVENT_ARCHIVE_AND_REGIONAL_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_group_tour_and_official_discography_metadata',
  rights_status: 'Factual event/product metadata and concise paraphrase only; no full notice, photographs, lyrics, set list or DVD content reproduced.',
  content_review_status: 'One group-level Osaka Team K event is supported by the official schedule, a changeable planned roster and official retrospective product metadata. Do not create member/date-presence rows from the planned lineup or infer SKE guest identities. The later DVD purchase route is a separately dated narrative opportunity with web/mobile and AKB48 Theater sales as stated in the official notice; eligibility, stock, delivery and individual purchase/viewing remain unknown. All player routes are research-only.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2009-08-11', event_end_date: null, known_since: null,
  date_precision: 'The official first itinerary and planned-lineup notice name August 11; an official October 31 search-result excerpt retrospectively lists the tour as held and the DVD metadata identifies the Osaka Team K program. The retrospective page direct-open returned 404 during this pass.',
  kind: 'team_k_bunshin_no_jutsu_osaka_concert_official_retrospective_dvd_route',
  title: 'AKB48「分身の術ツアー」Team K：大阪・なんばHatch 2009-08-11',
  venue: '大阪・なんばHatch',
  source_ids: ['AKB15-S504', officialLineupId, catalogueId, releaseNoticeId], claim_ids: [claimId],
  related_event_ids: [relatedNagoyaId],
  verification_status: 'The official initial schedule and later planned-lineup notice establish the date, venue and scheduled Team K appearance; the official October 31 indexed release excerpt retrospectively lists the tour as held and describes the Osaka Team K DVD segment. The official release page returned 404 and catalogue page returned a cache miss on direct retrieval; preserve those limits. The planned 16-name roster and unnamed SKE guest are not treated as a final cast.',
  actual_attendance: 'No attendee account or individual attendance is established in this batch. The official retrospective product notice supports that an Osaka Team K program was recorded for the DVD; total audience, full as-run cast and the identity or presence of any specific fan remain unknown.',
  event_access: 'The cited notices do not establish the original Osaka concert ticket price, application dates, entry rules, capacity or lottery odds. The official October 31 indexed notice says the three-disc tour DVD was ¥10,000 tax included and web/mobile acceptance had opened; AKB48 Theater sales were scheduled from noon on November 1. This is a later media-access route, not evidence of product stock, shipping eligibility or a person purchasing it.',
  scope_note: 'Record one group-level Team K Osaka stop. Keep the 16-name official roster as scheduled evidence only; do not create member event/date-presence rows without as-run confirmation. The SKE48 guest identity and as-run presence are unknown.',
  playability: 'research_only; a character who learns of the Osaka stop may face weekday work, school, caregiving, distance or budget constraints, but the original notice date and event ticket window are not established here, so do not generate a timed pre-show ticket decision from this batch alone. A later November media encounter can offer an optional DVD route at the listed ¥10,000 price if web/mobile access is available to the character, or an in-person AKB48 Theater sales route from November 1 noon; stock, eligibility, shipping and purchase are not guaranteed. Skipping, remaining unaware or encountering a later retrospective are valid fictional paths. Runtime/save/replay/frozen v0.11 unchanged.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The official schedule places a Team K stop at Osaka なんばHatch on August 11; a later official DVD notice and catalogue search excerpt describe a three-disc regional-tour product and an Osaka Team K program, offering a dated November catch-up route.',
    optional_player_paths: [
      'if the character has a documented contemporaneous awareness source, weigh a weekday Osaka trip against work, school or caregiving; do not trigger this from an undated notice alone',
      'when the November 1 DVD sales window becomes known, consider the listed ¥10,000 three-disc product against household budget and other interests',
      'use the web/mobile or AKB48 Theater sales route only when the character could plausibly access it; do not assume stock, overseas shipping or purchase',
      'skip spending, miss the window, remain unaware, or discover the tour later without claiming firsthand attendance',
    ],
    boundaries: [
      'The sixteen AKB48 names are scheduled Osaka performers, not a verified as-run cast; SKE48 guest identities are not listed.',
      'Official release and catalogue pages were search-result evidence only in this pass: direct open returned 404 and cache miss, respectively.',
      'Original event ticket terms, capacity, attendance, draw odds, as-run set list and any player awareness/attendance/purchase/viewing remain unknown.',
      'The DVD price is an official listed price, not proof of player affordability, inventory, shipping eligibility or purchase.',
      'All narrative options remain research-only; runtime/save/replay/frozen v0.11 are unchanged.',
    ],
  },
});

const report = [
  '# H559｜「分身の術ツアー」Team K：大阪・なんばHatch與DVD後續入口', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 演出日程、預定名單與事後官方記錄', '',
  '[AKB48官方最初日程](https://ameblo.jp/akihabara48/entry-10249558281.html)直接列2009年8月11日大阪・なんばHatch；[後續出演預告](https://ameblo.jp/akihabara48/entry-10309858930.html)將Team K及16名AKB48成員列作該站預定出演者，另寫有SKE48 guest，但明言可能因健康等因素臨時變更。這份名單不能當作當日完整實演名冊，SKE客演身份亦未明。', '',
  '[AKB48官方2009-10-31發售公告](https://www.akb48.co.jp/news/detailpage/6118)的搜索索引摘錄回顧「分身の術ツアー」已於8月11、12、15日舉行，列11月1日發售及各站DVD：大阪なんばHatch Team K公演+Making約117分鐘，三碟DVD含稅¥10,000；Web／Mobile當時已開始受理，AKB48劇場則預定11月1日中午開售。本次直接開啟新聞頁回傳404。[官方唱片目錄](https://www.akb48.co.jp/about/discography/detail_dvd/media_id-81/po-2/)搜索摘錄同樣列三碟商品與2009-11-01發售，但目錄頁直接開啟為cache miss。因此，這批保留官方搜索摘錄及直接取頁限制，不聲稱已成功直讀兩頁。', '',
  '新聞公告與目錄的後續產品記錄支持大阪Team K演出已有錄製發行的官方描述；仍不足以確定完整實演成員、SKE guest、現場觀眾數、原場票價／抽選／入場條款或任何個人曾到場。公告所列DVD價格也不證明商品庫存、海外寄送、角色買得起或實際購入。', '',
  '## 可延後的媒體接觸（未實作）', '',
  '- 8月11日是星期二；若角色當時知道演出，工作輪班、上學、家庭照顧和距離可影響能否前往。不過本批官方預告原始刊登日與演出票務窗口未核，不能單靠此資料觸發一個帶期限的演前抽票選擇。',
  '- 2009年10月31日公告已開Web／Mobile受理；11月1日中午起AKB48劇場有售。三碟DVD標價¥10,000。玩家可選擇在條件許可時購買、略過、沒有發現公告，或多年後才由回顧接觸；不買不代表喜愛較少。',
  '- 角色是否能使用該Web／Mobile渠道、商品是否仍有存貨、如何配送至海外及是否買到均未知。地方粉絲可能看現場資訊，遠方粉絲亦可能只遇上DVD路徑；兩者不是保證的事件分支。',
  '- 角色的懷念、遺憾、對Team K的偏好或「我那年錯過了」是玩家人生推論，不是史實或全體粉絲共識。', '',
  '## 成員題材與覆蓋界線', '',
  '本批只有一個可核的團體級大阪事件，沒有新增成員候選或日期presence。雖然官方預告列出16名Team K成員，名單仍標示為預定且可變；事後DVD公告只確認Team K公演段落，未提供可確認的完整當日演出名冊。SKE48客演未具名。成員逐年分母不變，沒有為名氣或預定出演強加個人逸事。', '',
  '## 入庫與驗收', '',
  '新增1項官方唱片目錄搜索摘錄來源、重用3項官方來源、1項主張、1個群體事件、1個research-only矩陣gap；新增0成員列、0日期presence、0身份與0 member-year。後續DVD入口保留官方Web／Mobile與劇場售賣資訊以及取頁失敗限制。指定validator仍待跑；runtime、存檔、replay與凍結v0.11不變。未接入runtime；沒有成員個人題材。',
].join('\n');
mkdirSync(dirname(reportAbsolute), { recursive: true });
writeFileSync(reportAbsolute, report + '\n', 'utf8');

matrix.rows.push({
  id: 'H559', subject: '「分身の術ツアー」Team K大阪站與稍後DVD媒體入口',
  year_range: '2009-08-11 Osaka Team K schedule and official retrospective recording; 2009-10-31 web/mobile acceptance notice; 2009-11-01 DVD release and theater sales window',
  claim_ids: [claimId], claim_source: paths.claims,
  research_status: '1 new official discography search-result source + 3 reused official sources / 1 claim / 1 group event / 0 member rows, identities, date-presence facts or member-years.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep Team K as scheduled unless a source confirms the as-run cast; represent one 2009-08-11 Osaka なんばHatch group event from the official itinerary, planned lineup and later official DVD-release excerpt. Preserve the lineup-change warning, the 404/cache-miss retrieval limits and the difference between the concert and November DVD window. Keep the three-disc ¥10,000 listing distinct from player affordability, stock, shipping, purchase or viewing. Do not infer original ticket terms, venue capacity, audience, draw odds, SKE guest identities or individual attendance. Do not trigger a time-sensitive pre-show choice without an announcement/ticket-window date. All player choices remain research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [`${paths.sources}#AKB15-S504`, `${paths.sources}#${officialLineupId}`, `${paths.sources}#${catalogueId}`, `${paths.sources}#${releaseNoticeId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, reportPath],
  note: '以DVD把現場演出轉成稍後可遇見的粉絲入口；保留實演名單、售票和個人接觸缺口，不把預定cast或商品價格當成可玩保證。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H559｜2009「分身の術ツアー」Team K大阪與DVD回看入口（指定研究驗收待跑）', '',
  '- 重用官方首份巡演日程與Team K預定名單；新增一份AKB48官方唱片目錄搜索摘錄，並更新既有2009-10-31官方DVD公告證據。官方預定名單與事後Team K DVD段落分層，新聞頁本次直開404、目錄頁cache miss均明示。',
  '- 官方事後公告搜索摘錄列大阪なんばHatch Team K+Making約117分鐘、三碟DVD含稅¥10,000；Web／Mobile受理已開、劇場11月1日中午開始售賣。票務、as-run完整名單、觀眾及玩家購買未知。',
  '- 新增1來源／重用3來源／1主張／1群體事件／1矩陣gap；0成員候選／身份／member-year／日期presence。預期總庫2157來源／2263主張／1606群體事件／5586成員候選；421身份／1304已知member-years（完整分母unknown）；矩陣544／543 checks／526 gaps。稿：' + reportPath + '。runtime、存檔、replay、v0.11未改。',
]);
prepend('TASKS.md', [
  '## H559｜2009「分身の術ツアー」Team K大阪與DVD回看入口', '',
  '- [x] 直讀官方首份日程及分隊出演預告，保存大阪Team K日期／預定名單與臨時變更警告。',
  '- [x] 核對官方DVD新聞和目錄搜索摘錄；記錄官方2009-10-31發售公告與direct-open 404/cache miss限制。',
  '- [x] 僅建團體事件；不將預定名單當as-run cast，不新增個人工作／日期presence，也不推測原場票務或觀眾。',
  '- [x] 把官方DVD標價及Web／Mobile、劇場售賣窗口整理為後續媒體接觸候選；購買、存貨、海外寄送和個人回憶維持未知／未實作。',
  '- [ ] 執行指定 `node scripts/validate-r15-research.mjs`，檢查H559與H538–H558累積相容性。',
  '- [ ] 後續沿2009巡演時間線研究另一個去重地區／媒體入口；若只找到預定名單，維持團體層級或保留缺口。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H559 (designated validator pending)', '',
  'H559 records the August 11, 2009 Osaka なんばHatch Team K stop using the directly opened official initial itinerary, the directly opened but explicitly changeable planned roster, and the later official DVD notice/catalogue excerpts. The official news excerpt dated 2009-10-31 retrospectively lists the tour as held and describes Osaka Team K + Making (about 117 minutes); it lists a three-disc ¥10,000 product, web/mobile acceptance and AKB48 Theater sales from November 1 at noon. Direct open of the news page returned 404 and the catalogue page returned a cache miss. The sixteen names in the lineup remain planned-only; no member rows, as-run cast, original ticket terms, attendance or individual fan route are inferred. Adds 1 source / reuses 3 / 1 claim / 1 group event / 0 member rows, identities, date facts or member-years.',
  '',
  'Expected totals: 2157 sources / 2263 claims / 1606 group events / 5586 member candidates; 421 identities / 1304 known member-years (full denominator unknown); matrix 544 rows / 543 checks / 526 gaps. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H559-2026-11-19-preapply/. Apply script: scripts/apply-r15-h559-bunshin-team-k-osaka.mjs. Run only `node scripts/validate-r15-research.mjs`; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H559 validation checkpoint — pending', '',
  '- Adds one official catalogue search excerpt / reuses three official sources / 1 claim / 1 group event / 1 matrix gap; no member candidates, identities, member-years or date-presence facts added. Full member-year denominator remains unknown.',
  '- Expected totals: 2157 sources, 2263 claims, 1606 events, 5586 member candidates; matrix 544 / 543 / 526.',
  '- Run only `node scripts/validate-r15-research.mjs`. No build/game/browser tests. Keep the Team K list as scheduled-only, retain direct-open 404/cache-miss limitations, and do not infer ticket terms, audience, SKE guests, inventory or player purchase/attendance.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H559來源使用｜2009「分身の術ツアー」Team K大阪站與DVD回看', '',
  '- 重用[AKB48官方初始巡演日程](https://ameblo.jp/akihabara48/entry-10249558281.html)和[官方Team K預定出演名單](https://ameblo.jp/akihabara48/entry-10309858930.html)；官方預定表明示可能臨時變更。',
  '- 重用[AKB48官方DVD發售公告](https://www.akb48.co.jp/news/detailpage/6118)：搜索摘錄顯示2009-10-31公告及11月1日售賣資訊，本次直接開頁404。新增[官方唱片目錄摘錄](https://www.akb48.co.jp/about/discography/detail_dvd/media_id-81/po-2/)；搜索摘錄列三碟、2009-11-01發售及大阪なんばHatch Team K+Making約117分鐘，本次直接開頁cache miss。兩項搜索摘錄均保留檢索限制，不冒稱直讀。',
  '- 沒有當日觀眾記事、完整實演成員表或原場票務來源；成員日期presence與個人出席維持0。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H559｜「分身の術ツアー」Team K大阪站與DVD回看入口', '',
  '- 官方初始日程列2009-08-11大阪・なんばHatch，官方預告列Team K與16名AKB48成員為預定出演，並警告可能臨時變更。2009-10-31官方DVD公告搜索摘錄回顧該巡演已舉行，列大阪Team K+Making約117分鐘的DVD段落及11月1日開售；直開新聞頁404。唱片目錄搜索摘錄也列三碟及2009-11-01發售；直開cache miss。',
  '- DVD含稅¥10,000、Web／Mobile受理與劇場銷售窗口是媒體入口，不等於庫存、送貨、個人購買或觀看。預定名單不是完整實演cast；無票務／容量／觀眾／個人到場。',
  '- 新增1來源／重用3來源／1主張／1群體事件／1 matrix gap；0成員日期presence／identity／member-year。指定驗收待跑；研究稿：[H559研究稿](' + reportPath + ')。',
]);
prepend('README.md', [
  '## Latest research update — H559', '',
  'H559 records AKB48’s August 11, 2009 Osaka なんばHatch Team K stop and a later DVD catch-up route. The official planned lineup stays separate from the retrospective DVD description; no individual cast or attendance is inferred. The official October 31 news search excerpt lists a three-disc ¥10,000 DVD, with web/mobile acceptance and AKB48 Theater sales from November 1 noon; direct open returned 404, while the official catalogue page returned a cache miss. Research-only; designated validation pending; runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H559',
  latest_research_batch_note: 'H559 adds one source-bounded 2009 Osaka Team K regional event and its later official DVD access window. Keep the planned roster separate from the as-run cast; both official sales-page retrieval failures remain explicit. No member-year/presence rows or runtime contracts added.',
  sources: 2157, claims: 2263, group_event_research_rows: 1606, member_event_candidates: 5586,
  source_discovered_member_candidates: 17, known_verified_member_year_records: 1304, verified_member_year_denominator: null,
  history_matrix_rows: 544, history_matrix_checks: 543, history_matrix_gaps: 526, history_matrix_gap: 526,
  h559_sources_added: 1, h559_sources_reused: 3, h559_claims_added: 1, h559_group_events_added: 1,
  h559_member_event_candidates_added: 0, h559_new_member_years_added: 0, h559_date_evidence_facts_added: 0,
  h559_identity_records_added: 0, h559_matrix_rows_added: 1, h559_runtime_changed: false,
  h559_validated: false, h559_validation_passed: 0, h559_validation_failed: 0,
  h559_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2157, latest_batch_claim_count: 2263, latest_batch_group_event_count: 1606,
  latest_batch_member_event_candidate_count: 5586, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1, latest_batch_sources_reused: 3, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 1, sources_reused: 3, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 1, sources_reused: 3, claims: 1, group_events_added: 1, group_event_updates: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary]) {
  put(path, path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.matrix ? matrix : summary);
}
console.log(JSON.stringify({ batch: 'H559', backup, added: { sources: 1, reusedSources: 3, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2157, claims: 2263, groupEvents: 1606, memberCandidates: 5586, matrixRows: 544, checks: 543, gaps: 526 }, runtimeChanged: false }));
