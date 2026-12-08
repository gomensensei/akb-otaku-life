import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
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

const names = [
  '板野友美', '大島麻衣', '川崎希', '北原里英', '佐藤由加理', '藤江れいな', '前田敦子', '宮崎美穂',
  '秋元才加', '大島優子', '小野恵令奈', '宮澤佐江', '柏木由紀', '指原莉乃', '仁藤萌乃', '渡辺麻友',
  '中田ちさと', '中塚智実', '畑山亜梨紗', '松井珠理奈',
];
const sourceIds = ['AKB15-S563', 'AKB15-S564'];
const claimIds = ['AKB15-C551', 'AKB15-C552', 'AKB15-C553', 'AKB15-C554'];
const performanceId = 'akb-2008-anison-grand-prix-live-and-dai-goe-diamond-first-unveiling';
const broadcastId = 'akb-2008-anison-grand-prix-animax-broadcast-schedule';
const topicGroup = '2008-09-21_anison_grand_prix_performance';

const sources = [
  {
    id: 'AKB15-S563',
    title: 'アニメイトタイムズ：第2回全日本アニソングランプリ決勝戦レポート',
    url: 'https://www.animatetimes.com/news/details.php?id=1241741239',
    published_at: '2008-10-02T00:00:00+09:00',
    publication_date_status: 'Directly accessed report page displays 2008-10-02 00:00 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_event_media_report_directly_accessed',
    observed_via: 'The report states that the second final was held on 2008-09-21, describes AKB48 as one of the guest live acts, and says the programme was scheduled for Animax on 2008-11-16 at 21:00. It does not list AKB48 performers or songs, and a planned broadcast is not an airing record.',
    content_sensitivity: 'public_event_report; paraphrase only; quoted audience reaction belongs to the reporter and is not generalized',
    claims: ['AKB15-C551', 'AKB15-C554'],
  },
  {
    id: 'AKB15-S564',
    title: '同期觀演者：『大声ダイヤモンド』お披露目＠第2回アニソングランプリ決勝',
    url: 'https://note.com/akb48_party/n/n51e460b06e5c',
    published_at: '2008-09-22T00:12:51+09:00',
    publication_date_status: 'The Note migration page separately displays migration on 2025-09-10; its preserved original entry timestamp is 2008-09-22 00:12:51 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_event_attendee_report_migrated_and_directly_accessed',
    observed_via: 'The author describes attending the JCB Hall event, reports 「会いたかった」 followed by 「大声ダイヤモンド」, and calls the latter a first unveiling in costume. The entry estimates the stage group at about 20 and lists 20 names under team/generation headings, crediting another fan site for lineup confirmation. This is not an official or complete cast list. The post also describes the author considering a same-evening theater performance and reports rain and delayed entry; the delay estimate is personal and not an official timetable.',
    content_sensitivity: 'public personal fan account; paraphrase only; no private mobile-mail content, speculation, or later comments used as fact',
    claims: ['AKB15-C552', 'AKB15-C553'],
  },
];

const claims = [
  {
    id: 'AKB15-C551',
    claim: 'アニメイトタイムズ於2008-10-02的同期活動後報導確認第2回全日本アニソングランプリ決勝於2008-09-21舉行，並把AKB48列作來賓Live演出者；報導沒有列AKB48演出歌曲或成員名單。',
    source_ids: ['AKB15-S563'],
    event_date: '2008-09-21',
    known_since: '2008-10-02',
    date_precision: 'The report is dated 2008-10-02 and retrospectively describes the completed 2008-09-21 event.',
    verification_status: 'contemporaneous_post_event_media_report_confirms_event_and_AKB48_guest_live; no lineup or song list',
    scope: 'Confirms the event and a group-level AKB48 live appearance. It does not establish the event’s full schedule, exact AKB set, cast, player access, audience size, or any individual player attendance.',
  },
  {
    id: 'AKB15-C552',
    claim: '一位2008-09-21到場觀眾於翌日記錄AKB48先演「会いたかった」、再演「大声ダイヤモンド」，並把後者描述為穿上相關服裝的首次お披露目。AKB官方9月8日只證明兩首歌原定安排；King Records列「大声ダイヤモンド」於2008-10-22發售。觀眾描述支持一次演出次序及其個人對「初お披露目」的記錄，不等於官方完整節目單或所有地區／觀眾的共同記憶。',
    source_ids: ['AKB15-S360', 'AKB15-S359', 'AKB15-S564'],
    event_date: '2008-09-21',
    known_since: '2008-09-22',
    date_precision: 'The official Sep. 8 announcement was prospective; the attendee report is dated Sep. 22 and describes the previous day. The official product catalogue dates the single release to Oct. 22.',
    verification_status: 'planned_setlist_in_official_notice_followed_by_one_contemporaneous_attendee_report_of_completed_performance; first_unveiling_wording_attributed_to_observer',
    scope: 'Treat the sequence and first-unveiling characterization as one attendee’s account corroborating the prior official plan. Do not infer the full setlist, choreography, Center assignment, or general fan reaction from this post.',
  },
  {
    id: 'AKB15-C553',
    claim: '同期觀演者的文章以Team A、Team K、Team B、研究生及SKE48列出20名出演者，其中19名屬AKB48、松井珠理奈屬SKE48 1期；文章表示出演確認曾得到另一個粉絲網站協助，並以約20人描述台上人數。因此可為文中明確列出的20人建立來源受限的2008-09-21出演候選及日期切片，但不能把名單當作官方完整cast，亦不推算未列出的其他出演者或缺席者。',
    source_ids: ['AKB15-S564'],
    event_date: '2008-09-21',
    known_since: '2008-09-22',
    date_precision: 'Original entry timestamp is 2008-09-22 00:12:51 JST; current Note page was migrated on 2025-09-10. The list identifies a reported event appearance, not membership start/end dates.',
    verification_status: 'named_performer_list_in_one_contemporaneous_attendee_post_with_acknowledged_fan_site_confirmation; non_official_and_completeness_unknown',
    scope: 'The 20 explicitly named people (19 AKB48 members and one SKE48 member) may each share one source-limited performance topic. The list is not a formal official lineup and the author’s approximate count is not used to infer any unlisted member. 松井珠理奈 remains on the SKE48 1期 affiliation path, not an AKB numbered generation.',
  },
  {
    id: 'AKB15-C554',
    claim: 'AKB官方於2008-09-08只公告11月中在アニマックス播出的預定；アニメイトタイムズ於2008-10-02進一步列出2008-11-16 21:00的排程。現有來源是播出預告，未找到電視台播出紀錄或完播證據。',
    source_ids: ['AKB15-S360', 'AKB15-S563'],
    event_date: '2008-11-16',
    known_since: '2008-10-02',
    date_precision: 'The date/time is a schedule reported before the planned broadcast; actual transmission status remains unknown.',
    verification_status: 'official_mid_november_broadcast_plan_and_contemporaneous_media_reported_specific_schedule; airing_unverified',
    scope: 'This is a possible later television route only if the player knows of the schedule, has access to the channel and can watch. Do not assume the broadcast happened, reached a particular region, was recorded or was viewed.',
  },
];

const listedMembers = [
  ['板野友美', 'akb-person:58aae5951bd8'], ['大島麻衣', 'akb-person:69638ebca3fb'],
  ['川崎希', 'akb-person:b733bfa0fe2a'], ['北原里英', 'akb-person:b44351c409fd'],
  ['佐藤由加理', 'akb-person:16959b5a09f3'], ['藤江れいな', 'akb-person:e61474d7bdcf'],
  ['前田敦子', 'akb-person:6df6b6046973'], ['宮崎美穂', 'akb-person:10c4d382c1d4'],
  ['秋元才加', 'akb-person:b264a34e48ed'], ['大島優子', 'akb-person:1cf17106cc30'],
  ['小野恵令奈', 'akb-person:d97b20b602bd'], ['宮澤佐江', 'akb-person:6e30a19da54e'],
  ['柏木由紀', 'akb-person:d05fc2cc24fd'], ['指原莉乃', 'akb-person:5c726a530349'],
  ['仁藤萌乃', 'akb-person:1a789dea6896'], ['渡辺麻友', 'akb-candidate:g3-watanabe-mayu'],
  ['中田ちさと', 'akb-person:f000fa7cb0c4'], ['中塚智実', 'akb-person:4d6f30258f7a'],
  ['畑山亜梨紗', 'akb-person:87d4c0c12cf7'], ['松井珠理奈', 'akb-person:d6bade0931c7'],
];
if (names.length !== 20 || listedMembers.length !== 20) throw new Error('Expected the 19 listed AKB48 members plus the separately affiliated SKE48 member.');

const event = {
  id: performanceId,
  generation: null,
  member_ids: listedMembers.map(([, id]) => id),
  member_names_ja: listedMembers.map(([name]) => name),
  event_date: '2008-09-21',
  known_since: '2008-09-22',
  kind: 'contemporaneous_attendee_reported_anison_grand_prix_live_and_dai_goe_diamond_unveiling',
  source_ids: ['AKB15-S360', 'AKB15-S563', 'AKB15-S564'],
  claim_ids: ['AKB15-C350', 'AKB15-C551', 'AKB15-C552', 'AKB15-C553'],
  verification_status: 'official advance notice plus contemporaneous post-event media report confirm the event and AKB48 live; one attendee describes the song order and names 20 performers with fan-site confirmation credited; the lineup remains non-official and incomplete',
  actual_attendance: 'The group performance is reported as completed; no modeled player attendance or individual performer reaction is inferred.',
  scope_note: 'The attendee says roughly 20 people performed and explicitly lists 20 names: 19 AKB48 members plus 松井珠理奈 of SKE48 1期. Only those 20 source-listed names are represented; this is not a complete official cast. Matsui remains on the SKE48 affiliation path, not an AKB numbered generation. One shared group topic is used; no Center/understudy claim is taken from the observer’s speculation.',
  playability: 'research_only; conditional event/story design only, with no runtime, save, or replay change',
};

const broadcastEvent = {
  id: broadcastId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-11-16',
  known_since: '2008-10-02',
  kind: 'animax_broadcast_schedule_notice_not_airing_record',
  source_ids: ['AKB15-S360', 'AKB15-S563'],
  claim_ids: ['AKB15-C554'],
  verification_status: 'official notice gives mid-November plan and contemporaneous report gives Nov. 16 21:00; actual broadcast and regional reception unverified',
  actual_attendance: 'not_applicable_to_player; a planned transmission does not prove access, viewing, recording, or complete airing',
  scope_note: 'Keep this as a scheduled follow-up route only. A player may miss the notice, lack channel access, be working/studying, choose sleep, or remain uninterested. No re-air, recording, or later availability is assumed.',
  playability: 'research_only; no broadcast or media-ownership state added to runtime',
};

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const memberEventPath = `${milestones}/member-events.json`;
const sourcesAll = upsert(read(sourcePath), sources);
const claimsAll = upsert(read(claimPath), claims);
const eventsAll = upsert(read(eventPath), [event, broadcastEvent]);
write(sourcePath, sourcesAll);
write(claimPath, claimsAll);
write(eventPath, eventsAll);

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const discoveriesPath = `${milestones}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const currentMemberEvents = read(memberEventPath);
const newMemberEvents = [];
const dateSlices = [];
for (const [name, id] of listedMembers) {
  const person = staged.find((row) => row.id === id && row.name_ja === name)
    ?? discoveries.find((row) => row.id === id && row.name_ja === name);
  if (!person) throw new Error(`No existing unified member identity matches ${name} / ${id}.`);
  const cohort = person.cohort ?? person.cohort_memberships?.find((path) => path.cohort_label)?.cohort_label ?? null;
  const generation = /^\d+期$/.test(cohort ?? '') ? Number(cohort.match(/^\d+/)[0]) : null;
  if (!cohort || (generation === null && cohort !== 'SKE48 1期')) throw new Error(`Unexpected unified cohort path for ${name}: ${cohort}`);
  const dateSlice = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2008-09-21',
    interval_type: 'date-specific performer listing in one contemporaneous event-attendee report; no full event roster or continuous membership interval inferred',
    source_ids: ['AKB15-S564'],
    verification_status: 'source-limited_named_performance_presence; one attendee post credits fan-site confirmation; not an official cast record',
  };
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), 'AKB15-S564'])];
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-09-21' && slice.source_ids?.includes('AKB15-S564'))) {
    person.membership_intervals_verified.push(dateSlice);
  }
  const statusNote = 'one contemporaneous attendee report names this person in the 2008-09-21 AKB48/SKE48 event lineup; source-listed presence only, not a complete cast or continuous membership interval';
  if (!String(person.verification_status ?? '').includes(statusNote)) {
    person.verification_status = `${person.verification_status ?? ''}; ${statusNote}`.replace(/^; /, '');
  }
  const personPaths = person.cohort_memberships ?? [];
  if (personPaths.length && !personPaths.some((path) => path.cohort_label === cohort)) {
    throw new Error(`No matching cohort membership path for ${name} / ${cohort}.`);
  }
  for (const path of personPaths.filter((path) => path.cohort_label === cohort)) {
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
    path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S564'])];
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2008-09-21' && slice.source_ids?.includes('AKB15-S564'))) {
      path.membership_intervals_verified.push(dateSlice);
    }
  }
  const suffix = id.slice(id.indexOf(':') + 1);
  newMemberEvents.push({
    id: `akb15-member-2008-anison-grand-prix-${suffix}`,
    generation,
    cohort,
    member_id: id,
    member_name_ja: name,
    event_date: '2008-09-21',
    announcement_date: null,
    known_since: '2008-09-22',
    kind: 'attendee_reported_named_performer_in_anison_grand_prix_guest_live',
    topic_group: topicGroup,
    related_event_id: performanceId,
    related_event_ids: [performanceId],
    source_ids: ['AKB15-S564'],
    claim_ids: ['AKB15-C553'],
    verification_status: 'one contemporaneous attendee report lists this performer and credits fan-site confirmation; source-limited, non-official, and not a complete cast',
    content_sensitivity: 'public_performance_metadata; no invented member dialogue, personal attitude, or private relationship',
    member_year_counted: true,
    research_target_tier: generation !== null && generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics',
    playability: 'research_only; source-reported event presence does not establish player access or member interaction',
    date_precision: 'The original attendee entry is timestamped 2008-09-22 00:12:51 JST and refers to the previous day. Date-specific performance presence does not establish formal accession or uninterrupted membership.',
    scope_note: 'One shared 2008 topic for a named performer in this attendee’s non-official list. The author estimates about 20 performers and lists 20 names (19 AKB48 members and one SKE48 member); do not infer any unlisted names, the full cast, or an official lineup. The observer’s Center/understudy speculation is excluded.',
  });
  dateSlices.push({ name, id, cohort, generation });
}
write(stagedPath, staged);
write(discoveriesPath, discoveries);
write(memberEventPath, upsert(currentMemberEvents, newMemberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = {
  id: 'H98',
  title: '2008 第2回全日本アニソングランプリ與「大声ダイヤモンド」首次公開演出記錄',
  year_range: '2008',
  claim_ids: claimIds,
  claim_source: `${milestones}/claims.json`,
  research_status: 'The official Sep. 8 notice planned two AKB48 songs and offered 150 pairs/300 invitations. A contemporaneous event report confirms the Sep. 21 final and an AKB48 guest live; one next-day attendee report describes the performance order, calls 「大声ダイヤモンド」 its first unveiling in costume, and lists 20 people (19 AKB48 members and one SKE48 member) with fan-site confirmation credited. The lineup is non-official and incomplete. AnimeTimes later listed a Nov. 16 Animax schedule, but actual transmission is unverified.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the Sep. 8 official announcement as a plan, the Sep. 21 event and AKB live as completed facts confirmed by contemporaneous reporting, and the Sep. 22 attendee account as one person’s song-order/first-unveiling description. Count only the 20 explicitly named people (19 AKB48 members and one SKE48 member) as source-limited date slices; the author’s “about 20” is approximate and the list is neither official nor complete. Do not infer any unlisted performer, full cast, Center/understudy, common fan reaction, door delay, travel ticket, 150-pair odds, event cost, or player attendance. Preserve the single attendee’s competing evening theater plan and rain/late-entry description only as personal experience. The Nov. 16 21:00 Animax schedule remains scheduled-only with actual airing, local channel reach, recording, and viewing unknown. Fiction can branch on hearing the Sep. 12 invitation deadline, school/work shift, family permission, travel to 水道橋, budget, anime-song interest, applying or skipping, lottery outcome, later report, or broadcast access; no branch is forced and no missed performance becomes firsthand memory. Matsui Jurina remains SKE48 1期 in the unified member table. Research-only; no runtime/save change.',
  evidence: [
    `${milestones}/sources.json#AKB15-S360`,
    `${milestones}/sources.json#AKB15-S359`,
    `${milestones}/sources.json#AKB15-S563`,
    `${milestones}/sources.json#AKB15-S564`,
    `${milestones}/claims.json#AKB15-C350`,
    ...claimIds.map((id) => `${milestones}/claims.json#${id}`),
    `${milestones}/events.json#${performanceId}`,
    `${milestones}/events.json#${broadcastId}`,
    'docs/research/akb-2008-anison-grand-prix-performance-h98.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only: two new directly accessed sources, four claims, two group events, twenty source-limited shared member topics, five newly added 2008 date-presence years; the full roster, exact broadcast completion, player access, and gameplay remain unknown/unverified.',
};
matrix.rows = upsert(matrix.rows, [row]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((item) => item.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((item) => item.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = `# H98：第2回全日本アニソングランプリ與「大声ダイヤモンド」首次公開演出記錄\n\n研究更新：2026-10-26。2008年9月至11月的活動、同期媒體與個人到場記錄分開保存。**Research-only；沒有runtime或存檔改動。**\n\n## 事件與發售日\n\n[AKB48官方Blog於2008-09-08發布公告](https://ameblo.jp/akihabara48/entry-10136997776.html)，邀請150組、300人觀覽9月21日水道橋JCB Hall的第2回全日本アニソングランプリ決勝；申請期截至9月12日。官方當時預告AKB48會演出「大声ダイヤモンド」和「会いたかった」，並稱活動內容計劃於11月中在アニマックス播出。150組是邀請席名額，不是全場容量；申請總數、抽選率、入選及票價均未知。\n\n[アニメイトタイムズ於10月2日的活動後報導](https://www.animatetimes.com/news/details.php?id=1241741239)確認決勝在9月21日舉行，並確認AKB48有來賓Live。報導把アニマックス播出列為11月16日21:00；這仍是播出排程，未找到實際播出紀錄。\n\n一位到場觀眾在翌日文章寫下先演「会いたかった」、再演「大声ダイヤモンド」，並將後者描述為穿上相關服裝的首次お披露目。這與官方預告互相呼應，但「首次公開」措辭仍歸因該觀眾；不把它擴成官方節目單或全體粉絲共同記憶。[同期觀演文章（Note遷移頁保留原始時間）](https://note.com/akb48_party/n/n51e460b06e5c)\n\nKing Records的商品目錄列「大声ダイヤモンド」於2008-10-22發售，所以這場表演先於單曲發售。不要把後來發售、銷量或人氣結果倒填成9月21日觀眾已知的資訊。\n\n## 名單與成員切片\n\n觀眾文章以Team A、Team K、Team B、研究生及SKE48列出20名出演者，其中19名屬AKB48，松井珠理奈屬SKE48 1期；文章把名單確認協助歸功於另一個粉絲網站，同時把台上人數概稱約20人。故只將文中20個具名者各記一個同場共享topic及2008-09-21日期存在切片，名單標為單一觀眾的非官方來源，完整cast未知。沒有推算未列出的出演者、其他缺席者、Center或代役。松井珠理奈仍沿用SKE48 1期路徑，不併入AKB數字期別。\n\n文章亦寫到作者原本打算活動後再趕Team K劇場公演，並描述雨中入場延誤。作者的時間估算和行程只代表個人觀察；不推成官方開演延誤、普遍交通條件或票務規則。文章有引用成員手機郵件及推測工作安排的內容，本研究不搬錄、不拿來推私生活或角色反應。\n\n## 可發展的玩家故事（原創情境，未實裝）\n\n### 「新歌還未發售，你先在JCB Hall聽到」\n\n9月上旬，玩家可能從官方網站、朋友或音樂／動畫資訊得知一場決賽。活動中有多位動畫歌曲演出者，AKB48只是一組來賓；新曲預告安排在10月發售前。能否抽到邀請、到東京、配合上課或上班，都由玩家當時的人生狀況決定。\n\n- **A｜在9月12日截止前申請觀覽。** 只有玩家確實看見公告並完成申請才記為申請；結果未知，不能按150組直接計算中選率。若玩家之後有邀請資格，仍可考慮交通、住宿、工作／課業及家庭安排；到場不是自動結果。\n- **B｜先不申請。** 可能是班表、路程、照顧責任、興趣、預算或單純不想去；不扣粉絲度，也不把選擇寫成錯過人生唯一機會。\n- **C｜活動後才從新聞或朋友談話中聽到「大声ダイヤモンド」。** 這是事後接觸；只有玩家真正在9月21日到場，才可形成「發售前親耳聽過」的記憶。\n- **D｜考慮11月16日的電視排程，或略過。** 須再依家中頻道、地域可及性、作息與興趣判斷；排程不等於實際播出，也不保證玩家能看到。\n\n日本以外的玩家、地方玩家、學生、輪班者、照顧家人的成年玩家，可能有不同接觸機會，但這些是模擬分支，不是來源對現實人口的統計。事件本身不保證粉絲度上升；玩家可以有感、無感、只記得比賽、後來才入坑，或當時完全沒有接觸。\n\n### 需要分開保存的狀態\n\n| 玩家記錄 | 能支持的回憶 | 不能自動推論 |\n|---|---|---|\n| 看見官方公告 | 知道邀請名額、截止日及計劃演出 | 已申請、抽中或看見成員 |\n| 申請但結果未知 | 曾考慮或申請現場活動 | 150組等於抽選機率、一定入場 |\n| 實際到場 | 可記為當日觀眾及發售前接觸 | 成員私下認得玩家、所有觀眾反應一致 |\n| 只看後來報導 | 有一次媒體接觸及可能的歌曲認識 | 回填成現場親歷 |\n| 只知道排定播出 | 有排程資訊 | 節目如期播出、當地可收訊、玩家完整看畢 |\n| 無接觸／略過 | 沒有這次記憶 | 粉絲度受罰或永遠不會入坑 |\n\n以上是玩法提案，未接入遊戲，沒有實測。消費、熬夜或旅行都不是取得粉絲身份或成功結局的必要條件。\n\n## 來源與計數界線\n\n本批新增2項直接讀取來源、4項主張、2個團體事件及20個具名成員事件候選（19名AKB48成員與1名SKE48成員）；全部沿用既有統一canonical身份／cohort路徑，新增2008-09-21的來源限定日期切片，其中5人因先前缺少2008年切片而增加5個已核人年。團體主題共享一次，不拆成20種個人名場面。官方完整名單、抽選母數／結果、活動成本、精確完整節目單、11月16日實際播出、地域收視與玩家出席均未核實。沒有runtime、存檔、版本凍結或既有回放資料改動。\n`;
writeFileSync(resolve(root, 'docs/research/akb-2008-anison-grand-prix-performance-h98.md'), `${report}\n`, 'utf8');

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const oldTimeline = timeline.split(/\r?\n/).find((line) => line.startsWith('| 2008-09-08／09-21 |') || line.startsWith('| 2008-09-08／09-21／10-02 |'));
if (!oldTimeline) throw new Error('Cannot locate existing 2008 Anison Grand Prix timeline row.');
const timelineRow = '| 2008-09-08／09-21／10-02 | AKB官方預告在第2回全日本アニソングランプリ決勝演出「大声ダイヤモンド」及「会いたかった」；同期活動後報導確認9月21日AKB48有來賓Live；一位觀眾翌日記錄先「会いたかった」後「大声ダイヤモンド」，並列出20名成員（19名AKB48及1名SKE48）。King Records列單曲於10月22日發售 | [AKB官方Blog](https://ameblo.jp/akihabara48/entry-10136997776.html)、[アニメイトタイムズ活動後報導](https://www.animatetimes.com/news/details.php?id=1241741239)、[同期觀演者記錄](https://note.com/akb48_party/n/n51e460b06e5c)、[King Records](https://www.kingrecords.co.jp/cs/g/gKIZM-23/) | 官方預告與完成報導分開；20人名單只屬一位觀眾並有粉絲網站確認協助，非官方完整名單；約20人是目測概數；不推Center／代役。11月16日21:00アニマックス只記排程，實際播出未知。H98 research-only，見[研究稿](akb-2008-anison-grand-prix-performance-h98.md) |';
timeline = timeline.replace(oldTimeline, timelineRow);
writeFileSync(resolve(root, timelinePath), timeline, 'utf8');

const summary = read('output/r15-summary.json');
const coverageBeforeBuild = read(`${chronology}/member-year-coverage.json`);
summary.implementation.latest_batch = 'H98: 2008 Anison Grand Prix guest live, source-limited 20-person lineup, and scheduled-only Animax follow-up; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.implementation.sources = sourcesAll.length;
summary.implementation.claims = claimsAll.length;
summary.implementation.group_event_research_rows = eventsAll.length;
summary.implementation.member_event_candidates = upsert(currentMemberEvents, newMemberEvents).length;
summary.implementation.history_matrix_rows = matrix.counts.rows;
summary.implementation.history_matrix_checks = matrix.counts.checks;
summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_gap = matrix.counts.gap;
summary.implementation.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.implementation.member_years_before_rebuild = coverageBeforeBuild.counts.known_verified_member_year_records;
summary.implementation.latest_batch_member_event_rows = newMemberEvents.length;
summary.implementation.latest_batch_new_member_years = 5;
write('output/r15-summary.json', summary);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
console.log(JSON.stringify({
  sources_added: sourceIds,
  claims_added: claimIds,
  group_events_added: [performanceId, broadcastId],
  member_event_rows_added: newMemberEvents.length,
  date_slices: dateSlices,
  matrix: matrix.counts,
  member_years_before_build: coverageBeforeBuild.counts.known_verified_member_year_records,
}, null, 2));
