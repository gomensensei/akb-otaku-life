import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H439-2026-11-17-preapply';
const milestoneDir = 'data/research/2026-10-25-akb-milestones/';
const chronologyDir = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: milestoneDir + 'sources.json', claims: milestoneDir + 'claims.json', events: milestoneDir + 'events.json', memberEvents: milestoneDir + 'member-events.json',
  coverage: chronologyDir + 'member-year-coverage.json', roster: chronologyDir + 'member-roster-register.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs', h438Importer: 'scripts/apply-h438-draft3-fan-vote-and-result.mjs',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', report: 'docs/research/akb-2018-draft3-activity-entry-stage-and-exit-h439.md',
};
const sourceIds = Array.from({ length: 5 }, (_, i) => 'AKB15-S' + (1800 + i));
const claimIds = Array.from({ length: 8 }, (_, i) => 'AKB15-C' + (1857 + i));
const eventIds = [
  'akb-draft3-public-introduction-handshake-scheduled-2018-03-03',
  'akb-draft3-album-photomeet-rule-change-2018-04-08',
  'akb-kashiwagi-idol-shugyo-first-day-as-run-2018-05-04',
  'akb-draft3-harasawa-activity-end-2018-08-22',
];
const topicStage = 'akb_2018_idol_shugyo_first_day_shared_performance';
const topicYahagi = 'akb_2018_yahagi_moeka_mushi_no_ballad_solo_role';
const topicKashiwagi = 'akb_2018_kashiwagi_yuki_producer_role_idol_shugyo';
const topicHarasawa = 'akb_2018_harasawa_otoki_activity_end_notice';
const topicAsai = 'akb_2018_asai_nanami_scheduled_cast_change_notice';
const readText = p => readFileSync(resolve(root, p), 'utf8');
const readJson = p => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const must = (ok, message) => { if (!ok) throw new Error(message); };
const addUnique = (array, value) => { if (!array.includes(value)) array.push(value); };
const addMany = (array, values) => values.forEach(value => addUnique(array, value));
const replaceOnce = (text, before, after, message) => { must(text.includes(before), message); return text.replace(before, after); };
const source = (id, title, url, date, dateStatus, retrieval, level, observation, claims) => ({
  id, title, url, published_at: date, publication_date_status: dateStatus, retrieved_at: '2026-11-17', retrieval_status: retrieval,
  source_level: level, observed_via: observation, content_sensitivity: 'public_event_or_product_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no images, video, music or full transcript copied.', claims,
});
const claim = (id, text, sources, eventDate, knownSince, precision, status, scope) => ({
  id, claim: text, source_ids: sources, event_date: eventDate, known_since: knownSince, date_precision: precision, verification_status: status, scope,
});
const groupEvent = (id, date, known, kind, title, sources, claims, verification, actual, access, scope, ids = [], names = []) => ({
  id, generation: null, member_ids: ids, member_names_ja: names, event_date: date, known_since: known, kind, title,
  source_ids: sources, claim_ids: claims, verification_status: verification, actual_attendance: actual,
  playability: 'research_only; make discovery, affordability, travel, age, school/work schedule, notice timing, member interest and player access independent conditions. Allow no exposure, partial exposure, missed application, delayed recap, opt-out and non-fandom routes. No event attendance or member-private response is guaranteed.',
  access, scope_note: scope,
});

const sourceRows = readJson(files.sources), claimRows = readJson(files.claims), eventRows = readJson(files.events);
const memberRows = readJson(files.memberEvents), coverage = readJson(files.coverage), roster = readJson(files.roster);
const summary = readJson(files.summary), matrix = readJson(files.matrix);
let validator = readText(files.validator), h438Importer = readText(files.h438Importer);
const backupFiles = Object.values(files).filter(p => p !== files.report);
const backupExists = existsSync(resolve(root, backup));
must(!backupExists || backupFiles.every(path => existsSync(resolve(root, backup, path)) && readText(path) === readFileSync(resolve(root, backup, path), 'utf8')), 'H439 backup exists but the live pre-apply snapshot has changed; inspect before proceeding.');
must(summary.latest_research_batch === 'H438' && summary.sources === 1797 && summary.claims === 1849 && summary.group_event_research_rows === 1363 && summary.member_event_candidates === 4603 && summary.known_verified_member_year_records === 1138 && summary.verified_member_year_denominator === null && roster.date_evidence.length === 3049 && matrix.counts.rows === 426 && matrix.counts.checks === 425 && matrix.counts.gap === 408, 'H439 preflight differs from accepted H438 checkpoint; refusing to append.');
must(!existsSync(resolve(root, files.report)) && !matrix.rows.some(row => row.id === 'H439') && sourceIds.every(id => !sourceRows.some(row => row.id === id)) && claimIds.every(id => !claimRows.some(row => row.id === id)) && eventIds.every(id => !eventRows.some(row => row.id === id)), 'H439 IDs or report already exist; refusing to overwrite.');
for (const path of backupFiles) must(existsSync(resolve(root, path)), 'H439 expected file missing: ' + path);
if (!backupExists) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of backupFiles) {
    const destination = resolve(root, backup, path);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

// Repair the H438 positional-argument shift; preserve the player-story text outside identity fields.
const h438EventId = 'akb-draft3-fan-vote-selections-as-run-2018-01-21';
const h438Event = eventRows.find(row => row.id === h438EventId);
must(h438Event && typeof h438Event.member_ids === 'string' && Array.isArray(h438Event.member_names_ja) && h438Event.member_names_ja.length === 25 && h438Event.member_names_ja.every(value => /^akb-(person|candidate):/.test(value)), 'H438 positional-shift signature differs; refusing silent repair.');
const h438StorySeed = h438Event.member_ids;
const h438MemberIds = h438Event.member_names_ja.slice();
const h438Names = h438MemberIds.map(id => coverage.members.find(member => member.id === id)?.name_ja);
must(h438Names.length === 25 && h438Names.every(Boolean) && h438StorySeed.startsWith('Permit prior interest'), 'H438 references do not resolve to the canonical member table.');
h438Event.member_ids = h438MemberIds;
h438Event.member_names_ja = h438Names;
h438Event.player_story_seed = h438StorySeed;
must(h438Importer.includes('mainEvent.player_story_seed ='), 'H438 importer source does not contain the corrected member-array call and separate story seed.');

const h439Sources = [
  source(sourceIds[0], 'AKB48官方：AKB48・STU48ドラフト3期生お披露目握手会公告', 'https://ameblo.jp/akihabara48/entry-12357039074.html', '2018-03-02', 'Official AKB48 blog is dated 2018-03-02 and schedules the introduction/handshake for 2018-03-03.', 'official_notice_directly_opened_scheduled_only', 'A_official_scheduled_member_introduction_and_handshake', 'The notice assigns three time blocks by group/team at Makuhari Messe and requires an eligible ticket-holder to be inside the album handshake venue. It does not give an after-event report, named attendees, or proof any player met an individual candidate.', [claimIds[0]]),
  source(sourceIds[1], 'AKB48官方：9th專輯ドラフト3期大写真会抽選方式調整', 'https://www.akb48.co.jp/news/detailpage/19920703', '2018-04-06', 'Official AKB48 notice dated 2018-04-06 specifies the 2018-04-08 photo event rules.', 'official_notice_directly_opened_scheduled_access_rules', 'A_official_ticketed_photo_event_rule_change', 'The notice says the stated draw threshold had not been reached after sales ended; it announced no lottery for eligible Draft 3 tickets on April 8 and a choice of one specified signed two-shot or short-film/script-signature benefit, subject to the 48-person rule. This is not a popularity measure or evidence of a particular participant.', [claimIds[1]]),
  source(sourceIds[2], 'AKB48官方：柏木由紀プロデュース「アイドル修業中♡」初日名單與浅井七海學業休演通知', 'https://www.akb48.co.jp/news/detailpage/21306931', '2018-04-29', 'Official AKB48 notice dated 2018-04-29 gives the scheduled 2018-05-04 opening cast and substitution note.', 'official_notice_directly_opened_scheduled_roster', 'A_official_scheduled_cast_and_substitution_notice', 'The notice lists 16 planned performers and says 浅井七海 would be absent for academic reasons and 佐藤詩識 would replace her. This remains an announced cast, not an as-run roster by itself.', [claimIds[2]]),
  source(sourceIds[3], 'ORICON：柏木由紀プロデュース「アイドル修業中♡」初日完演、成員名單與矢作萌夏獨唱', 'https://www.oricon.co.jp/news/2110734/full/', '2018-05-04', 'ORICON same-day as-run report published 2018-05-04 20:30 JST.', 'contemporaneous_as_run_report_directly_opened', 'B_contemporaneous_completed_performance_and_interview_report', 'Confirms the May 4 opening at AKB48 Theater, lists the 16 as-run performers including the announced replacement, describes 矢作萌夏 as selected for the solo 「虫のバラード」 and reports 柏木由紀’s public producer role. 矢作’s rehearsal account is attributed to the interview.', [claimIds[3], claimIds[4], claimIds[5]]),
  source(sourceIds[4], 'AKB48官方：ドラフト3期研究生・原澤音妃活動辭退與當日活動終止公告', 'https://www.akb48.co.jp/news/detailpage/29597554', '2018-08-22', 'Official AKB48 page is dated 2018-08-22; the notice says activity ended that day.', 'official_departure_notice_directly_opened', 'A_official_activity_withdrawal_and_end_date', 'AKB48 reports it accepted 原澤音妃’s activity-withdrawal request; her public statement says activity ended that day and describes focusing on studies. She also says she had been a candidate since November and had experienced handshake, photo and concert events, but no exact start date is supplied.', [claimIds[6], claimIds[7]]),
];
const h439Claims = [
  claim(claimIds[0], 'AKB48官方於2018-03-02公告翌日於幕張メッセ舉行AKB48・STU48ドラフト3期生お披露目握手会，按所屬隊伍分時段；參與者須已持當日有效入場券進入握手會場。這證明的是已公布的接觸入口及門檻，不是活動後完整名單或玩家實際握手。', [sourceIds[0]], '2018-03-03', '2018-03-02', 'specific scheduled event date; post-event completion not independently confirmed here', 'official_scheduled_event_notice', 'Group-level route only; actual attendees and named as-run lanes remain unknown.'),
  claim(claimIds[1], 'AKB48官方於2018-04-06為4月8日大写真会公布ドラフト3期參加券規則：公告稱販售未達其抽選規定數，當日不抽選，符合條件的持券者可在指定簽名二人合照與短片拍攝／台本簽名之間選擇；達48人規定的成員按一般写真会處理。此為預先公布的活動規則，不能推成銷量、人氣或實際參與人數。', [sourceIds[1]], '2018-04-08', '2018-04-06', 'official pre-event benefit rule notice', 'direct_official_event_rule_notice', 'The official notice’s 51×48 figure describes the stated quota calculation, not 2,448 customers or actual attendance.'),
  claim(claimIds[2], 'AKB48官方2018-04-29公布5月4日「アイドル修業中♡」初日預定名單16人，並更正先前SHOWROOM宣布的浅井七海因學業休演、由佐藤詩識代演。ORICON同日完場報道的名單包含佐藤詩識；前者屬預告與更正，後者才支持實際出演。', [sourceIds[2], sourceIds[3]], '2018-05-04', '2018-04-29', 'scheduled roster plus contemporaneous as-run confirmation', 'direct_official_notice_and_contemporaneous_report', '浅井七海 only receives a non-counted scheduled-change candidate row; no stage presence is inferred.'),
  claim(claimIds[3], 'ORICON於2018-05-04報道「アイドル修業中♡」初日已在AKB48劇場舉行，列出16名演出成員；其中ドラフト3期為大竹ひとみ、勝又彩央里、小林蘭、佐藤詩識、多田京加、本田そら、矢作萌夏。列名支持的是這次有日期的公開演出，不是正式加入日或持續在籍區間。', [sourceIds[3]], '2018-05-04', '2018-05-04', 'same-day as-run report; named stage cast', 'contemporaneous_completed_event_report', 'All 16 named as-run performers receive a shared-work topic in the unified member table; no missing performer is inferred from a prior schedule.'),
  claim(claimIds[4], 'ORICON同日報道記錄矢作萌夏在初日公演獲選演唱獨唱曲「虫のバラード」，並以訪問轉述她在合宿舞蹈審查落選後把握歌唱項目的說法。這是被具名報道的個人舞台／訪問題材，非全體成員共有，也不推論其私下性格。', [sourceIds[3]], '2018-05-04', '2018-05-04', 'same-day attributed interview and stage role', 'attributed_contemporaneous_report', 'This is a separate public-work topic for 矢作萌夏 at the same event, not a second attendance claim.'),
  claim(claimIds[5], 'ORICON將柏木由紀記為該公演製作人，描述她參與排練、歌曲／造型等公開製作工作，並在完演後接受訪問。記錄只涵蓋報道所述的這次公開角色。', [sourceIds[3]], '2018-05-04', '2018-05-04', 'same-day public producer role', 'attributed_contemporaneous_report', 'Producer role is separate from the 16-member scheduled/as-run cast.'),
  claim(claimIds[6], 'AKB48官方2018-08-22公告表示已接受Team 4ドラフト3期研究生原澤音妃的活動辭退申請，並刊出本人「本日をもって活動を終了」的聲明；她公開表示考慮學業與未來後選擇專注學業。本批記為活動終止日，不標成卒業。', [sourceIds[4]], '2018-08-22', '2018-08-22', 'official same-day activity-end notice', 'direct_official_withdrawal_and_activity_end_notice', 'No allegation or motive beyond the official statement is added.'),
  claim(claimIds[7], '原澤音妃在官方刊載的本人聲明中說自己自十一月起曾作為ドラフト3期候補生活動，後以AKB48研究生身分投入活動，亦經歷過握手会、写真会與演唱會；聲明未給正式加入日、具體首日或逐場日期。', [sourceIds[4]], null, '2018-08-22', 'first-person retrospective month only; exact start date unknown', 'member_statement_reproduced_by_official_notice', 'Treat November as her own retrospective description, not a normalized formal membership date or proof of an individual fan encounter.'),
];
sourceRows.push(...h439Sources);
claimRows.push(...h439Claims);

const castNames = ['稲垣香織','大竹ひとみ','勝又彩央里','黒須遥香','小林蘭','佐藤詩識','庄司なぎさ','鈴木くるみ','田口愛佳','多田京加','田屋美咲','本田そら','前田彩佳','道枝咲','安田叶','矢作萌夏'];
const resolveMember = name => { const person = coverage.members.find(row => row.name_ja === name); must(person, 'H439 canonical member missing: ' + name); return person; };
const cast = castNames.map(name => {
  const person = resolveMember(name);
  const label = person.cohort_labels.find(value => coverage.cohorts.some(row => row.cohort_label === value));
  must(label === '16期' || label === 'ドラフト 3期', 'H439 cast must use the unified 16期/Draft 3 member table: ' + name);
  return { name, id: person.id, label };
});
const d3CastNames = ['大竹ひとみ','勝又彩央里','小林蘭','佐藤詩識','多田京加','本田そら','矢作萌夏'];
must(d3CastNames.every(name => cast.some(row => row.name === name)), 'H439 D3 first-day cast map incomplete.');
const asai = resolveMember('浅井七海'), kashiwagi = resolveMember('柏木由紀'), harasawa = resolveMember('原澤音妃');
const groupRows = [
  groupEvent(eventIds[0], '2018-03-03', '2018-03-02', 'draft3_public_introduction_handshake_scheduled', '幕張メッセお披露目握手会：先要有入場券，才進到新人接觸路線', [sourceIds[0]], [claimIds[0]], 'Official notice and time blocks verified; actual occurrence/attendees not independently verified here.', 'The event was announced for 2018-03-03 at Makuhari Messe. The source is a pre-event notice and does not prove who attended or that a player met a candidate.', { venue: '幕張メッセ 9〜11ホール', announced_date: '2018-03-03', time_blocks_jst: [{ time: '12:00-13:30', group: 'STU48 Draft 3' }, { time: '13:30-15:00', teams: ['AKB48 Team A Draft 3','AKB48 Team K Draft 3'] }, { time: '15:00-16:30', teams: ['AKB48 Team B Draft 3','AKB48 Team 4 Draft 3'] }], eligible_access: 'Attendee must already be inside the album handshake venue with a valid same-day participation ticket; a ticket is not proof of a handshake.', post_event_roster_as_run: 'unknown' }, 'A player may first see a team-specific announcement, travel only if already attending the album event, wait on an existing ticket, or miss the narrow window. Keep the handshake as an announced access route until a post-event source is added.'),
  groupEvent(eventIds[1], '2018-04-08', '2018-04-06', 'draft3_photo_meet_pre_event_rule_change', '大写真会規則臨時調整：同一張參加券有不同選擇，但不是人人都走抽選', [sourceIds[1]], [claimIds[1]], 'Official pre-event benefit rules directly opened; no individual use or final attendee count established.', 'The official notice documents a rule change announced before the date. It does not establish each participant’s choice, who attended, or member popularity.', { event_date: '2018-04-08', notice_date: '2018-04-06', stated_participating_draft3_member_count: 51, announced_draw_quota_formula: '51 × 48 = 2448 quota slots', sales_below_stated_quota: true, lottery_for_april8_draft3_ticket_holders: false, ticket_holder_choice: ['signed two-shot photo','short-film filming and script-signature'], members_reaching_48_rule: 'regular photo-session handling', actual_individual_use: 'unknown' }, 'The player story can turn on owning the right dated ticket and arriving before受付 closes; it must not turn the sales threshold into a verdict about a member or cohort.'),
  groupEvent(eventIds[2], '2018-05-04', '2018-04-29', 'kashiwagi_produced_researcher_stage_opening_as_run', '柏木由紀プロデュース「アイドル修業中♡」初日：研究生一日之間把角色和曲目推到台前', [sourceIds[2], sourceIds[3]], [claimIds[2], claimIds[3], claimIds[4], claimIds[5]], 'Official schedule plus same-day ORICON as-run report; full 16-person reported cast, not audience access.', 'ORICON confirms the May 4 opening occurred and names the 16 performers. That does not establish any player’s notice, ticket result, attendance or viewing.', { venue: 'AKB48劇場', start_jst: '2018-05-04T18:30+09:00', official_advertised_ticket_rates_jpy: { general_male: 2100, general_female: 1100, elementary_to_high_school: 1100, preschool: 0, preschool_guardian_required: true }, official_cash_only_at_theater: true, rights_note: '100発98中権利 and 100MVP unavailable for this first day; 100発100中 accepted per notice.', announced_substitution: '浅井七海 would miss for studies; 佐藤詩識 replaced her.', as_run_names_ja: castNames, draft3_as_run_names_ja: d3CastNames, yahagi_solo_song: '虫のバラード', as_run_source_is_same_day_oricon: true }, 'Offer local theater access, later reporting, a song clip, or no exposure independently. For students the posted price was lower; a holiday date does not erase travel, household, application or schedule limits. The performance is shared work for all 16 named performers; 矢作萌夏’s solo selection and 柏木由紀’s producer role are separately sourced topics.', cast.map(row => row.id), castNames),
  groupEvent(eventIds[3], '2018-08-22', '2018-08-22', 'draft3_member_activity_end_notice', '原澤音妃活動辭退：官方記錄「本日をもって活動を終了」', [sourceIds[4]], [claimIds[6], claimIds[7]], 'Official withdrawal request and same-day end statement directly verified.', 'AKB48 states it accepted her activity-withdrawal request; her official-published statement says activity ended on this date. This is not labelled graduation and does not establish her exact first day.', { member_name_ja: '原澤音妃', announced_activity_end_date: '2018-08-22', departure_label: '活動辞退に伴う活動終了', official_stated_reason: '本人表示希望專注學業；不延伸其他原因', candidate_activity_retrospective: '本人稱自十一月起作為候補生活動；精確起始日期未知', exact_formal_join_date: null, dated_public_stage_debut: 'not established by this batch' }, 'A player may remember the introduction, a group notice, or no prior connection. Choices can acknowledge her statement, keep earlier group memories, follow other members, or move on; no route assigns blame or a private bond.', [harasawa.id], ['原澤音妃']),
];
eventRows.push(...groupRows);

const memberEventRows = [], newYears = [], touchedYears = new Map(), dateFacts = [];
const yearBefore = new Map(), dateKeySeen = new Set();
const makeSpec = (name, eventDate, knownSince, eventId, sources, claims, kind, topic, counted, status, scope) => ({ name, eventDate, knownSince, eventId, sourceIds: sources, claimIds: claims, kind, topic, counted, status, scope });
const specs = cast.map(person => makeSpec(person.name, '2018-05-04', '2018-05-04', eventIds[2], [sourceIds[3]], [claimIds[3]], 'named_as_run_researcher_stage_performance', topicStage, true,
  'ORICON same-day report names this person in the 16-member first-day cast; one dated public work fact only, not formal accession, continuous membership, or player attendance.',
  'Shared-work topic: publicly listed as an as-run performer in 柏木由紀プロデュース「アイドル修業中♡」初日. The report is not evidence of who in the audience saw the person.'));
specs.push(makeSpec('矢作萌夏', '2018-05-04', '2018-05-04', eventIds[2], [sourceIds[3]], [claimIds[4]], 'named_solo_song_and_attributed_rehearsal_account', topicYahagi, true,
  'ORICON attributes this solo role and rehearsal account to 矢作萌夏; one separate public-work topic at the same as-run event, not a second attendance claim.',
  'Individual sourced scene: selected for 「虫のバラード」 and discussed her rehearsal assessment. Do not turn a reported comment into a private exchange with players.'));
specs.push(makeSpec('柏木由紀', '2018-05-04', '2018-05-04', eventIds[2], [sourceIds[3]], [claimIds[5]], 'named_as_run_producer_public_role', topicKashiwagi, true,
  'ORICON same-day report attributes the publicly described producer role to 柏木由紀; it does not imply a private encounter.',
  'Individual public-work topic for producing the opening program and speaking to reporters; separate from the 16-person performer list.'));
specs.push(makeSpec('原澤音妃', '2018-08-22', '2018-08-22', eventIds[3], [sourceIds[4]], [claimIds[6], claimIds[7]], 'official_activity_withdrawal_and_end_date', topicHarasawa, true,
  'Official notice says the activity-withdrawal request was accepted and activity ended on this date. Her stated academic reason is attributed to her; exact start and first public-stage date remain unknown.',
  'Dated departure/work topic, not graduation and not evidence of an exact accession date. Preserve candidate selection and later end as separate facts.'));
specs.push(makeSpec('浅井七海', '2018-04-29', '2018-04-29', eventIds[2], [sourceIds[2]], [claimIds[2]], 'scheduled_cast_change_notice_academic_conflict', topicAsai, false,
  'Official pre-event notice says 浅井七海 had been announced on SHOWROOM but would be absent for academic reasons; the role was replaced by 佐藤詩識. This is not an as-run performance.',
  'Non-counted scheduled-change candidate: retain the school/schedule conflict as a possible player-facing notice, but do not count it as completed stage work or presence.'));

for (const spec of specs) {
  const person = resolveMember(spec.name);
  const memberId = 'akb15-member-h439-' + (spec.name === '矢作萌夏' && spec.topic === topicYahagi ? 'yahagi-mushi-no-ballad-solo' : spec.name === '柏木由紀' ? 'kashiwagi-producer' : spec.name === '原澤音妃' ? 'harasawa-activity-end' : spec.name === '浅井七海' ? 'asai-scheduled-change' : 'idol-shugyo-' + person.id.split(':')[1]);
  must(!memberRows.some(row => row.id === memberId) && !memberEventRows.some(row => row.id === memberId), 'H439 member row already exists: ' + memberId);
  const cohortLabel = person.cohort_labels.find(value => coverage.cohorts.some(row => row.cohort_label === value));
  const cohort = coverage.cohorts.find(row => row.cohort_label === cohortLabel), rosterCohort = roster.cohorts.find(row => row.cohort_label === cohortLabel);
  must(cohort && rosterCohort, 'H439 cohort path missing for ' + spec.name);
  let year = coverage.member_years.find(row => row.member_id === person.id && row.year === 2018);
  const existingYear = Boolean(year), generationMatch = cohortLabel.match(/^(\d+)期$/), generation = generationMatch ? Number(generationMatch[1]) : null;
  const target = year?.required_topic_count ?? (person.research_priority_groups?.includes('historical_kami8') ? 8 : (generation !== null && generation <= 7 ? 5 : 2));
  if (spec.counted && !year) {
    year = { member_id: person.id, name_ja: person.name_ja, year: 2018, interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [], cohort_label: cohortLabel,
      counted_topic_count: 0, counted_topic_ids: [], generation, assigned_priority_groups: person.research_priority_groups || [], reference_topic_count: target, required_topic_count: target,
      target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search', id: person.id + '@2018', cohort_labels: person.cohort_labels };
    coverage.member_years.push(year); newYears.push(year);
    if (!person.membership_years_verified.includes(2018)) person.membership_years_verified.push(2018);
    person.membership_years_verified.sort((a, b) => a - b);
    cohort.known_verified_member_year_count += 1; cohort.member_year_record_ids.push(year.id); rosterCohort.date_presence_member_year_records += 1;
  }
  if (spec.counted) {
    must(year, 'H439 counted topic must have a year row: ' + spec.name);
    if (!yearBefore.has(person.id)) yearBefore.set(person.id, existingYear ? year.counted_topic_count : 0);
    year.counted_topic_count += 1; addUnique(year.counted_topic_ids, spec.topic); addMany(year.interval_source_ids, spec.sourceIds);
    person.event_count_by_verified_year = { ...(person.event_count_by_verified_year || {}), 2018: year.counted_topic_count };
    const dateKey = person.id + '|' + spec.eventDate;
    if (!dateKeySeen.has(dateKey)) {
      dateKeySeen.add(dateKey);
      const factType = spec.name === '原澤音妃' ? 'official_activity_end_date' : 'date_specific_public_activity_presence';
      const interpretation = spec.name === '原澤音妃'
        ? 'Official notice and the member statement say activity ended on this date; exact accession/start date is not established.'
        : 'One dated named public role only; no continuous membership interval or player access inferred.';
      const fact = { member_id: person.id, cohort_label: cohortLabel, cohort_path_labels: person.cohort_labels, fact_type: factType,
        date_value: spec.eventDate, date_precision: 'day', source_ids: spec.sourceIds, status: spec.status, interpretation };
      roster.date_evidence.push(fact); dateFacts.push(fact);
      year.supporting_date_facts.push({ fact_type: factType, date_value: spec.eventDate, source_ids: spec.sourceIds, status: spec.status, interpretation });
      const interval = spec.name === '原澤音妃'
        ? { valid_from: null, valid_to: '2018-08-22', activity_presence_at: null, interval_type: 'officially documented activity end; start date unknown', source_ids: spec.sourceIds,
            verification_status: 'Official notice says activity ended on 2018-08-22 after a withdrawal request; no formal join date is inferred.', scope: 'One end boundary only; prior candidate work is a retrospective month-level statement.' }
        : { valid_from: null, valid_to: null, activity_presence_at: spec.eventDate, interval_type: 'date-specific public work role; no continuous membership interval inferred', source_ids: spec.sourceIds,
            verification_status: spec.status, scope: 'One reported event date only.' };
      person.membership_intervals_verified.push(interval); addMany(person.source_ids, spec.sourceIds);
    }
  } else addMany(person.source_ids, spec.sourceIds);
  const row = { id: memberId, generation, cohort: cohortLabel, member_id: person.id, member_name_ja: spec.name,
    event_date: spec.eventDate, event_year: 2018, known_since: spec.knownSince, kind: spec.kind, topic_group: spec.topic, related_event_id: spec.eventId,
    source_ids: spec.sourceIds, claim_ids: spec.claimIds, verification_status: spec.status,
    content_sensitivity: spec.counted ? 'public_event_work_or_official_activity_notice' : 'public_scheduled_cast_change', member_year_counted: spec.counted,
    playability: 'research_only; player may encounter the public notice, follow the group or another member, miss it, discover it later, choose an affordable/remote route, or opt out. No private member-player response is invented.',
    date_precision: spec.counted ? 'specific public work/end date; does not by itself establish continuous membership' : 'dated scheduled-cast change notice; no as-run presence', scope_note: spec.scope };
  memberRows.push(row); memberEventRows.push(row);
  person.member_event_candidates.push({ id: memberId, event_date: spec.eventDate, event_year: 2018, kind: spec.kind, topic_group: spec.topic, source_ids: spec.sourceIds,
    verification_status: spec.status, counted_toward_member_year_target: spec.counted });
  cohort.member_event_candidate_record_count += 1; cohort.source_event_record_count += 1; addUnique(cohort.source_event_record_ids, spec.eventId); cohort.member_event_candidate_ids.push(memberId);
}

const updatedYears = [...yearBefore.keys()].map(id => coverage.member_years.find(row => row.member_id === id && row.year === 2018)).filter(row => row && !newYears.includes(row));
for (const year of coverage.member_years.filter(row => row.year === 2018 && (newYears.includes(row) || updatedYears.includes(row)))) {
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  const person = coverage.members.find(row => row.id === year.member_id); person.coverage_status_by_year['2018'] = year.coverage_status;
}
const newMeeting = newYears.filter(year => year.counted_topic_count >= year.required_topic_count).length;
const newBelow = newYears.length - newMeeting;
let existingMeetingTransitions = 0, existingBelowTransitions = 0, legacyTopicTransitions = 0;
for (const [memberId, before] of yearBefore) {
  if (before === 0) continue;
  const year = coverage.member_years.find(row => row.member_id === memberId && row.year === 2018), after = year?.counted_topic_count ?? before, target = year?.required_topic_count ?? 0;
  if (before < target && after >= target) existingMeetingTransitions += 1;
  if (before >= target && after < target) existingBelowTransitions += 1;
  if (before < 2 && after >= 2) legacyTopicTransitions += 1;
}
coverage.counts.source_member_event_candidate_rows += memberEventRows.length;
coverage.counts.known_verified_member_year_records += newYears.length;
coverage.counts.member_years_meeting_assigned_topic_target += newMeeting + existingMeetingTransitions - existingBelowTransitions;
coverage.counts.member_years_below_assigned_topic_target += newBelow + existingBelowTransitions - existingMeetingTransitions;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline += newYears.filter(year => year.counted_topic_count >= 2).length + legacyTopicTransitions;
roster.counts.known_date_presence_member_year_records += newYears.length;
roster.counts.member_date_evidence_facts += dateFacts.length;
roster.counts.date_specific_presence_fact_count += dateFacts.filter(fact => fact.fact_type === 'date_specific_public_activity_presence').length;
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H439', subject: 'ドラフト3期的候補指名後路徑：公開接觸、公演初日、代演與活動辭退', year_range: '2018-03-02 to 2018-08-22', claim_ids: claimIds, claim_source: files.claims,
  research_status: 'Five primary/contemporaneous sources and eight claims separate the scheduled March introduction handshake, April photo-session rule change, April 29 scheduled cast and school substitution, May 4 as-run 16-person performance, Yahagi solo topic, Kashiwagi producer topic, and Harasawa official activity end. Sixteen performers receive shared work rows; Yahagi has one additional distinct stage topic; Kashiwagi has one producer topic; Harasawa has one end-date topic; Asai’s scheduled-change row is non-counted. Seventeen new point-years and one updated year; no identity or exact accession date is added.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep candidate nomination, scheduled event, actual performance, membership-year evidence, formal accession date and activity end distinct. March 3 and April 8 remain pre-event access/rule notices, not individual attendance. The May 4 cast comes from ORICON as-run reporting, with the official school-related substitution notice as context. Do not infer player contact, popularity from a benefit threshold, or Harasawa graduation; preserve her exact activity-end date while leaving start date unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceIds.map(id => files.sources + '#' + id), ...claimIds.map(id => files.claims + '#' + id), ...eventIds.map(id => files.events + '#' + id),
    ...memberEventRows.map(row => files.memberEvents + '#' + row.id), chronologyDir + 'member-year-coverage.json#h439-2018-point-years', chronologyDir + 'member-roster-register.json#h439-public-date-evidence'],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'The full Draft 3 roster, each person’s exact formal accession/activity-start date, April/May individual ticket outcomes, and a complete AKB theater-history cast remain unknown. The year denominator remains null; no unsupported annual quota is claimed.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sourceRows.length; summary.claims = claimRows.length; summary.group_event_research_rows = eventRows.length; summary.member_event_candidates = memberRows.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.member_date_evidence_facts = roster.date_evidence.length; summary.latest_research_batch = 'H439'; summary.latest_research_batch_date = '2026-11-17';
const topicCounts = Object.fromEntries([topicStage, topicYahagi, topicKashiwagi, topicHarasawa, topicAsai].map(topic => [topic, memberEventRows.filter(row => row.topic_group === topic).length]));
const countedRows = memberEventRows.filter(row => row.member_year_counted === true), namesAdded = newYears.map(row => row.name_ja), namesUpdated = updatedYears.map(row => row.name_ja);
const statusNote = 'H439 verifies a Draft 3 access-to-activity arc: March/April access rules remain scheduled-only, May 4 as-run stage role is sourced for 16 performers, 矢作萌夏 has one distinct solo-role topic, 柏木由紀 has a producer topic, 原澤音妃 activity end is dated 2018-08-22, and 浅井七海 schedule change stays non-counted. Adds 5 sources, 8 claims, 4 group events, 20 member candidate rows, 17 point-years and 18 member-date facts; updates 柏木由紀’s existing 2018 year. Exact accession dates and full cohort denominator remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary, {
  latest_batch_sources_added: 5, latest_batch_claims_added: 8, latest_batch_group_events_added: 4, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: memberEventRows.length, latest_batch_member_event_candidates_added: memberEventRows.length, latest_batch_member_event_candidates_updated: 0,
  latest_batch_member_years_added: newYears.length, latest_batch_new_member_years: newYears.length, latest_batch_member_years_updated: updatedYears.length,
  latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: dateFacts.length,
  latest_batch_date_evidence_facts_added: dateFacts.length, latest_batch_date_evidence_rows_added: dateFacts.length,
  latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: countedRows.length,
  latest_batch_completed_member_topic_names: [...new Set(countedRows.map(row => row.member_name_ja))].join('、'), latest_batch_topic_counts: topicCounts,
  latest_batch_topic_counts_by_member: Object.fromEntries([...new Set(countedRows.map(row => row.member_name_ja))].map(name => [name, Object.fromEntries([...new Set(countedRows.filter(row => row.member_name_ja === name).map(row => row.topic_group))].map(topic => [topic, countedRows.filter(row => row.member_name_ja === name && row.topic_group === topic).length]))])),
  latest_batch_member_event_candidates_counted: countedRows.length, latest_batch_member_event_candidates_count: memberEventRows.length,
  latest_batch_scheduled_only_member_candidates: 1, latest_batch_non_counted_selection_candidates: 0,
  latest_batch_counts: { sources: 5, claims: 8, group_events_added: 4, group_events_updated: 0, member_event_rows_added: memberEventRows.length,
    member_event_candidates_added: memberEventRows.length, member_event_candidates_counted: countedRows.length, member_event_candidates_non_counted_scheduled: 1,
    member_event_candidates_updated: 0, member_years_added: newYears.length, member_years_updated: updatedYears.length, identities_added: 0,
    date_presence_facts_added: dateFacts.filter(row => row.fact_type === 'date_specific_public_activity_presence').length, date_evidence_rows_added: dateFacts.length,
    matrix_rows_added: 1, annual_topic_counts_added: countedRows.length, scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0, latest_batch_note: statusNote, latest_batch_source_note: statusNote, latest_research_batch_note: statusNote, latest_batch: statusNote,
  latest_batch_member_year_names_added: namesAdded.join('、'), latest_batch_member_year_names_updated: namesUpdated.join('、'), latest_batch_member_year_coverage_transitions: newMeeting + existingMeetingTransitions,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H439 research-data integrity and frozen-v0.11 check; not gameplay' },
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target, verified_member_year_denominator: null };

const report = `# H439｜ドラフト3期的公開接觸、初日公演與活動終止

> 資料截點：2026-11-17。此稿新增研究資料，不代表遊戲已實裝。官方預告、同期實演、個人公開聲明與玩家虛構處境分層處理。

## 這批要回答的問題

H438的粉絲指名不能當成正式在籍日。這批追問「被指名之後，哪些公開工作確實能落到某個日期；哪些仍只是預告；誰留下、誰因生活安排沒有出現在某個舞台；退出日期又能核到哪裡」。不同材料只提供候補者接觸入口、預定cast或同期as-run名單；原澤音妃官方聲明給了活動結束日，沒有精確開始日。這些差異留在同一份成員表和時間軸中。

## 2018年可核時間線

| 日期 | 可核記錄 | 不能推成 |
|---|---|---|
| 3月2日公告、預定3月3日 | AKB48官方預告幕張メッセ的ドラフト3期お披露目握手会，按AKB不同隊伍分時段。參加者須已進入原本的大握手會場並持可用參加券。 | 不是任何人都能直接入場的免費新人見面會；沒有活動後完整參加者或玩家握手名單。 |
| 4月6日公告、預定4月8日 | 官方稱大写真会抽選規定數尚未達標，當日ドラフト3期票券不抽選，合資格持券者可選指定簽名二人合照或短片／台本簽名；達48人規定的成員按通常写真会處理。 | 不能把「未達抽選數」轉寫成低人氣或實際參加人數。公告中的51×48是計算口徑，不是2,448位客人。 |
 4月29日公告、5月4日預定 | 官方列出「アイドル修業中♡」初日16名預定成員，並說浅井七海因學業休演、改由佐藤詩識代演。 | 單看預告還不能當成完演名單或實際出席。 |
 5月4日 | ORICON同日報道確認初日於AKB48劇場舉行，列出16名實演成員，包括7名ドラフト3期：大竹ひとみ、勝又彩央里、小林蘭、佐藤詩識、多田京加、本田そら、矢作萌夏。 | 一次演出不是正式入會日，也不證明玩家買到票或看過。 |
 5月4日個人工作 | 同一篇ORICON報道另記矢作萌夏獲選唱「虫のバラード」獨唱，並轉述她談合宿歌舞審查的經歷；報道亦將柏木由紀連到公演製作工作。 | 媒體所述的個人角色不代表全體成員都有相同經歷；不能加工成成員對玩家的私下反應。 |
 8月22日 | AKB48官方表示已接受原澤音妃活動辭退申請，並刊出本人稱當日結束活動、希望專注學業的聲明。她另稱自十一月起曾以候補生身分活動，也經歷握手会、写真会與演唱會。 | 不標作「畢業」；十一月回憶沒有精確日期，不能自動變成正式入會日。 |

公演公告提供當時標示票價：一般男性2,100円、一般女性與小學生至高中生1,100円、學齡前兒童免費但要成人陪同；劇場付款只收日圓現金。初日亦有100発98中與100MVP入場限制。這些是官方公告中的票務條件，不等於個人申請成功或人人都能負擔。

## 成員軸與人年處理

- ORICON列出的16名實演者各在統一成員表得到一筆共享演出題材：9名16期與7名ドラフト3期。這不是另建 cohort 身份表。
- 矢作萌夏另有一筆「虫のバラード」獨唱與公開排練回顧題材。同一事件的舞台演出與個人選曲是兩種可分辨的公開工作內容，但同一日期presence只記一次。
- 柏木由紀另記為公演製作人，不混入16名演出cast。
- 原澤音妃新增2018-08-22活動結束的具名記錄；候補期敘述保留月份層級，joined_at仍null。
- 浅井七海的2018-04-29學業休演是預定cast更正，不是完成出演，列作 member_year_counted=false 的候選題材。

本批新增5來源、8主張、4個群體事件、20筆成員事件候選：19筆有日期的公開工作／活動結束題材計入2018人年，另1筆浅井七海預定cast更正不計人年。新增17個點狀2018人年、更新柏木由紀既有2018年；沒有新身份。新建人年中矢作萌夏有兩個不同題材，其餘各有一題，均按非強制參考線保留缺口。完整Draft3名冊與全體人年分母仍 unknown。

## 可玩遭遇草稿：史實入口與玩家人生分開

### 1. 只有握手券，能否進到新人成員的時段？

玩家可能本來為其他成員購買大握手會參加券，才在場內看到新人分隊時段；學生可能由朋友轉發分時表後問家人能否同行，海外或地方玩家可能只看到日後的活動回顧。選項可包括照原計劃逛其他lane、在許可條件內等候、發現自己不符合會場入場條件而放棄，或多年後才認出當年候補名。這些是遊戲中的個人分支，不是史實觀眾記錄。

### 2. 規則改了，手上那張券多了一個選擇

握有特定日期參加券的人看到官方更新：當日不抽選，改按公告提供選擇。玩家可選簽名二人照、短片／台本簽名、普通写真会，或不使用券；工作者可能趕不到受付，學生可能能去但不能獨自支付其他交通／住宿，外地玩家可以等後續報道。不要因選了某個福利就提高「成員私人好感」或宣稱商品會升值。

### 3. 研究生初日：在座位上才認出她，或只記得那首歌

同一個初日可以對學生、輪班者和海外觀眾出現不同入口：有人在長假日排票，有人只看到同日新聞，有人借朋友的DVD或日後的正式回顧補看。玩家可以先記住整隊的「新公演」，再偏向某個表現；也可以只把個人solo或合唱留在回憶，不必選一位永久推し。實際觀看、票務和地域可及性各自判定。

### 4. 預告名單與當日名單不一樣

看到浅井七海因學業休演、佐藤詩識代演的玩家，可能想起自己曾因考試／打工錯過一場，也可能只記住正式名單而沒看到變更公告。這是遊戲玩家的生活映照；成員的真實原因只沿用官方的「學業」，不加私人推測。淺井的預定更正不算她當日出演，佐藤則由完場報道確認登台。

### 5. 等待舞台的人沒有在初日名單上

原澤音妃後來公開說有人曾表示期待她參加公演，而她未能回應這份期待。玩家故事可以是曾經期待、當時不認識她、後來才看到聲明、或把注意力留在其他研究生；離隊不是玩家失敗，也不需要消費或熬夜挽回。她的活動結束日期和本人公開學業理由可核，玩家是否有這段記憶則是虛構分支。

## 邊界、缺漏與下一個可查點

1. 3月3日お披露目握手会在本批只核到官方事前公告；沒有獨立完場報道與完整實際lane名單。
2. 4月8日福利修改是活動前規則；個人最後選項／實際參加情況未知。
3. 2018年5月4日是7位ドラフト3期成員的可靠日期出演點，不是所有18位AKB選秀指名者的正式起始日；另11位沒有因本批而補造人年。
4. 原澤音妃的活動終止日已核；正式加入日期、第一個公開活動日及確切候補起日未核。保留本人聲明的月級回憶，不向其他成員推廣。
5. 「パジャマドライブ」後續初日可作下一個研究入口，但本批未以官方排程替代實際完整演出名單。
6. 這批所有故事與資源條件均 research-only，沒有改runtime、存檔、replay或凍結v0.11。

## 本批來源

- [AKB48官方博客：3月3日お披露目握手会事前公告](https://ameblo.jp/akihabara48/entry-12357039074.html)
- [AKB48官方：4月8日ドラフト3期写真会券與抽選規則調整](https://www.akb48.co.jp/news/detailpage/19920703)
- [AKB48官方：5月4日初日預定成員與浅井七海休演更正](https://www.akb48.co.jp/news/detailpage/21306931)
- [ORICON：5月4日初日完演、16人名單與矢作萌夏solo](https://www.oricon.co.jp/news/2110734/full/)
- [AKB48官方：原澤音妃活動辭退與8月22日活動結束](https://www.akb48.co.jp/news/detailpage/29597554)

指定研究驗收器結果待資料落盤後記錄；驗收範圍只含研究索引與凍結v0.11，不代表實玩。
`;
writeText(files.report, report);

const validatorAnchor = "check('H438 keeps the third Draft voting route, dated candidate snapshots and nomination/member-year boundary',()=>{";
const validationAdditions = `\ncheck('AKB group-event member references are ID arrays and human-readable Japanese-name arrays',()=>{
 const malformed=groupEvents.filter(x=>!Array.isArray(x.member_ids)||!Array.isArray(x.member_names_ja)||x.member_names_ja.some(n=>typeof n!=='string'||/^akb-(person|candidate):/.test(n)));
 const h438=groupEvents.find(x=>x.id==='akb-draft3-fan-vote-selections-as-run-2018-01-21');
 requireValue(malformed.length===0,'Every group event must keep member_ids and member_names_ja in their correct fields.');
 requireValue(h438?.member_ids?.length===25&&h438.member_names_ja.length===25&&h438.player_story_seed?.startsWith('Permit prior interest'),'H438 repaired identity arrays must resolve 25 named references while preserving its story seed separately.');
});
check('H439 keeps Draft 3 scheduled access, as-run performers, individual roles and the exact withdrawal boundary',()=>{
 const row=historyMatrix.rows.find(x=>x.id==='H439'),report=readFileSync(resolve(root,'docs/research/akb-2018-draft3-activity-entry-stage-and-exit-h439.md'),'utf8');
 const src=sources.filter(x=>/^AKB15-S180[0-4]$/.test(x.id)),cls=claims.filter(x=>/^AKB15-C18(?:5[7-9]|6[0-4])$/.test(x.id));
 const ids=${JSON.stringify(eventIds)},evs=ids.map(id=>groupEvents.find(x=>x.id===id)),topics=memberEvents.filter(x=>x.id.startsWith('akb15-member-h439-'));
 const cast=groupEvents.find(x=>x.id==='${eventIds[2]}'),exit=groupEvents.find(x=>x.id==='${eventIds[3]}');
 const counted=topics.filter(x=>x.member_year_counted===true),asai=topics.find(x=>x.member_name_ja==='浅井七海');
 const harasawa=coverage.members.find(x=>x.name_ja==='原澤音妃'),yahagi=coverage.member_years.find(x=>x.member_id==='${resolveMember('矢作萌夏').id}'&&x.year===2018);
 const kashiwagi=coverage.member_years.find(x=>x.member_id==='${kashiwagi.id}'&&x.year===2018);
 requireValue(src.length===5&&cls.length===8&&evs.every(Boolean)&&evs.length===4&&topics.length===20,'H439 source/claim/group/member record totals match the slice.');
 requireValue(cast?.member_names_ja.length===16&&cast.actual_attendance.includes('ORICON confirms')&&cast.access.draft3_as_run_names_ja.length===7&&cast.access.announced_substitution.includes('佐藤詩識'),'H439 distinguishes the 16-person as-run cast from the scheduled substitution notice.');
 requireValue(counted.length===19&&asai?.member_year_counted===false&&asai.kind==='scheduled_cast_change_notice_academic_conflict','H439 counts actual work and exit topics but not 浅井七海 scheduled absence.');
 requireValue(yahagi?.counted_topic_count===2&&yahagi.counted_topic_ids.includes('${topicStage}')&&yahagi.counted_topic_ids.includes('${topicYahagi}')&&kashiwagi?.counted_topic_count===3,'H439 gives 矢作萌夏 two distinct public-work topics and updates 柏木由紀 existing 2018 count.');
 requireValue(exit?.access?.announced_activity_end_date==='2018-08-22'&&exit.access.departure_label==='活動辞退に伴う活動終了'&&harasawa?.joined_at===null&&harasawa.membership_intervals_verified.some(x=>x.valid_to==='2018-08-22'),'H439 preserves 原澤音妃 sourced activity end while keeping formal start unknown.');
 requireValue(new Set(counted.filter(x=>x.related_event_id==='${eventIds[2]}').map(x=>x.member_id)).size===17&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.full_member_year_denominator===null,'H439 includes 16 performers, Yahagi separate solo topic and no invented cohort denominator.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&report.includes('research-only')&&researchSummary.latest_research_batch==='H439'&&researchSummary.latest_batch_runtime_changed===false,'H439 remains research-only and does not change runtime/save/replay/frozen v0.11.');
 requireValue(historyMatrix.counts.rows===427&&historyMatrix.counts.checks===426&&historyMatrix.counts.gap===409&&sources.length===1802&&claims.length===1857&&groupEvents.length===1367&&memberEvents.length===4623&&coverage.counts.known_verified_member_year_records===1155&&memberRosterRegister.counts.member_date_evidence_facts===3067,'H439 cumulative corpus and matrix totals reconcile while the full denominator remains unknown.');
});\n`;
must(!validator.includes("check('H439 keeps Draft 3 scheduled access"), 'H439 validator check already exists; refusing duplicate injection.');
validator = replaceOnce(validator, validatorAnchor, validationAdditions + validatorAnchor, 'H438 validator anchor missing.');
validator = replaceOnce(validator, "selected.every(x=>!coverage.member_years.some(y=>y.member_id===x.member_id&&y.year===2018))&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===3049", "selected.every(x=>x.member_year_counted===false)&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=3049", 'H438 cumulative candidate/year boundary assertion changed.');
validator = replaceOnce(validator, "historyMatrix.counts.rows===426&&historyMatrix.counts.checks===425&&historyMatrix.counts.gap===408&&sources.length===1797&&claims.length===1849&&groupEvents.length===1363&&memberEvents.length===4603&&researchSummary.latest_research_batch==='H438'", "historyMatrix.counts.rows>=427&&historyMatrix.counts.checks>=426&&historyMatrix.counts.gap>=409&&sources.length>=1802&&claims.length>=1857&&groupEvents.length>=1367&&memberEvents.length>=4623&&researchSummary.latest_research_batch==='H439'", 'H438 cumulative totals assertion no longer matches the imported baseline.');
validator = validator.replaceAll(",'H437','H438'].includes(researchSummary.latest_research_batch)", ",'H437','H438','H439'].includes(researchSummary.latest_research_batch)");
must((validator.match(/,'H437','H438','H439'\]\.includes\(researchSummary\.latest_research_batch\)/g) || []).length >= 50, 'H439 latest-batch allowlist did not synchronize throughout validator.');

let inventory = readText(files.inventory);
inventory = replaceOnce(inventory, '| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n',
  '> H439新增ドラフト3期的公開接觸／初日公演／退出來源：官方事前握手會入口、写真会規則調整、初日預定名單與学業休演更正、ORICON完演名單及矢作萌夏／柏木由紀公開角色、原澤音妃活動終了公告。預定與as-run、成員公開聲明與玩家故事分層。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n' +
  h439Sources.map(row => '| ' + row.id + ' | ' + row.title + ' | ' + row.url + ' | ' + row.source_level + ' |').join('\n') + '\n\n', 'SOURCE_INVENTORY source-table anchor missing.');

const progressLine = '- [x] H439｜ドラフト3期被指名後的公開接觸、實演與退出：新增5來源／8主張／4群體記錄／20筆成員候選；官方事前公告的3月お披露目握手會及4月8日写真会規則與5月4日as-run演出分開，ORICON列16名實演者；矢作萌夏另有「虫のバラード」solo，柏木由紀列製作角色，原澤音妃官方活動結束日為2018-08-22；浅井七海因學業休演更正只列不計年候選。新增17個2018點狀人年，更新柏木由紀既有年，新增18筆日期證據，無新身份；完整Draft3名冊、人年分母與其餘成員正式起始日仍unknown。總庫1802來源／1857主張／1367群體記錄／4623成員候選；421身份／1155已知人年（分母unknown）／3067日期事實；矩陣427/426/409 gap／16 partial／2 reference-only／0 full。H438 group event identity/name欄位位置錯誤已修正並加回歸檢查。Research-only，runtime／存檔／replay／凍結v0.11未改；驗收器待執行。詳見[H439](docs/research/akb-2018-draft3-activity-entry-stage-and-exit-h439.md)。\n\n';
let progress = readText(files.progress);
progress = replaceOnce(progress, '- [x] H438｜第三回AKB48集團Draft會議：', progressLine + '- [x] H438｜第三回AKB48集團Draft會議：', 'PROGRESS H438 top checkpoint missing.');
const latestStart = progress.indexOf('## Latest working batch\n'), templateStart = progress.indexOf('## Session handoff template', latestStart);
must(latestStart >= 0 && templateStart > latestStart, 'PROGRESS latest working batch section boundaries missing.');
progress = progress.slice(0, latestStart) + '## Latest working batch\n\n- Batch: H439 — Draft 3 activity path from scheduled public access to sourced stage and withdrawal.\n\n' + progressLine.replace('- [x] H439｜', '') + '\n- Tests allowed: `node scripts/validate-r15-research.mjs` only. No runtime, save, replay, build, game or browser execution.\n\n' + progress.slice(templateStart);

let tasks = readText(files.tasks);
tasks = replaceOnce(tasks, '- [x] H438｜第三回AKB48集團Draft會議：', progressLine + '- [x] H438｜第三回AKB48集團Draft會議：', 'TASKS H438 top checkpoint missing.');
let reportIndex = readText(files.reportIndex);
reportIndex = replaceOnce(reportIndex, '### H438｜第三回AKB48集團Draft：',
  '### H439｜ドラフト3期的公開接觸、初日公演與活動終止\n\n- 新增5來源／8主張／4群體事件／20筆成員候選。3月3日握手會及4月8日写真会只記官方事前入口／規則；5月4日ORICON完場報道列16名演出者，包含7名ドラフト3期。矢作萌夏「虫のバラード」獨唱為個人題材，柏木由紀列製作角色；原澤音妃官方活動終止日為8月22日，活動起始日期仍unknown。浅井七海的學業休演更正不計人年。新增17人年、更新1人年、0身份；H438錯位的成員引用欄已修正。總庫1802來源／1857主張／1367群體事件／4623成員候選；421身份／1155已知人年（分母unknown）／3067日期事實；矩陣427/426/409 gap／16 partial／2 reference-only／0 full。Research-only，凍結v0.11／存檔／replay不變；驗收器待執行。詳見[H439研究稿](docs/research/akb-2018-draft3-activity-entry-stage-and-exit-h439.md)。\n\n### H438｜第三回AKB48集團Draft會議：', 'RESEARCH_REPORT H438 top checkpoint missing.');

let handoff = readText(files.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H438',
  '## Latest checkpoint — H439\n- H439 separates 2018 Draft 3 candidate selection from scheduled March/April fan-access notices, the May 4 same-day as-run 16-performer stage report, separately attributed solo/producer roles, and 原澤音妃’s official 2018-08-22 activity end. Adds 5 sources / 8 claims / 4 group events / 20 member-event rows; 17 new dated point-years, one existing 柏木由紀 year updated; 浅井七海’s scheduled school-related substitution row is non-counted. No new identities or formal start dates; full roster/year denominator remains unknown.\n- H438’s main group event had a positional shift: story text landed in `member_ids` and identity IDs in `member_names_ja`. The event was repaired from the existing canonical member table, the original importer call site corrected, and a regression check added. No historical claims or identity counts changed.\n- Current totals: 1802 sources / 1857 claims / 1367 group events / 4623 member candidates; 421 identities / 1155 known point-years / 3067 member-date facts; matrix 427 / 426 / 409 gap / 16 partial / 2 reference-only / 0 full. Denominators remain unknown.\n- Research-only; runtime, saves, replay, and frozen v0.11 unchanged. Run only `node scripts/validate-r15-research.mjs`; result pending.\n- See [H439 research report](docs/research/akb-2018-draft3-activity-entry-stage-and-exit-h439.md).\n\n## Previous checkpoint — H438', 'CODEX_HANDOFF H438 anchor missing.');
let debug = readText(files.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H438',
  '## Current checkpoint — after H439\n- Five sources / eight claims / four group rows / 20 member-event candidates. The March 3 introduction handshake and April 8 photo-session terms remain scheduled access/rule notices; May 4 has a same-day ORICON as-run roster of 16, including seven Draft 3 researchers. Counted work: 19 rows; one 浅井七海 scheduled-cast-change row remains non-counted. Adds 17 point-years, updates 柏木由紀’s existing 2018 year; 18 date-evidence facts.\n- 原澤音妃: official activity end 2018-08-22, not graduation; exact start remains null.\n- H438 event identity columns were corrected and are now covered by a structural validator check.\n- Totals: 1802 / 1857 / 1367 / 4623; 421 identities / 1155 known point-years (denominator unknown) / 3067 date facts; matrix 427 / 426 / 409 gap / 16 partial / 2 reference-only / 0 full.\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. Research validator pending; use only `node scripts/validate-r15-research.mjs`.\n\n## Previous checkpoint — after H438', 'DEBUG_HANDOFF H438 anchor missing.');
let readme = readText(files.readme);
readme = replaceOnce(readme, '- [x] H438｜第三回AKB48集團Draft會議：', progressLine + '- [x] H438｜第三回AKB48集團Draft會議：', 'README H438 top checkpoint missing.');
readme = readme.replace(/## 目前研究資料健康狀態（2026-11-17）\r?\n\r?\n[\s\S]*?(?=\r?\n\r?\n- \[x\] H431)/,
  '## 目前研究資料健康狀態（2026-11-17）\n\nH439為最新研究批次：1,802來源／1,857主張／1,367群體事件／4,623成員題材候選，421身份／1,155已知點狀人年（完整分母未知）／3,067日期證據；矩陣427列／426檢查／409缺口／16部分／2僅參考／0完整。指定研究驗收器結果待本批資料落盤後更新；所有新增內容為research-only，玩法尚未因此接入。詳見[進度](PROGRESS.md)、[交接](CODEX_HANDOFF.md)及[H439](docs/research/akb-2018-draft3-activity-entry-stage-and-exit-h439.md)。');

for (const [path, value] of [[files.sources, sourceRows], [files.claims, claimRows], [files.events, eventRows], [files.memberEvents, memberRows], [files.coverage, coverage], [files.roster, roster], [files.summary, summary], [files.matrix, matrix]]) writeJson(path, value);
writeText(files.validator, validator); writeText(files.h438Importer, h438Importer); writeText(files.inventory, inventory);
writeText(files.progress, progress); writeText(files.tasks, tasks); writeText(files.reportIndex, reportIndex); writeText(files.handoff, handoff); writeText(files.debug, debug); writeText(files.readme, readme);
console.log(JSON.stringify({ batch: 'H439', sources: h439Sources.length, claims: h439Claims.length, groupEvents: groupRows.length, memberRows: memberEventRows.length,
  countedTopics: countedRows.length, newPointYears: newYears.length, updatedPointYears: updatedYears.length, dateEvidenceFacts: dateFacts.length, newIdentities: 0,
  h438EventMemberReferencesRepaired: h438Event.member_ids.length, cumulative: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length,
    memberEventCandidates: memberRows.length, knownPointYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.date_evidence.length,
    matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }, backup }, null, 2));
