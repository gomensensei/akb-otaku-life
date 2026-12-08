import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S401',
    title: '日刊スポーツ：新チームB「シアターの女神」初日と再編報道',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20100522-632588.html',
    published_at: '2010-05-22T11:08:00+09:00',
    publication_date_status: 'The displayed story timestamp is 2010-05-22 11:08 JST; it reports on the 2010-05-21 opening performance.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_report',
    observed_via: 'Opened the contemporaneous report. It says new Team B held the first「シアターの女神」performance on May 21, that 13 of 16 places had changed from the old lineup, and names 柏木由紀, 渡辺麻友, 佐藤亜美菜, 宮崎美穂, 北原里英 and 河西智美 in its account of the lineup. It attributes a brief public statement about becoming everyone’s goddess to 柏木. The outlet’s 13-of-16 count is attributed to this report; the article is not a complete first-night cast sheet and does not prove every named person’s attendance.',
    content_sensitivity: 'public_group_and_member_activity; public_quote_paraphrased',
    claims: ['AKB15-C383'],
  },
  {
    id: 'AKB15-S402',
    title: '東京デートナビ：Team B 5th「シアターの女神」現場觀察與紙飛機演出',
    url: 'https://www.date-navi.com/datespot/akb48_b5.html',
    published_at: null,
    publication_date_status: 'The page does not display its original publication timestamp. It says its original photographs were taken during coverage on 2010-05-21.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_named_observer_event_coverage',
    observed_via: 'Opened the observer page. It lists the 16-song stage, a research-student 前座ガールズ song, hammer/shovel props during「勇気のハンマー」and handwritten-message paper airplanes at the end of「僕たちの紙ヒコーキ」. The author says the paper airplane that landed on the author during a stakeholder general-rehearsal visit was blank. The page attributes a mixed first impression and expectation of later growth to the author. It gives no original publication timestamp and does not establish the exact order of the visit relative to the paid opening show; the blank plane is not evidence that public attendees received blank messages.',
    content_sensitivity: 'public_stage_production_and_attributed_observer_opinion; no image copied',
    claims: ['AKB15-C384'],
  },
];

const claims = [
  {
    id: 'AKB15-C383',
    claim: 'AKB48官方2010年表列Team B 5th Stage「シアターの女神」於2010-05-21開演；翌日日刊スポーツ同期報道稱新Team B於該日舉行首場、16個位置中13個與舊編成不同，並在再編報道中點名柏木由紀、渡辺麻友、佐藤亜美菜、宮崎美穂、北原里英與河西智美；報道亦記柏木公開表示會努力成為大家的女神。13/16是媒體報道口徑，文章沒有列全套首日出演名單，也不能單獨證實每位具名者當日實際出演。',
    source_ids: ['AKB15-S390', 'AKB15-S401'],
    event_date: '2010-05-21',
    known_since: '2010-05-22',
    date_precision: 'Official chronology sets opening date to 2010-05-21; Nikkansports report published 2010-05-22 11:08 JST.',
    verification_status: 'official_stage_opening_date_crosschecked_with_contemporaneous_press_report; named lineup is partial and attributed to the outlet',
    scope: 'One team-reformation/opening topic. Preserve the outlet’s 13-of-16 figure as attributed, do not reconstruct the full opening cast from recording credits, and do not assume attendance or unanimous fan reaction.',
  },
  {
    id: 'AKB15-C384',
    claim: '東京デートナビ的現場觀察頁列「シアターの女神」共16首歌，並描述「勇気のハンマー」使用輕型仿製槌／鏟的舞台道具、「僕たちの紙ヒコーキ」末段向客席飛出手寫訊息紙飛機，以及研究生前座歌曲。作者稱自己在關係者ゲネプロ取材時接到的紙飛機為白紙，並對新公演作出個人初印象；原頁未顯示發布日期，拍攝日期標為2010-05-21，無法確定該取材與付費首場的精確先後。',
    source_ids: ['AKB15-S402'],
    event_date: '2010-05-21',
    known_since: null,
    date_precision: 'Page states original photos were taken during 2010-05-21 coverage; original publication timestamp and exact rehearsal/show ordering are unknown.',
    verification_status: 'contemporaneous_attributed_observer_description_with_publication_date_unknown',
    scope: 'The blank paper plane belongs to the author’s reported stakeholder-rehearsal visit; do not assign it to ordinary audience members or guarantee a player receives a plane. The author’s aesthetic evaluation is a single opinion, not consensus.',
  },
];

const coveragePath = `${chronologyDir}/member-year-coverage.json`;
const coverage = read(coveragePath);
const stagedPath = `${chronologyDir}/staged-members.json`;
const discoveriesPath = `${milestoneDir}/member-discoveries.json`;
const staged = read(stagedPath);
const discoveries = read(discoveriesPath);
const names = ['柏木由紀', '渡辺麻友', '佐藤亜美菜', '宮崎美穂', '北原里英', '河西智美'];
const priorityNames = new Set(read(`${milestoneDir}/member-priority-tiers.json`).historical_kami8.member_names_ja);
function addDatePresence(memberId, name) {
  const member = coverage.members.find((row) => row.id === memberId);
  const store = staged.some((row) => row.id === memberId) ? staged : discoveries;
  const index = store.findIndex((row) => row.id === memberId);
  if (!member || index < 0) throw new Error(`No shared source identity row for ${name}`);
  const old = store[index];
  const date = '2010-05-21';
  const prior = old.membership_intervals_verified ?? [];
  const nextPresence = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: date,
    interval_type: 'date-specific public Team B lineup affiliation reported contemporaneously; no formal transfer-effective date, individual stage attendance, or continuous membership inferred',
    source_ids: ['AKB15-S401'],
    verification_status: 'verified_named_team_affiliation_on_one_reported_date_only',
  };
  const nextPath = (path) => ({
    ...path,
    source_ids: [...new Set([...(path.source_ids ?? []), 'AKB15-S401'])],
    verification_status: [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : [path.verification_status]).filter(Boolean), '2010-05-21 contemporaneous report names this person in the new Team B account; individual first-night attendance and continuous membership are not inferred'])],
    membership_intervals_verified: [...(path.membership_intervals_verified ?? []).filter((row) => row.activity_presence_at !== date), nextPresence],
    membership_years_verified: [...new Set([...(path.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
  });
  const memberStatus = '2010-05-21 contemporaneous report names this member in the new Team B account; no individual stage attendance or continuous interval inferred';
  store[index] = {
    ...old,
    source_ids: [...new Set([...(old.source_ids ?? []), 'AKB15-S401'])],
    membership_years_verified: [...new Set([...(old.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
    membership_intervals_verified: [...prior.filter((row) => row.activity_presence_at !== date), nextPresence],
    cohort_memberships: (old.cohort_memberships ?? []).map(nextPath),
    verification_status: String(old.verification_status ?? 'source-supported identity').includes(memberStatus)
      ? old.verification_status
      : `${String(old.verification_status ?? 'source-supported identity')}; ${memberStatus}`,
  };
}
const candidates = names.map((name) => {
  const member = coverage.members.find((row) => row.name_ja === name);
  if (!member) throw new Error(`No canonical identity for ${name}`);
  const generation = Number(String(member.cohort_labels.find((label) => /^\d+(?:\.\d+)?期$/.test(label)) ?? '').match(/^(\d+(?:\.\d+)?)期$/)?.[1]);
  if (!Number.isFinite(generation)) throw new Error(`No numbered cohort for ${name}`);
  addDatePresence(member.id, name);
  return {
    id: `akb15-member-team-b5-opening-2010-05-21-${member.id.replace(/^akb-(?:person|candidate):/, '')}`,
    generation,
    cohort: member.cohort_labels.find((label) => /^\d+(?:\.\d+)?期$/.test(label)),
    member_id: member.id,
    member_name_ja: name,
    event_date: '2010-05-21',
    known_since: '2010-05-22',
    kind: 'contemporaneous_team_b5_formation_and_opening_report',
    topic_group: 'team_b5_reformation_and_theater_no_megami_opening_2010',
    related_event_id: 'akb-2010-team-b5-theater-no-megami-first-day',
    related_event_ids: ['akb-2010-team-b5-theater-no-megami-first-day'],
    source_ids: ['AKB15-S401'],
    claim_ids: ['AKB15-C383'],
    verification_status: 'contemporaneous outlet names this person in its account of the new Team B; this is a public team/formation topic, not independent proof of the person’s actual first-night attendance',
    content_sensitivity: name === '柏木由紀' ? 'public_group_activity_and_attributed_public_statement' : 'public_group_activity',
    member_year_counted: true,
    research_target_tier: priorityNames.has(name) ? 'historical_kami8_8_topics' : (generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics'),
    playability: 'research_only; player location, media access, attendance, work/school leave, ticket terms and follow-up consequences are not implemented',
    date_precision: 'Team B stage opened 2010-05-21; cited press report naming this person was published 2010-05-22 11:08 JST.',
    scope_note: 'The Nikkansports report places this name in its coverage of the new Team B around the opening. The story does not provide a complete first-night lineup or prove this person’s individual attendance; recording cast and later recollections must remain separate evidence.',
  };
});

const eventsPath = `${milestoneDir}/events.json`;
const events = read(eventsPath);
const existing = events.find((row) => row.id === 'akb-2010-team-b5-theater-no-megami-first-day');
if (!existing) throw new Error('H50 Team B opening event row is missing');
const updatedEvent = {
  ...existing,
  member_ids: candidates.map((row) => row.member_id),
  member_names_ja: names,
  known_since: '2010-05-21',
  source_ids: [...new Set([...existing.source_ids, 'AKB15-S401', 'AKB15-S402'])],
  claim_ids: [...new Set([...existing.claim_ids, 'AKB15-C383', 'AKB15-C384'])],
  verification_status: 'official chronology fixes the opening date; contemporaneous national press names a partial list and attributes the 13-of-16 change count; a separate observer documents stage motifs and one general-rehearsal paper-plane experience',
  actual_attendance: 'not_assumed; Nikkansports names six people in a partial lineup account; it does not supply a complete first-night cast or prove individual attendance.',
  playability: 'research_only; a player may attend if the relevant life/location/access conditions and ticket rules are modeled, read next-day coverage, encounter later archived material, or miss it; no attendance odds are sourced.',
  scope_note: '「シアターの女神」opened on 2010-05-21. Nikkansports reported 13 of 16 positions changed and named six people, but this is not a complete cast sheet. Date-Navi describes a 16-song set, research-student 前座, prop hammers/shovels and handwritten paper airplanes. Its author’s blank plane came from a stakeholder general-rehearsal visit, not proof of what ordinary attendees received. Original publication date and exact visit ordering are unknown. The authors’ reactions are not generalized.',
};

write(`${milestoneDir}/sources.json`, upsert(read(`${milestoneDir}/sources.json`), sources));
write(`${milestoneDir}/claims.json`, upsert(read(`${milestoneDir}/claims.json`), claims));
write(`${milestoneDir}/member-events.json`, upsert(read(`${milestoneDir}/member-events.json`), candidates));
write(eventsPath, upsert(events, [updatedEvent]));
write(stagedPath, staged);
write(discoveriesPath, discoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H52',
  subject: '2010 Team B「シアターの女神」開演與紙飛機舞台記憶',
  year_range: '2010',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Official chronology and contemporaneous national press establish the opening and a partial team-transition account. An observer describes stage devices and one stakeholder general-rehearsal paper-plane experience; the page has no original publication timestamp and the exact visit ordering is unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留官方年表的2010-05-21開演日、日刊スポーツ於2010-05-22 11:08 JST所報13/16位置更動數字（歸因媒體）及六位具名者，但不聲稱完整首日cast或個別實際出席。Date-Navi的16曲、前座研究生、道具槌／鏟與手寫紙飛機屬觀察者紀錄；白紙紙飛機只來自作者的關係者ゲネプロ，不能轉成一般觀眾遭遇。為六位具名成員各留一條相同2010 topic group，不把歌單、道具、紙飛機拆作多個人年topic。玩家可受地域、可得媒體、年齡、上課／工作／家庭影響而到場、翌日讀報、稍後補看、略過或錯過；票務、中籤率、實際媒體曝光未知。全部research-only，runtime未接入。',
  evidence: [
    `${milestoneDir}/sources.json`, `${milestoneDir}/claims.json`, `${milestoneDir}/events.json`, `${milestoneDir}/member-events.json`,
    `${chronologyDir}/member-year-coverage.json`, 'docs/research/akb-2010-team-b5-theater-no-megami-opening.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. The press story provides a partial roster/account; the reviewer’s paper-plane experience and opinions remain individually attributed.',
};
const index = matrix.rows.findIndex((row) => row.id === 'H52');
if (index >= 0) matrix.rows[index] = acceptance;
else matrix.rows.push(acceptance);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'reference_study_only' || row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const report = `# 2010 Team B「シアターの女神」初日與紙飛機（H52）

**狀態：來源研究與原創遭遇草稿／尚未接入玩法。資料截止：2026-10-23。** 本文把官方年表、同期媒體報道、觀演者個人記錄、具名成員切片與玩家創作分開。

## 可以確定到哪裏

- AKB48官方2010年表列 Team B 5th Stage「シアターの女神」於 **2010-05-21** 開演。[官方年表](https://www.akb48.co.jp/about/chronicle/index.php?year=2010)
- 日刊スポーツ於 **2010-05-22 11:08 JST** 報道前一天的新Team B首場，稱16個位置中有13個與舊編成不同；文章點名柏木由紀、渡辺麻友、佐藤亜美菜、宮崎美穂、北原里英與河西智美，並記柏木公開表示會努力成為大家的女神。[同期報道](https://www.nikkansports.com/entertainment/news/p-et-tp0-20100522-632588.html) 這是報道所稱的13/16及局部具名名單，不是完整首日cast，也不足以證明六位個別都在台上出演。
- 東京デートナビ的文章列出16首曲目、研究生前座，以及「勇気のハンマー」的輕型道具槌／鏟和「僕たちの紙ヒコーキ」末段手寫紙飛機。頁面表示照片攝於2010-05-21的取材，但沒有原始發布時間；精確取材時間與付費首場的先後不明。作者另說自己在關係者ゲネプロ收到的紙飛機是白紙，這是作者自己的單次經歷，不能說成一般觀眾收到白紙。[觀演／取材記錄](https://www.date-navi.com/datespot/akb48_b5.html)
- 該文對公演「初看稍有不足、之後期待成長」的描述，是作者個人評價。它不是觀眾共識或對成員私下性格的證據。

## 原創遭遇草稿（research-only）

2010年春天，你熟悉的Team B舊編成已在4月告一段落。5月的新聞寫新Team B換了不少位置；你在名單裏仍認出柏木由紀和渡辺麻友，也看見從別隊來的新名字。劇場新公演叫「シアターの女神」，台上有新歌、像工具一樣的輕槌與鏟，最後還把紙飛機飛向觀眾席。你可能剛好在秋葉原，也可能只在輪班後看到隔日報道。

可以依玩家當時經歷出現不同選項：

- **沿着熟悉的名字追新隊伍。** 把舊推し的隊伍轉換記成一段「搬家」而不是忠誠考驗；先追看下一次公開演出或新聞，再決定是否把任何新人放入待觀察名單。
- **把這當成重新認識Team B的起點。** 留意新歌和舞台道具，記下自己最記得的是哪一幕；不需要購買、投票或承諾永久單推。
- **今晚要上課、返工或照顧家人。** 跳過首日；有公開報道可讀時再補消息。你留下的是「那晚我錯過了」或「第二天才知道」，不會被補寫成親歷。
- **若玩家確實在場，紙飛機只是一個可能的舞台記憶。** 玩家可以看它掠過、沒有接到、接到後選擇不保存，或把「手寫訊息」記成自己當晚最難忘的舞台設計。沒有來源支持固定投放數、接到率或玩家拿到指定成員紙飛機。
- **多年後才遇到這個舞台。** 從資料回顧開始；可以喜歡「チームB推し」這個曲名和舞台概念，卻不必假裝自己在2010年當時已經入坑。

老飯可能把13/16的位置改動看成隊伍重新磨合；2010年才入坑的玩家可能只把它當第一個Team B公演；更遠地域、海外或輪班者可能由隔日新聞、後來的節目或錄影接觸。這些都是遊戲人物的原創可能路徑，不是對全體粉絲經驗的宣稱。

## 可留下的記憶與延後回響

- 若玩家記得紙飛機，後來遇到演出取消、紀念公演或團員交接時，可以回想「當年把一張紙飛進觀眾席」這種舞台尺度的小設計；回響只在玩家有保存這段記憶時觸發。
- 若玩家跟進柏木的公開「女神」發言，可留下「沿舊隊長名字認新Team B」的自訂紀錄；不是成員對玩家有私人好感。
- 若玩家沒看過或不喜歡，不扣粉絲度，不減少往後認識其他成員的資格。

## 資料與覆蓋

- 新增來源：S401（同期日刊體育）、S402（Date-Navi觀察頁）；主張：C383–C384。
- 六筆成員候選共用一個2010 Team B重組／開演topic group；不把歌單、道具和紙飛機拆成多個個人年度題材。
- Team B事件沿用H50已有團體列並補來源；本次不聲稱完整首日名單，也不新增或改寫正式加入、升格、移籍生效日。
- H52 matrix維持runtime_status「gap」。本文未改0.12.0 runtime、存檔格式、Canvas場景或成員互動；沒有做遊戲測試、build、browser或replay。

## 尚待查證

- 新Team B完整首日出演名單與各姓名的首演來源；官方錄音cast不能代替首日。
- 柏木由紀等人正式隊伍轉換的有效日期及舊隊伍解散日官方資料交叉核對。
- Date-Navi頁面原始發布時間、拍攝報道與公開首演的精確先後，以及紙飛機在普通付費觀眾場的投放方式／數量。
- 東京劇場入場規則、票價、抽選率、海外及地方玩家的媒體接觸條件；未核實前不設概率或保證到場。
`;
writeFileSync(resolve(root, 'docs/research/akb-2010-team-b5-theater-no-megami-opening.md'), report, 'utf8');

console.log(JSON.stringify({ source_ids: sources.map((row) => row.id), claim_ids: claims.map((row) => row.id), candidate_members: names, candidate_count: candidates.length, event: updatedEvent.id, acceptance: acceptance.id }, null, 2));
