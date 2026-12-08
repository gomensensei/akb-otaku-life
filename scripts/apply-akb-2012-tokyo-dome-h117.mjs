import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const appendUnique = (array, values) => [...new Set([...(array ?? []), ...values])];
const addExact = (rows, row, label) => {
  const old = rows.find((candidate) => candidate.id === row.id);
  if (old) {
    if (JSON.stringify(old) !== JSON.stringify(row)) throw new Error(label + ' ' + row.id + ' differs; inspect before applying');
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(dataRoot + '/sources.json');
const claims = read(dataRoot + '/claims.json');
const events = read(dataRoot + '/events.json');
const memberEvents = read(dataRoot + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const members = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const batchSources = [
  {
    id: 'AKB15-S645',
    title: 'AKB48官方東京ドーム歷史微型網站：三日排程、會員先行、一般售票與音席說明',
    url: 'https://www.akb48.co.jp/tokyodome/',
    published_at: null,
    publication_date_status: 'The archived microsite includes dated notices and ticket windows from July and August 2012, but its original publication timestamp is not exposed.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_event_microsite_directly_opened',
    observed_via: 'Directly opened the official AKB48 Tokyo Dome microsite. It lists the 2012-08-24, 25, and 26 show times; AKB48 Mobile and 二本柱の会 advance windows; general-sale and cancellation-wait details; 6,800-yen reserved seats, 3,400-yen restricted-view seats, and 480-yen sound-only seats. It states the sound-only area cannot see the members, stage, or video, and lists identity-check and simultaneous-entry rules. A listed ticket window is not proof of application, winning, purchase, or attendance.',
    content_sensitivity: 'Official historical schedule and ticket conditions; do not infer ticket odds, purchase outcomes, or a player household’s access.',
    claims: ['AKB15-C640', 'AKB15-C641'],
  },
  {
    id: 'AKB15-S646',
    title: 'AKB48官方新聞：東京ドーム初日回顧與渡辺呼び忘れ道歉',
    url: 'https://www.akb48.co.jp/news/detailpage/7932',
    published_at: '2012-08-25',
    publication_date_status: 'The official news page is dated 2012-08-25.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_group_news_directly_opened',
    observed_via: 'Directly opened the official AKB48 news page published 2012-08-25. The writer describes hearing the opening of 「Partyが始まるよ」, contrasts the A1st opening with a venue filled by more than 48,000 fans, mentions questions about the team reorganization announced on the first day, and apologizes for failing to call 渡辺 before the show ended, saying an apology was delivered after the show. This is the official writer’s account, not evidence of the named member’s private feelings or general fan consensus.',
    content_sensitivity: 'Public group performance and an attributed production error/apology; do not infer an unnamed person’s feelings or private conversation.',
    claims: ['AKB15-C642', 'AKB15-C644'],
  },
  {
    id: 'AKB15-S647',
    title: '日刊スポーツ：４万8000人大歓声！ＡＫＢが夢の東京Ｄ',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20120825-1005909.html',
    published_at: '2012-08-25',
    publication_date_status: 'The newspaper page gives a 2012-08-25 07:17 publication time.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_national_newspaper_report_directly_opened',
    observed_via: 'Directly opened the 2012-08-25 Nikkan Sports report. It describes the 2012-08-24 first AKB48 Tokyo Dome concert as 2,452 days after the 2005-12-08 theater debut; reports the first song as 「PARTYが始まるよ」, the theater-to-Dome distance as 1,830 metres, and about 48,000 attendees on day one. It names Maeda Atsuko, Takahashi Minami, Minegishi Minami, Shinoda Mariko, Shimazaki Haruka, and Oshima Yuko in different parts of the concert account; only the people named for each individual scene are mapped to that scene. The article, published before the three-day event ended, projects approximately 145,000 attendees across the planned three days; it is not a final audited count.',
    content_sensitivity: 'Contemporary public performance report and attributed quotes; no invented dialogue or universal audience response.',
    claims: ['AKB15-C642', 'AKB15-C643'],
  },
  {
    id: 'AKB15-S648',
    title: 'スポニチ：初日東京ドーム公演與三日觀眾總數報道',
    url: 'https://www.sponichi.co.jp/entertainment/news/2012/08/25/kiji/K20120825003972440.html',
    published_at: '2012-08-25',
    publication_date_status: 'The Sponichi page is dated 2012-08-25 06:00.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_national_newspaper_report_directly_opened',
    observed_via: 'Directly opened the Sponichi Annex report dated 2012-08-25. It reports about 48,000 attendees on the first day and projects about 144,000 across the three days through August 26, before the last day occurred. It describes the opening 「PARTYが始まるよ」 in relation to the 2005 theater opening. Its forward-looking estimate differs from Nikkan Sports’ 145,000 projection; the figures are retained as separately attributed forecasts, not final attendance.',
    content_sensitivity: 'Contemporary audience estimates; preserve each outlet’s attribution and counting uncertainty.',
    claims: ['AKB15-C643'],
  },
  {
    id: 'AKB15-S649',
    title: 'ORICON NEWS：東京ドーム最終日由「24時間テレビ」直播及前田敦子畢業前公開場面',
    url: 'https://www.oricon.co.jp/news/2016141/full/',
    published_at: '2012-08-26T21:37:00+09:00',
    publication_date_status: 'The ORICON report shows publication on 2012-08-26 at 21:37 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_entertainment_news_report_directly_opened',
    observed_via: 'Directly opened the same-day ORICON report. It says AKB48 appeared live from the final Tokyo Dome day on NTV’s 「24時間テレビ35」; reports 「Everyday、カチューシャ」 and 「ヘビーローテーション」, the audience call 「大好き」 toward Maeda Atsuko, Oshima Yuko’s public call and embrace, and that viewer requests for AKB songs on the programme led to the appearance. It notes Maeda’s graduation was the next day. A broadcast report does not establish that every region, overseas player, or household received or watched it.',
    content_sensitivity: 'Publicly reported live broadcast and audience call; do not generalize a venue call to private affection or all fans.',
    claims: ['AKB15-C645'],
  },
  {
    id: 'AKB15-S650',
    title: 'HKT48官方唱片目錄：AKB48 in TOKYO DOME～1830mの夢～影音商品',
    url: 'https://www.hkt48.jp/discography/group/69',
    published_at: null,
    publication_date_status: 'The official product archive identifies the special box as released on 2012-12-19; the archive entry’s initial publication time is not exposed.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_sister_group_discography_archive_directly_opened',
    observed_via: 'Directly opened the official HKT48 discography entry for AKB48 in TOKYO DOME～1830mの夢～. The special Blu-ray box entry gives 2012-12-19 and describes the 2012-08-24 to 26 concerts; it specifies seven discs, covering all three days’ six performance discs plus one making/bonus disc. Product information supports a later optional viewing route, not actual purchase, availability, or viewing by any particular player.',
    content_sensitivity: 'Official product metadata; do not mirror copyrighted video, audio, photographs, or complete set lists.',
    claims: ['AKB15-C646'],
  },
  {
    id: 'AKB15-S651',
    title: 'AKB48官方新聞：東京ドーム演唱會一般售票與キャンセル待ち抽選',
    url: 'https://www.akb48.co.jp/news/detailpage/7794',
    published_at: '2012-08-13',
    publication_date_status: 'The official news page is dated 2012-08-13.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_ticket_notice_directly_opened',
    observed_via: 'Directly opened the official August 13 notice. It lists August 24–26 show times, 6,800-yen reserved seats in first-come general sale, and a separate cancellation-wait lottery with 6,800-yen reserved, 3,400-yen restricted-view, and 480-yen audio-only seats. It gives the general-sale start and cancellation-wait application deadline, identity-check/simultaneous-entry terms, and says the audio-only seat cannot see members, stage, or video. The notice does not report application totals, odds, success, or a player outcome.',
    content_sensitivity: 'Official dated ticket conditions; do not infer odds, access, purchase, or attendance.',
    claims: ['AKB15-C641'],
  },
];

const batchClaims = [
  {
    id: 'AKB15-C640',
    claim: 'AKB48官方東京ドーム歷史網站列出「AKB48 in TOKYO DOME ～1830mの夢～」於2012-08-24、25、26三日舉行，首日18:00開演，其後兩日17:00開演。這只證明演出排程，不證明個別玩家知道消息、申請或到場。',
    source_ids: ['AKB15-S645'], event_date: '2012-08-24/2012-08-26', known_since: '2012-07-10',
    date_precision: 'The official microsite displays the three dated show slots and a dated July 10 advance-sale notice; the first public announcement date is not claimed.',
    verification_status: 'official_event_microsite_directly_opened; schedule verified; individual awareness and attendance unknown',
    scope: 'Keep the scheduled three days separate from a player’s location, ticket eligibility, application, work leave, travel, and attendance.',
  },
  {
    id: 'AKB15-C641',
    claim: '官方網站記錄AKB48 Mobile於8月2–4日、二本柱の会於8月6–8日各有會員先行申請窗口；8月13日一般售票公告列8月16日起先着販售指定席6,800円，並另設需主動登記的キャンセル待ち抽選。申請期與票價不證明玩家具會員資格、中選、付款或取得假期。',
    source_ids: ['AKB15-S645', 'AKB15-S651'], event_date: '2012-08-02/2012-08-20', known_since: '2012-07-10',
    date_precision: 'Official microsite gives dated advance, general-sale and cancellation-wait windows; exact personal outcome is not shown.',
    verification_status: 'official_ticket_notice_directly_opened; dated application windows and listed price verified; odds and outcomes unknown',
    scope: 'Do not model lottery odds as known. Admission, identification requirements, simultaneous group entry, work leave, transport, and family costs remain separate conditions.',
  },
  {
    id: 'AKB15-C642',
    claim: '官方微型網站和8月13日公告列出6,800円指定席、3,400円死角席與480円音席；音席位於舞台後方，看不到成員、舞台或影像，只能聽聲音。日刊スポーツ與官方初日回顧記錄首日把「PARTYが始まるよ」帶到東京ドーム，並以AKB劇場至東京ドーム約1,830米描述這段路程；這些是公開演出和報道，不代表所有粉絲都認同其意義。',
    source_ids: ['AKB15-S645', 'AKB15-S646', 'AKB15-S647'], event_date: '2012-08-24', known_since: '2012-08-25',
    date_precision: 'The performance occurred on August 24; the cited official recap and newspaper report were published August 25.',
    verification_status: 'official_ticket_terms_and_contemporary_reports_directly_opened; public schedule, described song and distance verified; symbolic meaning remains attributed interpretation',
    scope: 'The 480-yen listing is a historical price for an intentionally audio-only seat, not a guaranteed budget route or an implemented player choice. Travel and access costs are unknown.',
  },
  {
    id: 'AKB15-C643',
    claim: '2012-08-25的日刊スポーツ與スポニチ分別預估東京ドーム三日合計約145,000人與約144,000人；兩篇均在最後一天尚未舉行前刊出，屬預估而非最終實績。兩者稱首日約48,000人。估算口徑未明，不合併成精確核計數字。',
    source_ids: ['AKB15-S647', 'AKB15-S648'], event_date: '2012-08-24/2012-08-26', known_since: '2012-08-25',
    date_precision: 'Two contemporaneous reports published August 25 give approximate cumulative totals for the three-day event.',
    verification_status: 'two directly opened contemporary reports published before the final show; projected figures and outlet attribution verified; final attendance and counting basis unknown',
    scope: 'Do not state an audited attendance count, ticket sellout, or a player’s place in the crowd.',
  },
  {
    id: 'AKB15-C644',
    claim: 'AKB48官方8月25日初日回顧提及第一天發表組閣，並就演出結束前漏叫「渡辺」一事公開道歉，說明演後已直接道歉；頁面沒有寫出全名或本人私人感受。可確認的是公開說明和道歉，不推定事件如何影響任何成員或整體粉絲。',
    source_ids: ['AKB15-S646'], event_date: '2012-08-24', known_since: '2012-08-25',
    date_precision: 'The official recap was posted August 25 and attributes the team announcement and name-call omission to the August 24 first day.',
    verification_status: 'official_group_account_directly_opened; public apology verified; unnamed person’s feelings and wider response unknown',
    scope: 'Do not resolve 渡辺 to a full name from inference or dramatize private distress. Player responses are fictional choices and may be indifferent, concerned, or unaware.',
  },
  {
    id: 'AKB15-C645',
    claim: 'ORICON於2012-08-26報道AKB48從東京ドーム最終日向日本電視台「24時間テレビ35」作現場中繼，演出「Everyday、カチューシャ」與「ヘビーローテーション」；文章描述會場向翌日畢業的前田敦子喊「大好き」，並稱觀眾歌曲請求促成出演。報道不證明每個地區或家庭都收到／看過節目，也不把會場呼聲推廣為所有粉絲立場。',
    source_ids: ['AKB15-S649'], event_date: '2012-08-26', known_since: '2012-08-26',
    date_precision: 'ORICON directly reports the completed live segment on August 26, 2012 at 21:37 JST.',
    verification_status: 'same-day entertainment-news report directly opened; broadcast segment and reported song/call details verified as attributed reporting',
    scope: 'Broadcast is a possible media route only where reception and actual viewing are evidenced; watching it does not mean the player attended the Dome or joined the audience call.',
  },
  {
    id: 'AKB15-C646',
    claim: 'HKT48官方唱片目錄列出《AKB48 in TOKYO DOME～1830mの夢～》特別版於2012-12-19發售，七碟包括三日共六張演出碟及一張幕後／特典碟。這支持活動後的自選回看線索，不證明玩家購買、海外供應或實際觀看。',
    source_ids: ['AKB15-S650'], event_date: '2012-12-19', known_since: '2012-12-19',
    date_precision: 'The official catalogue entry labels the special-box release 2012-12-19.',
    verification_status: 'official sister-group discography archive directly opened; release date and three-day product structure verified',
    scope: 'Keep later product knowledge in December 2012 onward; do not mirror the copyrighted performance or assume purchase.',
  },
];

for (const source of batchSources) addExact(sources, source, 'source');
for (const claim of batchClaims) addExact(claims, claim, 'claim');

const memberByName = new Map(members.map((person) => [person.name_ja, person]));
const picked = Object.fromEntries(['前田敦子', '高橋みなみ', '峯岸みなみ', '篠田麻里子', '島崎遥香', '大島優子'].map((name) => {
  const person = memberByName.get(name);
  if (!person) throw new Error('Missing existing unified member identity for ' + name);
  return [name, person];
}));
const openingEventId = 'akb-2012-tokyo-dome-opening-reprise-and-long-road';
const nextGenerationEventId = 'akb-2012-tokyo-dome-next-generation-song-and-public-guidance';
const shuffleEventId = 'akb-2012-tokyo-dome-day-one-reorganization-and-name-call-apology';
const domeEventId = 'akb-2012-tokyo-dome-three-day-milestone';
const tvEventId = 'akb-2012-24hour-tv-live-relay-from-tokyo-dome';
const dvdEventId = 'akb-2012-tokyo-dome-three-day-video-product-release';

const linked2006 = events.find((event) => event.id === 'akb-2006-team-b-audition-progress-announcement');
const firstTheater = events.find((event) => event.id === 'akb-theater-opening');
if (!linked2006 || !firstTheater) throw new Error('Missing existing 2006 Tokyo Dome aspiration or 2005 theater-opening event');

const groupEvents = [
  {
    id: openingEventId, generation: null, group_relation: 'AKB48 first Tokyo Dome concert opening and named early members',
    member_ids: [picked['前田敦子'].id, picked['高橋みなみ'].id, picked['峯岸みなみ'].id, picked['篠田麻里子'].id],
    member_names_ja: ['前田敦子', '高橋みなみ', '峯岸みなみ', '篠田麻里子'], event_date: '2012-08-24', known_since: '2012-08-25',
    kind: 'tokyo_dome_opening_song_and_1830m_retrospective', source_ids: ['AKB15-S646', 'AKB15-S647'], claim_ids: ['AKB15-C642'],
    verification_status: 'official_next_day_recap_and_contemporary_newspaper_report; opening song, 1830m framing, four named participants in the concert account verified; full six-person opening roster is not reconstructed',
    actual_attendance: 'About 48,000 is an attributed first-day newspaper estimate; no player attendance or individual ticket outcome is inferred.',
    playability: 'research_only; could be encountered live, via a later report, or much later by DVD; no fan history, attendance, or emotional reaction is assumed.',
    scope_note: 'The first song 「PARTYが始まるよ」 echoed the 2005 theater opening. Contemporary Nikkan Sports describes six early members on the song but does not provide all six names in the retrieved passage; this event maps only names explicitly mentioned in its account. Connect to the 2006 anonymous Team B applicant’s Tokyo Dome aspiration as a narrative echo, not proof that the applicant later attended or caused the goal.',
    related_event_ids: ['akb-2006-team-b-audition-progress-announcement', 'akb-theater-opening', domeEventId],
  },
  {
    id: nextGenerationEventId, generation: null, group_relation: 'AKB48 senior-to-next-generation performance within the Tokyo Dome first day',
    member_ids: [picked['前田敦子'].id, picked['島崎遥香'].id], member_names_ja: ['前田敦子', '島崎遥香'],
    event_date: '2012-08-24', known_since: '2012-08-25', kind: 'tokyo_dome_generation_transition_song_and_public_guidance',
    source_ids: ['AKB15-S647'], claim_ids: ['AKB15-C642'],
    verification_status: 'Contemporary report names Maeda and Shimazaki in a first-day song and attributes a public encouragement to Maeda; the full four-person song lineup is not reconstructed.',
    actual_attendance: 'No player attendance assumed.',
    playability: 'research_only; a player may focus on the scale of the venue, a named member, a song, the next-generation handoff, or none of them.',
    scope_note: 'The newspaper also names 渡辺麻友 and SKE48 member 松井珠理奈 in a separate double-center song; 渡辺麻友 has no canonical identity record in the current unified data, and SKE48 stays outside this AKB cohort row. Their names remain in the group event context only where the cited report states them; no new identity is invented.',
    related_event_ids: [domeEventId],
  },
  {
    id: shuffleEventId, generation: null, group_relation: 'AKB48 first-day team reorganization announcement and official follow-up',
    member_ids: [], member_names_ja: [], event_date: '2012-08-24', known_since: '2012-08-25',
    kind: 'tokyo_dome_team_reorganization_and_official_name_call_apology', source_ids: ['AKB15-S646'], claim_ids: ['AKB15-C644'],
    verification_status: 'Official next-day group statement directly records the reorganization questions and public apology for failing to call 渡辺; no full name or private reaction inferred.',
    actual_attendance: 'No player awareness or attendance assumed.',
    playability: 'research_only; the same night may be remembered as a dream stage, an unexpected announcement, or a detail the player never encountered.',
    scope_note: 'The official page says existing-team activity and transfers would not end immediately. Do not present all changes as taking effect that night, resolve the unnamed 渡辺 by guess, or convert the official apology into a claim about universal fan response.',
    related_event_ids: [domeEventId],
  },
  {
    id: domeEventId, generation: null, group_relation: 'AKB48 first Tokyo Dome concert, three distinct scheduled days',
    member_ids: [picked['前田敦子'].id, picked['高橋みなみ'].id, picked['峯岸みなみ'].id, picked['篠田麻里子'].id, picked['島崎遥香'].id, picked['大島優子'].id],
    member_names_ja: ['前田敦子', '高橋みなみ', '峯岸みなみ', '篠田麻里子', '島崎遥香', '大島優子'],
    event_date: '2012-08-24/2012-08-26', known_since: '2012-07-10', kind: 'first_tokyo_dome_three_day_concert_and_ticket_access_routes',
    source_ids: ['AKB15-S645', 'AKB15-S646', 'AKB15-S647', 'AKB15-S648', 'AKB15-S651'], claim_ids: ['AKB15-C640', 'AKB15-C641', 'AKB15-C642', 'AKB15-C643'],
    verification_status: 'Official event microsite directly opened; three-day schedule and historical ticket terms verified; contemporaneous attendance figures are attributed estimates that differ.',
    actual_attendance: 'First-day attendance was reported as about 48,000. Before the final day, Sponichi projected about 144,000 and Nikkan Sports about 145,000 across the planned three days; no audited final attendance count is established here.',
    playability: 'research_only; official ticket routes were member advance, first-come general sale and a separate cancellation-wait lottery. Listed options included 6,800-yen reserved seats, 3,400-yen restricted-view seats, and 480-yen sound-only seats. A player may apply and miss, be unable to travel or take leave, choose not to spend, stay with a free media route, or learn about the concert later; none is implemented.',
    scope_note: 'The sound-only seat was explicitly described as unable to see members, stage, or video. Ticket access still requires application, payment, identity checks and same-time entry with companions; no odds, player eligibility or travel costs are known. Link the 2006 anonymous applicant quote and 2005 theater opening only as a source-backed timeline echo, not as a causal chain or a claim that later fans remembered it.',
    related_event_ids: ['akb-2006-team-b-audition-progress-announcement', 'akb-theater-opening', openingEventId, nextGenerationEventId, shuffleEventId, tvEventId, dvdEventId],
  },
  {
    id: tvEventId, generation: null, group_relation: 'AKB48 live relay from Tokyo Dome on the final day, reported by ORICON',
    member_ids: [picked['前田敦子'].id, picked['大島優子'].id], member_names_ja: ['前田敦子', '大島優子'],
    event_date: '2012-08-26', known_since: '2012-08-26', kind: 'final_day_24hour_tv_live_relay_and_graduation_eve',
    source_ids: ['AKB15-S649'], claim_ids: ['AKB15-C645'],
    verification_status: 'Same-day ORICON report confirms completed relay, reported songs and public audience call; regional reception and individual viewing unknown.',
    actual_attendance: 'ORICON reports a full venue and a public call to Maeda; this does not identify any individual audience member.',
    playability: 'research_only; a player may see the Japanese TV segment if the household can receive it and the schedule permits, only hear a summary, miss it, or discover it later. No viewing or fan-status change is assumed.',
    scope_note: 'ORICON attributes the programme slot to audience song requests and reports a call to Maeda on the eve of her graduation. Do not treat the chant or public embrace as universal opinion, private affection, or proof that a player was in the Dome.',
    related_event_ids: [domeEventId, openingEventId],
  },
  {
    id: dvdEventId, generation: null, group_relation: 'Later official home-video release of the three-day Tokyo Dome concert',
    member_ids: [], member_names_ja: [], event_date: '2012-12-19', known_since: '2012-12-19',
    kind: 'tokyo_dome_concert_three_day_video_product_release', source_ids: ['AKB15-S650'], claim_ids: ['AKB15-C646'],
    verification_status: 'Official HKT48 discography archive directly opened; the special product date and seven-disc structure are listed.',
    actual_attendance: 'Not applicable to a product release; no player purchase or viewing inferred.',
    playability: 'research_only; a later viewer might watch all three shows, one day, only the making disc, or none; access and cost remain individual conditions.',
    scope_note: 'The product is a later optional route for new fans and people who could not attend. Do not copy copyrighted footage, audio, photos, or full set lists, and do not let December knowledge alter a player’s August choices.',
    related_event_ids: [domeEventId, tvEventId],
  },
];
for (const event of groupEvents) addExact(events, event, 'group event');
for (const id of [openingEventId, nextGenerationEventId, shuffleEventId, tvEventId, dvdEventId]) {
  const event = events.find((row) => row.id === id);
  if (!event.related_event_ids?.includes(domeEventId)) event.related_event_ids = appendUnique(event.related_event_ids, [domeEventId]);
}
linked2006.related_event_ids = appendUnique(linked2006.related_event_ids, [domeEventId, openingEventId]);
firstTheater.related_event_ids = appendUnique(firstTheater.related_event_ids, [domeEventId, openingEventId]);

const memberRows = [
  ['前田敦子', openingEventId, 'public first-day concert account; opening-song timeline echoes the 2005 theater debut', 'tokyo_dome_early_member_opening_and_1830m_memory'],
  ['高橋みなみ', openingEventId, 'public first-day concert account and opening-song timeline', 'tokyo_dome_early_member_opening_and_1830m_memory'],
  ['峯岸みなみ', openingEventId, 'publicly quoted in the contemporary account of the first-day milestone', 'tokyo_dome_early_member_opening_and_1830m_memory'],
  ['篠田麻里子', openingEventId, 'named in the contemporary account among the early members who reached the Dome', 'tokyo_dome_early_member_opening_and_1830m_memory'],
  ['前田敦子', nextGenerationEventId, 'named in a first-day song with next-generation members and a public encouragement reported by Nikkan Sports', 'tokyo_dome_senior_next_generation_stage'],
  ['島崎遥香', nextGenerationEventId, 'named by Nikkan Sports as a next-generation singer addressed in a public encouragement', 'tokyo_dome_senior_next_generation_stage'],
  ['前田敦子', tvEventId, 'named in the final-day live relay on the eve of her graduation', 'tokyo_dome_final_day_24hour_tv_public_moment'],
  ['大島優子', tvEventId, 'named in the final-day broadcast report for a public call and embrace', 'tokyo_dome_final_day_24hour_tv_public_moment'],
];
for (const [name, eventId, role, topic] of memberRows) {
  const person = picked[name];
  const event = events.find((row) => row.id === eventId);
  const row = {
    id: 'akb15-member-h117-' + name + '-' + topic,
    generation: Number(person.cohort.match(/\d+/)?.[0] ?? 0), cohort: person.cohort,
    member_id: person.id, member_name_ja: name, event_date: event.event_date.includes('/') ? '2012-08-24' : event.event_date,
    announcement_date: event.known_since, known_since: event.known_since,
    kind: event.kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, domeEventId],
    source_ids: event.source_ids, claim_ids: event.claim_ids,
    verification_status: 'verified_named_public_group_event_topic; one shared source-supported topic only; no continuous membership interval or private reaction inferred',
    content_sensitivity: 'public_career_and_group_activity; no private motive, private dialogue, or personal relationship inferred',
    member_year_counted: true,
    research_target_tier: (person.research_priority_groups ?? []).includes('historical_kami8') ? 'historical_kami8_8_topics' : Number(person.cohort.match(/\d+/)?.[0] ?? 0) >= 1 && Number(person.cohort.match(/\d+/)?.[0] ?? 0) <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
    participation_role: role,
    playability: 'research_only; a shared published group moment is not an implemented player encounter or evidence of a personal interaction',
    date_precision: 'The dated concert or broadcast is verified; member-level role is limited to the named contemporary report and does not establish an accession date or continuous interval.',
    scope_note: 'Count only the named public group topic once for this member-year. No inferred attendance at another show, player awareness, private emotion, or universal fan reaction.',
  };
  addExact(memberEvents, row, 'member event');
}

for (const name of ['篠田麻里子', '島崎遥香']) {
  const person = picked[name];
  if (!person.membership_years_verified.includes(2012)) person.membership_years_verified = [...person.membership_years_verified, 2012].sort((a, b) => a - b);
  const hasSlice = (person.membership_intervals_verified ?? []).some((row) => row.activity_presence_at === '2012-08-24' && row.source_ids?.includes('AKB15-S647'));
  if (!hasSlice) {
    person.source_ids = appendUnique(person.source_ids, ['AKB15-S647']);
    person.membership_intervals_verified = [...(person.membership_intervals_verified ?? []), {
      valid_from: null, valid_to: null, activity_presence_at: '2012-08-24',
      interval_type: 'one-date named Tokyo Dome performance/career-account presence; does not establish continuous AKB48 membership',
      source_ids: ['AKB15-S647'],
      verification_status: 'verified_contemporary_named_public_event_presence_on_one_date_only; no full-year interval inferred',
      scope: 'This dated presence records a named appearance or account at the 2012 Tokyo Dome concert only. Do not infer formal accession, activity on another date, or uninterrupted membership.',
    }];
    person.verification_status = (person.verification_status ?? '') + '; H117 adds a source-backed one-date Tokyo Dome activity slice for 2012-08-24; no continuous interval inferred';
  }
}

const matrixRow = {
  id: 'H117', subject: '2006東京ドーム願望線索至2012年「1830mの夢」、席種分流與媒體回看', year_range: '2006-2012',
  claim_ids: batchClaims.map((row) => row.id), claim_source: dataRoot + '/claims.json',
  research_status: 'Directly opened the official Tokyo Dome ticket microsite, official August 13 ticket notice, official first-day recap and HKT48 product archive, plus contemporary Nikkan Sports, Sponichi and ORICON reports. Connects an unattributed 2006 Team B applicant quote with the 2012 1,830m framing as a narrative echo only. Historical seat routes include a 480-yen audio-only option; first-day attendance was reported as about 48,000, while the outlets published different three-day projections before the last show. Adds named shared group-performance topics for only source-named members, with date-specific 2012 evidence for Shinoda and Shimazaki; no full roster reconstructed.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate 2006 applicant anecdote, 2012 announcement/ticket windows, each of the three live dates, the first-day team announcement/apology, the final-day 24-hour TV relay, and the December DVD release. A ticket route depends on documented eligibility/application, affordability, shifts, travel, identity rules and draw outcome; retain no-spend, no-application, missed leave, sound-only, delayed viewing and no-interest branches. Do not infer odds, ticket success, audience consensus, private feelings, or continuous member dates. Link source-supported first-day song memory to the 2005 theater opening and 2006 anonymous applicant quote as retrospective narrative echo, not causal memory. All content is research-only; no runtime/save/replay proof.',
  evidence: [
    ...batchSources.map((row) => dataRoot + '/sources.json#' + row.id),
    ...batchClaims.map((row) => dataRoot + '/claims.json#' + row.id),
    ...groupEvents.map((row) => dataRoot + '/events.json#' + row.id),
    ...memberRows.map(([name, eventId, role, topic]) => dataRoot + '/member-events.json#akb15-member-h117-' + name + '-' + topic),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-team-b-audition-progress-announcement',
    'data/research/2026-10-25-akb-milestones/events.json#akb-theater-opening',
    'docs/research/akb-2012-tokyo-dome-1830m-h117.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds seven sources, seven claims, six group-event rows, eight shared member-event rows and two new date-specific verified 2012 member-year slices. Historical events and player scenarios remain research-only; runtime, save, replay and browser were not modified or validated.',
};
addExact(matrix.rows, matrixRow, 'history matrix row');
matrix.date = '2026-10-27';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;

const reportPath = resolve(root, 'docs/research/akb-2012-tokyo-dome-1830m-h117.md');
const report = [
  '# 2006–2012：從東京ドーム願望到「1830mの夢」',
  '',
  '更新：2026-10-27。H117研究批次。本文把有來源的AKB48公開事件與虛構玩家處境分開；全部research-only，未接runtime、存檔或replay。',
  '',
  '## 一條跨六年半的公開時間線',
  '',
  '- 2006-11-17，AKB48官方部落格記錄Team B二次審查消息，作者轉述少數未具名應募者提到想看AKB48登上東京ドーム。這只是官方作者挑出的匿名例子，不是所有候選人或粉絲的共同願望，也無從知道這位應募者日後是否加入、入場或到場。',
  '- 2012-08-24至26，AKB48首次在東京ドーム舉行三日演出。官方網站列三天的開場時間、會員先行與一般票路。日刊スポーツ用「劇場到巨蛋1830米」串起2005-12-08劇場開幕與2012年首日；首日重新唱起「PARTYが始まるよ」。這是可見的回顧編排，不證明玩家或每位觀眾都記得2006年那名匿名應募者。',
  '- 8月13日官方一般售票公告列普通指定席6,800円與先着發售；另有キャンセル待ち抽選的指定席6,800円、死角席3,400円、音席480円。官方說音席在舞台後方，看不到成員、舞台或影像，只能聽聲音；抽中前還有申請、付款、交通、身份確認及同行者同步入場等條件。這是價格及可視性的差別，不是保證較平票路或成功入場。',
  '- 首日後官方回顧提到「PARTYが始まるよ」前奏引起作者回想，並對超過48,000人的場地作感謝；日刊スポーツ也報首日約48,000。日刊與スポニチ在8月25日、最後一天尚未舉行前，分別預估三日合計約145,000與144,000人；這些是預估，並非最終入場實績，差異未解。',
  '- 8月24日首日亦公布組閣。翌日官方回顧為演出結束前漏叫「渡辺」一事道歉，稱已在演後直接道歉；原文未寫全名或本人私人感受。夢想成真與組閣震動可以同晚並存，玩家亦可只記住其中一項或兩項都沒接觸。',
  '- 8月26日最終日，ORICON報道AKB48從東京ドーム向日本電視台「24時間テレビ35」作現場中繼，演出「Everyday、カチューシャ」及「ヘビーローテーション」。報道寫到翌日畢業的前田敦子、會場「大好き」呼聲，以及大島優子的公開回應；同篇把出演連到節目收集到的AKB歌曲請求。這是媒體記錄的現場公開場面，不是所有粉絲都同意的評價，也不證明海外或每戶都收看到。',
  '- HKT48官方唱片目錄列出2012-12-19發售的七碟特別版，包含三天六張演出碟及一張幕後／特典碟。錯過現場、當時未入坑或多年後才認識AKB的人，可能透過商品或後來回顧再接觸；目錄不代表玩家實際購買或看過。',
  '',
  '## 可轉成玩家生活的遭遇（仍未實裝）',
  '',
  '- **追過早期願望的人**：2006年已聽過東京ドーム願望的玩家，2012年可能把它接成長期回響；但當年的匿名候選人不是玩家本人，兩者不可合併。',
  '- **2012年才入坑的新飯**：可能從電視新聞、朋友轉述、歌曲、24小時電視或12月DVD才接觸這個節點，沒有「古參記憶」仍可形成自己的首次印象。',
  '- **學生、輪班者、遠方工作者、照顧家人的人**：先行申請窗口可能撞上上課或工作；抽中與否、可否請假、住宿交通及家庭預算各自改變選擇。票價只是入場的一部分成本。',
  '- **480円音席抉擇**：若玩家負擔得起票價與交通，可能覺得只聽現場聲音也值得；另一人可能寧願在家看電視、存錢、等DVD或完全不參加。不能把音席當成視覺演出或保證便宜的旅行方案。',
  '- **錯過開票／只看一部分**：有人趕上8月26日電視中繼，有人當晚工作只在翌日看到報道，也有人直到12月才知道三天演出。資料未建立各地收視、家中設備或海外播放權，需由人物背景及當時可用媒體另行驗證。',
  '- **名場面形成不同記憶**：玩家可記住「PARTYが始まるよ」重返巨蛋、前田敦子畢業前最後幾天、48,000人報道、組閣消息、一次官方道歉、或者只記得買票網站難開；沒有單一正確感受，也不靠花錢／熬夜／對成員私人愛意得分。',
  '',
  '## 成員與名冊界線',
  '',
  '只為日刊スポーツ直接點名、且已有canonical身份的成員共用已報道的團體題材：前田敦子、高橋みなみ、峯岸みなみ、篠田麻里子、島崎遥香及大島優子；按來源分場景，不推成六人全程同台。當中篠田麻里子與島崎遥香本批各補一個2012-08-24日期限定公開活動切片，不推加入日或連續在籍。另有渡辺麻友、SKE48松井珠理奈等名字出現在文章其他段落，但不因這次研究新造身份或把姊妹團履歷混進AKB期別。',
  '',
  '## 入庫和未解問題',
  '',
  'H117新增7個來源、7項主張、6個團體事件、8筆有來源共享的成員事件候選，並增加2個日期限定已核2012人年（篠田麻里子、島崎遥香）。完成時間線仍不是完整名冊或完整場次名單；售票中選率、實際座位分布、玩家當年知情與否、媒體在日本各地／海外的可及性、兩家媒體三日預估人數差異及最後實績均未解。',
  '',
  '2006匿名應募者與2012東京ドーム同名願望只做敘事連結，不聲稱因果或一人記憶連續。所有遭遇仍是研究草稿；沒有改runtime、存檔格式、replay，也沒有跑遊戲或browser驗收。',
  '',
  '## 來源',
  '',
  '- [AKB48官方東京ドーム歷史網站與票務資訊](https://www.akb48.co.jp/tokyodome/)',
  '- [AKB48官方8月13日一般售票公告](https://www.akb48.co.jp/news/detailpage/7794)',
  '- [AKB48官方「初日を終えて」](https://www.akb48.co.jp/news/detailpage/7932)',
  '- [日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20120825-1005909.html)',
  '- [スポニチ同期報道](https://www.sponichi.co.jp/entertainment/news/2012/08/25/kiji/K20120825003972440.html)',
  '- [ORICON：東京ドーム最終日與24時間テレビ中繼](https://www.oricon.co.jp/news/2016141/full/)',
  '- [HKT48官方影音商品目錄](https://www.hkt48.jp/discography/group/69)',
  '- [2006年Team B甄選官方部落格線索（既有資料）](https://ameblo.jp/akihabara48/entry-10020089958.html)',
].join('\n') + '\n';
if (existsSync(reportPath)) {
  if (readFileSync(reportPath, 'utf8') !== report) throw new Error('H117 report exists with different contents; inspect before changing');
} else writeFileSync(reportPath, report, 'utf8');

for (const [path, value] of [
  [dataRoot + '/sources.json', sources], [dataRoot + '/claims.json', claims], [dataRoot + '/events.json', events],
  [dataRoot + '/member-events.json', memberEvents],
  ['data/research/2026-10-25-member-chronology/staged-members.json', members],
  ['config/qa/history-interaction-matrix.json', matrix],
]) write(path, value);

console.log(JSON.stringify({ batch: 'H117', sources_added: batchSources.length, claims_added: batchClaims.length, group_events_added: groupEvents.length, member_event_rows_added: memberRows.length, new_verified_member_years: 2, totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_events: memberEvents.length }, matrix: matrix.counts }));
