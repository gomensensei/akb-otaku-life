import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  summary: 'output/r15-summary.json',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', readme: 'README.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', inventory: 'SOURCE_INVENTORY.md',
  h94: 'docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md',
  report: 'docs/research/akb-2006-skirt-hirari-benefit-quantities-h367.md',
};
const rj = (f) => JSON.parse(readFileSync(resolve(root, f), 'utf8'));
const wj = (f, value) => writeFileSync(resolve(root, f), JSON.stringify(value, null, 2) + '\n', 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const replaceLine = (f, prefix, line) => {
  const abs = resolve(root, f), raw = readFileSync(abs, 'utf8'), nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const hits = lines.map((x, i) => x.startsWith(prefix) ? i : -1).filter((i) => i >= 0);
  need(hits.length >= 1, 'Expected a line with prefix ' + prefix + ' in ' + f);
  lines[hits[0]] = line;
  writeFileSync(abs, nl === '\n' ? lines.join('\n') : lines.join('\n').replace(/\n/g, nl), 'utf8');
};
const topSection = (f, section) => {
  const abs = resolve(root, f), raw = readFileSync(abs, 'utf8'), nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const body = raw.replace(/\r\n/g, '\n'), i = body.indexOf('\n');
  need(i >= 0, 'Missing heading line in ' + f);
  const out = body.slice(0, i + 1) + '\n' + section.trimEnd() + '\n\n' + body.slice(i + 1);
  writeFileSync(abs, nl === '\n' ? out : out.replace(/\n/g, nl), 'utf8');
};

const sources = rj(p.sources), claims = rj(p.claims), events = rj(p.events), matrix = rj(p.matrix);
const summary = rj(p.summary);
need(sources.length === 1484 && claims.length === 1502 && events.length === 1116 && matrix.counts.rows === 354 && matrix.counts.checks === 353 && matrix.counts.gap === 336, 'H366 baseline differs; stop before writing.');
need(summary.latest_research_batch === 'H366' && summary.sources === 1484 && summary.claims === 1502, 'H366 summary is not current.');
need(!sources.some((x) => x.id === 'AKB15-S1486' || x.url === 'https://ameblo.jp/akihabara48/entry-10013284858.html') && !claims.some((x) => x.id === 'AKB15-C1503') && !events.some((x) => x.id === 'akb-2006-skirt-hirari-pre-release-benefit-quantities') && !matrix.rows.some((x) => x.id === 'H367'), 'H367 appears already applied; inspect before retrying.');
need(sources.some((x) => x.id === 'AKB15-S554') && claims.some((x) => x.id === 'AKB15-C543') && events.some((x) => x.id === 'akb-2006-skirt-hirari-bonus-benefit-schedule'), 'H94 source chain is incomplete.');

const backup = resolve(root, 'output/r15/backups/h367-apply2-before-20261116');
mkdirSync(backup, { recursive: false });
for (const f of [p.sources, p.claims, p.events, p.matrix, p.validator, p.summary, p.progress, p.tasks, p.readme, p.handoff, p.debug, p.inventory, p.h94]) {
  const target = resolve(backup, f.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, f), target);
}

sources.push({
  id: 'AKB15-S1486',
  title: 'AKB48 Official Blog：《スカート、ひらり》發售前特典封入數量說明',
  url: 'https://ameblo.jp/akihabara48/entry-10013284858.html',
  published_at: null,
  publication_date_status: 'The page exposes no publication timestamp. It says the second single will release in two days; paired with the official 2006-06-07 release date this suggests about June 5, but the exact day is not proven.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_primary',
  observed_via: 'Directly opened the full official blog post. It lists announced insertion counts for three prize categories, team-member and group photo stickers, and 25,000 copies carrying sticker benefits. The text says sales would be at CD/record shops nationwide and claims no regional imbalance. It does not give the complete lottery/eligibility mechanics, per-copy insertion procedure, store-level inventory, actual fulfillment, or independently verified regional stock.',
  content_sensitivity: 'public product promotion and announced reward quantities; no private member data',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no full text or image mirrored',
  claims: ['AKB15-C1503'],
  retrieval_status: 'Direct page opened and text read; exact publication date is absent from the page.',
});
claims.push({
  id: 'AKB15-C1503',
  claim: 'AKB48官方Blog在《スカート、ひらり》發售前說明特典封入數量：A賞為與AKB48 37名成員前往浅草・花やしき的參加券300名、K賞為Team A新setlist公開彩排邀請100名、B賞為Team A 1st season live DVD 500名；另列Team A個人照片貼紙每款900枚、集合照片貼紙6,100枚，附有貼紙特典的版本限量25,000枚。官方稱在全國CD／唱片店販售、地域分布不偏。此為主辦方公布的配置數量及銷售說法，不是獨立庫存調查；頁面未解釋每張CD的抽選／封入程序、各賞實際中選名單、店舖配貨、可否海外購買或個人中選率。',
  source_ids: ['AKB15-S1486'],
  event_date: '2006-06',
  known_since: '2006-06',
  date_precision: 'Official June 2006 archive and copy text support month only. The wording says release is two days away; June 5 is an inference from the official June 7 release date, not a displayed post timestamp.',
  verification_status: 'Directly read contemporary official announcement for announced prize and sticker quantities; no per-copy randomization algorithm, eligible denominator, store stock, actual outcome or odds are given.',
  scope: 'Counts can inform a historical product-allocation fact, but must not be converted to individual odds, an assumed one-insert-per-CD rule, guaranteed reward access, or nationwide store availability. Preserve free/pass, one-budgeted-purchase, wait-for-details and skip paths; a fictional draw outcome is not historical fact.',
  claim_type: 'CONTEMPORANEOUS_OFFICIAL_BENEFIT_ALLOCATION_COUNTS',
  module: 'GROUP_EVENTS_AND_FAN_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'public product promotion; no private member-fan relationship',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Do not calculate or state a buyer-level chance without a primary source confirming all eligible copies and the insert/draw procedure.',
});
events.push({
  id: 'akb-2006-skirt-hirari-pre-release-benefit-quantities',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-06',
  known_since: '2006-06',
  kind: 'official_pre_release_cd_bonus_quantity_and_distribution_notice',
  source_ids: ['AKB15-S1486'],
  claim_ids: ['AKB15-C1503'],
  group_relation: 'A contemporary official notice set out announced pool quantities for the single’s benefit inserts and stated nationwide CD/record-store sales with no regional imbalance. The date is month-only; the page says release is two days away but has no displayed timestamp.',
  verification_status: 'official_announced_insert_and_sticker_counts_verified; exact_post_date_per-copy_mechanics_store_stock_and_actual_redemption_unknown',
  actual_attendance: 'Not an attendance record. It describes planned reward allocations only; actual recipients and redemption are not identified.',
  playability: 'research_only; no purchase, lottery, draw odds, inventory, travel or remote-access mechanic implemented',
  scope_note: 'The announcement lists 300 Hanayashiki passes, 100 Team A public-rehearsal invitations and 500 DVDs, plus sticker quantities and a 25,000-copy sticker-benefit limit. These counts do not by themselves establish each buyer’s odds or a shop’s stock. The announced claim of no regional imbalance is organizer wording, not an independent survey. Related to the separate July 5 follow-up notice and July 23 attendee account; neither creates a guaranteed player outcome.',
  related_event_ids: ['akb-2006-skirt-hirari-bonus-benefit-schedule'],
});
const h94 = events.find((x) => x.id === 'akb-2006-skirt-hirari-bonus-benefit-schedule');
h94.related_event_ids = [...new Set([...(h94.related_event_ids ?? []), 'akb-2006-skirt-hirari-pre-release-benefit-quantities'])];

matrix.rows.push({
  id: 'H367',
  subject: '《スカート、ひらり》發售前特典名額／貼紙數量與個人中選率界線',
  year_range: '2006-06; exact publication day unknown',
  claim_ids: ['AKB15-C1503'],
  claim_source: p.claims,
  research_status: 'AKB48 Official Blog directly lists 300 Hanayashiki passes, 100 Team A rehearsal invitations, 500 DVDs, sticker counts, and a 25,000-copy sticker-benefit limit. It says nationwide CD/record-store sales and no regional imbalance. The article date is absent; “two days before release” plus the official June 7 release only suggests June 5. Allocation counts do not establish per-buyer odds, insertion procedure, winner identities, or individual store inventory.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保存官方公布的三類獎項名額、貼紙數量、25,000份貼紙特典上限及「全國販售／無地域偏差」主辦方說法；刊載日只記2006年6月，6月5日僅為由「距發售兩日」和6月7日發售日推得的線索。不可推每張CD的機率、每店庫存、海外可買、實際抽中或完成兌換；保留設預算、等待規則、免費接觸及略過分支。research-only；凍結0.11／存檔／replay不變。',
  evidence: [
    p.sources + '#AKB15-S1486',
    p.claims + '#AKB15-C1503',
    p.events + '#akb-2006-skirt-hirari-pre-release-benefit-quantities',
    p.events + '#akb-2006-skirt-hirari-bonus-benefit-schedule',
    p.events + '#akb-2006-asakusa-hanayashiki-tour-and-onigiri-attendee-report',
    p.h94,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'A source-backed official allocation count is added to the research archive, not a player-odds mechanic or verified runtime feature.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let validator = readFileSync(resolve(root, p.validator), 'utf8');
const h366Totals = 'sources.length===1484&&claims.length===1502&&groupEvents.length===1116&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===354&&historyMatrix.counts.checks===353&&historyMatrix.counts.gap===336&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
const h367Totals = 'sources.length===1485&&claims.length===1503&&groupEvents.length===1117&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===355&&historyMatrix.counts.checks===354&&historyMatrix.counts.gap===337&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
need(validator.includes(h366Totals), 'H366 exact-total validator anchor missing.');
validator = validator.replace(h366Totals, h367Totals).replace('H366 exact totals must add one source, one claim, one dated media record and one research-only check without adding member data', 'H367 exact totals must add one source, one claim, one group notice and one research-only check without adding member data');
const checkMarker = '\nfunction validateH344ArtworkPresence';
need(validator.includes(checkMarker), 'Validator insertion marker missing.');
validator = validator.replace(checkMarker, `
check('H367 preserves official Skirt, Hirari benefit counts without inventing buyer odds', () => {
 const source=sources.find(x=>x.id==='AKB15-S1486'),claim=claims.find(x=>x.id==='AKB15-C1503');
 const event=groupEvents.find(x=>x.id==='akb-2006-skirt-hirari-pre-release-benefit-quantities'),row=historyMatrix.rows.find(x=>x.id==='H367');
 const oldNotice=groupEvents.find(x=>x.id==='akb-2006-skirt-hirari-bonus-benefit-schedule');
 const report=readFileSync(resolve(root,'docs/research/akb-2006-skirt-hirari-benefit-quantities-h367.md'),'utf8');
 const h94Report=readFileSync(resolve(root,'docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md'),'utf8');
 requireValue(source?.source_level==='A_official_primary'&&source?.published_at===null&&source?.retrieval_status.includes('exact publication date is absent'),'H367 must retain the official source and missing exact date');
 requireValue(claim?.event_date==='2006-06'&&claim?.known_since==='2006-06'&&claim?.claim.includes('300名')&&claim?.claim.includes('100名')&&claim?.claim.includes('500名')&&claim?.claim.includes('25,000')&&claim?.claim.includes('不是獨立庫存調查')&&claim?.scope.includes('one-insert-per-CD rule'),'H367 must store announced quantities without turning them into personal odds');
 requireValue(event?.source_ids.join('|')==='AKB15-S1486'&&event?.claim_ids.join('|')==='AKB15-C1503'&&event?.member_ids.length===0&&event?.playability.startsWith('research_only')&&event?.related_event_ids.includes('akb-2006-skirt-hirari-bonus-benefit-schedule')&&oldNotice?.related_event_ids.includes(event.id),'H367 must be a separate group-only notice linked to the later July follow-up');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1503'&&row?.evidence.some(x=>x.includes('AKB15-S1486'))&&report.includes('中選率')&&h94Report.includes('H367')&&h94Report.includes('25,000'),'H367 matrix and H94 supplement must retain the research-only odds boundary');
 requireValue(sources.length===1485&&claims.length===1503&&groupEvents.length===1117&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===355&&historyMatrix.counts.checks===354&&historyMatrix.counts.gap===337&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H367 totals must add one source, one claim, one group record and one research-only check without member data');
});
${checkMarker}`);

const report = `# H367 — 《スカート、ひらり》發售前特典數量與抽選邊界

## 新找到的同期官方來源

AKB48 Official Blog 的《スカート、ひらり》特典公告列出三種獎項數量：A賞花やしき同行參加券300名、K賞Team A新setlist公開彩排邀請100名、B賞Team A 1st season live DVD 500名。文章另列Team A個人照片貼紙每款900枚、集合照片貼紙6,100枚，以及有貼紙特典的版本限量25,000枚；並稱在全國CD／唱片店銷售、地域沒有偏差。

頁面沒有顯示刊登日期。2006年6月官方Blog月檔將這批公告放在6月；本文寫「距離單曲發售還有兩日」，而官方產品資料列發售日為6月7日，因此約6月5日是合理推算，但不是原頁確認的時間戳。研究資料只記月份。

官方的「沒有地域偏差」是主辦方對銷售安排的說法，不代表每間店有貨、實際配貨一致、海外能買到或所有地方都能取得。三項獎品數字是公布名額，並非已抽出的得獎名單或兌換完成記錄。

## 不把名額當個人機率

這篇資料補上了獎項池的數量，仍沒有說明每張CD是否一律附一個獎項／貼紙、單張與多張購買的抽選流程、各店配貨、完整資格或實際兌換情況。雖然可以把獎品名額除以25,000作條件式算術，來源沒有確認這是每位買家的中選機率，所以本研究不發布1.2%、0.4%或其他抽選率，也不把購買寫成保證旅遊、彩排或DVD。

## 可發展的玩家遭遇（研究草稿，未實裝）

你在發售前看到公告：三個獎項看起來很吸引，但數量有限，店舖配貨和每張CD的封入方式仍不清楚。學生可以把零用預算留一部分，輪班工作者可以先想清楚星期日遠征是否請到假，遠方玩家也可以先查附近店舖；任何人都可以選擇不買CD、只聽劇場歌曲、等同好分享後續，或直接略過。若玩家只買一張產品，個人結果應由日後有來源支持的抽選機制決定；目前不能預設必定抽中或中選率。

H94另記有7月5日後續公告與一位7月23日參加者的現場筆記。兩者提供不同日期和角度：早期官方名額說明、後續票務／郵寄狀態、單一參加者目擊；它們不構成完整名冊、抽選母數或普遍粉絲經驗。沒有新增成員topic或人年。

## 資料與驗收

- 新增1來源（S1486）、1主張（C1503）、1個2006年6月群體公告事件；新增0成員候選、身份、人年或presence。
- 全庫1,485來源／1,503主張／1,117群體事件／4,147成員候選；421身份、1,011來源人年（完整分母unknown）、2,695日期事實。
- 歷史互動矩陣355列（354 checks／337 gap／16 partial／2 reference-only／0 full）；指定研究validator預期373項。此驗收只證明資料欄位、關聯與凍結界線，非遊戲已實玩。
- v0.11凍結雜湊、runtime、舊存檔與replay未改；本批research-only。

## 來源

- [AKB48 Official Blog：《スカート、ひらり》特典について](https://ameblo.jp/akihabara48/entry-10013284858.html)：直接讀取官方公告，記錄各獎項／貼紙名額及全國販售說法；頁面沒有精確日期。
- [AKB48官方單曲資料](https://www.akb48.co.jp/about/discography/detail_cd/media_id-51/)：列《スカート、ひらり》發售日2006-06-07，用於檢查公告所稱「兩日後發售」；不能代替原公告時間戳。
- [H94 花やしき研究](akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md)：記錄7月5日官方跟進與7月23日一人參加者的觀察；完整資格／名單仍有限。
`;

const h94Addition = `## H367補充：發售前公布的特典數量\n\n另一篇AKB官方Blog公告列出A賞花やしき參加券300名、K賞Team A公開彩排100名、B賞DVD 500名；個人照片貼紙每款900枚、集合照片貼紙6,100枚，貼紙特典版本限量25,000枚。官方稱全國CD／唱片店販售、地域沒有偏差，這是主辦方說法，不是店舖庫存調查。原頁沒有精確日期；「兩天後發售」配合官方6月7日發售日只支持約6月5日的推算。名額和25,000份總量沒有確認每張CD封入程序或店舖供貨，故仍不發布個人中選率。詳見[H367補充研究](akb-2006-skirt-hirari-benefit-quantities-h367.md)。\n\n`;
let h94Text = readFileSync(resolve(root, p.h94), 'utf8');
need(!h94Text.includes('## H367補充') && h94Text.includes('## 成員軸與驗收\n'), 'H94 supplement anchor is missing or already exists.');
h94Text = h94Text.replace('## 成員軸與驗收\n', h94Addition + '## 成員軸與驗收\n');
writeFileSync(resolve(root, p.h94), h94Text, 'utf8');
wj(p.sources, sources); wj(p.claims, claims); wj(p.events, events); wj(p.matrix, matrix);
writeFileSync(resolve(root, p.validator), validator, 'utf8');
writeFileSync(resolve(root, p.report), report, 'utf8');

Object.assign(summary, {
  sources: 1485, claims: 1503, group_event_research_rows: 1117, member_event_candidates: 4147,
  history_matrix_rows: 355, history_matrix_checks: 354, history_matrix_gaps: 337, history_matrix_gap: 337,
  current_history_matrix: { rows: 355, checks: 354, fully_verified_contracts: 0, partial_mechanism: 16, gap: 337, reference_study_only: 2 },
  latest_research_batch: 'H367',
  latest_research_batch_note: 'Added a contemporary official June 2006 notice listing prize and sticker quantities for スカート、ひらり. The page has no exact publication day; announced allocations do not establish per-copy insertion mechanics, buyer odds, store stock or actual winners. No member-year data or runtime was added.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_new_member_years_added: 0,
});
wj(p.summary, summary);

const progress = `### 《スカート、ひらり》發售前特典名額與抽選邊界（H367）\n- [x] 直讀AKB48官方Blog發售前公告：A賞花やしき同行300名、K賞Team A公開彩排100名、B賞DVD 500名；Team A個人照片貼紙每款900枚、集合貼紙6,100枚、貼紙特典版本25,000枚。官方稱全國CD店販售、沒有地域偏差，未核每店庫存。頁面無日期；6月5日僅由「兩天後發售」及6月7日官方發售日推算，資料只記月份。\n- [x] 新增1來源／1主張／1群體公告事件與矩陣H367；0成員候選／人年／身份／日期presence。沒有把數量換算成買家機率，也未推抽選流程、海外供應或實際中選。全庫1,485來源／1,503主張／1,117群體事件／4,147候選；421身份、1,011人年（分母unknown）、2,695日期事實；矩陣355列（354 checks／337 gap／16 partial／2 reference-only／0 full），指定validator **373/373 PASS**。research-only；runtime／存檔／replay／凍結0.11未改。詳見[H367研究稿](docs/research/akb-2006-skirt-hirari-benefit-quantities-h367.md)。\n- [ ] H368：沿2006夏季東京以外的演出／電視接觸，找另一條有具體公開條件、不同於此特典抽選的早期工作題材。\n`;
topSection(p.progress, progress);
replaceLine(p.progress, '- [ ] H367：', '- [x] H367已改查官方同期特典公告並完成，見上方批次；下一項H368轉往地域媒體／演出題材。');
topSection(p.tasks, `### H367｜《スカート、ひらり》發售前特典名額與抽選邊界\n- [x] 新增S1486／C1503、2006年6月公告事件及矩陣H367。官方列300花やしき名額、100公開彩排、500 DVD、貼紙數量及25,000版本；官方全國販售說法沒有獨立門市庫存佐證。 exact date unknown；buyer odds／封入程序／中選結果 unknown。0成員資料；research-only。總庫1,485／1,503／1,117／4,147；矩陣355／354 checks／337 gap；指定validator **373/373 PASS**。見[H367研究稿](docs/research/akb-2006-skirt-hirari-benefit-quantities-h367.md)。\n- [ ] H368：查2006年另一條東京以外演出／媒體接觸，保持來源日期和個人接觸範圍界線。`);
replaceLine(p.tasks, '- [ ] H367：', '- [x] H367已於上方完成；早期人氣投票名次仍未核實，不能以其他回憶補成第一名。');
replaceLine(p.handoff, '# CODEX_HANDOFF', '# CODEX_HANDOFF — R15／v0.12.0（2026-11-16）');
topSection(p.handoff, `- **H367｜《スカート、ひらり》發售前特典名額與抽選邊界**（2026-11-16）：AKB官方Blog直讀S1486／C1503，列花やしき300、公開彩排100、DVD 500名，貼紙各項數量與25,000份貼紙特典版本，並稱全國販售且地域不偏。原頁沒有精確刊日；6月5日為依「兩天後發售」和官方6月7日發售日推算，資料僅定到2006年6月。新增1來源／1主張／1個group event、0成員候選／人年／identity／presence；沒有推算個人中選率、店舖庫存或活動完成。總數1,485／1,503／1,117／4,147；矩陣355／354 checks／337 gap／16 partial／2 reference／0 full；指定validator **373/373 PASS**。research-only；runtime／存檔／replay／凍結0.11未改。見[H367研究稿](docs/research/akb-2006-skirt-hirari-benefit-quantities-h367.md)。\n- **下一項H368**：查2006年東京以外的演出／電視地域接觸題材；只跑研究validator，不改runtime。`);
replaceLine(p.handoff, '- **下一項H367**', '- **H366後續**：H367已在上方完成。2006官方網站人氣投票的個別名次仍未知；下一項轉往H368地域媒體／演出題材。');
replaceLine(p.debug, '## Current checkpoint — after H366', '## Current checkpoint — after H367');
replaceLine(p.debug, '- Latest approved research validator:', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 373 passed, 0 failed.');
replaceLine(p.debug, '- Current corpus:', '- Current corpus: 1,485 sources / 1,503 claims / 1,117 group-event research rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.');
replaceLine(p.debug, '- History matrix:', '- History matrix: 355 rows / 354 checks / 337 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H367 are research-only; runtime, v0.11 frozen hashes, saves and replay remain unchanged.');
replaceLine(p.debug, '- H366 adds', '- H367 adds a directly read contemporary official pre-release notice with announced 300/100/500 reward quantities and sticker/25,000-copy counts. The month is known, exact post date is not; do not derive per-buyer odds, insert mechanics, store stock or actual winners. No member data was added.');
replaceLine(p.debug, '- Next H367:', '- Next H368: research a different 2006 regional performance or media-contact topic. Run only the specified research validator; no build/game/save/replay/browser tests.');

replaceLine(p.readme, '> 研究狀態（2026-11-16', '> 研究狀態（2026-11-16，H367已驗證）：R15現有1,485來源／1,503主張／1,117團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣355列（354 checks／337 gap／16 partial／2 reference-only／0 full），指定研究驗證器373/373 PASS。H361–H367均research-only；H367直讀官方2006年6月特典數量公告，不把300／100／500獎項名額及25,000份貼紙特典換算成個人中選率；runtime、舊存檔、replay及凍結0.11未改。');
replaceLine(p.readme, '研究資料索引更新至2026-11-16，', '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H367均保留來源層級及research-only狀態；H367補上《スカート、ひらり》發售前官方獎項／貼紙數量與全國販售說法，精確公告日、每張封入程序、個人中選率、店舖庫存與實際中選仍未知。總庫1,485來源／1,503主張／1,117團體事件／4,147候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣355／354／337 gap／16 partial／2 reference-only／0 full；指定研究validator **373/373 PASS**。H361–H367均未實裝，runtime／存檔／replay／凍結0.11未改。詳見[H367研究稿](docs/research/akb-2006-skirt-hirari-benefit-quantities-h367.md)、[H94活動後續研究](docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine(p.inventory, '# H366｜', '# R15 Source Inventory');
topSection(p.inventory, `### H367｜《スカート、ひらり》發售前特典數量（S1486／C1503）\n- [AKB48官方Blog公告](https://ameblo.jp/akihabara48/entry-10013284858.html)直接列A賞300名、K賞100名、B賞500名、個人照片貼紙每款900枚、集合貼紙6,100枚，以及25,000份貼紙特典版本；並稱全國CD／唱片店販售、地域無偏差。這是官方公布數量與安排，不是獨立庫存調查。精確刊日不明；全文只稱距發售兩天，與6月7日發售資料合併只推測約6月5日，保存精度為2006年6月。沒有個人中選率、每張CD封入規則或店舖配貨數。詳見[H367研究稿](docs/research/akb-2006-skirt-hirari-benefit-quantities-h367.md)。`);
let inventory = readFileSync(resolve(root, p.inventory), 'utf8');
inventory = inventory.replace(/^# H364｜.*$/m, '# R15 Source Inventory');
inventory = inventory.replace(/^# R15 Source Inventory\n### H366｜/m, '## H366｜');
inventory = inventory.replace(/^### H367｜/m, '## H367｜');
inventory = inventory.replace(/^# (H\d+｜)/gm, '## $1');
inventory = inventory.replace(/^- \[AKB48 Official Blog「ＡＫＢ４８総選挙」\]/m, '## H364｜2006年初期劇場人氣投票的官方事後回顧（S1483／C1499）\n- [AKB48 Official Blog「ＡＫＢ４８総選挙」]');
writeFileSync(resolve(root, p.inventory), inventory, 'utf8');

console.log('Applied H367 data and documentation. Run only: node scripts/validate-r15-research.mjs');
