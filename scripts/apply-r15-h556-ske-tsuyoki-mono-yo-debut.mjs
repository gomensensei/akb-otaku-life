import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H556-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-ske-tsuyoki-mono-yo-cd-debut-h556.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`, memberEvents: `${data}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const matrix = json(paths.matrix), summary = json(paths.summary);
const profileId = 'AKB15-S2150', pressId = 'AKB15-S2154', blogId = 'AKB15-S2155', catalogId = 'AKB15-S2156', claimId = 'AKB15-C2268';
const eventId = 'ske48-tsuyoki-mono-yo-national-cd-debut-and-event-windows-2009';
ensure(summary.latest_research_batch === 'H555' && summary.h555_validated === true && summary.h555_validation_passed === 562 && summary.h555_validation_failed === 0, 'H556 requires the validated H555 baseline.');
ensure(sources.length === 2149 && claims.length === 2259 && events.length === 1602 && memberEvents.length === 5570 && matrix.counts.rows === 540 && matrix.counts.checks === 539 && matrix.counts.gap === 522, 'H556 baseline changed; inspect before applying.');
ensure(sources.some((row) => row.id === profileId && row.url.includes('crownrecord.co.jp')) && !sources.some((row) => [pressId, blogId, catalogId].includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H556') && !existsSync(backup), 'H556 destination/source baseline is occupied or changed; inspect before applying.');
ensure(!events.some((row) => /強き者よ|Tsuyoki Mono yo|first national CD debut/i.test(`${row.title} ${row.scope_note ?? ''}`)), 'A potentially duplicate 強き者よ / SKE48 debut event exists; inspect manually before applying.');

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const profile = sources.find((row) => row.id === profileId);
ensure(profile && !(profile.claims ?? []).includes(claimId), 'H556 profile source claim link is already present or missing.');
profile.claims = [...(profile.claims ?? []), claimId];
profile.retrieval_status += ' The same current official SKE48 artist profile describes the August 5, 2009 「強き者よ」 release as its major CD debut and reports first-week Oricon daily rank 2 and weekly rank 5; it supplies no sales quantity or underlying chart-period details.';
profile.observed_via += ' For H556, the profile states the group made its major CD debut with 「強き者よ」 on 2009-08-05 and gives first-week Oricon daily rank 2 and weekly rank 5. These are retrospective official profile statements; no unit sales are supplied.';

sources.push({
  id: pressId,
  title: '株式会社ピタゴラス・プロモーション SKE48運営事務局：SKE48 CDデビュー決定、「強き者よ」TVアニメED起用',
  url: 'https://www.atpress.ne.jp/news/11162',
  published_at: '2009-06-08', publication_date_status: 'atpress displays the release timestamp 2009-06-08 12:15 JST.',
  retrieved_at: '2026-11-19', source_level: 'A_official_group_management_press_release_directly_opened',
  retrieval_status: 'Directly opened the SKE48 management office release distributed through atpress on 2009-06-08. It announces SKE48’s first nationwide CD debut via the new ending theme for TV anime 真マジンガー 衝撃！Z編 on television, scheduled for 2009-08-05, with LACM-4638, Lantis, Bandai Visual distribution and listed price ¥1,200 including tax. This is an advance announcement; it does not prove how many viewers heard the song, exact sales, chart data or event attendance.',
  observed_via: 'Official management press release dated 2009-06-08 12:15 JST: 「強き者よ」 named as the new ending theme of 真マジンガー 衝撃！Z編 on television; release date 2009-08-05; product LACM-4638; Lantis release / Bandai Visual distribution; listed price ¥1,200 tax included; package described as one song plus karaoke and bonus DVD with an AKB48 vs SKE48 first head-to-head video. This establishes the announcement and advertised product data, not actual sales or viewer exposure.',
  content_sensitivity: 'Public group product announcement and campaign information only.',
  rights_status: 'Factual metadata and concise paraphrase only; no video, image, lyrics or complete release reproduced.',
  claims: [claimId],
});

sources.push({
  id: blogId,
  title: 'AKB48 Official Blog：SKE48デビューシングル「強き者よ」詳細決定！！',
  url: 'https://ameblo.jp/akihabara48/entry-10303439378.html',
  published_at: null, publication_date_status: 'The directly opened legacy post body and header do not display a publication date; do not derive one from the entry identifier.',
  retrieved_at: '2026-11-19', source_level: 'A_official_group_blog_directly_opened',
  retrieval_status: 'Directly opened the AKB48 Official Blog post with the SKE48 official release/access details. The post supplies the August 5 release, regular/theater editions, advance reservation and dated sales/handshake/lottery plans. The page does not display its publication timestamp. It is an official advance notice, not proof every announced event ran as planned.',
  observed_via: 'Official blog post: both editions listed at ¥1,200; regular edition sold at nationwide CD shops and with first-press randomized photo plus mail-in application ticket; theater-edition advance reservation July 20–27 at Chara-Ani; theater sales at SKE48 Theater Aug 4–9 and AKB48 Theater Aug 7–9. The notice describes same-day non-individual handshake slots with per-session ticket caps, SKE Sky-Boat lottery rides, AKB Theater special-event drawings, and 19:00 special-live draws at SKE Theater Aug 10 and AKB Theater Aug 9; a postal application lottery for Sep 22 Tokyo and Sep 23 Nagoya special events. It gives no odds, applicant counts, exact event cast or attendance. It contains a weekday/date inconsistency in one AKB special-event winner-notification line (Aug 7–8 appears with incompatible weekday labels); do not silently resolve it.',
  content_sensitivity: 'Public group release campaign and ticket/lottery rules as announced.',
  rights_status: 'Factual metadata and concise paraphrase only; no complete blog text or song lyrics reproduced.',
  claims: [claimId],
});

sources.push({
  id: catalogId,
  title: 'SKE48 OFFICIAL WEB SITE：DISCOGRAPHY 「強き者よ」',
  url: 'https://ske48.co.jp/discography/detail/11/',
  published_at: null, publication_date_status: 'Current catalog page displays product metadata but no historical page publication/update timestamp.',
  retrieved_at: '2026-11-19', source_level: 'A_official_group_discography_directly_opened',
  retrieval_status: 'Directly opened the current SKE48 official discography detail page for 「強き者よ」. It confirms 2009-08-05 release, anime tie-in, versions and the 11 singers listed as Team S at CD release. Its displayed price area contains both 「1,234円(税込)」 and 「¥1,200(税込)」; this internal display discrepancy is retained and not resolved here.',
  observed_via: 'Official SKE48 product detail page: 「強き者よ」 single, release 2009-08-05, 1st single, anime ending tie-in, item LACM-4638 and theater version LZM-2016; lists 11 Team S singers for both versions; first press includes a random member photo and special-event application ticket; theater edition lists handshake, special-event draw and special-live draw tickets. The current detail page prints 1,234 yen tax-included and ¥1,200 tax-included in different price fields, so this is a source-display conflict rather than one silently selected game price.',
  content_sensitivity: 'Public group discography, product metadata and release-era singer credit only.',
  rights_status: 'Factual metadata and concise paraphrase only; no cover art, video or lyrics reproduced.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: 'SKE48運営事務局於2009-06-08宣布，SKE48以TV動畫『真マジンガー 衝撃！Z編 on television』新ending theme「強き者よ」作全國初CD出道曲，預定8月5日推出。AKB48 Official Blog後續公告列普通盤／劇場盤、7月20–27日キャラアニ預約、SKE48劇場／AKB48劇場分日販售、同日非個別握手券、分日抽選Sky-Boat／特別活動／免費special live，以及以往復明信片抽選9月22日東京和9月23日名古屋特別活動；公告未提供中選率、申請總數、票數或完整活動出演名單，且AKB劇場特別活動中獎公布行一處日期／星期標記互相矛盾。SKE48現行官方唱片頁記錄2009-08-05發售及當時Team S的11名歌唱者，但同一商品價格區同時顯示1,234日圓含稅及1,200日圓含稅；同期運営公告與官方博客均列1,200日圓，價格歧異保留待查。日本クラウン現行官方簡介回顧記錄首週Oricon日榜第2、週榜第5，未提供銷量。上述發售日、名次及公告排程不證明玩家聽過動畫、買到CD、中選或到場；實際各場活動舉行狀態仍待活動後紀錄。',
  source_ids: [profileId, pressId, blogId, catalogId], event_date: '2009-07-20/2009-09-23', known_since: '2009-06-08', valid_from: null, valid_to: null,
  date_precision: 'The management press release is dated 2009-06-08 and the official catalog confirms the CD release on 2009-08-05. The blog and catalog list advance-reservation, sales, handshake, lottery and September special-event dates, but the blog post publication timestamp and as-run status of the announced events are not established.',
  verification_status: 'Cross-checked the management-office press release, directly opened AKB48 Official Blog, current SKE48 discography and Nippon Crown profile. Treat product/release facts and announced schedules as sourced; keep announced event performance, odds, sales, price-display discrepancy, individual cast/access and actual fan behavior separate.',
  claim_type: 'SKE48_FIRST_NATIONWIDE_CD_DEBUT_AND_MULTISTAGE_EVENT_ACCESS_2009',
  module: 'GROUP_EVENT_ARCHIVE_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public release campaign, advertised access rules and chart placement only.',
  rights_status: 'Factual metadata and concise paraphrase only; no images, complete posts, videos or song lyrics reproduced.',
  content_review_status: 'Create one group-level campaign record linking anime discovery, nationwide CD retail, geographically concentrated theater purchase and separate handshake/lottery/postal application gates. Keep every attendance/purchase path optional and research-only. Do not encode odds, assume a viewer, resolve the official catalog’s duplicate prices or infer that announced events all occurred. No AKB/SKE member-year topic is added in this batch.',
});

const earlierEvents = [
  'ske48-c3-in-hong-kong-stage-2009-04-scheduled-2009-04-26',
  'ske48-first-solo-theater-outside-concert-hajimete-no-kagai-jugyo-2009-05-24',
];
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2009-07-20/2009-09-23', event_end_date: '2009-09-23', known_since: '2009-06-08',
  date_precision: 'This is a multi-window release campaign. The June 8 announcement and August 5 CD release date are exact; July 20–27 reservation, August 4–9 / August 7–9 theater-sale and event windows, August 9/10 live slots, and September 22/23 applications are announced dates. Exact as-run status for the campaign events is not established here.',
  kind: 'national_cd_debut_with_region_specific_purchase_and_lottery_windows', title: 'SKE48「強き者よ」全國CD出道與多段地域活動窗口', venue: '全国CDショップ；SKE48劇場（愛知・名古屋）；AKB48劇場（東京・秋葉原）；キャラアニ予約網站',
  source_ids: [profileId, pressId, blogId, catalogId], claim_ids: [claimId], related_event_ids: earlierEvents,
  verification_status: 'Official management announcement identifies the first nationwide CD debut and TV anime ending tie-in; the official blog details separate physical editions and announced access windows; current SKE48 catalog confirms the single and singer credits; Nippon Crown retrospectively lists chart positions. The official catalog prints two different tax-included price values; retain as unresolved. Announced lotteries and live/handshake events are not independently verified as-run in this batch.',
  actual_attendance: 'The CD release and official profile chart positions are documented. Applicant totals, lottery odds, successful applications, actual attendee counts, full as-run special-event cast, exact event content for the AKB special drawing and any player’s purchase/listening/attendance are not established.',
  event_access: 'The June management release and the official blog list ¥1,200 including tax; the current official discography page shows both ¥1,234 including tax and ¥1,200 including tax. Treat ¥1,200 as the contemporaneous announced amount but preserve the catalog discrepancy; do not hard-code a final game price until reconciled. Regular edition: nationwide CD shops; first press: random photo and postal event-entry ticket. Theater edition: Chara-Ani advance reservation July 20–27; SKE Theater sales Aug 4–9; AKB Theater sales Aug 7–9. The blog advertises same-day, non-individual handshake sessions with per-session caps and separate daily draws; these windows do not prove stock, eligibility, odds or availability to any individual.',
  scope_note: 'This campaign is distinct from the April C3 Hong Kong stage (H555) and May Nagoya solo concert (H554): it adds national retail and SKE/AKB theater-specific edition routes, plus lottery and postal-application choices. The official discography names 11 singers on the release, but this batch is a group-campaign record and does not create member-year topics. The official profile gives daily #2 / weekly #5 first-week Oricon positions without unit sales. No current popularity or universal fan response is inferred.',
  playability: 'research_only; a fictional player may first encounter 「強き者よ」 through a TV-anime interest path if they actually watched that series, or through a CD shop, peer, radio or other separately modelled route. They can choose a regular edition, theater edition, neither, or later discovery. The player’s disposable budget, travel distance, school/work shifts and time off affect feasibility; they do not guarantee a handshake slot or lottery win. The regional edition/access windows offer meaningful tradeoffs: Nagoya-local access, Tokyo access, remote Chara-Ani reservation and a September postal application. All real buyer eligibility, available stock, odds, completed event rosters and personal attendance remain unknown.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: '「強き者よ」 was announced on June 8, 2009 as SKE48’s first nationwide CD debut and the new ending theme for 真マジンガー 衝撃！Z編 on television. Official notices list nationwide regular-CD sales, Chara-Ani reservation, Nagoya and Akihabara theater editions, non-individual handshake windows, daily lotteries, special-live draws and later postal applications.',
    optional_player_paths: [
      'if the player follows the named anime, hear the song as an ending-theme candidate and decide whether it merits further SKE48 attention; the TV tie-in does not imply every viewer heard or liked it',
      'compare a regular shop purchase and a theater edition using available money; the regular route offers a random photo/mailed event application, while theater editions open different city-specific access windows',
      'a Nagoya-area player may consider a same-day SKE Theater handshake or daily lottery; a Tokyo-area player may compare the AKB Theater window; shift work, school, travel and family schedules can rule out particular dates',
      'choose a one-copy handshake attempt with a preferred session, knowing the notice says session tickets are capped and a requested session may be unavailable; do not set an invented draw probability',
      'try an optional Sky-Boat, special-event or live lottery, or decide that the location/time/cost is not worth the trip; a purchase never guarantees selection or a personal member response',
      'use the first-press postal application for the announced September Tokyo or Nagoya event only if the fictional player actually has and submits the entry; preserve a no-purchase, missed-deadline or later-discovery branch',
      'remember the release by its anime tie-in, the SKE48-vs-AKB48 DVD feature, a shared viewing with friends, or simply as a song heard without becoming a fan',
    ],
    boundaries: [
      'The event record spans multiple announced campaign windows; the blog page publication timestamp and as-run status of handshake, Sky-Boat, special-event, live and September events are unknown.',
      'Lottery odds, applicant counts, session capacities, inventory, buyer eligibility, overseas reservation/access and complete as-run participants are not established.',
      'The official blog and June press release list ¥1,200, while the current official SKE48 discography page has two conflicting tax-included price displays (¥1,234 and ¥1,200); preserve this conflict instead of silently choosing.',
      'The AKB Theater special-event result line contains incompatible weekday/date labels; retain the date-only schedule and flag the conflict.',
      'The current catalog identifies eleven singers, but no individual member-year topic, identity interval or date-presence fact is added by this group-level batch.',
      'All player reactions, purchases, anime exposure, job/school conflicts and attendance are hypothetical research design, not historical fan testimony or implemented gameplay.',
      'No chart sales quantity or general popularity claim is inferred from rank positions; runtime/save/replay/frozen v0.11 remain unchanged.',
    ],
  },
});

const report = [
  '# H556｜SKE48「強き者よ」全國CD出道與多段地域活動窗口', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 從電視動畫到全國CD店', '',
  '[SKE48運営事務局於2009-06-08的官方公告](https://www.atpress.ne.jp/news/11162)宣布，「強き者よ」將作為TV動畫『真マジンガー 衝撃！Z編 on television』新ending theme，預定8月5日推出；公告列LACM-4638、ランティス發行、バンダイビジュアル販售及1,200日圓含稅。官方回顧頁[日本クラウン簡介](https://www.crownrecord.co.jp/s/c01/artist/ske48/profile?ct=jpop&ima=0000&link=ROBO004)後來稱這是SKE48的CD major debut，並列出首週Oricon日榜第2、週榜第5；該簡介沒有銷量數字，因此不把排名改寫成銷售量或社會現象。', '',
  '這提供一條有條件的音樂接觸路徑：只有存檔中本來看該動畫的玩家，才可能在片尾遇到歌曲；也可能透過CD店、朋友或其他另有來源的消息得知。史料沒有告訴我們一般觀眾聽見歌曲後會否成為粉絲。', '',
  '## 普通盤／劇場盤與活動窗口', '',
  '[AKB48 Official Blog公告](https://ameblo.jp/akihabara48/entry-10303439378.html)列普通盤、劇場盤與各自的購買路徑。公告寫劇場盤可於7月20–27日在キャラアニ預約，8月4–9日在SKE48劇場、8月7–9日在AKB48劇場發售；每張劇場盤可領取當日、非個別方式的握手券，分場有券數上限，玩家想要的時段可能拿不到。', '',
  '同一公告把握手、Sky-Boat乘船、特別活動與special live分成不同券和抽選。SKE48劇場的活動抽選窗口是8月4–9日；當選者可在每日限定名額中和成員搭乘SUNSHINE SAKAE觀覽車。SKE劇場special live抽選對應8月10日19時免費演出；AKB48劇場special live抽選對應8月9日19時。普通盤初回封入的応募券則須貼在往復明信片寄回，公告安排9月22日AKB48劇場（東京）及9月23日SKE48劇場（名古屋）特別活動抽選。這些均為公告規則／排程；沒有中選率、申請量或當日實況。', '',
  '## 需要明示的兩個資料差異', '',
  '同期運営公告與官方博客都列1,200日圓含稅；現行SKE48商品頁卻同時呈現「1,234円(税込)」及「¥1,200(税込)」兩個價格欄。這批先保存差異，不能選一個數字作已釐清的遊戲成本。博客頁本身沒有顯示發表日期；其一處AKB劇場中獎通知行亦出現與日期不吻合的星期標籤，所以保存日付而不照抄矛盾weekday。', '',
  '## 玩家遭遇設計（未實作）', '',
  '- 玩家看過相關動畫，才有機會經片尾先聽到歌曲；不看動畫的人可能由CD店或朋友接觸，也可完全錯過。',
  '- 名古屋生活圈、東京生活圈、遠方玩家的實際選擇不同：去劇場買盤需要時間與交通，網店預約和郵寄抽選則是不同路徑。來源沒有證明海外居民可用所有購買方式。',
  '- 輪班者可能只趕到某個即日握手時段，學生可能受假期、家長安排及零用錢限制；購買一盤亦不保證所選時段有券，更不保證抽選中籤。玩家可買普通盤、選劇場盤、只聽歌、不買、錯過後回看公告，或對SKE48無興趣。',
  '- 兩個劇場的跨地區行程讓「想參加」與「請得到假／付得起交通」成為兩件不同的事；無論選擇如何，都不生成成員對玩家的私人好感或必然回應。', '',
  '## 入庫與驗收界線', '',
  '新增3來源（2009-06-08運営公告、AKB48 Official Blog、SKE48官方唱片頁），重用1個日本クラウン官方簡介，新增1主張、1群體活動及1矩陣gap；0成員候選列／身份／人年／日期presence。官方公告與商品頁支持歌曲、發售日、tie-in、歌唱者與公告規則；中選率、庫存、完整活動cast、各公告活動的實況、實際銷量及玩家曝光／購買／入場仍未核。`node scripts/validate-r15-research.mjs`結果另存於交接；研究驗證不等於已實裝或實玩。',
].join('\n');
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');

matrix.rows.push({
  id: 'H556', subject: 'SKE48「強き者よ」全國CD出道、動畫入口與多段劇場活動抽選',
  year_range: '2009-06-08 announcement; 2009-07-20/07-27 reservation; 2009-08-04/09 theater windows; 2009-08-05 release; 2009-09-22/23 announced special-event dates',
  claim_ids: [claimId], claim_source: paths.claims,
  research_status: '3 new sources (management release, official blog, official discography) / 1 reused official label profile / 1 claim / 1 group campaign event / 0 member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Represent the 2009 「強き者よ」 campaign as one multi-window group event: nationwide regular-CD release and anime ending tie-in; Chara-Ani reservation; separate SKE Theater and AKB Theater sale/handshake/drawing windows; daily lottery and postal-application gates. Distinguish scheduled dates from confirmed as-run results. Do not invent odds, applicants, stock, eligibility, access or attendee outcomes. Preserve the contemporaneous ¥1,200 price versus current official catalog’s duplicate ¥1,234/¥1,200 values. Support optional no-purchase, listener-only, region-aware and schedule/budget-constrained player paths. No member/year topic is added; research-only and frozen v0.11/save/replay unchanged.',
  evidence: [`${paths.sources}#${profileId}`, `${paths.sources}#${pressId}`, `${paths.sources}#${blogId}`, `${paths.sources}#${catalogId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, ...earlierEvents.map((id) => `${paths.events}#${id}`), reportPath],
  note: '發售不等於必然成為粉絲；劇場、普通盤、郵寄応募及抽選形成不同成本／地域／班表入口，但所有玩家回應保持假設與可略過。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H556｜SKE48「強き者よ」全國CD出道與活動抽選窗口（指定研究驗收待跑）', '',
  '- 2009-06-08運営公告確認CD出道公告與動畫ending theme；官方唱片頁確認8月5日發售及Team S歌唱名單；AKB Official Blog列キャラアニ、名古屋／秋葉原劇場不同銷售、握手／抽選／明信片応募的日期規則。日本クラウン回顧列首週日榜第2、週榜第5，未列銷量。',
  '- 同期公告列¥1,200；現行官方唱片頁同時顯示¥1,234及¥1,200含稅，保留差異。抽選率、庫存、申請數、公告活動實況及個人曝光／購買／出席未知。新增3來源／重用1來源／1主張／1團體事件／1矩陣gap；0成員列／身份／人年／日期presence。Research-only；runtime／存檔／replay／v0.11未改。',
  '- 預期總數2152來源／2260主張／1603群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣541列／540 checks／523 gaps。',
]);
prepend('TASKS.md', [
  '## H556｜「強き者よ」CD出道、動畫入口與多段活動抽選', '',
  '- [x] 直讀2009-06-08 SKE48運営公告、AKB48 Official Blog及SKE48官方唱片頁，分清出道公告、確定發售日與活動預定窗口。',
  '- [x] 抽取全國普通盤、キャラアニ預約、名古屋／秋葉原劇場盤、非個別握手券、Sky-Boat／special live／郵寄応募規則；不編抽選率、申請數或當日實況。',
  '- [x] 記錄官方頁價格欄1,234／1,200日圓差異及博客weekday錯標；不把衝突硬編碼成玩法參數。',
  '- [ ] 執行指定研究驗收器，核對H538–H555累積相容及H556來源／事件／矩陣。',
  '- [ ] 接續去重後2009公開媒體／地域／工作生活入口；成員個人題材無足夠來源時保留不強行補。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H556 (designated validator pending)', '',
  'H556 covers SKE48’s first nationwide CD debut with 「強き者よ」, announced June 8, 2009 as the new ending theme for 真マジンガー 衝撃！Z編 on television and released August 5. Official Blog details Chara-Ani reservation, distinct SKE Theater/Nagoya and AKB Theater/Tokyo sales windows, same-day non-individual handshake tickets, capped sessions, daily lotteries, two special-live dates and postal application events in September. Nippon Crown’s current profile lists first-week Oricon daily #2 and weekly #5 but no unit sales. The official discography names the recording singers, but H556 remains one group campaign with zero member-year rows. The contemporaneous notices price the CD at ¥1,200; the current official catalog simultaneously displays ¥1,234 and ¥1,200, so retain the discrepancy. Blog publication time and as-run lottery/attendance outcomes remain unknown; the AKB event notification line has conflicting weekday labels. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  '',
  'Expected totals: 2152 sources / 2260 claims / 1603 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 541 rows / 540 checks / 523 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H556-2026-11-19-preapply/. Apply script: scripts/apply-r15-h556-ske-tsuyoki-mono-yo-debut.mjs. Run only node scripts/validate-r15-research.mjs. All player options remain research-only; do not run build/game/browser tests.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H556 validation checkpoint — pending', '',
  '- H556 adds 3 sources / reuses 1 official profile / 1 claim / 1 group event / 1 matrix gap; 0 member rows, identities, member-years or date-presence facts.',
  '- Expected totals: 2152 sources, 2260 claims, 1603 group events, 5570 member candidates, 3688 date facts; matrix 541 / 540 / 523. Full member-year denominator unknown.',
  '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Keep ¥1,200 versus ¥1,234/¥1,200 source conflict, blog weekday conflict, unknown lottery odds/as-run status and frozen v0.11 explicit.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H556來源使用｜SKE48「強き者よ」出道與活動規則', '',
  '- 新增[SKE48運営官方公告](https://www.atpress.ne.jp/news/11162)（2009-06-08）、[AKB48 Official Blog活動細則](https://ameblo.jp/akihabara48/entry-10303439378.html)（頁面未顯示日期）及[SKE48官方唱片頁](https://ske48.co.jp/discography/detail/11/)；重用日本クラウン[SKE48官方簡介](https://www.crownrecord.co.jp/s/c01/artist/ske48/profile?ct=jpop&ima=0000&link=ROBO004)。來源支持出道、動畫tie-in、活動公告窗口及回顧榜位；價格頁面衝突、抽選與實際出席未解。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H556｜SKE48「強き者よ」全國CD出道與多段地域窗口', '',
  '- 官方資料把「強き者よ」連到真マジンガーending、全國CD出道、SKE／AKB劇場不同購買時段和多道握手／抽選入口；排行榜回顧列日榜第2、週榜第5而無銷量。保留票價顯示衝突與中選／實況未知，玩法仍research-only。研究稿：' + reportPath + '。',
]);
prepend('README.md', [
  '## Latest research update — H556', '',
  'H556 records SKE48’s 「強き者よ」 nationwide CD-debut campaign: anime ending-theme announcement, regional shop/theater editions, handshake sessions, daily lotteries, special live and postal-application windows. Official retrospection lists Oricon daily #2 / weekly #5, with no sales quantity. The historical notices list ¥1,200, while the current catalog displays both ¥1,234 and ¥1,200; odds, as-run events and individual access remain unknown. Validation pending; research-only, runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H556',
  latest_research_batch_note: 'H556 records the 「強き者よ」 nationwide CD-debut campaign and its separate retail, theater, handshake, lottery and postal-application access paths; announced opportunities are not assumed as-run. Retain the current catalog’s ¥1,234/¥1,200 price display conflict and avoid inferred odds, sales volume or individual exposure.',
  sources: 2152, claims: 2260, group_event_research_rows: 1603, member_event_candidates: 5570,
  history_matrix_rows: 541, history_matrix_checks: 540, history_matrix_gaps: 523, history_matrix_gap: 523,
  h556_sources_added: 3, h556_sources_reused: 1, h556_claims_added: 1, h556_group_events_added: 1,
  h556_member_event_candidates_added: 0, h556_new_member_years_added: 0, h556_date_evidence_facts_added: 0,
  h556_identity_records_added: 0, h556_matrix_rows_added: 1, h556_runtime_changed: false,
  h556_validated: false, h556_validation_passed: 0, h556_validation_failed: 0,
  h556_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2152, latest_batch_claim_count: 2260, latest_batch_group_event_count: 1603,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 3, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0,
  latest_batch_runtime_changed: false, latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 3, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 3, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary]) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.matrix ? matrix : summary;
  put(path, value);
}
console.log(JSON.stringify({ batch: 'H556', backup, added: { sources: 3, sourcesReused: 1, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2152, claims: 2260, groupEvents: 1603, memberCandidates: 5570, dateFacts: 3688, matrixRows: 541, checks: 540, gaps: 523 }, runtimeChanged: false }));
