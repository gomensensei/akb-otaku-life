import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H555-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-ske-c3-hong-kong-stage-h555.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`, memberEvents: `${data}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const matrix = json(paths.matrix), summary = json(paths.summary);
const profileId = 'AKB15-S2150', primaryId = 'AKB15-S2152', secondaryId = 'AKB15-S2153', claimId = 'AKB15-C2267';
const eventId = 'ske48-c3-in-hong-kong-stage-2009-04-scheduled-2009-04-26';
ensure(summary.latest_research_batch === 'H554' && summary.h554_validated === true && summary.h554_validation_passed === 561 && summary.h554_validation_failed === 0, 'H555 requires the validated H554 baseline.');
ensure(sources.length === 2147 && claims.length === 2258 && events.length === 1601 && memberEvents.length === 5570 && matrix.counts.rows === 539 && matrix.counts.checks === 538 && matrix.counts.gap === 521, 'H555 baseline changed; inspect before applying.');
ensure(sources.some((row) => row.id === profileId && row.url.includes('crownrecord.co.jp')) && !sources.some((row) => [primaryId, secondaryId].includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H555') && !existsSync(backup), 'H555 destination/source baseline is occupied or changed; inspect before applying.');
ensure(!events.some((row) => /C3 in Hong ?Kong.*SKE48|SKE48.*C3 in Hong ?Kong/i.test(`${row.title} ${row.scope_note ?? ''}`)), 'A potentially duplicate SKE48 C3 Hong Kong event exists; inspect manually before applying.');

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const profile = sources.find((row) => row.id === profileId);
ensure(profile && !(profile.claims ?? []).includes(claimId), 'H555 profile source claim link is already present or missing.');
profile.claims = [...(profile.claims ?? []), claimId];
profile.retrieval_status += ' The same current official artist profile retrospectively says a Hong Kong performance took place within C3 in April 2009; it confirms the month and event context, not the exact as-run date, time, lineup or audience.';
profile.observed_via += ' For H555, the profile states that SKE48 held a Hong Kong performance within C3 in April 2009. This retrospective entry supports month-level occurrence only and does not confirm that the announced April 26 stage ran at that exact date/time.';

sources.push({
  id: primaryId,
  title: '株式会社ピタゴラス・プロモーション SKE48運営事務局：名古屋・栄発アイドルグループ「SKE48」世界進出',
  url: 'https://www.atpress.ne.jp/news/10741',
  published_at: '2009-04-21', publication_date_status: 'atpress displays the release timestamp 2009-04-21 11:00 JST.',
  retrieved_at: '2026-11-19', source_level: 'A_official_group_management_press_release_directly_opened',
  retrieval_status: 'Directly opened the SKE48 management office release distributed through atpress on 2009-04-21. It announces C3 in Hong Kong 2009 for April 24–26, says the SKE48 stage was planned for April 26 only, gives 香港国際展貿中心 HITEC 3F and lists ordinary entry HK$30, special-goods entry HK$60 and concert-seat entry HK$300, with elementary-school-age children and younger free. This is a pre-event announcement; it does not confirm as-run stage date/time, full member cast, ticket sale/seat terms, actual attendance or any individual fan’s access.',
  observed_via: 'Official SKE48 management-office press release, published 2009-04-21 11:00 JST: event title C3 in Hong Kong 2009 / C3 日本動玩博覧2009; planned event dates 2009-04-24 to 2009-04-26; hours 11:00–22:00, with Apr 26 ending at 20:00; SKE48 stage planned for Apr 26 only; venue 香港国際展貿中心 HITEC 3F; stated admission categories and prices HK$30 / HK$60 / HK$300; “小学生以下無料”; member line says “香港公演選抜メンバー” without names; setlist line says special Hong Kong setlist without listing songs. “World strategy first installment” is the promoter’s own positioning. As a prior announcement, it does not prove the exact as-run stage date/time or an attendee outcome.',
  content_sensitivity: 'Public group event announcement and ticket-category metadata only.',
  rights_status: 'Factual metadata and concise paraphrase only; no image, full release text, song lyrics or setlist reproduced.',
  claims: [claimId],
});

sources.push({
  id: secondaryId,
  title: 'ASCII.jp：今、香港がアツイ！ 香港で日本企業がイベントを初開催！',
  url: 'https://ascii.jp/elem/000/000/409/409062/',
  published_at: '2009-04-15', publication_date_status: 'The article page displays 2009-04-15 06:56 JST.',
  retrieved_at: '2026-11-19', source_level: 'B_contemporaneous_pre_event_secondary_report_directly_opened',
  retrieval_status: 'Directly opened contemporaneous ASCII.jp pre-event coverage dated 2009-04-15. It lists C3 in Hong Kong 2009 on April 24–26 at HITEC 3F, gives the same HK$30/HK$60/HK$300 categories and identifies SKE48 among scheduled performers. It predates the event and is not an as-run account, full SKE48 cast list or attendance record.',
  observed_via: 'ASCII.jp report dated 2009-04-15 states C3 in Hong Kong 2009 ran April 24–26, gives venue as 香港国際展貿中心 HITEC 3F, reproduces entry prices HK$30 / HK$60 / HK$300 and lists SKE48 among planned performers. It is an advance report; it does not identify the SKE48 stage time/day, full member lineup, completed performance, ticket purchase terms or attendees.',
  content_sensitivity: 'Public event preview and ticket metadata only.',
  rights_status: 'Factual metadata and concise paraphrase only; no images or full article text reproduced.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: 'SKE48運営事務局於2009-04-21公布C3 in Hong Kong 2009預定於4月24日至26日在香港国際展貿中心 HITEC 3F舉行，並把SKE48舞台排在4月26日（活動期最後一天）單日；公告列普通入場券HK$30、附特典商品入場券HK$60、附演唱會座席入場券HK$300，另稱小學生以下免費，但沒有說明售票／座席分配／監護人條件。ASCII.jp於4月15日的同期預告交叉記錄活動日期、場地與票價，只屬活動前報道。日本クラウン現行官方檔案回顧確認SKE48於2009年4月在C3香港舉行公演，僅確認到月份；故本事件以「2009年4月」表示發生月份，4月26日只存為預定舞台日，不宣稱實際演出日期或時間。運営公告把活動宣傳為「世界戰略第一彈」屬主辦方定位；公告僅稱「香港公演選抜メンバー」且未列姓名。實際出演名單、曲目、舞台時間、實到觀眾、票務細則及任何玩家知情／購票／出席均未核實。',
  source_ids: [profileId, primaryId, secondaryId], event_date: '2009-04', known_since: '2009-04-21', valid_from: null, valid_to: null,
  date_precision: 'Nippon Crown retrospectively confirms a SKE48 Hong Kong performance within C3 during April 2009 at month precision. The April 21 management announcement scheduled the SKE48 stage for April 26 only; it is a planned date, not exact as-run confirmation. The April 15 ASCII report is also pre-event.',
  verification_status: 'Month-level occurrence is retrospectively confirmed by Nippon Crown’s official profile. The April 21 SKE48 management release is the primary source for the announced schedule, venue and ticket categories; ASCII.jp is contemporaneous pre-event corroboration only. Keep planned April 26 distinct from unknown as-run date/time, and do not infer cast, ticket access or an individual fan’s experience.',
  claim_type: 'SKE48_C3_HONG_KONG_STAGE_AND_ANNOUNCED_TICKET_CATEGORIES_2009_04',
  module: 'GROUP_EVENT_ARCHIVE_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public group event schedule and advertised admission categories.',
  rights_status: 'Factual metadata and concise paraphrase only; no image, complete press release, article text or setlist reproduced.',
  content_review_status: 'Add one group-level, month-precision 2009 event. Preserve 2009-04-26 only as the announced SKE48 stage date, because the later official profile confirms only that a Hong Kong C3 performance occurred in April. Keep all invented player access and choices optional, research-only and dependent on separately modelled awareness, budget, family/work schedule and travel; no member/year topics are supported by the named-cast evidence.',
});

const h554EventId = 'ske48-first-solo-theater-outside-concert-hajimete-no-kagai-jugyo-2009-05-24';
const h552EventId = 'ske48-akb48-theater-four-performances-ticket-application-2009-06-06-07';
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2009-04', event_end_date: null, known_since: '2009-04-21',
  scheduled_date: '2009-04-26', date_precision: 'The official SKE48 management release schedules its stage for 2009-04-26 only. The Nippon Crown retrospective confirms a Hong Kong C3 performance in April 2009 but gives no exact as-run date/time; preserve the event occurrence at month precision.',
  kind: 'overseas_group_stage_at_regional_pop_culture_event', title: 'SKE48於C3 in Hong Kong 2009的預定舞台與地域接觸', venue: '香港国際展貿中心 HITEC 3F，香港',
  source_ids: [profileId, primaryId, secondaryId], claim_ids: [claimId], related_event_ids: [h552EventId, h554EventId],
  verification_status: 'Nippon Crown retrospectively confirms that a SKE48 performance took place within C3 in Hong Kong during April 2009. SKE48’s official management-office announcement scheduled the stage for April 26 only and lists venue and advertised ticket categories; ASCII.jp corroborates these as a pre-event report. Exact as-run date/time, cast, setlist, ticket terms and attendance are not established.',
  actual_attendance: 'The official retrospective confirms an April 2009 Hong Kong C3 performance at month precision. No independently counted audience, complete as-run cast, exact stage time or individual attendee is identified.',
  event_access: 'The April 21 announcement lists ordinary admission HK$30, special-goods admission HK$60 and concert-seat admission HK$300, and says children elementary-school age and below are free. It does not explain sales windows, seat allocation, eligibility, guardian conditions or actual availability. No individual player awareness, purchase or attendance is established.',
  scope_note: 'Treat April 26 as the date announced for the SKE48 stage, not a verified exact as-run date; later official history confirms only an April Hong Kong C3 performance. The planned event was at HITEC 3F. “World strategy first installment” is promotional wording by the operator, not a measured global milestone. The release names no members, only a selected Hong Kong cast, so no member candidates, identities, member-years or date-presence facts are added. Distinct from SKE48’s May Nagoya solo concert and June AKB48 Theater visit.',
  playability: 'research_only; a fictional player in Hong Kong could encounter the April 21 announcement, decide whether the planned April 26 trip fits budget, family permission, school/work schedule and transport, or skip it. Local birth does not guarantee awareness or attendance; remote players need their own information route and feasible travel. A later player-history record may preserve a plan or a missed chance, but must not convert the scheduled April 26 date into confirmed personal attendance. The stated ticket types can inform hypothetical budget choices only; original seat/sales conditions and real player access are unknown.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'SKE48 management announced a stage at C3 in Hong Kong 2009 for April 26, with the event at HITEC 3F and three advertised admission categories. Nippon Crown later confirms a Hong Kong C3 performance in April but not its exact as-run day or time.',
    optional_player_paths: [
      'if the save independently establishes that the player learned of the 2009-04-21 announcement, weigh a planned trip to the April 26 stage against the player’s own budget, family permission, work/school schedule and transport; preserve this as a plan unless attendance is separately established',
      'choose a lower-cost event admission category, the goods category, or the advertised concert-seat category only as a fictional planning choice; leave unknown the original sales and seat allocation rules',
      'skip because the journey, household rules, funds or schedule do not fit, or because the player prefers another interest; no punishment or automatic loss of fandom follows',
      'a later retrospective profile can introduce the April Hong Kong performance to a new or returning fan without claiming the player was present',
    ],
    boundaries: [
      'The 2009-04-26 date is the announced SKE48 stage date; the official retrospective profile confirms only month-level occurrence within C3 in April.',
      'No exact as-run stage date/time, complete member lineup, setlist, attendance count, ticket availability, sales window, seat allocation, eligibility or guardian conditions are established.',
      'The announcement’s “world strategy” language is the promoter’s positioning and not an independently measured claim about worldwide reach.',
      'The player pathways are fictional research design, not historical fan testimony or implemented gameplay. Geography does not prove event awareness or attendance.',
      'No named-member candidate, identity, member-year or date-presence fact is added; runtime/save/replay/frozen v0.11 remain unchanged.',
    ],
  },
});

const report = [
  '# H555｜SKE48於C3 in Hong Kong 2009的預定舞台與地域接觸', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 日期：預定與實際發生分開', '',
  '[SKE48運営事務局於2009-04-21的官方公告](https://www.atpress.ne.jp/news/10741)稱，C3 in Hong Kong 2009預定在4月24日至26日舉行，SKE48舞台排在4月26日單日；場地列為香港国際展貿中心 HITEC 3F。日本クラウン現行[官方SKE48簡介](https://www.crownrecord.co.jp/s/c01/artist/ske48/profile?ct=jpop&ima=0000&link=ROBO004)回顧記載SKE48於2009年4月在C3香港舉行公演，但只確認月份。故資料庫只把發生時間存為「2009年4月」，4月26日另列為公告中的預定日；沒有來源確認該日實際開演時間或as-run日期。', '',
  '[ASCII.jp同期預告](https://ascii.jp/elem/000/000/409/409062/)於4月15日報道同一活動、場地與票價。它和4月21日公告都在活動之前刊出，只能互相核對預告，不能代替活動後的現場紀錄。', '',
  '## 公告票價及限制', '',
  '運営公告列通常入場券30港元、附特典商品入場券60港元、附演唱會座席入場券300港元，並稱小學生以下免費；ASCII.jp列出的金額相同。公告沒有交代售票窗口、座席分配、資格、監護人條件、存量或各票種如何適用於SKE48舞台，因此不能把價錢當成玩家一定可買到的門票或完整的入場規則。公告只寫「香港公演選抜メンバー」和特別setlist，沒有列成員姓名或曲目。', '',
  '「世界戦略第一弾」是主辦／營運公告的宣傳定位；此處保留為其說法，不延伸為經獨立統計的全球影響。', '',
  '## 可轉化的玩家遭遇（未實作）', '',
  '- 若玩家存檔能證明其在4月21日前後收到公告，身在香港只是距離條件之一：學生可能要衡量家人是否允許、交通安排和可用零用錢；工作者要看排班與假期；遠方玩家須先有資訊和可行旅程。這些都是玩家生活模擬的虛構條件，不是史料所證明的香港粉絲行為。',
  '- 玩家可按公告中的票種價錢預算、只去活動而不參加舞台、因家庭／班表／交通不合而略過，或對SKE48未產生興趣。沒有成功購票或出席，就不應自動生成「在場見證」的個人記憶。',
  '- 新飯或多年後回坑者可經官方簡介得知「SKE48曾在2009年4月到C3香港演出」，但只以月份回憶，不補成4月26日親歷。', '',
  '## 入庫與驗收界線', '',
  '新增2個來源（運営官方公告、同期ASCII.jp預告），重用1個日本クラウン官方檔案，新增1條主張、1個團體事件及1列矩陣gap；0成員列、身份、人年或日期presence。C3活動日期、公告中的SKE48預定舞台日、場地與所列票價已分來源記錄；實際舞台日期／時間、成員、曲目、票務細則、觀眾及玩家知情／購票／到場仍未核。研究資料驗證不等於已實裝或實玩。',
].join('\n');
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');

matrix.rows.push({
  id: 'H555', subject: 'SKE48於C3 in Hong Kong 2009的預定舞台、月級實績與票種公告',
  year_range: '2009-04 occurrence confirmed retrospectively at month precision; SKE48 stage announced for 2009-04-26', claim_ids: [claimId], claim_source: paths.claims,
  research_status: '2 new sources (1 official management release and 1 contemporaneous pre-event article) / 1 reused official retrospective profile / 1 claim / 1 group event / 0 named member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record a SKE48 Hong Kong C3 performance at 2009-04 month precision from the later Nippon Crown retrospective. Preserve 2009-04-26 only as the date announced for the SKE48 stage, not exact as-run confirmation. Record HITEC 3F and the announced HK$30 ordinary / HK$60 goods / HK$300 concert-seat categories plus the elementary-school-age-and-under free statement, while leaving sales windows, seat allocation, eligibility, guardian terms, availability, full lineup, setlist, stage time, audience and individual awareness/attendance unknown. Keep all player options fictional, optional and research-only. No member/year topic is added; frozen v0.11/save/replay unchanged.',
  evidence: [`${paths.sources}#${profileId}`, `${paths.sources}#${primaryId}`, `${paths.sources}#${secondaryId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, `${paths.events}#${h552EventId}`, `${paths.events}#${h554EventId}`, reportPath],
  note: '把4月26日預定舞台日與官方回顧僅確認的4月發生月份分欄；地域只影響假設玩家的資訊、預算及行程選擇，不推定親歷。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H555｜SKE48 C3香港地域活動（指定研究驗收待跑）', '',
  '- 2009-04-21 SKE48運営公告把C3香港活動列為4月24–26日、SKE48舞台預定4月26日；日本クラウン回顧只確認SKE48於4月在C3香港公演。精確as-run日期／時間未核；分別保存預定日與月級發生時間。',
  '- 公告列HITEC 3F、HK$30／60／300三票種和「小學生以下免費」；售票／座席／資格／監護人細則、成員／曲目／觀眾、玩家知情／出席未知。新增2來源／重用1來源／1主張／1團體事件／1矩陣gap；0成員列／身份／人年／日期presence。',
  '- 預期總數2149來源／2259主張／1602群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣540列／539 checks／522 gaps。Research-only；runtime／存檔／replay／v0.11未改。',
]);
prepend('TASKS.md', [
  '## H555｜SKE48 C3香港地域活動與預定票務入口', '',
  '- [x] 核對2009-04-21 SKE48運営官方公告、2009-04-15 ASCII同期預告及日本クラウン官方月級回顧；區分公告預定4月26日與只確認4月發生的as-run日期精度。',
  '- [x] 記錄HITEC 3F、公告列三種港幣票價及小學生以下免費字句；保留售票／座席／資格／監護人規則、實際成員／曲目／開演時間與觀眾為unknown。',
  '- [x] 只建團體事件，不猜成員、不把香港出身視為必定知情／到場；玩家家庭、工作、交通路徑維持research-only。',
  '- [ ] 執行指定研究驗收器，核對H538–H554歷史兼容及H555來源／事件／矩陣。',
  '- [ ] 下一步續查去重後2009年其他公開媒體／活動地域題材；若沒有個別成員來源，不強行補成員事件。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H555 (designated validator pending)', '',
  'H555 covers SKE48’s C3 in Hong Kong 2009 stage. The 2009-04-21 SKE48 management release schedules the overall fair for Apr 24–26 and the SKE48 stage for Apr 26 only, at HITEC 3F; it lists HK$30 ordinary, HK$60 goods and HK$300 concert-seat categories and says elementary-school-age children and younger are free. ASCII.jp published a matching pre-event preview on Apr 15. Nippon Crown’s current retrospective profile confirms a Hong Kong C3 performance in April 2009 only at month precision. The scheduled Apr 26 date is therefore stored separately from the confirmed occurrence month; no exact as-run day/time, cast, setlist, ticket terms, attendance or player awareness/attendance is inferred. “World strategy first installment” remains attributed promotional positioning. No member row/year is added; research-only.',
  '',
  'Expected totals: 2149 sources / 2259 claims / 1602 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 540 rows / 539 checks / 522 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H555-2026-11-19-preapply/. Apply script: scripts/apply-r15-h555-ske-c3-hong-kong-stage.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H555 validation checkpoint — pending', '',
  '- H555 adds 2 sources / reuses 1 official profile / 1 claim / 1 group event / 1 matrix gap; 0 member rows, identities, member-years or date-presence facts.',
  '- Expected totals: 2149 sources, 2259 claims, 1602 group events, 5570 member candidates, 3688 date facts; matrix 540 / 539 / 522. Full member-year denominator unknown.',
  '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Validate that 2009-04-26 stays a scheduled stage date, while Nippon Crown confirms occurrence only in April; preserve unspecified access/cast/as-run details and frozen v0.11.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H555來源使用｜SKE48 C3香港公演預定日與月級回顧', '',
  '- 新增[SKE48運営事務局官方公告](https://www.atpress.ne.jp/news/10741)（2009-04-21）與[ASCII.jp同期預告](https://ascii.jp/elem/000/000/409/409062/)（2009-04-15）；重用日本クラウン[SKE48官方檔案](https://www.crownrecord.co.jp/s/c01/artist/ske48/profile?ct=jpop&ima=0000&link=ROBO004)（只確認2009年4月在C3香港演出）。4月26日僅為公告預定舞台日，非as-run日期證明；票價為公告列值，售票規則、cast與出席未知。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H555｜SKE48於C3 in Hong Kong 2009的預定舞台', '',
  '- 管理方公告排定SKE48於2009-04-26登台，並列HITEC與HK$30／60／300票種；4月15日ASCII作活動前報道。日本クラウン回顧僅確認2009年4月在C3香港舉行公演，因此只記月級實績，沒有把排程寫成精確as-run日。無成員名單／個人到場；research-only。研究稿：' + reportPath + '。',
]);
prepend('README.md', [
  '## Latest research update — H555', '',
  'H555 records SKE48’s C3 in Hong Kong 2009 stage at month precision: the official 2009-04-21 announcement scheduled it for Apr 26, while Nippon Crown retrospectively confirms only an April Hong Kong performance. The release lists HITEC 3F and HK$30/HK$60/HK$300 admission categories; exact as-run date/time, ticket terms, lineup, setlist and individual attendance remain unknown. Validation pending; this is research-only, and runtime/save/replay/frozen v0.11 are unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H555',
  latest_research_batch_note: 'H555 separates the management-announced 2009-04-26 SKE48 stage date at C3 in Hong Kong from the Nippon Crown retrospective that confirms a Hong Kong performance only at April 2009 month precision; no exact as-run date/time, cast, ticket-rule details or individual access is inferred.',
  sources: 2149, claims: 2259, group_event_research_rows: 1602, member_event_candidates: 5570,
  history_matrix_rows: 540, history_matrix_checks: 539, history_matrix_gaps: 522, history_matrix_gap: 522,
  h555_sources_added: 2, h555_sources_reused: 1, h555_claims_added: 1, h555_group_events_added: 1,
  h555_member_event_candidates_added: 0, h555_new_member_years_added: 0, h555_date_evidence_facts_added: 0,
  h555_identity_records_added: 0, h555_matrix_rows_added: 1, h555_runtime_changed: false,
  h555_validated: false, h555_validation_passed: 0, h555_validation_failed: 0,
  h555_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2149, latest_batch_claim_count: 2259, latest_batch_group_event_count: 1602,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 2, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0,
  latest_batch_runtime_changed: false, latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 2, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 2, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary]) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.matrix ? matrix : summary;
  put(path, value);
}
console.log(JSON.stringify({ batch: 'H555', backup, added: { sources: 2, sourcesReused: 1, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2149, claims: 2259, groupEvents: 1602, memberCandidates: 5570, dateFacts: 3688, matrixRows: 540, checks: 539, gaps: 522 }, runtimeChanged: false }));
