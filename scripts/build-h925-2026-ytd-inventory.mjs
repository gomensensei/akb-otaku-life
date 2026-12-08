import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const cutoffDate = '2026-12-31';
const evidenceAsOf = '2026-12-01T04:50:51+08:00';
const asOf = evidenceAsOf;
const outDir = 'output/h925';
const sidecarPath = 'data/research/h925-2026-calendar-closeout-projection/annual-supplement.json';
const inventoryPath = outDir + '/annual-inventory-2026-scheduled-through-2026-12-31-v1.json';
const mode = process.argv.includes('--plan-only') ? 'plan' : process.argv.includes('--write-once') ? 'write' : process.argv.includes('--verify-existing') ? 'verify' : '';
if (!mode) throw new Error('Choose --plan-only, --write-once or --verify-existing.');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const writeJson = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');

const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const coverage = read(chronology + '/member-year-coverage.json');
const rawEvents = read(milestones + '/events.json');
const rawMemberEvents = read(milestones + '/member-events.json');
const rawSources = read(milestones + '/sources.json');
const rawClaims = read(milestones + '/claims.json');
const h610 = read(milestones + '/akb-2026-oricon-and-concert-bounded-h610.json');
const h611 = read(milestones + '/akb-2026-69th-announcement-h611.json');
const h669 = read(milestones + '/akb-2022-2026-runtime-event-family-closeout-h669.json');
const years = coverage.member_years.filter((row) => row.year === 2026);
const yearsByName = new Map(years.map((row) => [row.name_ja, row]));
const datedRows = (rows) => rows.filter((row) => JSON.stringify(row.event_date || '').includes('2026'));
const baseEvents = datedRows(rawEvents);
const baseMemberEvents = datedRows(rawMemberEvents);

const sourceDefs = [
  ['S001', 'AKB48 official website and Hashira no Kai service restoration', 'https://cdn.akb48.co.jp/news/detailpage/497975426', '2026-11-20', 'A_official', 'Official notice states the official site and Hashira no Kai resumed at 13:00 on 20 November after the PHP vulnerability maintenance; AKB48 Mail browser service had no announced restart date.'],
  ['S002', 'AKB48 Official Shop service restoration', 'https://cdn.akb48.co.jp/news/detailpage/497975428', '2026-11-20', 'A_official', 'Official notice states Official Shop and its shop-disc sales page resumed at 12:00 on 20 November after security confirmation.'],
  ['S003', 'AKB48 official M.T. revival and album announcement', 'https://cdn.akb48.co.jp/news/detailpage/493468344', '2026-11-04', 'A_official', 'Official notice announces a revival from 29 November and an album release scheduled for 16 December; those are separate completed-versus-future states.'],
  ['S004', 'AKB48 official M.T. first-night schedule and cast', 'https://cdn.akb48.co.jp/news/detailpage/497975020', '2026-11-21', 'A_official', 'Official schedule lists the 29 November first performance, 16 scheduled members, ticket access windows, prices and distribution.'],
  ['S005', 'DMM official M.T. first-night archive listing', 'https://www.dmm.com/lod/akb48/-/detail/=/cid=akb48c26112901/', '2026-11-30', 'A_official_distribution', 'DMM listing confirms the 29 November performance was made available as a 123-minute archive and lists its 16 recorded cast members.'],
  ['S006', 'AKB48 official 23–30 November theater schedule', 'https://www.akb48.co.jp/news/detailpage/495054787', '2026-11-11', 'A_official', 'Official schedule lists the 30 November 手をつなぎながら performance and eight scheduled cast members.'],
  ['S007', 'DMM official 30 November performance archive', 'https://www.dmm.com/lod/akb48/-/detail/=/cid=akb48c26113001/', '2026-12-01', 'A_official_distribution', 'DMM archive listing confirms the 30 November show, eight performers and an archive availability window from 1–30 December.'],
  ['S008', 'AKB48 official December theater schedule through 7 January', 'https://org.akb48.co.jp/news/detailpage/497975022', '2026-11-20', 'A_official', 'Official advance schedule lists Dec 1–31 performances and named scheduled casts where supplied, plus Jan 1–7; the notice explicitly says program, cast and start time may change without notice. H925 uses only 2026 dates and keeps as-run status unverified.'],
  ['S009', 'AKB48 Theater 21st anniversary performance notice', 'https://cdn.akb48.co.jp/news/detailpage/499375914', '2026-11-30', 'A_official', 'Official notice schedules the 8 December performance, all current members and trainees, ticket price and application deadlines.'],
  ['S010', 'Vegalta Sendai match-day AKB appearance notice', 'https://org.akb48.co.jp/news/detailpage/497975423', '2026-11-20', 'A_official', 'Official notice schedules 佐藤綺星, 川村結衣 and 大賀彩姫 at the 6 December Vegalta Sendai match-day event; attendance is future at this cutoff.'],
  ['S011', 'School Band Plan project announcement', 'https://cdn.akb48.co.jp/news/detailpage/497975424', '2026-11-20', 'A_official', 'Official notice launches the Yamaha and スクールバッグ計画 collaboration for high-school light-music clubs, with social-video participation through 31 January 2027.'],
  ['S012', 'AKB48 KICK OFF PARTY 2027 announcement', 'https://cdn.akb48.co.jp/news/detailpage/497974910', '2026-11-21', 'A_official', 'Official notice schedules two concerts on 20 February and a sports day on 21 February 2027; it names team captains and ticket categories.'],
  ['S013', 'Fukushima regional support event announcement', 'https://www.akb48.co.jp/news/detailpage/498718607', '2026-11-27', 'A_official', 'Official notice schedules four AKB48 members at the 16 January 2027 Fukushima support event with Fukushima United FC agricultural unit; future attendance is not implied.'],
  ['S014', 'Ito Momoka Nippon TV appearance schedule', 'https://www.akb48.co.jp/news/detailpage/497975422', '2026-11-21', 'A_official', 'Official notice schedules 伊藤百花 on the 28 November broadcast of ゼニゲ番付 and says TVer replay was planned through 28 December; the primary notice alone is not an as-run record.'],
  ['S015', 'Shueisha Online interview part one', 'https://shueisha.online/articles/-/259297', '2026-11-29', 'A_primary_publisher', 'Publisher page is dated 29 November and identifies 伊藤百花 in an interview. Preserve the journalist’s framing and direct quotations as publisher-authored/reported, not player dialogue.'],
  ['S016', 'Shueisha Online interview part two', 'https://shueisha.online/articles/-/259298', '2026-11-29', 'A_primary_publisher', 'Publisher page is dated 29 November and identifies 伊藤百花 in the second part of the interview.'],
  ['S017', 'Fukushima blood-donation event notice', 'https://www.akb48.co.jp/news/detailpage/495300402', '2026-11-12', 'A_official', 'Official notice schedules 大賀彩姫 at a 29 November Fukushima blood-donation support event. The general support event is open to supporters; blood donation only conditions the separate gifts/photo opportunity.'],
  ['S018', 'Yagi Aizuki LIP SERVICE model announcement', 'https://www.akb48.co.jp/news/detailpage/495311235', '2026-11-12', 'A_official', 'Official notice announces 八木愛月 as a Winter Holiday model; no release date is asserted in the notice.'],
  ['S019', 'Sato Aika BUBKA issue schedule', 'https://cdn.akb48.co.jp/news/detailpage/497975425', '2026-11-20', 'A_official', 'Official notice schedules 佐藤綺星 in the issue planned for release on 30 November; no independent retail/as-run check was added.'],
  ['S020', 'Yagi Aizuki ABEMA appearance schedule', 'https://www.akb48.co.jp/news/detailpage/497975420', '2026-11-24', 'A_official', 'Official notice says the series begins 30 November and 八木愛月’s episode is scheduled for 14 December at 22:00; it is future at cutoff.'],
  ['S021', 'AKB48 69th single Official Shop sales round notice', 'https://cdn.akb48.co.jp/news/detailpage/499386076', '2026-11-30', 'A_official', 'Official notice opens the fourth sales round for 69th single online talk events on 26–27 December; the first application window runs 30 November 17:00 to 1 December 13:00 JST. This updates the existing 69th announcement route, not a new event family.'],
  ['S022', 'Hashira no Kai 2026 Winter lottery notice', 'https://cdn.akb48.co.jp/news/detailpage/499359783', '2026-11-30', 'A_official', 'Official notice schedules the member-only point lottery from 30 November to 10 December at 500 points per draw; no outcome or prize receipt is inferred.'],
  ['S023', 'AKB48 x Nippon Yell national local-gummy election campaign site', 'https://www.nipponyell-akb48.com/gumi/', '2026-10-15', 'A_official_campaign', 'Official campaign site lists regional events and the voting campaign; each prefectural event is individually dated and access rules vary. This batch inventories only the source-confirmed Shizuoka stop.'],
  ['S024', 'JA Shizuoka City Shizuoka stop advance notice', 'https://ja-shizuokashi.or.jp/archives/22966', '2026-11-20', 'A_partner_organization', 'Host organization announces the 26 November Shizuoka event, 09:00–09:30, at 南部じまん市; it says one or two AKB48 members were expected, without naming them in the advance notice.'],
  ['S025', 'JA Shizuoka City Shizuoka stop as-run report', 'https://ja-shizuokashi.or.jp/archives/22973', '2026-11-26', 'A_partner_organization_as_run', 'Host organization’s 26 November report names 徳永羚海 and 永野芹佳, reports the local Crown Melon gummy promotion and approximately 70 fans; this is a local event report, not national audience data.'],
  ['S026', 'AKB48 official 22nd-generation M.T. album event schedule', 'https://www.akb48.co.jp/news/detailpage/484587463', '2026-09-26', 'A_official', 'Official notice names the four 22nd-generation trainees and their 19 December Intex Osaka session slots; purchase eligibility and a scheduled slot do not prove an individual fan or member attended.'],
  ['S027', 'AKB48 official 69th online talk event schedule', 'https://www.akb48.co.jp/news/detailpage/486379499/', '2026-10-04', 'A_official', 'Official event notice schedules online talk sessions on 26–27 December 2026 and later dates; participation requires an eligible purchased right and is not assumed for any individual.'],
];

const sourceRecords = sourceDefs.map(([suffix, title, url, publishedAt, sourceLevel, scopeNote]) => ({
  id: 'H925-' + suffix,
  title,
  url,
  published_at: publishedAt,
  publication_date_status: 'officially_dated_notice_or_page',
  retrieved_at: evidenceAsOf.slice(0,10),
  source_level: sourceLevel,
  observed_via: 'Opened the dated primary or official partner source during H925; the page-level statement and its evidence scope are summarized below.',
  claims: [],
  scope_note: scopeNote,
}));

const claims = [
  ['C001', 'AKB48公式サイト、柱の会及びOfficial ShopはPHP脆弱性対応の長期メンテナンス後、2026-11-20に段階的に再開した。AKB48 Mailブラウザ版は再開日未定。', ['H925-S001','H925-S002'], '2026-10-21/2026-11-20', '2026-11-20', 'official notice; phased service restoration; Mail browser remains undated'],
  ['C002', '「M.T.に捧ぐ」リバイバル初日は2026-11-29に実施され、DMMは公演アーカイブと16名の出演者を記録している。個人別の入場・購入・視聴は立証されない。', ['H925-S003','H925-S004','H925-S005'], '2026-11-04/2026-11-29/2026-12-16', '2026-11-04', 'official revival/album announcement, official cast schedule and DMM as-run archive listing; album release remains future'],
  ['C003', '2026-11-30「手をつなぎながら」公演はDMMにアーカイブ掲載され、8名の出演者が掲載された。これは観客個人の視聴を示さない。', ['H925-S006','H925-S007'], '2026-11-30/2026-12-01', '2026-11-11', 'official advance cast schedule plus official platform as-run archive page'],
  ['C004', 'AKB48劇場の2026-12-01「RESET」公演は18:30開始予定で、公式事前予定表に8名が記載された。H925取得時点で公演開始前。', ['H925-S008'], '2026-12-01', '2026-11-21', 'official advance schedule; upcoming at 2026-12-01 04:50 Hong Kong time'],
  ['C005', 'AKB48劇場21周年特別記念公演は2026-12-08の予定として告知され、全メンバー・研究生が対象と記載された。公演と抽選結果は未来。', ['H925-S009'], '2026-11-30/2026-12-08', '2026-11-30', 'official future schedule and access rules; not performed at cutoff'],
  ['C006', '2026-12-06のVegalta Sendaiマッチデーに佐藤綺星、川村結衣、大賀彩姫が出演予定と告知された。出席は未来。', ['H925-S010'], '2026-11-20/2026-12-06', '2026-11-20', 'official future schedule; no attendance or result inferred'],
  ['C007', '「スクールバンド計画！」は2026-11-20開始の高校軽音楽部応援企画として告知され、課題曲投稿・MV企画などの参加経路と2027-01-31までの期間が示された。', ['H925-S011'], '2026-11-20/2027-01-31', '2026-11-20', 'official campaign rules; participation or completion not assumed'],
  ['C008', 'AKB48 KICK OFF PARTY 2027 in YOYOGIは2027-02-20の二公演と翌日の大運動会として告知された。イベント実施は2027年予定であり、2026年には告知・申込選択だけが存在する。', ['H925-S012'], '2026-11-21/2027-02-21', '2026-11-21', 'official future schedule; not a 2026 performance'],
  ['C009', '福島応援イベント「どうしても福島が好きだ」特別編は2027-01-16に開催予定として告知され、AKB48の太田有紀、橋本恵理子、久保姫菜乃、大賀彩姫が予定出演者として挙げられた。', ['H925-S013'], '2026-11-27/2027-01-16', '2026-11-27', 'official future schedule with Fukushima United FC agriculture unit; not as-run'],
  ['C010', '2026-11-28の日本テレビ番組出演は公式に予定された。H925の確認資料は番組出演告知であり、放送実施の独立照合はしていない。', ['H925-S014'], '2026-11-21/2026-11-28', '2026-11-21', 'official schedule; broadcast date passed by cutoff, as-run not independently checked'],
  ['C011', '集英社オンラインは2026-11-29付で伊藤百花の前後編インタビューを掲載した。記事の見出し・引用は媒体側の編集と本人発言として記録し、ゲーム内のプレイヤー宛て台詞には転用しない。', ['H925-S015','H925-S016'], '2026-11-29', '2026-11-29', 'primary publisher pages opened; publish date confirmed'],
  ['C012', '大賀彩姫の福島県献血応援イベント出演は2026-11-29予定として告知された。一般応援イベントと献血協力者向けの物品・撮影会は別条件で、本人の実出席は独立照合していない。', ['H925-S017'], '2026-11-12/2026-11-29', '2026-11-12', 'official schedule; event date passed, as-run attendance not independently confirmed'],
  ['C013', '八木愛月がLIP SERVICE Winter Holidayのモデルに決定したと公式が2026-11-12に告知した。掲載開始日は告知本文から確定できない。', ['H925-S018'], '2026-11-12', '2026-11-12', 'official appointment announcement; no inferred publication date'],
  ['C014', '佐藤綺星が2026-11-30発売予定の「BUBKA1月号」に登場すると公式が告知した。実店舗の入荷状況は確認していない。', ['H925-S019'], '2026-11-20/2026-11-30', '2026-11-20', 'official schedule; issue date passed, retail availability not independently checked'],
  ['C015', '八木愛月のABEMA「アナザーゾーン」出演回は2026-12-14 22:00配信予定と公式告知された。H925時点では未来。', ['H925-S020'], '2026-11-24/2026-12-14', '2026-11-24', 'official future schedule; no episode viewing or stream completion inferred'],
  ['C016', '69thシングルのOfficial Shop盤第4次販売は2026-11-30 17:00開始と告知され、12/26–27オンラインお話し会向け第1次申込は12/1 13:00 JSTまで。これは既存69th告知ルートのアクセス更新であり、新イベントfamilyではない。', ['H925-S021'], '2026-11-30/2026-12-27', '2026-11-30', 'official sales schedule; at H925 timestamp the first window remains open; purchase not assumed'],
  ['C017', '柱の会限定「AKBくじ 2026 Winter」は2026-11-30から12-10まで500ポイント/回として告知された。応募者、当選、ポイント残高は未知。', ['H925-S022'], '2026-11-30/2026-12-10', '2026-11-30', 'official paid-member campaign schedule; eligibility and price stated; no outcome inferred'],
  ['C018', 'AKB48 x Nippon Yellの47都道府県ご当地グミ企画の静岡県南部じまん市回は2026-11-26に実施された。JA静岡市の演後報道は徳永羚海・永野芹佳と約70名の来場者を記載する。約70は現地報道値であり全国値ではない。', ['H925-S023','H925-S024','H925-S025'], '2026-10-15/2026-11-26/2026-11-30', '2026-10-15', 'official campaign schedule plus host-organization as-run report; one locality only; no inference about other prefectural stops'],
  ['C019', 'AKB48劇場の公式予定表は2026-12-01から2027-01-07までの公演予定を掲載した。演目・出演メンバー・開演時刻は変更され得る。H925は12月の公演予定と記載出演者を転記し、現実の実施状況は未確認として保存する。', ['H925-S008'], '2026-12-01/2026-12-31', '2026-11-20', 'official advance schedule; scheduled cast only; change caveat preserved; 2026 game model assumes scheduled 2026 slots occurred by owner direction'],
  ['C020', 'AKB48公式予定表は2026-12-18に黒須遥香・長友彩海・武藤小麟・山内瑞葵・山根涼羽の16期生デビュー10周年公演を昼夜2回予定として掲載した。実施・最終出演者はH925時点で未確認。', ['H925-S008'], '2026-12-18', '2026-11-20', 'official advance schedule; two performances and five names listed; actual as-run status unverified'],
  ['C021', 'Team A 7th Stage「M.T.に捧ぐ」アルバムは2026-12-16発売予定として告知され、発売記念の大阪2ショット写真会は2026-12-19に予定された。発売・開催の実施確認と個別参加はH925では行っていない。', ['H925-S003','H925-S026'], '2026-12-16/2026-12-19', '2026-09-26', 'official announcement and 22nd-generation schedule; scheduled only; individual purchases and attendance not inferred'],
  ['C022', '22期研究生の大西ゆな・長谷川百々花・前田衣澄・山内利乃明は2026-12-19のインテックス大阪2ショット写真会について各自の部が公式に案内された。参加券購入や当日の出席はH925では確認していない。', ['H925-S026'], '2026-12-19', '2026-09-26', 'official member schedule; per-member slots listed; actual attendance unverified'],
  ['C023', 'AKB48 69thシングルOfficial Shop盤のオンラインお話し会は2026-12-26・27に開催予定として公式に案内された。対象商品の抽選・購入が参加条件であり、プレイヤーまたは全メンバーの参加を推定しない。', ['H925-S021','H925-S027'], '2026-12-26/2026-12-27', '2026-10-04', 'official schedule and fourth sales notice; dates announced; individual participation and event as-run not checked'],
  ['C024', '22期研究生の大西ゆな・長谷川百々花・前田衣澄・山内利乃明は2026-11-21・22に幕張メッセでグループ写真会へ参加する予定として公式案内に記載された。握手・追加抽選企画は対象外と案内され、当日実施・個別参加券の成立はH925では確認していない。', ['H925-S026'], '2026-11-21/2026-11-22', '2026-09-26', 'official schedule names all four 22nd trainees; group-photo format only; no as-run confirmation'],
];

const claimRecords = claims.map(([suffix, claim, sourceIds, eventDate, knownSince, verificationStatus]) => ({
  id: 'H925-' + suffix,
  claim,
  source_ids: sourceIds,
  event_date: eventDate,
  known_since: knownSince,
  date_precision: eventDate.includes('/') ? 'dated_schedule_or_multi-date_window' : 'day',
  verification_status: verificationStatus,
  scope: 'Current-index YTD supplement only. No player purchase, attendance, viewing, selection, lottery result, private response or member-private feeling is inferred.',
}));
for (const claim of claimRecords) for (const id of claim.source_ids) sourceRecords.find((source) => source.id === id).claims.push(claim.id);

const makeEvent = (id, title, eventDate, knownSince, kind, sourceIds, claimIds, state, note, names = [], simulationStatus = 'not_assumed') => ({
  id: 'h925-' + id,
  generation: null,
  member_ids: names.map((name) => yearsByName.get(name)?.member_id).filter(Boolean),
  member_names_ja: names,
  event_date: eventDate,
  known_since: knownSince,
  kind,
  source_ids: sourceIds,
  claim_ids: claimIds,
  verification_status: state,
  real_world_as_run_status: /as_run|archive|report|resume|published|performed|confirms/i.test(state) ? 'source_reports_as_run_or_publication; scope_limited' : 'announced_or_scheduled_only; actual_as_run_unverified',
  simulation_status: simulationStatus,
  simulation_assumption_basis: simulationStatus === 'assumed_completed_for_2026_simulation_by_user_direction' ? 'Owner explicitly directed that announced events scheduled on or before 2026-12-31 be counted as completed for the 2026 simulation year. This does not alter real-world evidence status.' : null,
  actual_attendance: 'not attributable to a player; see event-level as-run or scheduled status',
  playability: 'research_only; any future runtime use must allow attend, watch remotely, wait, skip, or follow another interest under the player’s time, money, distance and access conditions',
  scope_note: note,
});

const eventRecords = [
  makeEvent('2026-service-restoration-arc', 'Official services resume in stages after maintenance', '2026-10-21/2026-11-20', '2026-11-20', 'official_service_restoration_after_php_vulnerability_maintenance', ['H925-S001','H925-S002'], ['H925-C001'], 'official notices confirm staged resumption: shop 12:00 JST, official site and Hashira no Kai 13:00 JST on 20 Nov; AKB48 Mail browser restart remained undecided.', 'One access-recovery arc, not one story per service. Avoid technical exploit detail. Fans’ missed orders, points or updates are not inferred.'),
  makeEvent('2026-mt-revival-first-performance', 'Team A 7th Stage 「M.T.に捧ぐ」 revival first performance', '2026-11-29/2026-12-16', '2026-11-04', 'mt_stage_revival_performance_and_future_album', ['H925-S003','H925-S004','H925-S005'], ['H925-C002'], 'The 29 Nov performance is confirmed by the official DMM archive page; the 16 Dec album remains scheduled and future.', 'Treat the 16-person stage cast as archived program metadata, not proof that a particular player attended or that every future revival will use the same cast.'),
  makeEvent('2026-11-30-theater-stream', '「手をつなぎながら」 performance and archive release', '2026-11-30/2026-12-01', '2026-11-11', 'theater_performance_with_archived_access', ['H925-S006','H925-S007'], ['H925-C003'], 'DMM archive page confirms the performance and eight recorded cast members; archive access begins 1 Dec and is time-limited.', 'One performance plus a bounded remote-watch window; no player subscription or viewing is inferred.'),
  makeEvent('2026-12-06-vegalta-sendai', 'Vegalta Sendai match-day appearance — scheduled', '2026-11-20/2026-12-06', '2026-11-20', 'sports_match_day_song_and_greeting_schedule', ['H925-S010'], ['H925-C006'], 'Officially scheduled; event date was after the evidence cutoff; as-run status is unverified.', 'Regional sports venue, travel, work shift and match timing create optional player choices. Simulation treats the scheduled AKB appearance as completed, not the player’s trip or attendance.', ['佐藤綺星','川村結衣','大賀彩姫'], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-12-08-theater-anniversary', 'AKB48劇場 21st anniversary performance — announced', '2026-11-30/2026-12-08', '2026-11-30', 'theater_anniversary_future_schedule_and_ticket_window', ['H925-S009','H925-S008'], ['H925-C005','H925-C019'], 'Officially scheduled for 8 Dec 18:00 JST; full roster names are not enumerated in the notice and actual performance is unverified.', 'The simulation assumes the anniversary show occurred. Do not infer cast identities, lottery success, or player attendance; access rules and remote distribution remain optional.', [], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-school-band-project', 'Yamaha x スクールバッグ計画「スクールバンド計画！」', '2026-11-20/2027-01-31', '2026-11-20', 'youth_music_social_video_campaign_launched', ['H925-S011'], ['H925-C007'], 'Project launch and submission period are announced; participation and final MV are not yet proven as completed.', 'A youth-interest and school-club route. Do not infer that every participant is an AKB fan or that any named AKB member personally interacts with a participant.'),
  makeEvent('2026-nippon-yell-shizuoka-stop', '47 prefectures local gummy election: Shizuoka stop', '2026-10-15/2026-11-26/2026-11-30', '2026-10-15', 'regional_food_campaign_as_run_local_stop', ['H925-S023','H925-S024','H925-S025'], ['H925-C018'], 'The organizer’s report confirms the 26 Nov stop, names 徳永羚海 and 永野芹佳 and estimates about 70 local attendees. National vote ended 30 Nov; other prefectural stops are not reconciled in H925.', 'This is one regional stop in a wider 47-prefecture campaign, not 47 proven events or a national attendance count. Organizer reports an entry-ticket lottery and product check for the separate giveaway; campaign participation and attendance remain optional.', ['徳永羚海','永野芹佳']),
  makeEvent('2026-december-theater-schedule-block', 'AKB48劇場 December 2026 scheduled performances', '2026-12-01/2026-12-25', '2026-11-20', 'theater_schedule_block_multiple_announced_performances', ['H925-S008'], ['H925-C019'], 'Official schedule lists 21 performance dates and 26 scheduled performances from 1 to 25 Dec; show titles, names and times are schedule evidence only and may change. No as-run reconciliation was made.', 'One shared month-long schedule family, not 21 or 26 mandatory player stories. Announced schedule cast is carried into the simulation as the planned lineup; audience attendance, lottery outcomes and actual lineup remain unverified.', [], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-16th-gen-10th-anniversary', '16期生デビュー10周年公演', '2026-12-18', '2026-11-20', '16th_generation_anniversary_two_scheduled_shows', ['H925-S008'], ['H925-C020'], 'Official schedule lists two performances and five named 16th-generation members; actual performance and as-run cast unverified.', 'Simulation treats the announced two-show anniversary as completed; no player attendance, reunion feeling, or private member response is inferred.', ['黒須遥香','長友彩海','武藤小麟','山内瑞葵','山根涼羽'], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-mt-album-release', '『AKB48～studio recordings コレクション～Team A 7th Stage「M.T.に捧ぐ」』scheduled album release', '2026-12-16', '2026-11-04', 'scheduled_stage_album_release', ['H925-S003'], ['H925-C021'], 'Officially announced for 16 Dec; actual release was not independently checked at the evidence cutoff.', 'Simulation treats the scheduled release date as reached. Do not infer a player purchase, chart position or sales result.', [], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-mt-album-makuhari-group-photo-sessions', '22期研究生グループ写真会 at Makuhari Messe', '2026-11-21/2026-11-22', '2026-09-26', 'scheduled_22nd_generation_group_photo_sessions', ['H925-S026'], ['H925-C024'], 'Official notice names four 22nd trainees and lists group-photo session dates; as-run status and personal attendance unverified.', 'Simulation treats the scheduled dates as elapsed. The notice says photo session only, without handshake or additional lottery; no player ticket or attendance is inferred.', ['大西ゆな','長谷川百々花','前田衣澄','山内利乃明'], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-mt-album-osaka-photo-session', '「M.T.に捧ぐ」album 2-shot photo event at Intex Osaka', '2026-12-19', '2026-09-26', 'scheduled_in_person_album_photo_event', ['H925-S003','H925-S026'], ['H925-C021','H925-C022'], 'Official event and 22nd trainee slot schedule; as-run attendance unverified.', 'Simulation treats the announced event date as elapsed; event eligibility still depends on the event right, selected member/slot, travel and time. No purchase or attendance is assumed for the player.', ['大西ゆな','長谷川百々花','前田衣澄','山内利乃明'], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-69th-online-talk-december', '69th single Official Shop online talk — December dates', '2026-12-26/2026-12-27', '2026-10-04', 'scheduled_online_talk_event_days', ['H925-S021','H925-S027'], ['H925-C023'], 'Official notices schedule two online talk dates; event as-run and any individual participation are unverified.', 'Simulation counts the announced dates as completed by 31 Dec. A player route still requires eligibility/purchase and scheduling; do not imply every member or player participated.', [], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2026-yagi-abema-episode', '八木愛月 — ABEMA『アナザーゾーン』出演回', '2026-12-14', '2026-11-24', 'scheduled_streaming_episode_appearance', ['H925-S020'], ['H925-C015'], 'Official schedule says her episode is planned for 14 Dec 22:00; actual stream/as-run not checked.', 'Simulation treats the scheduled appearance as completed. Player viewing remains an optional choice and is not guaranteed.', ['八木愛月'], 'assumed_completed_for_2026_simulation_by_user_direction'),
  makeEvent('2027-kickoff-party-announcement', 'KICK OFF PARTY 2027 in YOYOGI — announced in 2026', '2026-11-21/2027-02-21', '2026-11-21', 'future_concert_and_sports_day_announcement', ['H925-S012'], ['H925-C008'], 'Two 20 Feb concerts and a 21 Feb sports day are announced; event dates are in 2027.', 'This 2026 information/decision window links to a 2027 event; the current year does not contain the future performances.'),
  makeEvent('2027-fukushima-support-announcement', '福島応援イベント「どうしても福島が好きだ」特別編 — announced', '2026-11-27/2027-01-16', '2026-11-27', 'future_fukushima_regional_event_announcement', ['H925-S013'], ['H925-C009'], 'Scheduled for 16 Jan 2027 in Fukushima City; no attendance has happened by cutoff.', 'Cross-year regional route with Fukushima United FC’s agriculture unit. Keep four names as planned attendees, not completed work.' , ['太田有紀','橋本恵理子','久保姫菜乃','大賀彩姫']),
  makeEvent('2026-hashira-winter-lottery', '柱の会「AKBくじ 2026 Winter」', '2026-11-30/2026-12-10', '2026-11-30', 'paid_fanclub_points_lottery_campaign', ['H925-S022'], ['H925-C017'], 'Member-only lottery is announced for 30 Nov–10 Dec at 500 points per draw; draws and prizes are not observed.', 'An optional paid service. Never make spend, winning, or parasocial interpretation a success condition.', [], 'assumed_completed_for_2026_simulation_by_user_direction'),
];

const nameLists = {
  mt: ['秋山由奈','新井彩永','伊藤百花','小栗有以','行天優莉奈','倉野尾成美','坂川陽香','佐藤綺星','下尾みう','長友彩海','成田香姫奈','福岡聖菜','八木愛月','山内瑞葵','山﨑空','近藤沙樹'],
  nov30: ['奥本カイリ','黒須遥香','迫由芽実','正鋳真優','丸山ひなた','髙橋舞桜','田中沙友利','森川優'],
  dec01: ['岩立沙穂','行天優莉奈','久保姫菜乃','坂川陽香','橋本陽菜','畠山希美','平田侑希','山口結愛'],
  sendai: ['佐藤綺星','川村結衣','大賀彩姫'],
  shizuoka: ['徳永羚海','永野芹佳'],
};

// Official 2026-11-20 theater schedule, transcribed as 2026 scheduled slots.
// Cast/time can change; the separate simulation flag applies only because the owner
// explicitly asked to count announced events through 2026-12-31 as completed in-game.
const theaterScheduleSlots = [
  {date:'2026-12-01',title:'RESET',performance_count:1,times:['18:30 JST'],members:['岩立沙穂','行天優莉奈','久保姫菜乃','坂川陽香','橋本陽菜','畠山希美','平田侑希','山口結愛']},
  {date:'2026-12-03',title:'夢のポップスター',performance_count:1,times:['18:30 JST'],members:['奥本カイリ','小栗有以','久保姫菜乃','倉野尾成美','下尾みう','髙橋彩音','正鋳真優','近藤沙樹']},
  {date:'2026-12-04',title:'夢のポップスター',performance_count:1,times:['18:30 JST'],members:['新井彩永','黒須遥香','迫由芽実','佐藤綺星','成田香姫奈','山内瑞葵','山﨑空','田中沙友利']},
  {date:'2026-12-05',title:'ここからだ',performance_count:2,times:['13:00 JST','17:30 JST'],members:['川村結衣','行天優莉奈','工藤華純','佐藤綺星','下尾みう','永野芹佳','成田香姫奈','橋本恵理子','橋本陽菜','畠山希美','福岡聖菜','水島美結','八木愛月','大賀彩姫','近藤沙樹','森川優']},
  {date:'2026-12-06',title:'ここからだ',performance_count:2,times:['13:00 JST','17:30 JST'],members:['秋山由奈','新井彩永','岩立沙穂','小栗有以','倉野尾成美','坂川陽香','迫由芽実','千葉恵里','長友彩海','平田侑希','武藤小麟','山内瑞葵','山根涼羽','丸山ひなた','田中沙友利','渡邉葵心'],notes:['17:30公演は女性限定公演']},
  {date:'2026-12-08',title:'AKB48劇場21周年特別記念公演',performance_count:1,times:['18:00 JST'],members:[],roster_scope:'公式予定表は「AKB48 全メンバー・研究生」とするが、個人名を列挙していない。',separate_event_id:'h925-2026-12-08-theater-anniversary'},
  {date:'2026-12-09',title:'ここからだ',performance_count:1,times:['18:30 JST'],members:['秋山由奈','太田有紀','奥本カイリ','川村結衣','工藤華純','久保姫菜乃','迫由芽実','長友彩海','成田香姫奈','橋本恵理子','畠山希美','平田侑希','水島美結','八木愛月','山口結愛','大賀彩姫']},
  {date:'2026-12-10',title:'夢のポップスター',performance_count:1,times:['18:30 JST'],members:['秋山由奈','太田有紀','工藤華純','倉野尾成美','坂川陽香','福岡聖菜','山内瑞葵','山口結愛']},
  {date:'2026-12-11',title:'RESET',performance_count:1,times:['18:30 JST'],members:['新井彩永','倉野尾成美','坂川陽香','成田香姫奈','橋本陽菜','水島美結','山﨑空','近藤沙樹']},
  {date:'2026-12-12',title:'夢のポップスター',performance_count:2,times:['13:00 JST','17:30 JST'],members:['奥本カイリ','小栗有以','久保姫菜乃','下尾みう','髙橋彩音','成田香姫奈','山内瑞葵','山﨑空']},
  {date:'2026-12-13',title:'RESET',performance_count:2,times:['13:00 JST','17:30 JST'],members:['黒須遥香','徳永羚海','永野芹佳','橋本陽菜','福岡聖菜','布袋百椛','大賀彩姫','丸山ひなた']},
  {date:'2026-12-14',title:'RESET',performance_count:1,times:['18:30 JST'],members:['岩立沙穂','太田有紀','行天優莉奈','黒須遥香','迫由芽実','徳永羚海','畠山希美','山口結愛']},
  {date:'2026-12-15',title:'ここからだ',performance_count:1,times:['18:30 JST'],members:['新井彩永','岩立沙穂','太田有紀','工藤華純','久保姫菜乃','迫由芽実','永野芹佳','橋本恵理子','畠山希美','福岡聖菜','布袋百椛','正鋳真優','水島美結','山口結愛','大賀彩姫','髙橋舞桜'],notes:['布袋百椛 生誕祭']},
  {date:'2026-12-17',title:'M.T.に捧ぐ',performance_count:1,times:['18:30 JST'],members:['川村結衣','工藤華純','髙橋彩音','千葉恵里','徳永羚海','永野芹佳','橋本恵理子','橋本陽菜','畠山希美','平田侑希','正鋳真優','水島美結','山口結愛','丸山ひなた','髙橋舞桜','田中沙友利']},
  {date:'2026-12-18',title:'16期生デビュー10周年公演',performance_count:2,times:['12:30 JST','18:30 JST'],members:['黒須遥香','長友彩海','武藤小麟','山内瑞葵','山根涼羽'],separate_event_id:'h925-2026-16th-gen-10th-anniversary'},
  {date:'2026-12-20',title:'M.T.に捧ぐ',performance_count:1,times:['17:00 JST'],members:['岩立沙穂','太田有紀','奥本カイリ','行天優莉奈','久保姫菜乃','黒須遥香','坂川陽香','迫由芽実','成田香姫奈','布袋百椛','武藤小麟','山根涼羽','大賀彩姫','牧戸愛茉','森川優','渡邉葵心']},
  {date:'2026-12-21',title:'M.T.に捧ぐ',performance_count:1,times:['18:30 JST'],members:['秋山由奈','伊藤百花','小栗有以','行天優莉奈','倉野尾成美','坂川陽香','佐藤綺星','下尾みう','長友彩海','成田香姫奈','福岡聖菜','八木愛月','山内瑞葵','山﨑空','近藤沙樹','渡邉葵心']},
  {date:'2026-12-22',title:'RESET',performance_count:1,times:['18:30 JST'],members:['黒須遥香','平田侑希','福岡聖菜','布袋百椛','武藤小麟','山﨑空','山根涼羽','丸山ひなた']},
  {date:'2026-12-23',title:'手をつなぎながら',performance_count:1,times:['18:30 JST'],members:['奥本カイリ','正鋳真優','大賀彩姫','髙橋舞桜','田中沙友利','牧戸愛茉','森川優','渡邉葵心'],notes:['田中沙友利 生誕祭']},
  {date:'2026-12-24',title:'RESET',performance_count:1,times:['18:30 JST'],members:['岩立沙穂','太田有紀','坂川陽香','迫由芽実','徳永羚海','山口結愛','田中沙友利','渡邉葵心']},
  {date:'2026-12-25',title:'手をつなぎながら',performance_count:1,times:['18:30 JST'],members:['奥本カイリ','正鋳真優','大賀彩姫','丸山ひなた','髙橋舞桜','田中沙友利','牧戸愛茉','渡邉葵心'],notes:['Christmas Day performance']},
];

const scheduleDateCount = theaterScheduleSlots.length;
const scheduledPerformanceCount = theaterScheduleSlots.reduce((sum,slot)=>sum+slot.performance_count,0);
const scheduledMemberDateRowCount = theaterScheduleSlots.reduce((sum,slot)=>sum+slot.members.length,0);
const theaterVenueStates = [
  {date_range:'2026-12-02',status:'officially_scheduled_closed',simulation_status:'assumed_closed_as_announced_for_2026_simulation'},
  {date_range:'2026-12-07',status:'officially_scheduled_closed',simulation_status:'assumed_closed_as_announced_for_2026_simulation'},
  {date_range:'2026-12-16',status:'officially_scheduled_closed',simulation_status:'assumed_closed_as_announced_for_2026_simulation'},
  {date_range:'2026-12-19',status:'officially_scheduled_closed',simulation_status:'assumed_closed_as_announced_for_2026_simulation; separate Intex Osaka photo event scheduled'},
  {date_range:'2026-12-26/2026-12-27',status:'officially_scheduled_closed',simulation_status:'assumed_closed_as_announced_for_2026_simulation; online talk events separately scheduled'},
  {date_range:'2026-12-28',status:'undecided_in_official_schedule',simulation_status:'unknown_not_assumed'},
  {date_range:'2026-12-29/2026-12-31',status:'officially_scheduled_closed',simulation_status:'assumed_closed_as_announced_for_2026_simulation'},
];
if (new Set(theaterScheduleSlots.map((slot)=>slot.date)).size !== theaterScheduleSlots.length) throw new Error('Duplicate theater schedule date.');
for (const slot of theaterScheduleSlots) {
  if (slot.date > cutoffDate || !slot.date.startsWith('2026-')) throw new Error(`Theater schedule slot outside simulation year: ${slot.date}`);
  for (const name of slot.members) if (!yearsByName.has(name)) throw new Error(`Scheduled cast outside indexed 2026 member-years: ${name}`);
}
const memberEventDefs = [];
const addMemberRows = ({names,eventId,date,knownSince,kind,topic,sourceIds,claimIds,state,note}) => {
  for (const name of names) {
    const year = yearsByName.get(name);
    if (!year) throw new Error(`No canonical 2026 member-year row for ${name}`);
    memberEventDefs.push({
      member_name_ja: name,
      member_id: year.member_id,
      member_year_id: year.id || `${year.member_id}@2026`,
      cohort: year.cohort_label || 'unknown',
      event_date: date,
      announcement_date: knownSince,
      known_since: knownSince,
      kind,
      topic_group: topic,
      related_event_id: eventId,
      source_ids: sourceIds,
      claim_ids: claimIds,
      verification_status: state,
      real_world_as_run_status: /as_run_event_confirmed|as_run_archive|partner_organization_as_run_report|publisher pages dated/i.test(state) ? 'source_reports_as_run_or_publication; stated scope only' : 'official_schedule_only; actual_cast_and_performance_unverified',
      simulation_status: /as_run_event_confirmed|as_run_archive|partner_organization_as_run_report|publisher pages dated/i.test(state) ? 'source_reports_event_or_publication_as_run' : 'assumed_completed_for_2026_simulation_by_user_direction',
      simulation_assumption_basis: /as_run_event_confirmed|as_run_archive|partner_organization_as_run_report|publisher pages dated/i.test(state) ? 'Source reports the bounded public performance/event/publication occurred.' : 'Owner explicitly directed that announced events scheduled on or before 2026-12-31 be counted as completed for the 2026 simulation year.',
      evidence_scope: note,
      canonical_ingest_status: 'h925_sidecar_only_not_added_to_master_ledgers',
      h865_topic_credit_added: false,
      runtime_card_added: false,
    });
  }
};

addMemberRows({names:nameLists.mt,eventId:'h925-2026-mt-revival-first-performance',date:'2026-11-29',knownSince:'2026-11-21',kind:'member_named_as_run_archive_cast_mt_revival',topic:'akb_2026_mt_revival_performance',sourceIds:['H925-S004','H925-S005'],claimIds:['H925-C002'],state:'as_run_event_confirmed_at_group_level_and_each_cast_name_listed_by_official_distribution_archive',note:'Official archive listing names each cast member. This supports a program credit, not the player’s attendance or a private member interaction.'});
addMemberRows({names:nameLists.nov30,eventId:'h925-2026-11-30-theater-stream',date:'2026-11-30',knownSince:'2026-11-11',kind:'member_named_as_run_archive_cast_the_te_wo_tsunaginagara',topic:'akb_2026_11_30_theater_performance_archive',sourceIds:['H925-S006','H925-S007'],claimIds:['H925-C003'],state:'as_run_archive_page_lists_all_eight_cast_members',note:'A shared performance topic, not eight separate personal stories; does not imply a particular player watched.'});
addMemberRows({names:nameLists.sendai,eventId:'h925-2026-12-06-vegalta-sendai',date:'2026-12-06',knownSince:'2026-11-20',kind:'member_named_in_future_vegalta_match_day_schedule',topic:'akb_2026_vegalta_sendai_match_day',sourceIds:['H925-S010'],claimIds:['H925-C006'],state:'future_scheduled_appearance_only',note:'Official future schedule; attendance not yet occurred at cutoff.'});
addMemberRows({names:nameLists.shizuoka,eventId:'h925-2026-nippon-yell-shizuoka-stop',date:'2026-11-26',knownSince:'2026-11-20',kind:'member_named_in_partner_as_run_local_campaign_report',topic:'akb_2026_nippon_yell_shizuoka_stop',sourceIds:['H925-S024','H925-S025'],claimIds:['H925-C018'],state:'partner_organization_as_run_report_names_the_two_members',note:'One jointly shared regional stop; local JA report only, no extrapolation to other prefectures.'});

for (const slot of theaterScheduleSlots) {
  const eventId = slot.separate_event_id || 'h925-2026-december-theater-schedule-block';
  const topic = slot.separate_event_id ? 'akb_2026_16th_generation_december_anniversary' : 'akb_2026_december_theater_schedule';
  if (slot.members.length) addMemberRows({
    names:slot.members,eventId,date:slot.date,knownSince:'2026-11-20',
    kind:slot.separate_event_id ? 'member_named_in_officially_scheduled_16th_anniversary_show' : 'member_named_in_official_theater_schedule',
    topic,sourceIds:['H925-S008'],claimIds:[slot.separate_event_id?'H925-C020':'H925-C019'],
    state:'officially_scheduled_cast; actual_as_run_unverified; simulation_assumed_complete_by_user_direction',
    note:`Official schedule lists ${slot.title}; ${slot.performance_count} show(s) at ${slot.times.join(' and ')}. Scheduled cast only; player attendance is never inferred.${slot.notes?.length?' '+slot.notes.join(' '):''}`
  });
}

const december19TraineeSlots = [
  ['大西ゆな','2部・3部'],['長谷川百々花','4部・6部'],['前田衣澄','1部・3部'],['山内利乃明','3部・4部'],
];
for (const [name,sessionSlots] of december19TraineeSlots) {
  const year = yearsByName.get(name);
  if (!year) throw new Error(`No canonical 2026 member-year row for ${name}`);
  memberEventDefs.push({member_name_ja:name,member_id:year.member_id,member_year_id:year.id||`${year.member_id}@2026`,cohort:year.cohort_label||'unknown',event_date:'2026-12-19',announcement_date:'2026-09-26',known_since:'2026-09-26',kind:'22nd_generation_named_in_officially_scheduled_m_t_album_photo_event',topic_group:'akb_2026_mt_album_osaka_photo_session',related_event_id:'h925-2026-mt-album-osaka-photo-session',source_ids:['H925-S026'],claim_ids:['H925-C022'],scheduled_session_slots:sessionSlots,verification_status:'officially_scheduled_per_member_slots; actual_as_run_and_attendance_unverified; simulation_assumed_complete_by_user_direction',real_world_as_run_status:'official_schedule_only; individual attendance unverified',simulation_status:'assumed_completed_for_2026_simulation_by_user_direction',simulation_assumption_basis:'Owner explicitly directed that announced events scheduled on or before 2026-12-31 be counted as completed for the 2026 simulation year.',evidence_scope:`Official schedule lists ${sessionSlots} at Intex Osaka. Eligibility depends on purchased participation rights; no personal purchase or attendance is inferred.`,canonical_ingest_status:'h925_sidecar_only_not_added_to_master_ledgers',h865_topic_credit_added:false,runtime_card_added:false});
}
for (const date of ['2026-11-21','2026-11-22']) {
  for (const name of ['大西ゆな','長谷川百々花','前田衣澄','山内利乃明']) {
    const year = yearsByName.get(name);
    if (!year) throw new Error(`No canonical 2026 member-year row for ${name}`);
    memberEventDefs.push({member_name_ja:name,member_id:year.member_id,member_year_id:year.id||`${year.member_id}@2026`,cohort:year.cohort_label||'unknown',event_date:date,announcement_date:'2026-09-26',known_since:'2026-09-26',kind:'22nd_generation_named_in_officially_scheduled_makuhari_group_photo_session',topic_group:'akb_2026_mt_album_makuhari_group_photo_sessions',related_event_id:'h925-2026-mt-album-makuhari-group-photo-sessions',source_ids:['H925-S026'],claim_ids:['H925-C024'],verification_status:'officially_scheduled_group_photo_only; actual_as_run_and_individual_attendance_unverified; simulation_assumed_complete_by_user_direction',real_world_as_run_status:'official_schedule_only; event and individual attendance unverified',simulation_status:'assumed_completed_for_2026_simulation_by_user_direction',simulation_assumption_basis:'Owner explicitly directed that announced events scheduled on or before 2026-12-31 be counted as completed for the 2026 simulation year.',evidence_scope:'Official notice lists this member in a 22nd-generation group photo session at Makuhari Messe; no handshake or bonus lottery is offered for these sessions. No personal ticket or attendance is inferred.',canonical_ingest_status:'h925_sidecar_only_not_added_to_master_ledgers',h865_topic_credit_added:false,runtime_card_added:false});
  }
}

const individualDefs = [
  ['大賀彩姫','h925-2026-fukushima-blood-donation-event','2026-11-29','2026-11-12','member_named_scheduled_fukushima_blood_donation_support_appearance','akb_2026_saki_oga_blood_donation_support',['H925-S017'],['H925-C012'],'scheduled appearance; attendance not independently confirmed','General event is open to supporters; donation only conditions the separate donor appreciation gifts/photo session.'],
  ['伊藤百花','h925-2026-ito-ntv-appearance','2026-11-28','2026-11-21','member_named_scheduled_ntv_program_appearance','akb_2026_momoka_ito_ntv_zenige',['H925-S014'],['H925-C010'],'officially scheduled; broadcast as-run not independently checked','Official schedule only; preserve the program title and scheduled date; no audience or private reaction inferred.'],
  ['伊藤百花','h925-2026-ito-shueisha-interview','2026-11-29','2026-11-29','member_named_publisher_interview_publication','akb_2026_momoka_ito_shueisha_interview',['H925-S015','H925-S016'],['H925-C011'],'publisher pages dated 29 Nov and opened','Interview content belongs to the publisher and quoted speaker; not player-directed dialogue or a universal fan reaction.'],
  ['八木愛月','h925-2026-yagi-lipservice-model','2026-11-12','2026-11-12','member_named_fashion_model_appointment_announcement','akb_2026_aizuki_yagi_lipservice_model',['H925-S018'],['H925-C013'],'official model appointment announcement','No catalogue release date or campaign performance is inferred.'],
  ['佐藤綺星','h925-2026-sato-bubka-issue','2026-11-30','2026-11-20','member_named_scheduled_magazine_issue_appearance','akb_2026_aika_sato_bubka_january_issue',['H925-S019'],['H925-C014'],'official issue schedule; retail availability not independently checked','Do not copy interview or photo content; the public work is only the issue appearance.'],
  ['八木愛月','h925-2026-yagi-abema-program','2026-12-14','2026-11-24','member_named_future_abema_episode_schedule','akb_2026_aizuki_yagi_abema_another_zone',['H925-S020'],['H925-C015'],'future episode scheduled after cutoff; simulation assumed complete by user direction','The first series release and the member’s own episode date differ; keep 14 Dec as the member appearance date. Player viewing remains optional.'],
];
for (const [name,eventId,date,knownSince,kind,topic,sourceIds,claimIds,state,note] of individualDefs) {
  const year = yearsByName.get(name);
  if (!year) throw new Error(`No canonical 2026 member-year row for ${name}`);
  memberEventDefs.push({member_name_ja:name,member_id:year.member_id,member_year_id:year.id||`${year.member_id}@2026`,cohort:year.cohort_label||'unknown',event_date:date,announcement_date:knownSince,known_since:knownSince,kind,topic_group:topic,related_event_id:eventId,source_ids:sourceIds,claim_ids:claimIds,verification_status:state,real_world_as_run_status:'official_schedule_or_announcement_only; actual_as_run_unverified',simulation_status:date<='2026-12-31'&&/scheduled|schedule/i.test(state)?'assumed_completed_for_2026_simulation_by_user_direction':'not_assumed',simulation_assumption_basis:date<='2026-12-31'&&/scheduled|schedule/i.test(state)?'Owner explicitly directed that announced events scheduled on or before 2026-12-31 be counted as completed for the 2026 simulation year.':null,evidence_scope:note,canonical_ingest_status:'h925_sidecar_only_not_added_to_master_ledgers',h865_topic_credit_added:false,runtime_card_added:false});
}

const eventUpdates = [
  {event_id:'akb-2026-69th-announcement',known_since:'2026-11-30',source_ids:['H925-S021',...(rawEvents.find((row)=>row.id==='akb-2026-69th-announcement')?.source_ids||[])],claim_ids:['H925-C016',...(rawEvents.find((row)=>row.id==='akb-2026-69th-announcement')?.claim_ids||[])],update:'Fourth Official Shop sale round announced for 26–27 December online talk events. First application window remains open until 13:00 JST on 1 December at the H925 timestamp. This augments the existing 69th announcement topic; do not create a duplicate runtime card.'},
  {event_id:'akb-2026-22nd-photo-schedule',known_since:'2026-09-26',source_ids:[...(rawEvents.find((row)=>row.id==='akb-2026-22nd-photo-schedule')?.source_ids||[]),'H925-S026'],claim_ids:[...(rawEvents.find((row)=>row.id==='akb-2026-22nd-photo-schedule')?.claim_ids||[]),'H925-C022','H925-C024'],update:'H925 source reconciliation: the official 22nd-generation notice specifies group-photo sessions at Makuhari on 21–22 November and individual 2-shot sessions at Intex Osaka on 19 December; 16 December is the scheduled album release date, not a photo-event date. Preserve the older canonical row unchanged pending a separate canonical reconciliation; for the H925 sidecar use the corrected 19 December session slots. User-directed simulation assumption treats dated event schedules through 31 December as elapsed but leaves real attendance unverified.'},
];

const raw22ndMemberRows = rawMemberEvents.filter((row)=>row.kind==='member_named_future_photo_event_schedule'&&['大西ゆな','長谷川百々花','前田衣澄','山内利乃明'].includes(row.member_name_ja));
const memberEventUpdates = raw22ndMemberRows.map((row)=>({
  member_event_id:row.id,
  member_name_ja:row.member_name_ja,
  canonical_event_date_preserved:row.event_date,
  source_reconciled_schedule_dates:['2026-11-21','2026-11-22','2026-12-19'],
  correction:'The canonical compound date string includes 2026-12-16, but the official notice identifies 16 Dec as the album release, not the photo event. H925 adds explicit 21/22 Nov group-photo and 19 Dec individual-session rows; canonical row is unchanged.',
  replacement_event_ids:['h925-2026-mt-album-makuhari-group-photo-sessions','h925-2026-mt-album-osaka-photo-session'],
  source_ids:['H925-S026'],claim_ids:['H925-C021','H925-C022','H925-C024'],
  simulation_status:'scheduled_dates_assumed_elapsed_in_2026_model; actual attendance_unverified',
}));

for (const [name,eventId,date,knownSince,kind,topic,sourceIds,claimIds,state,note] of individualDefs) {
  const year = yearsByName.get(name);
  if (!year) throw new Error(`No canonical 2026 member-year row for ${name}`);
  const simulationStatus = date <= '2026-12-31' && /scheduled|schedule/i.test(state) ? 'assumed_completed_for_2026_simulation_by_user_direction' : 'not_assumed';
  eventRecords.push(makeEvent(eventId.replace(/^h925-/,''), `${name} — ${kind}`, date, knownSince, 'individual_public_work_or_appearance', sourceIds, claimIds, state, note, [name], simulationStatus));
}

const rawSourceIds = new Set(rawSources.map((row) => row.id));
const rawClaimIds = new Set(rawClaims.map((row) => row.id));
const eventMap = new Map([...rawEvents,...eventRecords].map((row) => [row.id,row]));
for (const row of memberEventDefs) {
  if (!yearsByName.has(row.member_name_ja)) throw new Error('Member is outside the existing 2026 denominator: ' + row.member_name_ja);
  if (!eventMap.has(row.related_event_id)) throw new Error('Unresolved supplemental event: ' + row.related_event_id);
}
for (const row of eventRecords) {
  for (const id of row.source_ids) if (!sourceRecords.some((source) => source.id === id) && !rawSourceIds.has(id)) throw new Error('Unresolved source ' + id);
  for (const id of row.claim_ids) if (!claimRecords.some((claim) => claim.id === id) && !rawClaimIds.has(id)) throw new Error('Unresolved claim ' + id);
}
for (const row of memberEventDefs) {
  for (const id of row.source_ids) if (!sourceRecords.some((source) => source.id === id) && !rawSourceIds.has(id)) throw new Error('Unresolved member source ' + id);
  for (const id of row.claim_ids) if (!claimRecords.some((claim) => claim.id === id) && !rawClaimIds.has(id)) throw new Error('Unresolved member claim ' + id);
}

const topicAssignments = years.map((row) => ({
  member_id: row.member_id,
  member_year_id: row.id || `${row.member_id}@2026`,
  name_ja: row.name_ja,
  cohort_label: row.cohort_label || 'unknown',
  known_topic_count_before_supplement: row.counted_topic_count ?? null,
  nonmandatory_reference_target: row.required_topic_count ?? null,
  source_backed_supplement_rows: memberEventDefs.filter((event) => event.member_id === row.member_id).length,
  h865_topic_credit_added: false,
  current_topic_status: row.coverage_status || 'unknown',
  interval_boundary_note: 'Existing 2026 canonical member-year row only; not proof of complete active roster or exact year-long membership interval.',
}));
const rawMemberCounted = baseMemberEvents.filter((row) => row.member_year_counted === true).length;
const rawMemberUncounted = baseMemberEvents.length - rawMemberCounted;
const scheduledAtOrAfterEvidenceDateRows = [...baseEvents,...baseMemberEvents].filter((row) => {
  const values = String(row.event_date || '').match(/2026-\d\d-\d\d/g) || [];
  return values.some((value) => value >= evidenceAsOf.slice(0,10));
});
const summary = {
  batch: 'H925',
  created_at: evidenceAsOf.slice(0,10),
  as_of: evidenceAsOf.slice(0,10),
  evidence_as_of: evidenceAsOf,
  simulation_period_end: cutoffDate,
  year: 2026,
  status: 'bounded_2026_schedule_projection_through_calendar_year_end_research_only',
  scope_note: 'Evidence snapshot was taken 2026-12-01 04:50 Hong Kong time (05:50 Japan time). Coverage extends through 2026-12-31 only for publicly announced/scheduled items found in the bounded pass. Per owner instruction, scheduled 2026 events are counted as completed in the game-year model; actual real-world as-run remains unverified unless separately sourced. This is not a factual year-end closeout.',
  scheduled_event_policy: {
    simulation_period_end: '2026-12-31',
    rule: 'If an event was publicly announced with a scheduled date on or before 2026-12-31, mark it assumed completed for the 2026 simulation year at the owner\'s explicit direction.',
    truth_boundary: 'Keep source verification and simulation assumption in separate fields. Never claim actual event completion, final cast, player attendance, purchase, viewing, ticket success, or individual participation from a schedule alone.',
    beyond_year: 'Scheduled 2027 activities remain announcements/future windows and are not counted as completed in the 2026 simulation year.',
  },
  baseline: {
    annual_inventory_rule: 'One calendar-year batch; list all currently indexed member-years, member work, and group/shared evidence together. Keep the complete roster denominator unknown.',
    source_snapshot_current_member_year_rows: years.length,
    source_snapshot_member_event_rows_with_a_2026_date_string: baseMemberEvents.length,
    source_snapshot_member_event_counted_in_current_topic_ledger: rawMemberCounted,
    source_snapshot_member_event_not_counted: rawMemberUncounted,
    source_snapshot_group_event_rows_with_a_2026_date_string: baseEvents.length,
    source_snapshot_rows_with_2026_dates_on_or_after_evidence_date: scheduledAtOrAfterEvidenceDateRows.length,
    runtime_moments_after_h610_h611: h611.runtime_application.current_2026_moments,
    runtime_event_family_reference_h669: h669.years.find((row)=>row.year===2026) || null,
    complete_roster_denominator: null,
    complete_story_family_denominator: null,
  },
  h925_supplement: {
    official_or_primary_source_count: sourceRecords.length,
    claim_count: claimRecords.length,
    new_central_event_records: eventRecords.length,
    new_member_event_records: memberEventDefs.length,
    scheduled_member_rows_assumed_elapsed_in_simulation: memberEventDefs.filter((row)=>row.simulation_status==='assumed_completed_for_2026_simulation_by_user_direction').length,
    member_rows_with_as_run_or_publication_source: memberEventDefs.filter((row)=>row.simulation_status==='source_reports_event_or_publication_as_run').length,
    source_reconciled_22nd_generation_member_rows: memberEventUpdates.length,
    theater_schedule_dates: scheduleDateCount,
    theater_schedule_performances: scheduledPerformanceCount,
    theater_schedule_named_member_date_links: scheduledMemberDateRowCount,
    theater_venue_state_rows: theaterVenueStates.length,
    event_updates_to_existing_families: eventUpdates.length,
    canonical_source_records_added: 0,
    canonical_claim_records_added: 0,
    canonical_event_records_added: 0,
    canonical_member_event_records_added: 0,
    canonical_member_year_rows_added: 0,
    h865_owner_topic_credits_added: 0,
    runtime_cards_added: 0,
    distinct_group_story_family_count_added: null,
  },
  member_year_index: topicAssignments,
  announced_schedule_index: {
    source_id: 'H925-S008',
    publication_date: '2026-11-20',
    schedule_caveat: 'Official notice says title, cast and start time may change without notice.',
    simulation_status: 'announced 2026 slots assumed completed by owner direction; real-world as-run unverified',
    theater_date_count: scheduleDateCount,
    scheduled_performance_count: scheduledPerformanceCount,
    named_member_date_row_count: scheduledMemberDateRowCount,
    slots: theaterScheduleSlots.map((slot) => ({...slot,real_world_status:'officially_scheduled_actual_as_run_unverified',simulation_status:'assumed_completed_for_2026_simulation_by_user_direction'})),
    venue_state: theaterVenueStates,
    unenumerated_roster_slots: theaterScheduleSlots.filter((slot)=>slot.roster_scope).map((slot)=>({date:slot.date,scope:slot.roster_scope})),
  },
  central_event_index: baseEvents.map((event) => ({
    id:event.id,event_date:event.event_date,known_since:event.known_since||event.announcement_date||null,kind:event.kind,source_ids:event.source_ids||[],claim_ids:event.claim_ids||[],status:/scheduled|future|announc/i.test(event.kind||'')?'scheduled_or_announcement_state_requires_row_review':'existing_current_index_record',note:'Current source-ledger row; event-date strings can include future windows and must not be read as proof of completion.'
  })).concat(eventRecords.map((event)=>({id:event.id,event_date:event.event_date,known_since:event.known_since,kind:event.kind,source_ids:event.source_ids,claim_ids:event.claim_ids,status:event.verification_status,real_world_as_run_status:event.real_world_as_run_status,simulation_status:event.simulation_status,note:event.scope_note}))),
  member_event_index: baseMemberEvents.map((row) => ({
    id:row.id,member_id:row.member_id,member_name_ja:row.member_name_ja,event_date:row.event_date,known_since:row.known_since||row.announcement_date||null,kind:row.kind,member_year_counted:row.member_year_counted===true,topic_id:row.topic_group||null,related_event_id:row.related_event_id||row.related_event_ids?.[0]||null,source_ids:row.source_ids||[],claim_ids:row.claim_ids||[],status:'existing_current_index_record',note:'Rows sharing a single source-backed group topic remain one topic; schedules are not individual as-run proof.'
  })).concat(memberEventDefs.map((row,index)=>({id:`h925-member-${String(index+1).padStart(3,'0')}`,member_id:row.member_id,member_name_ja:row.member_name_ja,member_year_id:row.member_year_id,event_date:row.event_date,known_since:row.known_since,kind:row.kind,member_year_counted:null,topic_id:row.topic_group,related_event_id:row.related_event_id,source_ids:row.source_ids,claim_ids:row.claim_ids,status:row.verification_status,real_world_as_run_status:row.real_world_as_run_status||'source_specific_as_run_status; see verification_status',simulation_status:row.simulation_status||'not_assumed',scheduled_session_slots:row.scheduled_session_slots||null,note:row.evidence_scope,canonical_ingest_status:row.canonical_ingest_status}))),
  event_updates: eventUpdates,
  member_event_updates: memberEventUpdates,
  reference_floor_summary: {
    member_year_row_count: years.length,
    rows_at_or_above_current_nonmandatory_target: years.filter((row)=>(row.counted_topic_count||0)>=(row.required_topic_count||Infinity)).length,
    rows_below_current_nonmandatory_target: years.filter((row)=>(row.counted_topic_count||0)<(row.required_topic_count||Infinity)).length,
    new_supplemental_topics_are_not_added_to_h865_counts: true,
    policy: 'Target differences are research references, not quotas. Do not force-fill lower-activity members or equate a shared group credit with personal attendance.',
  },
  runtime_and_compatibility: {
    runtime_verified: false,
    gameplay_verified: false,
    save_schema_changed: false,
    replay_schema_changed: false,
    frozen_v0_11_changed: false,
    status_note: 'H925 is an evidence inventory only. It does not create a playable card, test an event route, or alter existing save/replay compatibility.',
  },
  limitations: [
    'The evidence snapshot is dated 1 December 2026. December slots are published plans; the explicit owner-directed assumption treats dated 2026 schedules through 31 December as completed only inside the game-year model.',
    'The current 53 member-years are an index denominator, not a complete 2026 active roster.',
    'The canonical event ledger has 17 rows containing a 2026 date string, but this is not 17 distinct event families. Future schedules, announcement dates and multi-date campaigns require state-aware reading.',
    'The nationwide Nippon Yell campaign has many prefectural stops; H925 records only the well-sourced Shizuoka stop and does not extrapolate to all 47 stops.',
    'Some past-dated individual appearances remain schedule-only because no as-run source was located in this bounded pass.',
    'The current runtime has 17 2026 topics after H610/H611; H669 runtime-family numbers are a bounded runtime subcatalogue. H925 adds no optional runtime card and makes no whole-year story-family completion claim.',
  ],
  input_hashes: Object.fromEntries([
    chronology + '/member-year-coverage.json',
    milestones + '/events.json',
    milestones + '/member-events.json',
    milestones + '/sources.json',
    milestones + '/claims.json',
    milestones + '/akb-2026-oricon-and-concert-bounded-h610.json',
    milestones + '/akb-2026-69th-announcement-h611.json',
    milestones + '/akb-2022-2026-runtime-event-family-closeout-h669.json',
  ].map((file) => [file,sha(file)])),
};
const supplement = {
  batch:'H925', cutoff_date:cutoffDate, as_of:evidenceAsOf.slice(0,10), evidence_as_of:evidenceAsOf, simulation_period_end:cutoffDate,
  source_records:sourceRecords, claim_records:claimRecords,
  central_event_records:eventRecords, member_events:memberEventDefs,
  existing_event_updates:eventUpdates, existing_member_event_updates:memberEventUpdates,
  theater_schedule_slots:theaterScheduleSlots,
  theater_venue_states:theaterVenueStates,
  scheduled_event_policy:summary.scheduled_event_policy,
  scope_note:'Append-only research sidecar. 2026 announced event dates through 31 December may be assumed completed in the simulation only because the owner explicitly directed this; real-world event status remains evidence-bounded. Canonical master source/event/member-event ledgers, H865 owner-topic credits and runtime are unchanged.',
};

const expected = {
  supplement,
  inventory: summary,
  counts: { years:years.length, baseMemberEvents:baseMemberEvents.length, baseMemberCounted:rawMemberCounted, baseMemberUncounted:rawMemberUncounted, baseEvents:baseEvents.length, newSources:sourceRecords.length, newClaims:claimRecords.length, newEvents:eventRecords.length, newMemberEvents:memberEventDefs.length, theaterScheduleDates:scheduleDateCount, theaterPerformanceCount:scheduledPerformanceCount, theaterMemberDateLinks:scheduledMemberDateRowCount, h925AssumedScheduleMemberRows:summary.h925_supplement.scheduled_member_rows_assumed_elapsed_in_simulation, reconciledMemberRows:memberEventUpdates.length, belowTarget:summary.reference_floor_summary.rows_below_current_nonmandatory_target },
};
console.log(JSON.stringify(expected.counts,null,2));
if (mode === 'plan') process.exit(0);
if (mode === 'write') {
  if (fs.existsSync(path.join(root,sidecarPath)) || fs.existsSync(path.join(root,inventoryPath))) throw new Error('H925 write-once outputs already exist; refusing overwrite.');
  fs.mkdirSync(path.dirname(path.join(root,sidecarPath)),{recursive:true});
  fs.mkdirSync(path.dirname(path.join(root,inventoryPath)),{recursive:true});
  writeJson(sidecarPath,supplement);
  writeJson(inventoryPath,summary);
  console.log(`WROTE ${sidecarPath} and ${inventoryPath}`);
} else {
  const actualSidecar = read(sidecarPath);
  const actualInventory = read(inventoryPath);
  const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  if (!equal(actualSidecar,supplement)) throw new Error('Supplement differs from deterministic H925 source input.');
  if (!equal(actualInventory,summary)) throw new Error('Inventory differs from deterministic H925 source input.');
  console.log('VERIFY PASS: H925 sidecar and YTD inventory exactly match the current static inputs.');
}
