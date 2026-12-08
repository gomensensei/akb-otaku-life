import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H547-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2007-tokyo-fantasia-akb48-lighting-live-h547.md';
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(paths.sources);
const claims = json(paths.claims);
const events = json(paths.events);
const memberEvents = json(paths.memberEvents);
const coverage = json(paths.coverage);
const roster = json(paths.roster);
const matrix = json(paths.matrix);
const summary = json(paths.summary);
const eventId = 'akb-2007-tokyo-fantasia-opening-akb48-lighting-live';
const sourceIds = ['AKB15-S2137', 'AKB15-S2138', 'AKB15-S2139', 'AKB15-S2140', 'AKB15-S2141', 'AKB15-S2142'];
const claimIds = ['AKB15-C2252', 'AKB15-C2253', 'AKB15-C2254', 'AKB15-C2255', 'AKB15-C2256'];
ensure(summary.latest_research_batch === 'H546' && summary.h546_validated === true && summary.h546_validation_passed === 553 && summary.h546_validation_failed === 0, 'H547 requires the validated H546 baseline.');
ensure(sources.length === 2132 && claims.length === 2243 && events.length === 1594 && memberEvents.length === 5568 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3686 && matrix.counts.rows === 531 && matrix.counts.checks === 530 && matrix.counts.gap === 513, 'H547 baseline changed; inspect the current checkpoint before applying.');
ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)) && !events.some((row) => row.id === eventId || /TOKYO FANTASIA 2007/.test(row.title ?? '')) && !sourceIds.some((id) => sources.some((row) => row.id === id)) && !claimIds.some((id) => claims.some((row) => row.id === id)) && !matrix.rows.some((row) => row.id === 'H547'), 'H547 already exists or its backup/report path is occupied.');

mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(paths), ...docs]) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

sources.push(
  {
    id: 'AKB15-S2137',
    title: 'TBSテレビ：TOKYO FANTASIA 2007開催概要・入場無料の公式発表',
    url: 'https://www.xc-gslb.tbs.co.jp/company/newsrelease/20071212.html',
    published_at: '2007-12-12',
    publication_date_status: 'TBSニュースリリース一覧とページ識別日が2007-12-12。',
    retrieved_at: '2026-11-19',
    source_level: 'A_primary_official_TBS_press_release_search_excerpt',
    retrieval_status: 'TBS公式リリースの検索インデックスに本文と開催概要が掲載。直接openはcache miss。無料入場、会場、会期、詳細時刻はGinza Keizaiの同期記事とも照合。',
    observed_via: '公式発表は、TOKYO FANTASIA 2007を2007-12-21夜から2008-01-01まで日比谷公園噴水広場・第二花壇周辺で11日間開催、入場無料と案内する。通常日の点灯時間は17:00–22:00、12月24日は17:00–23:00、12月31日は17:00–翌1月1日05:00と記載。AKB48の出演、舞台入場条件、観客数はこのリリース抜粋からは確認できない。',
    content_sensitivity: 'Public event schedule and venue only.',
    rights_status: 'Facts and short paraphrase only; no press-release text or images copied.',
    claims: ['AKB15-C2252'],
  },
  {
    id: 'AKB15-S2138',
    title: '銀座経済新聞：TOKYO FANTASIA 2007同期開催予告',
    url: 'https://ginza.keizai.biz/headline/560/',
    published_at: '2007-12-12',
    publication_date_status: '記事ページに2007.12.12と表示。',
    retrieved_at: '2026-11-19',
    source_level: 'B_contemporaneous_local_event_preview_directly_opened',
    retrieval_status: '記事本文を直接open。',
    observed_via: '同期記事は日比谷公園で12月21日に点灯式、12月31日にカウントダウン企画を行う予定と報道。42mツリー、第二花壇周辺の展示、会場BGMにTBSインターネットラジオOTTAVAの公開生放送、主催者の期間来場80万人見込み、開催日の点灯時刻を掲載。12月21日は16:45開始とし、TBS公式リリースの通常点灯時間17:00と15分差がある。これは予告であり、当日の実施・来場者数・AKB出演を単独では証明しない。',
    content_sensitivity: 'Public event information only.',
    rights_status: 'Facts and concise paraphrase only; no event image copied.',
    claims: ['AKB15-C2252'],
  },
  {
    id: 'AKB15-S2139',
    title: 'ORICON NEWS AKB48記事索引：みのもんた&AKB48、日比谷公園をキラキラ彩る',
    url: 'https://www.oricon.co.jp/prof/385015/article/news/p/502/',
    published_at: '2007-12-22',
    publication_date_status: 'ORICONプロフィール記事索引の当該項目は2007-12-22と表示。リンク先記事IDは50653。',
    retrieved_at: '2026-11-19',
    source_level: 'B_contemporaneous_entertainment_news_index_directly_opened_full_article_unavailable',
    retrieval_status: 'ORICONのAKB48ニュース索引を直接openし、見出し・日付・記事抜粋を確認。リンク先全文をopenする試みはcache miss。索引は、2007-12-21に日比谷公園で開催された「TOKYO FANTASIA 2007」点灯式に、みのもんたとAKB48が出席したと記す。',
    observed_via: '直接開いたORICONプロフィール記事索引では「みのもんた&AKB48、日比谷公園をキラキラ彩る」の見出し、2007-12-22付、21日(金)に東京・日比谷公園で開催されたイベント点灯式に出席したとの本文抜粋を確認。完全な記事本文、AKB48出演名簿、舞台・客席の入場条件、出演曲、人数は索引だけでは確認できない。',
    content_sensitivity: 'Public group event and media reporting only; no individual member conduct inferred.',
    rights_status: 'News metadata and short paraphrase only; no photos or full article copied.',
    claims: ['AKB15-C2253'],
  },
  {
    id: 'AKB15-S2140',
    title: '2007-12-21日比谷TOKYO FANTASIA点灯式の一観覧者記録（2025年Note移行）',
    url: 'https://note.com/akb48_party/n/n9315849554fb',
    published_at: '2007-12-22T00:28:51+09:00',
    publication_date_status: '移行ページは2025-09-03作成を表示し、本文に元ブログの2007-12-22 00:28:51時刻。',
    retrieved_at: '2026-11-19',
    source_level: 'C_single_contemporaneous_fan_first_person_report_migrated_note_search_excerpt',
    retrieval_status: '検索索引顯示移行文章標題、原始時間及內文摘錄；Note直接open cache miss。作為單一觀眾自述，不視為官方票務資料或人群統計。',
    observed_via: '一位長期劇場觀眾的原始網誌記錄稱，當日15:00配發整理券，17:00再集合，約17:45進場；其本人記下演出曲序「愛の毛布」「ハートが風邪をひいた夜」「BINGO!」，無安可，約18:10後結束。這些細節只代表該人的經驗；未證實整理券為官方通用規則、名額／抽選／勝算、完整演出名單或其他觀眾同樣入場。',
    content_sensitivity: 'Single public fan account; avoid repeating username or subjective body-focused commentary.',
    rights_status: 'Factual metadata and brief paraphrase only; no full blog text, usernames, photographs or copied comments.',
    claims: ['AKB15-C2253', 'AKB15-C2254'],
  },
  {
    id: 'AKB15-S2141',
    title: '2007-12-21日比谷燈飾活動的一位訪客事後得知AKB演出（同期日記）',
    url: 'https://plaza.rakuten.co.jp/tyaro/diary/200712220002/',
    published_at: '2007-12-22',
    publication_date_status: '頁面以2007年12月22日作日記日期。',
    retrieved_at: '2026-11-19',
    source_level: 'C_single_contemporaneous_visitor_personal_blog_search_excerpt',
    retrieval_status: '搜尋索引顯示2007-12-22原頁題名與內文摘錄；Rakuten直接open cache miss。僅為一位訪客的當日回顧。',
    observed_via: '作者記錄自己在點燈開幕日去日比谷看燈，當時只知道有燈飾活動；翌日早上看電視才得知AKB48在前一晚燈飾前表演。這只支持一個訪客的事後發現路徑，不表示所有後到者或電視觀眾都看到同一資訊。',
    content_sensitivity: 'Single visitor account; no population-wide reaction inferred.',
    rights_status: 'Factual metadata and short paraphrase only; no photographs, full diary text or identifying personal details copied.',
    claims: ['AKB15-C2255'],
  },
  {
    id: 'AKB15-S2142',
    title: 'TBSラジオ＆コミュニケーションズ Report Vol.8：TOKYO FANTASIA事後実績',
    url: 'https://tbsradio.co.jp/files/user/report/vol08-02.pdf',
    published_at: null,
    publication_date_status: 'PDFはReport Vol.8と記載するが、確認できた該当箇所に発行日なし。事後報告であることのみ明確。',
    retrieved_at: '2026-11-19',
    source_level: 'A_primary_corporate_retrospective_report_directly_opened_pdf',
    retrieval_status: 'TBS Radio & CommunicationsのReport Vol.8 PDFを直接open。該当箇所に「105万人動員」、2007-12-21〜12-31、会場BGM提供、期間中の公開放送とOTTAVA特別番組を記載。',
    observed_via: 'TBSグループの事後報告はTOKYO FANTASIA 2007を「105万人動員」と表現し、対象期間を2007-12-21〜12-31としている。またOTTAVAが会場BGMを提供し、会場から公開放送を行ったと記載。計數方法、重複来場者の扱い、1月1日の来場数、AKB48ステージ観客数は示されない。これは事前80万人見込みとは別の事後報告口徑。',
    content_sensitivity: 'Public event reach and broadcaster activity only.',
    rights_status: 'Factual metadata and paraphrase only; no report page image copied.',
    claims: ['AKB15-C2256'],
  },
);

claims.push(
  {
    id: 'AKB15-C2252',
    claim: 'TBS官方開催概要はTOKYO FANTASIA 2007を2007-12-21夜至2008-01-01、日比谷公園噴水広場及び第二花壇周邊的11日活動，並標示入場免費；通常時段17:00–22:00、12月24日延長至23:00、跨年活動至1月1日05:00。銀座経済新聞的同期預告稱12月21日點燈式16:45開始，與TBS列出的17:00有15分鐘差；兩者均是活動預告，不表示AKB舞台區可無條件進場或實際開場時間已核實。',
    source_ids: ['AKB15-S2137', 'AKB15-S2138'],
    event_date: '2007-12-21/2008-01-01',
    known_since: '2007-12-12',
    valid_from: null,
    valid_to: null,
    date_precision: 'TBS release and Ginza Keizai preview both dated 2007-12-12; TBS calls the period 11 days from Dec 21 night through Jan 1 and gives daily hours. The local preview gives Dec 21 16:45, while TBS gives 17:00 for the event schedule.',
    verification_status: 'Official TBS search-index excerpt supports free entry and dates/times; its direct page fetch was unavailable. The contemporaneous Ginza Keizai preview was directly opened and independently supports venue, opening date, display schedule and OTTAVA plan. Preserve the 16:45/17:00 difference and planned/as-run distinction.',
    claim_type: 'TOKYO_FANTASIA_2007_PUBLIC_ILLUMINATION_SCHEDULE_AND_FREE_GENERAL_ADMISSION',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT',
    sensitivity: 'normal',
    content_sensitivity: 'Public venue and schedule information only.',
    rights_status: 'Metadata and concise paraphrases only.',
    content_review_status: 'Free admission refers to the illumination event in the TBS release; it does not establish stage-area access, a place at the AKB48 performance, transport cost, or an individual player visit. Research-only.',
  },
  {
    id: 'AKB15-C2253',
    claim: 'ORICON NEWS的AKB48新聞索引（2007-12-22項目，連結至ID 50653）記載AKB48與みのもんた於前一晚、12月21日在日比谷公園TOKYO FANTASIA 2007點燈式出席；索引對該新聞的標題與事件摘錄可直接查看，但全文連結未能開啟。單一同期觀眾的遷移網誌亦記錄其在當晚看到AKB48出演。這可支持有AKB48點燈式演出，但不支持完整成員名單、舞台入場規則、觀眾數或所有到場者都能觀看。',
    source_ids: ['AKB15-S2139', 'AKB15-S2140'],
    event_date: '2007-12-21',
    known_since: '2007-12-22',
    valid_from: null,
    valid_to: null,
    date_precision: 'ORICON article index displays Dec 22 and says the event was held Friday Dec 21; the single fan post carries its original Dec 22 timestamp.',
    verification_status: 'One directly opened ORICON profile index listing plus one contemporaneous fan eyewitness account support AKB48’s presence at the Dec 21 lighting ceremony. The ORICON full article could not be opened. No full cast or stage audience/access data established.',
    claim_type: 'AKB48_TOKYO_FANTASIA_2007_LIGHTING_CEREMONY_APPEARANCE',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT',
    sensitivity: 'normal',
    content_sensitivity: 'Public group event only; no individually named member work or private traits inferred.',
    rights_status: 'News metadata and short paraphrase only.',
    content_review_status: 'Count as one group event only. The indexed article and eyewitness do not provide a complete participant roster; do not create an individual member-year row from incidental fan commentary. Research-only.',
  },
  {
    id: 'AKB15-C2254',
    claim: '一位長期劇場觀眾在原始日期為2007-12-22的網誌中記錄自己於TOKYO FANTASIA點燈式領取整理券、17:00再集合、約17:45進場，以及「愛の毛布」「ハートが風邪をひいた夜」「BINGO!」三曲和約18:10後散場。這些是該作者的一次個人流程與曲目記錄；未核實整理券制度的官方規則、普遍中選／入場機率、全部出演者、其他場次或其他觀眾經驗。',
    source_ids: ['AKB15-S2140'],
    event_date: '2007-12-21',
    known_since: '2007-12-22T00:28:51+09:00',
    valid_from: null,
    valid_to: null,
    date_precision: 'The witness gives exact times as personal recollection in a post timestamped shortly after midnight on Dec 22; precision is witness-stated, not independently verified.',
    verification_status: 'Single eyewitness account preserved as C-level fan memory. It can describe one account only; ticket rules, typical waiting time and setlist confirmation from official as-run materials remain unknown.',
    claim_type: 'ONE_FAN_ACCOUNT_OF_TOKYO_FANTASIA_2007_QUEUE_AND_SETLIST',
    module: 'FAN_ACCESS_AND_PERSONAL_MEMORY',
    sensitivity: 'normal',
    content_sensitivity: 'Public fan account; private identity, body commentary and general fan sentiment excluded.',
    rights_status: 'Brief paraphrase only.',
    content_review_status: 'An optional fictional route may mirror a late-workday queue or a missed stage, but never hard-code the witness’s access as the universal rule. No event response is assigned to a real member. Research-only.',
  },
  {
    id: 'AKB15-C2255',
    claim: '另一位2007-12-22日記作者回顧，自己在12月21日到日比谷看開幕燈飾時，起初只知道有燈飾活動；翌晨看電視才知道AKB48前一晚曾在燈飾前表演。這是另一位訪客的事後發現例子，可支持「看燈但錯過舞台、後來從媒體得知」的個人路徑；不表示報道的全國播映、實際覆蓋或其他觀眾同樣知情。',
    source_ids: ['AKB15-S2141'],
    event_date: '2007-12-21/2007-12-22',
    known_since: '2007-12-22',
    valid_from: null,
    valid_to: null,
    date_precision: 'Personal diary is dated Dec 22 and describes a visit on the preceding day plus that morning’s television discovery.',
    verification_status: 'Single contemporaneous visitor diary excerpt. Television channel, programme, schedule reach and other viewers’ exposure are unknown.',
    claim_type: 'ONE_VISITOR_POSTHOC_DISCOVERY_OF_AKB48_LIGHTING_EVENT',
    module: 'FAN_ACCESS_AND_PERSONAL_MEMORY',
    sensitivity: 'normal',
    content_sensitivity: 'Single public visitor account only.',
    rights_status: 'Brief paraphrase only.',
    content_review_status: 'Supports an optional player memory route only; no population-wide TV exposure or universal reaction inferred. Research-only.',
  },
  {
    id: 'AKB15-C2256',
    claim: 'TBS Radio & Communications Report Vol.8は、TOKYO FANTASIA 2007在2007-12-21至12-31期間「105万人動員」と報告，並稱OTTAVA提供會場BGM、期間內從會場公開放送。銀座経済新聞事前報道的80萬是預計值，兩個數字屬事前預測與事後公司報告，計數口徑不相同或未詳；105萬不可解讀成AKB48舞台人數、獨立到場者或跨至1月1日的總數。',
    source_ids: ['AKB15-S2142', 'AKB15-S2138'],
    event_date: '2007-12-21/2007-12-31',
    known_since: null,
    valid_from: null,
    valid_to: null,
    date_precision: 'TBS corporate report supplies an event range but the displayed page does not give its publication date or counting methodology.',
    verification_status: 'Directly opened TBS Radio corporate report supports its retrospective 1.05 million mobilization wording and OTTAVA activity. A contemporaneous preview had forecast 800,000 visitors. Neither figure is an audited AKB stage crowd count.',
    claim_type: 'TBS_REPORTED_TOKYO_FANTASIA_ATTENDANCE_AND_OTTAVA_PUBLIC_BROADCAST',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT',
    sensitivity: 'normal',
    content_sensitivity: 'Aggregate corporate event reporting only; methodology and unique person count unknown.',
    rights_status: 'Metadata and concise paraphrase only.',
    content_review_status: 'Do not convert event reach into an individual character encounter probability. Preserve forecast versus retrospective report and festival-level versus stage-level scale.',
  },
);

events.push({
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-12-21',
  event_end_date: null,
  known_since: '2007-12-22',
  date_precision: 'The ORICON AKB48 news index dated Dec 22 identifies the lighting ceremony as having taken place Friday Dec 21; an individual fan post bears a shortly-after-midnight Dec 22 timestamp.',
  kind: 'contemporaneous_reported_akb48_lighting_ceremony_appearance_at_public_illumination_event',
  title: 'TOKYO FANTASIA 2007 点灯式とAKB48ミニLIVE',
  venue: '日比谷公園（TBS開催概要指定為噴水広場及び第二花壇周邊；演出舞台精確位置未核）',
  source_ids: sourceIds,
  claim_ids: claimIds,
  related_event_ids: [],
  verification_status: 'TBS and Ginza Keizai documented the planned public illumination; ORICON’s directly opened profile index and one eyewitness support AKB48 at the Dec 21 lighting ceremony. A separate visitor account describes encountering the lights but learning of the AKB performance only the next morning. TBS’s corporate retrospective reports festival-wide reach, not stage attendance.',
  actual_attendance: 'TBS Radio & Communications retrospectively says the illumination attracted 1.05 million over Dec 21–31; Ginza Keizai had forecast 800,000. Methods and unique visitor counts are not given. AKB48 stage audience size is unknown.',
  event_access: 'The TBS release says the overall illumination event had free admission. That does not establish stage-area entry or a guaranteed view of the AKB48 mini-live. One fan recalls collecting a numbered ticket at 15:00 and entering around 17:45; this is one person’s path, not verified universal policy. The light display continued on later nights, allowing a fictional visitor to see the public installation after missing the one-night performance.',
  scope_note: 'One AKB48 group appearance at the Dec 21 lighting ceremony, not an AKB appearance on every night of the 11-day illumination. No complete performer roster is established; no individual member-year topic or date-presence fact is added.',
  playability: 'research_only; a Tokyo-area character may notice the free winter illumination through a public-event listing, family outing or commute and decide whether work/school timing and travel allow a visit; one-night stage access remains uncertain. Someone arriving after work, living farther away or lacking time may see only the lights, then encounter a next-day newspaper or television report, or never notice AKB48 at all. These are optional fictional paths, not claims about the general public.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The public illumination was planned for Hibiya Park from Dec 21, 2007 through Jan 1, 2008 with free general admission. AKB48 appeared at the Dec 21 lighting ceremony. One fan reported a numbered-ticket and waiting experience with three songs; another visitor wrote that they saw the lights but learned the next morning that AKB48 had performed the prior night. TBS later reported 1.05 million festival visitors over Dec 21–31.',
    optional_player_paths: [
      'see a local winter event listing and consider an after-school or after-work visit if travel and shift timing permit',
      'arrive in time to try the one-night AKB stage route, while stage access remains uncertain',
      'visit on a later night for the lights after the AKB performance has passed',
      'learn about the performance from next-day news or television without having attended',
      'skip the event because of work, study, distance, weather preference or no interest in illumination',
      'discover the song or event much later in a fan archive, or never encounter it'
    ],
    boundaries: [
      'Free admission applies to the overall illumination in the TBS release; stage access is not established.',
      'The 16:45 opening time in Ginza Keizai and 17:00 in the TBS release are retained as a source discrepancy.',
      'The 15:00 numbered-ticket report, queue and three-song setlist are one fan’s account, not official universal rules.',
      'The later visitor’s television discovery is a single personal memory; station, audience reach and general exposure are unknown.',
      'TBS’s 1.05 million is a festival-level retrospective figure with no published counting method in the consulted page; it is not the AKB stage crowd.',
      'No individual member is named in a verified complete cast; the topic remains group-shared and adds no member-year fact.',
      'All player timing, interest, travel and emotional reactions are optional fictional possibilities; runtime, save and replay do not implement them.'
    ]
  }
});

matrix.rows.push({
  id: 'H547',
  subject: '2007年日比谷公園TOKYO FANTASIA点燈式：AKB48一夜演出、燈飾公共參與及個人錯過／回看路徑',
  year_range: '2007-12-21/2008-01-01; prior preview 2007-12-12; contemporaneous reports 2007-12-22; TBS corporate retrospective report date unknown',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '6 sources / 5 claims / 1 group event / 0 individually counted member rows / 0 new identities, member-years or date-presence facts; official schedule, local preview, ORICON index, two single-person accounts and TBS retrospective are kept at distinct evidence levels.',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Preserve 2007-12-21 as the one-night AKB48 lighting-ceremony appearance at the longer TOKYO FANTASIA illumination. The TBS general free-entry notice must not be promoted into guaranteed stage access. Preserve the source discrepancy 16:45 vs 17:00, the distinction between the 800,000 forecast and TBS’s later 1.05 million report, and the single-witness scope of the numbered-ticket/setlist and missed-stage/next-day-TV accounts. Do not invent a complete member roster or individual member-year rows. Narrative options remain research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    reportPath
  ],
  note: '適合作為免費公共燈飾活動與單晚偶像舞台分離的粉絲生活例子：可因住所、通勤、工作時間與興趣而趕到、只看燈飾、次日才知道或完全錯過；全部仍是研究用假想選項。'
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H547｜2007年TOKYO FANTASIA點燈式、AKB48迷你演出與公共燈飾的不同入口

研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。

## 事件脈絡：一晚演出，較長的燈飾會期

TBS於2007年12月12日公布「TOKYO FANTASIA 2007」在日比谷公園的開催概要，涵蓋噴水廣場及第二花壇周邊，由12月21日夜至2008年1月1日，整體燈飾活動標示免費入場。TBS列12月21日至23日及25日至30日為17:00–22:00，12月24日延長至23:00，跨年夜至1月1日05:00。TBS官方頁的直接開啟目前cache miss，官方新聞列表的搜尋索引可見本文與概要；[銀座経済新聞同期預告](https://ginza.keizai.biz/headline/560/)可直接開啟，稱12月21日點燈式於16:45開始。這15分鐘差可能是儀式開始與一般點燈時段的不同，也可能是資料口徑差異；在沒有as-run時刻表前保留差異，不自行合併。

[ORICON NEWS的AKB48新聞索引](https://www.oricon.co.jp/prof/385015/article/news/p/502/)在2007年12月22日列出「みのもんた&AKB48、日比谷公園をキラキラ彩る」，摘要指前一日的點燈式由みのもんた與AKB48出席；連結全文未能開啟。一次同期粉絲記錄也寫到AKB48於當晚出場。這批資料確認的是12月21日一場點燈式／迷你Live，並非11日燈飾每天都有AKB演出。現場舞台的精確位置、官方演出名冊和舞台區票務仍未知。

## 個人觀眾記憶：排到舞台，或只看到燈

一位劇場常客把原始網誌移至Note，保留2007年12月22日凌晨的時間戳。他回憶15:00領取整理券、17:00再集合、約17:45入場；記下「愛の毛布」「ハートが風邪をひいた夜」「BINGO!」三曲，約18:10後結束。這只是一位觀眾的路徑與setlist，不能當作官方通用入場規則、抽選勝算、完整出演名單或平均等待時間。另一篇2007年12月22日訪客日記則說，作者在開幕日看到燈飾，原先不知道前一晚有AKB48表演，直到翌晨看電視才得知。兩個人的記憶呈現不同入口，不代表當年所有訪客的體驗。

整體燈飾免費，不等於舞台前方保證可進。TBS的事前公告與現場目擊描述了不同資料層：前者記公共展示的費用和時間；後者只提供一名觀眾的排隊情形。TBS Radio & Communications事後報告Vol.8稱活動於12月21日至31日「105万人動員」，而銀座経済新聞事前預計80萬人。這是主辦／相關企業報告的活動規模與事前估算，不是AKB舞台觀眾數、獨立人數核算或玩家接觸率。

## 研究中的玩家遭遇（尚未實作）

- **住在東京圈、剛好有空**：角色可能因新聞、路過或家人想看燈飾而改道；即使對AKB不熟，也可能在公共活動中遇見這場演出。到達、看見舞台或取得位置都不保證。
- **下課／下班時間趕不上**：若角色能於一晚前往，可能只嘗試入場；若要上班、輪班或遠程交通不便，可改在其他日看燈飾，舞台則已結束。晚到不扣「忠誠」，不必把缺席寫成遺憾懲罰。
- **次日由媒體補上**：角色可能從報紙、娛樂新聞或電視知道AKB48曾出場。單一訪客的電視經驗不代表全國播映或人人收到消息；未看新聞、沒有相關頻道或對燈飾／偶像均無興趣，也完全成立。
- **多年後才回頭補看**：可在日後整理舊新聞、找回「愛の毛布」或讀到粉絲回憶。這是虛構角色的回顧，不代表當年本人曾到現場。

遊戲可把「公共免費活動」與「限定的一夜演出」建成兩個不同條件：住所距離與交通、年齡／監護、當日時段、工作班表、家庭安排及個人興趣影響是否到場；現場入場名額或機率在找到官方規則前不寫死。錯過演出仍能保留燈飾記憶、翌日新聞、歌曲接觸或沒有任何記憶的分支。此段只是研究型互動設計，未接至引擎，也未實玩。

## 成員及資料庫處理

目前可用報道索引和觀眾自述支持AKB48群體出場，但沒有核實的完整個人成員名冊。本批因此只建一筆group event，新增0筆member-event候選、0個人年或date-presence facts；不從照片、偶然留言或熱門度猜出席者。Hibiya 2008「夏祭り」是不同年份的另一場活動，不合併。

## 來源與未知

- [TBS官方開催概要（2007-12-12）](https://www.xc-gslb.tbs.co.jp/company/newsrelease/20071212.html)：官方索引摘錄；免費入場、場地、日期及時段可見，頁面直接fetch未成功。
- [銀座経済新聞同期預告（2007-12-12）](https://ginza.keizai.biz/headline/560/)：已直接開啟；記錄16:45開幕、80萬預測、OTTAVA計畫及燈飾細節。
- [ORICON NEWS AKB48文章索引](https://www.oricon.co.jp/prof/385015/article/news/p/502/)：已直接開啟索引頁；12月22日條目列出みのもんた與AKB48及前一晚點燈式，全文連結cache miss。
- [一位觀眾的Note遷移記錄](https://note.com/akb48_party/n/n9315849554fb)：索引摘錄可見原始2007-12-22時間戳、整理券、三首歌與散場時間；直接頁面cache miss，僅一位觀眾自述。
- [另一位訪客的2007-12-22日記](https://plaza.rakuten.co.jp/tyaro/diary/200712220002/)：搜尋索引摘錄可見燈飾參觀及翌晨電視發現；直接頁面cache miss，僅一人經驗。
- [TBS Radio & Communications Report Vol.8](https://tbsradio.co.jp/files/user/report/vol08-02.pdf)：已直接開啟；事後稱12月21日至31日「105万人動員」及OTTAVA公開放送，沒有計數方法或AKB舞台人數。

待查：點燈儀式實際開始時間、舞台區官方入場方法、完整出演成員、是否有官方as-run曲目、電視節目名稱與覆蓋、不同日實際開放狀態及TBS 105萬的計數口徑。無足夠依據時保留unknown，不為個人覆蓋目標強行補名。

## 入庫與驗收

新增6來源／5主張／1群體事件／1矩陣gap；0個人成員候選、身份、人年或date-presence facts。累計2138 sources／2248 claims／1595群體事件資料列／5568 member candidates／3686日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣532列／531 checks／514 gaps／16 partial／2 reference-only／0 full／0 runtime-verified。指定驗證器待跑；本研究不更改runtime、save、replay或凍結v0.11。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const prepend = (path, block) => writeFileSync(resolve(root, path), `${block.trim()}\n\n${read(path)}`, 'utf8');
prepend('PROGRESS.md', `## H547｜TOKYO FANTASIA 2007開幕與AKB48點燈式演出（指定研究驗收待跑）\n\n### 已完成\n\n- 以TBS官方開催概要、銀座経済新聞同期預告、ORICON新聞索引、兩位不同訪客的個人回憶及TBS Radio事後報告建立一場去重群體事件；將官方排程、媒體索引、單一觀眾回憶和事後總量分層。\n- 保留免費燈飾展與一夜AKB舞台的門檻差異；16:45／17:00時間差、80萬預計／105萬事後企業報告、舞台入場及完整成員名冊均不混為已核實。\n- 新增6來源／5主張／1群體事件／1矩陣缺口；0成員候選、身份、人年及date-presence。Runtime、存檔、replay與凍結v0.11未改，遭遇仍research-only。\n\n### 證據／驗收\n\n- 研究稿：[H547](docs/research/akb-2007-tokyo-fantasia-akb48-lighting-live-h547.md)。套用前快照：` + '`output/r15/backups/H547-2026-11-19-preapply/`' + `.\n- 來源包括[TBS官方開催概要](https://www.xc-gslb.tbs.co.jp/company/newsrelease/20071212.html)、[銀座経済新聞](https://ginza.keizai.biz/headline/560/)、[ORICON索引](https://www.oricon.co.jp/prof/385015/article/news/p/502/)、[TBS事後報告PDF](https://tbsradio.co.jp/files/user/report/vol08-02.pdf)及兩份分別標為單一觀眾回憶的同期網誌。\n- 指定研究驗證器待執行；預期資料總量2138 sources／2248 claims／1595群體事件／5568成員候選／3686日期facts；矩陣532列／531 checks／514 gaps。完整member-year分母unknown。\n\n### 未完成／下一步\n\n- 需擴充validator相容檢查並執行` + '`node scripts/validate-r15-research.mjs`' + `；如失敗，依套用前validator快照修正後重跑指定驗證器。\n- 舞台官方票務、完整出演者、as-run曲目、電視台和總到場量口徑仍待查；在沒有來源時保留未知。\n- 完成驗證後繼續查重後的2007公開接觸題材，不硬湊獨立成員逸事。`);

prepend('TASKS.md', `## H547｜TOKYO FANTASIA 2007開幕、AKB48演出與免費燈飾／限定舞台差異\n\n- [x] 核對官方舉辦公告與地方同期預告；保留16:45／17:00時刻差、免費整體入場與未知舞台入口。\n- [x] 以ORICON索引和單一觀眾記錄交叉支持12月21日AKB48出場；個人整理券流程、曲目及翌晨媒體發現分開標示，不當成普遍玩法。\n- [x] 將TBS事前80萬預估與事後105萬企業報告分開；不當作AKB舞台人數或獨立到場者。\n- [x] 建立群體event及研究稿；無完整cast，故新增0個人員／member-year列；同步矩陣、來源庫、總結與交接；research-only。\n- [ ] 執行指定研究驗收器553+項；修正兼容條件並確認H547與先前歷史檢查均通過。\n- [ ] 後續另查2007不同類型公開工作／媒體入口；不把同一燈飾會期拆成多場AKB活動。`);

prepend('CODEX_HANDOFF.md', `## Latest research checkpoint — H547 (validator pending)\n\nH547 records AKB48’s one-night appearance at the Dec 21, 2007 TOKYO FANTASIA lighting ceremony separately from the longer public illumination through Jan 1. Six sources and five claims distinguish the TBS official schedule, a directly opened Ginza Keizai preview, the directly opened ORICON profile index (full linked report fetch failed), two single-person contemporaneous memories, and a directly opened TBS Radio retrospective. Keep the TBS free-entry notice scoped to the overall lights; stage access is unknown. Preserve Ginza Keizai’s 16:45 vs TBS’s 17:00 opening-time difference, the 800,000 forecast vs later TBS 1.05 million report, and the fact that neither count is an AKB stage crowd. The setlist and 15:00 numbered-ticket queue are one fan’s experience; another visitor recalls seeing the lights and learning about AKB the next morning. No complete cast: add no individual member rows or date facts.\n\nTotals before validation: 2138 sources / 2248 claims / 1595 group events / 5568 member candidates / 3686 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 532 rows / 531 checks / 514 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: [H547](docs/research/akb-2007-tokyo-fantasia-akb48-lighting-live-h547.md). Pre-apply snapshot: ` + '`output/r15/backups/H547-2026-11-19-preapply/`' + `. Apply script: ` + '`scripts/apply-r15-h547-tokyo-fantasia-opening.mjs`' + `. Next: repair validator compatibility from the saved pre-apply validator and run only ` + '`node scripts/validate-r15-research.mjs`' + `. Research-only; runtime/save/replay/frozen v0.11 unchanged.`);

prepend('DEBUG_HANDOFF.md', `## H547 validation checkpoint — pending\n\n- H547 changes only R15 source/claim/event/matrix research indexes and documents; no member roster, member-year or date-evidence mutation.\n- Current intended totals: sources 2138, claims 2248, group events 1595, member candidates 5568, date facts 3686, matrix 532 rows / 531 checks / 514 gaps. Unknown member-year denominator remains 1304 known rows / full denominator unknown.\n- Repair the validator from ` + '`output/r15/backups/H547-2026-11-19-preapply/scripts/validate-r15-research.mjs`' + `; maintain independent cumulative H538-H547 predicates and H546’s immutable historical check. Run only ` + '`node scripts/validate-r15-research.mjs`' + `, the repository-designated research validator.\n- Watch for previous assertions that hard-code H546 as latest or expect 3686 date facts only for H546; H547 deliberately reuses 3686, leaves memberEvents unchanged, adds one group event and one matrix row.\n- Do not run build/game/browser tests. Preserve runtime/save/replay/frozen v0.11; event remains research-only.`);

prepend('SOURCE_INVENTORY.md', `## H547來源使用｜TOKYO FANTASIA 2007點燈式、AKB48演出與不同觀眾入口\n\n- Six source layers: TBS official event notice (search-index excerpt; direct fetch cache miss), directly opened Ginza Keizai preview, directly opened ORICON AKB48 profile-news index (linked article unavailable), two one-person contemporaneous visitor/fan recollections (indexed excerpts; pages unavailable), and directly opened TBS Radio corporate retrospective PDF.\n- Adds 6 sources / 5 claims / 1 group event / 0 individual member rows / 1 research-matrix gap; no new identity, member-year or date-presence fact. Keep 16:45/17:00 and 800k/1.05m as distinct forecast/report values; do not infer stage audience or universal access.\n- Full source provenance and unknowns: [H547 report](docs/research/akb-2007-tokyo-fantasia-akb48-lighting-live-h547.md).`);

prepend('RESEARCH_REPORT.md', `## H547｜2007年日比谷公園燈飾開幕的一夜AKB48舞台與未能到場的替代記憶\n\n- Official schedule and one-night AKB48 appearance are separated from the overall 11-day illumination. TBS identifies the overall event as free; stage-area access remains unknown. One fan reports a 15:00 numbered-ticket queue and three songs; another visitor says they learned the next morning that AKB had played. These remain individual memories, not universal access rules.\n- Ginza Keizai gives a 16:45 opening for Dec 21 while TBS lists 17:00; retain the discrepancy. The local preview expected 800,000 visitors; TBS later reported 1.05 million for Dec 21–31 without a counting method. Neither figure estimates AKB’s stage audience.\n- Adds 6 sources / 5 claims / 1 group event / 0 member rows / 0 new member-years or date facts; 1 research-only matrix row. No full cast is verified. See [H547 research](docs/research/akb-2007-tokyo-fantasia-akb48-lighting-live-h547.md).`);

prepend('README.md', `## Latest research update — H547\n\nH547 records AKB48’s one-night Dec 21, 2007 appearance at the TOKYO FANTASIA lighting ceremony separately from the free multi-night illumination. The TBS schedule, local preview, ORICON listing, two single-person memories and TBS retrospective are source-layered; stage entry, full cast, official setlist and attendance methodology remain unknown. Adds 6 sources / 5 claims / 1 group event / 0 individual member rows; totals 2138 sources / 2248 claims / 1595 group events / 5568 member candidates / 3686 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 532 rows / 531 checks / 514 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Validation is pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H547 report](docs/research/akb-2007-tokyo-fantasia-akb48-lighting-live-h547.md).`);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
Object.assign(summary, {
  latest_research_batch: 'H547',
  latest_research_batch_note: 'H547 records AKB48’s one-night Dec 21, 2007 appearance at the TOKYO FANTASIA lighting ceremony, separate from the free multi-night illumination; ticketing, full cast, stage audience and universal media exposure remain unknown.',
  sources: 2138, claims: 2248, group_event_research_rows: 1595, member_event_candidates: 5568,
  history_matrix_rows: 532, history_matrix_checks: 531, history_matrix_gaps: 514, history_matrix_gap: 514,
  h547_sources_added: 6, h547_claims_added: 5, h547_group_events_added: 1, h547_group_events_updated: 0,
  h547_member_event_candidates_added: 0, h547_shared_member_topic_rows_added: 0, h547_new_member_years_added: 0,
  h547_date_evidence_facts_added: 0, h547_identity_records_added: 0, h547_matrix_rows_added: 1, h547_runtime_changed: false,
  h547_validated: false, h547_validation_passed: 0, h547_validation_failed: 0,
  h547_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2138, latest_batch_claim_count: 2248, latest_batch_group_event_count: 1595,
  latest_batch_member_event_candidate_count: 5568, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 6, latest_batch_sources_reused: 0, latest_batch_claims_added: 5,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: {
    sources: 6, sources_reused: 0, claims: 5, group_events_added: 1, group_events_updated: 0,
    member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0,
    member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0,
    identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0,
    matrix_rows_added: 1, annual_topic_counts_added: 0,
  },
  latest_research_batch_counts: {
    sources: 6, claims: 5, group_events_added: 1, group_events_updated: 0,
    member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0,
    identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false,
  },
});

for (const [path, value] of [[paths.sources, sources], [paths.claims, claims], [paths.events, events], [paths.memberEvents, memberEvents], [paths.coverage, coverage], [paths.roster, roster], [paths.matrix, matrix], [paths.summary, summary]]) put(path, value);
console.log(JSON.stringify({ batch: 'H547', backup, added: { sources: 6, claims: 5, groupEvents: 1, memberEventRows: 0, memberYearTopics: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2138, claims: 2248, groupEvents: 1595, memberCandidates: 5568, dateFacts: 3686, matrixRows: 532, checks: 531, gaps: 514 }, runtimeChanged: false }));
