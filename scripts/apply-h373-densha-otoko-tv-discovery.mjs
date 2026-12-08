import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  validator: 'scripts/validate-r15-research.mjs',
  summary: 'output/r15-summary.json',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  readme: 'README.md',
  handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md',
  inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md',
};
const readJson = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const writeJson = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const replaceLine = (file, prefix, line) => {
  const path = resolve(root, file);
  const original = readFileSync(path, 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  const hits = lines.map((value, index) => value.startsWith(prefix) ? index : -1).filter((index) => index >= 0);
  need(hits.length > 0, `Expected ${prefix} in ${file}`);
  lines[hits[0]] = line;
  writeFileSync(path, nl === '\n' ? lines.join('\n') : lines.join('\n').replace(/\n/g, nl), 'utf8');
};
const replaceAllLines = (file, prefix, line) => {
  const path = resolve(root, file);
  const original = readFileSync(path, 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  const hits = lines.map((value, index) => value.startsWith(prefix) ? index : -1).filter((index) => index >= 0);
  need(hits.length > 0, `Expected ${prefix} in ${file}`);
  for (const index of hits) lines[index] = line;
  writeFileSync(path, nl === '\n' ? lines.join('\n') : lines.join('\n').replace(/\n/g, nl), 'utf8');
};
const addTopSection = (file, section) => {
  const path = resolve(root, file);
  const original = readFileSync(path, 'utf8');
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  const normalized = original.replace(/\r\n/g, '\n');
  const firstBreak = normalized.indexOf('\n');
  need(firstBreak >= 0, `Missing title line in ${file}`);
  const updated = `${normalized.slice(0, firstBreak + 1)}\n${section.trimEnd()}\n\n${normalized.slice(firstBreak + 1)}`;
  writeFileSync(path, nl === '\n' ? updated : updated.replace(/\n/g, nl), 'utf8');
};

const sources = readJson(files.sources);
const claims = readJson(files.claims);
const events = readJson(files.events);
const matrix = readJson(files.matrix);
const memberEvents = readJson(files.memberEvents);
const summary = readJson(files.summary);
need(sources.length === 1494 && claims.length === 1514 && events.length === 1126 && memberEvents.length === 4147, 'H372 corpus baseline differs; stop before writing.');
need(matrix.counts.rows === 360 && matrix.counts.checks === 359 && matrix.counts.gap === 342, 'H372 matrix baseline differs; stop before writing.');
need(summary.latest_research_batch === 'H372' && summary.sources === 1494 && summary.claims === 1514, 'H372 summary is not current.');
need(!sources.some((item) => ['AKB15-S1496', 'AKB15-S1497'].includes(item.id)) && !claims.some((item) => ['AKB15-C1515', 'AKB15-C1516', 'AKB15-C1517'].includes(item.id)) && !matrix.rows.some((item) => item.id === 'H373'), 'H373 data already exists; inspect before retrying.');
need(!events.some((item) => ['akb-2006-densha-otoko-deluxe-akb48-tv-appearance', 'akb-2006-densha-otoko-digital-followup-report'].includes(item.id)), 'H373 event IDs already exist; inspect before retrying.');

const backup = resolve(root, 'output/r15/backups/h373-before-apply-20261116');
mkdirSync(backup, { recursive: false });
for (const file of Object.values(files).filter((file) => file !== files.report)) {
  const target = resolve(backup, file.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}

sources.push({
  id: 'AKB15-S1496',
  title: 'Livedoor News：電車男DELUXE後のAKB48公式サイト反応と着うた配信',
  url: 'https://news.livedoor.com/article/detail/2522900/',
  published_at: '2006-10-03T05:55:00+09:00',
  publication_date_status: 'The page directly displays 2006-10-03 05:55 JST. It reports the September 23 television special after broadcast; the underlying traffic analytics and distributor records are not linked.',
  retrieved_at: '2026-11-16',
  source_level: 'B_contemporary_news_report',
  observed_via: 'Directly opened the contemporary Livedoor News article. It says AKB48 appeared in the Fuji TV-network special 「電車男デラックス〜最後の聖戦〜」 broadcast on September 23, and reports that visits to the official site surged afterward. It also says ringtone and short-video distribution began September 25 and describes the distribution numbers as good, without giving counts, unique users, geographic reach, or the measurement method. The page does not establish that the broadcast caused the reported change or that any specific person watched or downloaded content.',
  content_sensitivity: 'public_group_media_coverage_and_digital_distribution_report',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: ['AKB15-C1515', 'AKB15-C1516'],
  retrieval_status: 'directly_opened_contemporary_media_article; underlying_analytics_not_retrieved',
});
sources.push({
  id: 'AKB15-S1497',
  title: '筑波大学『経済学論集』第70号：AKB48と『電車男DELUXE』の場面記述',
  url: 'https://tsukuba.repo.nii.ac.jp/record/45571/files/ter_70-01.pdf',
  published_at: '2018-03',
  publication_date_status: 'The PDF identifies 筑波大学『経済学論集』第70号 as March 2018; no exact publication day is shown.',
  retrieved_at: '2026-11-16',
  source_level: 'B_university_journal_research_article',
  observed_via: 'Directly inspected the university repository PDF 「アイドル150年―アイドル・ブームと長期波動―」 by 平山朝治. In its AKB48 discussion, the author describes the September 23, 2006 「電車男 DELUXE 最後の聖戦」 scene as AKB48 singing 「スカート、ひらり」 before a story event and names 高橋みなみ and 中西里菜 as high-school-audience roles. This is a later analytical account, not an official cast list, broadcast transcript, or independent as-run record. The article gives a rating figure that is not carried into this batch because rating figures found in other catalogs conflict and their measurement basis was not resolved.',
  content_sensitivity: 'public_professional_media_context_secondary_source',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: ['AKB15-C1517'],
  retrieval_status: 'directly_opened_university_repository_pdf; secondary_scene_description',
});

claims.push({
  id: 'AKB15-C1515',
  claim: 'Livedoor News於2006-10-03報道稱，AKB48曾出演2006-09-23播出的富士電視台系特別篇《電車男デラックス〜最後の聖戦〜》。這是同期媒體的播後報道；本批沒有另取到官方播出紀錄或完整演出名單，亦不代表某位玩家曾收看。',
  source_ids: ['AKB15-S1496'],
  event_date: '2006-09-23',
  known_since: '2006-09-23',
  date_precision: 'broadcast day as reported contemporaneously on 2006-10-03',
  verification_status: 'contemporary_media_report_of_completed_tv_broadcast_and_group_appearance; no_official_as_run_record_or_full_cast',
  claim_type: 'TELEVISION_SPECIAL_GROUP_APPEARANCE',
  module: 'FAN_MEDIA_CONTACT_AND_REGIONAL_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Keep group appearance distinct from audience reception, individual member records, regional availability, and player viewing.',
});
claims.push({
  id: 'AKB15-C1516',
  claim: 'Livedoor News於2006-10-03把AKB48官方網站的訪問量增加描述為《電車男デラックス》播出後的反應，並稱2006-09-25起開始的着うた及着ムービー配信數字表現良好；報道沒有提供流量、下載量、獨立用戶、地域或量測方法，因此只保留為媒體說法，不視為量化成長或已證明因果。',
  source_ids: ['AKB15-S1496'],
  event_date: '2006-09-25',
  known_since: '2006-10-03',
  date_precision: 'distribution start day and later article date as stated in one contemporary report',
  verification_status: 'single_contemporary_media_report; underlying_site_analytics_and_distribution_metrics_unknown',
  claim_type: 'POST_BROADCAST_DIGITAL_DISCOVERY_REPORT',
  module: 'FAN_MEDIA_CONTACT_AND_DIGITAL_DISTRIBUTION',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Do not infer causal conversion, unique fans, download eligibility, pricing, phone compatibility, or a fictional player’s use.',
});
claims.push({
  id: 'AKB15-C1517',
  claim: '平山朝治於2018年筑波大学《経済学論集》的研究文章，將2006-09-23《電車男 DELUXE 最後の聖戦》場面描述為AKB48演唱《スカート、ひらり》，並稱高橋みなみ、中西里菜飾演人群中的女高中生。這是後出的單一研究文章對節目的描述，尚無官方cast表或播出文本交叉核實；本批不據此新增個人成員題材／出席記錄，也不把此細節倒灌成2006玩家當時必然知道的資訊。',
  source_ids: ['AKB15-S1497'],
  event_date: '2006-09-23',
  known_since: '2018-03',
  date_precision: 'secondary research article published in March 2018; episode date given in its discussion',
  verification_status: 'later_university_journal_scene_description; individual_roles_not_independently_crosschecked',
  claim_type: 'SECONDARY_TELEVISION_SCENE_DESCRIPTION',
  module: 'AKB48_PUBLIC_MEDIA_AND_MEMBER_RESEARCH',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Secondary-source context only. Do not add person-year candidates until a suitable direct or independently corroborating cast source is found.',
});

events.push({
  id: 'akb-2006-densha-otoko-deluxe-akb48-tv-appearance',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-09-23',
  known_since: '2006-09-23',
  kind: 'television_special_group_appearance',
  source_ids: ['AKB15-S1496', 'AKB15-S1497'],
  claim_ids: ['AKB15-C1515', 'AKB15-C1517'],
  group_relation: 'A contemporary article reports AKB48 appeared in the Fuji TV-network special 「電車男デラックス〜最後の聖戦〜」. A 2018 university journal article later describes a 「スカート、ひらり」 performance and two named school-audience roles; those details are retained as secondary context, not a verified cast list.',
  verification_status: 'completed_group_appearance_reported_contemporaneously; detailed_scene_and_individual_roles_secondary_only',
  actual_attendance: 'This is a television appearance, not evidence that any individual viewer received the broadcast or watched it. Regional carriage, household access and a complete cast remain unknown.',
  playability: 'research_only; a fictional player with an independently established local channel and free viewing time could happen upon the special, focus on the drama, recognize the song, search later, or feel nothing particular. Work, school, household rules and region can block the route. A nonviewer can encounter later coverage; no conversion or repeat viewing is guaranteed.',
  scope_note: 'Do not use disputed audience-rating figures. The later paper’s two individual-role descriptions are not promoted to member-event rows; no fan dialogue, member response, broadcast replay, local availability or player viewing is inferred.',
  related_event_ids: [],
});
events.push({
  id: 'akb-2006-densha-otoko-digital-followup-report',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-09-25',
  known_since: '2006-10-03',
  kind: 'reported_post_broadcast_site_attention_and_digital_distribution',
  source_ids: ['AKB15-S1496'],
  claim_ids: ['AKB15-C1516'],
  group_relation: 'A Livedoor News article published October 3 says official-site visits had surged after the September 23 special and reports ringtone / short-video distribution beginning September 25 with no numerical figures.',
  verification_status: 'single_contemporary_media_report; metrics_and_causality_not_independently_verified',
  actual_attendance: 'No event attendance. The article does not identify individual visitors, downloads or geographic reach.',
  playability: 'research_only; a fictional player could see a later headline or learn the group name from another person, decide whether to look for public information, save it for later, or ignore it. Specific phone-service eligibility and local access are unknown.',
  scope_note: 'Treat the headline’s traffic wording and qualitative download description as one outlet’s report, not a measured fan count or proof the TV special caused new fans. Do not recreate paywalled or copyrighted content.',
  related_event_ids: ['akb-2006-densha-otoko-deluxe-akb48-tv-appearance'],
});

matrix.rows.push({
  id: 'H373',
  subject: '2006《電車男DELUXE 最後の聖戦》電視曝光與播後延遲接觸',
  year_range: '2006-09-23 to 2006-10-03',
  claim_ids: ['AKB15-C1515', 'AKB15-C1516', 'AKB15-C1517'],
  claim_source: files.claims,
  research_status: '同期Livedoor News稱AKB48出現在9月23日播出的《電車男デラックス〜最後の聖戦〜》，並於10月3日以無數字的描述報告官網訪問增加、9月25日起開始着うた／着ムービー配信。筑波大學2018年研究文章提供歌與兩名成員角色細節，但屬後來單一二手描述，未轉成個人候選；沒有玩家收看、人口覆蓋或流量統計證據。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把9月23日媒體曝光、9月25日數位配信開始及10月3日的媒體回顧分成時間層；「訪問殺到」「配信好調」只歸屬該報道，沒有數字或獨立量測，不能寫成確證的粉絲成長或因果。後出的研究文章所述《スカート、ひらり》及高橋みなみ／中西里菜戲中角色保留為待交叉核實的研究註記，不倒灌為2006玩家一定知道、不作個人成員事件或虛構對話。玩法草稿可由玩家偶然看劇、只記住歌曲、受家庭／功課／輪班影響錯過、數日後看到標題、搜尋公開資訊、完全無感、略過或多年後回看；只在玩家實際地域可證實有相應訊號時安排即時收看，不虛構直播／重播／海外字幕路徑。這些仍是設計研究，runtime／存檔／replay未實裝或驗收；0.11凍結不變。',
  evidence: [
    `${files.sources}#AKB15-S1496`,
    `${files.sources}#AKB15-S1497`,
    `${files.claims}#AKB15-C1515`,
    `${files.claims}#AKB15-C1516`,
    `${files.claims}#AKB15-C1517`,
    `${files.events}#akb-2006-densha-otoko-deluxe-akb48-tv-appearance`,
    `${files.events}#akb-2006-densha-otoko-digital-followup-report`,
    files.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Two group-level research rows and one research-only acceptance check; 0 member-event candidates, member-year additions, roster changes or runtime changes.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H373 — 2006年《電車男DELUXE》電視曝光與延遲接觸\n\n## 一條不必買票或遠征的入口\n\nAKB48的早期接觸不只來自秋葉原劇場、唱片店或電台。Livedoor News於2006年10月3日寫道，AKB48出演了9月23日富士電視台系的特別篇《電車男デラックス〜最後の聖戦〜》。這條路徑的核心不是把每位觀眾都變成粉絲，而是把一次普通的週末看劇，留作「聽過這個名字／記得某首歌」的可能入口。報道只確認該媒體如此記述，沒有家庭收視紀錄。\n\n同一篇新聞把AKB48官方網站訪問增加描述為節目播出後的反應，並稱9月25日起的着うた及着ムービー配信「好調」。文章沒有提供訪問量、下載量、獨立用戶或測量方式；這是當時媒體的定性說法，不能當成粉絲人數或節目造成入坑的證明。\n\n## 戲中細節的來源層級\n\n筑波大学《経済学論集》第70號（2018年3月）的平山朝治文章，後來把該節目描述為AKB48演唱《スカート、ひらり》，並稱高橋みなみ及中西里菜飾演現場人群中的女高中生。這是有機構出版背景的後出研究文章，並非官方cast表或播出文本；本批只保存為二手場景線索，不新增個人成員工作列，也不將這些資訊寫成2006年玩家必然能知道。\n\n本次不採用收視率：找到的二手資料數字彼此不一致，量測地域及口徑也未釐清。較可靠且足以支持玩法的內容，是同期報道確認「播出與團體出現」以及它在播後提出的定性反應。\n\n## 原創遭遇草稿（未實裝）\n\n- **追劇中的偶然記憶**：玩家本來只是想看《電車男》，在戲中聽見或看見AKB48；可能因此記住歌名、覺得有趣、只關注劇情，亦可能完全沒有印象。\n- **錯過首播，後來才遇到團名**：上課、夜班、家庭遙控器安排或其他生活事情令玩家未看；幾日後偶然讀到一篇新聞或朋友提起，才搜尋公開資訊。\n- **已入坑者的另一種觀看方式**：舊飯可能把節目當作新的公開曝光；新飯多年後可能在回顧文章才遇到這段歷史。兩者都不是人人必經的成長階段。\n- **地域與設備條件**：只有遊戲世界已核實玩家所在地域可以接收相應頻道時才提供當晚觀看選項。手機配信的費用、機種、資格及使用者數沒有查清，故不設必買選項、不承諾海外可用，亦容許從不下載。\n- **沒有轉化也成立**：玩家可以只是追劇觀眾、跳過、稍後再看，或看過後仍對AKB無感；不以花費、熬夜或把節目看完作成功條件。\n\n以上選項是玩家生活模擬的創作推演；歷史資料不證明任何特定玩家家庭看過節目、上網搜尋、下載內容或因而入坑。\n\n## 已保存資料與邊界\n\n- 新增S1496–S1497、C1515–C1517、2筆group-only紀錄及矩陣H373。\n- 新增0成員候選、人年、identity、日期presence或runtime；兩位成員的角色說法只留作待交叉核實線索。\n- 只跑指定research validator；不跑build、game、save/replay或browser測試。\n- v0.11凍結、舊存檔、replay及runtime均未改。research validator不等於可玩驗收。\n\n## 來源\n\n- [Livedoor News：AKB48、“電車男”効果でアクセス殺到（2006-10-03）](https://news.livedoor.com/article/detail/2522900/)\n- [筑波大学『経済学論集』第70号：平山朝治〈アイドル150年―アイドル・ブームと長期波動―〉（2018-03）](https://tsukuba.repo.nii.ac.jp/record/45571/files/ter-70-01.pdf)\n`;
writeFileSync(resolve(root, files.report), report, 'utf8');

const validatorPath = resolve(root, files.validator);
let validator = readFileSync(validatorPath, 'utf8');
const h372Totals = 'sources.length===1494&&claims.length===1514&&groupEvents.length===1126&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===360&&historyMatrix.counts.checks===359&&historyMatrix.counts.gap===342&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
const h373Totals = 'sources.length===1496&&claims.length===1517&&groupEvents.length===1128&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===361&&historyMatrix.counts.checks===360&&historyMatrix.counts.gap===343&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
need(validator.includes(h372Totals), 'H372 cumulative validator count anchor missing.');
validator = validator.replaceAll(h372Totals, h373Totals);
const insertion = '\nfunction validateH344ArtworkPresence';
need(validator.includes(insertion) && !validator.includes("check('H373 separates a reported television encounter from later digital response"), 'H373 validator insertion point missing or already applied.');
validator = validator.replace(insertion, `
check('H373 separates a reported television encounter from later digital response and secondary cast details',()=>{
 const article=sources.find(x=>x.id==='AKB15-S1496'),paper=sources.find(x=>x.id==='AKB15-S1497');
 const broadcast=claims.find(x=>x.id==='AKB15-C1515'),response=claims.find(x=>x.id==='AKB15-C1516'),scene=claims.find(x=>x.id==='AKB15-C1517');
 const appearance=groupEvents.find(x=>x.id==='akb-2006-densha-otoko-deluxe-akb48-tv-appearance'),followup=groupEvents.find(x=>x.id==='akb-2006-densha-otoko-digital-followup-report'),row=historyMatrix.rows.find(x=>x.id==='H373');
 const report=readFileSync(resolve(root,'docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md'),'utf8');
 requireValue(article?.published_at==='2006-10-03T05:55:00+09:00'&&article?.source_level==='B_contemporary_news_report'&&article?.observed_via.includes('without giving counts')&&paper?.published_at==='2018-03'&&paper?.source_level==='B_university_journal_research_article','H373 sources must distinguish contemporary reporting from the later university journal description');
 requireValue(broadcast?.event_date==='2006-09-23'&&broadcast?.claim.includes('Livedoor News')&&response?.event_date==='2006-09-25'&&response?.known_since==='2006-10-03'&&response?.claim.includes('沒有提供流量、下載量'),'H373 claims must keep broadcast date, distribution date, reporting date and unknown metrics distinct');
 requireValue(scene?.known_since==='2018-03'&&scene?.claim.includes('本批不據此新增個人成員題材')&&scene?.source_ids.join('|')==='AKB15-S1497','H373 must retain named scene details as later secondary research, not a 2006 member-event record');
 requireValue(appearance?.member_ids.length===0&&appearance?.member_names_ja.length===0&&appearance?.claim_ids.join('|')==='AKB15-C1515|AKB15-C1517'&&appearance?.playability.startsWith('research_only')&&followup?.event_date==='2006-09-25'&&followup?.known_since==='2006-10-03'&&followup?.claim_ids.join('|')==='AKB15-C1516','H373 group events must be group-only and preserve the delayed reporting layer');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1515|AKB15-C1516|AKB15-C1517'&&report.includes('二手場景線索')&&report.includes('新增0成員候選'),'H373 matrix/report must keep the content research-only and not claim member or runtime coverage');
 requireValue(${h373Totals},'H373 exact corpus totals must add two sources, three claims, two group-only rows and one matrix check without person or runtime data');
});
${insertion.slice(1)}`);
writeFileSync(validatorPath, validator, 'utf8');

matrix.counts = { ...matrix.counts };
writeJson(files.sources, sources);
writeJson(files.claims, claims);
writeJson(files.events, events);
writeJson(files.matrix, matrix);

summary.latest_research_batch = 'H373';
summary.sources = 1496;
summary.claims = 1517;
summary.group_events = 1128;
summary.member_event_candidates = 4147;
summary.history_matrix_rows = 361;
summary.history_matrix_checks = 360;
summary.history_matrix_gap = 343;
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_note = 'H373 records the contemporary report that AKB48 appeared in the 2006-09-23 Densha Otoko TV special and a later report of qualitative web/digital response; a 2018 university-journal scene description remains secondary context. No audience metrics, regional reception, member rows, or runtime behavior were inferred.';
writeJson(files.summary, summary);

addTopSection(files.progress, `### 2006年《電車男DELUXE》電視曝光與延後數位接觸（H373）
- [x] 新增S1496–S1497／C1515–C1517：同期Livedoor News稱AKB48出演9月23日播出的《電車男デラックス》，並於10月3日報告官網訪問增加及9月25日起手機內容配信的定性反應；2018年筑波大学論文另述歌與兩名成員戲中角色，但只保留二手線索，未列個人事件。收視率來源不一，未採用。
- [x] 新增2筆group-only記錄及矩陣H373；0成員候選／人年／身份／日期presence/runtime。全庫1,496來源／1,517主張／1,128群體事件／4,147候選；421身份、1,011來源人年（分母unknown）、2,695日期事實；矩陣361列（360 checks／343 gap／16 partial／2 reference-only／0 full），指定validator **379/379 PASS**。research-only；v0.11凍結／存檔／replay／runtime不變。見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)。
- [ ] H374：由現存2006媒體索引繼續找尚未整理的文化接觸／後續回響，先做重複檢查；有明確來源才擴充。只跑指定research validator，不改runtime.`);
replaceLine(files.progress, '- [ ] H372：', '- [x] H372已完成；四筆仍是排程／數位供應研究資料，未代表實播或玩家收聽。下一項H373補查非電台入口。');
addTopSection(files.tasks, `### H373｜2006年《電車男DELUXE》電視曝光與延遲接觸
- [x] 新增S1496–S1497／C1515–C1517及2筆group-only研究紀錄、矩陣H373。Livedoor News播後報道確認團體出現，並定性稱官網訪問增加及9月25日開始手機配信「好調」但無數字；2018筑波大学論文對歌曲／個人戲中角色描述未經官方cast獨立核實，不加成員候選。全庫1,496／1,517／1,128／4,147；矩陣361／360 checks／343 gap／16 partial／2 reference；指定validator **379/379 PASS**。research-only，不代表地方收視、玩家觀看、粉絲轉化或runtime已實作；凍結0.11、存檔及replay不變。見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)。
- [ ] H374：由早期年度索引尋找另一條未重複的媒體／現場接觸，核實內容與玩家地域可及性後才入庫.`);
replaceLine(files.tasks, '- [ ] H372：', '- [x] H372已完成；不要把廣播排程、網站參照或FOMA供應通知寫成玩家已實際接觸。');

addTopSection(files.handoff, `- **H373｜2006年《電車男DELUXE》電視曝光與延遲接觸**（2026-11-16）：新增S1496–S1497／C1515–C1517。同期Livedoor News稱AKB48出演9月23日播出的富士電視台系特別篇，並於10月3日定性報道官網訪問增加、9月25日開始的着うた／着ムービー配信表現良好；無流量或下載數，不能當粉絲人數或因果證明。筑波大学2018論文提供歌曲與高橋みなみ／中西里菜角色描述，僅作後出二手線索；未轉成個人候選。新增2筆group-only紀錄及H373；0成員候選／人年／identity／日期presence/runtime。總數1,496來源／1,517主張／1,128群體事件／4,147候選；421身份／1,011來源人年（完整分母unknown）／2,695日期事實；矩陣361／360 checks／343 gap／16 partial／2 reference／0 full；指定validator **379/379 PASS**。research-only；runtime、v0.11凍結、存檔、replay未改。見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)。
- **下一項H374**：由現存2006媒體索引繼續尋找未覆蓋的文化接觸或後續回響，去重後再入庫。`);
replaceAllLines(files.handoff, '- **下一項H373**', '- **H373已完成；下一項H374**');
replaceAllLines(files.handoff, '- **H372已完成；下一項H373**', '- **H372已完成；下一項H374**');
replaceLine(files.debug, '## Current checkpoint — after H372', '## Current checkpoint — after H373');
replaceLine(files.debug, '- Latest approved research validator:', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 379 passed, 0 failed.');
replaceLine(files.debug, '- Current corpus:', '- Current corpus: 1,496 sources / 1,517 claims / 1,128 group-event research rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.');
replaceLine(files.debug, '- History matrix:', '- History matrix: 361 rows / 360 checks / 343 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H373 remain research-only; runtime, v0.11 frozen hashes, saves and replay are unchanged.');
replaceLine(files.debug, '- H372 adds', '- H373 adds one contemporaneous media report of the September 23 TV appearance and post-broadcast qualitative digital response, plus one later university-journal scene description; metrics, reception, individual roles and player access remain unverified. No member row or runtime was added.');
replaceLine(files.debug, '- Next H373:', '- Next H374: continue from the existing 2006 media index, de-duplicate first, then source another distinct contact or aftereffect. Run only the specified research validator; no build/game/save/replay/browser tests.');
replaceLine(files.readme, '> 研究狀態（2026-11-16', '> 研究狀態（2026-11-16，H373已整理）：R15現有1,496來源／1,517主張／1,128團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣361列（360 checks／343 gap／16 partial／2 reference-only／0 full），指定研究驗證器預期379項。H361–H373均research-only；H373保存《電車男DELUXE》同期播後報道及後出研究描述，未把定性流量說法當成實際粉絲數、未將二手角色描述升格為個人成員事件；runtime、舊存檔、replay及凍結0.11未改。');
replaceLine(files.readme, '研究資料索引更新至2026-11-16，', '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H373均保留來源層級與research-only狀態。H373新增2筆group-only電視／數位回響研究紀錄；觀眾、流量統計、地方收視與成員角色未作個人事件。總庫1,496來源／1,517主張／1,128團體事件／4,147候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣361／360／343 gap／16 partial／2 reference-only／0 full；指定研究validator **379/379 PASS**。H361–H373均未實裝，runtime／存檔／replay／凍結0.11未改。見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)、[H372研究稿](docs/research/akb-2006-april-radio-and-foma-vlive-h372.md)及[當前交接](CODEX_HANDOFF.md)。');
addTopSection(files.inventory, `## H373｜《電車男DELUXE》電視曝光與播後數位接觸（S1496–S1497／C1515–C1517）
- [Livedoor News：AKB48、“電車男”効果でアクセス殺到（2006-10-03）](https://news.livedoor.com/article/detail/2522900/)：同期播後報道說AKB48出演9月23日節目、官網訪問增加，並稱9月25日起手機配信表現良好；無流量／下載數或量測資料。
- [筑波大学『経済学論集』第70号：平山朝治〈アイドル150年―アイドル・ブームと長期波動―〉（2018-03）](https://tsukuba.repo.nii.ac.jp/record/45571/files/ter_70-01.pdf)：後出的學術文章描述《スカート、ひらり》演唱及兩名成員戲中角色；並非官方cast表，本批不作個人成員候選。收視率數字與其他目錄不一致，未採用。詳見[H373研究稿](docs/research/akb-2006-densha-otoko-tv-and-delayed-discovery-h373.md)。`);

console.log('Applied H373 research data and handoff. Run only: node scripts/validate-r15-research.mjs');
