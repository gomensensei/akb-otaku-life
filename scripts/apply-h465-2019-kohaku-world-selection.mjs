import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json', claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json', members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  inventory: 'SOURCE_INVENTORY.md', report: 'docs/research/akb-2019-kohaku-world-selection-and-member-access-h465.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H465-2026-11-17-preapply';
const SOURCE = (i) => `AKB15-S${1970 + i}`, CLAIM = (i) => `AKB15-C${2060 + i}`;
const EVENTS = {
  notice: 'akb-2019-70th-kohaku-akb48-appearance-and-song-schedule',
  rehearsal: 'akb-2019-70th-kohaku-world-selection-rehearsal-roster',
  asrun: 'akb-2019-70th-kohaku-world-selection-as-reported-performance',
};
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(readText(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const text = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };
const sources = json(P.sources), claims = json(P.claims), events = json(P.events), members = json(P.members),
  coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H464' && summary.sources === 1967 && summary.claims === 2052 &&
  summary.group_event_research_rows === 1499 && summary.member_event_candidates === 5277 &&
  summary.research_validation_passed === 472 && summary.research_validation_failed === 0,
  'H465 requires the validated H464 baseline.');
must(coverage.members.length === 421 && coverage.member_years.length === 1272 && roster.date_evidence.length === 3524 &&
  matrix.counts.rows === 452 && matrix.counts.checks === 451 && matrix.counts.gap === 434,
  'H465 baseline indexes do not match.');
must(!matrix.rows.some((row) => row.id === 'H465') && !sources.some((row) => [0, 1, 2, 3].some((i) => row.id === SOURCE(i))) &&
  !claims.some((row) => [0, 1, 2, 3, 4].some((i) => row.id === CLAIM(i))) &&
  !Object.values(EVENTS).some((id) => events.some((row) => row.id === id)) && !members.some((row) => row.id.startsWith('akb15-member-h465-')),
  'H465 is partially applied; stop and inspect rather than overwrite.');

if (!existsSync(resolve(root, backup))) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of [...Object.values(P), 'output/r15/research-validation.json']) {
    if (!existsSync(resolve(root, path))) continue;
    const target = resolve(root, backup, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(root, path), target);
  }
} else must(existsSync(resolve(root, backup, P.sources)) && existsSync(resolve(root, backup, P.events)) &&
  existsSync(resolve(root, backup, P.validator)), 'H465 pre-apply backup exists but is incomplete.');

const urls = [
  'https://www.oricon.co.jp/special/53859/',
  'https://www.daily.co.jp/gossip/2019/12/20/0012975487.shtml',
  'https://www.nikkansports.com/entertainment/akb48/news/201912290000277.html',
  'https://voisjp.me/news/137691/',
];
const sourceDefs = [
  ['ORICON：第70回NHK紅白歌合戦的出場歌手、曲順與更新後節目表', urls[0], '2019-11-14',
    'B_contemporaneous_aggregated_programme_schedule_directly_opened_updated_2019-12-27',
    'Directly opened ORICON schedule, first published 2019-11-14 and updated 2019-12-27: AKB48 appears in the 16th slot, listed as the 12th appearance, on a 2019-12-31 programme scheduled 19:15–23:45. A programme schedule is not proof of an individual viewer or precise segment start time.'],
  ['デイリースポーツ：第70回紅白曲目於12月20日公布', urls[1], '2019-12-20',
    'B_contemporaneous_news_report_directly_opened',
    'Directly opened report dated 2019-12-20 says NHK announced the year-end programme songs on that date and lists AKB48「恋するフォーチュンクッキー～紅白世界選抜SP～」(12). It documents the reported announcement, not the later as-run stage details.'],
  ['日刊スポーツ：紅白世界選抜的12月29日彩排與出演候選名單', urls[2], '2019-12-29',
    'B_contemporaneous_rehearsal_report_directly_opened',
    'Directly opened rehearsal report names 16 selected domestic-group members, 24 additional domestic names and eight overseas-group members under the upcoming-show roster; it identifies 小栗有以 as center and records comments from her and 向井地美音. This is a pre-broadcast rehearsal roster, not an individually confirmed as-run list.'],
  ['MusicVoice：第70回紅白世界選拔當晚演出報道', urls[3], '2019-12-31',
    'B_same_day_as_run_performance_report_directly_opened',
    'Directly opened same-day performance report says AKB48 performed「恋するフォーチュンクッキー」with selected members from eight overseas-city sister groups; it attributes the center to 小栗有以, reports language segments including Indonesian, Chinese, Hindi, Vietnamese and Thai, and describes the final formation as the number 48. It does not provide a full as-run name list or verify international broadcast rights.'],
];
const newSources = sourceDefs.map((row, i) => ({
  id: SOURCE(i), title: row[0], url: row[1], published_at: row[2],
  publication_date_status: i === 0 ? 'Original publication date shown as 2019-11-14; page displays an update on 2019-12-27.' : 'Date displayed by the contemporaneous report.',
  retrieved_at: '2026-11-17', retrieval_status: row[3], source_level: row[3], observed_via: row[4],
  content_sensitivity: 'public_group_broadcast_schedule_rehearsal_roster_and_as_run_performance',
  rights_status: 'Factual metadata and paraphrase only; no broadcast video, stills, full interviews or copyrighted lyrics copied.', claims: [],
}));
const newClaims = [
  {
    id: CLAIM(0), claim: 'ORICON更新後的第70回NHK紅白歌合戰節目表列明2019-12-31於19:15至23:45播出，AKB48排第16項，出場回數標為12。此為整體節目表，不代表AKB48段落的確切分鐘或某玩家收看。',
    source_ids: [SOURCE(0)], event_date: '2019-12-31', known_since: '2019-12-27', date_precision: 'whole-program date and scheduled order; exact AKB48 segment time not shown',
    verification_status: 'directly opened contemporaneous programme schedule with update date displayed',
    scope: 'Do not convert slot order into an exact AKB48 performance time, actual viewing, broadcast access outside stated channels, or fan response.',
  },
  {
    id: CLAIM(1), claim: 'デイリースポーツ於2019-12-20報道NHK公布第70回紅白曲目，列出AKB48第12次出場的歌曲為「恋するフォーチュンクッキー～紅白世界選抜SP～」。此為演出前曲目公告，與12月31日完成演出分開。',
    source_ids: [SOURCE(1)], event_date: '2019-12-31', known_since: '2019-12-20', date_precision: 'song announcement date and scheduled performance date',
    verification_status: 'directly opened contemporaneous report of NHK announcement',
    scope: 'A announced song is not itself proof of completed performance, exact set duration or access by a particular viewer.',
  },
  {
    id: CLAIM(2), claim: '日刊スポーツ2019-12-29彩排報道將候選出演名單分為16名國內選拔、24名其他國內成員及8名海外姊妹團成員，共48個具名候選；當中小栗有以被報為Center。該清單屬演出前彩排報道，不能代替逐人確認的正式播出名單。',
    source_ids: [SOURCE(2)], event_date: '2019-12-31', known_since: '2019-12-29', date_precision: 'scheduled performance date; roster reported at rehearsal',
    verification_status: 'directly opened rehearsal report with named roster; individual as-run status unconfirmed except where separately reported',
    scope: 'Preserve all names as rehearsal candidates; do not infer all 48 appeared in the broadcast, and do not create identities for names unresolved in the canonical ledger.',
  },
  {
    id: CLAIM(3), claim: '彩排訪問中，小栗有以談到跨語言溝通的距離，並表示希望透過舞蹈與海外成員同步；她也提到會研究已於4月畢業的指原莉乃過往演繹表情。総監督向井地美音談及團體在變動一年中互相扶持的心情。這些是具名媒體轉述的公開彩排發言，不推作所有成員或粉絲的共同感受。',
    source_ids: [SOURCE(2)], event_date: '2019-12-29', known_since: '2019-12-29', date_precision: 'rehearsal interview date shown by report',
    verification_status: 'directly opened contemporaneous interview report; paraphrased and attributed',
    scope: 'Do not invent private dialogue, personal relationships or universal reactions from the reported remarks.',
  },
  {
    id: CLAIM(4), claim: 'MusicVoice於2019-12-31的演出報道確認AKB48完成「恋するフォーチュンクッキー」演出，並記錄來自曼谷、清邁、胡志明市、雅加達、馬尼拉、上海、台北及德里的八個城市姊妹團選拔參與；報道舉例歌曲包含印尼語、中文、印地語、越南語、泰語等語段，並描述結尾以「48」字樣組成人形。報道確認小栗有以擔任Center，但未提供完整播出名單或海外觀眾接收權利。',
    source_ids: [SOURCE(3)], event_date: '2019-12-31', known_since: '2019-12-31', date_precision: 'same-day performance report',
    verification_status: 'directly opened same-day performance report; group-level as-run, named center only',
    scope: 'Do not infer all rehearsal candidates appeared, exact number of performers in the 48 formation, legal overseas broadcast availability or an individual fan’s viewing.',
  },
];
for (const claim of newClaims) for (const sid of claim.source_ids) {
  const source = newSources.find((row) => row.id === sid); must(source, `${claim.id} references a source outside H465.`); add(source.claims, claim.id);
}
sources.push(...newSources); claims.push(...newClaims);

const rosterDefs = [
  ['小栗有以','AKB48',true],['岡田奈々','AKB48',true],['岡部麟','AKB48',true],['柏木由紀','AKB48',true],['倉野尾成美','AKB48',true],['坂口渚沙','AKB48',true],['向井地美音','AKB48',true],['武藤十夢','AKB48',true],['村山彩希','AKB48',true],['横山由依','AKB48',true],
  ['須田亜香里','SKE48',true],['白間美瑠','NMB48',true],['吉田朱里','NMB48',true],['田中美久','HKT48',true],['本間日陽','NGT48',true],['瀧野由美子','STU48',true],
  ['浅井七海','AKB48',false],['入山杏奈','AKB48',false],['岩立沙穂','AKB48',false],['大西桃香','AKB48',false],['大盛真歩','AKB48',false],['大家志津香','AKB48',false],['小田えりな','AKB48',false],['加藤玲奈','AKB48',false],['行天優莉奈','AKB48',false],['久保怜音','AKB48',false],['込山榛香','AKB48',false],['佐々木優佳里','AKB48',false],['下尾みう','AKB48',false],['田口愛佳','AKB48',false],['谷口めぐ','AKB48',false],['千葉恵里','AKB48',false],['永野芹佳','AKB48',false],['西川怜','AKB48',false],['福岡聖菜','AKB48',false],['前田彩佳','AKB48',false],['峯岸みなみ','AKB48',false],['山内瑞葵','AKB48',false],['山根涼羽','AKB48',false],['石田千穂','STU48',false],
  ['シャニ','JKT48',false],['モバイル','BNK48',false],['アビー','MNL48',false],['リュウネン','AKB48 Team SH',false],['チウ・ピンハン','AKB48 Team TP',false],['アンナ','SGO48',false],['シター','CGM48',false],['グローリー','DEL48',false],
].map(([name, group, selected]) => ({ name, group, selected }));
must(rosterDefs.length === 48 && rosterDefs.filter((x) => x.selected).length === 16, 'H465 rehearsal roster transcription must be 48 candidates with 16 selected domestic names.');
const yui = coverage.members.find((row) => row.name_ja === '小栗有以');
must(yui?.id === 'akb-person:0e3a383ff464', 'H465 must use the existing canonical 小栗有以 identity.');
const yuiYear = coverage.member_years.find((row) => row.member_id === yui.id && row.year === 2019);
const TOPIC = '2019_70th_kohaku_world_selection_center_and_multilingual_asrun';
must(yuiYear && !yuiYear.counted_topic_ids.includes(TOPIC), 'H465 expects a new 2019 小栗有以 topic not already counted.');
const mappedCount = rosterDefs.filter((entry) => coverage.members.some((row) => row.name_ja === entry.name)).length;
must(mappedCount === 34, `Expected 34 already-resolved Japanese identities in H465 rehearsal roster; found ${mappedCount}.`);

const finalEventNotice = {
  id: EVENTS.notice, event_date: '2019-12-31', known_since: '2019-11-14', title: '第70回NHK紅白歌合戰：AKB48第12次出場與「紅白世界選抜SP」曲目',
  kind: 'scheduled_national_broadcast_appearance_and_song_announcement', member_ids: [], member_names_ja: [],
  member_names_scope: 'Announcement and song schedule only; named rehearsal candidates are recorded separately.',
  source_ids: [SOURCE(0), SOURCE(1)], claim_ids: [CLAIM(0), CLAIM(1)],
  verification_status: 'Contemporaneous ORICON programme schedule and Daily Sports report of the 2019-12-20 song announcement; NHK page itself was not directly retrieved.',
  actual_attendance: 'AKB48’s completed group appearance is separately reported on 2019-12-31; the schedule does not prove an individual viewer or full personal cast.',
  playability: 'research_only; an announced New Year broadcast could reach a Japan-based player through their household television if their local service carried it and household/work routines allowed; overseas access is not inferred.',
  scope_note: 'Keep appearance/song announcement, rehearsal roster and completed stage as separate evidence layers. Do not infer exact AKB segment time from order 16.',
  access: { programme: '第70回NHK紅白歌合戦', broadcast_date: '2019-12-31', whole_show_schedule: '19:15–23:45 JST', scheduled_order: 16,
    akb48_appearance_count: 12, scheduled_song: '恋するフォーチュンクッキー～紅白世界選抜SP～', song_announced_at: '2019-12-20',
    source_schedule_update: 'ORICON page updated 2019-12-27', exact_akb_segment_start: 'unknown', individual_viewing: 'unknown' },
};
const mappedNames = rosterDefs.filter((entry) => coverage.members.some((row) => row.name_ja === entry.name)).map((entry) => entry.name);
const unresolvedNames = rosterDefs.filter((entry) => !coverage.members.some((row) => row.name_ja === entry.name)).map((entry) => entry.name);
const rehearsalEvent = {
  id: EVENTS.rehearsal, event_date: '2019-12-29', known_since: '2019-12-29', title: '第70回紅白彩排報道所列48名世界選拔演出候選',
  kind: 'rehearsal_reported_scheduled_member_roster_candidates', member_ids: rosterDefs.map((entry) => coverage.members.find((row) => row.name_ja === entry.name)?.id).filter(Boolean),
  member_names_ja: mappedNames, member_identity_unresolved_names_ja: unresolvedNames,
  member_names_scope: 'The report presents an upcoming-show roster at rehearsal: 16 domestic selections, 24 additional domestic names, and eight overseas-group names. All are stored as candidates; this is not a named as-run broadcast list.',
  source_ids: [SOURCE(2)], claim_ids: [CLAIM(2), CLAIM(3)],
  verification_status: 'Directly opened Nikkan Sports rehearsal report; 48 named candidates transcribed, but no individual as-run confirmation beyond separately sourced center role.',
  actual_attendance: 'Rehearsal participation is reported; individual final telecast appearance is unconfirmed in this batch except 小栗有以’s center role.',
  playability: 'research_only; players may follow the rehearsal announcement, recognize familiar domestic members, discover overseas sister groups, or simply watch the group stage later. No one must identify every member or travel to the venue.',
  scope_note: 'No inference about why each person was selected, the total live-stage cast, overseas audience eligibility, language fluency or private communication.',
  access: { rehearsal_date: '2019-12-29', domestic_selected_names: rosterDefs.filter((x) => x.selected).map((x) => x.name),
    additional_domestic_names: rosterDefs.filter((x) => !x.selected && !['JKT48','BNK48','MNL48','AKB48 Team SH','AKB48 Team TP','SGO48','CGM48','DEL48'].includes(x.group)).map((x) => x.name),
    overseas_city_groups: [{group:'JKT48',city:'ジャカルタ',name:'シャニ'},{group:'BNK48',city:'バンコク',name:'モバイル'},
      {group:'MNL48',city:'マニラ',name:'アビー'},{group:'AKB48 Team SH',city:'上海',name:'リュウネン'},
      {group:'AKB48 Team TP',city:'台北',name:'チウ・ピンハン'},{group:'SGO48',city:'ホーチミン',name:'アンナ'},
      {group:'CGM48',city:'チェンマイ',name:'シター'},{group:'DEL48',city:'デリー',name:'グローリー'}],
    rehearsal_roster_candidate_count: rosterDefs.length, domestic_candidate_count: 40, overseas_candidate_count: 8,
    all_48_as_run_confirmed: false, center_announced_at_rehearsal: '小栗有以' },
};
const asrunEvent = {
  id: EVENTS.asrun, event_date: '2019-12-31', known_since: '2019-12-31', title: '紅白「恋するフォーチュンクッキー～紅白世界選抜SP～」當晚演出與八都市語言回響',
  kind: 'same_day_reported_group_performance_with_overseas_sister_group_selection', member_ids: [yui.id], member_names_ja: ['小栗有以'],
  member_names_scope: 'The same-day report identifies 小栗有以 as center. It names no complete as-run roster; eight overseas city-groups are described collectively.',
  source_ids: [SOURCE(3)], claim_ids: [CLAIM(4)],
  verification_status: 'Directly opened same-day MusicVoice performance report; group-level as-run, with 小栗有以 named as center.',
  actual_attendance: 'The group performance is reported as completed; an individual player’s reception or viewing remains unknown.',
  playability: 'research_only; a Japan-based player with access to the broadcast may watch at home, share the New Year television with family, or miss it due to work, school, travel or preference; outside-Japan reception is unknown.',
  scope_note: 'The report attributes five example languages and a final human formation of the number 48; neither implies 48 total performers. It does not establish international broadcast rights.',
  access: { performed_song: '恋するフォーチュンクッキー', overseas_city_groups: ['バンコク','チェンマイ','ホーチミン','ジャカルタ','マニラ','上海','台北','デリー'],
    languages_reported_as_examples: ['印尼語','中文','印地語','越南語','泰語','other languages indicated by the source'],
    final_visual: 'MusicVoice describes members forming the numerals 48; actual performer count is not established.',
    named_center_as_run: '小栗有以', international_broadcast_rights: 'unknown', individual_viewing: 'unknown' },
};
events.push(finalEventNotice, rehearsalEvent, asrunEvent);

const memberRows = rosterDefs.map((entry, index) => {
  const identity = coverage.members.find((row) => row.name_ja === entry.name);
  const confirmedCenter = entry.name === '小栗有以';
  const part = entry.selected ? '16-member domestic selection' : (index < 40 ? 'additional domestic rehearsal-roster name' : 'overseas sister-group rehearsal-roster name');
  return {
    id: `akb15-member-h465-kohaku-roster-${String(index + 1).padStart(2,'0')}`,
    generation: confirmedCenter ? 8 : null, cohort: entry.group, member_id: identity?.id ?? null, member_name_ja: entry.name,
    event_date: '2019-12-31', event_year: 2019, announcement_date: '2019-12-29', known_since: '2019-12-29',
    kind: confirmedCenter ? 'same_day_reported_as_run_center_with_rehearsal_roster_presence' : 'scheduled_rehearsal_roster_candidate_not_individually_as_run_confirmed',
    topic_group: TOPIC, related_event_id: EVENTS.rehearsal, related_event_ids: [EVENTS.notice, EVENTS.rehearsal, EVENTS.asrun],
    source_ids: confirmedCenter ? [SOURCE(2), SOURCE(3)] : [SOURCE(2)], claim_ids: confirmedCenter ? [CLAIM(2), CLAIM(4)] : [CLAIM(2)],
    verification_status: confirmedCenter ? 'Nikkan Sports names her in the rehearsal report; same-day MusicVoice report confirms 小栗有以 as the completed performance center.' : 'Named in a pre-broadcast rehearsal roster only; the same-day report does not individually confirm this person in the final broadcast.',
    content_sensitivity: 'public_scheduled_or_performed_group_role; no private relationship inferred', member_year_counted: confirmedCenter,
    ...(confirmedCenter ? {} : { research_target_tier: identity ? 'scheduled_only; excluded from completed annual topic target' : 'name-only unresolved candidate; no identity or member-year created' }),
    participation_role: confirmedCenter ? '2019年第70回NHK紅白歌合戰「恋するフォーチュンクッキー～紅白世界選抜SP～」完成演出的Center；彩排報道亦列名。' : `${part}; the report names ${entry.name} in the upcoming-show roster, but completed individual broadcast presence remains unconfirmed.`,
    playability: 'research_only; this is one shared rehearsal/performance pathway, not a promise of personal access, fan contact or automatic interest.',
    date_precision: confirmedCenter ? '2019-12-31 same-day report confirms center role; no additional continuity inferred.' : '2019-12-29 rehearsal report lists a candidate for 2019-12-31; do not treat as completed individual as-run.',
    scope_note: confirmedCenter ? 'One dated public performance role; no individual player outcome, private feeling or full cast inferred.' : 'Scheduled candidate only. No membership identity is added for name-only rows, and the rehearsal list is not a complete confirmed as-run roster.',
    ...(!confirmedCenter ? { member_year_count_reason: identity ? 'Pre-broadcast rehearsal listing is not individual as-run evidence; keep the scheduled name without counting a completed 2019 public-work topic.' : 'No canonical identity is resolved for this scheduled name in the AKB member ledger; preserve the attributed candidate without creating a person or member-year.' } : {}),
  };
});
must(memberRows.filter((row) => row.member_year_counted).length === 1 && memberRows.filter((row) => !row.member_id).length === 14,
  'H465 must count only the separately confirmed center role and keep fourteen unresolved names unlinked.');
members.push(...memberRows);
if (!yuiYear.counted_topic_ids.includes(TOPIC)) yuiYear.counted_topic_ids.push(TOPIC);
yuiYear.counted_topic_count = yuiYear.counted_topic_ids.length;
yuiYear.coverage_status = yuiYear.counted_topic_count >= yuiYear.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
yuiYear.assigned_target_status = yuiYear.counted_topic_count >= yuiYear.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
yuiYear.supporting_date_facts ||= [];
const fact = { member_id: yui.id, cohort_label: yui.cohort_labels[0], cohort_path_labels: yui.cohort_labels,
  fact_type: 'date_specific_national_television_performance_center_role', date_value: '2019-12-31', date_precision: 'day',
  source_ids: [SOURCE(3)], status: 'verified_same_day_as_run_report_named_center',
  interpretation: 'Confirms one reported public center role for 小栗有以 in the completed show; no full cast, viewer access or continuous interval is inferred.' };
must(!roster.date_evidence.some((row) => row.member_id === yui.id && row.date_value === fact.date_value && row.fact_type === fact.fact_type),
  'H465 date evidence already exists.');
if (!yuiYear.supporting_date_facts.some((row) => row.fact_type === fact.fact_type && row.date_value === fact.date_value)) {
  yuiYear.supporting_date_facts.push({ fact_type: fact.fact_type, date_value: fact.date_value, date_precision: fact.date_precision,
    source_ids: fact.source_ids, status: fact.status, interpretation: fact.interpretation });
}
roster.date_evidence.push(fact);
coverage.members.find((row) => row.id === yui.id).coverage_status_by_year ||= {};
coverage.members.find((row) => row.id === yui.id).coverage_status_by_year['2019'] = yuiYear.coverage_status;
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null; coverage.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length; roster.counts.date_evidence_records = roster.date_evidence.length; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H465', subject: '第70回NHK紅白歌合戰「紅白世界選抜SP」：曲目公告、彩排名單、跨語言完成演出',
  year_range: '2019-11-14 to 2019-12-31', claim_ids: newClaims.map((row) => row.id), claim_source: P.claims,
  research_status: 'Four contemporaneous media sources / five claims / three group timeline rows / 48 named rehearsal-roster candidates, with only 小栗有以 individually confirmed as the completed center. Thirty-four names map to existing identities; fourteen remain name-only and create no identities. One public topic and one date fact added to 小栗有以@2019; no new person-year. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate Nov appearance notice/song announcement, Dec 29 rehearsal names and Dec 31 group as-run report. Keep only separately confirmed 小栗有以 center role as a counted individual performance; preserve the other 47 as scheduled-only candidates. Treat New Year household schedules, work, school, location and language familiarity as optional player conditions; overseas broadcast availability remains unknown. Do not equate 48 rehearsal names or a numeral-shaped finale with 48 confirmed performers. Preserve opt-out, miss, later discovery, and no personal member relationship. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...newSources.map((row) => P.sources + '#' + row.id), ...Object.values(EVENTS).map((id) => P.events + '#' + id), ...memberRows.map((row) => P.members + '#' + row.id)],
  note: 'Unknown: full broadcast as-run cast, precise AKB48 start time, viewer numbers, affiliate and overseas rights, player viewing, complete non-Japanese member identities and any individual fan outcome.',
};
matrix.rows.unshift(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = readText(P.validator);
const allowed = validator.match(/'H464'\]/g) || [];
must(allowed.length > 0, 'H465 cannot find the H464 latest-batch allowlists.');
validator = validator.replaceAll("'H464']", "'H464','H465']");
const oldDateCount = (validator.match(/memberRosterRegister\.date_evidence\.length===3524/g) || []).length;
must(oldDateCount >= 2, 'Expected H463 and H464 date-count guards to be broadened for append-only research.');
validator = validator.replaceAll('memberRosterRegister.date_evidence.length===3524', 'memberRosterRegister.date_evidence.length>=3524');
validator = validator.replace("historyMatrix.counts.rows===452&&historyMatrix.counts.checks===451&&historyMatrix.counts.gap===434",
  'historyMatrix.counts.rows>=452&&historyMatrix.counts.checks>=451&&historyMatrix.counts.gap>=434');
validator = validator.replace('H464 remains research-only with no new identity, active year or date evidence; frozen runtime/save/replay remain unchanged.',
  'H464 remains research-only with no new identity or active year; later sourced date evidence is allowed and frozen runtime/save/replay remain unchanged.');
const h465Check = [
  "check('H465 separates the 70th Kohaku song schedule, rehearsal candidate list and completed world-selection report',()=>{",
  ` const notice=groupEvents.find(x=>x.id==='${EVENTS.notice}'),reh=groupEvents.find(x=>x.id==='${EVENTS.rehearsal}'),live=groupEvents.find(x=>x.id==='${EVENTS.asrun}'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h465-')),row=historyMatrix.rows.find(x=>x.id==='H465'),y=coverage.member_years.find(x=>x.member_id==='akb-person:0e3a383ff464'&&x.year===2019),report=readFileSync(resolve(root,'${P.report}'),'utf8');`,
  ` requireValue(Array.from({length:4},(_,i)=>sourceIds.has('AKB15-S'+(1970+i))).every(Boolean)&&Array.from({length:5},(_,i)=>claimIds.has('AKB15-C'+(2060+i))).every(Boolean)&&rows.length===48&&notice&&reh&&live,'H465 sources, claims, timeline rows and 48 roster candidates exist.');`,
  ` requireValue(notice.access.scheduled_order===16&&notice.access.akb48_appearance_count===12&&notice.access.song_announced_at==='2019-12-20'&&reh.access.rehearsal_roster_candidate_count===48&&reh.access.domestic_candidate_count===40&&reh.access.overseas_candidate_count===8&&reh.access.all_48_as_run_confirmed===false,'H465 preserves programme schedule and separates the 48-name rehearsal candidate roster from as-run proof.');`,
  ` requireValue(rows.filter(x=>x.member_year_counted).length===1&&rows.find(x=>x.member_name_ja==='小栗有以')?.member_year_counted===true&&rows.filter(x=>!x.member_id).length===14&&rows.filter(x=>!x.member_year_counted).length===47&&y?.counted_topic_ids.includes('2019_70th_kohaku_world_selection_center_and_multilingual_asrun')&&memberRosterRegister.date_evidence.some(x=>x.member_id==='akb-person:0e3a383ff464'&&x.date_value==='2019-12-31'&&x.source_ids.includes('AKB15-S1973')),'H465 counts only the same-day reported center, leaves 47 roster names scheduled-only, and preserves fourteen unresolved names without identities.');`,
  ` requireValue(live.access.languages_reported_as_examples.includes('印地語')&&live.access.final_visual.includes('numerals 48')&&live.access.final_visual.includes('not established')&&live.access.international_broadcast_rights==='unknown'&&row.runtime_status==='gap'&&row.runtime_verified===false&&researchSummary.h465_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1272&&memberRosterRegister.date_evidence.length===3525&&historyMatrix.counts.rows===453&&historyMatrix.counts.checks===452&&historyMatrix.counts.gap===435&&report.includes('research-only'),'H465 retains language and cast uncertainty, one existing-year update, and research-only frozen-runtime boundaries.');`,
  '});',
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) !== -1, 'H465 validator insertion point missing.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + '\n' + h465Check + '\n' + validator.slice(validator.lastIndexOf(marker) + 1);

const report = [
  '# H465｜第70回NHK紅白歌合戰「紅白世界選抜SP」：公告、彩排與完成演出', '',
  '## 史實層級', '',
  '- ORICON節目表（2019年11月14日刊、12月27日更新）列出AKB48為第12次出場，第16項演出；整場節目預定12月31日19:15至23:45。這是節目順序，不是AKB48段落精確開演時間。',
  '- デイリースポーツ報道NHK於12月20日公布歌曲，AKB48曲目為「恋するフォーチュンクッキー～紅白世界選抜SP～」。先保存公告層，再和同日完成演出區分。',
  '- 日刊スポーツ12月29日彩排報道列出16名國內選拔、另24名國內成員及8名海外姊妹團成員，並稱小栗有以擔任Center。逐名建檔為預定／彩排候選，不能當成48人全部正式上播的證明。彩排報道記下小栗有以談跨語言溝通並希望用舞蹈與海外成員連結；她也說會研究已畢業的指原莉乃以往在此曲中的表情。向井地美音則談到團體在變動一年中互相扶持。這些均為受訪者公開發言，不推作全體成員或玩家心情。',
  '- MusicVoice 12月31日同日演出報道確認AKB48完成演出，並列出來自8個海外城市的姊妹團選拔：ジャカルタ、バンコク、マニラ、上海、台北、ホーチミン、チェンマイ、デリー。報道舉例歌曲使用印尼語、中文、印地語、越南語、泰語等語段，形容結尾以「48」字樣排成人形；這個視覺不代表舞台上恰有48人。該報道具名確認小栗有以為Center，未提供完整as-run名單。',
  '- NHK網站本次未能直接讀取，故曲目、名單和演出詳情均按同期媒體來源層級記錄，沒有標成NHK直接核實。8個城市姊妹團成員的日本以外播放權亦未知。',
  '', '## 可選玩家遭遇構想（research-only，尚未接入runtime）', '',
  '### 跨年客廳裡，世界選拔進入家中的電視', '',
  '公告先到，彩排名單再到，除夕才有演出回報。玩家可以熟悉「戀チュン」而在意誰站Center，也可以第一次看到海外姊妹團後才想查團名；亦可能只記得家人聚在客廳、紅白播到一半被叫去吃飯，或自己當晚在醫院、便利店、物流線或其他輪班工作。對中學生來說，是否能完整看節目要看家庭作息與所在地電視安排；海外玩家可能只能從報道或朋友轉述認識，不預設可以收看日本放送。',
  '- **早知曲目，等除夕舞台**：在家或與朋友預約守候；若家人換台、工作時間衝突，仍可選擇只看自己喜歡的段落或完全錯過。',
  '- **彩排名單先認人**：選擇追一位熟悉的本部成員、認識姊妹團，或不想背48個名字。候選名單只代表媒體報道的預定陣容，不強迫玩家逐一認識。',
  '- **第一次聽到多語版本**：當玩家本來就對海外音樂或語言有興趣時，可成為之後追姊妹團的入口；若不感興趣，仍可只記得「48」字樣或Center舞台。這是原創玩家可能反應，不是受訪者或觀眾普遍反應。',
  '- **再接觸與回看**：多年後讀到彩排訪問，重新理解小栗有以承接指原莉乃的Center記憶，或只把它當作一場跨年節目；來源沒有核到合法回放或海外播放權，回看入口不能保證。',
  '', '這些家庭、工作、地域與興趣分支只是設計草稿。沒有收看不扣興趣或忠誠，也沒有消費門檻、成員私人好感或所有玩家都要追海外團的必然結局。',
  '', '## 本批資料與未解缺口', '',
  '- 4來源／5主張／3筆群體時間線紀錄／48筆具名彩排候選。34個姓名連到既有身份，14個姓名維持未解析；只把小栗有以的完成演出Center列為1個計入題材，其餘47筆維持scheduled-only。沒有新增身份或人年；小栗有以@2019既有點狀人年新增一項題材與日期證據。',
  '- 新累積：來源' + sources.length + '／主張' + claims.length + '／群體事件' + events.length + '／成員候選' + members.length + '；身份' + coverage.members.length + '／已知點狀人年' + coverage.member_years.length + '（完整分母unknown）／日期證據' + roster.date_evidence.length + '；矩陣' + matrix.counts.rows + '列／' + matrix.counts.checks + ' checks／' + matrix.counts.gap + ' gap。',
  '- 尚未知：正式播出完整名單、AKB48段落確切起播時間、收視與玩家收看、地方台／海外播放權、外國成員正式姓名與完整身份、彩排48名候選是否逐人完成演出。',
  '- 指定研究驗收器待跑；研究驗收不等於runtime、存檔、replay或遊戲實玩。',
  '', '## 來源', '', ...urls.map((url, i) => `- ${SOURCE(i)}：${url}`),
].join('\n');
const totals = { sources: sources.length, claims: claims.length, groups: events.length, members: members.length,
  identities: coverage.members.length, years: coverage.member_years.length, dates: roster.date_evidence.length,
  matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap };
const progressBlock = [
  '## H465｜第70回NHK紅白「紅白世界選抜SP」與跨年玩家入口（研究已寫入，驗收待跑）', '',
  '- 新增4來源／5主張／3群體時間線／48筆彩排名單候選；34連既有身份、14保留未解析；只有小栗有以完成演出Center計為1個2019題材，其餘47為scheduled-only。0新身份／0新人年，更新小栗有以2019年題材及日期presence各1。',
  '- 區分11月出場消息、12月20日曲目、12月29日彩排名單與12月31日同日實演；節目表第16項不當成確切起播時間，「48」字樣不等於48名實演者。',
  '- 總庫：' + totals.sources + '來源／' + totals.claims + '主張／' + totals.groups + '群體事件／' + totals.members + '成員候選；' + totals.identities + '身份／' + totals.years + '已知人年（分母unknown）／' + totals.dates + '日期；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap。research-only。',
  '- 下一步：跑指定研究驗收器；之後沿2019年未重複的生活／地域／媒體路徑繼續。詳見[H465研究稿](' + P.report + ')。',
].join('\n');
const prepend = (path, block) => { const original = readText(path), eol = original.includes('\r\n') ? '\r\n' : '\n'; text(path, block.replace(/\n/g, eol) + eol + eol + original); };
text(P.report, report + '\n'); prepend(P.progress, progressBlock); prepend(P.tasks, progressBlock);
prepend(P.readme, '# H465研究進度｜2019紅白世界選拔\n\n4 sources / 5 claims / 3 group rows / 48 rehearsal candidates; one confirmed center topic, 47 scheduled-only. ' +
  totals.sources + ' / ' + totals.claims + ' / ' + totals.groups + ' / ' + totals.members + '; ' + totals.identities + ' identities / ' + totals.years +
  ' known point-years (denominator unknown) / ' + totals.dates + ' date facts; matrix ' + totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap. Research-only; validator pending.');
prepend(P.index, '## H465｜第70回紅白「紅白世界選抜SP」跨年舞台（驗收待跑）\n\n- 4來源／5主張／3群體事件／48個彩排候選；其中1個具名Center有同日演出報導，其他47不升格為as-run。8個海外城市姊妹團、多語語段與家庭／輪班跨年收看構成可選玩家入口；海外播放權及完整演出名單unknown。總庫' +
  totals.sources + '／' + totals.claims + '／' + totals.groups + '／' + totals.members + '；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap；research-only。詳見[H465研究稿](' + P.report + ')。');
const inv = readText(P.inventory);
text(P.inventory, ['## H465來源｜第70回NHK紅白歌合戰「紅白世界選抜SP」（AKB15-S1970–S1973）','',
  '| ID | 來源 | URL | 層級與限制 |','|---|---|---|---|',
  '| AKB15-S1970 | ORICON節目表 | '+urls[0]+' | B；12/27更新，節目順序與出場回數；不證個人收視。 |',
  '| AKB15-S1971 | デイリースポーツ曲目公告報道 | '+urls[1]+' | B；直接確認12/20公告歌曲，非as-run。 |',
  '| AKB15-S1972 | 日刊スポーツ紅白彩排報道 | '+urls[2]+' | B；逐名彩排／預定名單，不等同完整播出名單。 |',
  '| AKB15-S1973 | MusicVoice同日演出報道 | '+urls[3]+' | B；群體as-run及具名Center；無完整名單或海外權利證據。 |',
].join('\n')+'\n\n'+inv);
let handoff = readText(P.handoff); const hs = handoff.indexOf('## Latest checkpoint — H464'), he = handoff.indexOf('## Previous checkpoint — H462', hs);
must(hs >= 0 && he > hs, 'H465 cannot locate the H464 checkpoint boundary in CODEX_HANDOFF.');
handoff = handoff.slice(0,hs)+`## Latest checkpoint — H465 (research applied; validator pending)\n- Backup: ${backup}.\n`+
  `- Sources S1970–S1973 / claims C2060–C2064; three group timeline rows / 48 rehearsal candidates (34 mapped, 14 name-only); one counted 小栗有以 topic, 47 scheduled-only; zero new identities/member-years, one existing-year update and one date fact.\n`+
  `- Totals: ${totals.sources} sources / ${totals.claims} claims / ${totals.groups} group rows / ${totals.members} member candidates; ${totals.identities} identities / ${totals.years} point-years (denominator unknown) / ${totals.dates} dates; matrix ${totals.matrixRows} / ${totals.matrixChecks} / ${totals.matrixGaps} gap.\n`+
  '- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n'+handoff.slice(he); text(P.handoff,handoff);
let debug=readText(P.debug);const ds=debug.indexOf('## Current checkpoint — H464'),de=debug.indexOf('## Previous checkpoint — H462',ds);
must(ds>=0&&de>ds,'H465 cannot locate the H464 checkpoint boundary in DEBUG_HANDOFF.');
debug=debug.slice(0,ds)+`## Current checkpoint — H465 (research applied; validator pending)\n- Backup: ${backup}.\n`+
  '- S1970–S1973 / C2060–C2064; three group rows, 48 rehearsal candidates, one counted as-run center topic, 47 scheduled-only; no new identity/year, one updated year and one date fact.\n'+
  '- Pending designated research validator only. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n'+debug.slice(de); text(P.debug,debug);

Object.assign(summary, {
  latest_research_batch:'H465', latest_batch:'H465', latest_research_batch_date:'2026-11-17', latest_batch_runtime_changed:false, h465_runtime_changed:false,
  h465_sources_added:4,h465_claims_added:5,h465_group_events_added:3,h465_member_rows_added:48,h465_member_rows_counted:1,
  h465_identities_added:0,h465_point_years_added:0,h465_point_years_updated:1,h465_date_facts_added:1,
  sources:sources.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:members.length,
  known_verified_member_year_records:coverage.member_years.length,member_date_evidence_facts:roster.date_evidence.length,
  latest_batch_sources_added:4,latest_batch_claims_added:5,latest_batch_group_events_added:3,latest_batch_group_events_updated:0,
  latest_batch_member_event_rows:48,latest_batch_member_event_rows_added:48,latest_batch_member_event_candidates_added:48,
  latest_batch_member_event_candidates_counted:1,latest_batch_member_years_added:0,latest_batch_member_years_updated:1,
  latest_batch_member_names:rosterDefs.map((x)=>x.name),latest_batch_new_member_year_names:[],latest_batch_member_year_names_updated:['小栗有以'],
  latest_batch_date_presence_facts_added:1,latest_batch_date_evidence_rows_added:1,latest_batch_identity_records_added:0,
  latest_batch_member_event_rows_promoted:0,latest_batch_scheduled_only_member_candidates:47,latest_batch_identity_unresolved_name_only_candidates:14,
  latest_batch_counts:{sources:4,claims:5,group_events_added:3,group_events_updated:0,member_event_rows_added:48,member_event_candidates_added:48,
    member_event_candidates_counted:1,scheduled_only_member_candidates:47,identity_unresolved_name_only_candidates:14,member_years_added:0,member_years_updated:1,
    identities_added:0,date_presence_facts_added:1,date_evidence_rows_added:1,matrix_rows_added:1,annual_topic_counts_added:1},
  latest_research_batch_counts:{sources:4,claims:5,group_events_added:3,group_events_updated:0,member_event_rows_added:48,member_event_candidates_added:48,
    member_event_candidates_counted:1,scheduled_only_member_candidates:47,member_years_added:0,member_years_updated:1,identities_added:0,date_presence_facts_added:1,
    date_evidence_rows_added:1,matrix_rows_added:1,annual_topic_counts_added:1},
  latest_batch_note:'H465 separates the 70th Kohaku scheduled song/order, 48 rehearsal roster names and the same-day group performance report. Only 小栗有以 is individually verified as the completed center; the remaining 47 stay scheduled-only and fourteen names remain unresolved without new identities.',
  latest_research_batch_note:'H465 documents the cross-city, multilingual「紅白世界選抜SP」as an optional New Year media route; Japanese local carriage details, overseas broadcast rights and player viewing remain unknown.',
  history_matrix_rows:matrix.counts.rows,history_matrix_checks:matrix.counts.checks,history_matrix_gaps:matrix.counts.gap,
  research_validation_passed:null,research_validation_failed:null,research_validation_note:'Pending H465; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation:{command:'node scripts/validate-r15-research.mjs',result:'PENDING',passed:null,failed:null,artifact:'output/r15/research-validation.json'},
});
put(P.sources,sources);put(P.claims,claims);put(P.events,events);put(P.members,members);put(P.coverage,coverage);put(P.roster,roster);put(P.summary,summary);put(P.matrix,matrix);text(P.validator,validator);
console.log(JSON.stringify({batch:'H465',backup,sources:sources.length,claims:claims.length,groupEvents:events.length,memberCandidates:members.length,
  rehearsalRosterCandidates:rosterDefs.length,mappedIdentities:mappedCount,unresolvedNames:unresolvedNames.length,countedMemberTopics:1,
  pointYears:coverage.member_years.length,dateEvidence:roster.date_evidence.length,matrix:matrix.counts,researchOnly:true},null,2));
