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
    id: 'AKB15-S789',
    title: 'AKB48 Team 8官方：長崎巡演完場報告與故鄉演出企劃',
    url: 'https://www.akb48team8.jp/report/list/20141231-02.php',
    published_at: '2014-12-31',
    publication_date_status: 'Official Team 8 post-event report is dated December 31, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_nagasaki_tour_post_event_report_directly_opened',
    observed_via: 'The official recap confirms the Dec 28 concert at Chitosepia Hall, two shows, 16 actual performers drawn from Kyushu and Chugoku/Shikoku, and 28 songs. It lists 森脇由衣 but explicitly says she did not participate. The report recounts 長崎代表 岩﨑萌花 greeting a hometown audience, 高岡薫 playing violin, 濵松里緒菜 winning the same 「姉-1グランプリ」 segment in both shows, and 宮里莉羅 writing 「成」 in a year-review segment. Audience origins and responses are the publisher’s report, not independently sampled or universal.',
    content_sensitivity: 'public_group_performance_and_attributed_report; exclude non-participating member from cast; no universal fan reaction',
    claims: ['AKB15-C780', 'AKB15-C781'],
  },
  {
    id: 'AKB15-S790',
    title: 'AKB48 Team 8官方：山梨巡演、公開的第六站公告與感言',
    url: 'https://www.akb48team8.jp/report/list/event/20150116-02.php',
    published_at: '2015-01-16',
    publication_date_status: 'Official Team 8 post-event report is dated January 16, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_yamanashi_tour_post_event_report_directly_opened',
    observed_via: 'The official recap confirms the Jan 12 Kofu concert, two shows, a 16-member cast, and says most of those performers were on a national-tour stage for the first time. It reports 小栗有以 becoming emotional early in the show and 髙橋彩音’s attributed response; describes local representative 左伴彩佳’s final address; and says a life-size 山田菜々美 panel announced Hyogo with her recorded voice message. Yamada was not in the physical performer list. The page calls the report 「満員御礼」; no independently audited count is supplied.',
    content_sensitivity: 'public_performance_and_attributed_comments; recorded message is not physical attendance',
    claims: ['AKB15-C782', 'AKB15-C783'],
  },
  {
    id: 'AKB15-S791',
    title: 'AKB48 Team 8官方：鳥取巡演、情人節演出及周年公演發表',
    url: 'https://www.akb48team8.jp/report/list/20150220-01.php',
    published_at: '2015-02-20',
    publication_date_status: 'Official Team 8 post-event report is dated February 20, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_tottori_tour_post_event_report_directly_opened',
    observed_via: 'The official recap confirms the Feb 14 Kurayoshi performance and names 16 performers. It says the tour’s first pre-show segment featured 山田菜々美’s 「15の春」 with 太田奈緒 on piano; the Valentine’s Day self-introductions and medley were themed for the date; 「挨拶から始めよう」 had its first performance in this report and was listed as a Green Flash Type-H coupling; four named members used Toyota Winglets in two songs; and 倉野尾成美 pressed the switch that revealed an anniversary-concert announcement. It also describes a ball-toss game and costume send-off for the losing side as a stage segment, not a player penalty.',
    content_sensitivity: 'public_group_performance_and_stage_game; no player punishment or private reaction inferred',
    claims: ['AKB15-C784', 'AKB15-C785'],
  },
  {
    id: 'AKB15-S792',
    title: 'AKB48 Team 8官方：北海道巡演、雪季舞台及山形站公告',
    url: 'https://www.akb48team8.jp/report/list/20150305-01.php',
    published_at: '2015-03-05',
    publication_date_status: 'Official Team 8 post-event report is dated March 5, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_hokkaido_tour_post_event_report_directly_opened',
    observed_via: 'The official recap confirms the Mar 1 Asahikawa concert, a 16-member cast and the hometown opening in which 高岡薫 played violin while 北海道代表 坂口渚沙 sang a solo. It reports first-time Team 8 unit songs, the tennis-racket ball-toss game led by 佐藤朱, Winglet performances, and an envelope read by 早坂つむぎ announcing Yamagata as the tour’s eighth location. “Snowy Hokkaido” appears in the article title; the page does not report weather-related disruption or a specific attendee’s travel.',
    content_sensitivity: 'public_group_performance_and_later_stop_announcement; no weather or travel impact inferred',
    claims: ['AKB15-C786', 'AKB15-C787'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C780',
    claim: 'Team 8官方2014-12-31完場回顧確認12月28日在長崎市チトセピアホール舉行兩場全國巡演，報告記錄28首歌曲及16名實際出演者，從九州7名與中國・四國9名組成；名單列有森脇由衣但同頁明確註明她不參加。',
    source_ids: ['AKB15-S789'],
    event_date: '2014-12-28',
    known_since: '2014-12-31',
    date_precision: 'The report dates the completed shows and supplies a 16-person attendance roster with one listed non-participant explicitly excluded.',
    verification_status: 'official_post_event_report_directly_opened; actual participant count excludes explicitly absent 森脇由衣',
    scope: 'Use only the 16 actual participants as date-specific activity evidence. Reported audience origins and reactions do not establish a player’s attendance or audience-wide response.',
  },
  {
    id: 'AKB15-C781',
    claim: '長崎完場報告記錄岩﨑萌花在故鄉演出、客席回應其自我介紹；高岡薫以小提琴演奏「Everyday、カチューシャ」前奏，濵松里緒菜於兩場「姉-1グランプリ」均獲勝，宮里莉羅揮毫「成」並連結成長與倉野尾成美相遇。這些是官方報告所述的舞台事件與其解讀。',
    source_ids: ['AKB15-S789'],
    event_date: '2014-12-28',
    known_since: '2014-12-31',
    date_precision: 'The named stage items appear in the official report published three days after the shows.',
    verification_status: 'officially_reported_member_roles; paraphrased and attributed, not generalized as fan consensus',
    scope: 'These are public stage topics shared with the Nagasaki event; do not infer private member personality, player response or universal audience reaction.',
  },
  {
    id: 'AKB15-C782',
    claim: 'Team 8官方2015-01-16回顧確認1月12日甲府コラニー文化ホール巡演舉行兩場並列16名演出者，稱其中多數人首次站上全國巡演舞台；午後場唱「今、Happy」、晚場改唱「ヘビーローテーション」，並首次在巡演披露原創曲「へなちょこサポート」。滿場用語只按官方報告標題歸因。',
    source_ids: ['AKB15-S790'],
    event_date: '2015-01-12',
    known_since: '2015-01-16',
    date_precision: 'The official retrospective supplies both show times, a named 16-person roster, and the publication date.',
    verification_status: 'official_post_event_report_directly_opened; “most first time” and full-house wording attributed to official report',
    scope: 'A player might attend either date, follow the later recap or miss the report; source evidence does not reveal the player’s ticket result.',
  },
  {
    id: 'AKB15-C783',
    claim: '甲府報告記錄小栗有以在開場段落落淚、髙橋彩音對該場面作公開回應、山梨代表左伴彩佳作結尾致謝；午後場並以山田菜々美等身大立牌及預錄語音宣布神戶為第六站。山田菜々美未列入16名實際出演者，不能寫成她本人到場。',
    source_ids: ['AKB15-S790'],
    event_date: '2015-01-12',
    known_since: '2015-01-16',
    date_precision: 'All member scenes and the recorded announcement are in the official report of the completed concert.',
    verification_status: 'officially_reported_public_member_moments_and_recorded_message; no physical Yamada appearance inferred',
    scope: 'Keep the official report’s descriptions as attributed scenes; the player may hear the announcement later and need not identify with a member or the audience.',
  },
  {
    id: 'AKB15-C784',
    claim: 'Team 8官方2015-02-20回顧確認2月14日倉吉未來中心鳥取公演及16名出演者。當日巡演首次安排前座，由山田菜々美演唱「15の春」、太田奈緒伴奏；情人節自我介紹及歌曲串燒配合日期，並在此場首次披露原創曲「挨拶から始めよう」。',
    source_ids: ['AKB15-S791'],
    event_date: '2015-02-14',
    known_since: '2015-02-20',
    date_precision: 'The official recap supplies event date, venue, 16-person cast, pre-show and first-performance descriptions.',
    verification_status: 'official_post_event_report_directly_opened; first pre-show on the tour distinguished from any earlier performance of 「15の春」',
    scope: 'The Valentine framing belongs to the stage programme; do not assume a player’s relationship status, school celebration or attendance.',
  },
  {
    id: 'AKB15-C785',
    claim: '鳥取公演報告記錄「挨拶から始めよう」列為AKB48第39張單曲「Green Flash」Type-H的收錄曲，並記倉野尾成美按下開關後揭幕一周年紀念公演公告；報告亦描述東西隊「玉入れ」及落敗隊伍演後變裝送客，屬舞台節目安排。',
    source_ids: ['AKB15-S791'],
    event_date: '2015-02-14',
    known_since: '2015-02-20',
    date_precision: 'The official report attributes the song-performance, announcement reveal and stage-game description to the completed concert.',
    verification_status: 'officially_reported_song_and_stage_segment; game result is not a player consequence',
    scope: 'Do not turn the reported costume send-off into a player penalty or a success/failure resource effect.',
  },
  {
    id: 'AKB15-C786',
    claim: 'Team 8官方2015-03-05回顧確認3月1日旭川市民文化會館北海道公演及16名出演者。北海道代表坂口渚沙在高岡薫小提琴伴奏下獨唱「渚のバルコニー」開場；報告亦記錄團隊首次披露多首unit曲及Winglet演出。',
    source_ids: ['AKB15-S792'],
    event_date: '2015-03-01',
    known_since: '2015-03-05',
    date_precision: 'The official retrospective supplies the event date, venue and 16-name cast.',
    verification_status: 'official_post_event_report_directly_opened; title’s snow wording is not extended to unreported transport effects',
    scope: 'The local-representative opening can support a hometown route, while a distant player may learn about it only from a later report.',
  },
  {
    id: 'AKB15-C787',
    claim: '北海道公演報告記錄佐藤朱以網球拍擊出簽名球至觀眾席後方的高分籃，並在安可後由早坂つむぎ宣讀山形站決定，官方稱之為巡演第八個舉辦地。報告標題提及雪季，但沒有記錄天氣造成活動或交通中斷。',
    source_ids: ['AKB15-S792'],
    event_date: '2015-03-01',
    known_since: '2015-03-05',
    date_precision: 'The named stage activity and next-location announcement are described in the post-event report.',
    verification_status: 'officially_reported_stage_game_and_eighth-location_announcement; no weather disruption inferred',
    scope: 'Treat the next-stop notice as a new option for later travel planning; do not infer the player won a signed ball or attended Hokkaido.',
  },
];

const nagasakiNames = ['中野郁海', '阿部芽唯', '人見古都音', '谷優里', '下尾みう', '濵松里緒菜', '行天優莉奈', '高岡薫', '廣瀬なつき', '福地礼奈', '岩﨑萌花', '倉野尾成美', '吉野未優', '谷口もか', '下青木香鈴', '宮里莉羅'];
const yamanashiNames = ['坂口渚沙', '横山結衣', '谷川聖', '佐藤七海', '早坂つむぎ', '佐藤朱', '舞木香純', '岡部麟', '本田仁美', '清水麻璃亜', '髙橋彩音', '吉川七瀬', '小栗有以', '小田えりな', '佐藤栞', '左伴彩佳'];
const tottoriNames = ['坂口渚沙', '横山結衣', '谷川聖', '佐藤七海', '岡部麟', '本田仁美', '横道侑里', '長久玲奈', '永野芹佳', '太田奈緒', '山田菜々美', '中野郁海', '人見古都音', '下尾みう', '倉野尾成美', '宮里莉羅'];
const hokkaidoNames = ['坂口渚沙', '横山結衣', '谷川聖', '佐藤七海', '早坂つむぎ', '佐藤朱', '舞木香純', '中野郁海', '阿部芽唯', '人見古都音', '谷優里', '下尾みう', '濵松里緒菜', '行天優莉奈', '高岡薫', '廣瀬なつき'];
for (const name of [...nagasakiNames, ...yamanashiNames, ...tottoriNames, ...hokkaidoNames, '山田菜々美']) {
  if (!findPerson(name)) throw new Error(`Missing unified Team 8 identity for H136: ${name}`);
}

const newEvents = [
  {
    id: 'akb-2014-team8-first-national-tour-nagasaki-show', generation: null,
    group_relation: 'Team 8全國巡演第二站在長崎舉行，以長崎代表故鄉演出、區域成員組隊及舞台企劃形成一場地方共演。',
    member_ids: nagasakiNames.map(personId), member_names_ja: nagasakiNames, event_date: '2014-12-28', known_since: '2014-12-31',
    kind: 'completed_nagasaki_tour_show_and_hometown_stage_programme', source_ids: ['AKB15-S789'], claim_ids: ['AKB15-C780', 'AKB15-C781'],
    verification_status: 'Official post-event report confirms two shows and 16 actual performers; 森脇由衣 is excluded because the same report explicitly says she did not participate.',
    actual_attendance: 'The official report says both performances took place, lists 16 actual performers and 28 songs, and recounts a hometown greeting, violin accompaniment, a two-show segment winner and calligraphy. It mentions attendees from several distant prefectures, but does not independently count their origins.',
    playability: 'research_only; a Nagasaki resident may look for a local ticket, a nearby family may prefer the daytime show, or a far-away fan may discover the hometown report later; access and personal attendance remain unknown',
    scope_note: 'Do not convert the reported audience greeting into a universal fan response. A listed member marked absent is not part of this event’s cast.',
    related_event_ids: ['akb-2014-team8-first-national-tour-ishikawa-opening'],
  },
  {
    id: 'akb-2015-team8-first-national-tour-yamanashi-show', generation: null,
    group_relation: '甲府巡演讓多名Team 8成員首次走上全國巡演舞台，山梨代表左伴彩佳在家鄉演出；同日另以立牌及預錄聲音公布下一個地方站。',
    member_ids: yamanashiNames.map(personId), member_names_ja: yamanashiNames, event_date: '2015-01-12', known_since: '2015-01-16',
    kind: 'completed_yamanashi_tour_show_and_recorded_next_stop_announcement', source_ids: ['AKB15-S790'], claim_ids: ['AKB15-C782', 'AKB15-C783'],
    verification_status: 'Official post-event report lists two shows and 16 physical performers; the recorded announcement by 山田菜々美 is represented separately and is not physical attendance.',
    actual_attendance: 'The official recap describes both Kofu shows, a 16-name cast, an opening emotional scene, the local member’s closing words and the first touring performance of 「へなちょこサポート」. It says a life-size panel and recorded voice from 山田菜々美 revealed Hyogo; Yamada is not in the physical cast.',
    playability: 'research_only; a local student, commuter or working fan may choose one show, miss the announcement, or read about both later; no lottery odds or individual ticket result are inferred',
    scope_note: 'Keep the 16-person performer roster separate from the recorded-message segment. 「満員御礼」 is the official publisher’s phrase, not an audited capacity count.',
    related_event_ids: ['akb-2015-team8-hyogo-sixth-tour-stop-announced'],
  },
  {
    id: 'akb-2015-team8-first-national-tour-tottori-show', generation: null,
    group_relation: '鳥取公演把地方代表返鄉、情人節限定舞台企劃、原創歌曲初披露與一周年公演公布放進同一場巡演。',
    member_ids: tottoriNames.map(personId), member_names_ja: tottoriNames, event_date: '2015-02-14', known_since: '2015-02-20',
    kind: 'completed_tottori_tour_show_valentine_programme_and_anniversary_reveal', source_ids: ['AKB15-S791'], claim_ids: ['AKB15-C784', 'AKB15-C785'],
    verification_status: 'Official post-event report confirms the Kurayoshi show and names 16 performers; all theatrical segments remain publisher-attributed.',
    actual_attendance: 'The official recap describes a first-for-the-tour pre-show, Valentine-themed self-introductions and medley, the first performance of 「挨拶から始めよう」, Winglet stage appearances and an anniversary announcement triggered by 倉野尾成美. A ball-toss game and costume send-off are reported stage segments.',
    playability: 'research_only; the same date may be a school, work or family commitment; a player may attend, follow the new song later, or skip the Valentine framing without blocking the anniversary route',
    scope_note: 'Do not infer universal Valentine customs, personal relationships, or player punishment from the stage game and costume send-off. The official setlist numbering has a skipped label; no total is inferred from it.',
    related_event_ids: ['akb-2015-team8-first-anniversary-concert-scheduled'],
  },
  {
    id: 'akb-2015-team8-first-national-tour-hokkaido-show', generation: null,
    group_relation: '旭川巡演從北海道代表坂口渚沙的家鄉開場，並以網球拍玉入れ及後續山形站公布連接下一段巡演。',
    member_ids: hokkaidoNames.map(personId), member_names_ja: hokkaidoNames, event_date: '2015-03-01', known_since: '2015-03-05',
    kind: 'completed_hokkaido_tour_show_and_yamagata_next_stop_announcement', source_ids: ['AKB15-S792'], claim_ids: ['AKB15-C786', 'AKB15-C787'],
    verification_status: 'Official post-event report confirms the Asahikawa performance and 16 named performers; no attendance count or travel disruption is supplied.',
    actual_attendance: 'The official report describes 坂口渚沙 singing a hometown solo with 高岡薫 on violin, new unit performances, a tennis-racket target game and an envelope announcing Yamagata as the eighth tour location.',
    playability: 'research_only; a Hokkaido player may have a nearby route while another player may only see the later report; snow imagery does not force a travel interruption or cancellation outcome',
    scope_note: 'The title mentions snow, but the report does not say service was disrupted. No player is guaranteed to win a signed ball or attend the next location.',
    related_event_ids: ['akb-2015-team8-first-national-tour-tottori-show'],
  },
];

const roleNotes = {
  'nagasaki-show': {
    '岩﨑萌花': 'The official recap frames her appearance as a hometown performance and describes her opening greeting.',
    '高岡薫': 'The official recap names her violin accompaniment to 「Everyday、カチューシャ」.',
    '濵松里緒菜': 'The official recap says she won the 「姉-1グランプリ」 segment at both shows.',
    '宮里莉羅': 'The official recap records her calligraphy of 「成」 and attributes the growth/meeting interpretation to that stage segment.',
    '中野郁海': 'The official recap names her as emcee for the 「姉-1グランプリ」 segment.',
    '下尾みう': 'The official recap says she participated in the night show; this note does not extend her appearance to the daytime cast beyond the listed shared roster.',
  },
  'yamanashi-show': {
    '小栗有以': 'The official report recounts an emotional opening moment involving her; this is an attributed stage scene, not a private diagnosis or player interaction.',
    '髙橋彩音': 'The official report attributes a public response from her to the opening scene; paraphrased rather than presented as player-directed dialogue.',
    '左伴彩佳': 'The official report identifies her as the Yamanashi representative and recounts her closing address.',
  },
  'tottori-show': {
    '山田菜々美': 'The official report names her performing 「15の春」 in the first pre-show segment of this tour.',
    '太田奈緒': 'The official report names her piano accompaniment for 「15の春」.',
    '中野郁海': 'The official report identifies her as the Tottori representative and names her in the opening stage performance and Winglet segment.',
    '岡部麟': 'The official report credits her with designing the Team 8 flag used in the opening performance.',
    '倉野尾成美': 'The official report says she pressed the switch that revealed the one-year anniversary concert announcement.',
    '横山結衣': 'The official report names her among the four members riding Winglets during two songs.',
    '横道侑里': 'The official report names her among the four members riding Winglets during two songs.',
    '永野芹佳': 'The official report names her among the four members riding Winglets during two songs.',
  },
  'hokkaido-show': {
    '坂口渚沙': 'The official report identifies her as the Hokkaido representative and describes her opening solo.',
    '高岡薫': 'The official report names her violin accompaniment for the opening solo.',
    '佐藤朱': 'The official report describes her tennis-racket play sending signed balls toward a high-scoring basket.',
    '早坂つむぎ': 'The official report says she read the announcement naming Yamagata as the next tour location.',
    '横山結衣': 'The official report names her among the four members performing on Winglets.',
    '谷川聖': 'The official report names her among the four members performing on Winglets.',
    '佐藤七海': 'The official report names her among the four members performing on Winglets.',
  },
};

const buildMemberEvents = (names, eventId, key, eventDate, knowledgeDate, sourceId, claimIds, topicGroup, title) => names.map((name) => {
  const member = findPerson(name);
  const role = roleNotes[key]?.[name];
  return {
    id: `akb15-member-h136-${key}-${member.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: name,
    event_date: eventDate, announcement_date: knowledgeDate, known_since: knowledgeDate,
    kind: `official_named_member_topic_${key}`, topic_group: topicGroup,
    related_event_id: eventId, source_ids: [sourceId], claim_ids: claimIds,
    verification_status: `H136 official Team 8 report names ${name} in this dated group event; ${role ?? 'shared public group-stage presence only; no separate personal moment inferred'}`,
    content_sensitivity: 'public_member_performance_metadata', member_year_counted: true,
    research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; the player may follow the hometown or group theme, learn later, defer a 推し choice, choose another member or skip without losing a route',
    date_precision: 'The official retrospective names this member in the completed event; formal accession and continuous membership are not inferred.',
    scope_note: `${title} ${role ?? 'This is one shared group topic, not an individual highlight.'} No player attendance, private response, affection or universal fan reaction is inferred.`,
  };
});

const newMemberEvents = [
  ...buildMemberEvents(nagasakiNames, 'akb-2014-team8-first-national-tour-nagasaki-show', 'nagasaki-show', '2014-12-28', '2014-12-31', 'AKB15-S789', ['AKB15-C780', 'AKB15-C781'], 'akb_2014_team8_nagasaki_tour_show', '長崎公演'),
  ...buildMemberEvents(yamanashiNames, 'akb-2015-team8-first-national-tour-yamanashi-show', 'yamanashi-show', '2015-01-12', '2015-01-16', 'AKB15-S790', ['AKB15-C782', 'AKB15-C783'], 'akb_2015_team8_yamanashi_tour_show', '山梨公演'),
  ...buildMemberEvents(tottoriNames, 'akb-2015-team8-first-national-tour-tottori-show', 'tottori-show', '2015-02-14', '2015-02-20', 'AKB15-S791', ['AKB15-C784', 'AKB15-C785'], 'akb_2015_team8_tottori_tour_show', '鳥取公演'),
  ...buildMemberEvents(hokkaidoNames, 'akb-2015-team8-first-national-tour-hokkaido-show', 'hokkaido-show', '2015-03-01', '2015-03-05', 'AKB15-S792', ['AKB15-C786', 'AKB15-C787'], 'akb_2015_team8_hokkaido_tour_show', '北海道公演'),
];

const yamanashi = newMemberEvents.find((row) => row.member_name_ja === '左伴彩佳');
newMemberEvents.push({
  id: `akb15-member-h136-yamanashi-recorded-hyogo-message-${personId('山田菜々美').slice('akb-person:'.length)}`,
  generation: null, cohort: 'チーム8', member_id: personId('山田菜々美'), member_name_ja: '山田菜々美',
  event_date: '2015-01-12', announcement_date: '2015-01-12', known_since: '2015-01-16',
  kind: 'official_recorded_member_message_played_at_tour_announcement',
  topic_group: 'akb_2015_team8_yamanashi_hyogo_stop_recorded_message',
  related_event_id: 'akb-2015-team8-first-national-tour-yamanashi-show',
  source_ids: ['AKB15-S790'], claim_ids: ['AKB15-C783'],
  verification_status: 'H136 official recap says a recorded voice message from 山田菜々美 accompanied her life-size panel announcing Hyogo; she is not in the 16 physical performers listed for the Kofu show.',
  content_sensitivity: 'public_recorded_member_message; physical attendance explicitly not inferred', member_year_counted: true,
  research_target_tier: 'other_generation_2_topic_research_reference',
  playability: 'research_only; the player may hear the location reveal at the venue, receive the news second-hand or discover it in the later report; no personal response is attributed to the member',
  date_precision: 'The recorded announcement is described as part of the Jan 12 concert; the official recap was published Jan 16.',
  scope_note: 'A recorded voice-message played during a group concert is a dated public content event, not proof that the named member attended in person.',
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
    verification_status: `H136 official report ${recorded ? 'documents a recorded message from' : 'names'} ${row.member_name_ja} in ${row.event_date}; ${recorded ? 'physical attendance not established' : 'activity presence only'}`,
    scope: recorded ? 'This date records a public message played at the concert; it does not establish that the member was physically present.' : 'This dated public activity proves presence in this year only; it does not establish formal accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
  if (!person.verification_status?.includes(`H136 official report names ${row.member_name_ja}`)) {
    person.verification_status = `${person.verification_status ?? 'staged_secondary_requires_interval_review'}; H136 official Team 8 report adds dated 2014–2015 public tour activity; no formal continuous interval inferred`;
  }
}

const h136 = {
  id: 'H136',
  subject: '2014–2015 Team 8首輪全國巡演：長崎、甲府、鳥取與旭川完成場次',
  year_range: '2014–2015',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Four official post-event reports verify the Nagasaki, Yamanashi, Tottori and Hokkaido stops, their published physical performer lists and attributed stage programmes. Sixty-four date-limited cast topics share the four group shows, and one additional topic records a public pre-recorded message played at Kofu without counting the absent member as a physical performer. All use the unified Team 8/member-year path; no new accession or continuous membership period is inferred.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '以四份官方完場回顧補全首輪最初五站中石川以外的長崎、山梨、鳥取及北海道報告。長崎名單雖列森脇由衣，同頁明載不參加，必須排除於16名實際cast；甲府16名實體演出者與山田菜々美的立牌／預錄語音分開，語音是公開內容活動但不代表本人在場；鳥取情人節舞台、前座、歌曲初披露及一周年揭幕均只按官方報道；北海道標題有雪，但不推演交通中斷。為64名實際cast建立共享同場題材，另為山田的預錄公開訊息建立一筆非實體出席候選。年齡、工作、縣域、交通、票務與是否只讀回顧形成可選玩家遭遇；拒絕、錯過、日後入坑均不鎖路。全批research-only，沒有runtime、存檔、replay或browser實玩證據。',
  evidence: [
    `${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`,
    'data/research/2026-10-25-member-chronology/staged-members.json',
    'docs/research/akb-2014-15-team8-remaining-tour-stops-h136.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Explicitly marked absences remain absent, the recorded Hyogo announcement is not physical attendance, and snow imagery does not create a transport event.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H136'), h136];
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
write('output/r15-h136-apply-summary.json', {
  batch: 'H136', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
  physical_cast_topic_rows: newMemberEvents.filter((row) => row.kind.startsWith('official_named_member_topic')).length,
  recorded_message_topic_rows: newMemberEvents.filter((row) => row.kind === 'official_recorded_member_message_played_at_tour_announcement').length,
  unique_member_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H136', sources: newSourcesUpserted.length, claims: newClaimsUpserted.length, group_events: newEventsUpserted.length, member_events: newMemberEventsUpserted.length, h136_member_event_rows: newMemberEvents.length, identities: stagedMembers.length, matrix: matrix.counts }));
