import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};
const appendUnique = (rows, values) => [...new Set([...(rows ?? []), ...values])];

const picturedMembers = [
  ['板野友美', 'akb-person:58aae5951bd8'],
  ['大島麻衣', 'akb-person:69638ebca3fb'],
  ['前田敦子', 'akb-person:6df6b6046973'],
  ['小嶋陽菜', 'akb-person:d49b6f930135'],
  ['渡辺麻友', 'akb-candidate:g3-watanabe-mayu'],
  ['高橋みなみ', 'akb-person:b74d55ad9b06'],
  ['篠田麻里子', 'akb-person:fa184c895afe'],
  ['宮澤佐江', 'akb-person:6e30a19da54e'],
  ['松井珠理奈', 'akb-person:d6bade0931c7'],
  ['大島優子', 'akb-person:1cf17106cc30'],
];
const graduates = [
  ['大江朝美', 'akb-person:fe8a8fca4ed9'],
  ['駒谷仁美', 'akb-person:7a61c70a02ec'],
  ['戸島花', 'akb-person:820d7e3ac64d'],
  ['中西里菜', 'akb-person:34c54e5ca901'],
  ['成田梨紗', 'akb-person:f14b013cfcf1'],
];
const allNamedMembers = [...picturedMembers, ...graduates];
if (new Set(allNamedMembers.map(([name]) => name)).size !== 15) throw new Error('Expected 15 unique named members across the article photo caption and farewell report.');

const ids = {
  source: 'AKB15-S569',
  claims: ['AKB15-C559', 'AKB15-C560'],
  event: 'akb-2008-nhk-hall-89-member-cross-team-concert-context',
  topic: '2008-11-23_nhk_hall_89_member_cross_team_concert',
};
const source = {
  id: ids.source,
  title: 'マイナビニュース：AKB48、89人でド派手パフォーマンス! 大島麻衣「もう1度、紅白で歌いたい」',
  url: 'https://news.mynavi.jp/article/20081124-a003/',
  published_at: '2008-11-24T11:30:00+09:00',
  publication_date_status: 'The directly accessed report displays 2008-11-24 11:30; article date is the next day after the NHK Hall event.',
  retrieved_at: '2026-10-26',
  source_level: 'B_contemporary_named_event_report_directly_accessed',
  observed_via: 'The report describes the Nov. 23 NHK Hall concert, says 89 members performed including SKE48 members who came from Nagoya, and reports 33 songs. Its photo caption names 12 pictured members; the article text identifies the five graduates as the final-stage performers. It also reports 3,000 people, which is retained as that outlet’s figure alongside other contemporary reports. This is not an official complete cast, proof that every named member was present in every set, or an audience census.',
  content_sensitivity: 'public performance metadata and attributed pre-event statements; paraphrase only; no invented private reactions',
  claims: ['AKB15-C330', 'AKB15-C559', 'AKB15-C560'],
};

const claims = [
  {
    id: 'AKB15-C559',
    claim: 'マイナビニュース於2008-11-24報道前一日NHK Hall演出，稱共有89名AKB48及SKE48成員參與，並演出33曲；報道提到「会いたかった」與「大声ダイヤモンド」，把演出連結至當時對再次登上紅白的期待。89人、33曲和報道的期待框架均歸因於該同期媒體，不當作完整演出表、名冊、一般人看法或後來紅白名單已確定。',
    source_ids: ['AKB15-S569'],
    event_date: '2008-11-23',
    known_since: '2008-11-24T11:30:00+09:00',
    date_precision: 'The concert took place on Nov. 23; the directly accessed report appeared at 11:30 JST on Nov. 24.',
    verification_status: 'contemporary_media_report_of_89_person_cross_group_stage_and_33_songs; counts_attributed_to_report',
    scope: 'Mynavi says SKE48 members came from Nagoya and reports the combined stage. Do not infer all members’ names, set-by-set cast, travel circumstances, audience consensus, or direct player exposure. The report’s 3,000 audience figure is recorded with the other source-attributed count in AKB15-C330.',
  },
  {
    id: 'AKB15-C560',
    claim: 'マイナビニュース隨2008-11-23 NHK Hall演出報道的照片說明列名前排板野友美、大島麻衣、前田敦子、小嶋陽菜、渡辺麻友、高橋みなみ，以及後排篠田麻里子、宮澤佐江、松井珠理奈、大島優子、戸島花、中西里菜。這只確認該篇報道照片中具名的12人；不是89人完整名單。當中戸島花與中西里菜已在五人畢業／最後舞台共享topic內，不重複新增個人題材。',
    source_ids: ['AKB15-S569'],
    event_date: '2008-11-23',
    known_since: '2008-11-24T11:30:00+09:00',
    date_precision: 'The photo caption is attached to the Nov. 24 report about the Nov. 23 concert; it does not establish continuous membership or each song’s lineup.',
    verification_status: 'contemporaneous_photo_caption_names_12_members_in_event_report; source_limited_not_full_roster',
    scope: 'Only ten photo-captioned names receive a new shared cross-team concert candidate because the two other captioned members already share the existing farewell topic for this same performance. Five other graduates are named in the article body and retained within the existing farewell event. No image is copied into the research pack.',
  },
];

const sourcesPath = `${milestones}/sources.json`;
const claimsPath = `${milestones}/claims.json`;
const eventsPath = `${milestones}/events.json`;
const memberEventsPath = `${milestones}/member-events.json`;
const sources = read(sourcesPath);
const priorSource = sources.find((row) => row.id === ids.source);
if (priorSource && priorSource.url !== source.url) throw new Error('AKB15-S569 already exists with a different URL.');
const claimsAll = read(claimsPath);
const crowdClaim = claimsAll.find((row) => row.id === 'AKB15-C330');
if (!crowdClaim) throw new Error('Expected existing source-attributed NHK Hall audience claim C330.');
crowdClaim.source_ids = appendUnique(crowdClaim.source_ids, [ids.source]);
crowdClaim.claim = 'ORICON與マイナビニュース各報道約3,000名觀眾；日刊スポーツ則報道約3,800張門票售出後數分鐘售罄。前兩者為媒體報稱觀眾數，後者是售票數及售罄速度；保留來源口徑，不合併成精確實到人數。';
const sourceRows = upsert(sources, [source]);
const claimRows = upsert(claimsAll, claims);
const events = read(eventsPath);
const existingFarewell = events.find((row) => row.id === 'akb-2008-five-first-generation-members-nhk-hall-final-stage');
if (!existingFarewell) throw new Error('Expected the existing five-member final-stage event; do not duplicate it.');
existingFarewell.source_ids = appendUnique(existingFarewell.source_ids, [ids.source]);
existingFarewell.claim_ids = appendUnique(existingFarewell.claim_ids, ['AKB15-C559']);
const newEvent = {
  id: ids.event,
  generation: null,
  member_ids: allNamedMembers.map(([, id]) => id),
  member_names_ja: allNamedMembers.map(([name]) => name),
  event_date: '2008-11-23',
  known_since: '2008-11-24T11:30:00+09:00',
  kind: 'cross_team_and_sister_group_large_hall_concert_context',
  source_ids: ['AKB15-S569', 'AKB15-S340', 'AKB15-S341', 'AKB15-S339'],
  claim_ids: ['AKB15-C328', 'AKB15-C330', 'AKB15-C559', 'AKB15-C560'],
  verification_status: 'Mynavi contemporaneous report attributes an 89-member AKB48/SKE48 stage and 33 songs; article photo caption names 12 people; official catalogue and two other contemporary reports confirm the five graduates’ final stage; full lineup and set-by-set attendance unknown',
  actual_attendance: 'This records a historical performance, not any player’s ticket, travel, access, or attendance. The 89 figure is attributed to Mynavi; the article does not give a complete lineup.',
  scope_note: 'This is a group-scale context record for the same 2008-11-23 NHK Hall performance already recorded as the five-member farewell event, not a second concert. The article names ten additional photographed members who receive one shared event topic; the two pictured graduates and three other graduates remain within the existing farewell topic, preventing double count. 松井珠理奈 is linked to SKE48 1期, not reclassified as an AKB numbered cohort. The report’s interest in another 紅白 appearance is a dated media frame; the 2008-11-25 participant list later omitted AKB48 (H73), without a sourced reason or assumed universal reaction.',
  playability: 'research_only; branching story draft only; no runtime, save, or replay change',
};
write(sourcesPath, sourceRows);
write(claimsPath, claimRows);
write(eventsPath, upsert(events, [newEvent]));

const staged = read(`${chronology}/staged-members.json`);
const discoveriesPath = `${milestones}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const memberEvents = read(memberEventsPath);
const newMemberEvents = [];
const allPresence = [];
for (const [name, id] of allNamedMembers) {
  const person = staged.find((row) => row.id === id && row.name_ja === name)
    ?? discoveries.find((row) => row.id === id && row.name_ja === name);
  if (!person) throw new Error(`No unified member identity matches ${name} / ${id}.`);
  const path = person.cohort_memberships?.find((entry) => entry.cohort_label === person.cohort)
    ?? person.cohort_memberships?.[0];
  const cohort = path?.cohort_label ?? person.cohort;
  if (!cohort) throw new Error(`Missing cohort metadata for ${name}.`);
  const dateSlice = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2008-11-23',
    interval_type: 'date-specific named concert photo caption or final-stage report presence; no continuous membership interval inferred',
    source_ids: ['AKB15-S569'],
    verification_status: 'Mynavi contemporaneous concert report on the following day; source-limited presence, not a full lineup or formal accession date',
  };
  person.membership_years_verified = appendUnique(person.membership_years_verified, [2008]).sort((a, b) => a - b);
  person.source_ids = appendUnique(person.source_ids, ['AKB15-S569']);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-11-23' && slice.source_ids?.includes('AKB15-S569'))) {
    person.membership_intervals_verified.push(dateSlice);
  }
  if (path) {
    path.membership_years_verified = appendUnique(path.membership_years_verified, [2008]).sort((a, b) => a - b);
    path.source_ids = appendUnique(path.source_ids, ['AKB15-S569']);
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-11-23' && slice.source_ids?.includes('AKB15-S569'))) {
      path.membership_intervals_verified.push(dateSlice);
    }
  }
  allPresence.push({ name, id, cohort });
}

for (const [name, id] of picturedMembers) {
  const identity = allPresence.find((row) => row.id === id);
  const generation = /^([1-9]\d*)期$/.exec(identity.cohort)?.[1];
  const isEarly = /^(?:[1-7]期|1\.5期)$/.test(identity.cohort);
  const suffix = id.slice(id.indexOf(':') + 1);
  newMemberEvents.push({
    id: `akb15-member-2008-nhk-hall-scale-${suffix}`,
    generation: generation ? Number(generation) : null,
    cohort: identity.cohort,
    member_id: id,
    member_name_ja: name,
    event_date: '2008-11-23',
    announcement_date: null,
    known_since: '2008-11-24T11:30:00+09:00',
    kind: 'contemporaneous_photo_captioned_nhk_hall_concert_member',
    topic_group: ids.topic,
    related_event_id: ids.event,
    related_event_ids: [ids.event],
    source_ids: ['AKB15-S569'],
    claim_ids: ['AKB15-C560'],
    verification_status: 'one contemporary article photo caption identifies this member in its report of the Nov. 23 concert; no complete setlist, full cast, or private reaction inferred',
    content_sensitivity: 'public performance metadata; no invented dialogue, attitude, private relationship, or personal response',
    member_year_counted: true,
    research_target_tier: isEarly ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics',
    playability: 'research_only; an article caption does not establish player awareness or member interaction',
    date_precision: 'The photo caption appears in a report published 2008-11-24 about the 2008-11-23 event; the date is a source-limited presence slice, not a formal accession or continuous membership interval.',
    scope_note: 'One shared topic for the named group performance. This does not create a separate individual highlight or prove the member appeared in all 33 songs.',
  });
}

// Keep the five graduates on their already-counted farewell arc; attach the additional report without creating a duplicate topic row.
for (const [name, id] of graduates) {
  const row = memberEvents.find((candidate) => candidate.member_id === id && candidate.event_date === '2008-11-23' && candidate.topic_group === '2008-five-first-generation-members-graduation-arc');
  if (!row) throw new Error(`Expected existing farewell-topic row for ${name}.`);
  row.source_ids = appendUnique(row.source_ids, ['AKB15-S569']);
  row.claim_ids = appendUnique(row.claim_ids, ['AKB15-C559']);
  row.related_event_ids = appendUnique(row.related_event_ids, [ids.event]);
  row.verification_status = `${row.verification_status}; Mynavi’s next-day report also names this member in the final-stage context`;
}
write(`${chronology}/staged-members.json`, staged);
write(discoveriesPath, discoveries);
write(memberEventsPath, upsert(memberEvents, newMemberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H100',
  title: '2008 NHK Hall跨Team／SKE48合演規模與紅白期待後續',
  year_range: '2008',
  claim_ids: ids.claims,
  claim_source: `${milestones}/claims.json`,
  research_status: 'Mynavi’s directly read Nov. 24, 2008 report describes the previous day’s NHK Hall concert as an 89-person AKB48/SKE48 stage with 33 songs, names 12 members in a photo caption, and frames the concert against the group’s wish to return to 紅白. This is one media report, not an official full roster or complete song-by-song cast. The five graduates’ final stage is already recorded and cross-linked; the 2008-11-25 list later omitted AKB48 in H73. Audience counts remain source-attributed: ORICON/Mynavi report 3,000, while Nikkansports reports about 3,800 tickets sold.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Treat H100 as a new context/topic expansion for the same Nov. 23 NHK Hall concert, not a second live event. Keep the 89 performer and 33-song figures attributed to Mynavi; do not infer the full roster, every song’s cast, audience consensus, or player access. Only the ten additional photo-captioned names get a new shared group topic; the five graduates remain on their existing farewell arc, so the same concert is not double-counted for them. 松井珠理奈 remains under SKE48 1期. Create optional fictional entry routes: already interested and already holding a valid ticket; unable to travel because of distance, work, school, care, money, or eligibility; learning from a dated report later; or not interested. No unsourced ticket application mechanics, guaranteed admission, travel availability, personal member reaction, or financial reward. A player who noticed the report’s 紅白 hope can later encounter the Nov. 25 list in H73, which omits AKB48; allow neutral, disappointed, unsurprised, or disengaged reactions without calling any one response universal and without inventing why the group was absent. Delayed viewing or discussion cannot rewrite a missed show as firsthand attendance. Research-only; no runtime/save/replay change.',
  evidence: [
    `${milestones}/sources.json#AKB15-S569`,
    `${milestones}/claims.json#AKB15-C559`,
    `${milestones}/claims.json#AKB15-C560`,
    `${milestones}/claims.json#AKB15-C328`,
    `${milestones}/claims.json#AKB15-C330`,
    `${milestones}/events.json#${ids.event}`,
    `${milestones}/events.json#akb-2008-five-first-generation-members-nhk-hall-final-stage`,
    'config/qa/history-interaction-matrix.json#H73',
    'docs/research/akb-2008-nhk-hall-89-member-h100.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only: one new directly accessed contemporary media source, two claims, one same-concert group-context record, ten additional photo-captioned member rows sharing one topic; no new known member-year denominator and no runtime change. SKE48’s full event roster, exact member lineup by song, 2008 ticket mechanics, and player exposure remain unknown.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const timelineRow = '| 2008-11-23／24 | NHK Hall同一場演出在マイナビ報道中被描述為AKB48與SKE48合計89人、33曲的舞台；文章點名12名照片成員並連結到再登紅白的期待。 | [マイナビニュース同期報道](https://news.mynavi.jp/article/20081124-a003/)（11月24日11:30）列89人、33曲及照片名單；ORICON與日刊體育的票數／觀眾數口徑已按H36另行保留。 | 只把89／33歸因該報道，無全體名冊或逐曲出演表。五名畢業者仍共用原有告別topic，另十名照片成員共用一個跨Team／SKE題材；松井珠理奈維持SKE48 1期。報道提及紅白期待，但11月25日公布名單沒有AKB48（H73），不推缺席原因或集體情緒。H100 research-only，見[研究稿](akb-2008-nhk-hall-89-member-h100.md) |';
if (!timeline.includes('H100 research-only')) {
  const anchor = '| 2008-11-25／26 |';
  const index = timeline.indexOf(anchor);
  if (index < 0) throw new Error('Could not find the existing 2008 Kohaku entry for the H100 timeline insertion.');
  timeline = `${timeline.slice(0, index)}${timelineRow}\n${timeline.slice(index)}`;
}
writeFileSync(resolve(root, timelinePath), timeline, 'utf8');

const report = `# H100：NHK Hall跨Team合演、SKE48到場與紅白期待

研究更新：2026-10-26。這一批擴展已存在的2008-11-23 NHK Hall場次紀錄，並非另一場演出。**Research-only；沒有接入runtime或存檔。**

## 同一場演出的群體規模

[マイナビニュース於2008-11-24 11:30刊出的同期報道](https://news.mynavi.jp/article/20081124-a003/)說，AKB48在前一日的NHK Hall演出有SKE48成員從名古屋前來，合計89人，演出33曲。它點出「会いたかった」、「大声ダイヤモンド」等歌曲，並將當時對再次出場NHK紅白的期待放進報道框架。這些人數與曲數是媒體報稱，不是官方完整名冊或逐曲演出名單。

報道照片說明點名12人：板野友美、大島麻衣、前田敦子、小嶋陽菜、渡辺麻友、高橋みなみ、篠田麻里子、宮澤佐江、松井珠理奈、 大島優子、戸島花、中西里菜。照片名單只是報道中特定照片的標示；不代表其餘77人可反推，也不保證這12人演出33曲全程。文章另把五位畢業成員的最後舞台作為演出脈絡；這五人已在原有NHK Hall畢業topic中記錄，不另計第二題。

三家同期報道的觀眾／票券數不能混成精確到場人數：ORICON與マイナビ新聞各寫約3,000名觀眾，日刊スポーツ寫約3,800張門票於發售後數分鐘售罄。最後一個數字是售票報道，不是現場點算；本批只更新原有H36/C330的來源歸屬與表述。

## 有來源的延期回響

前一日的演出新聞帶着「再次登上紅白」的期待。下一個可核日期是2008-11-25：第59回NHK紅白公布名單；翌日的完整名單報道沒有AKB48。H73已保存這段事實。玩家可以把期待放在心上、沒有注意這篇新聞、對公布名單無感，或有個人失落；資料不替玩家決定，也不推測未列入名單的原因。

## 原創玩家遭遇草稿：看不到全場，也能記住那個晚上

下列是虛構玩家處境，並非真實粉絲回憶。新聞提供的是團體舞台、SKE48跨城前來、89人與33曲；人物對玩家的私人反應不會被補造。

### 2008年11月23日至25日

你可能早已因劇場或單曲喜歡AKB48，也可能剛由同學、電視或報道認識她們。你聽說NHK Hall這場演出一邊有跨Team合演，一邊是五位成員的最後舞台。能否去現場取決於你當時的門票狀態、距離、交通、假期、課業與家庭安排；抽選規則與各玩家可接觸管道未由本批來源核實。

- **已經有有效門票，也排得到交通與時間：**你可以去看完整一晚；你的回憶由當晚實際所見形成。這不保證特定座位、近距離或完整辨認每位成員。
- **門票／請假／路程不合：**你可以只讀到翌日新聞、聽熟人轉述、稍後看得到的公開回顧，或完全錯過。缺席不扣粉絲度；如果你的年齡或家庭條件不允許夜間遠行，也可留下自己的替代記憶。
- **你剛開始認識AKB48：**「SKE48有人從名古屋來」可能令你第一次把48系想成跨城市活動；也可以只對某首歌、舞台規模有興趣，或不在意團體人數。
- **11月24日看到紅白期待，11月25日再看到名單：**玩家可以記住這兩天之間的落差，或把注意力放回喜歡的歌曲、學業、工作與其他生活。沒有唯一的粉絲反應，更不會把「大島麻衣」或其他成員的公開話語延伸成對玩家說話。
- **當時沒有接觸這些報道：**多年後才看年表或DVD時，這是後來認識的歷史，不改寫成2008年到場。

在實際玩法尚未接入前，以上選項是研究／敘事設計草稿；沒有實作票券抽選、外地新聞覆蓋、收入消耗、玩家回憶記錄或自動延後回響。這些都需要各自的runtime條件與合法分支實玩，不能從文章內容冒充已完成。

## 入庫變更與限制

- 新增S569一個同期媒體來源、C559–C560兩項主張，以及同一NHK Hall活動的跨Team／SKE群體脈絡列。
- 十位文章照片具名成員各增一筆同一團體題材；五位畢業成員沿用原有告別topic、不重複計數。十個姓名均連結既有canonical ID；松井珠理奈維持SKE48 1期。
- 把マイナビ新聞加入既有3,000／3,800報道差異的來源集合；不是現場精確統計。
- 2008-11-25缺少AKB48的紅白名單另見H73；不推原因、成員反應或普遍失望。
- 現場票務規則、完整89人名單、每首歌的出演組成、新聞在各地可及性、玩家曝光與參與，仍為未知。無成員私人互動或個人名場面推論。

## 來源

- [マイナビニュース，2008-11-24 11:30](https://news.mynavi.jp/article/20081124-a003/)
- [ORICON，2008-11-23](https://www.oricon.co.jp/news/60383/full/)
- [日刊スポーツ，2008-11-24](https://www.nikkansports.com/entertainment/news/p-et-tp0-20081124-432948.html)
- [AKB48官方影像目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=85)
- [2008紅白名單與翌年回歸研究（H73）](akb-2008-kohaku-absence-and-2009-return.md)
`;
writeFileSync(resolve(root, 'docs/research/akb-2008-nhk-hall-89-member-h100.md'), report, 'utf8');

console.log(JSON.stringify({
  batch: 'H100',
  sources_added: sourceRows.filter((row) => row.id === ids.source).length,
  claims_added: ids.claims.length,
  group_event: ids.event,
  new_member_topic_rows: picturedMembers.length,
  existing_farewell_rows_linked: graduates.length,
  new_member_years_expected: 0,
  runtime_changed: false,
}, null, 2));
