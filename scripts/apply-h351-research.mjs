import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const reportPath = 'docs/research/akb-2010-anime-festival-asia-singapore-h351.md';
const eventId = 'akb-2010-anime-festival-asia-singapore-reported-live';
const topic = 'akb_2010_afax_singapore_group_live_and_member_stage_report';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  roster: `${chronology}/member-roster-register.json`, matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', report: reportPath,
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'report').map(([key, file]) => [key, read(file)]));

assert(data.sources.length === 1455 && data.claims.length === 1462 && data.events.length === 1106 && data.memberEvents.length === 4109,
  'H351 requires the validated H350 corpus baseline.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 992 && data.coverage.counts.verified_member_year_denominator === null,
  'H351 identity/member-year baseline changed; reconcile before applying.');
assert(data.roster.date_evidence.length === 2654 && data.roster.counts.member_date_evidence_facts === 2654,
  'H351 expected 2,654 synchronized date facts.');
assert(data.matrix.counts.rows === 338 && data.matrix.counts.checks === 337 && data.matrix.counts.gap === 321 && data.summary.latest_research_batch === 'H350' &&
  data.summary.research_validation_passed === 354 && data.summary.research_validation_failed === 0,
  'H351 requires the passed H350 matrix and research-validator baseline.');

const S = ['AKB15-S1457','AKB15-S1458','AKB15-S1459','AKB15-S1460','AKB15-S1461','AKB15-S1462'];
const C = ['AKB15-C1463','AKB15-C1464','AKB15-C1465','AKB15-C1466','AKB15-C1467','AKB15-C1468','AKB15-C1469'];
const names = ['岩佐美咲','多田愛佳','片山陽加','仲川遥香','前田亜美','秋元才加','菊地あやか','野中美郷','宮澤佐江','河西智美','小林香菜','小森美果','佐藤亜美菜','佐藤夏希','鈴木まりや','渡辺麻友'];
const slugs = ['iwasa-misaki','ota-aika','katayama-haruka','nakagawa-haruka','maeda-ami','akimoto-sayaka','kikuchi-ayaka','nonaka-misato','miyazawa-sae','kasai-tomomi','kobayashi-kana','komori-mika','sato-amina','sato-natsuki','suzuki-mariya','watanabe-mayu'];
const generations = { '岩佐美咲':7,'多田愛佳':3,'片山陽加':3,'仲川遥香':3,'前田亜美':7,'秋元才加':2,'菊地あやか':7,'野中美郷':6,'宮澤佐江':2,'河西智美':2,'小林香菜':2,'小森美果':7,'佐藤亜美菜':4,'佐藤夏希':2,'鈴木まりや':7,'渡辺麻友':3 };
const memberTopicIds = names.map((_, i) => `akb15-member-h351-afax-singapore-live-${slugs[i]}`);
const allIds = new Set([...S, ...C, eventId, ...memberTopicIds]);
assert(![data.sources,data.claims,data.events,data.memberEvents].some((rows) => rows.some((row) => allIds.has(row.id))), 'H351 identifiers already exist.');
assert(![data.sources,data.claims,data.events].some((rows) => rows.some((row) => /AFA X.*Singapore|Anime Festival Asia.*AKB48.*2010|AKB48.*AFAX.*Singapore/i.test(JSON.stringify(row)))),
  'The AFA X Singapore subject already exists in the indexed corpus; reconcile instead of duplicating.');
assert(!data.matrix.rows.some((row) => row.id === 'H351') && !existsSync(path.resolve(root, reportPath)), 'H351 matrix row or report already exists.');

const source = (id, title, url, publishedAt, dateStatus, level, observed, sensitivity, retrieval, claimIds) => ({
  id,title,url,published_at:publishedAt,publication_date_status:dateStatus,retrieved_at:'2026-11-16',source_level:level,
  observed_via:observed,content_sensitivity:sensitivity,rights_status:'metadata_and_limited_factual_paraphrase_only',claims:claimIds,retrieval_status:retrieval,
});
const sources = [
  source(S[0],'AKB48公式 2010-11-09：続 AKB48海外公演!!','https://www.akb48.co.jp/news/detail.php?id=5252','2010-11-09',
    'The official news page displays 2010-11-09.','A_official_overseas_performance_schedule_directly_opened',
    'Directly opened official notice: announces the AFA Singapore live for 2010-11-12 at 19:00 in Suntec Convention & Exhibition Concert Hall 402, under “Day 0 A Cool Japan Special AKB48 Live,” with 16 planned members. The same notice separately schedules Macau on Nov 16 and Moscow on Nov 20; those are separate events. “出演予定メンバー” is a planned roster, not a final attendance report.',
    'Public group schedule and provisional roster.','Official current URL directly opened; date, venue, schedule and planned-member list visible.',[C[0],C[5]]),
  source(S[1],'Anime Festival Asia X official AKB48 live page：Singapore 12.11.10','https://www.animefestival.asia/afax/akb48_live_in_singapore.html',null,
    'No posting date is displayed; the page is an event-specific pre-event roster because it describes members who will be coming on 12.11.10.','A_event_organizer_pre_event_roster_directly_opened',
    'Directly opened organizer page lists the same 16 Japanese names across Team A/K/B as confirmed at time of posting and has a footnote reserving the organizers’ right to change or update the list. It supports a pre-event roster only, not a post-event cast or proof of individual appearance.',
    'Public scheduled group-work roster.','Official archived AFA event page directly opened; names and roster-change caveat visible.',[C[1],C[5]]),
  source(S[2],'Anime Festival Asia organizer retrospective：AFAX 2010','https://animefestival.asia/past-events/',null,
    'The current organizer history page does not show its own publication date; it was retrieved 2026-11-16.','A_organizer_retrospective_event_record_directly_opened',
    'Directly opened current AFA history page lists AFAX, organizer SOZO and Dentsu Singapore, dates 12–14 Nov 2010, Suntec Singapore, and 71,000 attendees. The figure is the organizer’s retrospective for the entire festival; it is not a daily count, an AKB48 concert audience, unique people or ticket sales.',
    'Organizer-reported event-level attendance and event metadata.','Current organizer history page directly opened; AFAX 2010 details visible.',[C[2]]),
  source(S[3],'JETRO 2014-09：シンガポール音楽市場調査','https://www.jetro.go.jp/ext_images/world/reports/2014/07001957/SPR_music_market_report_2.pdf','2014-09-01',
    'The report cover says September 2014; the report specifies a writing-date exchange rate of 2014-09-01.','A_public_trade_agency_market_report_directly_opened',
    'Directly opened 2014 JETRO Singapore music-market report. Its stated research target is concerts in calendar 2013, gathered through internet research and interviews with COMPASS, promoters and several knowledgeable fans. A later Singapore-artist section retrospectively interprets the 2010 AFA appearance by AKB48, AKB48’s regular Singapore performances in 2011 and a 2011 L’Arc-en-Ciel concert together as helping J-pop/J-rock enter discussion and making Singapore/Japan feel closer. This is qualitative report interpretation, not a measured 2010 population effect or an AKB-only causal estimate.',
    'Retrospective industry analysis with interview-based context.','JETRO PDF directly opened; cover, method and Singapore case-study text visible.',[C[3]]),
  source(S[4],'MELOS no Michi 2010-11-27：AKB48 live in AFA X, attendee experience Part 2','https://melosnomichi.blogspot.com/2010/11/akb48-live-in-afa-x-singapore_27.html','2010-11-27',
    'The search-indexed post displays 27 November 2010 and describes itself as the second part of a first-person account of the recent AFA X live.','C_contemporary_single_attendee_post_search_index_excerpt',
    'Search-index excerpts expose substantial sections of a first-person post-event account: the writer says they attended the Cool Japan Forum and concert, had spent S$88 on concert tickets and S$40 on accessories, describes a school-day time constraint and retrieving forgotten tickets, and gives the order of a 16-member introduction MC. The page explicitly credits the printed setlist to a Stage48 user, so its setlist is not independently attributed to the writer. Direct web opening returned a cache miss; only visible indexed excerpts are used. Personal reactions are not generalized and no member dialogue is treated as independently authenticated.',
    'One attendee’s public testimony; personal expenditure and schedule are not representative statistics.','Search index returned article excerpts; direct page open attempted and failed with cache miss; no unshown content relied upon.',[C[4],C[5],C[6]]),
  source(S[5],'The J Word 2010-11-12：Presentación de AKB48 en los AFAX en Singapur','https://akb48project.blogspot.com/2010/11/presentacion-de-akb48-en-los-afax-en.html','2010-11-12',
    'The search-indexed Spanish-language fan post is dated Friday, 12 November 2010.','C_contemporary_spanish_fan_event_report_search_index_excerpt',
    'Search-index excerpt for a Spanish-language AKB fan blog dated 2010-11-12 says a mini-live took place at AFAX and lists songs. It also contains subjective commentary about a real member, which is not used as a factual or playable characterization. The visible song order differs in two middle positions from the list printed in the MELOS post; because MELOS credits its list to a third-party Stage48 post, neither sequence is made canonical. Direct page open returned a cache miss; only the visible indexed excerpt is used.',
    'Contemporary fan-site report with subjective commentary about a named member excluded from use.','Search-index excerpt returned with event date and listed sequence; direct page open attempted and failed with cache miss.',[C[5],C[6]]),
];

const claims = [
  {id:C[0],claim:'AKB48官方2010-11-09公布，團體預定於11月12日19:00在新加坡Suntec Convention & Exhibition Concert Hall 402參加Anime Festival Asia Day 0「A Cool Japan Special AKB48 Live」，列出16名出演予定メンバー。此為事前排程與預定名單，不等於活動完成記錄或最後演出cast。',source_ids:[S[0]],event_date:'2010-11-12',known_since:'2010-11-09',date_precision:'Official schedule dated 2010-11-09; live time and venue are scheduled.',verification_status:'Official AKB48 notice directly opened and confirms the planned event date, time, venue, title and 16 planned members.',scope:'Do not infer final attendance, concert access rules, member travel/arrival, or player access from the announcement.'},
  {id:C[1],claim:'Anime Festival Asia的活動專頁亦把16名成員列為當時已確認的赴新加坡名單，但註明主辦方保留更改名單權利；這是官方活動頁上的事前版本，與AKB48公告同屬預定資料，不能自行升格為最終名單。',source_ids:[S[1]],event_date:'2010-11-12',known_since:null,date_precision:'Undated archived pre-event page names the planned event day but not its own posting date.',verification_status:'Official organizer page directly opened; the roster and change caveat are visible.',scope:'Names support scheduled group work only unless separate post-event evidence identifies actual stage presence.'},
  {id:C[2],claim:'Anime Festival Asia主辦方現行歷屆活動頁回顧AFAX於2010年11月12–14日在Suntec Singapore舉行，列主辦方SOZO、Dentsu Singapore及71,000名與會者。71,000是整個三日活動的主辦方回顧數，不是AKB48演出人數、單日人流或獨立入場者數。',source_ids:[S[2]],event_date:'2010-11-12/2010-11-14',known_since:null,date_precision:'Current undated retrospective page; the event dates are listed as 12–14 November 2010.',verification_status:'Current AFA organizer history page directly opened and lists the festival dates, venue, organizer and attendance total.',scope:'Attribute 71,000 to the organizer’s retrospective. Do not infer AKB concert capacity, attendance, ticket sales or unique visitors.'},
  {id:C[3],claim:'JETRO 2014年新加坡音樂市場研究以2013年演唱會資料為主要研究標的，並採用網路資料及對COMPASS、主辦商和多位熟悉音樂產業的粉絲訪談。報告回顧指出，2010年AKB48參加AFA、2011年AKB48在新加坡定期公演及L’Arc-en-Ciel演出等因素，曾令J-pop／J-rock在當地較受討論、日新「心理距離」拉近。這是報告的質性回望，不是2010年粉絲人口調查或AKB48單獨造成的因果估計。',source_ids:[S[3]],event_date:'2010-11-12/2014-09',known_since:'2014-09-01',date_precision:'AFA is dated to 2010; the retrospective market report is dated September 2014.',verification_status:'JETRO report and research-method section directly opened; its observation is preserved as the report’s qualitative interpretation.',scope:'Do not present the report’s market interpretation as universal fan opinion, a measured effect size, or proof that AFA alone caused later demand.'},
  {id:C[4],claim:'一位新加坡參加者在2010-11-27的第一身系列遊記中寫到自己前往Cool Japan Forum及AKB48 live；描述學校放學時間壓縮行程、回家取漏帶門票，並稱自己已花S$88買演唱會門票及另花S$40買應援用品。這些只是一位作者的個人行程與開支；未由官方價格頁確認為通用票價、學生優惠或普遍生活安排。',source_ids:[S[4]],event_date:'2010-11-12',known_since:'2010-11-27',date_precision:'One participant’s later account is tied by official schedule to the 2010-11-12 live; the individual’s reported cost and school schedule are anecdotal.',verification_status:'Search-index excerpt includes the author’s first-person account and exact quoted personal expenditure; direct page fetch returned cache miss.',scope:'Do not use one student’s schedule, S$88 spend or reported access to a Forum pass as universal behavior, official ticket policy or a purchase requirement.'},
  {id:C[5],claim:'同一位參加者的會後文章描述AKB48在AFA X演出，並列出16人介紹MC順序；其名單可與官方事前的16人名單對照。這支援「一位現場參加者報告16人舞台介紹」的來源限定題材，但沒有官方最終cast／演後出席表。2010-11-12同日的西班牙語粉絲文章亦報告mini-live，非主辦方會後公告。',source_ids:[S[0],S[1],S[4],S[5]],event_date:'2010-11-12',known_since:'2010-11-12',date_precision:'Event date is specified by official schedule; completed stage appearance is supported by one attendee’s later first-person account and a same-day fan-site report.',verification_status:'Scheduled event is official; completion is reported by contemporary fan sources. The complete final cast is not independently confirmed by AKB48 or the organizer.',scope:'The 16 member-year topics are one shared group-performance report, not 16 independent scenes, personal interactions or official post-event lineup.'},
  {id:C[6],claim:'兩篇粉絲報告的曲目順序在「10年桜」後兩首歌的先後不同；MELOS文章亦明言文首曲目表取自Stage48另一位使用者。故目前只把兩篇作為演出及歌曲話題的粉絲記錄，不把任何一版完整setlist或該段順序當成已核實的官方曲序。',source_ids:[S[4],S[5]],event_date:'2010-11-12',known_since:'2010-11-12',date_precision:'One same-day fan post and one later post-event account; neither is an official setlist publication.',verification_status:'Visible search-index excerpts show the two orders differ; one post explicitly attributes its printed list to a third party.',scope:'Do not repeat or import the Spanish post’s negative personal evaluation of a named member; it is not a factual personality description or a game event.'},
];

const generationLabel = (name) => `${generations[name]}期`;
const people = names.map((name, index) => {
  const identity = data.coverage.members.find((row) => row.name_ja === name);
  assert(identity, `Missing existing identity for ${name}.`);
  const year = data.coverage.member_years.find((row) => row.member_id === identity.id && row.year === 2010);
  assert(year, `Missing existing verified 2010 member-year for ${name}; H351 cannot create one.`);
  assert(identity.cohort_memberships?.some((row) => row.cohort_label === generationLabel(name)), `Missing ${generationLabel(name)} path for ${name}.`);
  assert(!identity.member_event_candidates.some((row) => row.topic_group === topic), `Duplicate H351 topic for ${name}.`);
  assert(!data.roster.date_evidence.some((row) => row.member_id === identity.id && row.topic_group === topic), `Duplicate H351 date fact for ${name}.`);
  return { name,index,identity,year,cohort:identity.cohort_memberships.find((row) => row.cohort_label === generationLabel(name)),generation:generations[name],cohortLabel:generationLabel(name),candidateId:memberTopicIds[index] };
});
const memberTopics = people.map((person) => ({
  id:person.candidateId,generation:person.generation,cohort:person.cohortLabel,member_id:person.identity.id,member_name_ja:person.name,
  event_date:'2010-11-12',known_since:'2010-11-27',kind:'international_convention_live_stage_presence_reported_by_one_attendee',
  participation_role:'A single attendee’s post-event MC-order account names this member in the stage introduction sequence. The planned roster is independently announced, but no official post-event cast is located.',
  topic_group:topic,related_event_id:eventId,related_event_ids:[eventId,'akb-2010-macau-akb-ske-joint-overseas-live','akb-2010-moscow-japan-pop-culture-festival','akb-2010-hong-kong-official-shop-grand-opening'],
  source_ids:[S[0],S[1],S[4]],claim_ids:[C[0],C[1],C[5]],
  verification_status:'One attendee’s indexed first-person report lists this name in the MC order; official notices establish only the planned date/roster, not an official final cast.',
  content_sensitivity:'single_attendee_reported_public_stage_presence_only',member_year_counted:true,research_target_tier:'generation_1_to_7_5_topics',
  playability:'research_only; a character may encounter one shared report through local fandom media, miss the event, choose another overseas event, or read about it later. No authentic member-player conversation or affection is implied.',
  date_precision:'Day-specific report for the AFA X live scheduled by AKB48 and its organizer on 2010-11-12; actual member appearance is attributed to one attendee’s MC-order account, not an official final cast.',
  scope_note:'One of 16 shared names in a single attendee-reported stage introduction. This is not a separate personal highlight, quote, private response, complete official attendance list or continuous membership interval.'
}));

const event = {
  id:eventId,generation:null,member_ids:[],member_names_ja:[],event_date:'2010-11-12',known_since:'2010-11-09',
  kind:'singapore_anime_festival_asia_cool_japan_live_report',source_ids:S,claim_ids:C,
  verification_status:'AKB48 and AFA pages directly confirm the planned 2010-11-12 live and a changeable 16-member roster. AFA’s organizer history later confirms AFAX ran Nov 12–14 with a 71,000 event-wide attendance figure. One attendee’s post-event account reports a concert and a 16-person MC order; a Spanish-language fan post on the event date also reports a mini-live. No official AKB/AFA post-event cast or canonical setlist was located; two fan reports differ in part of the song order.',
  actual_attendance:'The festival itself is confirmed in AFA’s organizer retrospective. AKB48’s specific concert completion is supported by one attendee’s post-event first-person report and a same-day Spanish-language fan report, not by an official post-event concert record. The reported 16-person MC order is source-limited; no official final cast or AKB audience count is known. The 71,000 figure applies to all of AFAX.',
  playability:'research_only; the Nov 9 announcement can reach a Singapore fan through the media available to that character, while another person may encounter only the local convention listing or never hear about the group. A Singapore student can ask about household permission, school obligations and the cost of one evening; a shift worker can try to swap a Friday shift or let the event pass; a nearby regional fan can consider transport and overnight costs only if their own circumstances support it. A single attendee account mentions S$88 concert tickets and a school-day rush, but this is not an official price schedule or general student experience. The Cool Japan Forum is a separate business event in the same attendee report, with different access and cost; do not imply an AFA badge included entry. A character may attend the live, miss it and later read reports, choose the Macau event four days later if reachable, prefer the Moscow event, or not follow AKB at all. A 2014 JETRO report provides a later qualitative regional callback, not proof of universal fan sentiment. No choice changes the real roster, audience, setlist or members’ private feelings.',
  related_event_ids:['akb-2010-hong-kong-official-shop-grand-opening','akb-2010-macau-akb-ske-joint-overseas-live','akb-2010-moscow-japan-pop-culture-festival'],
  scope_note:'Keep the official Nov 9 schedule, AFA’s changeable pre-event list, organizer’s retrospective all-festival attendance, one post-event attendee account, one same-day Spanish fan report, and JETRO’s 2014 interview-informed interpretation separate. Do not canonicalize the partly conflicting setlist order or import personal judgments about a named member. The attendee page and Spanish fan page were available only through substantial indexed excerpts after direct opens returned cache misses; only visible text is recorded. The 16 member topics share one event and one attendee’s MC order; no individual dialogue, private relationship or official final cast is inferred.'
};

const matrixRowDraft = {
  id:'H351',subject:'2010 Anime Festival Asia X 新加坡：預定遠征舞台、單一觀演記憶與區域回望',year_range:'2010-11-09/2014-09',
  claim_ids:C,claim_source:`${corpus}/claims.json`,
  research_status:'AKB48於11/9官方預告11/12 19:00在Suntec Hall 402演出及16人預定名單；AFA存檔頁同樣列名但保留更改權。AFA現行歷屆頁稱2010展期11/12–14、Suntec與整體71,000人。單一參加者事後報告實際演唱會和MC順序，另有同日西語粉絲報告；兩篇曲目表部分順序不同，MELOS明示其表取自Stage48。JETRO 2014市場報告的區域影響屬訪談式質性回望，不作普遍因果。',
  runtime_status:'gap',runtime_verified:false,
  acceptance_contract:'將11/9公告觸達角色的媒體、到場距離、個人家庭預算、學校或輪班、門票與分開的Cool Japan Forum取捨作條件；不得把一位參加者的S$88開支、放學時間或獲工作人員給Forum pass當官方票價與通用規則。可赴演出、只看展會其他內容（入場關係若未核仍保留未知）、換班／問家人、錯過後看回顧、改選四日後的澳門場或不追AKB。AFAX 71,000是整體活動回顧，不是AKB觀眾。成員題材共用一則現場參加者對16人MC順序的記錄，不能拆成16段獨立個人名場面；預定cast不是最終cast，曲序有報告差異；JETRO回顧非全體粉絲態度。路線research-only，沒有runtime、存檔或replay證據，凍結0.11不變。',
  evidence:[...S.map((id)=>`${corpus}/sources.json#${id}`),...C.map((id)=>`${corpus}/claims.json#${id}`),`${corpus}/events.json#${eventId}`,
    ...memberTopics.map((row)=>`${corpus}/member-events.json#${row.id}`),...people.map((p)=>`${chronology}/member-year-coverage.json#${p.identity.id}@2010`),
    ...people.map((p)=>`${chronology}/member-roster-register.json#${p.identity.id}-2010-afax-stage-report`),reportPath],
  partial_mechanism_verified:false,tested_engine:'growth-0.12.0',note:'One shared overseas-convention event and 16 single-attendee-reported stage-introduction topics for existing 2010 member-years; no new identity, year, membership interval or official final cast. Research-only.'
};

const report = `# H351｜Anime Festival Asia X 2010：新加坡遠征、雙場域取捨與事後回望

**研究日期：2026-11-16｜AKB48公告、AFA活動頁與主辦方歷屆頁、JETRO 2014 PDF已直讀；兩篇粉絲文只使用搜尋索引顯示的長摘錄，原頁直接開啟回報cache miss。**本批新增史實索引及research-only遭遇，不接入runtime。

## 史實：官方預告、主辦方活動回顧、觀演敘述分開

AKB48官方於2010年11月9日公布，AKB48將於11月12日19:00參與Anime Festival Asia新加坡場的Day 0「A Cool Japan Special AKB48 Live」，地點為Suntec Convention & Exhibition Concert Hall 402，並列16名出演予定メンバー。這是演出安排，不是演後確認名單。[AKB48官方公告](https://www.akb48.co.jp/news/detail.php?id=5252)

AFA活動專頁列出相同的16人名單，頁面說明這是當時的確認名單，並保留主辦方更改或更新名單的權利。AFA現行歷屆頁回顧AFAX在2010年11月12–14日於Suntec舉行，列主辦方SOZO、Dentsu Singapore和71,000名與會者。71,000是主辦方列出的整個展會數字，不是AKB演唱會觀眾數、單日數、售票數或獨立人士數。[AFA預定名單頁](https://www.animefestival.asia/afax/akb48_live_in_singapore.html)；[AFA歷屆活動頁](https://animefestival.asia/past-events/)

一位新加坡參加者在11月27日刊出的個人文章稱自己參加了Cool Japan Forum與AKB48 live，並列16人的介紹MC順序；作者亦描述自己要在學校下課後趕回家準備、發現忘記門票再折返。文中提及S$88演唱會票與S$40應援用品，是該作者的個人開支，不代表官方價目或所有學生的行程。文章另說Cool Japan Forum學生／商務代表入場成本不同，作者最後從一位工作人員取得學生pass；不能據此推成一般粉絲可免費入場或標準資格。[MELOS no Michi 參加者文章（搜尋索引摘錄）](https://melosnomichi.blogspot.com/2010/11/akb48-live-in-afa-x-singapore_27.html)

同日西班牙語粉絲文章亦報告mini-live，並列出曲目。兩篇文章在「10年桜」之後的兩首歌次序不同，而MELOS文章更明言它把曲目表歸功於Stage48另一位使用者。因此本稿不固定完整setlist，也不把粉絲評論轉成成員性格事實；西班牙文章中的具名負面評價不納入玩法。[The J Word 同日西班牙語記錄（搜尋索引摘錄）](https://akb48project.blogspot.com/2010/11/presentacion-de-akb48-en-los-afax-en.html)

JETRO於2014年9月發表新加坡音樂市場研究。研究核心是2013年演唱會資料，使用網路資料並訪問COMPASS、演出主辦商和多位熟悉音樂產業的粉絲。報告在新加坡日本藝人演出回顧中，把AKB48於2010年參與AFA、翌年新加坡定期公演與L’Arc-en-Ciel等演出並列，解讀為J-pop／J-rock開始進入當地討論、日新距離感拉近。這是訪談脈絡下的質性解讀，不能當成全體居民態度、數量化變化或AFA單獨的因果效果。[JETRO《シンガポール音楽市場調査》](https://www.jetro.go.jp/ext_images/world/reports/2014/07001957/SPR_music_market_report_2.pdf)

## 未實裝遭遇：一張票、兩個會場時段、不同的人生條件

事件不要求玩家在AKB剛成立時已經入坑，也不預設人在新加坡、買得到票或有假期：

- **新加坡學生初次聽見AKB：**活動消息可能從AFA資訊、同學轉貼或日文新聞來到角色眼前。角色可以詢問家人、衡量考試／上課與晚場交通，或只存下名稱；單一參加者的放學經歷只是寫作參考，不變成新加坡學生的統一課表。
- **有工作或照顧責任的本地居民：**星期五晚場可能撞上輪班、加班或家庭安排。角色可以問換班、選擇不去、只讀隔日報告，或為別的活動保留預算；不把請假能力或消費當忠誠測驗。
- **同一場館的兩種內容：**AKB live與商業向的Cool Japan Forum是不同活動。角色可以只參加其中之一；現有資料不支持把論壇pass、展會證或演唱會票互相等同。
- **附近地區／海外玩家：**可以計算自身可用交通與住宿條件、遠程追新聞、等西語／英文／日文回顧，或完全沒收到資訊。這些是依角色所在處與當年媒體路徑觸發的虛構選項，不代表跨境票務或即時翻譯已核實。
- **延遲回響：**角色若後來又接觸2010年澳門或莫斯科活動，可把「新加坡去不到」變成下一次選擇；四年後讀到JETRO質性回顧時，也可以重新理解一次AFA演出在區域音樂交流中的位置。這是角色記憶的可能變化，不是粉絲群體必然的共同感受。
- **錯過、暫緩與回坑：**沒有買票、錯過門票、只喜歡其中一首歌、先顧工作／家庭、事後才看到粉絲記錄，或選擇不追都會保留；錯過本身不是負面結局。

## 成員軸：16人共用一則舞台記錄

一位參加者的索引摘錄列出16人介紹MC順序，並把她們與官方預定名單對照。本批因此只替岩佐美咲、多田愛佳、片山陽加、仲川遥香、前田亜美、秋元才加、菊地あやか、野中美郷、宮澤佐江、河西智美、小林香菜、小森美果、佐藤亜美菜、佐藤夏希、鈴木まりや及渡辺麻友，各加入同一個共享公開工作題材：**一位參加者說她們出現在當晚的介紹MC順序**。它不是16段獨立名場面、官方最終名單、私下對話或人物性格評語。既有姓名及2010來源人年都保留；沒有新身份、年分母或連續在籍區間。

菊地あやか的年度題材沿用她在AKB48的7期路徑，不把早期3期退出前路徑混作2010年的出場身份。所有成員題材仍待日後較強的官方演後資料交叉核對；個人事件若無來源，不硬湊。

## 索引、驗收與缺口

- 新增6來源／7主張／1團體事件／16個共享成員候選／16筆2010-11-12來源限定出席日期證據；0身份、0人年、0連續在籍區間。
- H351後累計1,461來源／1,469主張／1,107團體事件／4,125成員候選；421身份、992已核來源人年（完整分母unknown）、2,670筆日期證據；matrix 339列（338 checks／322 gap／16 partial／1 reference／0 full）。
- 官方最終演出cast、實際售票規則／可用證件、AKB演出觀眾、完整且權威的setlist仍未知。兩個粉絲頁只以搜尋索引摘錄入庫，未能直讀原頁，任何更深層內容不推斷。
- 僅更新史料索引與驗收矩陣，未改runtime、存檔、replay或凍結0.11；遭遇仍為research-only。
`;

const matrixRow = {
  ...JSON.parse(JSON.stringify(data.matrix.rows.find((row) => row.id === 'H350'))),
  ...matrixRowDraft,
};
assert(matrixRow.id === 'H351', 'H351 matrix row draft malformed.');

const backupDir = path.resolve(root, 'output/r15/backups/h351-before-apply');
mkdirSync(backupDir,{recursive:true});
for (const file of Object.values(files)) if (existsSync(path.resolve(root,file))) copyFileSync(path.resolve(root,file),path.join(backupDir,path.basename(file)));

data.sources.push(...sources);
data.claims.push(...claims);
data.events.push(event);
data.memberEvents.push(...memberTopics);
for (const person of people) {
  const identity = person.identity;
  const memberTopic = memberTopics[person.index];
  identity.source_ids = Array.from(new Set([...(identity.source_ids ?? []),S[4]]));
  identity.roster_source_status += '; H351 adds one day-specific 2010-11-12 AFA X stage-introduction presence reported by a single attendee; the official pages are planned rosters only and no continuous interval inferred';
  identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
  identity.member_event_candidates.push({ id:memberTopic.id,event_date:'2010-11-12',event_year:2010,kind:memberTopic.kind,topic_group:topic,
    source_ids:[S[0],S[1],S[4]],verification_status:memberTopic.verification_status,counted_toward_member_year_target:true });
  person.cohort.source_ids = Array.from(new Set([...(person.cohort.source_ids ?? []),S[4]]));
  person.cohort.verification_status = Array.from(new Set([...(person.cohort.verification_status ?? []),
    'H351 adds one date-specific attendee-reported AFA X MC-order topic for 2010-11-12; official sources are scheduled rosters, not final cast evidence.']));
  person.year.counted_topic_ids.push(topic);
  person.year.counted_topic_count = person.year.counted_topic_ids.length;
  person.year.coverage_status = person.year.counted_topic_count >= person.year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  person.year.assigned_target_status = person.year.counted_topic_count >= person.year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  data.roster.date_evidence.push({ member_id:identity.id,cohort_label:person.cohortLabel,cohort_path_labels:[person.cohortLabel],
    fact_type:'date_specific_public_activity_presence',date_value:'2010-11-12',date_precision:'day',source_ids:[S[0],S[1],S[4]],
    event_kind:memberTopic.kind,topic_group:topic,
    status:'H351: one attendee’s post-event MC-order account names this member; official pages establish only the planned date and roster, not a final cast',
    interpretation:'One source-limited date-specific public-stage topic; do not infer any membership interval before or after the event.' });
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.known_verified_member_year_records = data.coverage.member_years.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row)=>row.assigned_target_status==='meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length-data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = data.coverage.member_years.filter((row)=>row.counted_topic_count>=2).length;
data.coverage.counts.verified_member_year_denominator = null;
data.coverage.updated_at = '2026-11-16';
for (const label of new Set(people.map((person)=>person.cohortLabel))) {
  const cohort = data.coverage.cohorts.find((row)=>row.cohort_label===label);
  assert(cohort,`Missing aggregate cohort ${label}.`);
  const group = people.filter((person)=>person.cohortLabel===label);
  cohort.known_verified_member_year_count = data.coverage.member_years.filter((row)=>row.cohort_label===label||row.cohort_labels?.includes(label)).length;
  cohort.member_event_candidate_record_count += group.length;
  cohort.member_event_candidate_ids = Array.from(new Set([...(cohort.member_event_candidate_ids??[]),...group.map((p)=>p.candidateId)]));
  cohort.member_ids = Array.from(new Set([...(cohort.member_ids??[]),...group.map((p)=>p.identity.id)]));
  cohort.member_year_record_ids = Array.from(new Set([...(cohort.member_year_record_ids??[]),...group.map((p)=>`${p.identity.id}@2010`)]));
}
data.roster.counts.known_date_presence_member_year_records = data.coverage.member_years.length;
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.counts.full_member_year_denominator = null;
data.roster.counts.full_roster_denominator = null;
data.roster.updated_at = '2026-11-16';

const previousRow = data.matrix.rows.find((row)=>row.id==='H350');
data.matrix.rows.push({...JSON.parse(JSON.stringify(previousRow)),...matrixRow});
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row)=>row.id!=='H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row)=>row.runtime_status==='full'&&row.runtime_verified===true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row)=>row.runtime_status==='partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row)=>row.runtime_status==='gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row)=>['reference_study_only','not_applicable_reference_study'].includes(row.runtime_status)).length;
for (const key of ['sources','claims','events','memberEvents','coverage','roster','matrix']) write(files[key],data[key]);
writeFileSync(path.resolve(root,reportPath),`${report}\n`,'utf8');
Object.assign(data.summary,{
  date:'2026-11-16',sources:data.sources.length,claims:data.claims.length,group_event_research_rows:data.events.length,member_event_candidates:data.memberEvents.length,
  member_date_evidence_facts:data.roster.counts.member_date_evidence_facts,unique_member_identity_records:data.coverage.counts.unique_member_identity_records,
  known_verified_member_year_records:data.coverage.counts.known_verified_member_year_records,verified_member_year_denominator:null,
  history_matrix_rows:data.matrix.counts.rows,history_matrix_checks:data.matrix.counts.checks,history_matrix_gaps:data.matrix.counts.gap,history_matrix_gap:data.matrix.counts.gap,
  history_matrix_partial:data.matrix.counts.partial_mechanism,history_matrix_partial_mechanism:data.matrix.counts.partial_mechanism,
  history_matrix_reference_only:data.matrix.counts.reference_study_only,history_matrix_reference_study_only:data.matrix.counts.reference_study_only,
  history_matrix_full:data.matrix.counts.fully_verified_contracts,current_history_matrix:{...data.matrix.counts},
  latest_research_batch:'H351',latest_batch:'H351',latest_research_batch_note:'H351 indexes the 2010 AFA X Singapore AKB live schedule, organizer retrospective, one attendee account, a same-day Spanish fan report and a later JETRO interpretation; 16 shared stage-introduction topics remain source-limited.',
  latest_batch_note:'H351 keeps scheduled members, one attendee-reported stage, organizer-wide attendance and a qualitative regional callback distinct; fan setlist order remains unresolved.',
  latest:'H351: Singapore AFAX 2010, source-limited attendee report, shared 16-person MC topic; research-only.',latest_batch_runtime_changed:false,
  latest_batch_sources_added:6,latest_batch_claims_added:7,latest_batch_group_events_added:1,latest_batch_group_events_updated:0,
  latest_batch_member_event_rows_added:16,latest_batch_member_event_candidates_added:16,latest_batch_new_member_years_added:0,latest_batch_member_years_added:0,
  latest_batch_identity_records_added:0,latest_batch_completed_member_topics:16,latest_batch_scheduled_only_member_candidates:0,
  latest_batch_member_names:names,latest_batch_member_year_pairs:names.map((name)=>`${name}@2010`),latest_batch_topic_counts:{[topic]:16},
  latest_batch_date_presence_facts_added:16,h351_sources_added:6,h351_claims_added:7,h351_group_events_added:1,h351_member_event_candidates_added:16,
  h351_new_member_years_added:0,h351_date_evidence_facts_added:16,h351_runtime_changed:false,research_validation_passed:null,research_validation_failed:null,
  research_validation_note:'H351 ingested; run only the R15 research-data validator. Search-index excerpts remain visibly limited; this validation does not verify runtime or gameplay.',research_validation_run_at:null,
});
data.summary.member_year_coverage={...data.summary.member_year_coverage,known_verified_member_year_records:data.coverage.counts.known_verified_member_year_records,verified_member_year_denominator:null};
write(files.summary,data.summary);
console.log(JSON.stringify({batch:'H351',added:{sources:6,claims:7,groupEvents:1,sharedMemberTopics:16,newMemberYears:0,identities:0,exactDayPresenceEvidence:16},
  totals:{sources:data.sources.length,claims:data.claims.length,groupEvents:data.events.length,memberEventCandidates:data.memberEvents.length,memberYears:data.coverage.counts.known_verified_member_year_records,
    dateFacts:data.roster.counts.member_date_evidence_facts,matrix:data.matrix.counts},backup:backupDir,report:reportPath},null,2));
