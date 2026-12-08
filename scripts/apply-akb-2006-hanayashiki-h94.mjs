import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const readJson = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const writeJson = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => { const map = new Map(rows.map((x) => [x.id, x])); for (const x of additions) map.set(x.id, x); return [...map.values()]; };
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const sources = [
  {
    id: 'AKB15-S554',
    title: 'AKB48 Official Blog：〈スカート、ひらり〉初回生産限定CD特典日程',
    url: 'https://ameblo.jp/akihabara48/entry-10014354826.html',
    published_at: '2006-07-05T16:50:41+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished reads 2006-07-05 16:50:41 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'The official notice says the A prize 「AKB48メンバーといく花やしき」 tour would occur July 23; the K prize third-stage rehearsal date was still pending; the B prize Team A first-season DVD had been exchangeable at the theater since the previous month, with mail dispatch for distant recipients planned for the following weekend and an apology for delay. It does not state the prize eligibility, entry/lottery rules, winner count, tour roster, postal fees, overseas availability, or delivery completion.',
    content_sensitivity: 'public_product-benefit-and-schedule; no purchase entitlement, selection odds, or overseas delivery inferred',
    claims: ['AKB15-C543'],
  },
  {
    id: 'AKB15-S555',
    title: '墨田ペトリ堂：2006-07-23「AKB48 花やしきツアー」當日觀察',
    url: 'https://petri.tdiary.net/20060723.html',
    published_at: '2006-07-23',
    publication_date_status: 'The directly accessed diary entry is dated 2006-07-23 and describes the author’s same-day participation; exact hour is not shown.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_eyewitness_fan_report_directly_accessed',
    observed_via: 'A same-day participant’s first-person account describes an onigiri handoff, a draw assigning members to eight buses, fan exchanges of bus numbers, a short Akihabara-to-Asakusa ride, a member photo period, rain shortening the event, and selected member names. The named subset is not a complete attendance list; recollections, opinions and reactions remain this observer’s account, not official policy or fan-wide consensus.',
    content_sensitivity: 'public_group_fan_event_and_single_observer_account; paraphrase only; no full roster or universal fan reaction inferred',
    claims: ['AKB15-C544'],
  },
];
const claims = [
  {
    id: 'AKB15-C543',
    claim: 'AKB官方於2006-07-05公告〈スカート、ひらり〉初回生産限定CD特典：A賞「AKB48メンバーといく花やしき」定於7月23日；K賞Team A 3rd stageゲネプロ日期未定；B賞Team A 1st Season DVD已可在劇場換取，遠方郵寄預計翌週末寄出且官方為延遲致歉。公告沒有列特典資格、抽選規則／中選人數、郵費、海外寄送或實際完成寄出情況。',
    source_ids: ['AKB15-S554'], event_date: '2006-07-05', known_since: '2006-07-05',
    date_precision: 'Direct official article JSON-LD timestamp is 2006-07-05 16:50:41 JST; it announces the July 23 A-prize tour and gives separate K/B-prize status.',
    verification_status: 'direct contemporary official announcement; the reward categories and stated schedule are confirmed, eligibility and fulfillment remain unknown',
    scope: 'The notice supports three different access paths: a dated in-person tour, an undated rehearsal invitation and theater DVD exchange with delayed mail planned for distant recipients. Do not infer how a person qualified, that every purchaser could attend, postal charges, overseas access, or completed delivery.',
  },
  {
    id: 'AKB15-C544',
    claim: '一位2006-07-23到場粉絲的同期第一人稱記錄描述花やしき活動前的飯糰互動、以抽籤分配成員巴士、觀眾交換巴士號碼、秋葉原至淺草的短程移動及園內活動；作者記錄強雨使活動縮短，並只點名部分成員。此為單一參加者的觀察，未提供完整成員／粉絲名單、參加資格或票券機制，也不代表普遍天氣、全體體驗或共同反應。',
    source_ids: ['AKB15-S555'], event_date: '2006-07-23', known_since: '2006-07-23',
    date_precision: 'Directly accessed first-person diary entry is dated 2006-07-23, the event day.',
    verification_status: 'direct contemporaneous participant account; partial names and event flow only, not an official attendance record',
    scope: 'Count one shared topic only for the ten existing member identities explicitly named or uniquely identified in this account. Keep the list partial. Rain and shortened schedule are one attendee’s observation. Do not infer all attendees, a lottery rule for the tour itself, fan swaps as an official feature, or universal sentiment.',
  },
];
const notice = {
  id: 'akb-2006-skirt-hirari-bonus-benefit-schedule', member_ids: [], member_names_ja: [], event_date: '2006-07-05', known_since: '2006-07-05',
  kind: 'official_single_benefit_schedule_and_remote_dvd_mail_delay_notice', source_ids: ['AKB15-S554'], claim_ids: ['AKB15-C543'],
  verification_status: 'direct official notice; dates and fulfillment status as reported, all access rules unknown',
  actual_attendance: 'This is a schedule and fulfillment notice; it does not establish eligibility, recipient count, attendance, or delivery completion.',
  playability: 'research_only; no prize eligibility, purchase, lottery, mail delivery or travel mechanic implemented',
  scope_note: 'A July 23 in-person A-prize tour, a K-prize rehearsal with no date yet, and a B-prize DVD with theater exchange / planned delayed mail are distinct paths. Remote recipients may have to wait; overseas delivery and fees are unknown. The player can wait for details, keep a budget, take another path, or skip.',
};
const event = {
  id: 'akb-2006-asakusa-hanayashiki-tour-and-onigiri-attendee-report', member_ids: [], member_names_ja: [], event_date: '2006-07-23', known_since: '2006-07-23',
  kind: 'asakusa_hanayashiki_tour_and_contemporaneous_member_fan_interaction_report', source_ids: ['AKB15-S555'], claim_ids: ['AKB15-C544'],
  verification_status: 'one directly read same-day participant report; only a partial named subset and no official full roster',
  actual_attendance: 'The author describes attending the event. This is one participant’s report, not an official register or evidence of the unnamed participants.',
  playability: 'research_only; no ticket eligibility, transport draw, member assignment, weather simulation or photo-access mechanic implemented',
  scope_note: 'A same-day attendee reports onigiri handoff, member-to-bus draw, fan swaps, a short trip to Asakusa and weather-shortened activities. Ten active members are individually/uniquely named in the partial account; one former member, 宇佐美友紀, is separately recorded as host and not counted as an active-member year. A player may hear about the reward but be unable to attend, wait for a later recap, prefer the DVD/mail path, plan around work/school/rain or skip. No selection odds, attendance guarantee or universal fan reaction.',
};
const members = [
  ['星野みちる', 'akb-person:f9f105bde854', 1],
  ['野呂佳代', 'akb-person:956c0ecc3696', 2],
  ['今井優', 'akb-person:696e6351652c', 2],
  ['浦野一美', 'akb-person:5b8b5d01ccba', 1],
  ['秋元才加', 'akb-person:b264a34e48ed', 2],
  ['成田梨紗', 'akb-person:f14b013cfcf1', 1],
  ['峯岸みなみ', 'akb-person:268d09987699', 1],
  ['戸島花', 'akb-person:820d7e3ac64d', 1],
  ['駒谷仁美', 'akb-person:7a61c70a02ec', 1],
  ['大堀恵', 'akb-person:96578de08477', 2],
];
const staged = readJson(chronology + 'staged-members.json');
const discoveries = readJson(base + 'member-discoveries.json');
const identities = new Map([...staged, ...discoveries].map((x) => [x.id, x]));
const presence = {
  valid_from: null, valid_to: null, activity_presence_at: '2006-07-23',
  interval_type: 'one date-specific public fan-event presence reported by a contemporary eyewitness; no continuous membership interval inferred',
  source_ids: ['AKB15-S555'],
  verification_status: 'same-day participant report names or uniquely identifies this person as present; partial attendee account, not formal membership start/end',
  scope: 'One reported July 23 event-presence slice only. Do not infer a formal joining date, departure date, continuous service, full roster or other appearances.',
};
const mergePresence = (rows, added) => {
  const matches = rows.filter((x) => x.activity_presence_at === added.activity_presence_at);
  if (!matches.length) return [...rows, added];
  const merged = {...matches[0], source_ids: [...new Set([...matches.flatMap((x) => x.source_ids ?? []), ...added.source_ids])], verification_status: [...new Set([...matches.map((x) => x.verification_status).filter(Boolean), added.verification_status])].join('; '), scope: [...new Set([...matches.map((x) => x.scope).filter(Boolean), added.scope])].join('; ')};
  return [...rows.filter((x) => x.activity_presence_at !== added.activity_presence_at), merged];
};
const memberRows = members.map(([name, id, generation]) => {
  const person = identities.get(id);
  if (!person || person.name_ja !== name || person.cohort !== generation + '期') throw new Error('Missing canonical ' + generation + '期 identity for ' + name + ': ' + id);
  const priority = (person.research_priority_groups ?? []).includes('historical_kami8');
  const surname = ['浦野一美', '秋元才加', '成田梨紗', '峯岸みなみ', '戸島花', '駒谷仁美', '大堀恵'].includes(name);
  return {
    id: 'akb15-member-2006-h94-hanayashiki-' + id.split(':')[1], generation, cohort: generation + '期', member_id: id, member_name_ja: name,
    event_date: '2006-07-23', announcement_date: null, known_since: '2006-07-23', kind: 'named_or_uniquely_identified_participant_in_hanayashiki_fan_event_report',
    topic_group: '2006_hanayashiki_tour_and_onigiri_interaction', related_event_id: event.id, source_ids: ['AKB15-S555'], claim_ids: ['AKB15-C544'],
    verification_status: 'one shared member topic; named or uniquely identified in a same-day eyewitness account; not a complete roster or official attendance log',
    content_sensitivity: 'public_group_fan_event; no invented member dialogue, private relationship or universal audience sentiment',
    member_year_counted: true, research_target_tier: priority ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; contemporaneous event evidence is not player eligibility or a playable event',
    date_precision: surname ? 'The attendee uses the member surname/short name in context; mapped to this pre-existing, unique 1期/2期 canonical identity. Date establishes reported event presence only, not a continuous interval.' : 'The same-day attendee account names this member in an event activity. Date establishes reported presence only, not a continuous interval.',
    scope_note: 'Count one shared topic for the 2006 event, not separate onigiri, bus, rain, photo or conversation topics. This source names only part of the participants; personal observations are not generalized to all fans.',
  };
});
const formerHost = {
  id: 'akb15-member-2006-h94-guest-host-8087b2744722', generation: 1, cohort: '1期', member_id: 'akb-person:8087b2744722', member_name_ja: '宇佐美友紀',
  event_date: '2006-07-23', announcement_date: null, known_since: '2006-07-23', kind: 'post_departure_event_host_observation', related_event_id: event.id,
  source_ids: ['AKB15-S555'], claim_ids: ['AKB15-C544'], verification_status: 'the eyewitness names her as event host; she is treated as a post-departure public appearance, not an active member-year',
  content_sensitivity: 'public event role; no private relationship inferred', member_year_counted: false,
  playability: 'research_only; this does not extend membership or create a player interaction',
  scope_note: 'AKB chronology records her graduation on 2006-03-31. The July 23 account identifies her as host, so preserve the post-departure appearance separately and do not count it as an active 2006 member topic or continuous service.',
};
event.member_ids = memberRows.map((x) => x.member_id);
event.member_names_ja = memberRows.map((x) => x.member_name_ja);
for (const row of memberRows) {
  const person = identities.get(row.member_id);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2006])].sort((a,b) => a-b);
  person.membership_intervals_verified = mergePresence(person.membership_intervals_verified ?? [], presence);
  person.source_ids = [...new Set([...(person.source_ids ?? []), 'AKB15-S555'])];
  person.verification_status = [...new Set([person.verification_status, 'H94 same-day eyewitness records one named or uniquely identified July 23 fan-event presence only'].filter(Boolean))].join('; ');
  for (const path of person.cohort_memberships ?? []) if (path.cohort_label === row.cohort) {
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2006])].sort((a,b) => a-b);
    path.membership_intervals_verified = mergePresence(path.membership_intervals_verified ?? [], presence);
    path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S555'])];
  }
}
const pack = Object.fromEntries(['sources.json','claims.json','events.json','member-events.json'].map((name) => [name, readJson(base + name)]));
pack['sources.json'] = upsert(pack['sources.json'], sources);
pack['claims.json'] = upsert(pack['claims.json'], claims);
pack['events.json'] = upsert(pack['events.json'], [notice, event]);
pack['member-events.json'] = upsert(pack['member-events.json'], [...memberRows, formerHost]);
for (const [name, rows] of Object.entries(pack)) writeJson(base + name, rows);
writeJson(chronology + 'staged-members.json', staged);
writeJson(base + 'member-discoveries.json', discoveries);
const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
const h94 = {
  id: 'H94', title: '2006 「スカート、ひらり」特典路徑與花やしき當日粉絲觀察', year_range: '2006', claim_ids: ['AKB15-C543','AKB15-C544'],
  research_status: 'A directly read AKB official post published 2006-07-05 announced a July 23 A-prize Hanayashiki tour, an undated K-prize rehearsal, and the Team A DVD exchange/mail status. A directly read same-day eyewitness account records an onigiri interaction, an eight-bus member assignment draw, fan exchanges, rain-shortened activities and ten named or uniquely identified active member participants. The observer names only a subset. 宇佐美友紀 is separately noted as a host after her 2006-03-31 departure; this is not an active member-year. Eligibility, lottery rules for the reward, recipient count, complete roster, postal terms and overseas availability are unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the official July 5 reward notice separate from the July 23 attendee report. Store A/K/B paths separately and do not infer the benefit-selection rules, purchase count, odds, recipient total, mail cost, completed delivery or overseas shipping. Count one shared topic for each of only the ten existing identities named/uniquely identified in the firsthand report; preserve an incomplete roster. Keep the attendee’s weather and opinions personal. Record 宇佐美友紀 only as a post-departure host with member_year_counted=false. Research-only story branches may include work/school conflicts, distance, a planned or delayed DVD path, event-day weather, reading later, waiting, spending within budget or skipping. No app runtime/save/replay changes.',
  evidence: [base+'sources.json#AKB15-S554',base+'sources.json#AKB15-S555',base+'claims.json#AKB15-C543',base+'claims.json#AKB15-C544',base+'events.json#'+notice.id,base+'events.json#'+event.id,...memberRows.map((x)=>base+'member-events.json#'+x.id),base+'member-events.json#'+formerHost.id,'docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only: two directly read sources, two claims, two group-event rows, ten counted shared member topics, one uncounted former-member host appearance, no newly verified member-year and no runtime integration.',
};
const map = new Map(matrix.rows.map((x)=>[x.id,x])); map.set('H94',h94); matrix.rows=[...map.values()];
matrix.counts = {...matrix.counts, rows: matrix.rows.length, checks: matrix.rows.filter((x)=>x.id!=='H19').length, partial_mechanism: matrix.rows.filter((x)=>x.runtime_status==='partial_mechanism').length, gap: matrix.rows.filter((x)=>x.runtime_status==='gap').length, reference_study_only: matrix.rows.filter((x)=>['not_applicable_reference_study','reference_study_only'].includes(x.runtime_status)).length, fully_verified_contracts: matrix.rows.filter((x)=>x.runtime_status==='full'&&x.runtime_verified===true).length};
writeJson(matrixPath,matrix);
const report = [
'# H94：2006年《スカート、ひらり》特典路徑與浅草・花やしき活動', '',
'## 研究焦點', '',
'H93的劇場初日通知顯示下班時間與換票時限可能決定能否到場；H94回到同一夏季的另一種入口：單曲特典分成現場旅遊、日期未定的彩排邀請，以及在劇場換取／郵寄DVD。官方當時還特別為遠方郵寄延遲致歉。活動當日粉絲筆記又留下飯糰互動、巴士抽籤及雨勢縮短行程的現場片段，適合研究玩家的距離、時間和替代參與路徑。', '',
'## 來源支持的內容', '',
'- AKB官方Blog於2006-07-05 16:50 JST公告：《スカート、ひらり》初回生產限定CD的A賞花やしき同行活動定於7月23日；K賞Team A 3rd stageゲネプロ日期未定；B賞Team A 1st Season DVD已可在劇場換取，遠方郵寄預計下週末寄出，並為延遲致歉。[官方特典公告](https://ameblo.jp/akihabara48/entry-10014354826.html)',
'- 公告沒有說明如何取得／抽中各項特典、資格、名額、購買數量、郵費、海外寄送或實際寄出日期。不能把「CD特典」改寫成每位買家都有A賞資格或保證入場。',
'- 一位參加者在2006-07-23當日寫下現場觀察：劇場有成員製作與遞交飯糰的互動，成員以抽籤分配巴士、觀眾互相交換巴士號碼，活動再移往浅草的花やしき；作者記雨勢較大、活動時間縮短。[同日第一人稱觀演／參加記](https://petri.tdiary.net/20060723.html)',
'- 此文只列出部分成員；本批只將來源中具名或在團體脈絡下唯一可對應的10位連回既有canonical身份，每人各計一個共享topic。完整名單、參加者總數、其他成員的行程及官方出勤紀錄仍未知。',
'- 文中稱宇佐美友紀為主持人，但她的正式畢業日期是2006-03-31。因此只新增一筆「畢業後公開主持」的未計數資料，沒有延長在籍期間，也沒有算作2006 active-member topic。',
'', '## 玩家故事草稿（research-only）', '',
'**離東京很遠的學生／工作者**：你看到7月23日的現場特典日期，但當時在學、輪班或交通接不上。你可以先不為了不明規則追加購買，等待下次官方公告；B賞DVD的遠方郵寄也可能延後，讓你選擇等實體寄到、改為劇場取件，或暫時只聽朋友聊。海外寄送和具體資格不確定，不保證能參加。',
'',
'**當日真的到場的人**：粉絲記錄裡的雨勢令流程縮短，而巴士上有哪些成員要抽籤決定；即使抽到的車次不是自己最想要的，也可以享受一路同行、和其他粉絲交換安排，或保持自己原本抽到的組合。這些是研究者依單一目擊記撰寫的玩家分支，並非原作者或成員對玩家的實際對白。',
'',
'**不想追特典／有預算上限的人**：日期和規則不清楚時，你可以選擇不追加買CD、只看之後的活動回顧，或把興趣留在歌曲、公演和同好交流。研究不把消費量當作成員好感、粉絲資格或成功條件。',
'', '## 成員軸與驗收', '',
'加入10位有同日目擊來源支持的成員候選，每人只計一個共享活動topic與一個2006-07-23的日期限定presence slice；沒有完整roster推補，沒有新增已核人年。宇佐美友紀另記一次畢業後主持、member_year_counted=false。官方特典公告與觀眾的天候／巴士體驗分層。資料尚未接runtime，亦未改動存檔與舊版replay。', '',
'新增2來源、2主張、2個團體事件、10個計數成員題材及1個不計數前成員主持紀錄；研究驗收後續記錄。research-only。',
].join('\n');
writeFileSync(resolve(root,'docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md'),report+'\n','utf8');
const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root,timelinePath),'utf8');
const entries = [
'| 2006-07-05／23 | AKB官方公告《スカート、ひらり》初回限定CD特典分流：A賞花やしきツアー預定7月23日、K賞ゲネプロ日期待定、B賞DVD劇場換取及遠方郵寄延遲；同日到場粉絲記錄其後現場互動 | [官方公告](https://ameblo.jp/akihabara48/entry-10014354826.html)交叉核日期與三條路徑；[7月23日參加者日記](https://petri.tdiary.net/20060723.html)描述飯糰互動、成員巴士抽籤、粉絲交換及雨勢縮短行程，僅限單一作者觀察 | 資格、抽選規則、中選者、郵費／海外供應、完整成員名單及粉絲總數未知。10位來源點名者各只計一個共享題材；宇佐美友紀是已畢業主持人，不計在籍人年。H94 research-only，見[研究稿](akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md) |',
];
if (!timeline.includes('H94 research-only')) {
  const lines=timeline.split(/\r?\n/); const idx=lines.findIndex((x)=>x.includes('H93-2 research-only'));
  if(idx<0) throw new Error('Cannot locate H93 timeline row'); lines.splice(idx+1,0,...entries); timeline=lines.join('\n'); writeFileSync(resolve(root,timelinePath),timeline,'utf8');
}
console.log(JSON.stringify({addedSources:sources.map(x=>x.id),addedClaims:claims.map(x=>x.id),memberTopics:memberRows.length,formerMemberRows:1,matrixRows:matrix.counts.rows,report:'docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md'},null,2));