import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S472', title: 'Walkerplus同期報道：AKB48研究生10人がKaspersky新製品発表会に登場',
    url: 'https://www.walkerplus.com/article/16924/', published_at: '2010-09-07',
    publication_date_status: 'Contemporaneous Tokyo Walker article dated 2010-09-07, describing the same-day product press event and naming all ten research students.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_entertainment_press',
    observed_via: 'The report names 大場美奈、島田晴香、竹内美宥、永尾まりや、森杏奈、横山由依、阿部マリア、市川美織、加藤玲奈、金沢有希 as AKB48 research students appearing at the Kaspersky Internet Security 2011 product announcement. It describes this as their first corporate-promotion appearance, says the promotional site was planned to open on September 28, and attributes to 秋元康 a public explanation that featuring lesser-known research students invited attention to who might become a future star. These are press-event and campaign facts, not evidence of every fan seeing it or of the members’ private feelings.',
    content_sensitivity: 'named_public_member_appearance_and_attributed_producer_press_comment', claims: ['AKB15-C458', 'AKB15-C459', 'AKB15-C460'],
  },
  {
    id: 'AKB15-S473', title: 'MANTANWEB同期報道：青山ダイヤモンドホール発表會與研究生10人',
    url: 'https://mantan-web.jp/article/20100907dog00m200016000c.html', published_at: '2010-09-07',
    publication_date_status: 'Contemporaneous Mainichi Digital/MANTANWEB report dated 2010-09-07; names participants and venue.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_major_entertainment_press',
    observed_via: 'The report places the launch at Aoyama Diamond Hall in Minato, Tokyo, names the ten AKB48 research students, and says the promotion used the theme 「カスペルスキーでAKB48を解放せよ！！」. It says the campaign site would feature the ten as researchers until September 28 and then introduce a popular AKB48 member as institute director. Scheduled material does not establish completed site work or individual viewer access.',
    content_sensitivity: 'public_press_event_location_and_campaign_schedule', claims: ['AKB15-C458', 'AKB15-C460'],
  },
  {
    id: 'AKB15-S474', title: 'WEBザテレビジョン同期報道：研究生企業廣告初起用與網站提示',
    url: 'https://thetv.jp/news/detail/16963/', published_at: '2010-09-09',
    publication_date_status: 'Contemporaneous report dated 2010-09-09, recounting the September 7 launch event.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_broadcast_entertainment_press',
    observed_via: 'The report calls this the ten research students’ first corporate-advertising appointment. It describes the planned web project as offering security information from the students’ perspective, says hints would appear before the secret director was named on September 28, and records public remarks at the launch. Its individual image captions are not treated as facts about private personality.',
    content_sensitivity: 'public_campaign_description_and_attributed_press_remarks', claims: ['AKB15-C458', 'AKB15-C460'],
  },
  {
    id: 'AKB15-S475', title: '週刊BCN同期產業報道：研究所網站計劃提供用戶問卷與產品講座',
    url: 'https://www.weeklybcn.com/journal/distribution/detail/20100924_56184.html', published_at: '2010-09-24',
    publication_date_status: 'Contemporaneous technology-industry article dated 2010-09-24 and labelled as appearing in the September 20 issue.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_technology_industry_press',
    observed_via: 'The article describes a planned special website for the ten research students to offer user surveys about security and lessons about the new product, quoting the company marketing executive on communicating cybercrime countermeasures from their perspective. The article predates the scheduled September 28 opening; it does not verify which member authored or completed a post, survey, or lesson.',
    content_sensitivity: 'planned_group_digital_content_and_industry_source_attribution', claims: ['AKB15-C461'],
  },
  {
    id: 'AKB15-S476', title: 'ORICON同期報道：前田敦子任AKB48カスペルスキー研究所初代所長',
    url: 'https://www.oricon.co.jp/news/80492/', published_at: '2010-09-28',
    publication_date_status: 'Contemporaneous ORICON report dated 2010-09-28; reports project start and commercial release that day.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_major_entertainment_press',
    observed_via: 'ORICON reports that the 「AKB48カスペルスキー研究所」 project began in earnest on September 28, that 前田敦子 became its first director, and that a television commercial featuring her began airing that day. This confirms a public commercial role and broadcast start, not that every household saw the advertisement or that she interacted privately with fans.',
    content_sensitivity: 'public_commercial_appointment_and_advertising_schedule', claims: ['AKB15-C463'],
  },
  {
    id: 'AKB15-S477', title: 'ITmedia同期產品報道：Kaspersky 2011日本發售日期及價格',
    url: 'https://www.itmedia.co.jp/enterprise/articles/1009/07/news077.html', published_at: '2010-09-07',
    publication_date_status: 'Contemporaneous ITmedia technology report dated 2010-09-07, giving Japan release plans and prices.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_technology_press',
    observed_via: 'The report says Kaspersky Internet Security 2011 and Kaspersky Anti-Virus 2011 were announced for September 17 sales. It lists the former package at ¥7,140 and download edition at ¥6,279, and the latter download edition at ¥4,400. Those are separate security-software products, not AKB fan-event fees or required campaign access; prices alone do not establish household purchase or affordability.',
    content_sensitivity: 'historical_software_price_and_product_release_context', claims: ['AKB15-C462'],
  },
  {
    id: 'AKB15-S478', title: 'AKB48＠メモリスト同期公演記錄：2010年1月研究生名單索引片段',
    url: 'https://akb48.blog.fc2.com/blog-entry-2963.html', published_at: '2010-01-18',
    publication_date_status: 'Search-index excerpt identifies a report dated 2010-01-18 about the January 16 research-student performance; direct page fetch returned HTTP 403 on 2026-10-26.',
    retrieved_at: '2026-10-26', source_level: 'C_contemporaneous_fan_performance_report_index_only',
    observed_via: 'The indexed excerpt labels a named list as 9期生 and includes 森杏奈. Because the article body could not be retrieved, use this only to retain 森杏奈 as a provisional 9期 identity candidate requiring source review; it does not establish an official accession date, continuous active interval, or roster completeness. Her September 7, 2010 public campaign appearance is independently named by contemporaneous press.',
    content_sensitivity: 'candidate_generation_identity_with_direct_retrieval_limit', claims: ['AKB15-C464'],
  },
  {
    id: 'AKB15-S479', title: 'MANTANWEB 2011年追蹤報道：研究所進行Android安全意識網上調查',
    url: 'https://mantan-web.jp/article/20110810dog00m200076000c.html', published_at: '2011-08-11',
    publication_date_status: 'Later MANTANWEB report dated 2011-08-11; it describes an online survey conducted in June 2011.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_followup_press_report',
    observed_via: 'The report says an internet survey in June 2011 included 40,000 Japanese respondents aged 10–60 and compared self-reported Android-virus-security answers by preference among AKB48, Korean stars, and actor 向井理. It reports differences on four questions but provides no full questionnaire, sampling frame, subgroup sizes, or causal analysis. It also describes the site as supplying security content through ten AKB research students and first director 前田敦子. Do not generalize the result to all fans or claim the campaign caused awareness.',
    content_sensitivity: 'later_online_survey_with_sampling_and_causal_limits', claims: ['AKB15-C465'],
  },
];

const claims = [
  {
    id: 'AKB15-C458', claim: '2010-09-07的Kaspersky Internet Security 2011發表活動公開了十名AKB48研究生：大場美奈、島田晴香、竹内美宥、永尾まりや、森杏奈、横山由依、阿部マリア、市川美織、加藤玲奈、金沢有希。同期報道稱這是研究生首次參與企業宣傳；這只證明具名公開出席及宣傳任用，不推所有粉絲看見、對成員作出相同評價或每人各有獨立發言。',
    source_ids: ['AKB15-S472', 'AKB15-S473', 'AKB15-S474'], event_date: '2010-09-07', known_since: '2010-09-07', date_precision: 'Three contemporaneous reports identify the date and ten named research-student participants.',
    verification_status: 'verified_named_public_campaign_appearance; individual_fan_exposure_and_private_response_unknown',
    scope: 'A player may first notice a research student through a corporate technology campaign, follow one name, remain interested only in the product, or ignore it. Do not force a new oshi or turn the sponsor role into an official AKB48 research department.',
  },
  {
    id: 'AKB15-C459', claim: 'Walkerplus同期報道將秋元康對安排研究生參與此宣傳的公開說明歸因於「讓人留意下一位可能成為明星的人」；這是製作人接受媒體採訪時說明宣傳構想，不是對研究生未來成功的預測，也不證明飯圈普遍反應。',
    source_ids: ['AKB15-S472'], event_date: '2010-09-07', known_since: '2010-09-07', date_precision: 'Attributed remark appears in a same-day report of the September 7 product announcement.',
    verification_status: 'contemporaneous_press_attribution; exact_audio_or_official_transcript_not_reviewed',
    scope: 'May motivate an optional “notice a still-unknown performer” memory; the game must not label the player prescient or imply the later career was inevitable.',
  },
  {
    id: 'AKB15-C460', claim: '9月7日及9月9日同期報道預告「AKB48カスペルスキー研究所」將於9月28日開始，先讓十名研究生擔任研究員並以網站提示引出所長身份；9月28日才有ORICON報道確認前田敦子任初代所長及電視廣告開始。公告與實際公開日分開保存。',
    source_ids: ['AKB15-S472', 'AKB15-S473', 'AKB15-S474', 'AKB15-S476'], event_date: '2010-09-07/2010-09-28', known_since: '2010-09-07', date_precision: 'The plan was announced September 7; September 28 project start and director identity were separately reported on September 28.',
    verification_status: 'verified_announcement_then_reported_campaign_start_and_named_director; individual_web_access_unknown',
    scope: 'A news-aware player can wait for the September 28 reveal, guess from public hints, or miss the reveal and encounter it later. Do not grant an early answer before its publication date.',
  },
  {
    id: 'AKB15-C461', claim: '週刊BCN於2010-09-24描述即將開放的特設網站計劃提供用戶安全問卷及新產品講座，並引述企業營銷主管說明由研究生視角傳達網絡犯罪對策。這篇報道早於預定9月28日開站，沒有核實任何具名成員實際撰寫或完成了哪篇內容。',
    source_ids: ['AKB15-S475'], event_date: '2010-09-24/2010-09-28', known_since: '2010-09-24', date_precision: 'A September 24 technology-industry report describes activities planned for a September 28 campaign opening.',
    verification_status: 'planned_group_website_content; individual_posts_and_completion_not_verified',
    scope: 'Keep member-specific lesson or survey participation scheduled-only. A future realization can be added only with dated archived content; do not convert the planned mechanism into ten separate completed biographies.',
  },
  {
    id: 'AKB15-C462', claim: 'ITmedia同期報道記錄「Kaspersky Internet Security 2011」及「Kaspersky Anti-Virus 2011」在日本預定2010-09-17發售，並列前者包裝版7,140円、下載版6,279円，後者下載版4,400円。這是安全軟件產品價，不是AKB活動、粉絲資格或研究所網站的必要費用；不能由牌價推玩家家庭買了或負擔得起。',
    source_ids: ['AKB15-S477'], event_date: '2010-09-07/2010-09-17', known_since: '2010-09-07', date_precision: 'The September 7 report announces a September 17 release and lists distinct product prices.',
    verification_status: 'verified_contemporaneous_product_announcement_and_price; household_purchase_and_campaign_access_requirement_unknown',
    scope: 'Keep software purchase outside fan-progress conditions; following reported online campaign information remains a separate path, with device, connectivity and site availability not presumed.',
  },
  {
    id: 'AKB15-C463', claim: 'ORICON於2010-09-28報道宣傳計劃正式啟動，前田敦子成為初代所長，同日起播放由她擔任主要角色的電視廣告。這是公開商業露出，不是她以AKB成員身份直接向玩家對話，也不表示每個地域均收到該廣告。',
    source_ids: ['AKB15-S476'], event_date: '2010-09-28', known_since: '2010-09-28', date_precision: 'Same-day ORICON report states the project and TV commercial began on September 28.',
    verification_status: 'verified_public_campaign_appointment_and_commercial_start; player_broadcast_exposure_unknown',
    scope: 'A viewer may recognize 前田敦子 in an unexpected role, but no fan reaction, television channel reception or personal access is guaranteed.',
  },
  {
    id: 'AKB15-C464', claim: '森杏奈是Walkerplus及MANTANWEB列出的2010-09-07 AKB48研究生宣傳活動參與者；一個日期為2010-01-18的同期研究生公演記錄搜尋索引將她列在9期生名單中，但原頁本次HTTP 403，故本矩陣只新增「9期候選」身份，不填正式加入日、連續在籍區間或完整名冊。',
    source_ids: ['AKB15-S472', 'AKB15-S473', 'AKB15-S478'], event_date: '2010-01-16/2010-09-07', known_since: '2010-01-18', date_precision: 'The indexed fan report refers to a January 16 performance and has direct retrieval failure; September 7 public activity is independently reported.',
    verification_status: '2010_public_activity_verified; generation_is_provisional_from_indexed_contemporaneous_fan_report; formal_accession_and_full_interval_unknown',
    scope: 'Retain one canonical research candidate for 森杏奈 and keep her 2010 activity slice separate from the incomplete cohort roster; promote no inferred dates.',
  },
  {
    id: 'AKB15-C465', claim: 'MANTANWEB於2011-08-11報道一項由「AKB48カスペルスキー研究所」網站進行的網上調查：調查在2011年6月透過互聯網訪問全國10至60代4萬名男女，按受訪者較喜歡AKB48、韓流明星或向井理分組，比較四項Android病毒安全意識回答。報道未提供完整抽樣框、組別樣本量與問卷，僅能作該調查報告的比較，不可推因果、全體粉絲特性或宣稱活動提升了安全意識。',
    source_ids: ['AKB15-S479'], event_date: '2011-06/2011-08-11', known_since: '2011-08-11', date_precision: 'Survey month is June 2011; media report was published August 11, 2011.',
    verification_status: 'verified_media_report_of_online_survey; sampling_frame_subgroup_sizes_questionnaire_and_causal_effect_unknown',
    scope: 'Offer a later news item about fandom and digital life, not a player score test or a claim that fans as a whole are safer online.',
  },
];

const researcherNames = ['大場美奈', '島田晴香', '竹内美宥', '永尾まりや', '森杏奈', '横山由依', '阿部マリア', '市川美織', '加藤玲奈', '金沢有希'];
const addedMori = {
  id: 'akb-candidate:g9-mori-anna', name_ja: '森杏奈', cohort: '9期',
  source_ids: ['AKB15-S472', 'AKB15-S473', 'AKB15-S478'],
  verification_status: 'Contemporaneous press verifies a named AKB48 research-student appearance on 2010-09-07. The 9期 label is provisional from a 2010-01-18 performance-report search excerpt whose direct page returned 403; formal accession and continuous interval remain unknown.',
  joined_at: null, last_enrolled_at: null, content_sensitivity: 'public_member_metadata',
  membership_years_verified: [2010],
  membership_intervals_verified: [{
    valid_from: null, valid_to: null, activity_presence_at: '2010-09-07',
    interval_type: 'date-specific public press-event appearance as an AKB48 research student; does not establish formal accession or continuous membership',
    source_ids: ['AKB15-S472', 'AKB15-S473'],
    verification_status: 'verified_named_public_akb48_research_student_event_presence; exact cohort label remains provisional',
  }],
  next_action: 'Recheck the contemporaneous performance report and an official member archive for the 9期 label, formal accession and end date; preserve the verified 2010-09-07 activity slice meanwhile.',
};
const discoveries = upsert(read(`${base}/member-discoveries.json`), [addedMori]);
write(`${base}/member-discoveries.json`, discoveries);

const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const people = new Map([...staged, ...discoveries].map((row) => [row.name_ja, row]));
const getMember = (name) => {
  const person = people.get(name);
  if (!person?.id || !person.cohort) throw new Error(`No canonical/source-discovered identity for ${name}`);
  return { id: person.id, cohort: person.cohort, generation: Number.parseInt(person.cohort, 10) };
};

const events = [
  { id: 'akb-2010-kaspersky-research-students-press-launch', date: '2010-09-07', known: '2010-09-07', kind: 'ten_research_students_public_corporate_campaign_appearance', names: researcherNames, sources: ['AKB15-S472', 'AKB15-S473', 'AKB15-S474'], claims: ['AKB15-C458', 'AKB15-C459'], status: 'Contemporaneous reports name ten research-student participants at the product announcement; individual audience exposure and private reaction unknown.', access: 'A fan may discover a still-unfamiliar member through corporate technology news, follow a name, or ignore the campaign; the sponsor role is not an AKB research department.' },
  { id: 'akb-2010-kaspersky-site-schedule', date: '2010-09-28', known: '2010-09-07', kind: 'research_site_opening_and_director_reveal_scheduled', names: researcherNames, sources: ['AKB15-S472', 'AKB15-S473', 'AKB15-S474', 'AKB15-S476'], claims: ['AKB15-C460'], status: 'September 28 opening and director reveal were announced in advance and separately reported on the date; individual access unknown.', access: 'A player can wait for the reveal, guess from published clues, learn later, or miss it; reveal facts cannot be shown before the player could know them.' },
  { id: 'akb-2010-kaspersky-site-content-plan', date: '2010-09-28', known: '2010-09-24', kind: 'planned_group_security_surveys_and_product_lessons', names: researcherNames, sources: ['AKB15-S475'], claims: ['AKB15-C461'], status: 'A prelaunch industry report describes planned user surveys and lessons; no named member post or completed contribution is confirmed.', access: 'Keep individual activity scheduled-only until dated archived content establishes what was actually published.' },
  { id: 'akb-2010-kaspersky-product-release', date: '2010-09-17', known: '2010-09-07', kind: 'security_software_product_release_and_optional_household_purchase', names: [], sources: ['AKB15-S477'], claims: ['AKB15-C462'], status: 'Contemporaneous tech press gives a planned release and product prices; these are not fan-access requirements.', access: 'Never require buying security software to follow a campaign article; household purchase and digital access are distinct and unknown.' },
  { id: 'akb-2010-kaspersky-maeda-director-commercial-launch', date: '2010-09-28', known: '2010-09-28', kind: 'maeda_named_first_director_and_tv_commercial_begins', names: ['前田敦子'], sources: ['AKB15-S476'], claims: ['AKB15-C463'], status: 'Same-day ORICON report confirms the public campaign appointment and commercial start; viewer exposure is not confirmed.', access: 'The player may recognize 前田敦子 in a commercial, but local broadcast reach and personal meaning vary.' },
  { id: 'akb-2011-kaspersky-online-security-survey-report', date: '2011-06/2011-08-11', known: '2011-08-11', kind: 'online_android_security_awareness_survey_media_coverage', names: [], sources: ['AKB15-S479'], claims: ['AKB15-C465'], status: 'A 2011 media report describes a 40,000-person online survey; sampling frame, subgroup sizes and causal inference are unavailable.', access: 'This is later public research coverage, not proof that fandom causes security awareness or that any particular player joined the sample.' },
].map((row) => ({
  id: row.id, generation: null, member_ids: row.names.map((name) => getMember(name).id), member_names_ja: row.names,
  event_date: row.date, known_since: row.known, kind: row.kind,
  source_ids: row.sources, claim_ids: row.claims, verification_status: row.status,
  actual_attendance: 'Sources establish only the named public appearance, campaign announcement, media report, or planned group activity stated; no source establishes a fictional player’s access, product purchase, or response.',
  playability: 'research_only; dated archival material informs possible life conditions but is not connected to runtime, ticket services, personal devices, or saves.',
  scope_note: row.access,
}));

const memberRows = [];
const launchTopic = 'akb-2010-kaspersky-research-student-public-launch';
const plannedTopic = 'akb-2010-kaspersky-research-site-planned-group-content';
for (const name of researcherNames) {
  const person = getMember(name);
  const suffix = person.id.split(':').at(-1);
  memberRows.push({
    id: `akb15-member-${launchTopic}-${suffix}`, generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: name,
    event_date: '2010-09-07', announcement_date: '2010-09-07', known_since: '2010-09-07',
    kind: 'named_research_student_in_public_kaspersky_campaign_launch',
    participation_role: 'Contemporaneous press names this AKB48 research student among the ten participants in a corporate product announcement; role is a dated public appearance, not a private fan interaction.',
    topic_group: launchTopic, related_event_id: 'akb-2010-kaspersky-research-students-press-launch', related_event_ids: ['akb-2010-kaspersky-research-students-press-launch'],
    source_ids: ['AKB15-S472', 'AKB15-S473'], claim_ids: ['AKB15-C458'],
    verification_status: 'verified_contemporaneous_named_public_event_presence; does not establish continuous membership or individual fan exposure',
    content_sensitivity: 'public_member_metadata_and_corporate_campaign_appearance', member_year_counted: true,
    research_target_tier: person.generation >= 1 && person.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
    playability: 'research_only; a possible media encounter, not guaranteed player exposure or an individual member response.',
    date_precision: 'Press reports dated September 7 identify the participants at a same-day event.',
    scope_note: 'Ten named members share one actual press-event topic; the campaign is not counted as ten separate activities per member.',
  });
  memberRows.push({
    id: `akb15-member-${plannedTopic}-${suffix}`, generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: name,
    event_date: '2010-09-28', announcement_date: '2010-09-07', known_since: '2010-09-24',
    kind: 'planned_member_research_site_survey_and_lesson_content',
    participation_role: 'Prelaunch reporting describes group plans for user surveys and product lessons but does not verify a completed contribution by this named member.',
    topic_group: plannedTopic, related_event_id: 'akb-2010-kaspersky-site-content-plan', related_event_ids: ['akb-2010-kaspersky-site-schedule', 'akb-2010-kaspersky-site-content-plan'],
    source_ids: ['AKB15-S472', 'AKB15-S475'], claim_ids: ['AKB15-C460', 'AKB15-C461'],
    verification_status: 'scheduled_group_content_only; named_member_post_or_completed_work_not_verified',
    content_sensitivity: 'planned_public_digital_content_not_personal_behavior', member_year_counted: false,
    research_target_tier: person.generation >= 1 && person.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
    playability: 'research_only; do not count or present as a completed member-level moment unless dated archived content is located.',
    date_precision: 'September 28 opening was announced September 7; the September 24 article still describes site activities as planned.',
    scope_note: 'Kept as an uncounted research lead so the ten planned roles do not become fabricated individual events.',
  });
}
const maeda = getMember('前田敦子');
memberRows.push({
  id: `akb15-member-akb-2010-kaspersky-maeda-director-${maeda.id.split(':').at(-1)}`,
  generation: maeda.generation, cohort: maeda.cohort, member_id: maeda.id, member_name_ja: '前田敦子',
  event_date: '2010-09-28', announcement_date: '2010-09-28', known_since: '2010-09-28',
  kind: 'public_first_director_appointment_and_campaign_tv_commercial',
  participation_role: 'ORICON reports that 前田敦子 was appointed the project’s first director and appeared as the main character in a TV commercial that began airing the same day.',
  topic_group: 'akb-2010-kaspersky-maeda-public-commercial-role', related_event_id: 'akb-2010-kaspersky-maeda-director-commercial-launch', related_event_ids: ['akb-2010-kaspersky-maeda-director-commercial-launch'],
  source_ids: ['AKB15-S476'], claim_ids: ['AKB15-C463'],
  verification_status: 'verified_public_campaign_role_and_ad_start; broadcast reception_and_player_exposure_unknown',
  content_sensitivity: 'public_commercial_member_appearance; no_personal_interaction_inferred', member_year_counted: true,
  research_target_tier: 'historical_kami8_priority_8_topics', playability: 'research_only; public commercial exposure may or may not enter a player’s life.',
  date_precision: 'Same-day report states the project and commercial began September 28, 2010.',
  scope_note: 'One distinct public commercial topic; does not establish a player seeing the commercial or purchasing the software.',
});

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), events));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberRows));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H68', subject: '2010年AKB48研究生企業宣傳：Kaspersky研究所、前田敦子廣告與後續網上調查', year_range: '2010–2011',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Eight contemporaneous/later press and index records establish a September 7 public appearance by ten named AKB48 research students, advance plans for a September 28 promotional site and security-content formats, a separate September 17 software release/pricing, 前田敦子 appointment and TV commercial start on September 28, a limited 9期 candidate identity lead for 森杏奈, and a 2011 media report of a 40,000-person online security survey. Individual site contributions, overseas availability, local broadcast exposure, survey sampling details and causal effects remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the sponsor campaign distinct from AKB internal structures and software purchase distinct from fan access. Count one September 7 shared press topic for each of ten named member candidates and one separately sourced September 28 public commercial topic for 前田敦子; keep the ten later website-work candidates uncounted until dated individual contributions are verified. Preserve 森杏奈 as a provisional 9期 identity with unknown accession and continuity. Treat the 2011 survey as media-reported online sample findings, not a universal or causal fact. All adaptations remain research-only.',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, `${base}/member-discoveries.json`, 'docs/research/akb-2010-kaspersky-researchers-and-early-career.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. The contemporaneous fan report used for 森杏奈’s provisional 9期 label returned 403; no formal accession or continuous interval is inferred. Planned online content is not counted as completed, product purchase is not an AKB access condition, and online survey sampling/cause details remain unverified. No copyrighted media is mirrored.',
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

console.log(JSON.stringify({ sources_added: sources.length, claims_added: claims.length, group_events_added: events.length, member_event_candidates_added: memberRows.length, counted_member_topics_added: memberRows.filter((row) => row.member_year_counted).length, source_discovered_candidates_added: 1, matrix: matrix.counts }, null, 2));
