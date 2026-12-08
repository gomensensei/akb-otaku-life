import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, x) => writeFileSync(resolve(root, p), JSON.stringify(x, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((x) => [x.id, x])).values()];
const unique = (rows) => [...new Map(rows.map((x) => [JSON.stringify(x), x])).values()];
const hashId = (name) => 'akb-person:' + createHash('sha256').update(name, 'utf8').digest('hex').slice(0, 12);

const sources = [
  { id: 'AKB15-S370', title: 'マイナビニュース：AKB48 ネ申テレビ製作開始／放送予定発表', url: 'https://news.mynavi.jp/article/20080514-a001/', published_at: '2008-05-14T00:00:00+09:00', publication_date_status: 'Article shows publication date 2008-05-14; reports a broadcaster announcement made that day.', retrieved_at: '2026-10-26', source_level: 'B_contemporary_press_announcement_report', observed_via: 'Read contemporaneous report of Family Gekijo announcement: programme planned for July 13, Sunday 25:00–25:30, twelve episodes. Describes challenge/reality-variety format. This is announced schedule, not an episode transmission log.', content_sensitivity: 'public_programme_metadata; paraphrase only', claims: ['AKB15-C362', 'AKB15-C363'] },
  { id: 'AKB15-S371', title: 'チケットぴあ：AKB48 ネ申テレビ製作発表及首集企劃預告', url: 'https://ticket-news.pia.jp/pia/news.do?newsCd=200805220009', published_at: '2008-05-22T18:00:00+09:00', publication_date_status: 'Article displays 2008-05-22 18:00; the production press conference took place on May 21.', retrieved_at: '2026-10-26', source_level: 'B_contemporary_press_production_event_report', observed_via: 'Read report of the AKB48 Theater press event. It names the five participants planned for the first gōkon segment and three members identified as monitoring it, reports member comments and explains the title as internet slang for something impressive. This is a contemporary preview, not the full episode or proof of nationwide access.', content_sensitivity: 'public_press_event_and_programme_metadata; paraphrase only; no full quotes copied', claims: ['AKB15-C363', 'AKB15-C364', 'AKB15-C368'] },
  { id: 'AKB15-S372', title: 'livedoor：AKB48 ネ申テレビ製作発表報道及20名列名', url: 'https://news.livedoor.com/article/detail/3654346/', published_at: '2008-05-24T22:00:00+09:00', publication_date_status: 'Article displays 2008-05-24 22:00 and states the event took place May 21 at the AKB48 Theater.', retrieved_at: '2026-10-26', source_level: 'B_contemporary_press_production_event_report', observed_via: 'Read the event report listing all 20 AKB48 members who appeared at the May 21 production announcement. It repeats the planned Sunday 25:00–25:30 CS Family Gekijo schedule and twelve-episode order. The member list proves event appearance only, not a full show cast.', content_sensitivity: 'public_press_event_metadata; paraphrase only', claims: ['AKB15-C362', 'AKB15-C365'] },
  { id: 'AKB15-S373', title: 'シネマトゥデイ：ネ申テレビ首集預覽與成員訪問', url: 'https://www.cinematoday.jp/news/N0013891', published_at: '2008-06-30T10:24:00+09:00', publication_date_status: 'Article displays 2008-06-30 10:24; it is a pre-broadcast programme preview.', retrieved_at: '2026-10-26', source_level: 'B_contemporary_press_episode_preview', observed_via: 'Read preview and interview with 前田敦子, 佐藤由加理 and 野呂佳代. It describes the announced first episode as a five-member segment with three monitoring members and quotes participants in their public media interview. It does not name the full eight-person group in this article and is not an episode archive.', content_sensitivity: 'public_interview_and_episode_preview; paraphrase only', claims: ['AKB15-C364'] },
  { id: 'AKB15-S374', title: 'ファミリー劇場：AKB48 ネ申テレビ作品目錄', url: 'https://www.fami-geki.com/detail/index.php?fami_id=00542', published_at: null, publication_date_status: 'Current official programme catalogue; page timestamp unavailable. It lists production year 2008 and twelve episodes but no historic episode schedule.', retrieved_at: '2026-10-26', source_level: 'A_official_programme_owner_catalogue', observed_via: 'Read the programme holder’s current catalogue entry. It confirms AKB48 ネ申テレビ, production year 2008, AKB48 and 有吉弘行 in the general cast field, and twelve episodes. The generic cast field is not a per-episode roster.', content_sensitivity: 'public_catalogue_metadata; no video or script copied', claims: ['AKB15-C366'] },
  { id: 'AKB15-S375', title: 'RBB TODAY：ネ申テレビDVD発売與全12回収錄', url: 'https://s.rbbtoday.com/article/2009/03/13/58591.html?pickup_list_click6=true', published_at: '2009-03-13T19:58:00+09:00', publication_date_status: 'Article displays 2009-03-13 19:58.', retrieved_at: '2026-10-26', source_level: 'B_contemporary_press_home_video_release_report', observed_via: 'Read report of DVD release. It says the DVD contains all twelve aired episodes and names the first-episode gōkon topic among the programme contents. This verifies the programme/segment reached a released broadcast collection, but it does not independently verify the scheduled July 13 transmission date or exact episode cast.', content_sensitivity: 'public_release_metadata; paraphrase only', claims: ['AKB15-C366'] },
  { id: 'AKB15-S376', title: 'AKB48 Official Blog：ネ申テレビ J:COM SHOP宣傳行程公告', url: 'https://ameblo.jp/akihabara48/entry-10143261968.html', published_at: '2008-09-26T09:00:00+09:00', publication_date_status: 'Official blog shows publication timestamp 2008-09-26 09:00; the three Kansai appearances were scheduled for 2008-09-27.', retrieved_at: '2026-10-26', source_level: 'A_official_group_blog_event_announcement', observed_via: 'Read the event schedule for Kobe Ashiya, Takatsuki and Yao. The notice names 大島優子, 佐藤由加理, 野呂佳代 and 前田敦子 as scheduled participants, notes member changes were possible, and says no signing or photography. It does not confirm the events ultimately took place, admission rules, or capacity.', content_sensitivity: 'public_event_announcement_metadata; paraphrase only', claims: ['AKB15-C367'] },
  { id: 'AKB15-S377', title: 'AKB48 Official Blog：菊地彩香狀態公告', url: 'https://ameblo.jp/akihabara48/entry-10127296710.html', published_at: '2008-08-14T00:00:00+09:00', publication_date_status: 'Official notice carries date 2008-08-14 and states that date as the effective end of membership.', retrieved_at: '2026-10-26', source_level: 'A_official_group_status_notice', observed_via: 'Read official AKB48 staff statement naming Team B member 菊地彩香 and stating the termination effective date 2008-08-14. This records the stated membership status only; no allegations or private details are repeated.', content_sensitivity: 'public_member_status; sensitive context intentionally omitted', claims: ['AKB15-C369'] },
  { id: 'AKB15-S378', title: 'AKB48 Official Blog：研究生菊地再 audition 通過公告', url: 'https://ameblo.jp/akihabara48/entry-10194341349.html', published_at: '2009-01-18T11:46:14+09:00', publication_date_status: 'Official blog timestamp 2009-01-18 11:46:14; says she had passed the latest audition as a research-student candidate.', retrieved_at: '2026-10-26', source_level: 'A_official_group_status_notice', observed_via: 'Read official producer/staff statement. It links the candidate to a prior 2008 AKB48 and agency termination and says she passed a later audition as a research-student candidate. It does not specify the later name spelling in the body or establish a formal new membership start date.', content_sensitivity: 'public_member_status; avoid repeating allegations or private details', claims: ['AKB15-C370'] },
];
const claims = [
  { id: 'AKB15-C362', claim: '2008年5月的同期消息將《AKB48 ネ申テレビ》宣傳為CSファミリー劇場節目，公布預定於7月13日起逢星期日25:00–25:30播出、全12回。這是預定表，不是逐集實播紀錄。', source_ids: ['AKB15-S370','AKB15-S372'], event_date: '2008-05-14', known_since: '2008-05-14', date_precision: 'The announcement date is exact; the advertised premiere date is a scheduled broadcast date, not independently confirmed by a historic station log.', verification_status: 'verified_contemporary_programme_announcement; exact first-transmission date remains unconfirmed by station episode log', scope: '25:00 on Sunday means 01:00 on the following Monday. Do not infer actual reception, subscription, or nationwide availability.' },
  { id: 'AKB15-C363', claim: '同期報道描述節目以有吉弘行提出挑戰指令的真人紀錄綜藝形式，首集預告是一段由成員參與及其他成員監看的企劃；「ネ申」在チケットぴあ報道中被解作網絡用語「すごい」。', source_ids: ['AKB15-S370','AKB15-S371'], event_date: '2008-05-21', known_since: '2008-05-22', date_precision: 'Production announcement and contemporary preview; this paraphrases programme framing, not members’ private personalities.', verification_status: 'verified_contemporary_press_programme_description', scope: 'The format is the programme’s public framing. It must not become an inference about real private character.' },
  { id: 'AKB15-C364', claim: 'チケットぴあ的同期首集預覽列大堀恵、佐藤由加理、野呂佳代、川崎希、浦野一美為企劃參加者，並列大島麻衣、前田敦子、峯岸みなみ為監看成員；Cinema Today獨立報道當中一部分及訪問前田、佐藤、野呂。', source_ids: ['AKB15-S371','AKB15-S373'], event_date: '2008-06', known_since: '2008-05-22', date_precision: 'Names come from pre-broadcast contemporary previews; no station episode cast archive was found. The episode theme is later confirmed in a DVD release report.', verification_status: 'verified_contemporary_preview_named_cast; episode-specific archived roster not found', scope: 'Use these names only for the advertised first-episode topic; no other episode appearances, personal feelings, or universal fan response are implied.' },
  { id: 'AKB15-C365', claim: '2008年5月21日《AKB48 ネ申テレビ》製作發表在AKB48劇場舉行；同期活動報道列出20名出席的AKB48成員。', source_ids: ['AKB15-S371','AKB15-S372'], event_date: '2008-05-21', known_since: '2008-05-22', date_precision: 'Exact date and member names are stated in contemporaneous reports; individual attendance is limited to this press event.', verification_status: 'verified_contemporary_press_event_and_named_attendees', scope: 'The twenty are not the complete group roster or a series-wide cast.' },
  { id: 'AKB15-C366', claim: 'ファミリー劇場現行節目館藏列《AKB48 ネ申テレビ》製作年2008、全12話；2009年DVD發售報道亦稱已播出的12話收錄其中，並提到首集合コン企劃。', source_ids: ['AKB15-S374','AKB15-S375'], event_date: '2008', known_since: '2009-03-13', date_precision: 'The official catalogue confirms year and episode count; the later DVD report confirms a completed broadcast collection. Neither supplies a station log confirming the scheduled July 13 first transmission.', verification_status: 'verified_official_catalogue_and_contemporary_DVD_release_report', scope: 'Current catalogue does not establish 2008 service coverage, exact airing dates, or every episode member.' },
  { id: 'AKB15-C367', claim: 'AKB48 Official Blog於2008-09-26公布翌日在神戸芦屋、高槻、八尾三個J:COM SHOP場地舉行節目宣傳活動，預定由大島優子、佐藤由加理、野呂佳代、前田敦子出席；公告註明沒有簽名／攝影會及可能更改成員。', source_ids: ['AKB15-S376'], event_date: '2008-09-27', known_since: '2008-09-26', date_precision: 'The route and roster are an official one-day-ahead schedule; completion and admission rules are not established.', verification_status: 'verified_official_scheduled_promotion_itinerary_only', scope: 'Do not infer actual attendance, free entry, capacity, or an individual fan meeting.' },
  { id: 'AKB15-C368', claim: '製作發表報道介紹節目標題的「ネ申」為網絡流行語的「すごい」用法。', source_ids: ['AKB15-S371'], event_date: '2008-05-21', known_since: '2008-05-22', date_precision: 'This is an attributed contemporary media explanation of the title, not a claim that all fans used the word in one way.', verification_status: 'verified_attributed_contemporary_explanation', scope: 'Treat as programme title framing, not a universal fan-community definition.' },
  { id: 'AKB15-C369', claim: 'AKB48 Official Blog的2008-08-14公告稱Team B成員菊地彩香於同日終止成員身份；研究只保存官方狀態及生效日，不推測公告未記載的私人情節。', source_ids: ['AKB15-S377'], event_date: '2008-08-14', known_since: '2008-08-14', date_precision: 'Official notice names the member and effective date exactly.', verification_status: 'verified_official_membership_end_date', scope: 'Never turn the notice’s unspecified background into a playable scandal or infer private guilt.' },
  { id: 'AKB15-C370', claim: 'AKB48 Official Blog於2009-01-18稱曾於2008年離開的菊地通過後來的 audition，成為研究生候選；公告沒有給出新的正式加入日期。', source_ids: ['AKB15-S378','AKB15-S377'], event_date: '2009-01-18', known_since: '2009-01-18', date_precision: 'The audition notice is timestamped; it deliberately does not establish a renewed formal membership start date.', verification_status: 'verified_official_audition_candidate_notice; new formal accession date unknown', scope: 'This official statement is the cross-reference between source-era spelling 菊地彩香 and the later canonical display name 菊地あやか. Keep the possible 3期 and later 7期 paths under one identity without inventing a continuous interval.' },
];

const stagedPath = resolve(root, chronology, 'staged-members.json');
const staged = read(`${chronology}/staged-members.json`);
const discoveriesPath = `${milestones}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const stagedByName = new Map(staged.map((x) => [x.name_ja, x]));
const discoveryByName = new Map(discoveries.map((x) => [x.name_ja, x]));
const resolutionPath = `${chronology}/identity-resolutions.json`;
const resolutionDoc = read(resolutionPath);
const kikuchiDiscovery = discoveryByName.get('菊地彩香');
const kikuchiStaged = stagedByName.get('菊地あやか');
if (!kikuchiDiscovery || !kikuchiStaged) throw new Error('Expected source-era and canonical 菊地 identity rows before reconciliation');
const resolution = { id: 'IR-AKAYAKA-01', source_member_id: kikuchiDiscovery.id, canonical_member_id: kikuchiStaged.id, name_ja: '菊地彩香', canonical_name_ja: '菊地あやか', cohort_label: '3期', source_ids: ['AKB15-S371','AKB15-S372','AKB15-S377','AKB15-S378'], basis: 'The official 2008 status notice names Team B member 菊地彩香 and ends her first membership on 2008-08-14. The official 2009 audition notice explicitly refers back to that 2008 AKB48/agency termination and says the same person passed a later audition as a research-student candidate. The staged 7期 row uses the later official display spelling 菊地あやか; preserve the earlier 3期 source name as a source-era alias and do not infer continuous membership or a formal re-entry date.', status: 'resolved_same_person_across_source_era_name_and_separate_membership_periods; later formal accession date remains unknown' };
resolutionDoc.resolutions = upsert(resolutionDoc.resolutions, [resolution]);
write(resolutionPath, resolutionDoc);
kikuchiDiscovery.cohort = '3期';
kikuchiDiscovery.membership_years_verified = [...new Set([...(kikuchiDiscovery.membership_years_verified ?? []), 2008])].sort((a,b)=>a-b);
kikuchiDiscovery.membership_intervals_verified = unique([...(kikuchiDiscovery.membership_intervals_verified ?? []), {
  valid_from: null, valid_to: '2008-08-14', activity_presence_at: null,
  interval_type: 'first membership period end effective date, as stated in official group notice; formal accession date remains unknown',
  source_ids: ['AKB15-S377'], verification_status: 'verified_official_3rd-generation-era membership termination effective 2008-08-14; no continuous later membership inferred'
}]);
kikuchiDiscovery.source_ids = [...new Set([...(kikuchiDiscovery.source_ids ?? []), 'AKB15-S377','AKB15-S378'])];
kikuchiDiscovery.verification_status += '; official notice verifies first-period end on 2008-08-14; a 2009 official notice verifies a subsequent research-student audition-candidate status only';
kikuchiDiscovery.next_action = 'Keep the 3期 source-era identity alias under canonical 菊地あやか; verify the separate later 7期 accession/return effective date from a direct dated source before filling it.';
write(discoveriesPath, discoveries);
const canonicalKikuchi = stagedByName.get('菊地あやか');
canonicalKikuchi.source_ids = [...new Set([...(canonicalKikuchi.source_ids ?? []), 'AKB15-S377','AKB15-S378'])];
canonicalKikuchi.identity_review_status = 'shared canonical identity with 3期 source-era alias 菊地彩香; exact later accession/return interval remains not researched';
write(stagedPath, staged);

const memberNames = [
  '前田敦子','高橋みなみ','板野友美','峯岸みなみ','佐藤由加理','中西里菜','藤江れいな',
  '河西智美','秋元才加','大堀恵','小野恵令奈','奥真奈美','小林香菜','佐藤夏希','野呂佳代','宮澤佐江',
  '渡辺麻友','柏木由紀','多田愛佳','菊地彩香'
];
const seriesParticipants = ['大堀恵','佐藤由加理','野呂佳代','川崎希','浦野一美','大島麻衣','前田敦子','峯岸みなみ'];
const scheduledPromo = ['大島優子','佐藤由加理','野呂佳代','前田敦子'];
const canonicalIdForName = (name) => {
  if (name === '菊地彩香') return kikuchiStaged.id;
  return stagedByName.get(name)?.id ?? discoveryByName.get(name)?.id ?? null;
};
const generationFor = (name) => {
  if (name === '菊地彩香') return 3;
  const person = stagedByName.get(name) ?? discoveryByName.get(name);
  return Number((person?.cohort ?? '').match(/^(\d+)/)?.[0] ?? 0) || null;
};
const cohortFor = (name) => name === '菊地彩香' ? '3期' : (stagedByName.get(name) ?? discoveryByName.get(name))?.cohort ?? null;
for (const name of [...new Set([...memberNames, ...seriesParticipants])]) {
  const id = canonicalIdForName(name);
  if (!id) throw new Error('No canonical/source-discovery identity for named member ' + name);
  const target = name === '菊地彩香' ? kikuchiDiscovery : (stagedByName.get(name) ?? discoveryByName.get(name));
  target.source_ids = [...new Set([...(target.source_ids ?? []), 'AKB15-S371','AKB15-S372', ...(seriesParticipants.includes(name) ? ['AKB15-S373'] : [])])];
  target.membership_years_verified = [...new Set([...(target.membership_years_verified ?? []), 2008])].sort((a,b)=>a-b);
  const presence = name === '菊地彩香'
    ? { valid_from: null, valid_to: null, activity_presence_at: '2008-05-21', interval_type: 'named attendance at the ネ申テレビ production press conference; exact public event date', source_ids: ['AKB15-S371','AKB15-S372'], verification_status: 'verified_contemporary_press_named_attendee; first-period end separately verified as 2008-08-14' }
    : { valid_from: null, valid_to: null, activity_presence_at: '2008-05-21', interval_type: 'named attendance at the ネ申テレビ production press conference; exact public event date', source_ids: ['AKB15-S371','AKB15-S372'], verification_status: 'verified_contemporary_press_named_attendee; this event presence does not establish full-year membership or series-wide cast' };
  target.membership_intervals_verified = unique([...(target.membership_intervals_verified ?? []), presence]);
  for (const path of target.cohort_memberships ?? []) {
    path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S371','AKB15-S372'])];
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2008])].sort((a,b)=>a-b);
    path.membership_intervals_verified = unique([...(path.membership_intervals_verified ?? []), presence]);
  }
}
for (const name of seriesParticipants) {
  const target = stagedByName.get(name) ?? discoveryByName.get(name);
  const presence = { valid_from: null, valid_to: null, activity_presence_at: '2008-06', interval_type: 'named participant or monitor in the upcoming first-episode preview; recording date unspecified', source_ids: ['AKB15-S371','AKB15-S373'], verification_status: 'verified_contemporary_episode-preview involvement; exact recording/transmission cast not independently archived' };
  target.membership_intervals_verified = unique([...(target.membership_intervals_verified ?? []), presence]);
  for (const path of target.cohort_memberships ?? []) path.membership_intervals_verified = unique([...(path.membership_intervals_verified ?? []), presence]);
}
write(stagedPath, staged);
write(discoveriesPath, discoveries);

const people = new Map([...staged, ...discoveries].map((x) => [x.name_ja, x]));
const idOf = (name) => canonicalIdForName(name);
const milestonesPath = `${milestones}/events.json`;
const eventRows = read(milestonesPath);
const pajamaEvent = eventRows.find((x) => x.id === 'akb-2008-team-b-pajama-drive-first-original-stage');
if (pajamaEvent) {
  pajamaEvent.member_ids = pajamaEvent.member_ids.map((id) => id === kikuchiDiscovery.id ? kikuchiStaged.id : id);
  pajamaEvent.scope_note = 'Team B first original stage「パジャマドライブ」opened on 2008-03-01. Count one shared stage-opening topic for the named performers in the contemporary report; do not count individual songs, infer the six unnamed trainees, extend the 16-member line-up to other dates, or treat one observed ticket process as a universal rule. 菊地彩香 is resolved to the canonical 菊地あやか identity from official 2008/2009 notices; 佐伯美香 remains unresolved.';
}
const groupEvents = [
  { id: 'akb-2008-nemousu-production-announcement', generation: null, member_ids: memberNames.map(idOf), member_names_ja: memberNames, event_date: '2008-05-21', known_since: '2008-05-22', kind: 'tv_programme_production_press_event', source_ids: ['AKB15-S371','AKB15-S372'], claim_ids: ['AKB15-C363','AKB15-C365','AKB15-C368'], verification_status: 'verified_contemporary_press_event; exactly twenty named conference attendees, not full roster', actual_attendance: 'twenty members named in contemporaneous press reports', playability: 'research_only; player may hear about a local AKB48 programme at school, work or through media and choose to investigate, while the public event itself was an industry press conference', scope_note: 'The 20 names are date-specific conference attendees only; they are not the whole AKB48 membership or the programme’s episode roster.' },
  { id: 'akb-2008-nemousu-first-episode-launch', generation: null, member_ids: seriesParticipants.map(idOf), member_names_ja: seriesParticipants, event_date: '2008-07-13', known_since: '2008-05-22', kind: 'cs_variety_programme_announced_first_episode', source_ids: ['AKB15-S370','AKB15-S371','AKB15-S373','AKB15-S374','AKB15-S375'], claim_ids: ['AKB15-C362','AKB15-C363','AKB15-C364','AKB15-C366'], verification_status: 'scheduled start announced contemporaneously; 2009 DVD confirms all twelve episodes and first gōkon segment reached broadcast collection; official station log confirming exact July 13 transmission not located', actual_attendance: 'not applicable to player; no viewing assumed', playability: 'research_only; access depends on the character household’s CS/cable subscription and equipment where such service is verified, the late hour, location, school/work/family schedule, or later mediated access; regional carriage is unknown', scope_note: '25:00 on Sunday is 01:00 on Monday. Keep the July 13 date as the advertised schedule. First episode named participants come from contemporary previews, not an episode cast archive.' },
  { id: 'akb-2008-nemousu-kansai-promotion-route', generation: null, member_ids: scheduledPromo.map(idOf), member_names_ja: scheduledPromo, event_date: '2008-09-27', known_since: '2008-09-26', kind: 'official_announced_kansai_programme_promotion_route', source_ids: ['AKB15-S376'], claim_ids: ['AKB15-C367'], verification_status: 'official next-day event itinerary; planned members and venue/time listed; actual completion remains unknown', actual_attendance: 'not confirmed by the announcement', playability: 'research_only; players in Kobe Ashiya, Takatsuki or Yao may notice the announcement and compare venue travel, shift/school timing and household duties; entry terms and actual appearance are unknown', scope_note: 'The official notice explicitly excludes signing and photography and allows member changes. It does not establish free admission, capacity, or a guarantee that any individual player gets in.' },
  { id: 'akb-2008-kikuchi-first-membership-end', generation: 3, member_ids: [kikuchiStaged.id], member_names_ja: ['菊地彩香'], event_date: '2008-08-14', known_since: '2008-08-14', kind: 'official_member_status_end_effective_date', source_ids: ['AKB15-S377'], claim_ids: ['AKB15-C369'], verification_status: 'verified_official_effective_date; sensitive background omitted', actual_attendance: 'not applicable', playability: 'research_only; neutral archival transition only; no scandal spectacle', scope_note: 'Source-era name 菊地彩香 is linked to canonical display name 菊地あやか by the later official notice referring to the prior termination; no speculation about private circumstances.' },
  { id: 'akb-2009-kikuchi-reaudition-candidate-notice', generation: 3, member_ids: [kikuchiStaged.id], member_names_ja: ['菊地'], event_date: '2009-01-18', known_since: '2009-01-18', kind: 'official_reaudition_research_student_candidate_notice', source_ids: ['AKB15-S378','AKB15-S377'], claim_ids: ['AKB15-C370'], verification_status: 'official notice says research-student candidate passed audition; formal renewed membership date not given', actual_attendance: 'not applicable', playability: 'research_only; neutral career chronology, no audience reaction invented', scope_note: 'Do not count the candidate notice as a formal membership start or infer a continuous interval after the 2008 end date.' },
];
write(milestonesPath, upsert(eventRows, groupEvents));

const memberEventsPath = `${milestones}/member-events.json`;
const memberRows = read(memberEventsPath);
const kikuchiStageCandidate = memberRows.find((x) => x.id === 'akb15-member-pajama-drive-opening-g3-kikuchi-ayaka');
if (kikuchiStageCandidate) {
  kikuchiStageCandidate.member_id = kikuchiStaged.id;
  kikuchiStageCandidate.generation = 3;
  kikuchiStageCandidate.cohort = '3期';
  kikuchiStageCandidate.member_year_counted = true;
  kikuchiStageCandidate.verification_status = 'contemporaneous named witness verifies 2008-03-01 stage presence; 2008/2009 official status notices resolve source-era 菊地彩香 to canonical 菊地あやか; this proves one date only, not a continuous interval';
  kikuchiStageCandidate.scope_note = 'Identity is now source-resolved across the 3期/7期 paths, but only the named 2008-03-01 performance is counted. No formal accession date, subsequent continuous interval, or full-stage-period roster is inferred.';
}
const createCandidate = (name, topic, date, sourceIds, claimIds, status, counted, precision, note) => ({
  id: `akb15-member-2008-${topic}-${idOf(name).slice(-12)}`,
  generation: generationFor(name), cohort: cohortFor(name), member_id: idOf(name), member_name_ja: name,
  event_date: date, announcement_date: topic === 'jcom-kansai-scheduled' ? '2008-09-26' : null,
  known_since: topic === 'jcom-kansai-scheduled' ? '2008-09-26' : '2008-05-22',
  kind: topic === 'production-press-event' ? 'named_tv_programme_production_press_attendee'
    : topic === 'first-episode-preview' ? 'contemporary_preview_named_first_episode_participant_or_monitor'
      : 'officially_scheduled_kansai_programme_promotion_appearance',
  topic_group: `akb_2008_nemousu_${topic}`, related_event_id: topic === 'production-press-event' ? groupEvents[0].id : topic === 'first-episode-preview' ? groupEvents[1].id : groupEvents[2].id,
  related_event_ids: [topic === 'production-press-event' ? groupEvents[0].id : topic === 'first-episode-preview' ? groupEvents[1].id : groupEvents[2].id],
  source_ids: sourceIds, claim_ids: claimIds, verification_status: status,
  content_sensitivity: 'public_programme_or_press_event_metadata', member_year_counted: counted,
  research_target_tier: 'generation_1_to_7_5_topics', playability: 'research_only; player access/attention/attendance is never assumed',
  date_precision: precision, scope_note: note,
});
const newCandidates = [];
for (const name of memberNames) newCandidates.push(createCandidate(name, 'production-press-event', '2008-05-21', ['AKB15-S371','AKB15-S372'], ['AKB15-C365'], 'named attendee in contemporaneous conference reports; date-specific public appearance only', true, 'Exact event date 2008-05-21; report published May 22 and May 24.', 'A conference appearance is one member topic. It does not establish a full membership interval, series-wide cast, or the member’s private views.'));
for (const name of seriesParticipants) newCandidates.push(createCandidate(name, 'first-episode-preview', '2008-07-13', ['AKB15-S371','AKB15-S373','AKB15-S375'], ['AKB15-C362','AKB15-C364','AKB15-C366'], 'named in contemporaneous preview of the first-episode participant/monitor group; actual first transmission date not independently archived', true, '2008-07-13 is the advertised start date; recording date is unspecified and the DVD report later confirms the segment was broadcast.', 'Only the first-episode topic is counted. Five participants and three monitors are preview-reported; do not imply further episodes or real private relationship behaviour.'));
for (const name of scheduledPromo) newCandidates.push(createCandidate(name, 'jcom-kansai-scheduled', '2008-09-27', ['AKB15-S376'], ['AKB15-C367'], 'official notice names this member on a proposed next-day route; event completion and substitutions not verified', false, 'Exact scheduled date and three venue times appear in the Sep 26 notice; participation is not counted until completion is verified.', 'Preserve this as an announced opportunity only; no admission, attendance, free-entry, or interaction outcome is inferred.'));
write(memberEventsPath, upsert(memberRows, newCandidates));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRows = [
  { id: 'H45', subject: '2008《AKB48 ネ申テレビ》製作發布、首集預告、播出後續及關西宣傳路線', year_range: '2008–2009', claim_ids: claims.slice(0, 7).map((x) => x.id), research_status: 'verified contemporaneous announcements, preview, official itinerary and later programme catalogue/DVD evidence; exact first transmission and regional carriage remain unknown', runtime_status: 'gap', runtime_verified: false, acceptance_contract: '以同期新聞核CSファミリー劇場節目預告、日曜25:00–25:30、12回與5月21日20名製作發表出席者；以同期首集預告列五位企劃參加者及三位監看者；以節目持有人目錄核製作年2008／全12話，以2009 DVD新聞核12回與首集合コン片段已收錄。7月13日只作公告預定日，沒有找到逐集官網實播表。9月27日三個關西宣傳場地只作官方預告，實際完成、入場規則、容量未知；四名成員行程候選不計人年事件。CS地區訊號／設備／訂閱歷史不作全國假設。生活故事可按所在地媒體可達性、家庭訂閱、翌日上學上班、輪班與交通形成收看／錯過／延期／後來看DVD分支；只屬研究草稿，未整合runtime/browser/舊檔replay。', evidence: ['data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json','docs/research/akb-2008-nemousu-tv-encounters.md'], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'A contemporary schedule is not proof of exact transmission or reception. The Kansai route is announced, not confirmed completed.' },
  { id: 'H46', subject: '菊地彩香／菊地あやか同一身份及分段履歷連結', year_range: '2008–2009', claim_ids: claims.slice(7).map((x) => x.id), research_status: 'official 2008 termination and 2009 audition-candidate notice verified; later formal accession date and full 7期 interval remain unknown', runtime_status: 'gap', runtime_verified: false, acceptance_contract: '只保存官方2008-08-14第一段身份終點與2009-01-18研究生候選 audition 公告；兩份官方公告明確指向同一個曾離開及再次受審的人，將來源期稱呼菊地彩香掛到現canonical名字菊地あやか，保留AKB48 3期及後來7期兩條履歷。不得把候選合格當正式加入日，也不補連續在籍區間。私隱／爭議背景不做遊戲事件或戲劇化，不改舊存檔；research-only。', evidence: ['data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-member-chronology/identity-resolutions.json','data/research/2026-10-25-member-chronology/staged-members.json','data/research/2026-10-25-akb-milestones/member-discoveries.json','docs/research/akb-kikuchi-identity-interval-reconciliation.md'], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'Person identity is resolved; date of the later formal membership start remains not researched.' },
];
matrix.rows = [...matrix.rows.filter((x) => !['H45','H46'].includes(x.id)), ...matrixRows];
matrix.counts = { checks: matrix.rows.length, fully_verified_contracts: matrix.rows.filter((x) => x.runtime_status === 'fully_verified').length, partial_mechanism: matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length, gap: matrix.rows.filter((x) => x.runtime_status === 'gap').length, reference_study_only: matrix.rows.filter((x) => x.runtime_status === 'not_applicable_reference_study').length };
write(matrixPath, matrix);

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: newCandidates.length, counted_member_event_candidates: newCandidates.filter((x) => x.member_year_counted).length, scheduled_not_counted: newCandidates.filter((x) => !x.member_year_counted).length, aliases: resolutionDoc.resolutions.length, canonical_kikuchi_id: kikuchiStaged.id, matrix_counts: matrix.counts }, null, 2));
