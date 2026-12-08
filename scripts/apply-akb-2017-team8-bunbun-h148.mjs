import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const findPerson = (name) => {
  const matches = stagedMembers.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error('Expected exactly one canonical identity for ' + name + '; found ' + matches.length);
  return matches[0];
};
const ids = (names) => names.map((name) => findPerson(name).id);

const quotedMembers = [
  { name: '小栗有以', kind: 'first_recording_public_comment_on_new_member_facets', note: 'The article attributes to her a reflection that other members were showing new facets and that she hoped to do better in later recordings. This is a published interview paraphrase, not a claim about the broadcast outcome.' },
  { name: '倉野尾成美', kind: 'first_recording_public_comment_on_growth', note: 'The article attributes to her excitement about Team 8 receiving its first terrestrial regular show and a wish to grow alongside the program. This is a reported public statement, not a private motive.' },
  { name: '坂口渚沙', kind: 'first_recording_public_comment_on_public_recording', note: 'The article attributes to her a description of the public recording and fan-participation games as a new format. This does not prove any reader or player attended.' },
  { name: '横山結衣', kind: 'first_recording_public_comment_on_team8_identity', note: 'The article attributes to her the aim of showing the distinct traits of members representing Japan’s 47 prefectures. This is a reported public interview statement, not evidence of every prefecture or all members appearing in every episode.' },
  { name: '永野芹佳', kind: 'first_recording_public_comment_on_song_idea', note: 'The article attributes to her a wish to try Wink’s 「淋しい熱帯魚」 choreography in the nostalgic-song segment. A stated wish is not evidence that she later performed it.' },
];
const finaleRoster = ['坂口渚沙','佐藤七海','早坂つむぎ','佐藤朱','舞木香純','岡部麟','本田仁美','吉川七瀬','小栗有以','小田えりな','横道侑里','長久玲奈','永野芹佳','太田奈緒','山田菜々美','中野郁海','濵松里緒菜','行天優莉奈','倉野尾成美','谷口もか'];
const newSources = [
  {
    id: 'AKB15-S845', title: 'B.L.T.web：Team 8初冠節目首日收錄後訪問與成員公開說法',
    url: 'https://bltweb.jp/2017/01/25/akb48-%E3%83%81%E3%83%BC%E3%83%A0%EF%BC%98%E3%81%AE%E5%86%A0%E7%95%AA%E7%B5%84%E3%82%B9%E3%82%BF%E3%83%BC%E3%83%88%EF%BC%81%E3%80%80%E5%80%89%E9%87%8E%E5%B0%BE%E3%80%8C%E7%95%AA%E7%B5%84%E3%81%A8/',
    published_at: '2017-01-25', publication_date_status: 'B.L.T.web page directly opened; dated January 25, 2017.', retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_interview_directly_opened',
    observed_via: 'The interview says it followed the first recording day of Team 8’s first terrestrial crown program. It describes character comedy, songs, dance and games, and says Hulu members selected by lottery could be invited to public recordings and join some games. It attributes comments to 小栗有以、倉野尾成美、坂口渚沙、横山結衣 and 永野芹佳. The article is not a full episode transcript or complete episode-by-episode cast list.',
    content_sensitivity: 'public media interview; paraphrase only; no private dialogue or audience consensus inferred', claims: ['AKB15-C845'],
  },
  {
    id: 'AKB15-S846', title: 'AKB48 Team 8官方：節目全10回排期及Hulu會員公開錄影邀請',
    url: 'https://www.akb48team8.jp/news/list/20170116-199726368357871.php',
    published_at: '2017-01-16', publication_date_status: 'Official notice dated January 16, 2017; directly opened.', retrieved_at: '2026-10-28',
    source_level: 'A_official_broadcast_schedule_and_studio_invitation_directly_opened',
    observed_via: 'The notice schedules a January 27 start, weekly Friday 25:45–26:15 for ten episodes, with the first episode at 26:10–26:40, and says Hulu would stream after the Nippon TV broadcast. It also announces a second application round for a 50-person studio invitation campaign limited to Hulu members, with a January 19 deadline. Applicant totals, eligible ages, other routes, lottery odds and outcomes are not provided.',
    content_sensitivity: 'public schedule and application rules; no application success or viewing access inferred', claims: ['AKB15-C846'],
  },
  {
    id: 'AKB15-S847', title: 'AKB48 Team 8官方：ブンブン！エイト大放送最終回預告及20名預定出演者',
    url: 'https://www.akb48team8.jp/news/list/20170330-718801005533608.php',
    published_at: '2017-03-30', publication_date_status: 'Official notice dated March 30; page opened and indexed article text reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_finale_schedule_and_planned_cast_directly_accessed',
    observed_via: 'The notice schedules the finale for Friday March 31 at 25:50–26:20, with a possible baseball delay of up to 30 minutes. It names twenty planned performers and previews a 「ブンブン！総選挙」, a group performance of おニャン子クラブ「じゃあね」, and a segment with 早坂つむぎ、本田仁美、横道侑里. It also advertises Hulu after-content. This is a preview, not evidence that the broadcast or each advertised segment completed, and the teased crying/“毒舌メンバー” wording is not assigned to a person or treated as a verified scene.',
    content_sensitivity: 'official media schedule and promotional copy; outcomes and audience response unknown', claims: ['AKB15-C847'],
  },
  {
    id: 'AKB15-S848', title: '日本テレビ：2017-03-28「AKBINGO! vs ブンブン！エイト大放送」節目頁',
    url: 'https://www.ntv.co.jp/AKBINGO/onair/2017/03/28/',
    published_at: '2017-03-28', publication_date_status: 'Official NTV search index identifies this as the March 28, 2017 episode; direct page fetch returned cache miss.', retrieved_at: '2026-10-28',
    source_level: 'A_official_onair_archive_search_index_only',
    observed_via: 'The indexed official episode page labels the item 「2017年3月28日放送」 and previews a three-round AKBINGO! versus Team 8 show, with the final round described as a “bravery” eating challenge and pizza-eating battle. The page text available in this retrieval does not establish the winner or a completed result; the original page could not be fetched directly.',
    content_sensitivity: 'official episode listing indexed only; result and player viewing unknown', claims: ['AKB15-C848'],
  },
  {
    id: 'AKB15-S849', title: 'VAP官方：ブンブン！エイト大放送Blu-ray／DVD BOX商品及發售日期',
    url: 'https://www.vap.co.jp/akb48/',
    published_at: null, publication_date_status: 'Official undated product page directly opened; it lists a December 1, 2017 release date.', retrieved_at: '2026-10-28',
    source_level: 'A_official_product_release_page_directly_opened',
    observed_via: 'VAP lists Blu-ray and DVD boxes with a December 1, 2017 release date, four discs, about 360 minutes of main program plus bonus footage. It advertises unreleased footage and a show wrap-party video. The page is a product/release listing, not proof of present stock, player ownership, actual regional access or viewing.',
    content_sensitivity: 'public product metadata; no purchase or access inferred', claims: ['AKB15-C849'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C845', claim: 'B.L.T.web於2017年1月25日刊出Team 8首個地上波冠名節目首次收錄後訪問，描述節目以角色短劇為主，加入歌曲、舞蹈和遊戲；文章分別轉述小栗有以、倉野尾成美、坂口渚沙、横山結衣及永野芹佳對初收錄、團隊個性、公開錄影及懷舊歌曲環節的想法。這些是同期公開訪問，不是節目播出結果或全體成員的共同看法。',
    source_ids: ['AKB15-S845'], event_date: '2017-01-25', known_since: '2017-01-25', date_precision: 'Date is the interview publication date; the first recording day itself is not dated in the article.',
    verification_status: 'verified_contemporaneous_media_interview_and_attributed_member_comments', claim_type: 'TEAM8_FIRST_CROWN_SHOW_PUBLIC_INTERVIEW', module: 'MEDIA_AND_MEMBER_PUBLIC_ACTIVITY', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'paraphrase only; no full interview or lyrics reproduced',
  },
  {
    id: 'AKB15-C846', claim: 'Team 8官方2017年1月16日公告把「AKB チーム8の ブンブン！エイト大放送」排為1月27日開始、每週五25:45–26:15、共10回；首回另列26:10–26:40，並稱Hulu於日本電視台播出後獨家配信。公告同時徵集第二輪Hulu會員公開錄影邀請，名額50人、申請期限1月19日；公告未公布申請總數或中選率。這些是當年排程與招募條件，不等於10回全數實際播畢、50人抽選結果或任何玩家具備資格／收看能力。',
    source_ids: ['AKB15-S846'], event_date: '2017-01-16', scheduled_event_date: '2017-01-27', known_since: '2017-01-16', date_precision: 'Official schedule and invitation notice; not a completion report.',
    verification_status: 'verified_official_broadcast_schedule_and_50_person_hulu_member_invitation_only', claim_type: 'TEN_EPISODE_SCHEDULE_AND_STUDIO_ACCESS_INVITATION', module: 'MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official notice summarized',
  },
  {
    id: 'AKB15-C847', claim: 'Team 8官方2017年3月30日預告將最終回安排於3月31日25:50–26:20播出，棒球編成最多可能延長30分鐘；公告列坂口渚沙、佐藤七海、早坂つむぎ、佐藤朱、舞木香純、岡部麟、本田仁美、吉川七瀬、小栗有以、小田えりな、横道侑里、長久玲奈、永野芹佳、太田奈緒、山田菜々美、中野郁海、濵松里緒菜、行天優莉奈、倉野尾成美、谷口もか共20名預定出演。預告三項節目段落及Hulu「ウラチャンネル」未公開片段、幕後與個人訪問安排；不把預告、宣傳中的落淚說法或未指名的「毒舌成員」當作已核實播出場面。',
    source_ids: ['AKB15-S847'], event_date: '2017-03-30', scheduled_event_date: '2017-03-31 25:50–26:20', known_since: '2017-03-30', date_precision: 'Official finale preview; 25:50 is after midnight on the civil calendar and may be delayed by baseball.',
    verification_status: 'verified_official_finale_schedule_and_twenty_planned_performers; broadcast_outcome_unverified', claim_type: 'TEAM8_SHOW_FINALE_SCHEDULE_AND_PLANNED_CONTENT', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'promotional copy summarized; no dialogue or lyrics reproduced',
  },
  {
    id: 'AKB15-C848', claim: '日本テレビ官方「AKBINGO!」索引把2017年3月28日頁面標為當日放送，預告「AKBINGO! vs AKB チーム8の ブンブン！エイト大放送」三番勝負及食物挑戰；本次只取得搜尋索引文字，原頁cache miss，沒有結果段落可核。故保留為官方節目檔案索引中的一場對決內容，勝負與玩家觀看均unknown。',
    source_ids: ['AKB15-S848'], event_date: '2017-03-28', known_since: '2017-03-28', date_precision: 'Official on-air index text only; original page was not directly retrieved and the result is unknown.',
    verification_status: 'official_onair_page_indexed; result_and_direct_page_unverified', claim_type: 'AKBINGO_TEAM8_CROSSOVER_EPISODE_INDEX', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'indexed synopsis summarized',
  },
  {
    id: 'AKB15-C849', claim: 'VAP官方商品頁列《AKB48 チーム８のブンブン！エイト大放送》Blu-ray BOX及DVD-BOX的發售日為2017年12月1日，均為四枚裝、本編約360分鐘另加特典影像，並列未公開影像及節目收工派對特典。這是可供後來回看的正式商品線索；現存庫存、地區供應、買家能否負擔、玩家是否購買或看過均未核。',
    source_ids: ['AKB15-S849'], event_date: '2017-12-01', scheduled_event_date: '2017-12-01', known_since: 'VAP page has no publication date; product and stated release date were directly observed by 2026-10-28.', date_precision: 'Official product page lists December 1, 2017 as release date; no personal access inferred.',
    verification_status: 'verified_official_product_metadata_and_listed_release_date; stock_and_player_access_unknown', claim_type: 'DELAYED_PHYSICAL_MEDIA_RELEASE_LISTING', module: 'MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'product metadata summarized',
  },
];

const ev = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  ev({
    id: 'akb-2017-team8-bunbun-first-recording-public-interview',
    group_relation: 'B.L.T.於節目首日收錄後訪問Team 8成員，留下節目形式與多位成員對舞台、團隊特色及公開錄影的同期說法。',
    member_ids: ids(quotedMembers.map((row) => row.name)), member_names_ja: quotedMembers.map((row) => row.name), event_date: '2017-01-25', known_since: '2017-01-25', kind: 'team8_first_crown_show_public_recording_interview',
    source_ids: ['AKB15-S845'], claim_ids: ['AKB15-C845'], verification_status: 'B.L.T. directly reports the interview and attributes comments to five named Team 8 members; recording day and full interview roster are not established.',
    actual_attendance: 'The dated article confirms that the five named public statements appeared in a published interview. It does not establish any player’s recording attendance or complete episode cast.',
    scope_note: 'The interview describes comedy, song, dance and games, and a Hulu-member lottery invitation to public recordings. Member statements are paraphrased and remain attributed individually.',
  }),
  ev({
    id: 'akb-2017-team8-bunbun-ten-episode-broadcast-schedule',
    group_relation: 'Team 8初個地上波冠名節目之十回播出及Hulu後續配信排程。', member_ids: [], member_names_ja: [], event_date: '2017-01-16', known_since: '2017-01-16', scheduled_event_date: '2017-01-27', kind: 'team8_bunbun_ten_episode_broadcast_schedule',
    source_ids: ['AKB15-S846'], claim_ids: ['AKB15-C846'], verification_status: 'Official announcement lists planned dates, slots, ten episodes and post-broadcast Hulu distribution; no full run log is present here.',
    actual_attendance: 'Schedule only; individual terrestrial reception, Hulu eligibility, subscription, viewing, recording and episode completion are unknown.',
    scope_note: 'The January notice says 25:45–26:15, with first episode 26:10–26:40. B.L.T. describes the slot as 日本テレビのみ. Do not infer every prefecture’s reception map from that wording.',
  }),
  ev({
    id: 'akb-2017-team8-bunbun-studio-invitation-campaign',
    group_relation: 'Hulu會員可申請的Team 8公開錄影邀請活動；公告列50個邀請名額及第二輪截止日。', member_ids: [], member_names_ja: [], event_date: '2017-01-16', known_since: '2017-01-16', scheduled_event_date: '2017-01-19', kind: 'team8_bunbun_hulu_member_studio_invitation_application',
    source_ids: ['AKB15-S846','AKB15-S845'], claim_ids: ['AKB15-C846','AKB15-C845'], verification_status: 'Official notice states a second application round for 50 Hulu-member invitees; application denominator and selected applicants are not reported.',
    actual_attendance: 'A finite invitation pathway, not proof of a player application, selection, age eligibility, travel, entry or interaction.',
    scope_note: 'B.L.T. describes public-recording fans joining some games. The announcement does not establish that every recording used the same format or that non-Hulu attendance was impossible.',
  }),
  ev({
    id: 'akb-2017-team8-bunbun-finale-schedule',
    group_relation: '「AKB チーム8の ブンブン！エイト大放送」最終回預告及預定出演名單。', member_ids: [], member_names_ja: [], scheduled_member_ids: ids(finaleRoster), scheduled_member_names_ja: finaleRoster,
    event_date: '2017-03-30', known_since: '2017-03-30', scheduled_event_date: '2017-03-31 25:50–26:20', kind: 'team8_bunbun_finale_broadcast_schedule',
    source_ids: ['AKB15-S847'], claim_ids: ['AKB15-C847'], verification_status: 'Official finale preview only; roster and segments remain scheduled/promotional until corroborated by a post-broadcast source.',
    actual_attendance: 'Planned cast and segments; transmission, individual appearances, MVP winner, actual ending statements and player viewing are not verified by this announcement.',
    scope_note: 'The 20 names are stored under scheduled_member_names_ja and scheduled_member_ids, not actual member attendance. The notice advertises 「ブンブン！総選挙」, 「じゃあね」 and a three-member 「叫ぶ！アイドルの主張」 segment; it does not supply outcomes.',
    related_event_ids: ['akb-2017-team8-bunbun-hulu-afterchannel-schedule','akb-2017-team8-bunbun-box-release-listing'],
  }),
  ev({
    id: 'akb-2017-akbingo-vs-team8-bunbun-episode-index',
    group_relation: '日本テレビ「AKBINGO!」節目索引中的Team 8與「ブンブン！エイト大放送」三番勝負預告。', member_ids: [], member_names_ja: [], event_date: '2017-03-28', known_since: '2017-03-28', kind: 'akbingo_team8_crossover_onair_index',
    source_ids: ['AKB15-S848'], claim_ids: ['AKB15-C848'], verification_status: 'Official indexed on-air page names the March 28 broadcast and final-round eating challenges; direct page fetch failed and no outcome is available.',
    actual_attendance: 'Episode page index is not evidence of a player watching or of the announced contest result.',
    scope_note: 'The preview frames a rivalry and a possible MC change as a stake; the actual winner and whether any MC change occurred are not claimed.',
  }),
  ev({
    id: 'akb-2017-team8-bunbun-hulu-afterchannel-schedule',
    group_relation: '官方最終回預告安排播出後於Hulu公開未收錄談話、幕後、特定段落未公開畫面與成員個人訪問。', member_ids: [], member_names_ja: [], event_date: '2017-03-30', known_since: '2017-03-30', scheduled_event_date: 'after 2017-03-31 broadcast', kind: 'team8_bunbun_hulu_urachannel_aftercontent_schedule',
    source_ids: ['AKB15-S847'], claim_ids: ['AKB15-C847'], verification_status: 'Official promotional schedule only; exact upload time, completion, retention and viewing eligibility are unverified.',
    actual_attendance: 'The promised online after-content is not proof it was uploaded, remained available, or reached a particular territory/player.',
    scope_note: 'Promotional copy mentions an unbroadcast scene, making-of footage and individual interviews, but no interview content is reconstructed here.',
  }),
  ev({
    id: 'akb-2017-team8-bunbun-box-release-listing',
    group_relation: 'VAP商品頁列出節目Blu-ray／DVD BOX及2017年12月1日發售日期，提供可能的較後期回看媒介。', member_ids: [], member_names_ja: [], event_date: '2017-12-01', scheduled_event_date: '2017-12-01', kind: 'team8_bunbun_bluray_dvd_release_listing',
    source_ids: ['AKB15-S849'], claim_ids: ['AKB15-C849'], verification_status: 'Official undated VAP product page directly lists the stated release date, four-disc format, approximately 360-minute main program and bonus footage.',
    actual_attendance: 'Product listing is not evidence of actual stock, regional distribution, affordability, player ownership or viewing.',
    scope_note: 'The page lists December 1, 2017, not a player’s acquisition date; later personal access must remain a separate life event.',
  }),
];

const newMemberEvents = quotedMembers.map((info) => {
  const person = findPerson(info.name);
  return {
    id: 'akb15-member-h148-bunbun-interview-' + person.id.slice('akb-person:'.length), generation: null, cohort: 'チーム8',
    member_id: person.id, member_name_ja: info.name, event_date: '2017-01-25', known_since: '2017-01-25',
    kind: info.kind, topic_group: 'akb_2017_team8_bunbun_first_recording_public_interview', related_event_id: 'akb-2017-team8-bunbun-first-recording-public-interview',
    source_ids: ['AKB15-S845'], claim_ids: ['AKB15-C845'], verification_status: 'B.L.T. web interview dated 2017-01-25 attributes this public reflection to ' + info.name + '. ' + info.note,
    content_sensitivity: 'public_media_statement; paraphrased and attributed; no private motive or player relationship inferred', member_year_counted: true,
    research_target_tier: 'team8_shared_public_interview_topic; no additional individual-highlight target imposed',
    playability: 'research_only; different regions and schedules may lead to live late-night TV, delayed Hulu viewing if available, recording, press coverage, no exposure, deferral or skipping; no route is mandatory',
    date_precision: '2017-01-25 is the article publication date; the first recording day itself is not stated.',
    scope_note: info.note,
  };
});

if (newSources.length !== 5 || newClaims.length !== 5 || newEvents.length !== 7 || newMemberEvents.length !== 5) throw new Error('H148 row contract mismatch.');
if (newClaims.some((row) => row.source_ids.some((id) => !newSources.some((source) => source.id === id)))) throw new Error('H148 claim references missing source.');
if (newEvents.some((row) => row.claim_ids.some((id) => !newClaims.some((claim) => claim.id === id)))) throw new Error('H148 event references missing claim.');
const oldIds = {
  sources: new Set(sources.map((row) => row.id)), claims: new Set(claims.map((row) => row.id)),
  events: new Set(events.map((row) => row.id)), memberEvents: new Set(memberEvents.map((row) => row.id)),
};
const sourcesNext = upsert(sources, newSources);
const claimsNext = upsert(claims, newClaims);
const eventsNext = upsert(events, newEvents);
const memberEventsNext = upsert(memberEvents, newMemberEvents);
for (const row of newMemberEvents) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific Team 8 public media interview; no formal accession, departure or continuous interval inferred',
    source_ids: row.source_ids, verification_status: row.verification_status,
    scope: 'This article supports a public media statement published on this 2017 date only; it does not establish an exact recording date or uninterrupted membership interval.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H148'), {
  id: 'H148', subject: '2017年Team 8「ブンブン！エイト大放送」公開錄影、深夜播出、最終回及延後回看', year_range: '2017',
  claim_ids: newClaims.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Five sources separate a contemporaneous first-recording interview and five attributed member reflections, the ten-episode late-night/Hulu schedule and a 50-person Hulu-member studio invitation, a twenty-person planned finale roster and its promo segments, an indexed AKBINGO! crossover episode with no confirmed result, and a VAP box product page listing a later release date. Five member rows share one interview topic. Actual finale transmission/segments, the AKBINGO! result, applicant denominator and selected attendees, regional terrestrial reach, Hulu eligibility/viewing and player access to after-content or physical media remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保留AKB15-S845–S849／C845–C849及7項群體媒體／接觸事件。1月訪問只計五位具名成員的同期公開說法為一個共享題材；不把初日訪問當完整成員名冊。官方1月排期為每週五25:45–26:15、首回26:10、10回及Hulu後配信；50個Hulu會員公開錄影邀請是有限名額，申請母數與中選率未知。3月31日25:50最終回及20名出演者均標scheduled-only，預告場面不等於播出結果；3月28日AKBINGO!官方索引保留為indexed-only且勝負unknown。VAP列12月1日光碟發售及內容，不推現存貨源或玩家購買／觀看。日本電視台實際覆蓋、海外Hulu、年齡／家庭資格、班表、收看和錄影均不推定。全部research-only，不接runtime／存檔／replay。',
  evidence: [pack + '/sources.json', pack + '/claims.json', pack + '/events.json', pack + '/member-events.json', 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2017-team8-bunbun-h148.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Official schedules, public interview statements, indexed on-air copy and later product metadata are different evidence states. Scheduled finale roster is stored separately from actual event attendance. Five members share one dated media-interview topic; no extra per-member scene is fabricated.',
}];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(pack + '/sources.json', sourcesNext); write(pack + '/claims.json', claimsNext); write(pack + '/events.json', eventsNext);
write(pack + '/member-events.json', memberEventsNext); write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h148-apply-summary.json', {
  batch: 'H148', sources_added: newSources.length, claims_added: newClaims.length, group_events_added: newEvents.length,
  member_event_rows_added: newMemberEvents.length, sources_inserted_this_run: newSources.filter((row) => !oldIds.sources.has(row.id)).length,
  claims_inserted_this_run: newClaims.filter((row) => !oldIds.claims.has(row.id)).length,
  group_events_inserted_this_run: newEvents.filter((row) => !oldIds.events.has(row.id)).length,
  member_event_rows_inserted_this_run: newMemberEvents.filter((row) => !oldIds.memberEvents.has(row.id)).length,
  counted_member_rows: newMemberEvents.filter((row) => row.member_year_counted).length,
  distinct_counted_members: new Set(newMemberEvents.filter((row) => row.member_year_counted).map((row) => row.member_id)).size,
  counted_member_names: quotedMembers.map((row) => row.name), scheduled_finale_roster_count: finaleRoster.length,
  scheduled_finale_roster: finaleRoster, batch_member_year_pairs: new Set(newMemberEvents.filter((row) => row.member_year_counted).map((row) => row.member_id + ':2017')).size,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H148', sources: sourcesNext.length, claims: claimsNext.length, group_events: eventsNext.length, member_events: memberEventsNext.length, new_member_rows: newMemberEvents.length, counted_members: quotedMembers.map((row) => row.name), scheduled_finale_roster_count: finaleRoster.length, matrix: matrix.counts }));
