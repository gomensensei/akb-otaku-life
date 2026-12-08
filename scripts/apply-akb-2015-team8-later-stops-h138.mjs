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
const maintainedTourIndex = sources.find((row) => row.id === 'AKB15-S782');
if (!maintainedTourIndex) throw new Error('Missing maintained Team 8 tour index AKB15-S782');
maintainedTourIndex.observed_via = 'The official Team 8 tour archive labels the first five announced stops—Komatsu on Dec 23, Nagasaki on Dec 28, Kofu on Jan 12, Kurayoshi on Feb 14 and Asahikawa on Mar 1—as 公演終了, and also lists the later Hyogo show and April 3 anniversary concert. This is a currently maintained retrospective index; the date when each completion label was added is not shown. Each venue heading comes before its own date: it pairs Miyazaki with September 12, 2015 and Nagano with September 23, 2015, agreeing with the direct Miyazaki announcement and completed report. The index alone gives no full cast or player attendance.';

const newSources = [
  {
    id: 'AKB15-S796', title: 'AKB48 Team 8官方：全國巡演高知縣公演完場回顧',
    url: 'https://www.akb48team8.jp/report/list/20150717-02.php', published_at: '2015-07-17',
    publication_date_status: 'Official post-event report is dated July 17, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_kochi_tour_post_event_report_directly_opened',
    observed_via: 'The official report confirms the July 11 Kochi show, a 16-member main cast and 横道侑里’s separate helper role. It describes Kochi representative 廣瀬なつき’s solo opening, Kochi-style arrangement, her center performance, four Shikoku members as 「四国のフィギュア」, 小栗有以’s birthday challenge, and Shiga/Okayama tour announcements. The report gives no individual ticket outcome or player attendance.',
    content_sensitivity: 'public_group_performance_and_member_roles; no player access or private response inferred', claims: ['AKB15-C794'],
  },
  {
    id: 'AKB15-S797', title: 'AKB48 Team 8官方：栃木縣本田仁美凱旋公演回顧',
    url: 'https://www.akb48team8.jp/report/list/20150821-01.php', published_at: '2015-08-21',
    publication_date_status: 'Official post-event report is dated August 21, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_tochigi_tour_post_event_report_directly_opened',
    observed_via: 'The report confirms the August 15 Tochigi show, names 16 main performers and two helper members for 18 total members. It describes 本田仁美’s hometown opening and first five center songs, 吉川七瀬 and 本田仁美 impersonation segments, a 「ハロウィン・ナイト」 choreography lesson, venue displays, a visitor questionnaire and limited campaign. It then points to Miyazaki as the next planned stop on September 12.',
    content_sensitivity: 'public_group_performance_and_venue_activities; no questionnaire response or prize win inferred', claims: ['AKB15-C795'],
  },
  {
    id: 'AKB15-S798', title: 'AKB48 Team 8官方：宮崎縣秋祭巡演完場回顧',
    url: 'https://www.akb48team8.jp/report/kyushu/20150925-290716712618011.php', published_at: '2015-09-25',
    publication_date_status: 'Official post-event report is dated September 25, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_miyazaki_tour_post_event_report_directly_opened',
    observed_via: 'The report explicitly dates the completed Miyazaki show to September 12, 2015 and describes the 「ミヤザキ秋のエイト祭り」, four named Team 8 stall members, a dance lesson with three AKB members dropping in, a festival-style opening, two photo-allowed songs, and 16 concert performers. It records 谷口もか’s attributed hometown speech and a closing performance of 「チャンスの順番」 with 太田奈緒 on piano. The maintained official tour index pairs Miyazaki with September 12 and Nagano with September 23.',
    content_sensitivity: 'public_group_performance_and_festival; member speech is source-attributed, not player-directed', claims: ['AKB15-C796', 'AKB15-C797'],
  },
  {
    id: 'AKB15-S799', title: 'AKB48 Team 8官方：宮崎秋祭巡演事前活動與出演名單',
    url: 'https://www.akb48team8.jp/news/list/20150728-01.php', published_at: '2015-07-28',
    publication_date_status: 'Official event-detail announcement is dated July 28, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_miyazaki_tour_pre_event_detail_directly_opened',
    observed_via: 'Before the event, the official notice scheduled the Miyazaki 「ミヤザキ秋のエイト祭り」 on September 12 in 都城市, with stalls before the concert, four named stall members, a planned dance lesson, a 16-member concert lineup and a listed 4,800-yen ticket price. It said full ticket-release details would be announced later and warned that health could change the cast; it does not establish any individual purchase or attendance.',
    content_sensitivity: 'public_schedule_and_ticket_offer; planned details kept distinct from completed event', claims: ['AKB15-C796', 'AKB15-C797'],
  },
  {
    id: 'AKB15-S800', title: 'AKB48 Team 8官方：幕張大握手會中的「エイトの日」特別活動',
    url: 'https://www.akb48team8.jp/report/list/20150811-01.php', published_at: '2015-08-11',
    publication_date_status: 'Official post-event report is dated August 11, 2015 and was directly opened.', retrieved_at: '2026-10-27',
    source_level: 'A_official_eito_no_hi_event_report_directly_opened',
    observed_via: 'The report says Team 8 held a one-hour special event at Makuhari Messe on August 8, the second day of the three-day handshake event for AKB48’s 40th single 「僕たちは戦わない」. It names ten members for 「汚れている真実」, says 47 members appeared for 「47の素敵な街へ」 in a version replacing prefecture calls with member names, names 太田奈緒 as host with 山田菜々美 assisting, and says NOTTV broadcast was planned soon; it does not explain event access or confirm the later broadcast.',
    content_sensitivity: 'public_group_event_with_handshake-venue context; access and later broadcast remain unverified', claims: ['AKB15-C798'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C794', claim: 'Team 8官方完場回顧確認2015年7月11日高知縣公演；主舞台列16名出演者，横道侑里另以「お手伝いメンバー」部分出現。高知代表廣瀬なつき在前座solo演出，並以中心位置唱「47の素敵な街へ」；四名四國成員另演「四国のフィギュア」。同場公告滋賀及岡山後續站，並記小栗有以的生日挑戰。', source_ids: ['AKB15-S796'], event_date: '2015-07-11', known_since: '2015-07-17', date_precision: 'Official post-event report names the date, 16 performers and separate partial helper role.', verification_status: 'official completed report; main cast and helper kept separate', scope: 'No source proves individual player ticket access, travel, attendance, or a private member interaction. The official speech and stage reactions remain publisher-attributed.',
  },
  {
    id: 'AKB15-C795', claim: 'Team 8官方回顧確認2015年8月15日栃木縣公演：16名主舞台成員加兩名部分出現的協助成員，共18人。栃木代表本田仁美在開場連任五曲center；吉川七瀬及本田仁美各有模仿企劃，本田亦教「ハロウィン・ナイト」舞步。會場有車輛展示、問卷、幼少照片猜人及限定抽獎；是否完成問卷、抽中或進場仍未知。', source_ids: ['AKB15-S797'], event_date: '2015-08-15', known_since: '2015-08-21', date_precision: 'Official post-event report supplies the completed performance date and role-separated cast.', verification_status: 'official completed report; 16 performers and two helper members distinguished', scope: 'Questionnaire completion, sticker availability after depletion, campaign rules and any individual win are not inferred. The report only scheduled Miyazaki as the next stop.',
  },
  {
    id: 'AKB15-C796', claim: 'AKB48 Team 8官方事前公告將「ミヤザキ秋のエイト祭り」排於2015年9月12日、宮崎縣都城市，計劃演前屋台、舞蹈講座及16人出演，票價列4,800円；9月25日完場報告明確記同年9月12日活動完成，並列16名演出者與另行負責屋台的横山結衣、谷川聖、佐藤七海、岡部麟。三位AKB成員中西智代梨、中村麻里子、島田晴香在舞蹈講座飛入參加。', source_ids: ['AKB15-S798', 'AKB15-S799'], event_date: '2015-09-12', known_since: '2015-09-25', date_precision: 'Pre-event announcement and post-event report both explicitly date the Miyazaki festival to September 12.', verification_status: 'official pre-event schedule cross-checked against completed event report; plan/completion separated', scope: 'The pre-event notice says ticket-release details would follow and warns that cast may change. The completed report names the event cast and activities; neither proves the player had a ticket, used a stall, or joined the dance lesson.',
  },
  {
    id: 'AKB15-C797', claim: '官方維護中的Team 8全國巡演總覽按「先列地點標題、再列日期」編排：宮崎県公演標題下方列2015年9月12日，長野県公演標題下方列9月23日。2015年7月28日宮崎事前公告及9月25日完場回顧亦均明確寫9月12日；因此沒有宮崎日期衝突，9月23日屬長野公演。', source_ids: ['AKB15-S782', 'AKB15-S798', 'AKB15-S799'], event_date: '2015-09-12', known_since: '2026-10-27', date_precision: 'The official archive heading/date pairing agrees with both direct Miyazaki event pages.', verification_status: 'official archive pairing cross-checked against direct Miyazaki announcement and completed report; no date conflict', scope: 'Read each archive date under its preceding venue heading. Do not associate the Nagano September 23 date with Miyazaki.',
  },
  {
    id: 'AKB15-C798', claim: 'AKB48 Team 8官方回顧確認「エイトの日」特別活動於2015年8月8日在幕張メッセ舉行，位於「僕たちは戦わない」40th單曲大握手會三日活動的第二日。十名成員演「汚れている真実」，官方稱47名成員登場唱改用成員姓名的「47の素敵な街へ」；太田奈緒主持、山田菜々美協助。官方說活動之後預定在NOTTV播出，但該報告不證明播出已完成，也不提供入場資格。', source_ids: ['AKB15-S800'], event_date: '2015-08-08', known_since: '2015-08-11', date_precision: 'Post-event official report dates the handshake venue event and describes the reported 47-member appearance.', verification_status: 'official post-event report; complete 47-name roster and access rules not published in this source', scope: 'The handshake-event venue context is not proof the special segment was open to every visitor or required a specific purchase. The NOTTV note is scheduled-only; no member-player dialogue is invented.',
  },
];

const kochiNames = ['小栗有以','佐藤栞','永野芹佳','太田奈緒','山田菜々美','濵咲友菜','中野郁海','阿部芽唯','人見古都音','谷優里','下尾みう','濵松里緒菜','行天優莉奈','高岡薫','廣瀬なつき','倉野尾成美'];
const tochigiNames = ['岡部麟','本田仁美','清水麻璃亜','髙橋彩音','吉川七瀬','小栗有以','小田えりな','佐藤栞','左伴彩佳','藤村菜月','横道侑里','服部有菜','山本亜依','橋本陽菜','北玲名','長久玲奈'];
const miyazakiNames = ['坂口渚沙','舞木香純','永野芹佳','太田奈緒','山田菜々美','中野郁海','下尾みう','行天優莉奈','吉田華恋','福地礼奈','岩﨑萌花','倉野尾成美','吉野未優','谷口もか','下青木香鈴','宮里莉羅'];
const miyazakiStallNames = ['横山結衣','谷川聖','佐藤七海','岡部麟'];
const eitoOpeningNames = ['坂口渚沙','横山結衣','谷川聖','佐藤七海','本田仁美','横道侑里','永野芹佳','山田菜々美','中野郁海','倉野尾成美'];
const eitoRoleNames = [...new Set([...eitoOpeningNames, '太田奈緒'])];
for (const name of [...kochiNames, '横道侑里', ...tochigiNames, '吉田華恋', '倉野尾成美', ...miyazakiNames, ...miyazakiStallNames, ...eitoRoleNames]) {
  if (!findPerson(name)) throw new Error(`Missing unified identity for H138: ${name}`);
}

const newEvents = [
  {
    id: 'akb-2015-team8-national-tour-kochi-show', generation: null,
    group_relation: '高知家鄉站把地方音樂、四國共同舞台與下一站公告連起來，另記一位分時協助成員。',
    member_ids: [...kochiNames, '横道侑里'].map(personId), member_names_ja: [...kochiNames, '横道侑里'], event_date: '2015-07-11', known_since: '2015-07-17',
    kind: 'completed_kochi_tour_show_with_hometown_center_and_helper', source_ids: ['AKB15-S796'], claim_ids: ['AKB15-C794'],
    verification_status: 'Official retrospective lists 16 physical performers and separately identifies 横道侑里 as a helper; future Shiga/Okayama stops were announced at the show.',
    actual_attendance: 'The official report lists 16 main performers, with 横道侑里 separately as a partial helper. 廣瀬なつき opened solo, centered 「47の素敵な街へ」, and joined three other Shikoku members for 「四国のフィギュア」. 小栗有以 completed the birthday challenge; the official recap says the next planned tour stop was Tochigi after Shiga and Okayama announcements.',
    playability: 'research_only; a player may follow the hometown stop, hear the next destinations as delayed news, attend only if an independent access path later verifies, or miss/skip the show',
    scope_note: 'The official account of applause and tears is attributed to the recap; it is not a universal audience response or invented member-player interaction.',
    related_event_ids: ['akb-2015-team8-national-tour-yamagata-show'],
  },
  {
    id: 'akb-2015-team8-national-tour-tochigi-show', generation: null,
    group_relation: '栃木凱旋公演以本田仁美為中心，讓回鄉舞台、模仿演出、舞蹈教學與場外活動各有不同入口。',
    member_ids: [...tochigiNames, '吉田華恋', '倉野尾成美'].map(personId), member_names_ja: [...tochigiNames, '吉田華恋', '倉野尾成美'], event_date: '2015-08-15', known_since: '2015-08-21',
    kind: 'completed_tochigi_hometown_tour_show_with_helpers', source_ids: ['AKB15-S797'], claim_ids: ['AKB15-C795'],
    verification_status: 'Official retrospective names 16 performers and two helper members; all 18 were reported in the live event, with helpers distinguished.',
    actual_attendance: '本田仁美 centered the first five songs, 吉川七瀬 and 本田仁美 each performed impersonation segments, and 本田仁美 led a 「ハロウィン・ナイト」 choreography lesson. Venue activities included vehicles, a questionnaire, photo quiz and limited campaign; no individual outcome is known.',
    playability: 'research_only; the player may be drawn by a hometown return, choreography, venue quiz or a later report, but access and any campaign result remain conditional',
    scope_note: 'Questionnaire response and prize receipt are not inferred. The official report only identifies planned next-stop Miyazaki.',
    related_event_ids: ['akb-2015-team8-national-tour-kochi-show', 'akb-2015-team8-national-tour-miyazaki-festival'],
  },
  {
    id: 'akb-2015-team8-national-tour-miyazaki-festival', generation: null,
    group_relation: '宮崎凱旋站把屋台、前座盆踊、可拍攝歌曲及家鄉代表谷口もか的公開演出放在同一個「秋のエイト祭り」日程。',
    member_ids: [...miyazakiNames, ...miyazakiStallNames].map(personId), member_names_ja: [...miyazakiNames, ...miyazakiStallNames], event_date: '2015-09-12', known_since: '2015-09-25',
    kind: 'completed_miyazaki_hometown_tour_and_festival', source_ids: ['AKB15-S798', 'AKB15-S799'], claim_ids: ['AKB15-C796', 'AKB15-C797'],
    verification_status: 'Direct pre-event notice, completed report and correctly paired official tour-index entry all date Miyazaki September 12; the September 23 entry belongs to Nagano.',
    actual_attendance: 'The post-event report lists 16 concert performers and four Team 8 members running stalls. Three AKB members joined the planned dance lesson. 谷口もか opened 「一歩目音頭」, later gave an attributed hometown speech and closed with 「チャンスの順番」 accompanied by 太田奈緒. Two songs allowed audience photography and some members also took photos.',
    playability: 'research_only; a local player may choose one authorized festival stall only if ticket access is achieved, a distant player may follow the report, or the player may skip the event and learn about it later',
    scope_note: 'The official sources agree on September 12 for Miyazaki and September 23 for Nagano. Do not infer player photos, stall participation, ticket purchase, or access to the three visiting AKB members.',
    related_event_ids: ['akb-2015-team8-national-tour-tochigi-show'],
  },
  {
    id: 'akb-2015-team8-eito-no-hi-makuhari-special-event', generation: null,
    group_relation: '幕張握手會期間的「エイトの日」活動用姓名取代「47の素敵な街へ」慣常縣名應援，並安排十人單曲演出及團體遊戲。',
    member_ids: eitoRoleNames.map(personId), member_names_ja: eitoRoleNames, event_date: '2015-08-08', known_since: '2015-08-11',
    kind: 'completed_eito_no_hi_special_event_at_handshake_venue', source_ids: ['AKB15-S800'], claim_ids: ['AKB15-C798'],
    verification_status: 'Official report says 47 members appeared for a group song but names a ten-member opener lineup and two event hosts; it does not list all 47 identities or access rules.',
    actual_attendance: 'The event lasted one hour in Makuhari during the 40th-single handshake weekend. The report says 47 members appeared for the name-call version of 「47の素敵な街へ」, while the named ten-person lineup opened with 「汚れている真実」. The event also had challenge games and an announced forthcoming NOTTV broadcast whose later completion is not verified here.',
    playability: 'research_only; a player at the venue may or may not have had access to the special segment; a remote player may learn from a later official report or scheduled broadcast only if subsequently confirmed',
    scope_note: 'Do not infer every handshake attendee could enter, a purchase was sufficient, or that the scheduled NOTTV programme aired. The report does not give the complete 47-member roster.',
    related_event_ids: ['akb-2015-team8-national-tour-kochi-show', 'akb-2015-team8-national-tour-tochigi-show'],
  },
];

const roleNotes = {
  'kochi-show': {
    '廣瀬なつき': 'The official report names her solo opening, hometown representation, center role, Shikoku unit and the closing speech/performance; all remain stage/public-recap facts.',
    '横道侑里': 'The official report lists her separately as a partial helper at the merchandise area, outside the 16 main performers.',
    '小栗有以': 'The official report names her challenge to recite all Team 8 member birthdays.',
    '濵松里緒菜': 'The official report names her in the four-member Shikoku unit song.',
    '行天優莉奈': 'The official report names her in the four-member Shikoku unit song.',
    '高岡薫': 'The official report names her in the four-member Shikoku unit song.',
    '濵咲友菜': 'The official report names her in the opening act and later Shiga location announcement.',
    '人見古都音': 'The official report describes her receiving the Okayama location announcement.',
    '中野郁海': 'The official report names her in a comedy segment and in the published cast list.',
    '太田奈緒': 'The official report names her piano accompaniment for the closing song.',
  },
  'tochigi-show': {
    '本田仁美': 'The official report identifies her as the Tochigi representative and describes her hometown opening, first-five-song center role, impersonation and choreography lesson.',
    '吉川七瀬': 'The official report names her solo MC and member impersonation segment.',
    '小栗有以': 'The official report names her in the opening comedy bit with 横道侑里 and helper 倉野尾成美.',
    '横道侑里': 'The official report names her in the opening comedy bit.',
    '小田えりな': 'The official set list names her vocal part with 左伴彩佳 piano and 長久玲奈 guitar.',
    '左伴彩佳': 'The official set list names her piano accompaniment for 「さよならクロール」.',
    '長久玲奈': 'The official set list names her guitar accompaniment for 「さよならクロール」.',
    '吉田華恋': 'The official report lists her separately as a partial helper, not among the 16 principal cast.',
    '倉野尾成美': 'The official report lists her separately as a partial helper and names her in the opening comedy bit.',
  },
  'miyazaki-festival': {
    '谷口もか': 'The official report identifies her as the Miyazaki representative, festival opening participant and source-attributed speaker before the closing song.',
    '横山結衣': 'The official report names her as a separate stall operator; it does not place her in the 16-person concert cast.',
    '谷川聖': 'The official report names her as a separate stall operator; it does not place her in the 16-person concert cast.',
    '佐藤七海': 'The official report names her as a separate stall operator; it does not place her in the 16-person concert cast.',
    '岡部麟': 'The official report names her as a separate stall operator; it does not place her in the 16-person concert cast.',
    '太田奈緒': 'The official report names her piano accompaniment for 「チャンスの順番」.',
  },
  'eito-day': {
    '太田奈緒': 'The official report names her as the event host.',
    '山田菜々美': 'The official report names her as assistant host and in the ten-member opening song lineup.',
  },
};
const makeRows = (names, key, eventId, date, knownSince, sourceIds, claimIds, topicGroup, title) => names.map((name) => {
  const member = findPerson(name);
  const role = roleNotes[key]?.[name];
  return {
    id: `akb15-member-h138-${key}-${member.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: name,
    event_date: date, announcement_date: knownSince, known_since: knownSince,
    kind: `official_named_member_topic_${key}`, topic_group: topicGroup,
    related_event_id: eventId, source_ids: sourceIds, claim_ids: claimIds,
    verification_status: `H138 official source names ${name} in this dated public activity; ${role ?? 'one shared group-work topic only; no individual highlight inferred'}`,
    content_sensitivity: 'public_group_performance_or_event_metadata', member_year_counted: true,
    research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; the player can attend only on an eligible path, follow selected parts, learn later, choose another interest, defer 推し choice or skip',
    date_precision: 'Official event report identifies dated public activity only; formal accession and continuous membership are not inferred.',
    scope_note: `${title}. ${role ?? 'Shared sourced group-work topic only.'} Player access and reaction are unknown; no private member-player exchange is claimed.`,
  };
});
const newMemberEvents = [
  ...makeRows([...kochiNames, '横道侑里'], 'kochi-show', 'akb-2015-team8-national-tour-kochi-show', '2015-07-11', '2015-07-17', ['AKB15-S796'], ['AKB15-C794'], 'akb_2015_team8_kochi_tour_hometown_stage_and_helper', '高知公演'),
  ...makeRows([...tochigiNames, '吉田華恋', '倉野尾成美'], 'tochigi-show', 'akb-2015-team8-national-tour-tochigi-show', '2015-08-15', '2015-08-21', ['AKB15-S797'], ['AKB15-C795'], 'akb_2015_team8_tochigi_hometown_tour_and_venue_activities', '栃木公演'),
  ...makeRows([...miyazakiNames, ...miyazakiStallNames], 'miyazaki-festival', 'akb-2015-team8-national-tour-miyazaki-festival', '2015-09-12', '2015-09-25', ['AKB15-S798', 'AKB15-S799'], ['AKB15-C796', 'AKB15-C797'], 'akb_2015_team8_miyazaki_tour_festival_and_hometown_story', '宮崎秋祭'),
  ...makeRows(eitoRoleNames, 'eito-day', 'akb-2015-team8-eito-no-hi-makuhari-special-event', '2015-08-08', '2015-08-11', ['AKB15-S800'], ['AKB15-C798'], 'akb_2015_team8_eito_no_hi_handshake_venue_event', 'エイトの日特別活動'),
];

const sourcesUpserted = upsert(sources, newSources);
const sourceSchedule = sourcesUpserted.find((row) => row.id === 'AKB15-S782');
if (!sourceSchedule) throw new Error('Missing existing official Team 8 tour archive source AKB15-S782');
sourceSchedule.claims = [...new Set([...(sourceSchedule.claims ?? []), 'AKB15-C797'])];
sourceSchedule.observed_via = maintainedTourIndex.observed_via;
const claimsUpserted = upsert(claims, newClaims);
const eventsUpserted = upsert(events, newEvents);
const memberEventsUpserted = upsert(memberEvents, newMemberEvents);

for (const row of newMemberEvents) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2015])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific official public AKB48 Team 8 activity presence; no formal accession or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H138 official source names ${row.member_name_ja} in dated 2015 public activity; membership interval remains unknown.`,
    scope: 'This dated activity supports presence at this public group activity only; it does not establish accession, departure, or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h138 = {
  id: 'H138', subject: '2015 Team 8高知、栃木、宮崎巡演與幕張「エイトの日」', year_range: '2015',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Five official reports/announcements verify the completed Kochi, Tochigi and Miyazaki tour stops plus the Makuhari Eito no Hi event. The maintained official tour index lists each venue before its date: Miyazaki is September 12 and Nagano is September 23, agreeing with the direct Miyazaki announcement and report. Named Team 8 casts, helper/stall roles, ten-person opening-song lineup and two hosts are shared event topics; the special-event report does not identify the full 47-person roster or explain access. Sixty-six member-topic rows link to existing canonical identities and add only date-specific 2015 slices.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '依官方完場回顧分開7月11日高知16人主cast與横道侑里協力、8月15日栃木16人主cast與吉田華恋／倉野尾成美協力、9月12日宮崎16人演出者與四位屋台成員，以及8月8日幕張「エイトの日」特別活動的十人開場名單與兩位主持。官方巡演總覽標題先列地點、再列日期：宮崎為9月12日，長野為9月23日，與直接宮崎來源一致。宣傳、排程、完場和個人玩家到場／購買／抽獎分開。大握手會期間不推定特別活動入場資格，NOTTV只保留預定播出；所有候選仍research-only，玩家可不參加、只看一部分、錯過、略過或後來才認識。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2015-team8-kochi-tochigi-miyazaki-and-eito-day-h138.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Official archive venue/date pairing confirms Miyazaki September 12 and Nagano September 23. Performers, helper/stall roles and venue event context are distinct. Ticket access, player attendance, campaign outcomes and the scheduled NOTTV broadcast remain unknown.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H138'), h138];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.date = '2026-10-27';

write(`${pack}/sources.json`, sourcesUpserted);
write(`${pack}/claims.json`, claimsUpserted);
write(`${pack}/events.json`, eventsUpserted);
write(`${pack}/member-events.json`, memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h138-apply-summary.json', {
  batch: 'H138', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
  distinct_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  member_year_pairs: [...new Set(newMemberEvents.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`))].length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H138', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h138_member_event_rows: newMemberEvents.length, identities: stagedMembers.length, matrix: matrix.counts }));
