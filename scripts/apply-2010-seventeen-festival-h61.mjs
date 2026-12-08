import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S427', title: 'AKB48 Official Blog：第14回 Seventeen 夏の学園祭2010預定時間、AKB48嘉賓名單與BS-TBS播出安排',
    url: 'https://ameblo.jp/akihabara48/entry-10622477619.html', published_at: null,
    publication_date_status: 'The page gives the scheduled August 18 stage time, venue, 16 AKB48 artist guests and a planned BS-TBS August 29 broadcast, but its original blog publication timestamp is not exposed in the inspected page.', retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_schedule_page_publication_date_unknown',
    observed_via: 'AKB48 Official Blog lists the 14th Seventeen Summer School Festival at Ryogoku Kokugikan on Wednesday August 18, stage 14:00–15:30; it names 16 AKB48 artist guests and says BS-TBS is scheduled to broadcast August 29 15:00–16:00. The page does not expose its original publication date, and a schedule does not prove individual attendance or completed television transmission.',
    content_sensitivity: 'public_event_advance_schedule_and_guest_roster', claims: ['AKB15-C407'],
  },
  {
    id: 'AKB15-S428', title: 'MANTANWEB：Seventeen夏の学園祭 AKB48國技館特別Live同期報道',
    url: 'https://mantan-web.jp/article/20100818dog00m200033000c.html', published_at: '2010-08-18',
    publication_date_status: 'Contemporaneous post-event MANTANWEB report dated 2010-08-18 17:07; the article body says the event occurred on the 17th.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_event_media_report_date_discrepancy',
    observed_via: 'MANTANWEB reports AKB48 members 大島優子 and 板野友美 among a 16-member group, performing three songs including 「ヘビーローテーション」 at the event. It calls the event date August 17, conflicting with the AKB Official Blog schedule and a separate post-event television-magazine report that say August 18. It characterizes the event as a Seventeen magazine reader-invitation event and describes about 3,000 junior/high-school-age female readers; this audience description is attributed to this report, not a universal fan demographic.',
    content_sensitivity: 'public_live_event_report_and_attributed_audience_description', claims: ['AKB15-C408', 'AKB15-C409'],
  },
  {
    id: 'AKB15-S429', title: 'WEBザテレビジョン：Seventeen夏の学園祭2010會後報道與AKB48曲目',
    url: 'https://thetv.jp/news/detail/16542/', published_at: '2010-08-22',
    publication_date_status: 'Contemporaneous WEBザテレビジョン article dated 2010-08-22 13:00; it says the event took place on August 18.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_event_media_report',
    observed_via: 'WEBザテレビジョン says the reader-invitation event was held August 18 and that AKB48 performed 「ポニーテールとシュシュ」「会いたかった」「ヘビーローテーション」. It describes Miss Seventeen 2010 selections separately; its roughly 5,500 figure concerns the model audition, not event ticket applications or attendance.',
    content_sensitivity: 'public_post_event_live_report_and_song_titles', claims: ['AKB15-C408'],
  },
  {
    id: 'AKB15-S430', title: 'Livedoor News：Seventeen夏の学園祭2010讀者招待規模與AKB演出',
    url: 'https://news.livedoor.com/article/detail/4953513/', published_at: '2010-08-18',
    publication_date_status: 'Contemporaneous Livedoor report published 2010-08-18 22:40; it says the event was held on the 18th.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_event_media_report',
    observed_via: 'Livedoor says the reader-invitation event was held August 18 at Ryogoku Kokugikan. It reports 1,500 invited groups / 3,000 people and more than 25,000 application letters (応募総数); it does not define eligibility or whether an application count maps to unique individuals. It also says AKB48 performed 「ヘビーローテーション」「ポニーテールとシュシュ」「会いたかった」 on the single’s release day, and attributes a public magazine comment to 渡辺麻友. Do not convert the published remark into player-directed dialogue.',
    content_sensitivity: 'public_event_report_and_reported_invitation_scale', claims: ['AKB15-C408', 'AKB15-C410', 'AKB15-C411'],
  },
  {
    id: 'AKB15-S431', title: 'ORICON NEWS：Seventeen夏の学園祭2010與AKB48特別Live',
    url: 'https://www.oricon.co.jp/news/79169/full/', published_at: '2010-08-18',
    publication_date_status: 'Contemporaneous ORICON report published 2010-08-18 18:40; it says the event was held on the 18th.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_event_media_report',
    observed_via: 'ORICON says the event was held August 18 at Ryogoku Kokugikan, describes about 3,000 junior/high-school students attending, and reports a three-song AKB48 special live including 「ヘビーローテーション」. Its 5,575 applicants are specifically the Miss Seventeen model audition applicants, not festival invitation applications.',
    content_sensitivity: 'public_event_report_and_audition_applicant_count', claims: ['AKB15-C408', 'AKB15-C410'],
  },
];

const claims = [
  {
    id: 'AKB15-C407',
    claim: 'AKB48 Official Blog所存的「第14回 Seventeen 夏の学園祭2010」頁列両国国技館、8月18日14:00–15:30，以及16名AKB48 artist guests；並預告BS-TBS於8月29日15:00–16:00播放。原始發文日期在現行頁面未顯示，故玩家即時可知日未知；名單是活動頁所列嘉賓，不單獨證明逐人成行，電視安排亦只作播出預告。',
    source_ids: ['AKB15-S427'], event_date: '2010-08-18', known_since: null,
    date_precision: 'The official schedule gives August 18 and 14:00–15:30; the page’s publication date is not visible. The scheduled television slot is August 29, with no completion log in this source.',
    verification_status: 'official_schedule_and_guest_roster; page_publication_date_and_individual_attendance_unknown',
    scope: 'Keep the listed artist guests as a public schedule roster. Do not infer each member attended, a player won an invitation, the invitation rules, or the BS-TBS programme actually aired. The MANTAN date discrepancy is recorded separately.',
  },
  {
    id: 'AKB15-C408',
    claim: '活動後的WEBザテレビジョン報道於2010-08-22稱活動在8月18日舉行，AKB48演唱「ポニーテールとシュシュ」「会いたかった」「ヘビーローテーション」三曲；MANTAN於2010-08-18的同期報道亦稱AKB48完成三曲演出，但正文把活動日期寫為8月17日。AKB官方活動頁排程及WEBザテレビジョン均寫8月18日，與MANTAN日期衝突；本研究保留兩種日期，不自行把其中一方判成筆誤。兩篇媒體報道的團體表演不能證明官方頁列出的每位成員都實際出場。',
    source_ids: ['AKB15-S428', 'AKB15-S429'], event_date: '2010-08-17/2010-08-18', known_since: '2010-08-18',
    date_precision: 'One contemporaneous report published Aug 18 says the event was Aug 17; official schedule and a second post-event report say Aug 18. Keep the discrepancy unresolved.',
    verification_status: 'group_live_performance_reported; calendar_day_conflict_between_contemporaneous_sources; individual_full_cast_not_crosswalked',
    scope: 'For a player-facing event, retain a disputed Aug 17/18 window unless a better primary event record resolves it. The named song set can be a later report-memory route; do not present a member quote as player dialogue or infer audience-wide reactions.',
  },
  {
    id: 'AKB15-C409',
    claim: 'MANTAN同期報道把「Seventeen夏の学園祭」描述為女性雜誌Seventeen的讀者招待活動，稱約3,000名女子中學生／高中生讀者受邀；這是媒體對該場讀者觀眾的描述，不代表所有AKB粉絲、所有觀眾或所有中學生，也沒有提供讀者応募規則、地域資格或入場抽選細則。WEBザテレビジョン另列約5,500名為Miss Seventeen模特兒選拔的候選人，不可誤讀成活動申請人數。',
    source_ids: ['AKB15-S428', 'AKB15-S429'], event_date: '2010-08-17/2010-08-18', known_since: '2010-08-18',
    date_precision: 'Audience description published in MANTAN’s 2010-08-18 report; the exact event date remains conflicted.',
    verification_status: 'contemporaneous_media_audience_description_and_reader_invitation_format; application_rules_unknown',
    scope: 'May inspire an optional school-peer or teen-magazine discovery route; do not lock the player by gender, age, school enrollment, magazine readership, or assume they could apply or win admission.',
  },
  {
    id: 'AKB15-C410',
    claim: '活動日以2010年8月18日作為目前證據較強的日期：AKB48官方活動頁列8月18日，WEBザテレビジョン、Livedoor及ORICON三篇同期報道亦寫18日；MANTAN同期報道則寫17日，矛盾照樣保留，不推定其原因。這是來源權衡後的最佳支持日期，不是主辦方已解釋差異。',
    source_ids: ['AKB15-S427', 'AKB15-S428', 'AKB15-S429', 'AKB15-S430', 'AKB15-S431'], event_date: '2010-08-18', known_since: '2010-08-18',
    date_precision: 'Official advance schedule plus three contemporaneous post-event reports say August 18; one contemporaneous MANTAN report says August 17. Use August 18 as best-supported, retain the conflict.',
    verification_status: 'best_supported_date_aug18_with_one_contemporaneous_conflict_preserved',
    scope: 'Use August 18 as the canonical event date for timeline sorting while exposing the MANTAN discrepancy in archival detail; do not label the conflicting report a typo or claim an organizer correction.',
  },
  {
    id: 'AKB15-C411',
    claim: 'Livedoor同期報道稱此Seventeen讀者招待活動招待1,500組／3,000名，応募總數超過25,000通。該來源沒有列出応募資格、每人／每戶可応募次數、抽選方式、費用或申請通數對應的獨立申請人數，所以不可由此計算個人中選率。',
    source_ids: ['AKB15-S430'], event_date: '2010-08-18', known_since: '2010-08-18',
    date_precision: 'Livedoor report published at 22:40 on the reported event day; the application period and application rules are not provided.',
    verification_status: 'contemporaneous_media_reported_invitation_and_application_scale; eligibility_and_unique_applicant_denominator_unknown',
    scope: 'Keep the counts attributed to Livedoor. They can establish reported scale only; do not infer a player’s odds, eligibility, application method, unique applicant count, or cost.',
  },
];

const event = {
  id: 'akb-2010-seventeen-summer-school-festival-ryogoku-live', generation: null,
  member_ids: ['akb-person:b264a34e48ed','akb-person:58aae5951bd8','akb-person:1cf17106cc30','akb-person:1a789dea6896','akb-person:e61474d7bdcf','akb-person:f86d201d8df6','akb-person:268d09987699','akb-person:6e30a19da54e','akb-person:893bd299b707','akb-person:d05fc2cc24fd','akb-person:b44351c409fd','akb-person:ecafea03dcdf','akb-person:4be98a066377','akb-person:4677fcfefb2e','akb-person:10c4d382c1d4','akb-candidate:g3-watanabe-mayu'],
  member_names_ja: ['秋元才加','板野友美','大島優子','仁藤萌乃','藤江れいな','松井咲子','峯岸みなみ','宮澤佐江','河西智美','柏木由紀','北原里英','小森美果','佐藤亜美菜','佐藤すみれ','宮崎美穂','渡辺麻友'],
  event_date: '2010-08-18', known_since: '2010-08-18', kind: 'seventeen_reader_invitation_festival_akb_group_live',
  source_ids: ['AKB15-S427','AKB15-S428','AKB15-S429','AKB15-S430','AKB15-S431'], claim_ids: ['AKB15-C407','AKB15-C408','AKB15-C409','AKB15-C410','AKB15-C411'],
  verification_status: 'best_supported_event_date_aug18_with_mantan_conflict_preserved; reader_invitation_scale_reported; individual_roster_attendance_unverified',
  actual_attendance: 'Group performance reported by contemporaneous media. Do not equate the 16-person official advance guest roster with individually confirmed performance attendance; individual fan attendance is never inferred.',
  playability: 'research_only; a fictional student may discover the event through a teen-magazine readership circle or later media recap, but invitation rules and admission odds are unknown; allow free discovery, no application, missed school/work timing, or later song discovery without asserting entry',
  scope_note: 'The official blog schedules Aug 18 14:00–15:30 and lists 16 AKB48 artist guests, but page publication date is not exposed. WEBザテレビジョン, Livedoor and ORICON say the event took place Aug 18; MANTAN, published Aug 18, says Aug 17. Use Aug 18 as best-supported while preserving the conflicting report without guessing why. Livedoor reports 1,500 invited groups / 3,000 invitees and more than 25,000 application letters; eligibility, method, unique applicants and odds are unknown. The roughly 5,500 figure in WEBザテレビジョン and ORICON concerns Miss Seventeen model auditions, not festival applications. The planned Aug 29 BS-TBS airing is not verified as completed.',
};

const broadcastEvent = {
  id: 'akb-2010-seventeen-festival-bstbs-broadcast-plan', generation: null, member_ids: [], member_names_ja: [],
  event_date: '2010-08-29', known_since: null, kind: 'planned_bstbs_event_recap_broadcast',
  source_ids: ['AKB15-S427'], claim_ids: ['AKB15-C407'],
  verification_status: 'official_blog_lists_scheduled_broadcast; original_post_date_and_actual_transmission_unknown',
  actual_attendance: 'not_applicable; no individual broadcast reception is inferred',
  playability: 'research_only; treat only as a published schedule when the source becomes available; local BS-TBS subscription, reception, household equipment and actual airing remain unverified',
  scope_note: 'The official blog says BS-TBS was scheduled for 2010-08-29 15:00–16:00. No actual broadcast log or local access evidence was found; do not turn this into a guaranteed recap or assume the event was viewable by every player.',
};

const roster = [
  ['秋元才加','akb-person:b264a34e48ed',2,'2期'],
  ['板野友美','akb-person:58aae5951bd8',1,'1期'],
  ['大島優子','akb-person:1cf17106cc30',2,'2期'],
  ['仁藤萌乃','akb-person:1a789dea6896',5,'5期'],
  ['藤江れいな','akb-person:e61474d7bdcf',4,'4期'],
  ['松井咲子','akb-person:f86d201d8df6',7,'7期'],
  ['峯岸みなみ','akb-person:268d09987699',1,'1期'],
  ['宮澤佐江','akb-person:6e30a19da54e',2,'2期'],
  ['河西智美','akb-person:893bd299b707',2,'2期'],
  ['柏木由紀','akb-person:d05fc2cc24fd',3,'3期'],
  ['北原里英','akb-person:b44351c409fd',5,'5期'],
  ['小森美果','akb-person:ecafea03dcdf',7,'7期'],
  ['佐藤亜美菜','akb-person:4be98a066377',4,'4期'],
  ['佐藤すみれ','akb-person:4677fcfefb2e',7,'7期'],
  ['宮崎美穂','akb-person:10c4d382c1d4',5,'5期'],
  ['渡辺麻友','akb-candidate:g3-watanabe-mayu',3,'3期'],
];
const priorityNames = new Set(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const memberEvents = roster.map(([name, memberId, generation, cohort]) => {
  const suffix = memberId.split(':')[1];
  const priority = priorityNames.has(name);
  return {
    id: `akb15-member-seventeen-festival-2010-${suffix}`,
    generation, cohort, member_id: memberId, member_name_ja: name,
    event_date: '2010-08-18', announcement_date: null, known_since: null,
    kind: 'officially_listed_seventeen_festival_artist_guest', participation_role: 'AKB48 artist guest listed on official event schedule; individual stage participation not independently cross-matched',
    topic_group: 'akb_2010_seventeen_summer_school_festival_and_group_live',
    related_event_id: event.id, related_event_ids: [event.id],
    source_ids: ['AKB15-S427'], claim_ids: ['AKB15-C407'],
    verification_status: 'official_schedule_names_guest; original_page_date_unknown_and_individual_performance_unverified',
    content_sensitivity: 'public_official_event_schedule_roster', member_year_counted: true,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; count one shared event-roster topic for this named member; never claim the member definitely appeared on stage or spoke to the player',
    date_precision: 'Use 2010-08-18 as the best-supported event date: the official schedule and three contemporaneous reports say the 18th; MANTAN says the 17th. Retain the conflict. The individual guest remains schedule-only.',
    scope_note: `Official AKB48 event page lists ${name} among its Seventeen festival artist guests. The best-supported event date is 2010-08-18, while MANTAN reports the 17th; preserve that discrepancy. This remains a schedule/roster fact, not individual attendance proof, and the original page publication date is unknown. Count only the shared event topic.`,
  };
});

const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
const eventPath = `${base}/events.json`;
const memberEventPath = `${base}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
write(eventPath, upsert(read(eventPath), [event, broadcastEvent]));
write(memberEventPath, upsert(read(memberEventPath), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H61',
  subject: '2010年Seventeen 夏の学園祭：中高生讀者招待、AKB48國技館Live與BS-TBS預告',
  year_range: '2010', claim_ids: claims.map((row) => row.id),
  research_status: 'Best-supported date is Aug 18: official schedule plus three contemporaneous reports say Aug 18, while MANTAN says Aug 17. Livedoor reports 1,500 invited groups / 3,000 invitees and over 25,000 application letters; eligibility and odds remain unknown. Individual roster attendance and planned BS-TBS transmission remain unverified.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '明示官方預定嘉賓名單不等於逐人成行。最佳支持日期為2010-08-18（官方預告、WEBザテレビジョン、Livedoor、ORICON），同時保留MANTAN寫17日，不推定筆誤或官方更正。Livedoor報告1,500組／3,000名及応募超過25,000通；不把通數當獨立申請人或換算中選率，資格、期間、方式、費用均unknown。中高生觀眾敘述需歸因同期報道，不推成所有粉絲／觀眾或玩家資格。AKB官方16人名單共用一個公開活動topic；個人實際出演未交叉確認。BS-TBS 8月29日只有預告，實際播出、地方收視及設備未知；約5,500是Miss Seventeen模特兒甄選數，不是活動応募。全部research-only，runtime未接入。',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json','docs/research/akb-2010-seventeen-summer-festival.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Student-magazine discovery is a fictional player route inspired by the event audience context; admission, individual lineup attendance, date disagreement and broadcast completion remain source-limited.',
}]);
matrix.counts = {
  ...matrix.counts,
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_upserted: sources.length, claims_upserted: claims.length, group_events_upserted: 2, member_candidates_upserted: memberEvents.length, matrix: matrix.counts }, null, 2));
