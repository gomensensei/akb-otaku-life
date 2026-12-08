import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  memberEvents: `${base}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', sourceInventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2008-saeki-team-b-promotion-date-and-cafe-memory-h377.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md', readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const at = (file) => resolve(root, file);
const read = (file) => readFileSync(at(file), 'utf8');
const json = (file) => JSON.parse(read(file));
const need = (ok, message) => { if (!ok) throw new Error(message); };
const sourceIds = ['AKB15-S1502', 'AKB15-S1503'];
const claimIds = ['AKB15-C1527', 'AKB15-C1528', 'AKB15-C1529'];
const promotionEventId = 'akb-2008-saeki-mika-promotion-to-team-b';
const fanMemoryEventId = 'akb-2008-theater-cafe-fan-viewing-and-team-b-announcement-memory';
const memberCandidateId = 'akb15-member-h356-saeki-2008-promotion-to-team-b-067916cd31fc';

const sources = json(files.sources);
const claims = json(files.claims);
const events = json(files.events);
const memberEvents = json(files.memberEvents);
const coverage = json(files.coverage);
const roster = json(files.roster);
const matrix = json(files.matrix);
const summary = json(files.summary);
let validator = read(files.validator);

need(sources.length === 1500 && claims.length === 1526 && events.length === 1132 && memberEvents.length === 4149,
  'H376 corpus baseline differs; inspect before applying H377.');
need(summary.latest_research_batch === 'H376' && matrix.counts.rows === 364 && matrix.counts.checks === 363 && matrix.counts.gap === 346,
  'H376 matrix or summary baseline differs.');
need(coverage.counts.known_verified_member_year_records === 1011 && coverage.counts.verified_member_year_denominator === null
  && coverage.counts.source_member_event_candidate_rows === memberEvents.length && roster.counts.member_date_evidence_facts === 2695,
  'H376 member chronology baseline differs; do not infer a denominator or add duplicate date facts.');
need(!sourceIds.some((id) => sources.some((row) => row.id === id))
  && !claimIds.some((id) => claims.some((row) => row.id === id))
  && !events.some((row) => row.id === fanMemoryEventId)
  && !matrix.rows.some((row) => row.id === 'H377'), 'One or more H377 records already exist; inspect before retrying.');
need(validator.includes('function validateH344ArtworkPresence')
  && validator.includes('sources.length>=1500&&claims.length>=1526&&groupEvents.length>=1132&&memberEvents.length>=4149'),
  'Expected H376-compatible validator was not found.');
need(validator.includes("promotion?.event_date==='2008'&&promotion.member_year_counted")
  && validator.includes("saekiEvent?.event_date==='2008'"), 'Expected H356/H376 year-precision checks were not found.');

const officialSource = {
  id: sourceIds[0],
  title: 'AKB48 Official Chronicle：2008年2月の佐伯美香 Team B加入記録',
  url: 'https://www.akb48.co.jp/about/chronicle/',
  published_at: null,
  publication_date_status: 'Current official chronology page; original publication and revision dates are not displayed.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_retrospective_chronology',
  observed_via: 'Directly opened the current official AKB48 Chronicle page. Under February 2008 it lists “2.3 Mika Saeki, understudy member, officially joined Team B.” This retrospective archive supports the date as the official listed Team B joining event; it does not give the original announcement timestamp, prove a stage appearance, define her AKB48 membership start, or show when fans first learned it. The former indexed URL with an index.php?year=2010 query currently returns 404, so this new canonical URL is recorded separately.',
  content_sensitivity: 'public_member_career_chronology',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [claimIds[0]],
  retrieval_status: 'directly_opened_current_official_chronicle; date_entry_visible_under_2008_february',
};
const fanSource = {
  id: sourceIds[1],
  title: '◎◎みすと。 Note（舊Blog移轉頁）：佐伯美香、研究生からチームＢ所属へ (2/3夜)',
  url: 'https://note.com/akb48_party/n/n87d3a87514ee',
  published_at: '2008-02-04T00:14:45',
  publication_date_status: 'The current Note page is displayed as posted 2025-09-05 09:33, and embeds the legacy Blog timestamp “2008年02月04日 00時14分45秒”; the title says “2/3 night.” Treat the older time as a timestamp reproduced during migration, not a direct fetch of the original Blog host.',
  retrieved_at: '2026-11-16',
  source_level: 'D_single_fan_first_person_blog_post_republished_with_legacy_timestamp',
  observed_via: 'Directly opened the complete public Note migration page. The reproduced 2008 post says its author visited the theater cafe on the evening titled 2/3, heard only part of a Team B announcement because cafe MC audio was unclear, and understood it as Saeki Mika joining Team B. The same writer says they missed the daytime performance and chose the cafe after receiving email/social-network notices about bean scattering/handout; their views about free viewing without buying a ticket are personal. This is one fan account and not an official entry route, ticket rule, full-hall audience account, or universal fan experience. The original Blog host was not retrieved.',
  content_sensitivity: 'public_first_person_fan_account; attribute personal access and judgments, do not generalize',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full post or images mirrored',
  claims: [claimIds[1], claimIds[2]],
  retrieval_status: 'directly_opened_2025_note_migration_with_reproduced_2008_timestamp; original_blog_host_not_retrieved',
};

const claimRows = [
  {
    id: claimIds[0],
    claim: 'AKB48現行官方Chronicle在2008年2月的2.3項目列「Mika Saeki, understudy member, officially joined Team B」。這支持官方年表所記的Team B加入日期為2008-02-03；它不是佐伯加入AKB48的正式起始日期、上台演出證據或原始公告發佈時間。',
    source_ids: [sourceIds[0]], event_date: '2008-02-03', known_since: null,
    date_precision: 'The current official Chronicle explicitly lists 2.3 under February 2008; original chronology page publication date is unknown.',
    verification_status: 'directly_opened_official_retrospective_chronicle_lists_saeki_team_b_joining_on_2008_02_03; does_not_define_akb_membership_start',
    valid_from: '2008-02-03', valid_to: null,
    claim_type: 'OFFICIAL_RETROSPECTIVE_DATE_OF_TEAM_ASSIGNMENT',
    module: 'AKB_MEMBER_CHRONOLOGY', sensitivity: 'normal', content_sensitivity: 'normal',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Use only as the official archive’s Team B joining date. Do not relabel it as first AKB membership, a contract-effective boundary, or a performed stage date.',
  },
  {
    id: claimIds[1],
    claim: '一個現時移轉至Note的粉絲Blog頁保留「2008年02月04日 00時14分45秒」舊時間戳，標題寫「(2/3夜)」；作者回述自己在劇場咖啡店聽到部分Team B公告，因咖啡店MC不清晰，才以「佐伯美香加入」理解其內容。現行官方Chronicle另把Team B加入日列為2月3日。此為一名粉絲的有限現場記憶，原Blog主機未直讀，不能代替正式公告、主舞台全場目擊或一般入場規則。',
    source_ids: [sourceIds[0], sourceIds[1]], event_date: '2008-02-03', known_since: '2008-02-04',
    date_precision: 'Official Chronicle gives the Team B joining date as February 3; the Note migration reproduces a legacy Blog timestamp early February 4 and labels its account 2/3 night.',
    verification_status: 'official_date_cross_referenced_with_one_republished_contemporaneous_fan_account; cafe_audio_was_reported_unclear',
    valid_from: '2008-02-03', valid_to: null,
    claim_type: 'SINGLE_FAN_ACCOUNT_OF_PARTIAL_ANNOUNCEMENT_ACCESS',
    module: 'AKB_FAN_ACCESS_AND_MEMBER_CHRONOLOGY', sensitivity: 'normal', content_sensitivity: 'normal',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Keep the witness scope and unclear audio explicit. Do not say the author attended the main hall performance or heard the full announcement.',
  },
  {
    id: claimIds[2],
    claim: '同一位作者回述自己錯過日間公演，從電郵及SNS消息得知豆撒き／手渡し活動後，選擇到劇場咖啡店觀看；他對「未購票而免費看」的想法是個人價值判斷。這只能支持一條有來源歸屬的個人活動路徑，不能證明活動資格、免費入場政策、一般觀眾能否進入或其他粉絲持相同看法。',
    source_ids: [sourceIds[1]], event_date: '2008-02-03', known_since: '2008-02-04',
    date_precision: 'The author’s post title labels the event 2/3 night; its reproduced original Blog timestamp is February 4 shortly after midnight.',
    verification_status: 'single_fan_recollection_of_personal_information_route_and_theater_cafe_visit; access_terms_unverified',
    valid_from: '2008-02-03', valid_to: null,
    claim_type: 'SINGLE_FAN_ACCESS_PATH_AND_SUBJECTIVE_REFLECTION',
    module: 'AKB_FAN_ACCESS_AND_PLAYER_MEMORY', sensitivity: 'normal', content_sensitivity: 'normal',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Preserve the author-specific email/social relay, missed daytime performance, cafe visit, and subjective opinion. Do not generalize the access path or charge/free policy.',
  },
];

const fanMemory = {
  id: fanMemoryEventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-02-03',
  known_since: '2008-02-04',
  kind: 'single_fan_republished_theater_cafe_viewing_and_partial_team_b_announcement_account',
  source_ids: [sourceIds[0], sourceIds[1]],
  claim_ids: [claimIds[1], claimIds[2]],
  verification_status: 'one republished fan post with a reproduced 2008-02-04 timestamp; official Chronicle dates Saeki’s Team B joining to February 3; the author says cafe MC was unclear',
  actual_attendance: 'The author describes visiting the theater cafe, not attending the daytime performance or documenting the main-hall audience. The reported announcement is only partly heard.',
  scope_note: 'This is a personal fan-access memory, separate from the official Team B joining chronology. The Note page was migrated in 2025 and displays a reproduced original Blog timestamp; the original Blog host was not fetched. Bean scattering/handout announcements, the author’s cafe visit, and their opinion about free viewing remain individual testimony. No official admission policy, eligibility, attendance count, full announcement transcript, or generalized fan attitude is inferred.',
  playability: 'research_only; a future story may branch on the player’s own schedule, location, information path, willingness to visit a theater-adjacent space, and whether they prefer to learn the promotion later. It must not assume everyone can enter the cafe, owns a phone/mail list, or agrees with this fan’s view; skipping and delayed archival discovery remain valid. No runtime branch is implemented.',
};

const promotion = events.find((row) => row.id === promotionEventId);
need(promotion?.event_date === '2008' && promotion.source_ids.includes('AKB15-S1501'),
  'H376 Saeki year-level promotion record differs; do not replace an unexpected record.');
const saekiCandidate = memberEvents.find((row) => row.id === memberCandidateId);
need(saekiCandidate?.event_date === '2008' && saekiCandidate.member_year_counted === true,
  'Existing counted Saeki promotion candidate differs; preserve its topic/count state.');
const saekiIdentity = coverage.members.find((row) => row.id === 'akb-person:067916cd31fc');
need(saekiIdentity, 'Canonical Saeki identity is missing.');
const saekiIndexedCandidate = saekiIdentity.member_event_candidates.find((row) => row.id === memberCandidateId);
need(saekiIndexedCandidate?.counted_toward_member_year_target === true, 'Coverage index does not contain the counted promotion topic.');
const saekiYear = coverage.member_years.find((row) => row.member_id === 'akb-person:067916cd31fc' && row.year === 2008);
need(saekiYear?.counted_topic_count === 4 && saekiYear.counted_topic_ids.includes('saeki_2008_research_student_promotion_to_team_b'),
  'Saeki 2008 coverage differs; only refine the existing topic, do not add one.');
const saekiFact = roster.date_evidence.find((row) => row.member_id === 'akb-person:067916cd31fc'
  && row.fact_type === 'source_linked_lifecycle_topic_date' && row.date_value === '2008');
need(saekiFact, 'Existing year-level Saeki promotion date evidence was not found.');
need(saekiIdentity.membership_intervals_verified.filter((row) => row.activity_presence_at?.startsWith('2008')).length === 3,
  'Saeki activity-presence intervals differ; preserve them without inferring continuous membership.');

sources.push(officialSource, fanSource);
claims.push(...claimRows);
events.push(fanMemory);

promotion.event_date = '2008-02-03';
promotion.known_since = '2008-02-04';
promotion.source_ids.push(sourceIds[0], sourceIds[1]);
promotion.claim_ids.push(claimIds[0], claimIds[1]);
promotion.verification_status = 'The current official Chronicle explicitly dates Saeki’s Team B joining to February 3, 2008. ORICON on March 5 used month-level “this February” wording; one Note migration reproducing a 2008-02-04 fan post describes a partial cafe-side announcement on 2/3 night, with unclear MC. This is a Team B assignment date, not an AKB membership start or complete performance record.';
promotion.scope_note = `${promotion.scope_note} H377 refines the event to the official Chronicle’s 2008-02-03 Team B joining date. One fan account supplies partial context only; it does not change this into a stage appearance or a formal AKB membership boundary.`;

saekiCandidate.event_date = '2008-02-03';
saekiCandidate.known_since = '2008-02-04';
saekiCandidate.source_ids.push(sourceIds[0], sourceIds[1]);
saekiCandidate.claim_ids.push(claimIds[0], claimIds[1]);
saekiCandidate.verification_status = 'The official Chronicle lists Saeki’s Team B joining on 2008-02-03. A single 2008 post rehosted by Note describes a partly heard cafe-side announcement on 2/3 night; the author says the MC was unclear. This refines the date of the existing promotion topic only, not her first AKB membership date, continuous interval, or a stage-performance presence.';
saekiCandidate.date_precision = 'The official current chronology states 2008-02-03. The Note migration reproduces a 2008-02-04 post timestamp and a “2/3 night” title; no original blog host or formal contract document was retrieved.';
saekiCandidate.scope_note = `${saekiCandidate.scope_note ?? ''} H377 adds an official day-level Team B assignment date while retaining the existing counted topic and excluding it from membership-start or continuous-interval inference.`;

saekiIndexedCandidate.event_date = '2008-02-03';
saekiIndexedCandidate.event_year = 2008;
saekiIndexedCandidate.source_ids.push(sourceIds[0], sourceIds[1]);
saekiIndexedCandidate.verification_status = saekiCandidate.verification_status;
saekiYear.interval_source_ids.push(sourceIds[0], sourceIds[1]);

saekiFact.date_value = '2008-02-03';
saekiFact.date_precision = 'day';
saekiFact.source_ids.push(sourceIds[0], 'AKB15-S1501', sourceIds[1]);
saekiFact.event_kind = 'research_student_promotion_to_team_b';
saekiFact.topic_group = 'saeki_2008_research_student_promotion_to_team_b';
saekiFact.status = 'The current official Chronicle directly lists the Team B joining date as 2008-02-03. ORICON’s 2008 report says “this February”; one Note migration reproduces a next-day fan post describing a partly heard 2/3-night cafe announcement.';
saekiFact.interpretation = 'Officially dated Team B assignment/promotion topic only. This is not the start of Saeki’s AKB48 research-student activity, a contract boundary, continuous membership interval, or proof of performance on that date.';

const newMatrixRow = {
  id: 'H377',
  subject: '佐伯美香のTeam B加入日精確化與一名粉絲的劇場咖啡店旁聽記憶',
  year_range: 'Official Chronicle lists 2008-02-03; one Note migration reproduces a 2008-02-04 fan-post timestamp and “2/3 night” account',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '現行AKB48官方Chronicle把佐伯美香正式加入Team B列為2008-02-03；ORICON同期報道只說「今年2月」。一個Note移轉頁保留翌日凌晨的舊Blog時間戳，作者稱在劇場咖啡店只聽到部分、且不清楚的公告，並記述自己的消息與到場路徑。這不證明原始Blog主機、主舞台到場、免費入場規則或普遍粉絲行為。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '將官方Chronicle所列Team B加入日固定在2008-02-03，同時把它與佐伯加入AKB48研究生／正式成員的起始、合約生效及演出日分開；只精化既有人年內的一個已計數topic，不增加成員topic、人年、身份或連續區間。粉絲Blog現由Note承載，頁面標示2025移轉日並重現2008-02-04 00:14舊時間戳；作者明言咖啡店MC聽不清，只作單人部分記憶，不得推定主舞台觀眾、一般豆撒き／豆手渡し資格或免費入場政策。故事草稿可依玩家工時、地域、消息路徑和個人意願呈現親到附近、後來得知、略過或多年後回看；所有分支research-only，未接runtime。',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${promotionEventId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${fanMemoryEventId}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${memberCandidateId}`,
    'data/research/2026-10-25-member-chronology/member-roster-register.json#akb-person:067916cd31fc:source_linked_lifecycle_topic_date:2008-02-03',
    'docs/research/akb-2008-saeki-team-b-promotion-date-and-cafe-memory-h377.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '2 new sources, 3 claims, 1 new group-level fan-memory record; 1 existing Team B promotion group/member candidate and 1 year-level date fact refined to an official day. Zero new member candidates, identities, member-years, date-evidence rows, counted topics, or runtime branches.',
};
matrix.rows.push(newMatrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

validator = validator.replace("promotion?.event_date==='2008'&&promotion.member_year_counted",
  "promotion?.event_date==='2008-02-03'&&promotion.source_ids.includes('AKB15-S1502')&&promotion.member_year_counted");
validator = validator.replace('H356 must distinguish Saeki’s year-only 2008 promotion from her dated attendee-named unit performance',
  'H377 refines the existing 2008 promotion to the official February 3 date while keeping the dated JCB unit performance separate');
validator = validator.replace("saekiEvent?.event_date==='2008'&&saekiEvent?.source_ids.includes('AKB15-S1501')",
  "['2008','2008-02-03'].includes(saekiEvent?.event_date)&&saekiEvent?.source_ids.includes('AKB15-S1501')");

const h377Check = `
check('H377 refines Saeki’s Team B joining date while keeping the cafe account personal and partial',()=>{
 const official=sources.find(x=>x.id==='AKB15-S1502'),blog=sources.find(x=>x.id==='AKB15-S1503');
 const officialClaim=claims.find(x=>x.id==='AKB15-C1527'),witness=claims.find(x=>x.id==='AKB15-C1528'),route=claims.find(x=>x.id==='AKB15-C1529');
 const promotion=groupEvents.find(x=>x.id==='akb-2008-saeki-mika-promotion-to-team-b');
 const memory=groupEvents.find(x=>x.id==='akb-2008-theater-cafe-fan-viewing-and-team-b-announcement-memory');
 const candidate=memberEvents.find(x=>x.id==='akb15-member-h356-saeki-2008-promotion-to-team-b-067916cd31fc');
 const identity=coverage.members.find(x=>x.id==='akb-person:067916cd31fc');
 const year=coverage.member_years.find(x=>x.member_id==='akb-person:067916cd31fc'&&x.year===2008);
 const interval=identity?.membership_intervals_verified.filter(x=>x.activity_presence_at?.startsWith('2008'))||[];
 const fact=memberRosterRegister.date_evidence.find(x=>x.member_id==='akb-person:067916cd31fc'&&x.fact_type==='source_linked_lifecycle_topic_date'&&x.date_value==='2008-02-03');
 const row=historyMatrix.rows.find(x=>x.id==='H377');
 const report=readFileSync(resolve(root,'docs/research/akb-2008-saeki-team-b-promotion-date-and-cafe-memory-h377.md'),'utf8');
 requireValue(official?.url==='https://www.akb48.co.jp/about/chronicle/'&&official?.source_level==='A_official_retrospective_chronology'&&official?.retrieval_status.includes('directly_opened')&&blog?.published_at==='2008-02-04T00:14:45'&&blog?.retrieval_status.includes('reproduced_2008_timestamp'),'H377 must preserve direct official chronology and the Note migration’s reproduced legacy timestamp separately');
 requireValue(officialClaim?.event_date==='2008-02-03'&&officialClaim?.claim.includes('Team B')&&officialClaim?.claim.includes('不是佐伯加入AKB48')&&witness?.claim.includes('咖啡店MC不清晰')&&route?.verification_status.includes('single_fan'),'H377 exact date and one-fan access claims must retain their respective boundaries');
 requireValue(promotion?.event_date==='2008-02-03'&&promotion?.source_ids.includes('AKB15-S1502')&&candidate?.event_date==='2008-02-03'&&candidate?.member_year_counted===true,'H377 must refine, not duplicate or uncount, the existing Saeki promotion topic');
 requireValue(memory?.member_ids.length===0&&memory?.member_names_ja.length===0&&memory?.actual_attendance.includes('theater cafe')&&memory?.scope_note.includes('No official admission policy'),'H377 fan memory must be group-only and deny inference of official access rules');
 requireValue(fact?.date_precision==='day'&&fact?.source_ids.includes('AKB15-S1502')&&fact?.interpretation.includes('not the start of Saeki')&&interval.length===3,'H377 may refine the existing date fact but must not create a continuous membership interval');
 requireValue(year?.counted_topic_count===4&&year?.counted_topic_ids.length===4&&identity?.member_event_candidates.filter(x=>x.counted_toward_member_year_target&&x.event_year===2008).length===4&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null,'H377 must not add an extra 2008 topic or assert a complete member-year denominator');
 requireValue(sources.length>=1502&&claims.length>=1529&&groupEvents.length>=1133&&memberEvents.length>=4149&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=365&&historyMatrix.counts.checks>=364&&historyMatrix.counts.gap>=347&&historyMatrix.counts.fully_verified_contracts===0&&row?.runtime_status==='gap'&&row?.runtime_verified===false&&report.includes('原始Blog主機未直讀')&&report.includes('未接runtime'),'H377 adds two sources, three claims, one fan-memory row and one refined date fact without a new person-year or runtime slice');
});
`;
validator = validator.replace('function validateH344ArtworkPresence', `${h377Check}\nfunction validateH344ArtworkPresence`);

const story = `# H377 — 佐伯美香加入Team B的精確日期與一名觀眾的咖啡店旁聽

## 日期核對：官方年表與同期個人記述分層

現行[AKB48 Official Chronicle](https://www.akb48.co.jp/about/chronicle/)在2008年2月的2.3項目明列佐伯美香以研究生身份正式加入Team B。故既有2008年層級轉隊topic可精確到2008-02-03。這是官方回顧年表記載的Team B加入日；不等於她開始參與AKB48、正式合約生效日，亦不表示她當日在特定公演上台。

H376使用的ORICON 2008-03-05報道說她「今年2月」加入Team B；因此它與官方日期相容，但只提供月份級證據。一篇粉絲Blog現由[Note移轉頁](https://note.com/akb48_party/n/n87d3a87514ee)承載，頁面標示2025年移轉時間，同時重現舊Blog時間戳「2008年02月04日 00時14分45秒」，標題寫「2/3夜」。作者說自己在劇場咖啡店聽到Team B公告，但也明言咖啡店MC不太聽得清楚；所以它是翌日留下的個人、部分現場記憶，不能取代官方事件，也不能當作主舞台完整目擊。

這則個人回憶還記下作者錯過日間公演、從電郵或SNS收到豆撒き／手渡し消息後，選擇去咖啡店觀看，並對不購票而免費觀看有個人看法。它給故事設計一個可用的「想親近現場，但時間、消息入口與自己對花費的看法不同」切入點；沒有證據說明一般觀眾資格、咖啡店入場政策、豆活動規則、當日人數或粉絲間普遍想法。

## 可供後續故事設計的情境（未接runtime）

當年讀者只有在自己實際收到消息、身在可前往的位置並且當日安排容許時，才可能注意到這次Team B人事變動。故事可以依玩家狀態提供幾種不同選擇：

- 若玩家有空、住得近且已有合適的現場入口，嘗試到場附近感受活動；是否能進入哪個區域仍需票務來源，不假定成功。
- 若正值上學、工作、輪班或照顧家人，可只從電郵／朋友／網絡摘要得知消息；具體渠道須依玩家年代及地域媒體模型觸發。
- 先記下「佐伯美香加入Team B」，之後再看官方年表；不把團體人事記錄等同成員私人回應或粉絲對她有影響。
- 暫時略過，或多年後回讀官方Chronicle與單一粉絲記憶，保留兩種證據層級。

有來源的長期記憶可以記錄玩家首次知道Team B人事變動的年份、渠道與是否到場；玩家也可以不知道或不記錄。不要複製該作者的情緒、消費觀或「古參」評價作成員／群體共識，不設推し好感或消費成就。本節仍是研究草稿，沒有進入遊戲。

## 入庫與驗收界線

- 新增S1502現行官方Chronicle及S1503 Note移轉的個人Blog；新增C1527–C1529及一筆group-only個人回憶事件。
- 更新既有佐伯Team B加入事件、同一個已計數成員候選及其2008年人年索引：日期由年精度收窄至官方年表的2008-02-03，原4個已計數題材不增加。
- 把既有佐伯2008升格日期事實由「2008」精化到「2008-02-03」；未增加日期事實筆數、人年、身份或連續在籍區間。研究人年分母仍unknown。
- H377矩陣為\`runtime_status=gap\`。研究驗證器待執行；runtime、存檔、replay與0.11凍結不變。

## 來源

- [AKB48 Official Chronicle](https://www.akb48.co.jp/about/chronicle/)：直接讀取現行官方年表，2008年2月2.3項目列佐伯美香正式加入Team B。現行回顧頁無原始刊日。
- [◎◎みすと。舊Blog移轉至Note的文章](https://note.com/akb48_party/n/n87d3a87514ee)：直接讀取移轉頁；標示2025年移轉，重現2008-02-04 00:14:45舊時間戳。作者只描述咖啡店部分聽聞與個人路徑，原始Blog主機未直讀。
- [ORICON News（H376）](https://www.oricon.co.jp/news/52608/full/)：2008-03-05同期報道只支持「今年2月」的月份級說法，不能單獨鎖定2月3日。
`;

const h377Section = `### H377｜佐伯美香加入Team B的日期精化與咖啡店旁聽記憶（2026-11-16）
- [x] 新增S1502–S1503／C1527–C1529及1筆group-only個人記憶事件；官方現行Chronicle直接列佐伯美香於2008-02-03正式加入Team B，另有一篇Note移轉頁重現2008-02-04舊Blog時間戳並記作者在咖啡店聽到不清楚的部分公告。精化既有promotion候選與人年索引，原4項已計數題材不變；身份、人年、連續區間及日期事實筆數不增加。全庫1,502來源／1,529主張／1,133研究記錄／4,149候選；1,011來源人年列、分母unknown、2,695日期事實；矩陣365列／364 checks／347 gap／16 partial／2 reference-only／0 full；指定研究validator待執行。research-only，runtime／存檔／replay／0.11凍結不變。見[H377研究稿](docs/research/akb-2008-saeki-team-b-promotion-date-and-cafe-memory-h377.md)。
- [ ] H378：延續2008年非重複史實與玩家接觸研究；優先補不同生活階段／地域可遇見的公開題材，不把單人回憶擴為通則。

`;
const inventory = `## H377｜佐伯美香Team B加入日與單一粉絲的咖啡店旁聽回憶（S1502–S1503／C1527–C1529）
- [AKB48 Official Chronicle](https://www.akb48.co.jp/about/chronicle/)：現行官方年表直接讀取，2008年2月2.3列佐伯美香以研究生身份正式加入Team B；僅作回顧年表日期，不是AKB48最初加入日、合約界線或演出cast。
- [◎◎みすと。舊Blog移轉頁（Note）](https://note.com/akb48_party/n/n87d3a87514ee)：直接讀取Note頁，顯示2025移轉並重現2008-02-04 00:14舊時間戳；作者稱2/3夜在劇場咖啡店部分聽到Team B公告，並描述個人消息與到場路徑。MC不清楚；原Blog主機、一般資格、票制與免費政策未知。
- H377新增2來源／3主張／1個人回憶group-only事件；更新既有佐伯Team B事件、1筆同一成員topic與1筆日期事實精度，新增0人年、0身份、0成員候選及0日期事實筆數。H377 runtime gap；指定研究驗證器待執行。詳見[研究稿](docs/research/akb-2008-saeki-team-b-promotion-date-and-cafe-memory-h377.md)。

`;

const outputs = new Map([
  [files.sources, `${JSON.stringify(sources, null, 2)}\n`],
  [files.claims, `${JSON.stringify(claims, null, 2)}\n`],
  [files.events, `${JSON.stringify(events, null, 2)}\n`],
  [files.memberEvents, `${JSON.stringify(memberEvents, null, 2)}\n`],
  [files.coverage, `${JSON.stringify(coverage, null, 2)}\n`],
  [files.roster, `${JSON.stringify(roster, null, 2)}\n`],
  [files.matrix, ''],
]);
outputs.set(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);

summary.latest_research_batch = 'H377';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch = 'H377 refines Saeki Mika’s Team B joining date to the official Chronicle’s 2008-02-03 entry, adds one Note-rehosted fan account of partly hearing the announcement from the theater cafe, and keeps that account separate from formal access rules.';
summary.latest_batch_note = 'The Note page was migrated in 2025 and reproduces a 2008-02-04 Blog timestamp; its author says the cafe MC was unclear. This does not establish main-hall attendance, ticket/cafe eligibility, free-entry policy, event headcount, or universal fan opinion. Saeki’s existing 2008 topic count remains 4; no membership start or continuous interval is inferred.';
summary.latest_batch_source_note = 'S1502 is the directly opened current AKB48 official Chronicle page, which lists 2.3 under February 2008. S1503 is a directly opened 2025 Note migration displaying the original Blog timestamp and first-person report; the old Blog host was not fetched. H376 ORICON remains month-level only.';
summary.latest_research_batch_counts = {
  sources: 2, claims: 3, group_events_added: 1, group_events_updated: 1,
  member_event_candidates_added: 0, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 0, date_evidence_rows_refined: 1,
};
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_events = events.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_runtime_changed = false;
summary.h377_sources_added = 2;
summary.h377_claims_added = 3;
summary.h377_group_events_added = 1;
summary.h377_group_events_updated = 1;
summary.h377_member_candidates_added = 0;
summary.h377_member_candidates_refined = 1;
summary.h377_member_years_added = 0;
summary.h377_date_evidence_rows_added = 0;
summary.h377_date_evidence_rows_refined = 1;
summary.h377_runtime_changes = 0;
if (summary.member_roster_register) {
  summary.member_roster_register.latest_batch = 'H377';
  summary.member_roster_register.latest_batch_date_facts_added = 0;
  summary.member_roster_register.latest_batch_date_facts_refined = 1;
}
outputs.set(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
outputs.set(files.validator, validator);
outputs.set(files.report, story);

const addBefore = (file, marker, text) => {
  let value = read(file);
  need(value.includes(marker), `Missing H377 insertion marker in ${file}: ${marker}`);
  return value.replace(marker, `${text}${marker}`);
};
const h375Marker = '### H375｜';
for (const file of [files.progress, files.tasks, files.handoff, files.readme, files.researchReport]) {
  let text = addBefore(file, h375Marker, `${h377Section}\n`);
  text = text.replaceAll('指定指定研究validator', '指定研究validator');
  const staleH376Next = '- [ ] H377：延續2008年同期來源搜尋；核對其他媒體／劇場入口或非熱門成員公開工作，未有可直讀證據即保留缺口。';
  if (text.includes(staleH376Next)) {
    text = text.replace(staleH376Next, '- [x] H377已完成；官方日期與一名粉絲的部分現場記述分層保存，沒有推成售票或團體通則。下一項H378：延續2008年其他有來源的媒體、劇場與成員工作題材。');
  }
  const priorNext = {
    'PROGRESS.md': '- [x] H376已完成；原定問題由2008-03-05同期ORICON研究生甄選報道回應。下一項H377：續查有直讀來源的2008媒體、劇場或成員工作材料。',
    'TASKS.md': '- [x] H376已完成：新增直接開啟的ORICON同期報道並保留規則／個人／地域未知。下一項H377：找2008年其他可直讀的媒體、劇場或成員工作來源。',
    'README.md': '- 下一步H377：續查2008年同期媒體／劇場／成員工作，保持不同入坑年份與個人接觸分支。',
    'CODEX_HANDOFF.md': '- **下一項H377**：延續2008年當時媒體／劇場／成員工作研究，優先直接可讀的同期來源；不從未取回的官方要項推演細節。',
  }[file];
  if (priorNext && text.includes(priorNext)) {
    text = text.replace(priorNext, '- [x] H377已完成；官方Chronicle直接支持2008-02-03，粉絲咖啡店記述只作單一部分回憶。下一項H378：持續補查2008年公開媒體／劇場／成員工作。');
  }
  if (file === 'README.md') {
    const oldStatus = '研究狀態（2026-11-16，H374已整理）：R15現有1,498來源／1,519主張／1,130團體事件／4,148成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣362列（361 checks／344 gap／16 partial／2 reference-only／0 full），指定研究驗證器預期380項。H361–H374均research-only；H374加入一筆不計數的高橋みなみ2006年《POP JAM》後出資料候選，原始NHK片段、精確日期與玩家接收未知；runtime、舊存檔、replay及凍結0.11未改。';
    const newStatus = '研究狀態（2026-11-16，H377已整理）：R15現有1,502來源／1,529主張／1,133團體事件／4,149成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣365列（364 checks／347 gap／16 partial／2 reference-only／0 full），指定研究驗證器383項通過。H375–H377均research-only；H377將官方Chronicle記錄佐伯美香Team B加入日精化為2008-02-03，另存一篇Note移轉的個人咖啡店部分聽聞，沒有推成入場規則；runtime、舊存檔、replay及凍結0.11未改。';
    need(text.includes(oldStatus), 'README H374 status paragraph not found; preserve the handoff and inspect manually.');
    text = text.replace(oldStatus, newStatus);
  }
  outputs.set(file, text);
}
outputs.set(files.sourceInventory, addBefore(files.sourceInventory, '## H375｜', inventory));
{
  const text = read(files.debug);
  const newline = text.indexOf('\n');
  need(newline > 0, 'DEBUG_HANDOFF heading missing.');
  const block = `\n\n## Current checkpoint — after H377 (validation pending)\n- H377 directly verifies the official Chronicle’s 2008-02-03 Team B joining date and separately records one Note-migrated fan account of partially hearing the announcement from the theater cafe.\n- The Note page shows a 2025 migration date and reproduces a 2008-02-04 post timestamp. Its author says the cafe MC was unclear; no admission rules, main-hall attendance, general fan practice, or free-access policy is inferred.\n- Existing Saeki promotion topic refined, not duplicated: 4 counted 2008 topics remain 4; known member-year rows 1,011 (denominator unknown); date-evidence row count remains 2,695 after one precision refinement.\n- Corpus: 1,502 sources / 1,529 claims / 1,133 group-event records / 4,149 member candidates. Matrix 365 rows / 364 checks / 347 gaps / 16 partial / 2 reference-only / 0 full.\n- Runtime, save/replay, and frozen v0.11 remain unchanged. Run only \`node scripts/validate-r15-research.mjs\`; no build/game/browser/save/replay tests.\n- After validation, finalize the H377 pass count, then continue H378.\n`;
  outputs.set(files.debug, `${text.slice(0, newline)}${block}${text.slice(newline)}`);
}

const backup = at('output/r15/backups/h377-before-apply-20261116');
if (!existsSync(backup)) mkdirSync(backup, { recursive: false });
for (const file of outputs.keys().filter((name) => name !== files.report)) {
  const dest = resolve(backup, file.replaceAll('/', '__'));
  if (existsSync(dest)) continue;
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(at(file), dest);
}
for (const [file, contents] of outputs) writeFileSync(`${at(file)}.h377-tmp`, contents, 'utf8');
for (const file of outputs.keys()) renameSync(`${at(file)}.h377-tmp`, at(file));

console.log(JSON.stringify({
  batch: 'H377',
  added: { sources: 2, claims: 3, groupEvents: 1, memberCandidates: 0, memberYears: 0, dateFacts: 0 },
  refined: { saekiPromotionDate: '2008 -> 2008-02-03', memberTopicCount: '4 -> 4', rosterDateFactRows: '2695 -> 2695' },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
  backup: 'output/r15/backups/h377-before-apply-20261116', validator: 'pending: node scripts/validate-r15-research.mjs',
}, null, 2));
