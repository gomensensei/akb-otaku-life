import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const reportPath = 'docs/research/akb-2010-theater-5th-anniversary-and-9th-generation-promotions-h348.md';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  roster: `${chronology}/member-roster-register.json`, matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', report: reportPath,
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'report').map(([key, file]) => [key, read(file)]));

assert(data.sources.length === 1445 && data.claims.length === 1452 && data.events.length === 1103 && data.memberEvents.length === 4093,
  'H348 requires the validated H347 corpus baseline.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null,
  'H348 member-year baseline changed; reconcile before applying.');
assert(data.roster.date_evidence.length === 2638 && data.roster.counts.member_date_evidence_facts === 2638,
  'H348 expected 2,638 synchronized date facts.');
assert(data.matrix.counts.rows === 335 && data.matrix.counts.checks === 334 && data.matrix.counts.gap === 318 && data.summary.latest_research_batch === 'H347' && data.summary.research_validation_passed === 351 && data.summary.research_validation_failed === 0,
  'H348 requires the passed H347 matrix and validator baseline.');

const eventId = 'akb-2010-theater-5th-anniversary-performance-and-9th-generation-promotions';
const topic = 'akb_2010_theater_5th_anniversary_and_9th_generation_promotions';
const ids = {
  sources: ['AKB15-S1447', 'AKB15-S1448', 'AKB15-S1449'],
  claims: ['AKB15-C1453', 'AKB15-C1454', 'AKB15-C1455'],
  memberTopics: [
    'akb15-member-h348-oba-mina-9th-promotion-announcement',
    'akb15-member-h348-shimazaki-haruka-9th-promotion-announcement',
    'akb15-member-h348-shimada-haruka-9th-promotion-announcement',
    'akb15-member-h348-takeuchi-miyu-9th-promotion-announcement',
    'akb15-member-h348-nagao-mariya-9th-promotion-announcement',
    'akb15-member-h348-nakamura-mariko-9th-promotion-announcement',
    'akb15-member-h348-mori-anna-9th-promotion-announcement',
    'akb15-member-h348-yamauchi-suzuran-9th-promotion-announcement',
  ],
};
assert(![data.sources, data.claims, data.events, data.memberEvents].some((rows) => rows.some((row) =>
  ids.sources.includes(row.id) || ids.claims.includes(row.id) || row.id === eventId || ids.memberTopics.includes(row.id))), 'H348 identifiers already exist.');
assert(!data.sources.some((row) => /劇場５周年特別記念公演|劇場5周年特別記念公演/.test(JSON.stringify(row))) &&
  !data.claims.some((row) => /劇場５周年特別記念公演|劇場5周年特別記念公演/.test(JSON.stringify(row))) &&
  !data.events.some((row) => /劇場５周年特別記念公演|劇場5周年特別記念公演/.test(JSON.stringify(row))),
  'H348 subject already exists; stop instead of duplicating it.');
assert(!data.matrix.rows.some((row) => row.id === 'H348') && !existsSync(path.resolve(root, reportPath)), 'H348 matrix row or report already exists.');

const S = ids.sources;
const C = ids.claims;
const formerOpeningId = 'akb-2005-theater-grand-opening-and-small-audience-retrospective';
const tenthAnniversaryId = 'akb-2015-theater-anniversary-performance-2015-12-08';
assert(data.events.some((row) => row.id === formerOpeningId) && data.events.some((row) => row.id === tenthAnniversaryId),
  'H348 requires already indexed 2005 opening and 2015 tenth-anniversary reference events.');

const sources = [
  {
    id: S[0], title: 'AKB48官方 2010-12-02：劇場5周年特別記念公演預告',
    url: 'https://www.akb48.co.jp/news/detailpage/5212', published_at: '2010-12-02',
    publication_date_status: 'Official news page displays 2010-12-02.', retrieved_at: '2026-11-16',
    source_level: 'A_official_event_notice_directly_opened',
    observed_via: 'Directly opened official AKB48 notice. It schedules the 2010-12-08 theater fifth-anniversary performance: lobby 17:00, start 18:30 and end planned for 21:00; prices ¥3,000 for general men and ¥2,000 for general women and school-age students; usual ticket-center application; MVP and Seven-Eleven invitation passes unavailable, while the 2010 100発98中券 could be used. It lists all members of Teams A/K/B and 16 research students, says a special guest will attend, and warns the cast may change. This is the advance plan, not proof of the final lineup or an individual application outcome.',
    content_sensitivity: 'Public performance schedule, ticket rules and expected cast.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[0]],
    retrieval_status: 'Official schedule page directly opened; date, planned hours, published prices, named research-student roster and ticket restrictions visible.',
  },
  {
    id: S[1], title: 'AKB48 Official Blog 2010-12-10：劇場5周年特別記念公演レポート',
    url: 'https://ameblo.jp/akihabara48/entry-10731686349.html', published_at: '2010-12-10',
    publication_date_status: 'Official blog archive/search index dates the report 2010-12-10; the article text says the performance was held the previous day, while it explicitly dates the anniversary event itself 2010-12-08.', retrieved_at: '2026-11-16',
    source_level: 'A_official_post_event_report_directly_opened',
    observed_via: 'Directly opened official management blog. It says the Dec 8 fifth-anniversary performance took place with 82 performers, reports that rehearsal began at 08:00 in an Akihabara UDX meeting room, and describes first-generation Team A returning to「PARTYが始まるよ」, Team K performing「青春ガールズ」, Team B performing「初日」, and the full 82-person rehearsal/performance of「桜の花びらたち」. The report says nine-generation research students Ooba, Shimazaki, Shimada, Takeuchi, Nagao, Nakamura, Mori and Yamauchi were promoted as team members. After the show it describes high-touch send-off by all 82 and distribution of a fifth-anniversary T-shirt. It is a management retrospective, not evidence that a particular player attended or that every planned cast member appeared.',
    content_sensitivity: 'Public group performance recap and member career announcement; no private claims.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[1], C[2]],
    retrieval_status: 'Official AKB48 blog report directly opened; performer count, anniversary performance, retrospective team-stage descriptions, eight promotion surnames, high-touch send-off and commemorative T-shirt are visible.',
  },
  {
    id: S[2], title: 'AKB48＠メモリスト 2010-12-08：劇場5周年特別記念公演當日紀錄',
    url: 'https://akb48.blog.fc2.com/blog-entry-4054.html', published_at: '2010-12-08',
    publication_date_status: 'Same-night post displays 2010-12-08 23:55.', retrieved_at: '2026-11-16',
    source_level: 'C_contemporary_fan_event_report_directly_opened',
    observed_via: 'Directly opened same-night fan event report. It lists 11 songs, 82 performers, the eight full names in the ninth-generation promotion announcement, and notes that team assignments were undecided. It reports the event ended at 20:58 and a post-show high-touch event took place. This is one contemporary reporter’s event record, not a universal audience reaction, complete cast proof or confirmation that each promoted member was physically on stage.',
    content_sensitivity: 'Contemporary public event reporting; no private member claims.', rights_status: 'limited_factual_paraphrase_only', claims: [C[1], C[2]],
    retrieval_status: 'Same-night contemporary report directly opened; event date/time, reported program and full names in the promotion announcement visible.',
  },
];

const claims = [
  {
    id: C[0], claim: 'AKB48官方於2010-12-02預告12-08舉行劇場5周年特別記念公演：預定17:00開放、18:30開演、21:00結束；公告列一般男性3,000円、一般女性及學生2,000円，並指定通常票務申請、部分通行證不可用及「100発98中券」可用。公告列Team A/K/B全員及16名研究生，但提醒名單可能變更；這是預告，不是實際到場或抽選結果。',
    source_ids: [S[0]], event_date: '2010-12-08', known_since: '2010-12-02', date_precision: 'Official dated advance notice; listed hours are planned, not observed show times.',
    verification_status: 'Directly opened official notice confirms the planned date, times, published prices, ordinary application channel, pass restrictions and provisional cast.',
    scope: 'Do not infer ticket odds, seat capacity, actual applicants, a successful application, the final full lineup or regional access. The named trainee list is a plan that could change.',
  },
  {
    id: C[1], claim: 'AKB48 Official Blog事後回顧確認劇場5周年特別記念公演已於2010-12-08舉行，並稱演者共82名；記錄初代Team A以「PARTYが始まるよ」、Team K以「青春ガールズ」、Team B以「初日」回到各自早期舞台，最後由82人一同演出「桜の花びらたち」。管理層並記錄朝8時開始在秋葉原UDX排練，以及散場後由82人為觀眾high-touch送別、送出周年T恤。',
    source_ids: [S[1], S[2]], event_date: '2010-12-08', known_since: '2010-12-08', date_precision: 'The official retrospective confirms the event after it occurred; the contemporaneous report was published that night.',
    verification_status: 'Official post-event report confirms completion and 82 performers; same-night fan reporting supplies the observed end time and song rundown. Sources are kept at their respective levels.',
    scope: 'The official performer total is not a ticket-holder count. No individual player attendance, specific member presence beyond the cited group fact, successful high-touch participation, or audience-wide reaction is inferred.',
  },
  {
    id: C[2], claim: 'AKB48官方事後報告記錄9期研究生中大場美奈、島崎遥香、島田晴香、竹内美宥、永尾まりや、中村麻里子、森杏奈、山内鈴蘭八人獲升格為Team成員；同晚當日報道列出全名，並指出當時所屬Team尚未決定。這是2010-12-08公開公布的生涯里程碑，不等同八人皆在場演出，也不是可推定的正式加入日、連續在籍起日或私人反應。',
    source_ids: [S[1], S[2]], event_date: '2010-12-08', known_since: '2010-12-08', date_precision: 'Official post-event recap and same-night contemporary report anchor the promotion announcement to the fifth-anniversary event.',
    verification_status: 'Official recap provides eight surnames and promotion status; same-night report provides full names and contemporaneous team-assignment boundary.',
    scope: 'Record the announcement date only. Do not create individual stage-presence claims, effective membership start dates, assigned Teams, imagined reactions or fan/member interaction.',
  },
];

const people = [
  ['大場美奈', 'oba-mina', 9], ['島崎遥香', 'shimazaki-haruka', 9], ['島田晴香', 'shimada-haruka', 9],
  ['竹内美宥', 'takeuchi-miyu', 9], ['永尾まりや', 'nagao-mariya', 9], ['中村麻里子', 'nakamura-mariko', 9],
  ['森杏奈', 'mori-anna', 9], ['山内鈴蘭', 'yamauchi-suzuran', 9],
].map(([name, slug, generation], index) => {
  const identity = data.coverage.members.find((row) => row.name_ja === name);
  assert(identity, `Missing existing canonical or unresolved candidate row for ${name}.`);
  const year = data.coverage.member_years.find((row) => row.member_id === identity.id && row.year === 2010);
  assert(!identity.member_event_candidates.some((row) => row.topic_group === topic), `Duplicate H348 member topic for ${name}.`);
  const cohort = identity.cohort_memberships?.find((row) => row.cohort_label === '9期');
  assert(cohort, `Missing unified 9期 cohort path for ${name}.`);
  return { name, slug, generation, identity, year, cohort, candidateId: ids.memberTopics[index] };
});

const groupEvent = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-12-08', known_since: '2010-12-08',
  kind: 'theater_fifth_anniversary_performance_with_ninth_generation_promotion_announcement', source_ids: S, claim_ids: C,
  verification_status: 'Official advance notice is separated from the official post-event retrospective; a same-night event report adds the setlist and exact promotion names. 82 is the reported performer total, not audience attendance. The eight 9期 promotions are shared career-topic records, not proof all eight performed.',
  actual_attendance: 'The official management report states 82 performers and describes post-show high-touch for the same 82. No individual ticket holder or named promoted member’s in-person attendance is established by this batch.',
  playability: 'research_only; after a character can access the Dec 2 notice, they may compare the announced start, commute, school or shift schedule and published ticket price, then apply through the stated official route if locally and personally eligible. The outcome, odds, seat supply and individual result are unknown, so the character may instead plan a later visit, keep the evening free, read the official recap after Dec 10, hear one same-night report, discover the eight promotion news later, or miss it entirely. Old fans may recognize the returning stage songs; a newer fan can encounter them as an origin story. Overseas or distant characters have no presumed broadcast. Choices do not change the group event or any real member’s feelings.',
  related_event_ids: [formerOpeningId, tenthAnniversaryId],
  scope_note: 'This is a source-backed anniversary performance with a separate 9期 career announcement. Keep planned cast, 82-performer retrospective, ticket prices, uncertain lottery result and the eight promotion names distinct. Do not claim all 82 or all eight are in the published preview list, physically present together, or personally met the player. T-shirt distribution is an official recap detail, not a guarantee of player receipt. Link to the 2005 theater opening and 2015 tenth anniversary only as chronology; all player access and memory routes remain fictional and research-only.',
};

const memberTopics = people.map((person) => ({
  id: person.candidateId, generation: person.generation, cohort: '9期', member_id: person.identity.id, member_name_ja: person.name,
  event_date: '2010-12-08', announcement_date: '2010-12-08', known_since: '2010-12-08', kind: 'ninth_generation_team_promotion_announced_at_theater_anniversary',
  participation_role: 'One of eight 9期 research students named in the public promotion announcement. The official recap confirms promotion; the same-night source gives the full name. This record does not assert individual physical stage attendance, a new formal accession date, or an assigned Team.',
  topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, formerOpeningId, tenthAnniversaryId], source_ids: [S[0], S[1], S[2]], claim_ids: [C[2]],
  verification_status: 'One shared 9期 career milestone; no individual reaction, private dialogue, in-person attendance or fan interaction inferred.',
  content_sensitivity: 'public_member_career_announcement_only', member_year_counted: true, research_target_tier: 'other_generations_2_topics',
  playability: 'research_only; a character might learn the promotion news through the post-event report or same-night coverage, but no named member is presented as personally responding to them.',
  date_precision: 'Day-level public promotion-announcement date, not a physical-presence date or effective membership start date.',
  scope_note: 'Share the same documented 9期 milestone across the eight named members. Do not turn the group announcement into eight separate personal scenes or assume every promoted member attended the performance.',
}));

const matrixRow = {
  id: 'H348', subject: '2010 AKB48劇場5周年：原點舞台、82位演者與9期生升格公告', year_range: '2010-12-02/2015-12-08',
  claim_ids: C, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB官方12/2預告記錄12/8劇場5周年特別公演時段、票價、申請渠道與預告出演範圍；AKB官方12/10回顧確認活動完成、82位演者及舞台重演曲目、散場high-touch與周年T恤，並記錄9期八人升格；同晚AKB48＠メモリスト列出八人全名、實際曲目及Team仍未分配。預告名單、82演者、買票觀眾和個人到場彼此分開；故事連結既有2005開幕及2015十周年檔案作時間回聲。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '只在角色能於2010-12-02接觸公告時，才可出現預定入場時間、17:00開放、18:30開演、21:00預定結束與公開票價。通勤距離、地區、年齡／資格、家務、上學、工作和請假影響可否申請；官方預告不提供座位數或抽選機率，不能保證買到或看完。保留申請、放棄、延期、排班撞期、只讀事後官方報告、只看一篇當晚記者紀錄、錯過及完全不知情。官方事後82人是演者總數；不得視作觀眾數。第一代Team A／K、Team B重演歌曲及全員「桜の花びらたち」可喚起老飯記憶；新飯可當成第一次認識劇場起點。9期八人升格記為同一共享生涯話題；升格公告不等同八人皆到場，不填正式入籍日、Team分配、個人反應或玩家私交。high-touch與T恤是報告中的活動收尾，不保證角色參加／取得。所有路徑research-only，runtime／存檔／replay未接入，凍結0.11不改。',
  evidence: [
    ...S.map((id) => `${corpus}/sources.json#${id}`), ...C.map((id) => `${corpus}/claims.json#${id}`),
    `${corpus}/events.json#${eventId}`, ...memberTopics.map((row) => `${corpus}/member-events.json#${row.id}`),
    ...people.map((person) => `${chronology}/member-year-coverage.json#${person.identity.id}@2010`),
    ...people.map((person) => `${chronology}/member-roster-register.json#${person.identity.id}-2010-12-08-promotion-announcement`), reportPath,
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One anniversary group event and eight shared 9期 public promotion-topic candidates; one previously unrecorded 2010 member-year is added from a dated career-status announcement. No physical-presence facts, identities or continuous membership intervals are added; research-only.',
};

const report = `# H348｜劇場5周年：回到最初的舞台，新一批研究生迎來公開升格消息

**研究日期：2026-11-16｜AKB48官方預告、AKB48 Official Blog事後回顧及AKB48＠メモリスト同晚紀錄均已直讀。**本批只擴充研究索引與玩法草稿，不接入 runtime。

## 史實：五年後，劇場把過去帶回現在

2010年12月2日，AKB48官方預告12月8日舉行「AKB48劇場5周年特別記念公演」。公告計劃17:00開放大堂、18:30開演、21:00結束；票價列一般男性3,000円、一般女性及小學生至高中生2,000円。申請仍經劇場票務中心；公告說「MVP入場」及Seven-Eleven公演招待券不可用，「AKB48劇場 2010年100発98中券」可用。官方列Team A、K、B全員與16名研究生，並提醒出演者可能更改；這是事前名單和規則，不是抽中機率或最終出席紀錄。[AKB48官方預告](https://www.akb48.co.jp/news/detailpage/5212)

AKB48 Official Blog於12月10日回顧活動，稱劇場開幕以來最多的82位演者參與。管理層寫到，團隊清晨8時在秋葉原UDX會議室開始排練；初代Team A重演「PARTYが始まるよ」、Team K重演「青春ガールズ」、Team B演出「初日」，然後全體合唱「桜の花びらたち」。報告同時將這些場景與2005年剛開幕時的劇場記憶並置。它描述當晚散場時82位演者為觀眾high-touch送別，並派發5周年T恤；這不表示每位觀眾都一定完成互動或拿到物品。[AKB48 Official Blog事後報告](https://ameblo.jp/akihabara48/entry-10731686349.html)

當晚的AKB48＠メモリスト紀錄寫公演18:35開始、20:58結束，列出11首曲目，也記錄9期研究生八人升格公告。八人為大場美奈、島崎遥香、島田晴香、竹内美宥、永尾まりや、中村麻里子、森杏奈、山内鈴蘭；同一份當日紀錄說當時Team歸屬未決。[同晚公演紀錄](https://akb48.blog.fc2.com/blog-entry-4054.html)

升格公告與到場名單要分開。官方事前研究生名單列16人，沒有中村麻里子；其餘資料不足以逐一證明八人當晚都親身在場。故本索引把八人記成同一個「升格公開宣布」生涯話題，不把這條公告拆成八段虛構舞台遭遇。亦沒有把公告日期當成正式加入日或連續在籍開始日期。

這個周年事件自然接在2005年12月8日劇場開幕之後，亦可與已記錄的2015年劇場十周年事件串成回顧軸。串連只表示角色有機會記得過往；事件的實際結果不會因玩家行動改變。[2005開幕記錄](https://www.akb48.co.jp/about/chronicle/)、[2015十周年研究索引](../../SOURCE_INVENTORY.md)

## 玩家遭遇草稿（未實裝）

### 收到預告：要不要試一晚劇場？

角色只有在2010年12月2日有合理的新聞、官方網頁、朋友轉述或其他資訊渠道時，才會看到公演預告。座位機率、座位數和玩家抽選結果均沒有本批來源證據，所以事件可以提出申請選項，但不能預設抽中。

- **住在關東、學生隔日要上課：**可以先看是否有交通及家庭許可、與家人討論回家時間，或只讀演出公告而不申請。票價可參考官方公告，交通費、家庭態度和實際行程則由玩家背景決定。
- **有夜班或照護責任的上班族：**18:30開演與輪班、加班或照顧時段相撞時，可先不報名、嘗試調班、等下一次普通公演，或留待事後讀報告；休息也可以是選擇。
- **遠方或海外新飯：**即使喜歡AKB，也不會自動有機會去秋葉原。角色可從新聞、雜誌或朋友得知周年演出，亦可完全錯過；不假設當年有適合自己的直播、字幕或海外轉播。
- **已追多年的老飯：**聽到「PARTYが始まるよ」等初期舞台曲目時，可能把回憶帶回2005年；這是個人記憶，不是所有現場觀眾都同樣感受。
- **2010年才剛入坑的人：**可以先因《ヘビーローテーション》或《Beginner》接觸團體，再從周年報告認識劇場的早期公演與期別。新飯不用假裝自己已經追了五年。
- **只在事後接觸到升格消息：**玩家可留意新成員、記住八個名字、暫時看不懂 Team 安排，或不特別追蹤。沒有購票、應援或消費也不扣粉絲度；成員不會因玩家選項而對角色產生真實私人感情。

若角色之後仍在追AKB，2015年十周年回顧可帶出「五年前在原點舞台看過甚麼」的個人記憶；若那時才入坑或已淡出，則只是一則新資料，亦可以沒有任何回響。稱號只應由玩家實際經歷形成，例如「劇場檔案整理員」可以來自多年後自己整理舊報告，而不能因玩家在虛構選項中付款便自動獲得。

## 索引、驗收與缺口

- 新增3來源／3主張／1個團體事件／8個9期共享升格題材；無新增身份、連續在籍區間或實體到場紀錄。
- 大場美奈@2010補入一個由12月8日生涯公告支持的人年記錄；八名成員各加1筆source_linked_lifecycle_topic_date。這8筆是公開生涯話題日期，**不是**實際舞台presence。其他七名成員沿用已存在的人年。完整名冊及人年母數仍unknown。
- 入庫基線：1,445來源／1,452主張／1,103團體事件／4,093成員候選；421身份、991已核人年（完整分母unknown）、2,638日期證據；matrix 335列（334 checks／318 gap／16 partial／1 reference／0 full）。
- 史實缺口：沒有座位容量、申請人數、抽選機率、個人抽選／到場、完整82人名單、八人逐一舞台出席證明或任何地域轉播資料。公告列出的預定出演者不等同最終出席者。
- 本批後累積1,448來源／1,455主張／1,104團體事件／4,101成員候選；421身份、992已核人年（完整分母unknown）、2,646日期證據；matrix 336列（335 checks／319 gap／16 partial／1 reference／0 full）。指定研究validator **352/352 PASS**。
- 全批research-only。未改runtime、存檔、replay或凍結0.11；指定研究validator驗證資料索引，不代表玩法已實裝或實玩。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h348-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const full = path.resolve(root, file);
  if (existsSync(full)) copyFileSync(full, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sources);
data.claims.push(...claims);
data.events.push(groupEvent);
data.memberEvents.push(...memberTopics);

const newYearMembers = [];
for (const person of people) {
  const identity = person.identity;
  const memberTopic = memberTopics.find((row) => row.id === person.candidateId);
  identity.source_ids = Array.from(new Set([...(identity.source_ids ?? []), ...memberTopic.source_ids]));
  identity.membership_years_verified = Array.from(new Set([...(identity.membership_years_verified ?? []), 2010])).sort((a, b) => a - b);
  identity.roster_source_status += '; H348 records a 2010-12-08 shared public promotion announcement only; it does not establish individual stage attendance, formal accession date, team assignment or continuous membership';
  identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
  identity.member_event_candidates.push({ id: person.candidateId, event_date: '2010-12-08', event_year: 2010, kind: memberTopic.kind,
    topic_group: topic, source_ids: memberTopic.source_ids, verification_status: memberTopic.verification_status, counted_toward_member_year_target: true });
  person.cohort.source_ids = Array.from(new Set([...(person.cohort.source_ids ?? []), ...memberTopic.source_ids]));
  person.cohort.verification_status = Array.from(new Set([...(person.cohort.verification_status ?? []),
    'H348 verifies a shared 2010-12-08 promotion announcement for eight 9期 research students; event-topic date only, no individual stage-presence or continuous interval inferred.']));
  if (!person.cohort.membership_years_verified.includes(2010)) person.cohort.membership_years_verified = [...person.cohort.membership_years_verified, 2010].sort((a, b) => a - b);

  let year = person.year;
  if (year) {
    year.counted_topic_ids.push(topic);
    year.counted_topic_count = year.counted_topic_ids.length;
    year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  } else {
    assert(person.name === '大場美奈', `Unexpected missing 2010 member-year for ${person.name}; reconcile before applying.`);
    year = { member_id: identity.id, name_ja: person.name, year: 2010, career_status_source_ids: [S[1], S[2]], cohort_label: '9期',
      counted_topic_count: 1, counted_topic_ids: [topic], generation: 9, assigned_priority_groups: [], reference_topic_count: 2, required_topic_count: 2,
      target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
      id: `${identity.id}@2010`, cohort_labels: ['9期'] };
    data.coverage.member_years.push(year);
    newYearMembers.push(person.name);
  }
}

for (const person of people) {
  data.roster.date_evidence.push({
    member_id: person.identity.id, cohort_label: '9期', cohort_path_labels: ['9期'], fact_type: 'source_linked_lifecycle_topic_date', date_value: '2010-12-08',
    date_precision: 'day_or_source_recorded_precision', event_kind: 'ninth_generation_research_student_promotion_announced_at_theater_anniversary', topic_group: topic,
    source_ids: [S[1], S[2]], status: 'source-backed shared public promotion announcement; not evidence of individual stage presence, effective membership start or team assignment',
    interpretation: 'This is the announcement/topic date only. The eight members share the same documented cohort milestone; no physical attendance, formal accession date, assigned Team or personal reaction is inferred.',
  });
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.known_verified_member_year_records = data.coverage.member_years.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = data.coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
data.coverage.counts.verified_member_year_denominator = null;
data.coverage.updated_at = '2026-11-16';

const nine = data.coverage.cohorts.find((row) => row.cohort_label === '9期');
assert(nine, 'Missing 9期 unified cohort path.');
nine.known_verified_member_year_count = data.coverage.member_years.filter((row) => row.cohort_label === '9期').length;
nine.member_event_candidate_record_count += memberTopics.length;
nine.member_event_candidate_ids.push(...memberTopics.map((row) => row.id));
nine.member_ids = Array.from(new Set([...(nine.member_ids ?? []), ...people.map((person) => person.identity.id)]));
nine.member_year_record_ids = Array.from(new Set([...(nine.member_year_record_ids ?? []), ...people.map((person) => `${person.identity.id}@2010`)]));
data.roster.counts.known_date_presence_member_year_records = data.coverage.member_years.length;
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.counts.full_member_year_denominator = null;
data.roster.counts.full_roster_denominator = null;
data.roster.updated_at = '2026-11-16';

const previousRow = data.matrix.rows.find((row) => row.id === 'H347');
data.matrix.rows.push(Object.assign(JSON.parse(JSON.stringify(previousRow)), {
  ...matrixRow,
}));
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], data[key]);
writeFileSync(path.resolve(root, reportPath), report + '\n', 'utf8');

Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length, member_event_candidates: data.memberEvents.length,
  member_date_evidence_facts: data.roster.counts.member_date_evidence_facts,
  unique_member_identity_records: data.coverage.counts.unique_member_identity_records,
  known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H348', latest_batch: 'H348',
  latest_research_batch_note: 'H348 indexes AKB48 Theater’s fifth-anniversary performance, its scheduled ticket window and completed 82-performer retrospective, plus eight shared 9期 promotion announcement topics. No individual stage attendance or formal accession dates are inferred; research-only.',
  latest_batch_note: 'H348 links the 2005 theater opening, 2010 fifth-anniversary performance and 2015 tenth anniversary as memory chronology, while keeping player access fictional and untested.',
  latest: 'H348: official schedule and retrospective plus same-night fan report; 82 performers, early-stage reprise and eight 9期 promotion announcements; no confirmed lottery or individual attendance.',
  latest_batch_runtime_changed: false, latest_batch_sources_added: 3, latest_batch_claims_added: 3, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 8, latest_batch_member_event_candidates_added: 8, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: newYearMembers.length, latest_batch_member_years_added: newYearMembers.length, latest_batch_new_member_year_names: newYearMembers.map((name) => `${name}@2010`),
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 8, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: people.map((person) => person.name), latest_batch_member_year_pairs: people.map((person) => `${person.name}@2010`),
  latest_batch_topic_counts: { [topic]: 8 }, latest_batch_date_presence_facts_added: 0, h348_date_evidence_facts_added: 8,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H348 ingested; run only the specified R15 research validator. This is not runtime or gameplay verification.', research_validation_run_at: null,
});
data.summary.member_year_coverage = { ...data.summary.member_year_coverage,
  known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null };
write(files.summary, data.summary);

console.log(JSON.stringify({ batch: 'H348', added: { sources: 3, claims: 3, groupEvents: 1, memberTopicCandidates: 8,
  newMemberYears: newYearMembers.length, identities: 0, physicalPresenceFacts: 0, lifecycleTopicDateFacts: 8 },
  totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEventCandidates: data.memberEvents.length,
    identities: data.coverage.counts.unique_member_identity_records, knownMemberYears: data.coverage.counts.known_verified_member_year_records,
    dateEvidenceFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
