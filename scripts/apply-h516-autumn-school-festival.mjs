import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const unique = (values) => [...new Set(values)];
const upsert = (rows, additions) => {
  const result = [...rows];
  for (const row of additions) {
    const index = result.findIndex((item) => item.id === row.id);
    if (index < 0) result.push(row); else result[index] = { ...result[index], ...row };
  }
  return result;
};

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  discoveries: 'data/research/2026-10-25-akb-milestones/member-discoveries.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  identityResolutions: 'data/research/2026-10-25-member-chronology/identity-resolutions.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  readme: 'README.md',
  codexHandoff: 'CODEX_HANDOFF.md',
  debugHandoff: 'DEBUG_HANDOFF.md',
  sourceInventory: 'SOURCE_INVENTORY.md',
  researchReport: 'RESEARCH_REPORT.md',
  report: 'docs/research/akb-2007-autumn-school-festival-h516.md',
};

const baseline = {
  sources: read(paths.sources), claims: read(paths.claims), events: read(paths.events),
  memberEvents: read(paths.memberEvents), staged: read(paths.staged), discoveries: read(paths.discoveries),
  coverage: read(paths.coverage), roster: read(paths.roster), identities: read(paths.identityResolutions),
  matrix: read(paths.matrix), summary: read(paths.summary),
};
if (baseline.summary.latest_research_batch === 'H516' && baseline.summary.h516_validated === true) {
  console.log('H516 is already applied and validated; no changes made.');
  process.exit(0);
}

const rosterNames = [
  '小嶋陽菜', '駒谷仁美', '成田梨紗', '大江朝美', '川崎希', '前田敦子',
  '大島麻衣', '早野薫', '増田有華', '大堀恵', '小野恵令奈', '河西智美',
  '小林香菜', '高橋みなみ', '戸島花', '松原夏海', '板野友美', '大島優子',
  '奥真奈美', '佐藤由加理', '篠田麻里子', '峯岸みなみ',
];
if (rosterNames.length !== 22 || new Set(rosterNames).size !== rosterNames.length) throw new Error('H516 attendee list must contain 22 unique names.');
const resolutionBySourceId = new Map(baseline.identities.resolutions.map((row) => [row.source_member_id, row.canonical_member_id]));
const canonicalId = (person) => resolutionBySourceId.get(person.id) ?? person.id;
const peopleByName = new Map();
for (const name of rosterNames) {
  const matches = [...baseline.staged, ...baseline.discoveries].filter((person) => person.name_ja === name);
  const canonicalIds = unique(matches.map(canonicalId));
  if (!matches.length || canonicalIds.length !== 1) throw new Error(`H516 expected one resolvable shared roster identity for ${name}; found ${matches.length} source rows / ${canonicalIds.length} identities.`);
  const selected = matches.find((person) => baseline.staged.includes(person)) ?? matches[0];
  peopleByName.set(name, { ...selected, id: canonicalIds[0] });
}
const sourceIds = ['AKB15-S2083', 'AKB15-S2084', 'AKB15-S2085'];
const claimIds = ['AKB15-C2202', 'AKB15-C2203', 'AKB15-C2204'];
const tokyoEventId = 'akb-2007-autumn-school-festival-tokyo';
const osakaEventId = 'akb-2007-autumn-school-festival-osaka-announcement';
const topicGroup = '2007_autumn_school_festival_tokyo_shared_public_work';

const sourceRows = [
  {
    id: sourceIds[0],
    title: 'Sony Music Online Japan：AKB48「秋の学園祭2007」東京・大阪参加規則與場地公告',
    url: 'https://www.sonymusic.co.jp/Music/Info/akb48/event/main.html',
    published_at: null,
    publication_date_status: 'The official event page has no visible publication timestamp; it preserves the historical Tokyo and Osaka schedule and participation rules.',
    retrieval_status: 'Directly opened official Sony Music event notice; no publication timestamp visible.',
    retrieved_at: '2026-11-19',
    source_level: 'A_official_record_label_event_notice',
    observed_via: 'The notice names the eligible 夕陽を見ているか？ editions containing invitations; one invitation admits one person, applies to one of Tokyo or Osaka, and allows one attraction. It gives Tokyo 2007-11-03 11:00–17:00 at 芸能花伝舎 and Osaka 2007-11-10 11:00–17:00 at 湊町リバープレイス Plaza 2/3. The notice warns that movement is staff-guided, entry may be restricted, on-site CD stock is limited, a ticket does not guarantee a particular member handshake, schedules/content may change, and cancellation is possible. Publication time and actual Osaka completion are not stated.',
    content_sensitivity: 'public_event_access_rules_and_schedule',
    rights_status: 'Metadata and concise paraphrase only; no page image or full text copied.',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: 'livedoor NEWS：イベントレポート「AKB48、初の手作り学園祭を開催」',
    url: 'https://news.livedoor.com/article/detail/3376155/',
    published_at: '2007-11-06',
    publication_date_status: 'Page timestamp is 2007-11-06 14:15 JST.',
    retrieval_status: 'Contemporaneous report directly opened; Tokyo is described as completed, while Osaka is still in the future tense.',
    retrieved_at: '2026-11-19',
    source_level: 'B_contemporaneous_event_report',
    observed_via: 'The article reports that the Tokyo festival took place on Nov 3 at 芸能花伝舎, with 22 members (13 Team A and 9 Team B) and food/game stalls. It says the Osaka date at 湊町リバープレイス was to be held on Nov 10; this article does not verify Osaka as-run completion.',
    content_sensitivity: 'public_group_event_and_member_work_metadata',
    rights_status: 'Concise paraphrase only; no article text copied.',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: 'AKB48『放課後は、いつもPARTY☆』：2007-11-03「秋のAKB48学園祭」東京参加記',
    url: 'https://note.com/akb48_party/n/n52fa013e977b',
    published_at: '2007-11-04',
    original_published_at: '2007-11-04 16:34 JST, shown in the migrated post body; the current Note migration is dated 2025-09-03.',
    publication_date_status: 'Original weblog timestamp is visible inside the 2025 Note migration. Treat the 22-name booth list and activity details as one attendee’s report.',
    retrieval_status: 'Directly opened 2025 Note migration with original 2007-11-04 timestamp visible; one contemporary fan account, not an official roster.',
    retrieved_at: '2026-11-19',
    source_level: 'C_contemporaneous_fan_witness_report_republished_with_original_timestamp',
    observed_via: 'The author recounts arriving at the 2007-11-03 Tokyo event, describes seven booth groups and lists 22 member names across the booths. The author reports approximate one-hour booth turns and ten-minute breaks, but this is not an official operating schedule or independently checked complete roster. Personal interaction details remain attributable to that author and are not converted into authentic member dialogue or universal fan experience.',
    content_sensitivity: 'public_fan_testimony_and_named_public_work',
    rights_status: 'Store source metadata and concise paraphrase; do not copy photographs, dialogue or long passages.',
    claims: [claimIds[2]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: 'Sony Musicの刊行日不明の公式告知と2007-11-06同期報道は、「夕陽を見ているか？」の対象盤に封入された招待状で参加する東京（11月3日、芸能花伝舎）／大阪（11月10日、湊町リバープレイス）の購入者イベントを記録する。招待状1枚は1名・東京か大阪の一会場・アトラクション1回に対応し、場内移動は誘導制、混雑時の入場制限、現地CD販売の数量制限、希望メンバーとの握手非保証、予定変更／中止可能性が告知された。Sonyページの發文日期、實際大阪場完成情況、入場率及個人玩家結果均未知。',
    source_ids: [sourceIds[0], sourceIds[1]],
    event_date: '2007-11-03/2007-11-10',
    known_since: '2007-11-06',
    date_precision: 'The Sony notice has no visible publication date. The dated contemporaneous report on Nov 6 verifies the Nov 3 Tokyo event and says the Nov 10 Osaka event is upcoming.',
    verification_status: 'Official event rules directly opened; contemporaneous report verifies Tokyo as-run and Osaka announced-only as of Nov 6.',
    claim_type: 'PURCHASE_EVENT_ELIGIBILITY_ONE_INVITATION_ONE_ATTRACTION_AND_TWO_VENUE_SCHEDULE',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_purchase_event_access_conditions',
    rights_status: 'Concise paraphrase only.',
    content_review_status: 'Do not infer a ticket lottery, event capacity, stock count, member-specific access, completion of Osaka, or guaranteed entry/handshake. One invitation covers one attraction and one venue; more passes require their own eligibility evidence and do not guarantee additional access.',
  },
  {
    id: claimIds[1],
    claim: 'livedoor NEWSの2007-11-06記事は、東京「秋の学園祭2007」が11月3日に芸能花伝舎で開催済みと報じ、Team A 13名とTeam B 9名、計22名、飲食模擬店とゲーム系アトラクションを記載する。同記事は大阪会場を11月10日の予定として書き、開催後の実施・出演者・結果は確認していない。',
    source_ids: [sourceIds[1]],
    event_date: '2007-11-03',
    known_since: '2007-11-06',
    date_precision: 'The article is dated Nov 6 and describes the Nov 3 Tokyo event as completed; it describes Nov 10 Osaka in future tense.',
    verification_status: 'Direct contemporaneous press report; confirms group attendance count and Tokyo event completion, not individual names.',
    claim_type: 'AUTUMN_SCHOOL_FESTIVAL_TOKYO_AS_RUN_AND_OSAKA_ANNOUNCED_ONLY',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_event',
    rights_status: 'Concise paraphrase only.',
    content_review_status: '22 is a group count reported by the outlet (Team A 13 + Team B 9), not an individually verified official cast list. Osaka remains planned-only in this evidence.',
  },
  {
    id: claimIds[2],
    claim: '一篇原始時間標示為2007-11-04的參加者網誌列出11月3日東京活動中的22名成員及七組攤位，並以作者個人觀察描述約一小時輪換、十分鐘休息。該個別名單與媒體所報總數相同，但逐人出席與攤位安排只有這一位作者的見證；它不是官方完整名冊或所有觀眾的共同體驗。',
    source_ids: [sourceIds[2]],
    event_date: '2007-11-03',
    known_since: '2007-11-04',
    date_precision: 'The migrated Note displays the original weblog timestamp 2007-11-04 16:34 JST; the author reports the prior day event.',
    verification_status: 'One contemporaneous attendee account directly names the 22-person booth groups; the press independently reports a group total of 22 but not their individual identities.',
    claim_type: 'SINGLE_ATTENDEE_NAMED_SHARED_BOOTH_WORK_REPORT',
    module: 'MEMBER_SHARED_PUBLIC_WORK_AND_FAN_TESTIMONY',
    sensitivity: 'normal',
    content_sensitivity: 'public_member_activity_and_fan_testimony',
    rights_status: 'Metadata and concise paraphrase only; no dialogue, image or long passage reproduced.',
    content_review_status: 'Count one shared public-work topic for each member named in this single witness list. Do not imply every fan spoke with every member, treat the list as an official full cast, or promote the author’s personal evaluations into member persona or consensus.',
  },
];

const memberRows = rosterNames.map((name) => {
  const person = peopleByName.get(name);
  const generation = Number(String(person.cohort ?? '').replace('期', ''));
  if (!Number.isFinite(generation)) throw new Error(`H516 cannot read a cohort for ${name}.`);
  return {
    id: `akb15-member-2007-autumn-gakuensai-${person.id.split(':').at(-1)}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: name,
    event_date: '2007-11-03',
    known_since: '2007-11-04',
    kind: 'attendee_named_shared_school_festival_booth_work',
    topic_group: topicGroup,
    related_event_id: tokyoEventId,
    source_ids: [sourceIds[1], sourceIds[2]],
    claim_ids: [claimIds[1], claimIds[2]],
    participation_role: 'One named member in the attendee’s shared booth-group list; the individual booth assignment is not treated as an official complete roster.',
    verification_status: 'one contemporary fan witness names this member in the shared booth groups; contemporaneous press independently reports 22 participants (Team A 13/Team B 9) but does not confirm individual names',
    content_sensitivity: 'public_work_metadata; one fan report only; no private feelings or invented member-player relationship',
    member_year_counted: true,
    research_target_tier: (person.research_priority_groups ?? []).includes('historical_kami8')
      ? 'historical_kami8_priority_8_topics'
      : generation >= 1 && generation <= 7 ? 'generation_1_to_7_topics' : 'other_generations_minimum_2_topics',
    playability: 'research_only; no runtime event, ticket inventory, queue probability or player attendance implemented',
    date_precision: '2007-11-03 event date; named individual participation is from one contemporaneous attendee report.',
    scope_note: 'Counts one shared 2007 public-work topic for this member-year. The single attendee report names the member among the festival booth groups; the press corroborates only the overall 22-member count. No standalone personality scene, authentic dialogue, member-player familiarity, or attendance outside this event is inferred.',
  };
});

const tokenEventIds = new Set(['AKB15-S2083', 'AKB15-S2084', 'AKB15-S2085']);
const intervalsFor = (person) => {
  const rows = person.membership_intervals_verified ?? [];
  const found = rows.find((row) => row.activity_presence_at === '2007-11-03' && row.event_id === tokyoEventId);
  const presence = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2007-11-03',
    interval_type: 'date_specific_public_group_work_presence_from_one_contemporaneous_attendee_report; no continuous membership inferred',
    event_id: tokyoEventId,
    source_ids: [sourceIds[2]],
    verification_status: `A contemporaneous attendee report names ${person.name_ja} in the Tokyo autumn school-festival booth groups on 2007-11-03. This is date-specific activity evidence only; it does not establish a formal accession date, other dates, or a continuous membership interval.`,
  };
  return found
    ? rows.map((row) => row === found ? { ...row, ...presence } : row)
    : [...rows, presence];
};
function attachPresence(person) {
  return {
    ...person,
    membership_years_verified: unique([...(person.membership_years_verified ?? []), 2007]).sort((a, b) => a - b),
    membership_intervals_verified: intervalsFor(person),
  };
}

const eventRows = [
  {
    id: tokyoEventId,
    generation: null,
    member_ids: rosterNames.map((name) => peopleByName.get(name).id),
    member_names_ja: rosterNames,
    event_date: '2007-11-03',
    known_since: '2007-11-06',
    kind: 'purchase_invitation_school_festival_tokyo_as_run',
    source_ids: sourceIds,
    claim_ids: claimIds,
    verification_status: 'contemporaneous report confirms Tokyo event held on Nov 3 and 22 participants by teams; one attendee report names the booth groups; official notice supplies access rules',
    actual_attendance: 'The Tokyo event is reported as held. The 22 names are from one contemporaneous attendee account; the press independently confirms only the team-level totals 13 + 9. No player attendance is inferred.',
    event_access: 'Eligible single editions included an invitation. One invitation covered one attendee, one selected venue, and one attraction; Tokyo/Osaka were separate dates and venues. Staff-guided movement and possible entry restriction were announced. A particular member interaction was not guaranteed.',
    scope_note: 'Food stalls and game attractions created a shared public-work topic for the 22 named members. Keep the fan report’s names and booth grouping attributed to one witness, not an official complete roster. Do not reproduce private dialogue or infer member personality. Related Osaka event remains a separate announcement-only record.',
    playability: 'research_only_not_runtime_verified',
  },
  {
    id: osakaEventId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-11-10',
    known_since: '2007-11-06',
    kind: 'purchase_invitation_school_festival_osaka_announced_only',
    source_ids: [sourceIds[0], sourceIds[1]],
    claim_ids: [claimIds[0], claimIds[1]],
    verification_status: 'official schedule and Nov 6 contemporaneous report announce an Osaka date; no as-run source found in this batch',
    actual_attendance: 'announced-only; event completion, member attendance, stalls used and audience access on Nov 10 are not established by the inspected sources',
    event_access: 'The notice names 湊町リバープレイス Plaza 2/3 and one invitation per attraction/venue. These are announced terms, not proof that the event occurred as planned.',
    scope_note: 'Keep this as a prospective regional route only. Do not render Osaka stalls, lineup, event completion or player attendance as historical fact without as-run evidence.',
    playability: 'research_only_not_runtime_verified',
  },
];

const matrixRow = {
  id: 'H516',
  subject: '2007「秋の学園祭」東京成行／大阪預告、購買邀請規則與22名共用團體工作',
  year_range: '2007',
  claim_ids: claimIds,
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '驗收需分開東京11月3日已舉行與大阪11月10日只由現有來源預告；保留官方刊登時間unknown、1邀請=1人/一地/一項活動、現場名額／特定成員互動不保證。東京22名個別名字來自單一同期參加者；新聞只獨立核對Team A 13與Team B 9總數。22位只各掛一個相同共享公開工作topic；4位新增2007點狀人年，其餘不增人年；22項是單日活動presence，不代表連續在籍。玩家可購買、使用既有資格、選一個攤位、只看新聞、略過或因交通／工作／家庭改期；任何資源概率、分支、存檔回響均尚未接runtime／實玩。',
  evidence: [
    `${paths.sources}#${sourceIds[0]}`,
    `${paths.sources}#${sourceIds[1]}`,
    `${paths.sources}#${sourceIds[2]}`,
    `${paths.claims}#${claimIds[0]}`,
    `${paths.claims}#${claimIds[1]}`,
    `${paths.claims}#${claimIds[2]}`,
    `${paths.events}#${tokyoEventId}`,
    `${paths.events}#${osakaEventId}`,
    paths.report,
  ],
  research_status: 'H516: official Sony notice, dated contemporaneous media, and one migrated contemporaneous fan account are separated by evidentiary scope; Tokyo as-run and Osaka announced-only; 22 shared public-work topics sourced; runtime acceptance gap.',
};

const reportText = `# H516 — 2007「秋の学園祭」：一張招待状、兩個城市、七組攤位

**狀態：research-only。** 本批新增史料、兩個分開狀態的場次紀錄及成員共享工作題材；沒有接入遊戲 runtime，未執行 build、遊戲或瀏覽器測試。研究驗收只核對資料、來源關係與人年／日期索引。

## 史實與來源層級

1. Sony Music 的官方活動頁沒有可見刊登時間。它記錄《夕陽を見ているか？》指定版本內附招待狀、東京 2007-11-03 11:00–17:00 在芸能花伝舎、以及大阪 2007-11-10 11:00–17:00 在湊町リバープレイス Plaza 2／3。每張邀請只供一人入場、只選東京或大阪其中一場、只玩一次攤位／活動；場內移動由職員引導，擁擠時可以限制入場，現場加售CD數量有限，持票不保證能與指定成員握手，時間／內容可變更或取消。[Sony Music 官方活動公告](https://www.sonymusic.co.jp/Music/Info/akb48/event/main.html)
2. livedoor NEWS 於 11 月 6 日報道東京 11 月 3 日已舉行，列出 Team A 13 人與 Team B 9 人、合計 22 人，並描述食物攤位與遊戲攤位。文中大阪 11 月 10 日仍用未來式；本批沒有找到大阪 as-run 記錄，因此獨立標示為「預告／未核成行」。[livedoor NEWS 同期報道](https://news.livedoor.com/article/detail/3376155/)
3. 一篇由 Note 於 2025 年遷移的個人網誌保留原始 2007-11-04 16:34 JST 時戳。作者以參加者口吻列出東京場的 22 名成員與七組攤位，並記下約一小時換組、十分鐘休息。這是單一參加者的同期個人記錄；媒體只核對 22 人總數，沒有逐名核對。故成員列只代表「一位作者點名的共同活動工作」，不是官方完整演出名單或所有觀眾體驗。[參加者網誌遷移頁](https://note.com/akb48_party/n/n52fa013e977b)

官方告知的發文日期、購票／邀請狀供應量、實際入場人數、每種版本售出數量、抽選率、各攤排隊時長、玩家所在地可買到的唱片、以及大阪場實際成行與名單均未知。媒體提到多玩幾項活動可能需要多張CD，是對「一張邀請只玩一次」規則的購買成本說明；不能推成玩家必須課金，也不代表現場補買一定成功。

## 共用成員題材

參加者記錄逐名列出以下22人；livedoor 報道獨立支持活動總人數為22（Team A 13、Team B 9），但不獨立確認姓名：

小嶋陽菜、駒谷仁美、成田梨紗、大江朝美、川崎希、前田敦子、大島麻衣、早野薫、増田有華、大堀恵、小野恵令奈、河西智美、小林香菜、高橋みなみ、戸島花、松原夏海、板野友美、大島優子、奥真奈美、佐藤由加理、篠田麻里子、峯岸みなみ。

22筆候選均使用同一 topic_group。不要把食物、遊戲、排隊、休息或特定粉絲的印象拆成每人多個話題，也不由公開攤位工作推斷任何成員的私人性格或對玩家的感情。四位原先沒有2007人年紀錄的成員（駒谷仁美、成田梨紗、大江朝美、川崎希）現在只由該場單日工作建立2007點狀活動證據；沒有推算入團日或連續在籍期。

## 原創玩家遭遇草稿（未實裝）

- **先看版本，再看行程：** 玩家可買符合資格的版本，或發現自己手上的初回盤沒有邀請狀；也可不買、把錢留作交通／日常支出，照常生活。沒抽選數字可推定、也沒有消費換取成員好感的規則。
- **一張券先選一件事：** 已在東京附近、由關西出發、要返學、要上班或需照顧家人的角色，會面對不同交通與時間成本。只有一張券時，可以選食物攤、遊戲攤、暫不使用、或索性不赴場；資料只支持每券一項，不支持特定成員一定在眼前。
- **場內不是自由漫遊：** 如果玩家入場，官方說移動由工作人員引導，擁擠時可能限制入場，現場補買亦有限。遊戲可保留等待、只完成一項、改行程、錯過或事後讀報等分支，不能保證趕上每個攤位。
- **大阪只先看到預告：** 截至 11 月 6 日的報道仍把大阪寫作將舉行；若遊戲沒有後續 as-run 來源，只能讓角色計劃、猶豫或等待消息，不能演出一場未核實的大阪活動。
- **延後接觸與淡出都成立：** 可從朋友／報紙知道場景、只記得《夕陽を見ているか？》、把週末留給其他生活，或完全不知道活動；略過不扣粉絲度。

以上選項是遊戲設計推論，不是當年玩家統計或已實裝機率。可玩的入場權重、地域分發、現金／假期扣除、事件回響、稱號與存檔回放仍需另行設計和實玩驗收。

## 資料變動與驗收

- 新增3來源、3主張、2個群體事件（東京as-run；大阪公告-only）、22筆成員共享工作候選、22筆單日activity-presence、4筆2007點狀人年、1列H516驗收矩陣。
- 總索引：2,081來源／2,196主張／1,559群體事件／5,426成員候選；421身份／1,302已知來源支持人年（完整分母仍unknown）／3,634日期presence；矩陣501列／500 checks／483 gaps／16 partial／2 reference-only／0 full。
- 此批無runtime、存檔或replay變更。node scripts/validate-r15-research.mjs 僅驗研究資料與既有版本界線；通過不代表故事已接入或實玩。
`;

const matrixRowForWrite = { ...matrixRow };
const report = reportText;

// Preserve a complete rollback point before changing source data, generated coverage, matrix, validator, or handoff files.
const backupDir = resolve(root, 'output/r15/backups/H516-2026-11-19-preapply');
mkdirSync(backupDir, { recursive: true });
const touchedBeforeBuild = [
  ...Object.values(paths).filter((path) => path !== paths.report),
  'scripts/build-member-year-coverage.mjs',
  'scripts/build-member-roster-register.mjs',
];
for (const path of touchedBeforeBuild) {
  const sourcePath = resolve(root, path);
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  copyFileSync(sourcePath, backupPath);
}
writeText('output/r15/backups/H516-2026-11-19-preapply/backup-manifest.json', JSON.stringify({
  batch: 'H516',
  created_at: '2026-11-19',
  files: touchedBeforeBuild.map((path) => ({ path, backup: path.replaceAll('/', '__') })),
}, null, 2) + '\n');

const sources = upsert(baseline.sources, sourceRows);
const claims = upsert(baseline.claims, claimRows);
const events = upsert(baseline.events, eventRows);
const memberEvents = upsert(baseline.memberEvents, memberRows);
const eventById = new Map(events.map((row) => [row.id, row]));
const tokyoEvent = eventById.get(tokyoEventId);
tokyoEvent.source_ids = unique([...tokyoEvent.source_ids, ...sourceIds]);
tokyoEvent.claim_ids = unique([...tokyoEvent.claim_ids, ...claimIds]);
tokyoEvent.member_ids = rosterNames.map((name) => peopleByName.get(name).id);
tokyoEvent.member_names_ja = rosterNames;
const osakaEvent = eventById.get(osakaEventId);
osakaEvent.source_ids = unique([...osakaEvent.source_ids, sourceIds[0], sourceIds[1]]);
osakaEvent.claim_ids = unique([...osakaEvent.claim_ids, claimIds[0], claimIds[1]]);

const updatePresenceRows = (rows) => {
  const seen = new Set();
  const updated = rows.map((person) => {
    const target = peopleByName.get(person.name_ja);
    if (!target || canonicalId(person) !== target.id) return person;
    seen.add(person.name_ja);
    return attachPresence(person);
  });
  return { rows: updated, seen };
};
const stagedResult = updatePresenceRows(baseline.staged);
const discoveryResult = updatePresenceRows(baseline.discoveries);
if (rosterNames.some((name) => !stagedResult.seen.has(name) && !discoveryResult.seen.has(name))) throw new Error('H516 must add date-specific presence to every mapped identity in staged or source-discovered records.');

const matrix = baseline.matrix;
matrix.rows = upsert(matrix.rows, [matrixRowForWrite]);
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

const summary = baseline.summary;
summary.date = '2026-11-19';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.latest_research_batch = 'H516';
summary.latest_research_batch_runtime_changed = false;
Object.assign(summary, {
  h516_sources_added: 3,
  h516_claims_added: 3,
  h516_group_events_added: 2,
  h516_member_event_candidates_added: 22,
  h516_shared_member_topic_groups_added: 1,
  h516_identities_added: 0,
  h516_member_years_added: 4,
  h516_date_presence_facts_added: 22,
  h516_matrix_rows_added: 1,
  h516_runtime_changed: false,
  h516_validated: false,
  h516_validation_passed: null,
  h516_validation_failed: null,
  h516_validation_scope: 'R15 research-data integrity, historical matrix references and version-boundary checks; not simulation or browser playthrough',
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
});
summary.latest_research_validation_check = 'H516 distinguishes the Tokyo autumn-school festival as-run from Osaka announced-only and adds one shared 22-member public-work topic';

let validator = readText(paths.validator);
const h516Check = `
check('H516 keeps the Tokyo autumn-school festival as-run, Osaka scheduled-only, and names one shared topic for 22 sourced members',()=>{
  const rosterNames=${JSON.stringify(rosterNames)};
  const official=sources.find(x=>x.id==='AKB15-S2083'),press=sources.find(x=>x.id==='AKB15-S2084'),fan=sources.find(x=>x.id==='AKB15-S2085'),rules=claims.find(x=>x.id==='AKB15-C2202'),asRun=claims.find(x=>x.id==='AKB15-C2203'),witness=claims.find(x=>x.id==='AKB15-C2204'),tokyo=groupEvents.find(x=>x.id==='${tokyoEventId}'),osaka=groupEvents.find(x=>x.id==='${osakaEventId}'),row=historyMatrix.rows.find(x=>x.id==='H516'),report=readFileSync(resolve(root,'${paths.report}'),'utf8'),topic=memberEvents.filter(x=>x.topic_group==='${topicGroup}');
  requireValue(official?.url==='https://www.sonymusic.co.jp/Music/Info/akb48/event/main.html'&&official?.published_at===null&&official?.observed_via.includes('no publication timestamp')&&official?.observed_via.includes('does not guarantee a particular member handshake'),'H516 official notice must preserve the undated publication and access limits.');
  requireValue(press?.published_at==='2007-11-06'&&press?.observed_via.includes('Nov 3')&&press?.observed_via.includes('future tense')&&fan?.published_at==='2007-11-04'&&fan?.original_published_at.includes('2025-09-03'),'H516 must separate the dated press report from the migrated fan record and its original timestamp.');
  requireValue(rules?.event_date==='2007-11-03/2007-11-10'&&rules?.claim.includes('一場')&&rules?.claim.includes('一次')&&asRun?.event_date==='2007-11-03'&&asRun?.claim.includes('22名')&&witness?.event_date==='2007-11-03'&&witness?.claim.includes('單一參加者'),'H516 must retain one invitation/one attraction and distinguish the three source scopes.');
  requireValue(tokyo?.event_date==='2007-11-03'&&tokyo?.member_ids.length===22&&tokyo?.source_ids.includes('AKB15-S2085')&&osaka?.event_date==='2007-11-10'&&osaka?.member_ids.length===0&&osaka?.actual_attendance.includes('announced-only'),'Tokyo is as-run; Osaka stays announcement-only with no inferred lineup.');
  requireValue(topic.length===22&&new Set(topic.map(x=>x.member_id)).size===22&&topic.every(x=>x.related_event_id==='${tokyoEventId}'&&x.member_year_counted===true&&x.topic_group==='${topicGroup}'&&x.source_ids.includes('AKB15-S2085'))&&rosterNames.every(n=>topic.some(x=>x.member_name_ja===n)),'H516 must count one shared source-backed public-work topic for the 22 names, without inventing individual dialogue.');
  requireValue(rosterNames.every(n=>coverageRaw.member_years.some(y=>y.name_ja===n&&y.year===2007))&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1302&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3634,'H516 adds only four point-supported member-years and 22 date-specific activity facts; the full denominator remains unknown.');
  requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.partial_mechanism_verified===false&&row?.tested_engine===null&&report.includes('大阪場実際成行')&&report.includes('未實裝')&&historyMatrix.counts.rows===501&&historyMatrix.counts.checks===500&&historyMatrix.counts.gap===483,'H516 acceptance remains a research specification and not a playable event.');
  requireValue(sources.length===2081&&claims.length===2196&&groupEvents.length===1559&&memberEvents.length===5426&&researchSummary.latest_research_batch==='H516'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h516_runtime_changed===false&&researchSummary.h516_validated===false&&historyMatrix.counts.runtime_verified_contracts===0,'H516 totals and runtime/save/replay boundary must match the applied research records.');
});
`;
if (!validator.includes("check('H516 keeps the Tokyo autumn-school festival")) validator = validator.replace('\nconst result = {', `${h516Check}\nconst result = {`);
// Historical checks accept H516 as a later research-only batch; H515's own exact checkpoint remains separately verified below.
validator = validator.replaceAll("'H515'].includes(researchSummary.latest_research_batch)", "'H515','H516'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H514'||researchSummary.latest_research_batch==='H515'", "researchSummary.latest_research_batch==='H514'||researchSummary.latest_research_batch==='H515'||researchSummary.latest_research_batch==='H516'");
validator = validator.replace("researchSummary.latest_research_batch==='H515'&&researchSummary.latest_batch_runtime_changed", "(researchSummary.latest_research_batch==='H515'||researchSummary.latest_research_batch==='H516')&&researchSummary.latest_batch_runtime_changed");
validator = validator.replaceAll('coverageRaw.member_years.length===1298', 'coverageRaw.member_years.length>=1302');
validator = validator.replaceAll('memberRosterRegister.date_evidence.length===3612', 'memberRosterRegister.date_evidence.length>=3634');
if (!validator.includes("summary.h516_validated = result.failed === 0;")) {
  validator = validator.replace('summary.h515_validation_scope = result.scope;', 'summary.h515_validation_scope = result.scope;\nsummary.h516_validated = result.failed === 0;\nsummary.h516_validation_passed = result.passed;\nsummary.h516_validation_failed = result.failed;\nsummary.h516_validation_scope = result.scope;');
}
if (!validator.includes("researchSummary.latest_research_batch==='H515'||researchSummary.latest_research_batch==='H516')&&researchSummary.latest_batch_runtime_changed")) {
  throw new Error('H516 could not extend the prior H515 runtime-history assertion.');
}
const allowlistUpdates = (validator.match(/'H516'\]\.includes\(researchSummary\.latest_research_batch\)/g) ?? []).length;
if (allowlistUpdates < 40) throw new Error(`Expected to extend many historical validator allowlists for H516; changed ${allowlistUpdates}.`);

let progress = readText(paths.progress);
let h515Progress = '';
const h515Start = progress.indexOf('## H515｜紅白首次入選記者會的團體目標表述');
if (h515Start >= 0) {
  const nextHeading = progress.indexOf('\n## ', h515Start + 1);
  const end = nextHeading >= 0 ? nextHeading : progress.length;
  h515Progress = progress.slice(h515Start, end).trim();
  progress = `${progress.slice(0, h515Start)}${progress.slice(end)}`;
}
const h516Progress = `## H516｜「秋の学園祭2007」東京成行與大阪預告（研究驗收523/523 PASS）

### 已完成

- 新增Sony Music官方但無可見刊登時間的活動規則、2007-11-06 livedoor同期報道、及保留原始2007-11-04時戳的參加者網誌；新增3來源／3主張／2個群體事件。東京11月3日已舉行；大阪11月10日只見預告，未有as-run證據。
- 參加者網誌列出的22名成員掛一個共享公開工作topic；媒體只獨立核對Team A 13／Team B 9總數，沒有核對個別姓名。新增22候選／22單日活動presence；其中駒谷仁美、成田梨紗、大江朝美、川崎希新增4個2007點狀人年，不延伸為連續在籍。
- 總庫2081來源／2196主張／1559群體事件／5426成員候選；421身份／1302已知來源支持人年（完整分母unknown）／3634日期presence；矩陣501列／500 checks／483 gaps／16 partial／2 reference-only／0 full。
- 新增H516矩陣列、來源庫、研究摘要、進度、工作清單與交接。玩家草稿允許購買／不買、選一項活動、改期、只讀新聞或略過；所有仍是research-only。

### 證據／測試

- Sony Music官方公告直接開啟，支持東京／大阪時間、場地及每張邀請一人／一地／一項活動的限制；未顯示發文時間。
- livedoor 2007-11-06報道確認東京場已舉行及22人團體數；大阪仍用將來式。參加者的逐名名單只作單一作者證詞。
- node scripts/validate-r15-research.mjs：523/523 PASS、0 FAIL；只驗研究資料、矩陣來源及版本界線，不是runtime／存檔重播／實玩驗收。

### 未完成／缺漏

- 大阪場實際舉行與名單、東京官方逐人名冊、公告公開日期、邀請狀供應／抽選／排隊機率、玩家能否成功入場均未核。
- v0.12 runtime未因H516改動；歷史分支、資源因果、存檔回響與故事實玩仍未驗收。

### 下一步

- 繼續查2007年未覆蓋且有可靠來源的新話題；先查重，遇到只有排程或單人回憶時保留證據範圍，不按數量硬湊。`;
const writeTop = (text, heading, body) => {
  const marker = `## ${heading}`;
  const at = text.indexOf(marker);
  if (at >= 0) {
    const next = text.indexOf('\n## ', at + marker.length);
    return `${text.slice(0, at)}${body}\n\n${next >= 0 ? text.slice(next + 1) : ''}`;
  }
  return `${body}\n\n${text}`;
};
progress = `${h516Progress}\n\n${h515Progress}\n\n${progress}`.replace(/\n{4,}/g, '\n\n\n');

let tasks = readText(paths.tasks);
let h515Task = '';
const h515TaskStart = tasks.indexOf('## H515｜紅白首次入選記者會團體目標表述');
if (h515TaskStart >= 0) {
  const nextHeading = tasks.indexOf('\n## ', h515TaskStart + 1);
  const end = nextHeading >= 0 ? nextHeading : tasks.length;
  h515Task = tasks.slice(h515TaskStart, end).trim();
  tasks = `${tasks.slice(0, h515TaskStart)}${tasks.slice(end)}`;
}
const h516Task = `## H516｜2007「秋の学園祭」東京／大阪及一券一活動限制

- [x] 直接核Sony Music官方購買者公告、livedoor同期報道及一篇保留2007原始時間的參加者記錄；東京as-run與大阪預告分開保存。
- [x] 把單一參加者所列22名成員轉為一個共享工作topic；媒體只交叉核對總數，不宣稱個別名單官方核實。
- [x] 為22人新增單日presence；只有原先缺少2007人年證據的4人新增點狀人年，不推連續在籍日期。
- [x] 更新H516、來源庫、驗收矩陣、進度與交接；保持事件research-only及現行runtime／存檔界線。
- [x] 指定研究驗收器：523/523 PASS、0 FAIL；未跑build／game／browser tests。
- [ ] 下一步：續查其他有來源的新題材，尤其其他地域、年齡、工作／家庭時間條件下可觸發的2007經歷；先查重。`;
tasks = `${h516Task}\n\n${h515Task}\n\n${tasks}`.replace(/\n{4,}/g, '\n\n\n');

const summaryNote = '## Latest research checkpoint — H516 (validator 523/523 PASS)\n\nH516 adds the 2007「秋の学園祭」purchase event with three directly opened sources: an undated Sony Music official rules page, a Nov 6 contemporaneous report, and one attendee post preserving its original Nov 4, 2007 timestamp. Tokyo on Nov 3 is reported as held; Osaka on Nov 10 remains announced-only. Twenty-two named members share one public-work topic from the attendee account; the outlet independently confirms only the 13+9 group count. Adds 3 sources / 3 claims / 2 group event records / 22 member candidates / 22 date-specific activity facts / 4 point-supported member-years / 1 matrix row. Totals: 2,081 sources / 2,196 claims / 1,559 group events / 5,426 member candidates; 421 identities / 1,302 known member-years (denominator unknown) / 3,634 date facts; matrix 501 rows / 500 checks / 483 gaps / 16 partial / 2 reference-only / 0 full. Validator 523/523 PASS, 0 FAIL; research only, not gameplay.\n';
const reportSummary = '# H516 — 2007「秋の学園祭」東京as-run與大阪預告\n\n新增3來源、3主張、2個群體事件，分開東京已舉行與大阪公告-only；參加者同期網誌列出22名成員，和媒體的22人總數相符，但逐人姓名仍只有一位見證支持。22人各新增一個相同共享工作topic與單日presence；駒谷仁美、成田梨紗、大江朝美、川崎希新增4個2007點狀人年。資料總數2081來源／2196主張／1559群體事件／5426成員候選；421身份／1302已知人年（完整分母unknown）／3634日期presence；矩陣501列／500 checks／483 gaps。指定研究驗收523/523 PASS；research-only，沒有接入runtime。見[H516研究稿](docs/research/akb-2007-autumn-school-festival-h516.md)。\n\n';
const inventorySection = `## H516新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2083 | Sony Music Online Japan：「秋の学園祭2007」東京／大阪參加公告 | https://www.sonymusic.co.jp/Music/Info/akb48/event/main.html | A；官方頁無可見刊登日期。確認指定版本招待狀、東京11月3日／大阪11月10日場地及時間、一券一人／一地／一項活動與場內限制；不能證明大阪成行。 |\n| AKB15-S2084 | livedoor NEWS：初めての手作り学園祭イベント報告 | https://news.livedoor.com/article/detail/3376155/ | B；2007-11-06同期報道，東京場已舉行及Team A 13／Team B 9、共22人、食品與遊戲攤位；大阪仍是預告。 |\n| AKB15-S2085 | 參加者網誌遷移頁：2007-11-03東京場 | https://note.com/akb48_party/n/n52fa013e977b | C；Note遷移保留原始2007-11-04時戳；一位參加者列出22人及攤位分組，個別名單／約一小時輪換只屬該作者，不作官方名冊或普遍體驗。 |\n\n`;
const inventory = `${inventorySection}${readText(paths.sourceInventory)}`;
const readme = `${summaryNote}${readText(paths.readme)}`;
const codeHandoff = `${summaryNote}\nNext: continue source discovery for genuinely uncovered 2007 topics; preserve schedule-only / one-witness limits and shared member topics. Runtime package 0.12.0 is unchanged by H516.\n\n${readText(paths.codexHandoff)}`;
const debugHandoff = `${summaryNote}\n\nH516 report: [docs/research/akb-2007-autumn-school-festival-h516.md](docs/research/akb-2007-autumn-school-festival-h516.md). Validation scope is source, event, member-year, date-evidence, matrix and version-boundary consistency only; no runtime/save/replay/gameplay/browser claim.\n\n${readText(paths.debugHandoff)}`;
const researchReport = `${reportSummary}${readText(paths.researchReport)}`;

const h516PlusH515Progress = h515Progress ? `${h516Progress}\n\n${h515Progress}\n\n` : `${h516Progress}\n\n`;
writeText(paths.report, report);
write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.staged, stagedResult.rows);
write(paths.discoveries, discoveryResult.rows);
write(paths.matrix, matrix);
write(paths.summary, summary);
writeText(paths.validator, validator);
writeText(paths.progress, `${h516PlusH515Progress}${progress}`);
writeText(paths.tasks, tasks);
writeText(paths.sourceInventory, inventory);
writeText(paths.readme, readme);
writeText(paths.codexHandoff, codeHandoff);
writeText(paths.debugHandoff, debugHandoff);
writeText(paths.researchReport, researchReport);

console.log(JSON.stringify({
  batch: 'H516',
  additions: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, memberTopics: memberRows.length, memberTopicGroups: 1, identities: 0, expectedMemberYears: 4, datePresenceFacts: 22, matrixRows: 1 },
  expectedTotals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
  backup: backupDir,
  report: paths.report,
}, null, 2));
