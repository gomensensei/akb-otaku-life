import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = resolve(root, 'data/research/2026-10-25-akb-milestones');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const invariant = (condition, message) => { if (!condition) throw new Error(message); };

const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
const events = read('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const summary = read('output/r15-summary.json');

invariant(sources.length === 1385 && claims.length === 1392 && events.length === 1075 && memberEvents.length === 4008, 'H324 baseline changed; stop and reconcile before applying.');
invariant(!sources.some((row) => row.id === 'AKB15-S1387') && !claims.some((row) => row.id === 'AKB15-C1393') && !events.some((row) => row.id === 'akb-2010-kamikyokutachi-first-weekly-album-no1') && !matrix.rows.some((row) => row.id === 'H324'), 'H324 appears partially applied; do not duplicate.');

const sourceRows = [
  {
    id: 'AKB15-S1387',
    title: 'AKB48官方ディスコグラフィー：《神曲たち》通常盤',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=1',
    published_at: null,
    publication_date_status: 'The current official catalog page does not display its original page-publication date; the product release date is listed as 2010-04-07.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_group_discography_directly_opened',
    observed_via: 'Directly opened official AKB48 discography page for 神曲たち〖通常盤〗. It lists the release as 2010-04-07; a 16-track CD including 自分らしさ and 君と虹と太陽と; three choreography videos on DVD; catalog number KIZC-65～66; and ¥3,048+tax. This is catalog metadata, not evidence of a particular shop stock, purchase route, or a player’s access.',
    content_sensitivity: 'Public official product metadata.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1393'],
    retrieval_status: 'Directly opened; product release, listed contents, SKU and tax-exclusive price are visible.'
  },
  {
    id: 'AKB15-S1388',
    title: 'AKB48官方ディスコグラフィー：《神曲たち》劇場盤',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=31&po=2',
    published_at: null,
    publication_date_status: 'The current official catalog page does not display its original page-publication date; the product release date is listed as 2010-04-07.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_group_discography_directly_opened',
    observed_via: 'Directly opened official AKB48 discography page for 神曲たち〖劇場盤〗. It lists the release as 2010-04-07; fourteen CD tracks and a second audio-commentary CD; catalog number NKCD-6512～6513; and ¥2,381+tax. The page does not document contemporary distribution availability, stock, eligibility, or simultaneous access to the regular edition.',
    content_sensitivity: 'Public official product metadata.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1394'],
    retrieval_status: 'Directly opened; release date, listed contents, SKU and tax-exclusive price are visible.'
  },
  {
    id: 'AKB15-S1389',
    title: 'ORICON同期週榜報道：《神曲たち》初週29.5萬枚、首次專輯週榜首位',
    url: 'https://www.oricon.co.jp/news/75255/full/',
    published_at: '2010-04-13T04:00:00+09:00',
    publication_date_status: 'Direct article displays 2010-04-13 04:00; it discusses the 4/19 weekly chart issue.',
    retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_chart_and_music_news_directly_opened',
    observed_via: 'Directly opened ORICON report. It says 神曲たち was released April 7, took No. 1 on the April 19 weekly album chart, AKB48’s first album to do so, and reports 295,000 first-week sales. The unit count is ORICON’s chart report, not a count of unique purchasers or listeners and not split by edition.',
    content_sensitivity: 'Public music-industry and chart reporting; attributed outlet data.',
    rights_status: 'limited_factual_paraphrase_only',
    claims: ['AKB15-C1395'],
    retrieval_status: 'Directly opened contemporaneous report; publication date, chart issue, rank and first-week figure are visible.'
  }
];

const claimRows = [
  {
    id: 'AKB15-C1393',
    claim: 'AKB48官方ディスコグラフィー列《神曲たち》通常盤於2010-04-07發售，CD列16首曲目（包括《自分らしさ》及《君と虹と太陽と》），並附三首歌的振付映像DVD；目錄列KIZC-65～66及¥3,048+税。此為官方目錄所列產品資料，不證明任何特定玩家所在地有貨或能取得該版本。',
    source_ids: ['AKB15-S1387'],
    event_date: '2010-04-07',
    known_since: '2010-04-07',
    valid_from: null,
    valid_to: null,
    date_precision: 'The official catalog lists the release date; original page-publication date is not displayed.',
    verification_status: 'Direct official catalog listing. Track list, DVD content and tax-exclusive list price are transcribed as product metadata; historical store stock and player access are unknown.',
    claim_type: '2010_KAMIKYOKUTACHI_REGULAR_EDITION_PRODUCT_METADATA',
    module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE',
    sensitivity: 'normal',
    content_sensitivity: 'Public product metadata only.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The catalog page is current and gives no original publication date. Do not infer local availability, retailer placement, purchases, listening, a complete edition-level sales split, or an event attendee from catalog data.',
    content_review_status: 'A fictional player may compare formats only if their place and period-specific access route is independently established; not every player sees both editions or buys either.'
  },
  {
    id: 'AKB15-C1394',
    claim: 'AKB48官方ディスコグラフィー另列《神曲たち》劇場盤，同於2010-04-07發售；頁面列14首CD曲目及另一張audio commentary CD，編號NKCD-6512～6513、¥2,381+税。此處只記官方目錄描述，不推定當年每家店的販售方式、現貨、購買資格或玩家能同時接觸兩種版本。',
    source_ids: ['AKB15-S1388'],
    event_date: '2010-04-07',
    known_since: '2010-04-07',
    valid_from: null,
    valid_to: null,
    date_precision: 'The official catalog lists the release date; original page-publication date is not displayed.',
    verification_status: 'Direct official catalog listing. Product and included-disc metadata are visible; historical distribution, stock, availability rules and player access are not established.',
    claim_type: '2010_KAMIKYOKUTACHI_THEATER_EDITION_PRODUCT_METADATA',
    module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE',
    sensitivity: 'normal',
    content_sensitivity: 'Public product metadata only.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Edition title does not prove an individual had access to an AKB48 theater or that the album was sold only there. Keep the separate edition’s listed price and contents distinct from the regular edition; do not treat them as a documented purchase-choice interface.',
    content_review_status: 'A fan-format comparison is an authored, conditional player situation, not a documented retail experience or member interaction.'
  },
  {
    id: 'AKB15-C1395',
    claim: 'ORICON於2010-04-13同期報道《神曲たち》在4月7日發售，取得4月19日付週間アルバムランキング首位，並稱這是AKB48首次有專輯登上週榜首位；報道的発売初週數為29.5萬枚。此為ORICON圖表口徑，不是獨立買家／聽眾數，也沒有按通常盤與劇場盤拆分。',
    source_ids: ['AKB15-S1389'],
    event_date: '2010-04-19',
    known_since: '2010-04-13',
    valid_from: null,
    valid_to: null,
    date_precision: 'ORICON article publication is Apr 13; it reports the chart issue dated Apr 19 and the first-week sales figure.',
    verification_status: 'Contemporaneous ORICON report, directly opened. Rank and initial sales are attributed to the outlet; no independent audit, unique-buyer estimate or edition split is available here.',
    claim_type: '2010_KAMIKYOKUTACHI_FIRST_WEEKLY_ALBUM_NO1',
    module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE',
    sensitivity: 'normal',
    content_sensitivity: 'Public chart reporting; no private member information.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The first weekly album No. 1 milestone is distinct from the Apr 7 release-day/daily-chart mention already recorded in H323. Do not call it AKB48’s first album release: ORICON notes the previous album SET LIST～グレイテストソングス 2006－2007～ had reached No. 29. The 29.5万枚 figure is not unique purchasers, listeners, a survey of new fans, or a version breakdown.',
    content_review_status: 'Possible awareness or retrospective listening is fictional and depends on a player’s access to contemporary chart news, catalog information, and music in their own region; no popularity or interest increase is automatic.'
  }
];

const groupEvent = {
  generation: null,
  member_ids: [],
  member_names_ja: [],
  id: 'akb-2010-kamikyokutachi-first-weekly-album-no1',
  event_date: '2010-04-19',
  known_since: '2010-04-13',
  kind: 'best_album_release_and_first_oricon_weekly_album_no1',
  source_ids: ['AKB15-S1387', 'AKB15-S1388', 'AKB15-S1389'],
  claim_ids: ['AKB15-C1393', 'AKB15-C1394', 'AKB15-C1395'],
  verification_status: 'Official AKB48 catalog pages list the two editions and April 7 release. ORICON contemporaneously reports the April 19 weekly album chart No. 1, AKB48’s first album weekly No. 1, and 295,000 first-week sales. The album release and its weekly chart milestone are kept distinct from H323’s concert access and release-day/daily-chart note.',
  actual_attendance: 'Not an attendance event; no venue, attendee count, or player participation is established.',
  scope_note: 'The official pages are current catalog pages without an original publication date. They document format, track/video contents and prices before tax, not historical stock or purchase routes. The regular edition lists 16 CD tracks and a three-video DVD; the theater edition lists 14 CD tracks and a commentary CD. ORICON’s 29.5万枚 is its reported chart sales figure, not unique buyers or listeners; it is not divided by edition. ORICON itself notes the earlier SET LIST album reached No. 29, so this is the first weekly album No. 1, not the first album release.',
  status_timeline: [
    { status: 'two_catalogued_album_editions_release', date: '2010-04-07', source_ids: ['AKB15-S1387', 'AKB15-S1388'], note: 'Official discography pages list regular and theater editions with different included content; current page stock and historical distribution are not shown.' },
    { status: 'first_weekly_album_no1_reported', date: '2010-04-13', source_ids: ['AKB15-S1389'], note: 'ORICON reports the 4/19 weekly chart issue, first AKB48 album weekly No. 1 and 295,000 first-week sales.' }
  ],
  playability: 'research_only; a student, working adult or overseas listener may encounter a chart headline, notice the compilation among songs they already know, or never hear of it. If the player’s time, region and legal access route make either edition available, they may compare the regular edition’s DVD with the theater edition’s commentary CD, choose one that fits their budget, defer the purchase, listen through an independently established lawful route, or skip both. A non-buyer may later encounter a song or the chart story; no purchase, listening, local stock, fan conversion or increased interest is guaranteed or implemented.'
};

const matrixRow = {
  id: 'H324',
  subject: '2010《神曲たち》通常盤／劇場盤、初週銷量與首次專輯週榜首位',
  year_range: '2010-04-07 official catalog release / ORICON 2010-04-13 report for the 2010-04-19 weekly chart issue',
  claim_ids: ['AKB15-C1393', 'AKB15-C1394', 'AKB15-C1395'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB48官方ディスコグラフィー直讀通常盤與劇場盤：同日發售、曲目／DVD或解說CD不同、目錄標示稅前價格。ORICON同期報道說《神曲たち》在4/19付週榜首位，是AKB48首次專輯週榜第一，初週29.5萬枚。此週榜里程碑與H323所記Arena／4月7日日榜報述分開；29.5萬為ORICON單位銷量口徑，非獨立買家／聽眾或版本拆分。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留通常盤／劇場盤目錄差異及稅前列價，不假定玩家可在同一地點取得兩版、店舖有貨、能觀看DVD／聽解說CD，或任何確切購買路徑。玩家可因學生零用、家庭支出、工作收入、海外媒體延遲、對既有歌曲熟悉度及興趣而比較、選一版、延期、合法聽歌、只讀榜單或略過；不買不扣粉絲度，週榜首位不自動提升入坑／人氣。不得把29.5萬枚等同獨立買家、觀眾或粉絲人數；不得稱首次發行專輯，因前作SET LIST曾達第29名。所有接觸路徑都是原創條件式玩法草稿，research-only，未實作／未實玩，未驗存檔／replay。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1387',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1388',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1389',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1393',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1394',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1395',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2010-kamikyokutachi-first-weekly-album-no1',
    'docs/research/akb-2010-kamikyokutachi-first-weekly-album-no1-h324.md'
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H324 adds three sources, three claims, one group-only album/chart event and no member topics, identities, presence-years or date facts. Official catalog release data is separated from source-publication time; ORICON reports the 4/19 weekly chart on Apr 13. All fan-access branches remain research-only.'
};

for (const s of sourceRows) sources.push(s);
for (const c of claimRows) claims.push(c);
events.push(groupEvent);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write('data/research/2026-10-25-akb-milestones/sources.json', sources);
write('data/research/2026-10-25-akb-milestones/claims.json', claims);
write('data/research/2026-10-25-akb-milestones/events.json', events);
write('config/qa/history-interaction-matrix.json', matrix);

const report = `# H324｜2010《神曲たち》：兩種版本與AKB48首次專輯週榜首位\n\n**研究日期：2026-11-15｜資料截點：2010年發售與4月週榜報道｜狀態：research-only**\n\n## 可確認資料\n\nAKB48官方目錄把《神曲たち》列為2010年4月7日發售，並分開列出通常盤與劇場盤。通常盤頁列16首CD曲目（包括《自分らしさ》與《君と虹と太陽と》），附三首歌曲的振付映像DVD，目錄價為¥3,048+税。劇場盤頁列14首CD曲目與另一張audio commentary CD，目錄價為¥2,381+税。兩頁現時可讀，但原始頁面刊登日、當年各地店舖供貨、版別實際銷量及玩家取得路徑未能由此證明。\n\n[ORICON 2010年4月13日報道](https://www.oricon.co.jp/news/75255/full/)指《神曲たち》在4月19日付週間アルバムランキング取得首位，是AKB48首張取得專輯週榜首位的作品，並報初週29.5萬枚。這裡的「首次」是首次專輯週榜第一，不是AKB48第一次發專輯；同一報道指前作《SET LIST～グレイテストソングス 2006－2007～》最高第29名。29.5萬枚按ORICON報表口徑保存，不推作獨立買家、聽眾或新飯數，也沒有版別拆分。\n\nH323已記錄同一發售日後ORICON對《神曲たち》日榜的報道；H324只新增通常盤／劇場盤的官方目錄差別與4月19日付週榜第一的後續里程碑，不重複計作一場演唱會或握手活動。\n\n## 玩家故事入口草稿（未接runtime）\n\n- 對剛認識AKB48的高中生而言，合輯曲目可能是從熟悉的《大声ダイヤモンド》《RIVER》回看較早歌曲的索引；但家庭零用／同伴興趣會影響是否購買，亦可只記住一首歌、延後或不感興趣。\n- 已工作的玩家可能在通常盤DVD與劇場盤解說CD間衡量想要的內容和可用預算；只有其所在地域、時期及合法渠道確實提供兩版時才出現比較選項。兩版目錄不同，不等於實際玩家能同時取得。\n- 遠方或海外玩家可能只看到排行榜消息、聽到其中一首歌或多年後才認識這張合輯；本批來源沒有證明境外CD鋪貨、海外榜單傳遞、電台播放或玩家接觸。那些必須另按地域媒體資料設定，亦可以完全無觸發。\n- 不買、借不到、不熟悉排行、只對個別歌曲有興趣、因生活開支而延期，都不是粉絲投入度失敗；排行榜首位不直接改寫角色粉絲度或成員人氣。\n\n以上是按史實編寫的原創可能情境，並非2010年粉絲證言；沒有消費額、聽眾數、成員個人反應或實玩證據。\n\n## 入庫與驗收\n\n- 新增S1387–S1389（3來源）、C1393–C1395（3主張）、1項團體層週榜事件、0成員題材、0身份／人年／日期事實。\n- H323累計基線：1,385來源／1,392主張／1,075團體事件／4,008成員候選；990已核來源人年、2,587日期事實，完整分母unknown。H324入庫後預期1,388／1,395／1,076／4,008；matrix 312列／311檢查／295 gap／16 partial／1 reference／0 full。\n- 內容是research-only；沒有改runtime、存檔、replay或凍結0.11，也沒有宣稱為可玩或已實玩。指定研究validator待執行。\n`;
writeFileSync(resolve(root, 'docs/research/akb-2010-kamikyokutachi-first-weekly-album-no1-h324.md'), report, 'utf8');

summary.latest_research_batch = 'H324';
summary.latest_research_batch_note = 'H324: official regular/theater edition catalog metadata and contemporaneous ORICON report for the Apr 19 weekly chart issue. Adds three sources, three claims and one group-only album/chart event; no member topics, identities, presence-years or date facts. The 295,000 first-week figure remains an attributed chart unit metric, not unique buyers.';
summary.latest_batch = 'H324';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 3;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_new_member_year_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_existing_group_events_enriched = 0;
summary.latest_batch_existing_group_events_linked = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_names = [];
summary.latest_batch_topic_counts = {};
summary.latest_batch_member_event_rows_promoted = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.deduplicated_member_year_records_added = 0;
summary.latest_research_batch_counts = { sources: 3, claims: 3, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 };
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.current_history_matrix = { ...matrix.counts };
summary.research_validation_passed = null;
summary.research_validation_failed = null;
summary.research_validation_note = 'H324 records are ingested; the specified R15 research validator is pending. Prior H323 validation does not cover this batch.';
if (summary.member_year_coverage) {
  summary.member_year_coverage.latest_batch = 'H323: latest batch adding a source-backed date-specific activity-presence year (松井珠理奈@2010-03-24); formal accession and continuous membership remain unknown. H324 adds no member-year.';
  summary.member_year_coverage.latest_batch_member_event_rows = 0;
  summary.member_year_coverage.latest_batch_new_member_years = 0;
  summary.member_year_coverage.latest_batch_new_member_year_names = [];
  summary.member_year_coverage.latest_batch_sources_added = 3;
  summary.member_year_coverage.latest_batch_claims_added = 3;
  summary.member_year_coverage.latest_batch_group_events_added = 1;
  summary.member_year_coverage.latest_batch_member_event_rows_promoted = 0;
  summary.member_year_coverage.latest_batch_completed_member_topics = 0;
  summary.member_year_coverage.latest_batch_member_names = [];
  summary.member_year_coverage.latest_batch_member_year_pairs = [];
  summary.member_year_coverage.latest_batch_member_years_added = 0;
}
write('output/r15-summary.json', summary);

const h324Progress = `- [x] H324（2026-11-15）：查證《神曲たち》通常盤／劇場盤與初週週榜里程碑。官方目錄列4月7日發售、通常盤16首CD＋振付DVD與劇場盤14首CD＋解說CD；ORICON 4月13日報道4月19日付週榜第一，稱初週29.5萬枚。此為ORICON單位銷量口徑，不是獨立買家／聽眾，且不是AKB第一次發行專輯；前作最高第29名。新增3來源／3主張／1團體層事件，0成員題材／身份／人年／日期事實。H323基線1,385／1,392／1,075／4,008、990人年、2,587日期事實；入庫後1,388／1,395／1,076／4,008，matrix 312／311／295 gap／16 partial／1 reference／0 full。研究驗證待執行；全部玩家接觸路線research-only，runtime／存檔／replay／0.11凍結未改。詳見[H324研究稿](docs/research/akb-2010-kamikyokutachi-first-weekly-album-no1-h324.md)。\n\n`;
const insertAfterHeading = (path, heading, content) => {
  const abs = resolve(root, path); let text = readFileSync(abs, 'utf8');
  invariant(text.includes(heading), `${path}: insertion heading missing`);
  text = text.replace(heading, `${heading}${content}`); writeFileSync(abs, text, 'utf8');
};
insertAfterHeading('PROGRESS.md', '### 名冊、日期與人年索引更新（2026-11-15）\n\n', h324Progress);
insertAfterHeading('TASKS.md', '## R15實際執行子項\n\n', `### 2010《神曲たち》通常盤／劇場盤及首張週榜冠軍（H324；S1387–S1389／C1393–C1395）\n\n- 官方目錄分列兩版曲目、DVD／解說CD及稅前標價；ORICON 2010-04-13報4/19週榜第一與初週29.5萬枚。前作《SET LIST》曾達第29名，所以不是首次發行專輯。數字保留ORICON口徑，不轉成獨立買家／聽眾或新飯數。\n- 新增3來源／3主張／1團體層事件；0成員topic／身份／人年／日期事實。玩家比版、購買、聽歌、延後或略過均為條件式草稿，research-only。詳見[H324研究稿](docs/research/akb-2010-kamikyokutachi-first-weekly-album-no1-h324.md)。\n\n`);

console.log(JSON.stringify({ batch: 'H324', sources: sources.length, claims: claims.length, events: events.length, member_events: memberEvents.length, matrix: matrix.counts }, null, 2));
