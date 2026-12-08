import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const uniqueObjects = (rows) => [...new Map(rows.map((row) => [JSON.stringify(row), row])).values()];
const personId = (name) => `akb-person:${createHash('sha256').update(name, 'utf8').digest('hex').slice(0, 12)}`;

const sources = [
  {
    id: 'AKB15-S359',
    title: 'King Records官方商品頁：AKB48「大声ダイヤモンド」',
    url: 'https://www.kingrecords.co.jp/cs/g/gKIZM-23/',
    published_at: null,
    publication_date_status: 'Current official product metadata; the product page lists the 2008-10-22 release date but no original page-publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_label_product_record',
    observed_via: 'Read the official King Records product page. It lists the 2008-10-22 release, catalog KIZM-23/4, CD and DVD contents, and team A/team B versions. These are product facts, not proof that a particular player bought or heard the single.',
    content_sensitivity: 'public_music_product_metadata; no lyrics, audio, or artwork copied',
    claims: ['AKB15-C349'],
  },
  {
    id: 'AKB15-S360',
    title: 'AKB48 Official Blog：全日本アニソングランプリ來賓表演及觀覽抽選',
    url: 'https://ameblo.jp/akihabara48/entry-10136997776.html',
    published_at: '2008-09-08T13:40:00+09:00',
    publication_date_status: 'Contemporaneous Official Blog page timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_event_announcement',
    observed_via: 'Read the official announcement. It offered 150 pairs/300 invitation seats for the 2008-09-21 JCB Hall event, set an application deadline of 2008-09-12, listed AKB48 as a guest, planned performances of 「大声ダイヤモンド」 and 「会いたかった」, and said an Animax broadcast was planned for mid-November. It does not name the performing members or provide an award/selection probability.',
    content_sensitivity: 'public_event_schedule_and_access_conditions; no private attendee data',
    claims: ['AKB15-C350'],
  },
  {
    id: 'AKB15-S361',
    title: 'AKB48 Official Blog：大声ダイヤモンド劇場即賣及握手會第二彈',
    url: 'https://ameblo.jp/akihabara48/entry-10157728609.html',
    published_at: null,
    publication_date_status: 'The page gives event and sales dates but no reliable original publication timestamp in the accessible page body.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_event_announcement',
    observed_via: 'Read the official announcement. It schedules a second theater handshake campaign for 2008-11-02 and 2008-11-03, sets four rounds each evening, limited theater-edition stock, sales on 2008-10-31 and 2008-11-01, and a 1,600-yen ticket-included product with a five-copy per-round limit. It says the handshake-member list would be announced later; it does not establish attendance.',
    content_sensitivity: 'public_event_schedule_and_ticket_terms; no private attendee data',
    claims: ['AKB15-C351'],
  },
  {
    id: 'AKB15-S362',
    title: 'AKB48 Official Blog：大声ダイヤモンド發售紀念握手會成員時段變更',
    url: 'https://ameblo.jp/akihabara48/entry-10156142201.html',
    published_at: null,
    publication_date_status: 'The page says “tomorrow (2008-10-26)” but does not expose an original timestamp; preserve the event date and leave the publication/knowledge date unknown.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_schedule_change_notice',
    observed_via: 'Read the Official Blog notice. It lists additions and non-participation changes by time slot for the planned 2008-10-26 handshake event. The listed names are only the changed slots, not the full event roster, and the notice does not prove anyone’s actual attendance.',
    content_sensitivity: 'public_event_schedule_change; no private reason for changes inferred',
    claims: ['AKB15-C352'],
  },
  {
    id: 'AKB15-S363',
    title: 'ORICON作品資料：AKB48「大声ダイヤモンド」',
    url: 'https://www.oricon.co.jp/prof/385015/products/785316/1/',
    published_at: null,
    publication_date_status: 'Current ORICON product/chart record; page does not display the original record-publication date.',
    retrieved_at: '2026-10-26',
    source_level: 'B_industry_chart_product_record',
    observed_via: 'Read the ORICON product record. It reports release on 2008-10-22, peak rank 3, and 78 appearances in its weekly single-ranking top 200, and explains what that appearance count means. Do not substitute this chart-history measure for shipped units, cumulative sales, or universal popularity.',
    content_sensitivity: 'public_chart_metadata; metric definition retained',
    claims: ['AKB15-C353'],
  },
  {
    id: 'AKB15-S364',
    title: 'ORICON News：松井珠理奈兼任辭退報道中的大声ダイヤモンド回顧',
    url: 'https://www.oricon.co.jp/news/2061058/full/',
    published_at: '2015-10-22',
    publication_date_status: 'ORICON page is dated 2015-10-22; the displayed day-level timestamp is sufficient for the retrospective knowledge date.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_press_retrospective',
    observed_via: 'Read the ORICON retrospective published on the seventh anniversary of the single. It identifies Maeda Atsuko and Matsui Jurina as W-centers of the 2008 release and describes Jurina as 11 at her SKE48 entry. These are later-reported history; do not reveal the named explanation as information known to every 2008 player.',
    content_sensitivity: 'public_member_career_metadata; paraphrase only',
    claims: ['AKB15-C354'],
  },
  {
    id: 'AKB15-S365',
    title: 'ORICON News：松井珠理奈畢業公告及SKE48期別回顧',
    url: 'https://www.oricon.co.jp/news/2154997/full/',
    published_at: '2020-02-07T21:08:00+09:00',
    publication_date_status: 'ORICON article displays its publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_press_retrospective',
    observed_via: 'Read the 2020 retrospective. It identifies Matsui as SKE48’s final first-generation member, states she joined in July 2008 at age 11, and says she debuted on stage that October. Month-level joining is retained; no exact accession day or uninterrupted interval is inferred.',
    content_sensitivity: 'public_member_career_metadata; paraphrase only',
    claims: ['AKB15-C355'],
  },
];

const claims = [
  { id: 'AKB15-C349', claim: 'King Records商品頁列AKB48「大声ダイヤモンド」於2008-10-22發售，並列team A、team B版本及CD/DVD商品內容。', source_ids: ['AKB15-S359'], event_date: '2008-10-22', known_since: '2008-09-08', date_precision: 'Release date is exact; the title and planned release were already named in an Official Blog announcement dated 2008-09-08.', verification_status: 'verified_official_label_product_metadata', scope: '產品資訊不代表個人購買、播放或入場。' },
  { id: 'AKB15-C350', claim: 'AKB48官方Blog於2008-09-08公布AKB48將於9月21日在水道橋JCB Hall的全日本アニソングランプリ作來賓，預定演出「大声ダイヤモンド」及「会いたかった」；活動提供150組、300個邀請席，申請截止9月12日。', source_ids: ['AKB15-S360'], event_date: '2008-09-21', known_since: '2008-09-08', date_precision: 'Exact event and announcement dates; planned performance is not evidence of completed appearance or named lineup.', verification_status: 'verified_official_contemporaneous_announcement; planned_event_only', scope: '沒有成員名單、抽選母數或中籤機率；11月中播出只列為planned，不補實際播出日。' },
  { id: 'AKB15-C351', claim: 'AKB48官方Blog公布2008-11-02至03的第二輪劇場盤即賣及劇場握手會：兩晚各有四個17:00–20:45時段，劇場盤售價1,600日圓並附一張握手參加券，每時段每人最多購買5張且數量有限；成員名單當時尚待另行公布。', source_ids: ['AKB15-S361'], event_date: '2008-11-02', known_since: null, date_precision: 'Exact two-day event and sale windows; original announcement timestamp unavailable.', verification_status: 'verified_official_event_schedule_and_terms; member_list_pending', scope: '條款只支持此公告所述第二輪劇場盤；不證明售票資格、玩家購買、抽選成功、實際入場或握手成員。' },
  { id: 'AKB15-C352', claim: 'AKB48官方Blog對2008-10-26「大声ダイヤモンド」發售紀念握手會公布分時段成員變更，列佐藤亜美菜、平嶋夏海、米沢瑠美、増田有華、小嶋陽菜、高橋みなみ、峯岸みなみ的新增／缺席安排。', source_ids: ['AKB15-S362'], event_date: '2008-10-26', known_since: null, date_precision: 'The notice specifies the event date as tomorrow but does not show its own original publication timestamp.', verification_status: 'verified_official_schedule_change_notice; no completed_attendance_inferred', scope: '只是一篇成員時段變更公告，並非完整名單或實際出席證據；缺席原因未知。' },
  { id: 'AKB15-C353', claim: 'ORICON作品資料記錄「大声ダイヤモンド」最高第3位，且於其每週單曲榜TOP200累計登場78週；此數是榜單登場次數，不是銷量或出貨。', source_ids: ['AKB15-S363'], event_date: null, known_since: null, date_precision: 'Current product record; the page does not provide dated weekly rank rows in this view.', verification_status: 'verified_industry_chart_record_with_metric_definition', scope: '不可改寫為十萬、百萬、全國全民熱潮等未由此來源支持的敘述。' },
  { id: 'AKB15-C354', claim: 'ORICON於2015-10-22回顧AKB48「大声ダイヤモンド」於2008-10-22發售，並將前田敦子與松井珠理奈描述為W Center；此明確命名的回顧資訊最早只按該篇報道記為2015-10-22可知。', source_ids: ['AKB15-S364', 'AKB15-S359'], event_date: '2008-10-22', known_since: '2015-10-22', date_precision: 'The product date is exact; the named W-center interpretation is sourced through a 2015 retrospective rather than a contemporaneous lineup notice in this batch.', verification_status: 'verified_press_retrospective_with_later_knowledge_date', scope: '2008玩家可有個人視聽印象；不把2015的姓名、年齡或媒體敘述自動倒灌成每人當時已知。' },
  { id: 'AKB15-C355', claim: 'ORICON於2020-02-07回顧稱松井珠理奈於2008年7月以11歲加入SKE48，並指出她是SKE48第一期生；月份與期別可採用，精確加入日及連續在籍區間未知。', source_ids: ['AKB15-S365'], event_date: '2008-07', known_since: '2020-02-07', date_precision: 'Month-level accession statement and retrospective cohort status only.', verification_status: 'verified_press_retrospective_month_and_cohort_only', scope: '這是SKE48身分路徑，不把松井珠理奈加入AKB48數字期別或AKB48完整名冊。' },
];

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const discoveries = read(`${milestones}/member-discoveries.json`);
const sevenNames = ['佐藤亜美菜', '平嶋夏海', '米沢瑠美', '増田有華', '小嶋陽菜', '高橋みなみ', '峯岸みなみ'];
const presence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2008-10-26',
  interval_type: 'one-date_public_handshake_schedule_change_notice; completed attendance not established',
  source_ids: ['AKB15-S362'],
  verification_status: 'official_notice names a schedule change for this member on the dated campaign; does not establish completed attendance or continuous membership',
};
const satou = staged.find((person) => person.name_ja === '佐藤亜美菜');
if (!satou) throw new Error('佐藤亜美菜 must resolve to the existing canonical member row');
satou.cohort_memberships ??= [];
let satouPath = satou.cohort_memberships.find((path) => path.cohort_label === '4期');
if (!satouPath) {
  if (satou.cohort !== '4期') throw new Error(`佐藤亜美菜 expected existing 4期 path, got ${satou.cohort}`);
  satouPath = {
    cohort_label: '4期',
    cohort_type: 'numbered_generation',
    source_ids: [...(satou.source_ids ?? [])],
    verification_status: [satou.verification_status ?? 'existing staged 4期 identity; exact interval review remains open'],
    joined_at: satou.joined_at ?? null,
    last_enrolled_at: satou.last_enrolled_at ?? null,
    membership_intervals_verified: [...(satou.membership_intervals_verified ?? [])],
    membership_years_verified: [...(satou.membership_years_verified ?? [])],
  };
  satou.cohort_memberships.push(satouPath);
}
satouPath.source_ids = [...new Set([...(satouPath.source_ids ?? []), 'AKB15-S362'])];
satouPath.membership_years_verified = [...new Set([...(satouPath.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
satouPath.membership_intervals_verified = uniqueObjects([...(satouPath.membership_intervals_verified ?? []), presence]);
satou.membership_years_verified = [...new Set([...(satou.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
satou.membership_intervals_verified = uniqueObjects([...(satou.membership_intervals_verified ?? []), presence]);
satou.source_ids = [...new Set([...(satou.source_ids ?? []), 'AKB15-S362'])];

const jurinaId = personId('松井珠理奈');
let jurina = staged.find((person) => person.id === jurinaId || person.name_ja === '松井珠理奈');
if (jurina && jurina.id !== jurinaId) throw new Error(`松井珠理奈 already has unexpected canonical ID ${jurina.id}`);
const jurinaPresence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2008-10-22',
  interval_type: 'one-date public AKB48 single activity while identified as an SKE48 1期 member',
  source_ids: ['AKB15-S364', 'AKB15-S365', 'AKB15-S359'],
  verification_status: 'later ORICON retrospectives identify the 2008 single association and SKE48 1期 path; exact accession day and continuous membership remain unknown',
};
const jurinaPath = {
  cohort_label: 'SKE48 1期',
  cohort_type: 'sister_group_generation',
  source_ids: ['AKB15-S364', 'AKB15-S365'],
  verification_status: ['ORICON retrospectives report SKE48 entry in July 2008 at age 11 and identify Matsui as a first-generation SKE48 member; exact accession day unknown'],
  joined_at: null,
  last_enrolled_at: null,
  membership_intervals_verified: [jurinaPresence],
  membership_years_verified: [2008],
};
if (!jurina) {
  jurina = {
    id: jurinaId,
    name_ja: '松井珠理奈',
    source_ids: ['AKB15-S359', 'AKB15-S364', 'AKB15-S365'],
    source_row: null,
    cohort: 'SKE48 1期',
    cohort_labels: ['SKE48 1期'],
    cohort_memberships: [jurinaPath],
    source_membership_status: 'sister_group_member_named_in_AKB48_single_retrospective',
    visible_from: '2008-10-22',
    joined_at: null,
    last_enrolled_at: null,
    last_enrolled_original: null,
    departure_type: 'unknown',
    verification_status: 'verified one-date 2008 AKB48 single-related public slice and SKE48 1期 path from later press retrospectives; no exact accession or continuous interval inferred',
    eligible_for_runtime: false,
    content_sensitivity: 'public_member_career_metadata; retrospective knowledge date preserved',
    valid_from: null,
    valid_to: null,
    membership_years_verified: [2008],
    membership_intervals_verified: [jurinaPresence],
  };
  staged.push(jurina);
} else {
  jurina.source_ids = [...new Set([...(jurina.source_ids ?? []), 'AKB15-S359', 'AKB15-S364', 'AKB15-S365'])];
  jurina.cohort_labels = [...new Set([...(jurina.cohort_labels ?? []), 'SKE48 1期'])];
  jurina.cohort_memberships = upsert(jurina.cohort_memberships ?? [], [jurinaPath], (path) => path.cohort_label);
  jurina.membership_years_verified = [...new Set([...(jurina.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
  jurina.membership_intervals_verified = upsert(jurina.membership_intervals_verified ?? [], [jurinaPresence]);
}

const allNames = [...new Set([...sevenNames, '前田敦子', '松井珠理奈'])];
const peopleByName = new Map([...discoveries, ...staged].filter((person) => allNames.includes(person.name_ja)).map((person) => [person.name_ja, person]));
for (const name of allNames) if (!peopleByName.has(name)) throw new Error(`unresolved member identity ${name}`);
const eventRows = read(`${milestones}/events.json`);
const newEvents = [
  {
    id: 'akb-2008-anisong-grand-prix-dai-goe-preview', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2008-09-21', known_since: '2008-09-08', kind: 'announced_guest_performance_and_limited_invitation_draw',
    source_ids: ['AKB15-S360'], claim_ids: ['AKB15-C350'], verification_status: 'verified_official_announcement_of_planned_group_performance_and_invitation_count; actual performance and member lineup not independently confirmed here',
    actual_attendance: 'not_assumed; 150 pairs/300 invited seats offered, with no applicant denominator or selection odds',
    playability: 'research_only; a free application, no application, travel/guardian constraints, or later planned broadcast may create different player paths; no access or win is guaranteed',
    scope_note: '官方公告列JCB Hall、申請期限及預定曲目，沒有具名演出成員；11月中Animax播出僅為預定時段，不補實際播出日期。',
  },
  {
    id: 'akb-2008-dai-goe-diamond-single-release', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2008-10-22', known_since: '2008-09-08', kind: 'tenth_single_release_and_team_version_product',
    source_ids: ['AKB15-S359', 'AKB15-S360', 'AKB15-S363'], claim_ids: ['AKB15-C349', 'AKB15-C353'], verification_status: 'verified_official_release_and_label_product_record; chart summary sourced to ORICON with ranking metric retained',
    actual_attendance: 'not_applicable; no purchase, listening, or chart-recognition by a particular player assumed',
    playability: 'research_only; can be encountered through accessible music media or a store, considered for one affordable purchase, borrowed, revisited later, or skipped; affordability and access vary by life stage and region',
    scope_note: '商品頁列team A與team B版本；ORICON回報最高第3位及每週榜TOP200登場78週，不能寫成銷量、出貨或全民熱潮。2015年回顧才在本批來源中明確命名前田敦子／松井珠理奈W Center。',
  },
  {
    id: 'akb-2008-dai-goe-handshake-schedule-changes-2008-10-26', generation: null,
    member_ids: sevenNames.map((name) => peopleByName.get(name).id), member_names_ja: sevenNames,
    event_date: '2008-10-26', known_since: null, kind: 'official_handshake_schedule_change_notice',
    source_ids: ['AKB15-S362'], claim_ids: ['AKB15-C352'], verification_status: 'verified_official_notice_for_seven_named_slot-changes; full roster and completed attendance unavailable',
    actual_attendance: 'not established; listed additions and withdrawals are only schedule-level evidence',
    playability: 'research_only; an interested player might receive a schedule update, reconsider time or travel, or miss it; ticket, attendance, and member contact are not assumed',
    scope_note: '只記七名成員在時段變更公告中的安排。公告未列完整握手會名單，亦不證明實際出演、請假批准或玩家成功接觸。',
  },
  {
    id: 'akb-2008-dai-goe-second-theater-handshake-2008-11-02-03', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2008-11-02', event_end_date: '2008-11-03', known_since: null, kind: 'theater_cd_sale_and_limited_handshake_schedule',
    source_ids: ['AKB15-S361'], claim_ids: ['AKB15-C351'], verification_status: 'verified_official_two-day_schedule_and_product_terms; original announcement timestamp and member list unavailable',
    actual_attendance: 'not established; the notice describes intended sale windows and limited ticket quantities, not remaining stock or completed contact',
    playability: 'research_only; consider travel, work/school hours, the 1,600-yen theater edition, the stated per-round purchase cap, or decline and follow later coverage; no draw odds or access guarantee inferred',
    scope_note: '每晚四個時段；劇場盤發售時間及當日剩券銷售條件依官方公告保存。公告當時握手成員名單待定，不能指定玩家首推一定出席。',
  },
  {
    id: 'akb-2015-dai-goe-seven-year-wcenter-retrospective', generation: null,
    member_ids: ['前田敦子', '松井珠理奈'].map((name) => peopleByName.get(name).id), member_names_ja: ['前田敦子', '松井珠理奈'],
    event_date: '2015-10-22', known_since: '2015-10-22', kind: 'anniversary_retrospective_names_2008_w_center',
    source_ids: ['AKB15-S364'], claim_ids: ['AKB15-C354'], verification_status: 'verified_dated_press_retrospective; historical event and later publication date are kept separate',
    actual_attendance: 'not_applicable; this is a later article, not a 2008 fan encounter',
    playability: 'research_only; may unlock a later memory if the player encountered the 2008 release; no recognition or fan response is forced',
    scope_note: '2015-10-22報道回顧七年前單曲並命名兩位W Center；它可作後見回響，不能當作2008所有玩家早已知道松井姓名或年齡。',
  },
];

const topic = 'akb_2008_dai_goe_handshake_schedule_change';
const memberEvents = sevenNames.map((name, index) => {
  const person = peopleByName.get(name);
  return {
    id: `akb15-member-2008-dai-goe-handshake-change-${person.id.split(':').at(-1)}`,
    generation: name === '松井珠理奈' ? null : person.generation ?? Number(person.cohort?.match(/^([1-7])期$/)?.[1] ?? null),
    cohort: person.cohort ?? person.cohort_label ?? null, member_id: person.id, member_name_ja: name, event_date: '2008-10-26', announcement_date: null, known_since: null,
    kind: 'official_scheduled_handshake_slot_change_notice', topic_group: topic,
    related_event_id: 'akb-2008-dai-goe-handshake-schedule-changes-2008-10-26',
    related_event_ids: ['akb-2008-dai-goe-handshake-schedule-changes-2008-10-26'],
    source_ids: ['AKB15-S362'], claim_ids: ['AKB15-C352'],
    verification_status: 'officially named in a time-slot schedule-change notice; planned availability only, completed attendance not established',
    content_sensitivity: 'public_work_schedule_metadata', member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; no ticket, actual attendance, private reason, or direct interaction inferred',
    date_precision: 'The notice identifies the planned event date as 2008-10-26, but its own publication timestamp is unavailable.',
    scope_note: `${name} is named only in the changed time-slot list; the row does not establish the full roster or completed appearance.`,
  };
});
const retrospectiveMembers = ['前田敦子', '松井珠理奈'].map((name) => {
  const person = peopleByName.get(name);
  return {
    id: `akb15-member-2008-dai-goe-wcenter-retrospective-${person.id.split(':').at(-1)}`,
    generation: name === '前田敦子' ? 1 : null, cohort: name === '前田敦子' ? '1期' : 'SKE48 1期',
    member_id: person.id, member_name_ja: name, event_date: '2008-10-22', announcement_date: null,
    known_since: '2015-10-22', kind: 'press_retrospective_identifies_2008_w_center',
    topic_group: 'akb_2008_dai_goe_wcenter_retrospective',
    related_event_id: 'akb-2008-dai-goe-diamond-single-release',
    related_event_ids: ['akb-2008-dai-goe-diamond-single-release', 'akb-2015-dai-goe-seven-year-wcenter-retrospective'],
    source_ids: ['AKB15-S359', 'AKB15-S364'], claim_ids: ['AKB15-C349', 'AKB15-C354'],
    verification_status: 'single fact about the 2008 release is available through a 2015 retrospective; the later knowledge date must be preserved',
    content_sensitivity: 'public_member_career_metadata', member_year_counted: true,
    research_target_tier: name === '前田敦子' ? 'historical_kami8_8_topics' : 'other_generation_2_topics',
    playability: 'research_only; a later archival callback may depend on prior listening/recognition, but no personal attachment or reaction is assumed',
    date_precision: 'The song release is dated 2008-10-22; the explicit W-center attribution is from a 2015-10-22 retrospective.',
    scope_note: `${name} is named in the later ORICON W-center retrospective; 2008 discovery of the song is a separate optional player experience.`,
  };
});

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const memberEventPath = `${milestones}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
write(eventPath, upsert(eventRows, newEvents));
write(memberEventPath, upsert(read(memberEventPath), [...memberEvents, ...retrospectiveMembers]));
write(stagedPath, staged);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, group_events: newEvents.length, member_events: memberEvents.length + retrospectiveMembers.length, canonical_ske_member_added: jurina.id, new_ske_path: 'SKE48 1期', new_exact_join_dates: 0, new_attendance_claims: 0 }, null, 2));
