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
const idFor = (name) => `akb-person:${createHash('sha256').update(name, 'utf8').digest('hex').slice(0, 12)}`;

const sources = [
  {
    id: 'AKB15-S352',
    title: '同期粉絲記錄：2008年研究生期別名單（Note遷移頁）',
    url: 'https://note.com/akb48_party/n/nc0b0925007e5',
    published_at: '2025-09-08T14:25:00+09:00',
    publication_date_status: 'Current Note page published 2025-09-08; body preserves original weblog timestamp 2008-06-13 14:19:32 JST. The current page states the author migrated the old blog in 2025.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_fan_post_migrated_to_note',
    observed_via: 'Read the full public page. It reproduces a 2008-06-13 post listing 4期（研究生1期）, 5期（研究生2期）, and 6期（研究生3期） names. This is a contemporaneous fan-maintained roster transcription, not an official complete roster or proof of formal accession dates. Only the six names cross-checked against the 2008-08-12 eyewitness performance report are used in this batch; unrelated personal-profile details are not ingested.',
    content_sensitivity: 'public_member_cohort_labels_and_names; unrelated personal-profile fields excluded',
    claims: ['AKB15-C342'],
  },
  {
    id: 'AKB15-S353',
    title: '同期粉絲觀覽記錄：AKB48研究生9期生お披露目（Note遷移頁）',
    url: 'https://note.com/akb48_party/n/nf85e0b9965fb',
    published_at: '2025-11-21T09:15:00+09:00',
    publication_date_status: 'Current Note page published 2025-11-21; body preserves the original weblog timestamp 2009-11-15 01:32:17 JST and describes the 2009-11-14 Big Sight handshake event.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_named_eyewitness_report_migrated_to_note',
    observed_via: 'Read the full public post. The author lists 藤本紗羅 among the names shown as AKB48 research student 9期 at the Big Sight event on 2009-11-14 and says they recognized her. This is one observer’s account, not an official roster; the post’s 2009 timestamp differs from the current Note migration date.',
    content_sensitivity: 'public_member_announcement_and_one_observer_reaction; paraphrase only',
    claims: ['AKB15-C343'],
  },
  {
    id: 'AKB15-S354',
    title: '同期劇場觀覽記錄：村中聡美列入8期研究生公開名單（Note遷移頁）',
    url: 'https://note.com/akb48_party/n/nbd76ef5e77fa',
    published_at: '2025-09-16T22:54:00+09:00',
    publication_date_status: 'Current Note page published 2025-09-16; body preserves the original weblog timestamp 2009-05-26 20:59:11 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_named_eyewitness_report_migrated_to_note',
    observed_via: 'Read the full public post. The observer describes a same-day theater-screen announcement of the “8期生” names and explicitly records 村中聡美. The page title says “復活”; those are the author’s framing and observation, not an official membership-history ruling or proof of her exact accession date.',
    content_sensitivity: 'public_member_announcement_and_one_observer_reaction; paraphrase only',
    claims: ['AKB15-C344'],
  },
  {
    id: 'AKB15-S355',
    title: 'AKB48官方新聞：2009年12月1日研究生名單',
    url: 'https://www.akb48.co.jp/news/detail.php?id=6008',
    published_at: '2009-12-01',
    publication_date_status: 'Official page displays 2009-12-01 and explicitly labels the roster “2009年12月1日現在”.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_research_member_roster',
    observed_via: 'Read the complete official news page. 藤本紗羅 appears in the 2009-12-01 current research-member list. The page does not label her generation, give a join date, or establish a continuous interval.',
    content_sensitivity: 'public_member_roster_metadata; no private details',
    claims: ['AKB15-C345'],
  },
  {
    id: 'AKB15-S356',
    title: 'AKB48官方新聞：8期研究生告別訊息（2009-12-05）',
    url: 'https://www.akb48.co.jp/news/detailpage/5997',
    published_at: '2009-12-05',
    publication_date_status: 'Official page displays 2009-12-05. It says the named research trainees ended their research-student enrollment after that day’s research performance.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_named_activity_end_notice',
    observed_via: 'Read the full official page. The 8期研究生 farewell-message page includes 村中’s attributed message and states that the named trainees ended their research-student enrollment with that day’s performance. This supports the 2009-12-05 endpoint for her research-student activity, not her initial accession date or a continuous interval from 2008.',
    content_sensitivity: 'public_member_activity_end_and_attributed_message; paraphrase only',
    claims: ['AKB15-C346'],
  },
  {
    id: 'AKB15-S357',
    title: 'AKB48官方新聞：研究生選拔審査結果（2010-06-20）',
    url: 'https://www.akb48.co.jp/news/detailpage/5525',
    published_at: '2010-06-20',
    publication_date_status: 'Official page displays 2010-06-20 and publishes messages associated with the selection results.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_selection_result_and_member_message',
    observed_via: 'Read the full official news page. It announces one voluntary withdrawal and three selection failures, then publishes 藤本紗羅’s attributed message in the results context. The page does not individually label her outcome in the message block or specify an exact effective last-enrollment date; use it as a dated official member communication and selection-result topic only.',
    content_sensitivity: 'public_member_selection_result_and_attributed_message; paraphrase only',
    claims: ['AKB15-C347'],
  },
  {
    id: 'AKB15-S358',
    title: 'AKB48官方45th單曲選拔總選舉：大家志津香候選人檔案',
    url: 'https://www.akb48.co.jp/sousenkyo_45th/member_detail.php?key=oya_shizuka',
    published_at: null,
    publication_date_status: 'Official archived 45th single election profile; the page displays profile facts but no original publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_member_profile',
    observed_via: 'Read the official profile page. It labels 大家志津香’s “デビュー期” as AKB48 4期. This is retrospective profile evidence for the cohort label, not an exact 2008 accession date or full membership interval.',
    content_sensitivity: 'public_member_profile_metadata; no private details',
    claims: ['AKB15-C348'],
  },
];

const claims = [
  {
    id: 'AKB15-C342',
    claim: '一篇原始時間戳為2008-06-13的同期粉絲文章將研究生分為4期（研究生1期）、5期（研究生2期）及6期（研究生3期），並在各組列出姓名。該文於2025年遷移至Note；此批只使用它支持六位2008-08-12場次報告中亦有具名的研究生期別分類。它不是官方完整名冊，也不給正式加入日或連續在籍期。',
    source_ids: ['AKB15-S352'],
    event_date: '2008-06-13',
    known_since: '2008-06-13',
    date_precision: 'Original blog timestamp is preserved in the migrated Note body; current Note publication date is 2025-09-08.',
    verification_status: 'verified_contemporaneous_secondary_roster_transcription_for_cohort_labels_only',
    scope: '期別作為有來源的履歷標籤；同名身份須與獨立具名場次／後續公開記錄交叉核對。不得從這份文章推完整名冊、正式加入日期或在籍連續性。',
  },
  {
    id: 'AKB15-C343',
    claim: '同期觀覽文章稱2009-11-14 Big Sight大握手會公開AKB48研究生9期名單，列出藤本紗羅；作者表示認得她。頁面原始發布時間為2009-11-15 01:32 JST，現行Note頁於2025遷移。這支持她在該時點以9期研究生身份公開出現，不證明9期正式加入日或完整在籍區間。',
    source_ids: ['AKB15-S353'],
    event_date: '2009-11-14',
    known_since: '2009-11-15',
    date_precision: 'The post says the public unveiling took place on 2009-11-14 and preserves its 2009-11-15 publication timestamp.',
    verification_status: 'verified_contemporaneous_named_fan_observation_of_public_research_student_unveiling',
    scope: '一位觀覽者記錄公開名單及其個人辨認，不推廣為普遍飯圈反應或官方名冊。',
  },
  {
    id: 'AKB15-C344',
    claim: '同期劇場觀覽文章於2009-05-26記錄當日畫面公布「8期生」名單並列出村中聡美。這是公開名單的同期觀察，不是官方審核結果、正式加入日期或完整連續在籍期；頁面標題的「復活」屬作者表述。',
    source_ids: ['AKB15-S354'],
    event_date: '2009-05-26',
    known_since: '2009-05-26',
    date_precision: 'Original weblog timestamp 2009-05-26 20:59:11 JST is preserved in the migrated Note body.',
    verification_status: 'verified_contemporaneous_named_fan_observation_of_8th_generation_public_announcement',
    scope: '支持當日具名公開出現及8期標籤；不以單一作者標題、推論或網友留言代替官方人事記錄。',
  },
  {
    id: 'AKB15-C345',
    claim: 'AKB48官方於2009-12-01公布「2009年12月1日現在」研究生名單，其中包括藤本紗羅；該頁不逐人標明期別，也不列正式加入日期。',
    source_ids: ['AKB15-S355'],
    event_date: '2009-12-01',
    known_since: '2009-12-01',
    date_precision: 'Official page publication date and its explicitly stated current-roster date are both 2009-12-01.',
    verification_status: 'verified_official_named_current_research_roster_presence_on_one_date',
    scope: '只支持藤本於2009-12-01出現在官方現行研究生名單；不從名單推出期別、加入日或整段在籍區間。',
  },
  {
    id: 'AKB15-C346',
    claim: 'AKB48官方頁面於2009-12-05發布8期研究生告別訊息，明言具名研究生在當日研究生公演後結束研究生在籍，並包含村中聡美的訊息。這支持她的研究生活動終點日期，不補出初次加入日或自2008起的連續在籍。',
    source_ids: ['AKB15-S356'],
    event_date: '2009-12-05',
    known_since: '2009-12-05',
    date_precision: 'Official page date is 2009-12-05; wording ties the end of research-student enrollment to that day’s performance.',
    verification_status: 'verified_official_named_research_student_activity_end_after_same_day_performance',
    scope: '把2009-12-05記為研究生身分／活動的最後已知日；不得推算更早的正式加入日，也不推一般畢業或退所類型。',
  },
  {
    id: 'AKB15-C347',
    claim: 'AKB48官方於2010-06-20公布研究生選拔結果及成員訊息，其中包括藤本紗羅的公開訊息。公告總述一人自願辭退、三人審查不通過，但訊息區未逐位標明藤本屬哪一類結果；資料僅把當日作官方公開溝通切片，不將之當作精確離籍生效日。',
    source_ids: ['AKB15-S357'],
    event_date: '2010-06-20',
    known_since: '2010-06-20',
    date_precision: 'Official result page displays the date 2010-06-20; no individual effective end date is provided for 藤本紗羅.',
    verification_status: 'verified_official_dated_selection_result_and_named_member_message; individual_outcome_mapping_and_effective_exit_date_unresolved',
    scope: '可作2010具名公開訊息／選拔審查題材；不把藤本個人結果或離籍日從公告排列順序推定。',
  },
  {
    id: 'AKB15-C348',
    claim: 'AKB48官方45th單曲選拔總選舉個人檔案將大家志津香的「デビュー期」列為AKB48 4期。這是官方回顧式個人檔案中的期別標籤，不給2008年精確加入日或完整在籍區間。',
    source_ids: ['AKB15-S358'],
    event_date: null,
    known_since: null,
    date_precision: 'Official archived profile page has no displayed original publication timestamp.',
    verification_status: 'verified_official_retrospective_profile_cohort_label_only',
    scope: '只補強大家志津香4期身份；2008-08-12單日活動另由同期場次報告支持。',
  },
];

const path = (cohortLabel, sourceIds, verificationStatus, intervals, years, lastEnrolledAt = null) => ({
  cohort_label: cohortLabel,
  cohort_type: 'numbered_generation',
  source_ids: sourceIds,
  verification_status: [verificationStatus],
  joined_at: null,
  last_enrolled_at: lastEnrolledAt,
  membership_intervals_verified: intervals,
  membership_years_verified: years,
});
const presence = (date, sourceIds, verificationStatus, intervalType) => ({
  valid_from: null,
  valid_to: null,
  activity_presence_at: date,
  interval_type: intervalType,
  source_ids: sourceIds,
  verification_status: verificationStatus,
});
const personRows = [
  {
    name_ja: '大家志津香', cohort: '4期', source_ids: ['AKB15-S351', 'AKB15-S352', 'AKB15-S358'],
    paths: [path('4期', ['AKB15-S351', 'AKB15-S352', 'AKB15-S358'], 'official retrospective profile confirms the 4期 label; a 2008 contemporaneous secondary list classifies her as 4期; an eyewitness report names her at one 2008-08-12 performance; exact accession and continuous interval unknown', [presence('2008-08-12', ['AKB15-S351'], 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; formal accession and continuous interval remain unknown', 'one-date presence at the Team K 4th Stage 57th performance')], [2008])],
  },
  {
    name_ja: '有馬優茄', cohort: '5期', source_ids: ['AKB15-S351', 'AKB15-S352'],
    paths: [path('5期', ['AKB15-S351', 'AKB15-S352'], 'contemporaneous secondary list labels her 5期; the 2008-08-12 eyewitness report names her in a research-student unit/backdancer note; exact accession and later interval unknown', [presence('2008-08-12', ['AKB15-S351'], 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; cohort label is secondary and interval remains unknown', 'one-date presence in the research-student performance note')], [2008])],
  },
  {
    name_ja: '藤本紗羅', cohort: '9期', source_ids: ['AKB15-S351', 'AKB15-S352', 'AKB15-S353', 'AKB15-S355', 'AKB15-S357'],
    last_enrolled_at: null,
    last_enrolled_original: '2010年6月20日 (legacy staged candidate; official result page confirms a dated member message, not an exact effective last-enrollment date)',
    verification_status: 'source-backed multiple cohort labels; 4期 and 9期 are distinct sourced public research-student paths, exact accession/continuity and 2010 effective exit date unresolved',
    paths: [
      path('4期', ['AKB15-S351', 'AKB15-S352'], '2008 contemporaneous secondary list labels 4期 and a separate eyewitness report names her in one 2008-08-12 performance; no formal start or end date inferred', [presence('2008-08-12', ['AKB15-S351'], 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; formal accession and continuous interval remain unknown', 'one-date presence in the research-student performance note')], [2008]),
      path('9期', ['AKB15-S353', 'AKB15-S355', 'AKB15-S357'], '2009 contemporaneous observer identifies her in the public 9期 unveiling and official current roster lists her on 2009-12-01; official 2010 selection-result page publishes her message; exact formal start and last day remain unknown', [
        presence('2009-11-14', ['AKB15-S353'], 'verified_contemporaneous_named_fan_observation_of_public_research_student_unveiling; not an official accession date', 'one-date public 9期 unveiling presence'),
        presence('2009-12-01', ['AKB15-S355'], 'verified_official_named_current_research_roster_presence_on_one_date; generation is corroborated separately by the contemporary 9期 observation', 'one-date presence on the official current research roster'),
        presence('2010-06-20', ['AKB15-S357'], 'verified_official_dated_member_message_in_selection-result context; exact individual outcome and effective exit date not stated', 'one-date official member communication during selection results'),
      ], [2009, 2010]),
    ],
  },
  {
    name_ja: '内田眞由美', cohort: '5期', source_ids: ['AKB15-S351', 'AKB15-S352'],
    paths: [path('5期', ['AKB15-S351', 'AKB15-S352'], 'contemporaneous secondary list labels her 5期; the 2008-08-12 eyewitness report names her in a research-student unit/backdancer note; exact accession and later interval unknown', [presence('2008-08-12', ['AKB15-S351'], 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; cohort label is secondary and interval remains unknown', 'one-date presence in the research-student performance note')], [2008])],
  },
  {
    name_ja: '畑山亜梨紗', cohort: '5期', source_ids: ['AKB15-S351', 'AKB15-S352'],
    paths: [path('5期', ['AKB15-S351', 'AKB15-S352'], 'contemporaneous secondary list labels her 5期; the 2008-08-12 eyewitness report names her in a research-student unit/backdancer note; exact accession and later interval unknown', [presence('2008-08-12', ['AKB15-S351'], 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; cohort label is secondary and interval remains unknown', 'one-date presence in the research-student performance note')], [2008])],
  },
  {
    name_ja: '村中聡美', cohort: '8期', source_ids: ['AKB15-S351', 'AKB15-S352', 'AKB15-S354', 'AKB15-S356'],
    last_enrolled_at: '2009-12-05', last_enrolled_original: '2009年12月5日（官方8期研究生告別公告：當日公演後結束研究生在籍）', departure_type: 'activity_ended',
    verification_status: 'source-backed 4期 and later 8期 labels; exact initial accession unknown; official notice says research-student enrollment ended after the 2009-12-05 performance',
    paths: [
      path('4期', ['AKB15-S351', 'AKB15-S352'], '2008 contemporaneous secondary list labels 4期 and a separate eyewitness report names her in one 2008-08-12 performance; no formal start or end date inferred', [presence('2008-08-12', ['AKB15-S351'], 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; formal accession and continuous interval remain unknown', 'one-date presence in the research-student performance note')], [2008]),
      path('8期', ['AKB15-S354', 'AKB15-S356'], '2009 contemporaneous observer records her in the 8期 public announcement; official notice states her research-student enrollment ended after the 2009-12-05 performance; initial accession date and continuity from 2008 remain unknown', [
        presence('2009-05-26', ['AKB15-S354'], 'verified_contemporaneous_named_fan_observation_of_8th_generation_public_announcement; not an official accession date', 'one-date public 8期 announcement presence'),
        presence('2009-12-05', ['AKB15-S356'], 'verified_official_named_research_student_activity_end_after_same_day_performance', 'research-student activity ended after this day’s performance'),
      ], [2009], '2009-12-05'),
    ],
  },
];

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const names = new Set();
for (const spec of personRows) {
  if (names.has(spec.name_ja)) throw new Error(`duplicate reconciliation name ${spec.name_ja}`);
  names.add(spec.name_ja);
  const matches = staged.filter((person) => person.name_ja === spec.name_ja);
  if (matches.length > 1) throw new Error(`${spec.name_ja}: duplicate staged identities`);
  const existing = matches[0];
  const basePerson = existing ?? {
    id: idFor(spec.name_ja), name_ja: spec.name_ja, source_ids: [], source_row: null,
    source_membership_status: 'former', visible_from: null, joined_at: null,
    last_enrolled_at: null, last_enrolled_original: null, departure_type: 'unknown',
    promotion_date_original: null, verification_status: 'research_only_identity_with_date_specific_source_presence',
    eligible_for_runtime: false, content_sensitivity: 'public_member_metadata', valid_from: null, valid_to: null,
  };
  const yearIntervals = spec.paths.flatMap((cohortPath) => cohortPath.membership_intervals_verified);
  const years = [...new Set(spec.paths.flatMap((cohortPath) => cohortPath.membership_years_verified))].sort((a, b) => a - b);
  const memberships = spec.paths.map((cohortPath) => ({ ...cohortPath }));
  Object.assign(basePerson, {
    cohort: spec.cohort,
    cohort_labels: [...new Set(spec.paths.map((cohortPath) => cohortPath.cohort_label))],
    cohort_memberships: memberships,
    source_ids: [...new Set([...(basePerson.source_ids ?? []), ...spec.source_ids])],
    verification_status: spec.verification_status ?? 'source-backed cohort label and one date-specific 2008-08-12 research-student performance presence; exact accession and continuous interval remain unknown',
    joined_at: null,
    last_enrolled_at: spec.last_enrolled_at ?? null,
    last_enrolled_original: spec.last_enrolled_original ?? basePerson.last_enrolled_original ?? null,
    departure_type: spec.departure_type ?? basePerson.departure_type ?? 'unknown',
    membership_years_verified: years,
    membership_intervals_verified: yearIntervals,
    next_action: 'verify formal accession dates, gaps and additional paths from reliable records when available; topic numbers are non-mandatory references, and no individual moments or follow-up tasks are forced for sparse records',
    eligible_for_runtime: false,
  });
  if (!existing) staged.push(basePerson);
}

const peopleByName = new Map(staged.filter((person) => names.has(person.name_ja)).map((person) => [person.name_ja, person]));
const groupEvent = read(`${milestones}/events.json`).find((event) => event.id === 'akb-2008-team-k-fourth-stage-57th-performance-double-birthday');
if (!groupEvent) throw new Error('2008-08-12 group event missing');
groupEvent.research_student_member_ids = groupEvent.research_student_names_ja.map((name) => {
  const person = peopleByName.get(name);
  if (!person) throw new Error(`unresolved trainee identity ${name}`);
  return person.id;
});
groupEvent.verification_status = 'verified_contemporaneous_eyewitness_report lists 15 Team K performers and six named research-student performers; cohort labels are cross-referenced to a contemporaneous secondary list and later dated official/member records where available; exact accession and continuous intervals remain open';
groupEvent.scope_note = '同期觀覽報告列出15位Team K出演者（不含休演的佐藤夏希）及六名研究生unit/backdancer出場記錄。六人已逐名連到唯一canonical member ID；4期／5期標籤由2008同期二手名單支持，另將藤本紗羅後續9期、村中聡美後續8期記為同一身份多路徑。所有日期只建來源支持的單日活動切片；除村中2009-12-05官方所述的研究生在籍終點外，不補正式加入日或完整連續區間。單一場次不代表固定陣容、一般票務、普遍粉絲反應或玩家入場。';

const newGroupEvents = [
  ['akb-2009-muranaka-8th-generation-public-announcement', '村中聡美', 8, '2009-05-26', 'named_research_student_8th_generation_public_announcement', ['AKB15-S354'], ['AKB15-C344'], 'The contemporary observer lists 村中聡美 when the 8期 research-student names were shown; this is a public-announcement date, not her formal accession date.'],
  ['akb-2009-fujimoto-9th-generation-public-unveiling', '藤本紗羅', 9, '2009-11-14', 'named_research_student_9th_generation_public_unveiling', ['AKB15-S353'], ['AKB15-C343'], 'One contemporaneous observer lists 藤本紗羅 in the 9期 public unveiling at Big Sight; the post was published the following day and does not establish a formal accession date.'],
  ['akb-2009-fujimoto-current-research-roster', '藤本紗羅', 9, '2009-12-01', 'named_member_on_official_current_research_roster', ['AKB15-S355'], ['AKB15-C345'], 'The official list says it is current as of 2009-12-01 and includes 藤本紗羅; it does not specify her generation or accession date.'],
  ['akb-2009-muranaka-8th-research-student-membership-end', '村中聡美', 8, '2009-12-05', 'official_8th_research_student_activity_end_after_performance', ['AKB15-S356'], ['AKB15-C346'], 'The official page states the named research students ended their enrollment after that day’s performance; no earlier accession date or continuous interval is inferred.'],
  ['akb-2010-fujimoto-selection-result-message', '藤本紗羅', 9, '2010-06-20', 'official_research_student_selection_result_and_member_message', ['AKB15-S357'], ['AKB15-C347'], 'The official page publishes 藤本紗羅’s message in the selection-result context; it does not individually label her outcome or effective last-enrollment date.'],
].map(([id, name, generation, event_date, kind, source_ids, claim_ids, scope_note]) => {
  const person = peopleByName.get(name);
  return {
    id, generation, member_ids: [person.id], member_names_ja: [name], event_date,
    known_since: id === 'akb-2009-fujimoto-9th-generation-public-unveiling' ? '2009-11-15' : event_date, kind, source_ids, claim_ids,
    verification_status: 'source-backed dated member-specific public record; no unsupported formal accession date or continuous membership interval inferred',
    actual_attendance: 'not_claimed_for_player; no player ticket, access, or presence inferred',
    scope_note,
    playability: 'research_only_not_runtime_verified',
  };
});

const traineeMemberEvents = [];
const eventLink = 'akb-2008-team-k-fourth-stage-57th-performance-double-birthday';
for (const name of groupEvent.research_student_names_ja) {
  const person = peopleByName.get(name);
  const cohort = person.cohort_memberships.find((row) => row.cohort_label === '4期' || row.cohort_label === '5期');
  const generation = Number(cohort.cohort_label.match(/^(\d+)期$/)[1]);
  traineeMemberEvents.push({
    id: `akb15-member-2008-k4-57th-research-trainee-${person.id.split(':')[1]}`,
    generation, cohort: cohort.cohort_label, member_id: person.id, member_name_ja: name,
    event_date: '2008-08-12', announcement_date: null, known_since: '2008-08-12',
    kind: 'named_research_student_presence_at_one_k4_57th_performance',
    topic_group: 'akb_2008_k4_57th_research_student_appearance',
    related_event_id: eventLink, related_event_ids: [eventLink],
    source_ids: ['AKB15-S351', 'AKB15-S352'], claim_ids: ['AKB15-C341', 'AKB15-C342'],
    verification_status: 'verified_contemporaneous_named_eyewitness_presence_for_one_completed_performance; cohort label comes from a separate contemporaneous secondary roster; no formal accession or continuous interval inferred',
    content_sensitivity: 'public_performance_metadata_and_member_cohort_labels; paraphrase only',
    member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; no player attendance, ticket draw, or member response inferred',
    date_precision: 'The eyewitness report displays 2008-08-12 23:58 JST and identifies the same-date evening performance; the cohort list preserves its original 2008-06-13 timestamp.',
    scope_note: 'Counts one distinct 2008 member-year topic for a named research-student appearance. It proves only one performance-date presence, not formal accession, a fixed cast, regular attendance, or a continuous interval.',
  });
}

const extraMemberEvents = [
  {
    name: '藤本紗羅', generation: 9, cohort: '9期', date: '2009-11-14', known: '2009-11-15',
    id: 'akb15-member-fujimoto-2009-9th-unveiling', kind: 'named_9th_generation_public_unveiling',
    topic: 'fujimoto_2009_9th_generation_public_unveiling', event: 'akb-2009-fujimoto-9th-generation-public-unveiling',
    source_ids: ['AKB15-S353'], claim_ids: ['AKB15-C343'],
    status: 'verified_contemporaneous_named_fan_observation_of_public_research_student_unveiling; exact formal accession date unknown',
    scope: 'Counts one 2009 public-unveiling topic. A single observer’s recognition is not official confirmation of formal accession or a population-wide reaction.',
  },
  {
    name: '藤本紗羅', generation: 9, cohort: '9期', date: '2009-12-01', known: '2009-12-01',
    id: 'akb15-member-fujimoto-2009-official-current-roster', kind: 'named_presence_on_official_current_research_roster',
    topic: 'fujimoto_2009_9th_generation_public_unveiling', event: 'akb-2009-fujimoto-current-research-roster',
    source_ids: ['AKB15-S355'], claim_ids: ['AKB15-C345'],
    status: 'verified_official_named_current_research_roster_presence; page does not assign generation or exact accession date',
    scope: 'A second dated source within the same 2009 public 9期 introduction topic; not counted as an additional distinct annual topic.',
  },
  {
    name: '村中聡美', generation: 8, cohort: '8期', date: '2009-05-26', known: '2009-05-26',
    id: 'akb15-member-muranaka-2009-8th-public-announcement', kind: 'named_8th_generation_public_announcement',
    topic: 'muranaka_2009_8th_generation_public_record_and_activity_end', event: 'akb-2009-muranaka-8th-generation-public-announcement',
    source_ids: ['AKB15-S354'], claim_ids: ['AKB15-C344'],
    status: 'verified_contemporaneous_named_fan_observation_of_8th_generation_public_announcement; exact accession date unknown',
    scope: 'One dated public-announcement slice; the author’s “return” framing is not used to infer the start or continuity of membership.',
  },
  {
    name: '村中聡美', generation: 8, cohort: '8期', date: '2009-12-05', known: '2009-12-05',
    id: 'akb15-member-muranaka-2009-8th-activity-end', kind: 'official_8th_research_student_activity_end_after_performance',
    topic: 'muranaka_2009_8th_generation_public_record_and_activity_end', event: 'akb-2009-muranaka-8th-research-student-membership-end',
    source_ids: ['AKB15-S356'], claim_ids: ['AKB15-C346'],
    status: 'verified_official_named_research_student_activity_end_after_same_day_performance; initial accession date unknown',
    scope: 'The official end-of-activity notice shares one 2009 transition topic with the May public listing; it is not counted twice and does not provide her initial accession date.',
  },
  {
    name: '藤本紗羅', generation: 9, cohort: '9期', date: '2010-06-20', known: '2010-06-20',
    id: 'akb15-member-fujimoto-2010-selection-result-message', kind: 'official_research_student_selection_result_and_member_message',
    topic: 'fujimoto_2010_research_student_selection_result_message', event: 'akb-2010-fujimoto-selection-result-message',
    source_ids: ['AKB15-S357'], claim_ids: ['AKB15-C347'],
    status: 'verified_official_dated_selection_result_and_named_member_message; individual outcome and effective exit date unresolved',
    scope: 'One 2010 topic for a dated official message; neither a specific individual selection outcome nor an exact end date is inferred.',
  },
].map((row) => {
  const person = peopleByName.get(row.name);
  return {
    id: row.id, generation: row.generation, cohort: row.cohort,
    member_id: person.id, member_name_ja: row.name, event_date: row.date,
    announcement_date: row.date, known_since: row.known, kind: row.kind,
    topic_group: row.topic, related_event_id: row.event, related_event_ids: [row.event],
    source_ids: row.source_ids, claim_ids: row.claim_ids,
    verification_status: row.status,
    content_sensitivity: 'public_member_timeline_and_activity; no private details',
    member_year_counted: true,
    research_target_tier: 'other_generation_2_topics',
    playability: 'research_only; no player attendance, ticket draw, or member response inferred',
    date_precision: row.date === '2009-11-14' ? 'The contemporaneous post identifies the 2009-11-14 event and was timestamped shortly after midnight on 2009-11-15.' : `Dated public source identifies ${row.date}; no broader membership interval is implied.`,
    scope_note: row.scope,
  };
});

const sourcesPath = `${milestones}/sources.json`;
const claimsPath = `${milestones}/claims.json`;
const eventsPath = `${milestones}/events.json`;
const memberEventsPath = `${milestones}/member-events.json`;
write(sourcesPath, upsert(read(sourcesPath), sources));
write(claimsPath, upsert(read(claimsPath), claims));
const eventRows = read(eventsPath);
const groupEventIndex = eventRows.findIndex((event) => event.id === groupEvent.id);
if (groupEventIndex < 0) throw new Error('2008-08-12 group event disappeared before write');
eventRows[groupEventIndex] = groupEvent;
write(eventsPath, upsert(eventRows, newGroupEvents));
write(memberEventsPath, upsert(read(memberEventsPath), [...traineeMemberEvents, ...extraMemberEvents]));
write(stagedPath, staged);

console.log(JSON.stringify({
  sources_added_or_updated: sources.length,
  claims_added_or_updated: claims.length,
  group_events_added_or_updated: newGroupEvents.length,
  member_events_added_or_updated: traineeMemberEvents.length + extraMemberEvents.length,
  reconciled_people: personRows.map((row) => ({ name_ja: row.name_ja, member_id: peopleByName.get(row.name_ja).id, cohort_labels: row.paths.map((pathRow) => pathRow.cohort_label), years: [...new Set(row.paths.flatMap((pathRow) => pathRow.membership_years_verified))].sort() })),
  exact_join_dates_added: 0,
  exact_exit_dates_added: 1,
}, null, 2));
