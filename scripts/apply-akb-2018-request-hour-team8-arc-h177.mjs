import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const ids = { sOfficial2018: 'AKB15-S922', sOricon2018: 'AKB15-S923', sOricon2019: 'AKB15-S924', sOfficial2019: 'AKB15-S925', cRules: 'AKB15-C923', c2018: 'AKB15-C924', cArc: 'AKB15-C925', c2019: 'AKB15-C926' };
const event2018Id = 'akb-2018-group-request-hour-final-results-team8-second-place';
const event2019Id = 'akb-2019-request-hour-team8-first-place';
const topic2018 = 'team8_2018_request_hour_second_place_public_result';
const topic2019 = 'team8_2019_request_hour_first_place_public_result';
const event2017Id = 'akb-2017-team8-request-hour-rank-and-anniversary-announcement';
const sourceRows = [
  {
    id: ids.sOfficial2018,
    title: 'AKB48公式 REQUEST HOUR 2018：活動概要及投票權路徑',
    url: 'https://www.akb48.co.jp/lp/request_hour/2018/about.html',
    published_at: null,
    publication_date_status: 'Official event page; no separate publication timestamp exposed. The overview states the 2018 event dates and the 2017-11-21 through 2017-12-11 voting window. The page header contains an inconsistent 2018.11.21 date; retain the explicit overview window and contemporaneous result reporting instead.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_event_format_voting_routes_and_schedule_directly_opened',
    observed_via: 'Opened the official 2018 Request Hour overview. It defines the event as live performances of the top 100 requested AKB Group songs, gives Jan 19–20, 2018 at TOKYO DOME CITY HALL, lists a planned eligible catalogue and 22 named voting-right routes, and states the explicit voting window as 2017-11-21 10:00 through 2017-12-11 15:00. It warns routes may be added/changed and eligibility/device details must be checked with the relevant service. Mail services grant one ballot per account regardless of monthly course; AKB48 Group Revival subscription is also listed as one ballot. The page header separately shows a conflicting 2018.11.21 start date; do not silently use it.',
    content_sensitivity: 'public event rules and schedules; individual access, payment, eligibility and player actions unknown',
    rights_status: 'metadata_and_limited_paraphrase_only; no page artwork or full text mirrored',
    claims: [ids.cRules],
  },
  {
    id: ids.sOricon2018,
    title: 'ORICON NEWS：Request Hour 2018 最終公演與第25至1位結果',
    url: 'https://www.oricon.co.jp/news/2104387/full/',
    published_at: '2018-01-20',
    publication_date_status: 'Contemporaneous report dated 2018-01-20 21:27.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporary_media_live_result_report',
    observed_via: 'Opened the contemporaneous final-show report. It says the event ran Jan 19–20 across four performances, reports 1,078 target songs, and covers the final Jan 20 show ranking songs 25–1. It records NGT48 “世界はどこまで青空なのか？” at #1 and Team 8 “47の素敵な街へ” at #2, the latter its second consecutive second-place result. It attributes a public result-stage remark to Ibaraki representative 岡部麟 and says 早坂つむぎ was absent due to ill health. This is media reporting; it does not establish every member’s presence, any player’s access, voting, sentiment, or attendance.',
    content_sensitivity: 'public results and reported stage remarks; no private feelings inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no article text, lyrics or photos mirrored',
    claims: [ids.c2018],
  },
  {
    id: ids.sOricon2019,
    title: 'ORICON NEWS：Team 8「47の素敵な街へ」於2019 Request Hour 首次第1位及歷屆排名回顧',
    url: 'https://www.oricon.co.jp/news/2127839/full/',
    published_at: '2019-01-19',
    publication_date_status: 'Contemporaneous report dated 2019-01-19 21:52.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporary_media_result_and_prior_year_rank_retrospective',
    observed_via: 'Opened the final-show report. It reports the 2019 first-place result and retrospectively lists the song at #11 in 2015, #3 in 2016, #2 in 2017 and #2 in 2018. It describes Team 8 supporters cheering and a performance with prefecture-name accessories; those observations are attributed to this report and are not treated as universal fan behavior.',
    content_sensitivity: 'public song rankings and media-described audience response; no population inference',
    rights_status: 'metadata_and_limited_paraphrase_only; no article text, lyrics or photos mirrored',
    claims: [ids.cArc],
  },
  {
    id: ids.sOfficial2019,
    title: 'AKB48 Team 8官方：〈47の素敵な街へ〉於Request Hour 2019奪第1位及中野郁海公開留言',
    url: 'https://www.akb48team8.jp/news/list/20190121-106553539731969.php',
    published_at: '2019-01-21',
    publication_date_status: 'Official Team 8 report dated 2019-01-21; directly opened.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_result_and_attributed_member_stage_comment_directly_opened',
    observed_via: 'The official Team 8 report confirms “47の素敵な街へ” won first place at the 2019 Request Hour and had placed second in 2017 and 2018. It attributes an on-stage comment to 中野郁海 reflecting on four consecutive top-three placements, thanking voters, and looking ahead to future members joining the song. Paraphrase only; do not turn this into a remark to an individual player or a private promise.',
    content_sensitivity: 'public result and attributed member stage comment; no personal fan relationship inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no article text or images mirrored',
    claims: [ids.c2019],
  },
];

function upsert(rows, row, key, label) {
  const matches = rows.map((item, index) => ({ item, index })).filter(({ item }) => item[key] === row[key]);
  if (matches.length > 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
  if (!matches.length) rows.push(row);
  else rows[matches[0].index] = row;
}
function unique(values) { return [...new Set(values)]; }
for (const source of sourceRows) upsert(sources, source, 'id', 'source');

const claimRows = [
  {
    id: ids.cRules,
    claim: 'AKB48官方REQUEST HOUR 2018概要將活動定義為由團體歌曲投票選出前100位並於現場演出，列明2018-01-19至20在TOKYO DOME CITY HALL舉辦；概覽正文列投票期為2017-11-21 10:00至12-11 15:00，並列22種投票權來源。頁首另顯示2018-11-21開始，與活動日及正文投票窗矛盾，故保留為頁面日期疑點，採正文日期並以同期結果報導交叉核對。官方亦註明路徑可能增加／變更、細節須向各服務確認；Mail每帳號一票、REVIVAL訂閱亦列一票。列出途徑不代表任何玩家、海外居民或每種會員必然符合資格，也不代表22票。',
    source_ids: [ids.sOfficial2018], event_date: '2017-11-21/2018-01-20', known_since: '2017-11-21',
    date_precision: 'Official overview has an internal header date conflict; explicit overview voting window and event schedule used, with contemporaneous result report corroboration.',
    verification_status: 'verified_official_event_overview_with_header_date_conflict_and_bounded_voting_routes',
    claim_type: 'REQUEST_HOUR_2018_FORMAT_VOTING_WINDOW_AND_ROUTE_OPTIONS', module: 'GROUP_EVENTS_AND_ACCESS_RULES', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Song-level vote and service routes are not member-vote counts or universal foreign-access proof. No route price, player eligibility, fan count, attendance, or voting action inferred.',
  },
  {
    id: ids.c2018,
    claim: 'ORICON同期報導記錄AKB48 Group Request Hour 2018於1月19至20日舉行四場演出，該年対象曲1,078首；1月20日最終場公布25至1位，NGT48「世界はどこまで青空なのか？」獲第1，Team 8「47の素敵な街へ」連續第二年獲第2。報導記載岡部麟就名次、投票支持及早坂つむぎ因身體不適缺席作公開發言。報導所述反應只代表該媒體記錄的現場片段，不代表所有成員／粉絲，也不能推定玩家投票、到場或看到直播。',
    source_ids: [ids.sOricon2018], event_date: '2018-01-20', known_since: '2018-01-20',
    date_precision: 'Contemporaneous final-performance report dated 2018-01-20; four-show event ran Jan 19–20.',
    verification_status: 'verified_contemporaneous_media_final_ranks_and_attributed_public_comment',
    claim_type: 'REQUEST_HOUR_2018_TOP_RESULT_AND_TEAM8_SECOND_PLACE', module: 'GROUP_EVENTS_AND_PUBLIC_MEMBER_CONTEXT', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Use one shared song-result topic. A named public stage comment can be presented as an optional source-attributed detail, never as a player-specific interaction.',
  },
  {
    id: ids.cArc,
    claim: 'ORICON於2019-01-19報導Team 8歌曲「47の素敵な街へ」在Request Hour 2019獲第1，並回顧該曲2015年第11、2016年第3、2017與2018連續第2；當年首次登頂可形成跨年回響題材，但排名是歌曲投票結果，不證明某位玩家曾投票、購買CD或追蹤每屆，也不代表所有Team 8成員／粉絲有相同感受。',
    source_ids: [ids.sOricon2019], event_date: '2019-01-19', known_since: '2019-01-19',
    date_precision: 'Contemporaneous 2019 final-show report with retrospective rank list.',
    verification_status: 'verified_contemporaneous_media_2019_result_and_prior_year_rank_summary',
    claim_type: 'TEAM8_47_STREET_REQUEST_HOUR_MULTIYEAR_RANK_ARC', module: 'GROUP_EVENTS_AND_DELAYED_MEMORY', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Earlier ranks are attributed to ORICON retrospective and cross-checked against the 2017 official Team 8 result and 2018 contemporaneous report.',
  },
  {
    id: ids.c2019,
    claim: 'AKB48 Team 8官方2019-01-21回顧確認「47の素敵な街へ」於Request Hour 2019獲第1，並記錄2017及2018連續第2；官方文章歸因中野郁海一段台上回應，內容包括感謝支持者、回看連續四年進入前三及期待未來成員也能同台。這是公開場合的來源歸因發言，並非成員對玩家的私人訊息；不推出粉絲群體普遍反應。',
    source_ids: [ids.sOfficial2019], event_date: '2019-01-19', known_since: '2019-01-21',
    date_precision: 'Official retrospective dated 2019-01-21, covering the final show on 2019-01-19.',
    verification_status: 'verified_official_result_and_attributed_member_public_comment',
    claim_type: 'TEAM8_REQUEST_HOUR_FIRST_WIN_AND_NAKANO_PUBLIC_COMMENT', module: 'GROUP_EVENTS_AND_PUBLIC_MEMBER_CONTEXT', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Paraphrased public comment; no verbatim quotation or player-directed reaction.',
  },
];
for (const claim of claimRows) upsert(claims, claim, 'id', 'claim');

const okabe = stagedMembers.find((member) => member.name_ja === '岡部麟');
const nakano = stagedMembers.find((member) => member.name_ja === '中野郁海');
if (!okabe || !nakano) throw new Error('H177 requires existing canonical Team 8 identities for 岡部麟 and 中野郁海');
for (const member of [okabe, nakano]) {
  if (member.cohort !== 'チーム8' && !(member.cohort_labels ?? []).includes('チーム8')) throw new Error(`Expected Team 8 canonical cohort path for ${member.name_ja}`);
}

const event2018 = {
  id: event2018Id, generation: null, playability: 'research_only',
  group_relation: '歌曲投票將一整首作品推上排名，最後一場才揭曉25至1位。Team 8的「47の素敵な街へ」連續第二年取得第2；NGT48的「世界はどこまで青空なのか？」獲第1。四場活動及投票截止把長期支持、歌曲選擇、時間、服務資格與赴東京行程分開，結果不等同個人推し排名。',
  member_ids: [okabe.id], member_names_ja: ['岡部麟'], scheduled_member_ids: [], scheduled_member_names_ja: [],
  event_date: '2018-01-20', known_since: '2018-01-20', kind: 'group_request_hour_song_vote_final_results_and_team8_second_place',
  source_ids: [ids.sOfficial2018, ids.sOricon2018], claim_ids: [ids.cRules, ids.c2018],
  verification_status: 'Official event overview provides the stated voting window and route list with an explicit header-date discrepancy; ORICON contemporaneously reports the Jan 20 final ranks and Okabe Rin public comment.',
  actual_attendance: 'The final show is reported live at TOKYO DOME CITY HALL. Okabe Rin is named in a reported public result-stage comment; do not infer a complete Team 8 cast, or any player attendance, voting, subscription, purchase, viewing, or travel.',
  scope_note: 'The 2018 group event has four performances across Jan 19–20; the #2 result is reported in the Jan 20 final show. The official overview says top 100 requested songs and lists 22 ballot routes, subject to service rules; route list is not 22 votes or universal access. 1,078 catalogue count is attributed to ORICON. No ticket price, turnout, eligibility for a fictional player, or vote totals are inferred.',
  related_event_ids: [event2017Id, event2019Id],
};
const event2019Addition = {
  id: event2019Id, generation: null, playability: 'research_only',
  group_relation: 'Team 8的「47の素敵な街へ」於2017及2018連續第2，至2019 Request Hour終於獲第1。官方回顧記錄中野郁海就連續入前三、支持者投票和下一代成員一同演出的公開發言。這是歌的排名回響，不是玩家投入多少就能兌換的結果。',
  member_ids: [nakano.id], member_names_ja: ['中野郁海'], scheduled_member_ids: [], scheduled_member_names_ja: [],
  event_date: '2019-01-19', known_since: '2019-01-19', kind: 'group_request_hour_team8_song_first_place_and_public_reflection',
  source_ids: [ids.sOricon2019, ids.sOfficial2019], claim_ids: [ids.cArc, ids.c2019],
  verification_status: 'Contemporaneous ORICON result report and official Team 8 retrospective confirm first place and the 2017–2018 second-place sequence; public comment is attributed by official report.',
  actual_attendance: 'The sources report the final show and a public comment by 中野郁海; no player presence or behavior is established.',
  scope_note: 'Result arc is limited to song ranks. ORICON lists earlier #11 (2015) and #3 (2016), then #2 in 2017/2018, and #1 in 2019; this batch focuses the player story on 2017–2019. Stage remarks are paraphrased and are not personal interactions.',
  related_event_ids: [event2017Id, event2018Id],
};
upsert(events, event2018, 'id', 'event');
const obsoleteDuplicate2019Id = 'akb-2019-group-request-hour-team8-first-place';
const obsoleteDuplicateIndex = events.findIndex((event) => event.id === obsoleteDuplicate2019Id);
if (obsoleteDuplicateIndex !== -1) {
  const duplicate = events[obsoleteDuplicateIndex];
  if (!(duplicate.source_ids ?? []).every((id) => [ids.sOricon2019, ids.sOfficial2019].includes(id)) ||
      !(duplicate.claim_ids ?? []).every((id) => [ids.cArc, ids.c2019].includes(id))) {
    throw new Error('Refusing to remove unexpected non-H177 event while reconciling the duplicate 2019 Request Hour row');
  }
  events.splice(obsoleteDuplicateIndex, 1);
}
const prior2019 = events.find((event) => event.id === event2019Id);
if (!prior2019) throw new Error('H177 expected the existing 2019 Request Hour result event to enrich, not duplicate');
const appendOnce = (base, addition, marker) => (base ?? '').includes(marker) ? base : `${base ?? ''}${base ? ' ' : ''}${addition}`;
const event2019 = {
  ...prior2019,
  group_relation: appendOnce(prior2019.group_relation, event2019Addition.group_relation, '2017及2018連續第2'),
  member_ids: unique([...(prior2019.member_ids ?? []), nakano.id]),
  member_names_ja: unique([...(prior2019.member_names_ja ?? []), '中野郁海']),
  source_ids: unique([...(prior2019.source_ids ?? []), ...event2019Addition.source_ids]),
  claim_ids: unique([...(prior2019.claim_ids ?? []), ...event2019Addition.claim_ids]),
  verification_status: appendOnce(prior2019.verification_status, event2019Addition.verification_status, '2017–2018 second-place sequence'),
  actual_attendance: appendOnce(prior2019.actual_attendance, event2019Addition.actual_attendance, 'The sources report the final show and a public comment by 中野郁海'),
  scope_note: appendOnce(prior2019.scope_note, event2019Addition.scope_note, 'ORICON lists earlier #11 (2015)'),
  related_event_ids: unique([...(prior2019.related_event_ids ?? []), event2017Id, event2018Id]),
};
upsert(events, event2019, 'id', 'event');
const prior2017 = events.find((event) => event.id === event2017Id);
if (!prior2017) throw new Error('H177 expected the already-ingested 2017 Team 8 Request Hour topic');
prior2017.related_event_ids = unique([...(prior2017.related_event_ids ?? []).filter((id) => id !== 'akb-2019-group-request-hour-team8-first-place'), event2018Id, event2019Id]);

function presenceSlice(member, name, date, sourceId, description) {
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: date,
    interval_type: 'dated public result-stage report / public comment; evidence for the date only, not a continuous membership interval',
    source_ids: [sourceId], verification_status: description,
    scope: 'A dated source-supported Team 8 public-activity slice only; not exact accession/departure, complete event attendance, or a player’s presence.',
  };
  member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((item) => !(item.activity_presence_at === date && (item.source_ids ?? []).includes(sourceId)));
  member.membership_intervals_verified.push(presence);
  member.membership_years_verified = unique([...(member.membership_years_verified ?? []), Number(date.slice(0, 4))]).sort((a, b) => a - b);
  member.source_ids = unique([...(member.source_ids ?? []), sourceId]);
  const canonicalCohort = member.cohort ?? member.cohort_labels?.find((label) => label === 'チーム8') ?? 'チーム8';
  const path = (member.cohort_memberships ?? []).find((item) => item.cohort_label === canonicalCohort);
  if (path) {
    path.membership_intervals_verified = (path.membership_intervals_verified ?? []).filter((item) => !(item.activity_presence_at === date && (item.source_ids ?? []).includes(sourceId)));
    path.membership_intervals_verified.push(presence);
    path.membership_years_verified = unique([...(path.membership_years_verified ?? []), Number(date.slice(0, 4))]).sort((a, b) => a - b);
    path.source_ids = unique([...(path.source_ids ?? []), sourceId]);
    const prior = Array.isArray(path.verification_status) ? path.verification_status : path.verification_status ? [path.verification_status] : [];
    path.verification_status = unique([...prior, `${name} has a dated ${date} public result/comment source slice; no continuous dates inferred`]);
  }
  const note = `H177 dated ${date} public-result topic only; no continuous membership interval inferred`;
  if (!(member.verification_status ?? '').includes(note)) member.verification_status = `${member.verification_status ?? ''}${member.verification_status ? '; ' : ''}${note}`;
}
presenceSlice(okabe, '岡部麟', '2018-01-20', ids.sOricon2018, 'ORICON reports 岡部麟’s public statement in the 2018 Request Hour final-result segment; date-specific Team 8 evidence only.');
presenceSlice(nakano, '中野郁海', '2019-01-19', ids.sOfficial2019, 'Official Team 8 report attributes a public result-stage comment to 中野郁海 after the 2019 final show; date-specific evidence only.');

const memberRows = [
  {
    id: `akb15-member-h177-request-hour-2018-${okabe.id.split(':')[1]}`, generation: null, cohort: 'チーム8', member_id: okabe.id, member_name_ja: '岡部麟',
    event_date: '2018-01-20', known_since: '2018-01-20', kind: 'team8_song_result_and_public_comment_at_request_hour_final', topic_group: topic2018,
    related_event_id: event2018Id, source_ids: [ids.sOricon2018], claim_ids: [ids.c2018],
    verification_status: 'Contemporaneous report identifies 岡部麟 as Ibaraki representative and attributes a public stage comment after the Team 8 song ranked second.',
    content_sensitivity: 'public stage context; no private feeling or individual fan relationship inferred', member_year_counted: true,
    research_target_tier: 'One distinct, shared Team 8 Request Hour result topic; annual research targets are non-mandatory.',
    participation_role: 'Named by the report in the public result-stage segment; do not infer all-show attendance or a private interaction.',
    playability: 'research_only; no player exposure, vote, purchase, travel or attendance inferred',
    date_precision: 'Contemporaneous report dated 2018-01-20.',
    scope_note: 'The song-level result is shared across the team; this member row preserves one explicitly reported public comment, not a separate reward or private member-to-player exchange.',
  },
  {
    id: `akb15-member-h177-request-hour-2019-${nakano.id.split(':')[1]}`, generation: null, cohort: 'チーム8', member_id: nakano.id, member_name_ja: '中野郁海',
    event_date: '2019-01-19', known_since: '2019-01-21', kind: 'team8_song_first_place_and_public_reflection_at_request_hour', topic_group: topic2019,
    related_event_id: event2019Id, source_ids: [ids.sOfficial2019], claim_ids: [ids.c2019],
    verification_status: 'Official Team 8 retrospective attributes a public result-stage comment to 中野郁海.',
    content_sensitivity: 'public stage context; no private feeling or individual fan relationship inferred', member_year_counted: true,
    research_target_tier: 'One distinct, shared Team 8 Request Hour result topic; annual research targets are non-mandatory.',
    participation_role: 'Publicly reflected on the result and future lineup in an attributed stage comment; no player-specific interaction implied.',
    playability: 'research_only; no player exposure, vote, purchase, travel or attendance inferred',
    date_precision: 'Official retrospective published 2019-01-21 about the 2019-01-19 final show.',
    scope_note: 'The song ranking and public comment are one shared result topic. This is not evidence that every Team 8 member expressed the same view or that any player voted.',
  },
];
for (const row of memberRows) upsert(memberEvents, row, 'id', 'member event');

const matrixRow = {
  id: 'H177', subject: '2018 Request Hour投票與Team 8〈47の素敵な街へ〉2017–2019排名回響', year_range: '2017–2019',
  claim_ids: [ids.cRules, ids.c2018, ids.cArc, ids.c2019], claim_source: `${pack}/claims.json`,
  research_status: 'Official 2018 event overview provides the song-level top-100 format, four show dates, ballot routes and stated window, but has a conflicting header date. Contemporary media reports 2018 results; official and contemporary 2019 reports confirm the delayed Team 8 first-place outcome. Public comments by 岡部麟 and 中野郁海 are paraphrased and attributed.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep Request Hour as song-level voting distinct from member elections. Model the 2018 window, event dates, four performances, and listed route options only within the official page’s scope; preserve its header/body date discrepancy and route eligibility unknowns. Link the 2017 second place, 2018 second place, and 2019 first place as one cross-year song arc without assuming the player followed or voted. Keep ranking results aggregate; no vote purchase guarantees success or member affection. Add only named public-stage-comment rows for 岡部麟 (2018-01-20) and 中野郁海 (2019-01-19); no fabricated cast, private dialogue, or universal fan reactions. Keep student, shift-worker, overseas delayed-discovery, one-show, no-vote, skip and later-discovery pathways as research-only proposals. No runtime/save/replay or 0.11 change.',
  evidence: [
    `${pack}/sources.json#${ids.sOfficial2018}`, `${pack}/sources.json#${ids.sOricon2018}`, `${pack}/sources.json#${ids.sOricon2019}`, `${pack}/sources.json#${ids.sOfficial2019}`,
    `${pack}/claims.json#${ids.cRules}`, `${pack}/claims.json#${ids.c2018}`, `${pack}/claims.json#${ids.cArc}`, `${pack}/claims.json#${ids.c2019}`,
    `${pack}/events.json#${event2017Id}`, `${pack}/events.json#${event2018Id}`, `${pack}/events.json#${event2019Id}`,
    ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'docs/research/akb-2018-request-hour-team8-song-arc-h177.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'A ranked song is not a player life. Voting, service access, ticket lotteries, travel, work leave, exposure and later memory are separate conditions; no live-route access is inferred.',
};
upsert(historyMatrix.rows, matrixRow, 'id', 'history matrix row');
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified_contract').length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({
  batch: 'H177', sources: sourceRows.length, claims: claimRows.length, groupEventRowsAdded: 1, groupEventRowsUpdated: 1, memberEventRows: memberRows.length,
  sourceCount: sources.length, claimCount: claims.length, eventCount: events.length, memberEventCount: memberEvents.length,
  matrixRows: historyMatrix.counts.rows,
  affectedMemberNames: memberRows.map((row) => row.member_name_ja),
  idempotentUpsertKeys: Object.values(ids),
}, null, 2));
