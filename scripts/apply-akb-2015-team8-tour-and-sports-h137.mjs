import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const personId = (name) => `akb-person:${createHash('sha256').update(name).digest('hex').slice(0, 12)}`;

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const findPerson = (name) => stagedMembers.find((row) => row.name_ja === name);

const newSources = [
  {
    id: 'AKB15-S793',
    title: 'AKB48 Team 8官方：京都公演、地方站宣布及巡演影片回顧',
    url: 'https://www.akb48team8.jp/report/list/20150521-01.php',
    published_at: '2015-05-21',
    publication_date_status: 'Official Team 8 post-event report is dated May 21, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_kyoto_tour_post_event_report_directly_opened',
    observed_via: 'The official recap confirms the May 17 Kyoto Theater tour stop, two shows, 16 physical performers and 28 songs. It describes a childhood-photo quiz and member standees in the lobby, 太田奈緒 on piano, 山本亜依 on guitar, 吉田華恋’s first full tour performance, daytime/nighttime stage challenges, and Miyazaki/Tochigi tour announcements. It also says the earlier 「制服の羽根」 tour-original video had been completed and thanked fans; the report does not say whose photo was included. 「挨拶から始めよう」 became the photo-allowed song at this concert.',
    content_sensitivity: 'public_group_performance_and_photo-video_follow-up; no attendee contribution or personal image inclusion inferred',
    claims: ['AKB15-C788', 'AKB15-C789'],
  },
  {
    id: 'AKB15-S794',
    title: 'AKB48 Team 8官方：山形巡演、選舉宣傳及高知站公布',
    url: 'https://www.akb48team8.jp/report/list/20150528-01.php',
    published_at: '2015-05-28',
    publication_date_status: 'Official Team 8 post-event report is dated May 28, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_yamagata_tour_post_event_report_directly_opened',
    observed_via: 'The official recap confirms the May 23 Yamagata concert, lists 16 performers, and separately says 山田菜々美 appeared partly as a helper for merchandise, venue announcements and a campaign lottery. It describes 27 songs, early performance of 「僕たちは戦わない」, Yamagata representative 早坂つむぎ’s hometown set, election posters and member appeals before June 6, and a surprise acknowledgment of her hometown tour. A life-size panel and recorded message from 高知代表 廣瀬なつき announced Kochi as the tour’s tenth location; Hirose is not in the physical cast. The page does not establish later draw winners beyond the reported 17 signed posters presented to 17 selected winners.',
    content_sensitivity: 'public_group_performance_and_election-poster display; support role distinct from performer cast; recorded voice not physical attendance',
    claims: ['AKB15-C790', 'AKB15-C791'],
  },
  {
    id: 'AKB15-S795',
    title: 'AKB48 Team 8官方：第二回大運動會速報及獎品公告',
    url: 'https://www.akb48team8.jp/news/list/event/20150510-01.php',
    published_at: '2015-05-10',
    publication_date_status: 'Official Team 8 result notice is dated May 10, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_second_sports_meet_result_notice_directly_opened',
    observed_via: 'The official quick report confirms the May 9 Ariake Coliseum event and Team 8 overall victory. It names 横道侑里 first in the 1,128-metre endurance race and 太田奈緒 as captain, while not publishing the full participant roster, scores or audited event attendance. It announces prizes: a private two-day, one-night hot-spring trip and one solo recording/distribution opportunity per member using existing AKB48 songs. The notice says detailed reporting would follow; this source alone does not prove the prizes were fulfilled or disclose later distribution/access terms.',
    content_sensitivity: 'public_sports_event_result_and_announced_prizes; no full lineup or fulfillment inferred',
    claims: ['AKB15-C792', 'AKB15-C793'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C788',
    claim: 'Team 8官方2015-05-21完場回顧確認5月17日在京都劇場舉行兩場巡演，列16名實際出演者及28首歌曲。京都代表太田奈緒以鋼琴演出、三重代表山本亜依彈結他；新福岡代表吉田華恋在亮相後首次全程參加全國巡演，與永野芹佳合作unit曲。',
    source_ids: ['AKB15-S793'],
    event_date: '2015-05-17',
    known_since: '2015-05-21',
    date_precision: 'The official recap supplies the performance date, two-show schedule, physical performer list and song count.',
    verification_status: 'official_post_event_report_directly_opened; first full-tour appearance attributed specifically to 吉田華恋',
    scope: 'This is a completed group performance, not evidence of an individual player ticket, photography or face-to-face interaction.',
  },
  {
    id: 'AKB15-C789',
    claim: '京都公演報告說明，先前徵集素材的「制服の羽根」全國巡演原創影片已完成，官方同時向粉絲致謝；報告沒有證明任何特定觀眾交過照片或其照片被收錄。該場改以「挨拶から始めよう」作演出中可拍攝歌曲，並設兒時相片猜人及台上挑戰企劃，另以兩場公演分別公布宮崎、栃木為後續地點。',
    source_ids: ['AKB15-S793'],
    event_date: '2015-05-17',
    known_since: '2015-05-21',
    date_precision: 'The video completion and changed photo-allowed song are stated in the official retrospective of the May 17 show.',
    verification_status: 'officially_reported_follow-up_to_earlier_photo_solicitation; individual contributor and photo inclusion unknown',
    scope: '只可把影片完成連到較早石川站的素材募集作延後團體記憶；不推定任何個別玩家／觀眾曾投稿或其照片入片。 Link to the earlier Ishikawa photo solicitation as delayed group memory only; do not imply any individual participant or player contributed or appeared in the video.',
  },
  {
    id: 'AKB15-C790',
    claim: 'Team 8官方2015-05-28回顧確認5月23日山形巡演完成，列16名實際表演者、27首歌曲；山田菜々美另以部分出演的幫手身分參與商品銷售、開場注意事項和抽獎進行，不混入16名表演cast。',
    source_ids: ['AKB15-S794'],
    event_date: '2015-05-23',
    known_since: '2015-05-28',
    date_precision: 'The official retrospective supplies the show date, 16-member performer list and a separately described member-helper role.',
    verification_status: 'official_completed_show_report; performer and helper status kept separate',
    scope: 'The reported signed-poster drawing does not establish a player win, access probability, or that the helper was in the performance roster.',
  },
  {
    id: 'AKB15-C791',
    claim: '山形公演報告記錄早坂つむぎ以家鄉代表身分唱「夕陽を見ているか？」並由長久玲奈伴奏；演中藉「涙サプライズ」祝賀早坂的家鄉巡演，她其後亦公開道別。會場展示總選海報及成員公開意氣，並宣布高知為第十站：山田菜々美拿着廣瀬なつき立牌宣讀其預錄語音，廣瀬未列入16名現場表演者。',
    source_ids: ['AKB15-S794'],
    event_date: '2015-05-23',
    known_since: '2015-05-28',
    date_precision: 'The hometown performance, election display, helper role and recorded next-stop reveal are all described in the post-event report.',
    verification_status: 'officially_reported_member_work_and_tour-announcement; Hirose voice message not physical attendance',
    scope: 'The report’s election posters and public appeals do not establish an individual member’s rank or a player’s vote. A recorded message and a helper’s physical work are different activity types.',
  },
  {
    id: 'AKB15-C792',
    claim: 'Team 8官方2015-05-10速報稱前一日於有明コロシアム舉行的「第2回 AKB48大運動會」由Team 8奪總冠軍。當時公告獎品為私人一泊二日溫泉旅行，以及每位成員可從AKB48既有曲目中選一首錄製及配信solo曲；該公告未證明獎品實際履行、完整參賽名單、比分或個人觀眾入場數。',
    source_ids: ['AKB15-S795'],
    event_date: '2015-05-09',
    known_since: '2015-05-10',
    date_precision: 'The result notice identifies the event date and next-day publication date; later prize fulfillment is outside this source.',
    verification_status: 'official_result_notice_directly_opened; reported prizes are scheduled/outcome promises, fulfillment unknown',
    scope: 'Model this as an inter-team sports tournament with a public result and delayed prize possibility; do not treat the announcement as proof of prize fulfillment. No fan vote, member affection, or guaranteed later access is inferred.',
  },
  {
    id: 'AKB15-C793',
    claim: '運動會速報點名横道侑里在1128米持久走得第一，並稱京都代表太田奈緒為隊長，且以「47の素敵な街へ」在賽間演出。官方沒有在該速報列出全體參加者，因此只建立這兩項具名成員題材。',
    source_ids: ['AKB15-S795'],
    event_date: '2015-05-09',
    known_since: '2015-05-10',
    date_precision: 'The named result and captain role appear in the official result notice.',
    verification_status: 'officially_named_sports_result_and_captain_role; no full cast inferred',
    scope: 'A named race result is one public event, not a judgment about members outside the published roles or about the player’s athletic ability.',
  },
];

const kyotoNames = ['本田仁美', '藤村菜月', '横道侑里', '服部有菜', '山本亜依', '永野芹佳', '太田奈緒', '山田菜々美', '山本瑠香', '大西桃香', '濵咲友菜', '行天優莉奈', '吉田華恋', '谷口もか', '下青木香鈴', '宮里莉羅'];
const yamagataNames = ['坂口渚沙', '横山結衣', '谷川聖', '佐藤七海', '早坂つむぎ', '佐藤朱', '舞木香純', '橋本陽菜', '北玲名', '長久玲奈', '近藤萌恵里', '中野郁海', '福地礼奈', '岩﨑萌花', '倉野尾成美', '吉野未優', '山田菜々美'];
for (const name of [...kyotoNames, ...yamagataNames, '廣瀬なつき', '横道侑里', '太田奈緒']) {
  if (!findPerson(name)) throw new Error(`Missing unified Team 8 identity for H137: ${name}`);
}

const newEvents = [
  {
    id: 'akb-2015-team8-national-tour-kyoto-show', generation: null,
    group_relation: '京都公演結合在地代表演出、首次巡演全程出演的新成員、歌迷共創影片後續及兩場各自的地方站公布。',
    member_ids: kyotoNames.map(personId), member_names_ja: kyotoNames, event_date: '2015-05-17', known_since: '2015-05-21',
    kind: 'completed_kyoto_tour_show_video_follow_up_and_next_stops', source_ids: ['AKB15-S793'], claim_ids: ['AKB15-C788', 'AKB15-C789'],
    verification_status: 'Official retrospective confirms two performances, 16 physical performers and 28 songs; selected lobby/programme and next-stop details are publisher-attributed.',
    actual_attendance: 'The official report lists 16 performers and 28 songs, and describes piano/guitar stage work, 吉田華恋’s first full tour appearance, a completed 「制服の羽根」 tour video, a photo-allowed song change, and one Miyazaki/Tochigi venue announcement in each show.',
    playability: 'research_only; the player may have joined the earlier photo moment, see only the completed video later, try the new photo-allowed segment, or only learn the two regional announcements afterward',
    scope_note: 'Video completion does not show that any specific participant’s photo was used. Public member descriptions are not player-directed interactions or universal fan reactions.',
    related_event_ids: ['akb-2014-team8-first-national-tour-ishikawa-opening', 'akb-2015-team8-first-anniversary-concert'],
  },
  {
    id: 'akb-2015-team8-national-tour-yamagata-show', generation: null,
    group_relation: '山形公演以早坂つむぎ家鄉舞台為核心，穿插總選前公開宣傳、支援成員工作與高知下一站的預錄公告。',
    member_ids: yamagataNames.map(personId), member_names_ja: yamagataNames, event_date: '2015-05-23', known_since: '2015-05-28',
    kind: 'completed_yamagata_show_with_helper_and_kochi_recorded_announcement', source_ids: ['AKB15-S794'], claim_ids: ['AKB15-C790', 'AKB15-C791'],
    verification_status: 'Official recap names 16 physical performers and separately describes 山田菜々美’s helper duties; 高知代表 廣瀬なつき appears only through a recorded message and panel.',
    actual_attendance: 'The report covers 27 songs, the 40th single first performance, 早坂つむぎ’s home-area programme, election poster display, a helper lottery, and the announcement of Kochi as tour location ten using a panel and recorded voice.',
    playability: 'research_only; a local young fan may follow hometown representation and the election posters, while a shift worker or distant fan may only discover the completed report and later tour notice',
    scope_note: 'Keep 16 performers, 山田菜々美’s partial helper work and 廣瀬なつき’s recorded voice separate. Poster display does not provide player voting rules or results.',
    related_event_ids: ['akb-2015-team8-first-national-tour-hokkaido-show'],
  },
  {
    id: 'akb-2015-akb48-second-sports-festival-team8-champion', generation: null,
    group_relation: 'Team 8在第2回 AKB48大運動會奪得隊際總冠軍；官方速報公布部分競賽轉折及待履行的團隊獎品。',
    member_ids: [personId('横道侑里'), personId('太田奈緒')], member_names_ja: ['横道侑里', '太田奈緒'], event_date: '2015-05-09', known_since: '2015-05-10',
    kind: 'team8_championship_result_and_announced_prizes', source_ids: ['AKB15-S795'], claim_ids: ['AKB15-C792', 'AKB15-C793'],
    verification_status: 'Official result notice confirms Team 8’s overall win and two named roles; it does not give a complete roster or fulfillment proof for either prize.',
    actual_attendance: 'Team 8 won after 横道侑里 placed first in the 1,128-metre endurance event and the relay reversed the standings. 京都代表 太田奈緒 was captain. The notice announces an overnight private hot-spring trip and one solo recording/distribution opportunity for each member; later delivery remains unverified in this batch.',
    playability: 'research_only; the player may follow a team tournament, miss the live event because of school or work, hear a result later, and wait to learn whether the promised solo-song route appears',
    scope_note: 'Only two member names have sourced roles in this notice. There is no full participant list, fan ballot, audience count, confirmed trip or released solo track evidence here.',
    related_event_ids: ['akb-2015-team8-national-tour-kyoto-show', 'akb-2015-team8-national-tour-yamagata-show'],
  },
];

const roleNotes = {
  'kyoto-show': {
    '太田奈緒': 'The official report names her as the Kyoto representative, piano performer and accompanist for the closing sing-along.',
    '山本亜依': 'The official report names her guitar performance and vocals in the opening unit song.',
    '吉田華恋': 'The official report identifies this as her first full appearance on the national tour after her public introduction.',
    '永野芹佳': 'The official report names her sharing the 「わがままな流れ星」 unit with 吉田華恋.',
    '谷口もか': 'The official report describes her receiving the Miyazaki tour-location announcement and crying onstage; this remains publisher-attributed.',
    '本田仁美': 'The official report names her receiving the Tochigi tour-location announcement on the night show.',
    '横道侑里': 'The official report names her among the members taking part in a daytime and nighttime stage challenge.',
    '宮里莉羅': 'The official report names her among the members taking part in the daytime stage challenge.',
    '服部有菜': 'The official report names her attempting the daytime stage challenge; no personal judgement is inferred.',
    '行天優莉奈': 'The official report names her among members who completed the nighttime stage challenge.',
    '下青木香鈴': 'The official report names her among members who completed the nighttime stage challenge.',
  },
  'yamagata-show': {
    '早坂つむぎ': 'The official report identifies her as the Yamagata representative and describes her hometown performance and surprise congratulations.',
    '長久玲奈': 'The official report names her guitar accompaniment during 早坂つむぎ’s hometown song.',
    '佐藤朱': 'The official recap names her as the villain in the opening comedy segment.',
    '佐藤七海': 'The official report names her solo MC and a performance of 「わるきー」.',
    '谷川聖': 'The official report names her completing a challenge to list all 50 US states.',
    '岩﨑萌花': 'The official recap names her attempting the prime-minister challenge; the task is a stage prompt, not an ability score.',
    '福地礼奈': 'The official recap names her attempting the prime-minister challenge; the task is a stage prompt, not an ability score.',
    '山田菜々美': 'The official report names her as a helper for merchandise, venue announcements and the signed-poster lottery, not as one of the 16 main performers.',
  },
  'sports-festival': {
    '横道侑里': 'The official result notice names her first place in the 1,128-metre endurance race.',
    '太田奈緒': 'The official result notice identifies her as Team 8 captain and attributes a public comment to her.',
  },
};

const buildMemberEvents = (names, eventId, key, date, knowledgeDate, sourceId, claimIds, topicGroup, title) => names.map((name) => {
  const member = findPerson(name);
  const role = roleNotes[key]?.[name];
  return {
    id: `akb15-member-h137-${key}-${member.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: name,
    event_date: date, announcement_date: knowledgeDate, known_since: knowledgeDate,
    kind: `official_named_member_topic_${key}`, topic_group: topicGroup,
    related_event_id: eventId, source_ids: [sourceId], claim_ids: claimIds,
    verification_status: `H137 official source names ${name} in this dated group event; ${role ?? 'shared public event topic only; no separate personal highlight inferred'}`,
    content_sensitivity: 'public_member_performance_or_sports_metadata', member_year_counted: true,
    research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; players may attend, follow selected portions, learn later, choose another member, defer 推し choice or skip without losing a route',
    date_precision: 'The official source names this member in dated public activity; formal accession and continuous membership are not inferred.',
    scope_note: `${title} ${role ?? 'One shared sourced group topic; no private conversation or fan consensus is inferred.'} Player attendance and response remain unknown.`,
  };
});

const newMemberEvents = [
  ...buildMemberEvents(kyotoNames, 'akb-2015-team8-national-tour-kyoto-show', 'kyoto-show', '2015-05-17', '2015-05-21', 'AKB15-S793', ['AKB15-C788', 'AKB15-C789'], 'akb_2015_team8_kyoto_tour_show_and_photo_video_followup', '京都公演'),
  ...buildMemberEvents(yamagataNames, 'akb-2015-team8-national-tour-yamagata-show', 'yamagata-show', '2015-05-23', '2015-05-28', 'AKB15-S794', ['AKB15-C790', 'AKB15-C791'], 'akb_2015_team8_yamagata_tour_show_and_election_publicity', '山形公演'),
  ...buildMemberEvents(['横道侑里', '太田奈緒'], 'akb-2015-akb48-second-sports-festival-team8-champion', 'sports-festival', '2015-05-09', '2015-05-10', 'AKB15-S795', ['AKB15-C792', 'AKB15-C793'], 'akb_2015_second_sports_festival_team8_championship', '第2回大運動會'),
];
const yamada = newMemberEvents.find((row) => row.member_name_ja === '山田菜々美' && row.topic_group === 'akb_2015_team8_yamagata_tour_show_and_election_publicity');
newMemberEvents.push({
  id: `akb15-member-h137-yamagata-kochi-recorded-message-${personId('廣瀬なつき').slice('akb-person:'.length)}`,
  generation: null, cohort: 'チーム8', member_id: personId('廣瀬なつき'), member_name_ja: '廣瀬なつき',
  event_date: '2015-05-23', announcement_date: '2015-05-23', known_since: '2015-05-28',
  kind: 'official_recorded_member_message_played_at_tour_announcement',
  topic_group: 'akb_2015_team8_yamagata_kochi_stop_recorded_message',
  related_event_id: 'akb-2015-team8-national-tour-yamagata-show', source_ids: ['AKB15-S794'], claim_ids: ['AKB15-C791'],
  verification_status: 'H137 official report says a panel and recorded voice message from 廣瀬なつき announced Kochi as the next location; she is not in the 16 physical performers listed.',
  content_sensitivity: 'public_recorded_member_message; physical attendance explicitly not inferred', member_year_counted: true,
  research_target_tier: 'other_generation_2_topic_research_reference',
  playability: 'research_only; a player may hear the location reveal, learn it later, or miss it; no member response to the player is invented',
  date_precision: 'The recorded message is described as part of the May 23 show; the official retrospective was published May 28.',
  scope_note: 'A recorded voice played at the venue is a public content event, not proof that the named member attended in person.',
});

const newSourcesUpserted = upsert(sources, newSources);
const newClaimsUpserted = upsert(claims, newClaims);
const newEventsUpserted = upsert(events, newEvents);
const newMemberEventsUpserted = upsert(memberEvents, newMemberEvents);

for (const row of newMemberEvents) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  const year = Number(row.event_date.slice(0, 4));
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), year])].sort((a, b) => a - b);
  const recorded = row.kind === 'official_recorded_member_message_played_at_tour_announcement';
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: recorded ? 'date-specific official public recorded member message; no physical appearance inferred' : 'date-specific official public AKB48 Team 8 activity presence; no formal accession or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H137 official source ${recorded ? 'documents a recorded message from' : 'names'} ${row.member_name_ja} in ${row.event_date}; ${recorded ? 'physical attendance not established' : 'activity presence only'}`,
    scope: recorded ? 'This date records a public message played at the concert; it does not establish that the member was physically present.' : 'This dated activity supports public presence in this year only; it does not establish formal accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h137 = {
  id: 'H137',
  subject: '2015 Team 8京都與山形巡演、照片影片回響及第二回大運動會',
  year_range: '2015',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Three official sources verify the Kyoto and Yamagata completed tour reports and the Team 8 championship in the second AKB48 Sports Festival. The Kyoto report closes an earlier public photo-collection/video plan without proving individual photo inclusion. The Yamagata report distinguishes 16 performers from helper 山田菜々美 and a recorded 廣瀬なつき message; the sports-event quick result only names 横道侑里 and 太田奈緒 and announces prizes whose fulfillment remains unknown. Thirty-six member-topic rows share sourced event roles; all identities stay on the unified Team 8/member-year path.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '以官方回顧分開5月17日京都兩場、5月23日山形公演及5月9日第二回AKB48大運動會。京都影片完成只證明官方回顧已稱「制服の羽根」巡演影片完成，不證明玩家照片有投稿或入片；吉田華恋首次全程巡演出演、Lobby相片與兩場不同地方站公告依報告記錄。山形16名表演cast與山田菜々美幫手工作分離，廣瀬なつき預錄聲音不算親身出席；總選海報與公開意氣不推作投票名次。大運動會只為速報具名的横道侑里及太田奈緒建題材，不補完整名冊，獎品公告不當作履行完成。所有地點／在籍資料為日期限定來源切片；玩家可只看、錯過、延後接觸或略過。全批research-only，沒有runtime、存檔、replay或browser實玩證據。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2015-team8-kyoto-yamagata-and-sports-h137.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Delayed video does not imply personal photo inclusion; support, performer and voice-message roles remain distinct; announced sports prizes are not treated as fulfilled.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H137'), h137];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.date = '2026-10-27';

write(`${pack}/sources.json`, newSourcesUpserted);
write(`${pack}/claims.json`, newClaimsUpserted);
write(`${pack}/events.json`, newEventsUpserted);
write(`${pack}/member-events.json`, newMemberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h137-apply-summary.json', {
  batch: 'H137', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
  physical_performer_or_member_role_rows: newMemberEvents.filter((row) => row.kind.startsWith('official_named_member_topic')).length,
  recorded_message_topic_rows: newMemberEvents.filter((row) => row.kind === 'official_recorded_member_message_played_at_tour_announcement').length,
  member_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H137', sources: newSourcesUpserted.length, claims: newClaimsUpserted.length, group_events: newEventsUpserted.length, member_events: newMemberEventsUpserted.length, h137_member_event_rows: newMemberEvents.length, identities: stagedMembers.length, matrix: matrix.counts }));
