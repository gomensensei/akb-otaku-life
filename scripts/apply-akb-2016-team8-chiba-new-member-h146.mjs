import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const findPerson = (name) => {
  const person = stagedMembers.find((row) => row.name_ja === name);
  if (!person) throw new Error(`Missing canonical member identity: ${name}`);
  return person;
};
const personIds = (names) => names.map((name) => findPerson(name).id);

const plannedCast = [
  '早坂つむぎ','佐藤朱','舞木香純','岡部麟','本田仁美','清水麻璃亜','髙橋彩音','吉川七瀬',
  '小栗有以','小田えりな','佐藤栞','左伴彩佳','近藤萌恵里','大西桃香','濵松里緒菜','福地礼奈',
];
const helpers = ['坂口渚沙','倉野尾成美'];
const newcomers = ['歌田初夏','野田陽菜乃','寺田美咲'];
const completedCast = [...plannedCast, ...helpers, ...newcomers];
if (plannedCast.length !== 16 || new Set(completedCast).size !== 21) throw new Error('H146 must preserve 16 scheduled cast and 21 distinct reported participants.');

const newSources = [
  {
    id: 'AKB15-S833', title: 'AKB48 Team 8官方：千葉縣巡演一般售票及16名預定出演名單',
    url: 'https://www.akb48team8.jp/news/sp/kanto/20160526-130734672665585.php', published_at: '2016-05-26',
    publication_date_status: 'Official May 26, 2016 notice; exact text retrieved through the official-site search index; direct page fetch returned cache miss.', retrieved_at: '2026-10-28',
    source_level: 'A_official_scheduled_ticket_notice_search_index_only',
    observed_via: 'The official notice index exposes the June 25 Ichikawa Cultural Hall noon/evening shows, 16 planned members, ¥4,800 reserved seats, two-ticket application cap, May 26–27 lottery window and May 27 result notice. It says the offer was not first-come-first-served and could be drawn if applications exceeded seats. The page itself was not directly retrieved this turn; no applicant total, odds, individual result or attendance is established.',
    content_sensitivity: 'public_scheduled_lineup_and_ticket_terms; no individual outcome inferred', claims: ['AKB15-C833'],
  },
  {
    id: 'AKB15-S834', title: 'AKB48 Team 8官方：愛知、三重、長崎代表新成員首次披露',
    url: 'https://www.akb48team8.jp/news/list/20160625-448786646044660.php', published_at: '2016-06-25',
    publication_date_status: 'Official notice dated June 25, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_new_member_reveal_directly_opened',
    observed_via: 'The notice identifies 愛知代表・歌田初夏, 三重代表・野田陽菜乃 and 長崎代表・寺田美咲, says they were introduced on stage during the June 25 Chiba tour concert and performed 「ハート型ウイルス」. It retrospectively says they first met the 44 existing Team 8 members backstage at the June 18 Niigata election-results venue; that backstage meeting was only disclosed in the June 25 article. This does not establish a formal accession date or what the public knew on June 18.',
    content_sensitivity: 'public member introduction and retrospective backstage account; no private dialogue inferred', claims: ['AKB15-C834'],
  },
  {
    id: 'AKB15-S835', title: 'AKB48 Team 8官方：千葉縣巡演完場回顧與出演名單',
    url: 'https://www.akb48team8.jp/report/kanto/20160708-149213294797728.php', published_at: '2016-07-08',
    publication_date_status: 'Official retrospective dated July 8 for the June 25 performance; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_chiba_post_event_report_directly_opened',
    observed_via: 'The report confirms two June 25 performances at 市川市文化会館 and lists 16 main cast members, separately naming 坂口渚沙 and 倉野尾成美 as helpers and the three newcomers as partial appearances. It describes the newcomer introduction and song, other public stage segments, and the announcement of the later August 8 event. The report is not evidence that any player attended.',
    content_sensitivity: 'public group event report and named stage roles; no player access inferred', claims: ['AKB15-C835'],
  },
  {
    id: 'AKB15-S836', title: 'AKB48 Team 8官方：寺田美咲獲選長崎縣代表',
    url: 'https://www.akb48team8.jp/news/kyushu/20160625-445579276319553.php', published_at: '2016-06-25',
    publication_date_status: 'Official notice dated June 25, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_nagasaki_representative_selection_directly_opened',
    observed_via: 'The notice says a 長崎県メンバーオーディション had recently selected 寺田美咲 as the new Nagasaki representative and links to her first public appearance that day. It does not specify the audition date or provide equivalent selection-process details for the Aichi and Mie representatives.',
    content_sensitivity: 'public audition outcome and member metadata', claims: ['AKB15-C836'],
  },
  {
    id: 'AKB15-S837', title: 'AKB48 Team 8官方：LoGiRL新成員訪談發布安排',
    url: 'https://www.akb48team8.jp/news/list/20160701-543503572155732.php', published_at: '2016-07-01',
    publication_date_status: 'Official July 1 notice text retrieved through the official-site search index; direct page fetch returned cache miss.', retrieved_at: '2026-10-28',
    source_level: 'A_official_interview_schedule_search_index_only',
    observed_via: 'The indexed official notice schedules solo newcomer interviews for July 3 (歌田初夏), July 4 (野田陽菜乃) and July 5 (寺田美咲), each at noon. This is a publication plan only; the three articles’ actual publication, regional availability, current accessibility and any player reading are not established.',
    content_sensitivity: 'public media schedule only; publication completion and player access unknown', claims: ['AKB15-C837'],
  },
  {
    id: 'AKB15-S838', title: 'AKB48 Team 8官方：「エイトの日」2016三場活動完場回顧',
    url: 'https://www.akb48team8.jp/report/kanto/20160819-305001717700091.php', published_at: '2016-08-19',
    publication_date_status: 'Official retrospective dated August 19 for August 8 activities; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_eight_day_three_show_post_event_report_directly_opened',
    observed_via: 'The report confirms three 豊洲PIT shows, 朝PIT／おやつPIT／夜PIT, under the new 47-person Team 8 arrangement. It lists 歌田初夏 with 吉田華恋 for 「となりのバナナ」 in 朝PIT, 野田陽菜乃 with 谷川聖 in おやつPIT, and 寺田美咲 with 谷優里 in 夜PIT. These are reported stage roles; no player ticket, attendance, reaction or private relationship is inferred.',
    content_sensitivity: 'public member stage-role report; no player access or private feelings inferred', claims: ['AKB15-C838'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C833', claim: 'Team 8官方2016年5月26日千葉縣巡演售票公告索引列出6月25日市川市文化会館晝夜兩場及16名預定出演者；指定席4,800円、每次最多申請兩張，5月26日至27日受理，申請超額時抽選並於5月27日公布結果。原頁本次直接擷取cache miss，故保留為官方索引可見的公告／排程證據；個人中選、到場及抽選率未知。',
    source_ids: ['AKB15-S833'], event_date: '2016-05-26', scheduled_event_date: '2016-06-25', known_since: '2016-05-26',
    date_precision: 'Official notice date is indexed; the directly fetched body was unavailable during this review.', verification_status: 'official_notice_search_index_only_scheduled_lineup_and_ticket_rules; no odds or outcome',
    claim_type: 'SCHEDULED_MEMBER_LINEUP_AND_TICKET_APPLICATION_RULES', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official search-index text reviewed; direct page not retrieved',
  },
  {
    id: 'AKB15-C834', claim: 'AKB48 Team 8官方2016年6月25日公告披露，愛知代表歌田初夏、三重代表野田陽菜乃、長崎代表寺田美咲在當日千葉縣公演初披露並首次演出「ハート型ウイルス」。公告亦回述三人在6月18日新潟選拔總選舉最終結果發表會場後台，首次與當時44名既有Team 8成員見面並互相自我介紹；這段後台相遇由6月25日文章才公開，不能倒推普通粉絲在6月18日已知。正式加入生效日仍未確立。',
    source_ids: ['AKB15-S834'], event_date: '2016-06-25', known_since: '2016-06-25',
    date_precision: 'The article dated June 25 retrospectively dates the backstage meeting to June 18 and the public introduction/performance to June 25.',
    verification_status: 'verified_official_public_introduction_and_retrospective_backstage_meeting; formal accession date unknown',
    claim_type: 'MEMBER_PUBLIC_INTRODUCTION_AND_BACKSTAGE_EVENT', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official article read; no private dialogue reproduced',
  },
  {
    id: 'AKB15-C835', claim: 'Team 8官方2016年7月8日完場回顧確認，6月25日市川市文化会館舉行晝夜兩場。報告列出的16名主出演者與5月26日預告名單相同，另有坂口渚沙、倉野尾成美部分協助出演，歌田初夏、野田陽菜乃、寺田美咲亦部分出演並共同帶來「ハート型ウイルス」。預告名單、協助出演與新人部分出演分開記錄；報告沒有證明任何玩家入場。',
    source_ids: ['AKB15-S835', 'AKB15-S833', 'AKB15-S834'], event_date: '2016-06-25', known_since: '2016-06-25',
    date_precision: 'The official July 8 report retrospectively confirms the June 25 completed programme and named participation.',
    verification_status: 'verified_official_post_event_report_with_separate_main_cast_helpers_and_newcomer_appearances',
    claim_type: 'COMPLETED_EVENT_AND_NAMED_PARTICIPATION', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official report read; shared participation is not individual ticket/access evidence',
  },
  {
    id: 'AKB15-C836', claim: 'Team 8官方2016年6月25日公告稱，寺田美咲在此前舉行的長崎縣代表甄選中獲選；公告未提供甄選確切日期，也沒有提供歌田初夏與野田陽菜乃的同等甄選過程細節。本批不由代表縣推定生活出身、正式加入日或個人履歷。',
    source_ids: ['AKB15-S836'], event_date: '2016-06-25', known_since: '2016-06-25',
    date_precision: 'Selection is described as having occurred recently; the selection day is not given.', verification_status: 'verified_official_nagasaki_selection_outcome_only; selection_date_unknown',
    claim_type: 'REGIONAL_REPRESENTATIVE_SELECTION_NOTICE', module: 'MEMBER_CHRONOLOGY', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official notice read; no residence or accession date inferred',
  },
  {
    id: 'AKB15-C837', claim: 'Team 8官方2016年7月1日公告索引預告LoGiRL將於7月3日12:00發布歌田初夏個人訪談、7月4日12:00發布野田陽菜乃訪談、7月5日12:00發布寺田美咲訪談。本批只確認公告安排，不確認三篇實際發布、地區可及性或玩家閱讀。',
    source_ids: ['AKB15-S837'], event_date: '2016-07-01', scheduled_event_date: '2016-07-03/2016-07-05', known_since: '2016-07-01',
    date_precision: 'Official indexed notice gives three scheduled publication dates and noon times; article completion is not confirmed.',
    verification_status: 'official_interview_publication_schedule_only; completed_publication_and_access_unknown',
    claim_type: 'MEDIA_PUBLICATION_SCHEDULE', module: 'MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official search-index text reviewed; direct page not retrieved',
  },
  {
    id: 'AKB15-C838', claim: 'Team 8官方2016年8月19日完場回顧確認，8月8日在豊洲PIT舉行朝PIT、 おやつPIT、夜PIT三場。歌田初夏在朝PIT、野田陽菜乃在おやつPIT、寺田美咲在夜PIT，各與不同成員演出「となりのバナナ」。此為三場活動中的具名舞台題材，不代表玩家購票、入場、觀看或成員對玩家的私人感受。',
    source_ids: ['AKB15-S838'], event_date: '2016-08-08', known_since: '2016-08-19',
    date_precision: 'The official retrospective dated August 19 confirms the three shows and named song roles for August 8.',
    verification_status: 'verified_official_three_show_event_and_member_stage_roles; player_access_unknown',
    claim_type: 'COMPLETED_EVENT_AND_NAMED_STAGE_ROLES', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official report read; summarized without reproducing protected lyrics or private material',
  },
];

const plannedId = 'akb-2016-team8-chiba-ticket-and-cast-scheduled';
const backstageId = 'akb-2016-team8-niigata-backstage-first-meeting';
const chibaId = 'akb-2016-team8-chiba-new-member-public-debut';
const selectionId = 'akb-2016-team8-nagasaki-representative-selected';
const logirlId = 'akb-2016-team8-new-member-logirl-interview-schedule';
const eightDayId = 'akb-2016-team8-eight-day-2016-newcomer-stage-roles';
const event = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  event({
    id: plannedId, group_relation: '2016年千葉縣巡演預定名單與一般售票資訊；後續完成演出與新人追加出演另有報告。',
    member_ids: personIds(plannedCast), member_names_ja: plannedCast, event_date: '2016-05-26', known_since: '2016-05-26', scheduled_event_date: '2016-06-25', kind: 'chiba_tour_scheduled_main_cast_and_ticket_window',
    source_ids: ['AKB15-S833'], claim_ids: ['AKB15-C833'],
    verification_status: 'Official search-index text supports a 16-person planned cast, two show times and ticket terms; direct page body unavailable in this review.',
    actual_attendance: 'Planned cast and application route only. Lottery odds, result, travel and player entry are unknown.',
    scope_note: 'Keep this pre-event roster distinct from the three newcomers later introduced on stage and the five separately categorized partial appearances.',
    related_event_ids: [chibaId],
  }),
  event({
    id: backstageId, group_relation: '三位新Team 8代表於選拔總選舉最終結果發表日的後台初次認識既有44名Team 8成員；此事由一週後官方回顧披露。',
    member_ids: personIds(newcomers), member_names_ja: newcomers, event_date: '2016-06-18', known_since: '2016-06-25', kind: 'team8_new_member_backstage_first_meeting_retrospectively_disclosed',
    source_ids: ['AKB15-S834'], claim_ids: ['AKB15-C834'],
    verification_status: 'Official June 25 article retrospectively dates the first backstage meeting to June 18.',
    actual_attendance: 'Member-only backstage meeting described retrospectively; it was not a public fan event, and ordinary fans are not presumed to know it on June 18.',
    scope_note: 'Records the three newcomers only; the 44 existing members are not expanded into individual rows from this group statement.',
    related_event_ids: [selectionId, chibaId],
  }),
  event({
    id: chibaId, group_relation: '2016年Team 8千葉縣巡演完成演出，並於「しゃべくり008」首次公開介紹三位新代表及其「ハート型ウイルス」演出。',
    member_ids: personIds(completedCast), member_names_ja: completedCast, event_date: '2016-06-25', known_since: '2016-06-25', kind: 'chiba_tour_completed_with_new_member_public_debut',
    source_ids: ['AKB15-S834', 'AKB15-S835'], claim_ids: ['AKB15-C834', 'AKB15-C835'],
    verification_status: 'Official June 25 reveal and July 8 retrospective jointly document the three newcomers, 16 main cast, two helpers and three partial newcomer appearances.',
    actual_attendance: 'The official report supports named group participation and stage roles; no individual player ticket, entry or viewing is inferred.',
    scope_note: 'The 16-person scheduled cast remains distinct from the two helpers and the three new members, who were not on the May 26 schedule.',
    main_cast_member_ids: personIds(plannedCast), main_cast_member_names_ja: plannedCast,
    helper_member_ids: personIds(helpers), helper_member_names_ja: helpers,
    newcomer_member_ids: personIds(newcomers), newcomer_member_names_ja: newcomers,
    newcomer_song: '「ハート型ウイルス」', related_event_ids: [plannedId, backstageId, eightDayId],
  }),
  event({
    id: selectionId, group_relation: '長崎縣代表甄選結果的官方披露。', member_ids: personIds(['寺田美咲']), member_names_ja: ['寺田美咲'],
    event_date: '2016-06-25', known_since: '2016-06-25', kind: 'nagasaki_representative_audition_result_announced',
    source_ids: ['AKB15-S836'], claim_ids: ['AKB15-C836'],
    verification_status: 'Official notice says 寺田美咲 was selected at a recently held Nagasaki audition; date and full process are not given.',
    actual_attendance: 'Selection announcement only; no exact audition date, formal accession effective date or other audition outcome is inferred.',
    scope_note: 'Do not use the prefectural representative label as proof of where the member lived or grew up.', related_event_ids: [chibaId],
  }),
  event({
    id: logirlId, group_relation: 'LoGiRL新成員個別訪談的預定公開時刻。', member_ids: personIds(newcomers), member_names_ja: newcomers,
    event_date: '2016-07-01', known_since: '2016-07-01', scheduled_event_date: '2016-07-03/2016-07-05', kind: 'new_member_interview_publication_schedule',
    source_ids: ['AKB15-S837'], claim_ids: ['AKB15-C837'],
    verification_status: 'Official search-index text gives a planned three-day publication sequence; actual posting is unconfirmed.',
    actual_attendance: 'Media schedule only. Do not claim that the interviews were published as planned or read by the player.',
    scope_note: '歌田初夏 July 3; 野田陽菜乃 July 4; 寺田美咲 July 5; all listed for 12:00.', related_event_ids: [chibaId],
  }),
  event({
    id: eightDayId, group_relation: '2016年「エイトの日」於豊洲PIT分三場演出，新成員分別參與不同場次。', member_ids: personIds(newcomers), member_names_ja: newcomers,
    event_date: '2016-08-08', known_since: '2016-08-19', kind: 'team8_eight_day_new_member_stage_roles',
    source_ids: ['AKB15-S838'], claim_ids: ['AKB15-C838'],
    verification_status: 'Official report confirms 朝PIT／おやつPIT／夜PIT and lists one newcomer in each show for 「となりのバナナ」.',
    actual_attendance: 'Public reported performance roles only; no player ticket, entry, stream or attendance is inferred.',
    scope_note: '歌田初夏＝朝PIT（吉田華恋）、野田陽菜乃＝おやつPIT（谷川聖）、寺田美咲＝夜PIT（谷優里）。', related_event_ids: [chibaId],
  }),
];

const idSuffix = (person) => person.id.slice('akb-person:'.length);
const memberRow = ({ name, segment, eventId, eventDate, knownSince, kind, sourceIds, claimIds, counted, topicGroup, note }) => {
  const person = findPerson(name);
  return {
    id: `akb15-member-h146-${segment}-${idSuffix(person)}`,
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: name,
    event_date: eventDate, known_since: knownSince, kind, topic_group: topicGroup,
    related_event_id: eventId, source_ids: sourceIds, claim_ids: claimIds,
    verification_status: `H146 sourced public record for ${name}. ${note}`,
    content_sensitivity: segment === 'scheduled' || segment === 'interview-scheduled'
      ? 'public_schedule_only_not_completion_or_attendance' : 'public_group_activity_or_stage_role',
    member_year_counted: counted,
    research_target_tier: counted ? 'other_generation_8_topic_research_reference' : 'scheduled_member_candidate_unconfirmed',
    playability: 'research_only; a player may know this before the event, encounter later coverage, focus on another member or interest, defer, miss it, or skip; no member-to-player feeling is inferred',
    date_precision: segment === 'backstage'
      ? 'The backstage event is dated June 18 but only disclosed in the June 25 official article.'
      : segment === 'interview-scheduled'
        ? 'Official notice schedules an interview; publication completion and player access remain unknown.'
        : segment === 'scheduled'
          ? 'Pre-event named schedule only; no attendance or player access is established.'
          : 'The official event report supports a date-specific group activity/stage role, not an individual player encounter or continuous membership interval.',
    scope_note: note,
  };
};

const newMemberEvents = [
  ...plannedCast.map((name) => memberRow({
    name, segment: 'scheduled', eventId: plannedId, eventDate: '2016-06-25', knownSince: '2016-05-26',
    kind: 'official_named_member_scheduled_chiba_tour_candidate', sourceIds: ['AKB15-S833'], claimIds: ['AKB15-C833'], counted: false,
    topicGroup: `akb_2016_team8_chiba_scheduled_${idSuffix(findPerson(name))}`, note: 'Listed on the May 26 scheduled cast only; not an attendance or member-year record.',
  })),
  ...newcomers.map((name) => memberRow({
    name, segment: 'backstage', eventId: backstageId, eventDate: '2016-06-18', knownSince: '2016-06-25',
    kind: 'official_member_newcomer_backstage_first_meeting', sourceIds: ['AKB15-S834'], claimIds: ['AKB15-C834'], counted: true,
    topicGroup: 'akb_2016_team8_newcomer_first_backstage_meeting', note: 'Official June 25 report retrospectively says this newcomer met the existing 44 members backstage on June 18; ordinary fans are not presumed to know this at the time.',
  })),
  ...completedCast.map((name) => {
    const newcomer = newcomers.includes(name);
    const role = newcomer ? 'newcomer partial appearance and first public performance' : helpers.includes(name) ? 'separately listed helper, partial appearance' : 'listed main cast';
    return memberRow({
      name, segment: 'chiba-completed', eventId: chibaId, eventDate: '2016-06-25', knownSince: '2016-06-25',
      kind: newcomer ? 'official_member_newcomer_first_public_performance' : 'official_member_shared_chiba_tour_performance',
      sourceIds: newcomer ? ['AKB15-S834','AKB15-S835'] : ['AKB15-S835'], claimIds: newcomer ? ['AKB15-C834','AKB15-C835'] : ['AKB15-C835'], counted: true,
      topicGroup: newcomer ? 'akb_2016_team8_chiba_newcomer_public_debut' : 'akb_2016_team8_chiba_shared_tour_event',
      note: `${role}; the May 26 scheduled cast is not conflated with the additional stage roles. This shared group credit is not a claim of a personal highlight or individual ticket access.`,
    });
  }),
  ...newcomers.map((name) => memberRow({
    name, segment: 'interview-scheduled', eventId: logirlId,
    eventDate: name === '歌田初夏' ? '2016-07-03' : name === '野田陽菜乃' ? '2016-07-04' : '2016-07-05',
    knownSince: '2016-07-01', kind: 'official_member_interview_publication_scheduled_only',
    sourceIds: ['AKB15-S837'], claimIds: ['AKB15-C837'], counted: false,
    topicGroup: `akb_2016_team8_logirl_scheduled_${idSuffix(findPerson(name))}`,
    note: 'Official notice scheduled an interview for this date; publication completion, article content, geographic access and player reading are unconfirmed.',
  })),
  ...newcomers.map((name) => {
    const partner = name === '歌田初夏' ? '吉田華恋' : name === '野田陽菜乃' ? '谷川聖' : '谷優里';
    const show = name === '歌田初夏' ? '朝PIT' : name === '野田陽菜乃' ? 'おやつPIT' : '夜PIT';
    return memberRow({
      name, segment: 'eight-day', eventId: eightDayId, eventDate: '2016-08-08', knownSince: '2016-08-19',
      kind: 'official_member_named_eight_day_song_role', sourceIds: ['AKB15-S838'], claimIds: ['AKB15-C838'], counted: true,
      topicGroup: `akb_2016_team8_eight_day_newcomer_stage_${idSuffix(findPerson(name))}`,
      note: `Official report lists ${name} and ${partner} for 「となりのバナナ」 in ${show}; this is a public stage-role topic, not player attendance or a private interaction.`,
    });
  }),
];
const countedRows = newMemberEvents.filter((row) => row.member_year_counted);
if (newMemberEvents.length !== 46 || countedRows.length !== 27 || new Set(countedRows.map((row) => row.member_id)).size !== 21) {
  throw new Error(`H146 member-row contract mismatch: ${newMemberEvents.length} total, ${countedRows.length} counted, ${new Set(countedRows.map((row) => row.member_id)).size} identities.`);
}

const oldSourceIds = new Set(sources.map((row) => row.id));
const oldClaimIds = new Set(claims.map((row) => row.id));
const oldEventIds = new Set(events.map((row) => row.id));
const oldMemberIds = new Set(memberEvents.map((row) => row.id));
const sourcesUpserted = upsert(sources, newSources);
const claimsUpserted = upsert(claims, newClaims);
const eventsUpserted = upsert(events, newEvents);
const memberEventsUpserted = upsert(memberEvents, newMemberEvents);
for (const row of countedRows) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2016])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: `date-specific Team 8 ${row.kind}; no formal accession, departure or continuous interval inferred`,
    source_ids: row.source_ids, verification_status: row.verification_status,
    scope: 'This source supports activity on the stated date only; it does not establish formal accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h146 = {
  id: 'H146', subject: '2016年Team 8千葉巡演、三位新代表首次披露及早期公開舞台', year_range: '2016',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Six official sources cover the May 26 scheduled 16-person cast and ticket route (official search-index text; direct page cache miss), the June 25 public introduction and retrospective June 18 backstage meeting, the completed Chiba performance with main cast/helpers/newcomers kept separate, 寺田美咲’s Nagasaki representative selection, the scheduled LoGiRL interview sequence (index text only), and the three August 8 stage roles. Three canonical newcomer identities each receive three sourced, distinct activity topics (June 18 backstage meeting, June 25 public debut, August 8 named stage role). The 16 scheduled candidates and three scheduled-only interview entries are not counted as attendance or member-year evidence. Formal accession dates, individual ticket outcomes, LoGiRL publication completion/access and player exposure remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保留AKB15-S833–S838／C833–C838與六項群體事件；千葉公演16名預告cast與完成報告的16名主cast分開，另將兩名協助者及三位新人列為不同角色。對歌田初夏、野田陽菜乃、寺田美咲以同一canonical Team 8身份新增6月18日後台初會面（6月25日才披露）、6月25日首次公開出演及8月8日不同場次的「となりのバナナ」題材；正式加入日未知。16筆預告名單與3筆LoGiRL排程不計完成或人年；票務中選／入場、訪談實際上線／地域可及性、玩家是否看過均unknown。只新增來源支持的2016活動存在日期切片，不擴寫連續在籍區間；研究遭遇不接runtime／存檔／replay。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2016-team8-chiba-new-member-debut-h146.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Source-index schedules remain schedules; the backstage meeting is disclosed after its event; the 16 planned cast, five separately categorized partial appearances and three newcomers are not merged into a single cast claim. Shared historical membership presence is separate from player exposure, ticket outcome and continuous membership intervals.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H146'), h146];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sourcesUpserted);
write(`${pack}/claims.json`, claimsUpserted);
write(`${pack}/events.json`, eventsUpserted);
write(`${pack}/member-events.json`, memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h146-apply-summary.json', {
  batch: 'H146', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
  sources_inserted_this_run: newSources.filter((row) => !oldSourceIds.has(row.id)).length,
  claims_inserted_this_run: newClaims.filter((row) => !oldClaimIds.has(row.id)).length,
  group_events_inserted_this_run: newEvents.filter((row) => !oldEventIds.has(row.id)).length,
  member_event_rows_inserted_this_run: newMemberEvents.filter((row) => !oldMemberIds.has(row.id)).length,
  counted_member_rows: countedRows.length, scheduled_only_cast_rows: plannedCast.length,
  scheduled_only_interview_rows: newcomers.length, distinct_counted_members: new Set(countedRows.map((row) => row.member_id)).size,
  newcomers_with_three_distinct_topics: newcomers,
  batch_member_year_pairs: [...new Set(countedRows.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`))].length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H146', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h146_rows: newMemberEvents.length, counted_rows: countedRows.length, distinct_counted_members: new Set(countedRows.map((row) => row.member_id)).size, newcomers, matrix: matrix.counts }));
