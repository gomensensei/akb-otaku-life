import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const participantNames = [
  '中村麻里子','篠田麻里子','柏木由紀','近野莉菜','平嶋夏海','峯岸みなみ','秋元才加','仲谷明香','野中美郷','奥真奈美',
  '仲俣汐里','河西智美','石田晴香','板野友美','片山陽加','鈴木まりや','田名部生来','佐藤夏希','菊地あやか','小森美果',
  '松井咲子','藤江れいな','高城亜樹','高橋みなみ','中塚智実','大島優子','指原莉乃','米沢瑠美','仲川遥香','増田有華',
  '渡辺麻友','前田亜美','大家志津香','多田愛佳','岩佐美咲','宮崎美穂','内田眞由美','小林香菜','永尾まりや','佐藤すみれ',
  '倉持明日香','小嶋陽菜','中田ちさと','梅田彩佳','宮澤佐江','松原夏海','佐藤亜美菜','北原里英','前田敦子','仁藤萌乃','小林茉里奈',
];
const alreadyCounted = new Set(['内田眞由美','石田晴香','小嶋陽菜']);
const expectedNewNames = participantNames.filter((name) => !alreadyCounted.has(name));
if (participantNames.length !== 51 || new Set(participantNames).size !== 51 || expectedNewNames.length !== 48) {
  throw new Error('H69 bracket extraction must keep 51 named identities, including the existing three result rows, and add 48 new rows.');
}

const sources = [
  {
    id: 'AKB15-S480', title: 'AKB48官方唱片目錄：DVD MAGAZINE VOL.05及51種隨機照片',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=194', published_at: null,
    publication_date_status: 'Official discography page records the DVD release date as 2010-12-25; its original publication timestamp is not displayed.',
    retrieved_at: '2026-10-26', source_level: 'A_official_discography_archive',
    observed_via: 'The official catalogue identifies DVD MAGAZINE VOL.05 as the complete two-disc record of the 2010-09-21 19th single janken tournament, lists a release date of 2010-12-25, a tax-exclusive base price of ¥4,753, and five random member-costume photographs drawn from 51 participant varieties. The page supports the official total and later archive product, not a complete named roster or any individual viewer purchase.',
    content_sensitivity: 'official_event_recording_product_metadata_and_random_goods', claims: ['AKB15-C466', 'AKB15-C468'],
  },
  {
    id: 'AKB15-S481', title: 'AKB48官方公告：DVD MAGAZINE VOL.05及「51のリアル」發售安排',
    url: 'https://www.akb48.co.jp/news/detailpage/5157', published_at: '2010-12-24',
    publication_date_status: 'Official news page is dated 2010-12-24 and gives the online/mobile and shop launch times.',
    retrieved_at: '2026-10-26', source_level: 'A_official_contemporaneous_product_notice',
    observed_via: 'The notice says web/mobile sales began at 21:00 on December 24 and AKB48 shops, including the nationwide shop network, were scheduled to begin at 10:00 on December 25. It lists the event DVD at ¥4,990 tax-inclusive, the block documentary products at ¥3,990 tax-inclusive each, and randomized five-photo inserts; the four documentary photo blocks are listed as 13, 12, 13, and 13 member slots. The notice does not name which individual belongs to which block or establish overseas availability, inventory, a buyer or photo odds.',
    content_sensitivity: 'official_product_access_schedule_and_random_merchandise_terms', claims: ['AKB15-C467'],
  },
  {
    id: 'AKB15-S482', title: 'AKB48＠メモリスト同期賽果轉錄：19th單曲猜拳大會逐場結果',
    url: 'https://akb48.blog.fc2.com/blog-entry-3782.html', published_at: '2010-09-22T19:44:00+09:00',
    publication_date_status: 'The page displays 2010-09-22 19:44; it is a fan-maintained contemporaneous event-results transcription, not an official roster.',
    retrieved_at: '2026-10-26', source_level: 'C_contemporaneous_fan_event_results_transcription',
    observed_via: 'The page records the event date, 17:30 start, 日本武道館, and match-by-match results across the first round, selection cutoff, final bracket and placing matches. Parsing its named result lines yields 51 unique member names, matching the official catalogue’s 51 participant photo varieties. The 片山陽加 first-round line also says the opponent withdrew but does not name the withdrawn slot; it is not treated as a 52nd participant. This remains a secondary transcription, not proof of any reader/player attendance. Member reactions and quoted remarks are excluded from this batch.',
    content_sensitivity: 'public_event_results_secondary_transcription; attributed member quotes not imported', claims: ['AKB15-C468'],
  },
  {
    id: 'AKB15-S483', title: '日刊スポーツ同期成員回顧：仲俣汐里通過AKB48 10期生徵選',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20130910-1186757.html', published_at: '2013-09-10T08:17:00+09:00',
    publication_date_status: 'Nikkansports article is dated 2013-09-10 08:17 and retrospectively reports her 2010 audition result.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_national_press_member_profile',
    observed_via: 'The article reports in its 2013 graduation profile that 仲俣汐里 passed the AKB48 10期生 audition in 2010. It supports a 10期 candidate path, not an exact accession day or a continuous membership interval; the 2010 tournament-day activity is separately sourced from the 2010-09-22 match-results report.',
    content_sensitivity: 'public_member_cohort_and_departure_metadata', claims: ['AKB15-C469'],
  },
  {
    id: 'AKB15-S484', title: 'ORICON同期報道：第19張單曲猜拳選拔公布與小野恵令奈退出抽籤',
    url: 'https://www.oricon.co.jp/news/78052/full/', published_at: '2010-07-11T22:55:00+09:00',
    publication_date_status: 'ORICON article dated 2010-07-11 22:55 JST; reports that day’s concert announcement and lottery.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_major_entertainment_press',
    observed_via: 'The article reports that the 19th single’s 16-member selection would be decided by a September tournament, describing 48 team members and four research students as the 52-person pool at the announcement. It says 小野恵令奈 withdrew from the drawing during the lottery and later announced she would graduate that summer. It does not establish a private motive for withdrawing; the article reports the public sequence only.',
    content_sensitivity: 'public_selection_announcement_and_member_departure_announcement', claims: ['AKB15-C470'],
  },
];

const claims = [
  {
    id: 'AKB15-C466', claim: 'AKB48官方唱片目錄將DVD MAGAZINE VOL.05列為2010-12-25發售的兩碟猜拳大會完整紀錄，標示本體價格4,753円（未稅），並說明隨機封入五張成員衣裝生寫真，種類來自51名參賽成員。這證明有事後付費回看商品及官方51種照片池，不代表每位參賽者出席、玩家購買或照片抽中機率。',
    source_ids: ['AKB15-S480'], event_date: '2010-09-21/2010-12-25', known_since: '2010-12-25',
    date_precision: 'The official catalogue shows the event date and release date; the page’s original publication time is unknown.',
    verification_status: 'verified_official_catalogue_full_event_recording_and_51_photo_variants; individual_roster_and_purchase_unknown',
    scope: 'The DVD is an optional later viewing route. Free press reports and other media remain separate; do not make a purchase a condition for fandom or historical awareness.',
  },
  {
    id: 'AKB15-C467', claim: 'AKB48官方2010-12-24公告列DVD MAGAZINE VOL.05網絡／手機販售21:00開始，AKB48 SHOP（含全國店舖展開）預定12月25日10:00開始；大會本篇DVD含稅4,990円，「51のリアル」各區塊商品含稅各3,990円，另有隨機五張照片。公告按A至D區列13、12、13、13個名額，但未在公告正文列出各區成員姓名；商品與海外供應、現貨、隨機照片分布機率均未知。',
    source_ids: ['AKB15-S481'], event_date: '2010-12-24/2010-12-25', known_since: '2010-12-24',
    date_precision: 'Official announcement is dated 2010-12-24; stated launch times are scheduled sales starts.',
    verification_status: 'verified_official_product_prices_release_schedule_and_block_counts; block_member_mapping_stock_overseas_access_and_random_odds_unknown',
    scope: 'Price affects only the optional product route. Keep free reporting, delay, skip, and no-purchase outcomes valid.',
  },
  {
    id: 'AKB15-C468', claim: 'AKB48＠メモリスト於2010-09-22刊出的逐場賽果頁，記錄2010-09-21日本武道館比賽並可辨認51個不同參賽成員姓名，與AKB48官方目錄所列51名參賽者照片變體相符。片山陽加首輪一行另記一個對手辭退的空位但未具名；來源不能證明該退賽空位是額外的第52名參賽者，因此只保留為未識別的退賽欄位，不另造人物。只把逐場表列出的51個具名者掛到同一年度猜拳topic；不把報道當作玩家到場或所有觀眾知悉證據。',
    source_ids: ['AKB15-S480', 'AKB15-S482'], event_date: '2010-09-21', known_since: '2010-09-22',
    date_precision: 'The event is dated 2010-09-21; the secondary table is displayed as published 2010-09-22 at 19:44 JST.',
    verification_status: 'secondary_contemporaneous_bracket_transcription_names_51; official_product_says_51; unnamed_withdrawn_opponent_slot_not_counted_as_an_extra_person',
    scope: 'This is one shared topic per member-year. Match outcomes are not translated into invented private emotions or member-player relationships.',
  },
  {
    id: 'AKB15-C469', claim: '日刊スポーツ2013-09-10的仲俣汐里畢業報道回顧她於2010年通過AKB48 10期生徵選。這只支持10期候選身份及年份；正式加入日、連續在籍區間維持未知。2010-09-21猜拳賽的公開活動切片另由翌日逐場賽果轉錄支持。',
    source_ids: ['AKB15-S483'], event_date: '2010', known_since: '2013-09-10',
    date_precision: 'The source gives the audition year 2010, not a day; publication is 2013-09-10 08:17 JST.',
    verification_status: 'contemporaneous_retrospective_press_supports_10th_generation_and_2010_audition_year; accession_day_and_interval_unknown',
    scope: 'Do not backdate the 2013 publication as 2010 player knowledge or infer a continuous member interval.',
  },
  {
    id: 'AKB15-C470', claim: 'ORICON於2010-07-11報道，第19張單曲選拔將由9月猜拳大會決定，當日公布參賽範圍時描述Team A、K、B成員48人加研究生4人；公開抽籤途中小野恵令奈退出抽選，其後宣布當年夏季畢業。這只記錄媒體報道的公開順序；不推測她的私人動機，也不把預定52人等同最後出賽名單。',
    source_ids: ['AKB15-S484'], event_date: '2010-07-11', known_since: '2010-07-11',
    date_precision: 'Contemporaneous ORICON article dated 2010-07-11 22:55 JST.',
    verification_status: 'verified_contemporaneous_press_report_of_selection_plan_and_ono_public_draw_withdrawal_then_graduation_announcement; private_motive_unknown',
    scope: 'This is one shared member-year topic for Ono’s public withdrawal and announcement sequence; do not describe it as a private conversation or infer why she declined.',
  },
];

const addedNakamata = {
  id: 'akb-candidate:g10-nakamata-shiori', name_ja: '仲俣汐里', cohort: '10期',
  source_ids: ['AKB15-S482', 'AKB15-S483'],
  verification_status: 'A contemporaneous 2013 Nikkansports profile retrospectively says she passed the 10期 audition in 2010; the 2010-09-22 contemporaneous fan bracket report names her in tournament results on 2010-09-21. Formal accession day and continuous interval remain unresolved.',
  joined_at: null, last_enrolled_at: null, content_sensitivity: 'public_member_activity_metadata',
  membership_years_verified: [2010],
  membership_intervals_verified: [{
    valid_from: null, valid_to: null, activity_presence_at: '2010-09-21',
    interval_type: 'date-specific janken tournament activity named by a contemporaneous results transcription; cohort label separately supported by a later press profile; not a formal accession or continuous interval',
    source_ids: ['AKB15-S482', 'AKB15-S483'],
    verification_status: 'verified_date_specific_public_tournament_result_and_retrospective_10th_generation_label; formal_interval_unknown',
  }],
  next_action: 'Find an official contemporaneous 10期 announcement; keep her one-day 2010 slice and unknown formal interval until accession evidence is found.',
};
let discoveries = read(`${base}/member-discoveries.json`);
discoveries = upsert(discoveries, [addedNakamata]);
write(`${base}/member-discoveries.json`, discoveries);

const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const people = new Map([...staged, ...discoveries].map((row) => [row.name_ja, row]));
const getMember = (name) => {
  const person = people.get(name);
  if (!person?.id || !person.cohort) throw new Error(`No shared identity/candidate record for ${name}`);
  const generation = Number.parseFloat(person.cohort);
  return { id: person.id, cohort: person.cohort, generation: Number.isFinite(generation) ? generation : null, source: person };
};
const priorityNames = new Set(['前田敦子','大島優子','篠田麻里子','渡辺麻友','高橋みなみ','小嶋陽菜','板野友美','柏木由紀']);
const topicGroup = 'akb_2010_19th_single_janken_tournament_and_selection';
const memberRows = [];
for (const name of expectedNewNames) {
  const person = getMember(name);
  const suffix = person.id.split(':').at(-1);
  const tier = priorityNames.has(name) ? 'historical_kami8_priority_8_topics' : person.generation >= 1 && person.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics';
  memberRows.push({
    id: `akb15-member-janken-fullbracket-2010-09-21-${suffix}`,
    generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: name,
    event_date: '2010-09-21', announcement_date: '2010-09-21', known_since: '2010-09-22',
    kind: 'janken_tournament_member_named_in_contemporaneous_full_bracket_report',
    participation_role: name === '片山陽加' ? 'named_tournament_participant_with_unidentified_withdrawn_first_round_opponent' : 'named_tournament_participant_in_secondary_match_results_transcription',
    topic_group: topicGroup,
    related_event_id: 'akb-2010-19th-single-janken-tournament-results',
    related_event_ids: ['akb-2010-19th-single-janken-tournament-results'],
    source_ids: ['AKB15-S480', 'AKB15-S482', ...(name === '仲俣汐里' ? ['AKB15-S483'] : [])],
    claim_ids: ['AKB15-C468', ...(name === '仲俣汐里' ? ['AKB15-C469'] : [])],
    verification_status: 'contemporaneous_secondary_match_results_transcription_names_member; official_catalogue_supports_51_participant_photo_variants; unnamed withdrawn bracket slot is not counted as an extra person; no player attendance or private response inferred',
    content_sensitivity: 'public_tournament_result', member_year_counted: true, research_target_tier: tier,
    playability: 'research_only; player may see same-day coverage, learn the named result later, rely on other media, or miss it; no purchase or private member reaction is required',
    date_precision: 'The tournament occurred 2010-09-21; this named result transcription became available 2010-09-22. The 51 named identities match the official product total; an additional withdrawn bracket slot has no name and is not treated as a separate participant.',
    scope_note: 'One shared 2010 tournament topic only. This is a secondary named-results row and does not prove player attendance. No special rank or outcome is assigned here unless another cited row explicitly documents it.',
  });
}
memberRows.push({
  id: 'akb15-member-janken-2010-ono-draw-withdrawal-d97b20b602bd',
  generation: 2, cohort: '2期', member_id: 'akb-person:d97b20b602bd', member_name_ja: '小野恵令奈',
  event_date: '2010-07-11', announcement_date: '2010-07-11', known_since: '2010-07-11',
  kind: 'janken_selection_draw_withdrawal_and_graduation_announcement',
  participation_role: 'withdrew_from_public_lottery; later announced summer graduation in the same reported concert sequence',
  topic_group: 'akb_2010_19th_single_janken_announcement_and_ono_withdrawal',
  related_event_id: 'akb-2010-19th-single-janken-selection-announcement-and-ono-withdrawal',
  related_event_ids: ['akb-2010-19th-single-janken-selection-announcement-and-ono-withdrawal'],
  source_ids: ['AKB15-S484'], claim_ids: ['AKB15-C470'],
  verification_status: 'contemporaneous_press_reports public draw withdrawal and later graduation announcement; private motive unknown',
  content_sensitivity: 'public_member_activity_and_departure_announcement', member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; player may encounter the public announcement, learn it later, or miss it; no private cause is invented',
  date_precision: 'ORICON report dated 2010-07-11 22:55 JST describes the same-day public event sequence.',
  scope_note: 'Count the announced withdrawal/graduation news as one shared member-year topic. Do not infer a private reason or treat the scheduled September event as her attendance.',
});

let memberEvents = read(`${base}/member-events.json`);
const topNames = alreadyCounted;
memberEvents = memberEvents.map((row) => topNames.has(row.member_name_ja) && row.topic_group === topicGroup
  ? { ...row, source_ids: [...new Set([...row.source_ids, 'AKB15-S482', 'AKB15-S480'])], claim_ids: [...new Set([...row.claim_ids, 'AKB15-C468'])], scope_note: row.scope_note.includes('The full bracket transcription separately lists this member') ? row.scope_note : `${row.scope_note} The full bracket transcription separately lists this member; it also records one withdrawn bracket slot without naming the withdrawn person.` }
  : row);
memberEvents = upsert(memberEvents, memberRows);
write(`${base}/member-events.json`, memberEvents);

const presenceNames = new Set(participantNames);
const tournamentPresence = {
  valid_from: null, valid_to: null, activity_presence_at: '2010-09-21',
  interval_type: 'date-specific named tournament participant in contemporaneous results transcription; does not establish formal accession or a continuous interval',
  source_ids: ['AKB15-S480', 'AKB15-S482'],
  verification_status: 'verified named public tournament participation on one date only; formal accession and continuous membership interval remain unknown',
};
const mergeDatePresence = (rows = []) => {
  const current = rows.find((row) => row.activity_presence_at === tournamentPresence.activity_presence_at);
  if (!current) return [...rows, tournamentPresence];
  return rows.map((row) => row === current ? {
    ...row,
    source_ids: [...new Set([...(row.source_ids ?? []), ...tournamentPresence.source_ids])],
    verification_status: [...new Set([...(row.verification_status ?? '').split('; ').filter(Boolean), tournamentPresence.verification_status])].join('; '),
  } : row);
};
const stagedMembersPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const stagedMembers = read(stagedMembersPath).map((person) => {
  if (!presenceNames.has(person.name_ja)) return person;
  const next = {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), ...tournamentPresence.source_ids])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
    membership_intervals_verified: mergeDatePresence(person.membership_intervals_verified),
  };
  if (Array.isArray(person.cohort_memberships)) next.cohort_memberships = person.cohort_memberships.map((path) => path.cohort_label === person.cohort ? {
    ...path,
    source_ids: [...new Set([...(path.source_ids ?? []), ...tournamentPresence.source_ids])],
    membership_years_verified: [...new Set([...(path.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
    membership_intervals_verified: mergeDatePresence(path.membership_intervals_verified),
  } : path);
  return next;
});
write(stagedMembersPath, stagedMembers);
const discoveriesPath = `${base}/member-discoveries.json`;
const refreshedDiscoveries = read(discoveriesPath).map((person) => {
  if (!presenceNames.has(person.name_ja)) return person;
  const next = {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), ...tournamentPresence.source_ids])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
    membership_intervals_verified: mergeDatePresence(person.membership_intervals_verified),
  };
  if (Array.isArray(person.cohort_memberships)) next.cohort_memberships = person.cohort_memberships.map((path) => path.cohort_label === person.cohort ? {
    ...path,
    source_ids: [...new Set([...(path.source_ids ?? []), ...tournamentPresence.source_ids])],
    membership_years_verified: [...new Set([...(path.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
    membership_intervals_verified: mergeDatePresence(path.membership_intervals_verified),
  } : path);
  return next;
});
write(discoveriesPath, refreshedDiscoveries);

const groupEvents = [
  {
    id: 'akb-2010-19th-single-janken-full-bracket-results', generation: null,
    member_ids: participantNames.map((name) => getMember(name).id), member_names_ja: participantNames,
    event_date: '2010-09-21', known_since: '2010-09-22', kind: 'janken_tournament_full_bracket_named_results_transcription',
    source_ids: ['AKB15-S480', 'AKB15-S482'], claim_ids: ['AKB15-C468'],
    verification_status: 'Contemporaneous secondary match-results table lists 51 unique names, matching the official 51 participant-photo variants; one opponent withdrawal is unnamed and not counted as an additional person.',
    actual_attendance: 'The table records the tournament results. It does not establish any player attendance, full participant attendance beyond the 51 named records, or an identity for the unnamed withdrawn slot.',
    playability: 'research_only; a player may read results, hear a recap, encounter the later DVD, or miss the event; no purchase or attendance is implied.',
    scope_note: 'One group event with one annual topic per named member. The match-result transcription is secondary; it does not supply all individual emotions or private fan interactions.',
  },
  {
    id: 'akb-2010-19th-single-janken-selection-announcement-and-ono-withdrawal', generation: null,
    member_ids: ['akb-person:d97b20b602bd'], member_names_ja: ['小野恵令奈'],
    event_date: '2010-07-11', known_since: '2010-07-11', kind: 'janken_selection_announced_and_ono_withdrew_from_public_draw',
    source_ids: ['AKB15-S484'], claim_ids: ['AKB15-C470'],
    verification_status: 'Contemporaneous ORICON report describes the selection plan, Ono withdrawing from the public lottery, and her subsequent summer graduation announcement; private reason not inferred.',
    actual_attendance: 'The source reports her presence at the concert lottery and public announcement sequence; it does not establish a private motive.',
    playability: 'research_only; a player may hear the announcement through media, learn it later or miss it; not connected to runtime or saves.',
    scope_note: 'Keep the initial 52-person pool, Ono’s withdrawal from the draw, and the later 51-photo event product count as different facts. Do not project her into the September competition or infer why she withdrew.',
  },
  {
    id: 'akb-2010-janken-dvd-and-51-real-release', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-12-24/2010-12-25', known_since: '2010-12-24',
    kind: 'official_tournament_dvd_and_51_real_documentary_release',
    source_ids: ['AKB15-S480', 'AKB15-S481'], claim_ids: ['AKB15-C466', 'AKB15-C467'],
    verification_status: 'Official catalogue and notice establish two later recap products, sales windows, prices, block counts and randomized bonus terms; individual buyer access unknown.',
    actual_attendance: 'The official release is a later recorded recap of the 2010-09-21 event; no player purchase, viewing, photo result, local stock or overseas access is established.',
    playability: 'research_only; optional paid catch-up and free/other-media paths are design inputs only, not connected to runtime or saves.',
    scope_note: 'A player may read available free reports, postpone, skip, or consider a DVD/documentary block only if the price fits their own budget and access. Do not treat purchase as fan commitment, infer block-to-member mapping absent the list, or invent randomized-photo odds.',
  },
];

const allSources = upsert(read(`${base}/sources.json`), sources);
const allClaims = upsert(read(`${base}/claims.json`), claims);
const allEvents = upsert(read(`${base}/events.json`), groupEvents);
write(`${base}/sources.json`, allSources);
write(`${base}/claims.json`, allClaims);
write(`${base}/events.json`, allEvents);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H69', subject: '2010年第1回選拔猜拳大會完整逐場轉錄與DVD／「51のリアル」後看路徑', year_range: '2010',
  claim_ids: ['AKB15-C466', 'AKB15-C467', 'AKB15-C468', 'AKB15-C469', 'AKB15-C470'],
  research_status: 'Official catalog and sales notice verify the full-event DVD, 51 photo variants, prices and access schedule. A contemporaneous secondary match table identifies the same 51 named participants; its note about one withdrawn opponent is an unnamed bracket slot and is not counted as a 52nd person. ORICON also reports the earlier 52-person announcement pool and 小野恵令奈’s withdrawal from the public draw before the event. 仲俣汐里 is added as a 10期 source-discovered candidate with only a dated 2010-09-21 activity slice.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把猜拳大會視為同一共享topic，不把同一位參賽者每場比賽拆成多個年度題材。逐場轉錄列出的51名可追姓名與官方照片池數量吻合；片山陽加一回合的退賽對手只有空位紀錄，沒有證據是額外參賽者，因此不另造身份。小野恵令奈於7月公開抽籤退出及宣布畢業是另一個日期topic，不能把她放進9月參賽者名冊或推私人動機。事後DVD（4,990円含稅）及各區塊「51のリアル」（每組3,990円含稅）是有價回看路線，附隨機照片並有A–D區塊13／12／13／13個名額，不能推照片機率或未列出來的成員區塊對應。玩家可以閱讀免費報道、延後、略過或按個人預算買回看，購買不等於粉絲深度。全部research-only，未接runtime。',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, `${base}/member-discoveries.json`, 'docs/research/akb-2010-janken-full-bracket-and-dvd-catchup.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Official sources verify the later DVD and 51-photo product total; the secondary bracket names the same 51 participants and separately notes an unnamed withdrawn slot that is not counted as another entrant. Price, overseas access, inventory, individual purchases and random-photo odds are not inferred.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_added: 5, claims_added: 5, group_events_added: 3, named_participants_in_bracket: 51, date_specific_participant_presence_slices: 51, existing_top_three_relinked: 3, member_candidates_added: memberRows.length, new_source_discovery: addedNakamata.id, unnamed_withdrawn_slot_not_counted_as_extra_member: true, history_matrix_rows: matrix.rows.length }, null, 2));
