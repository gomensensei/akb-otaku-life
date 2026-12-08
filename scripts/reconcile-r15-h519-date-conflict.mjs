import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H519-2026-11-19-date-reconciliation-preapply');
const paths = {
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};

if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const relative of Object.values(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const findOne = (rows, predicate, label) => {
  const matches = rows.filter(predicate);
  if (matches.length !== 1) throw new Error(`${label}: expected one record; found ${matches.length}`);
  return matches[0];
};

const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H519' || summary.h519_date_evidence_facts_added !== 4) throw new Error('H519 is not the current batch; no reconciliation applied.');

const dateStatus = 'One contemporaneous fan diary names this member in a recorded ほねほねワルツ segment reportedly viewed on 2006-11-20; that date predates the official planned late-November window, so chronology is unresolved. Not an official as-run log or continuous membership interval.';
const dateInterpretation = 'One fan-reported viewing date only; it does not establish an actual broadcast/premiere date, year-round activity interval, other viewers, or player exposure.';
const unresolved = 'The diary date predates the official notice’s planned late-November window; the chronology is unresolved.';
const claim = findOne(claims, (row) => row.id === 'AKB15-C2212', 'H519 viewing claim');
claim.claim = '一位粉絲於2006-11-20 11:53發表的日記稱自己看了錄影的「からだであそぼ」，並記述當日見到板野友美、増山加弥乃、小野恵令奈、奥真奈美演出「ほねほねワルツ」。官方公告稱原定11月下旬播出，但這個日記日期（11月20日）早於公告所述預定窗口，前後關係未能調和；公告原頁時間亦未顯示。因此本批只記錄一位觀眾在日記中聲稱的收看日期，不把它當成NHK官方首播日或確定播出日，也不推定收視普遍程度。';
claim.verification_status = `One directly opened contemporaneous viewer note names all four members and a same-day recorded viewing. ${unresolved} No NHK as-run log was found.`;

const event = findOne(events, (row) => row.id === 'akb-2006-honegumi-kodomo-program-fan-documented-appearance', 'H519 2006 group event');
event.verification_status = `Official notice names four members and plans a late-November start; one fan diary dated Nov 20 reports a recorded viewing, earlier than that planned window. The date discrepancy is unresolved; the diary is not an official premiere/as-run log.`;
event.scope_note = 'Use 2006-11-20 only as the date attached to one fan-reported viewing. It predates the official notice’s planned “late November” window; the discrepancy is unresolved and the official post has no visible publication timestamp. Do not generalize the diary or infer any member’s private attitude.';

const tvRows = memberEvents.filter((row) => row.topic_group === 'honegumi_kodomo_program_2006_shared_unit_tv_appearance');
if (tvRows.length !== 4) throw new Error(`H519 2006 shared member rows: expected 4, found ${tvRows.length}`);
for (const row of tvRows) {
  row.verification_status = `The official notice names the four-member unit and plans a late-November start; one contemporary diary reports seeing these members on a recording dated 2006-11-20, earlier than that window. ${unresolved} Not an official as-run log or premiere date.`;
  row.scope_note = 'One shared 2006 unit-TV topic for a source-named member; the 2006-11-20 date belongs to one fan diary and predates the official planned late-November window. This discrepancy remains unresolved and does not imply continuous membership or any player exposure.';
}

const years = coverage.member_years.filter((row) => row.year === 2006 && row.supporting_date_facts?.some((fact) => fact.date_value === '2006-11-20' && fact.source_ids?.includes('AKB15-S2093')));
if (years.length !== 4) throw new Error(`H519 2006 supporting date facts: expected 4, found ${years.length}`);
for (const year of years) {
  const fact = findOne(year.supporting_date_facts, (row) => row.date_value === '2006-11-20' && row.source_ids?.includes('AKB15-S2093'), `${year.name_ja} coverage fact`);
  fact.status = dateStatus;
  fact.interpretation = dateInterpretation;
}
const registerFacts = roster.date_evidence.filter((row) => row.date_value === '2006-11-20' && row.source_ids?.includes('AKB15-S2093'));
if (registerFacts.length !== 4) throw new Error(`H519 register date facts: expected 4, found ${registerFacts.length}`);
for (const fact of registerFacts) {
  fact.status = dateStatus;
  fact.interpretation = dateInterpretation;
}

const matrixRow = findOne(matrix.rows, (row) => row.id === 'H519', 'H519 matrix row');
matrixRow.acceptance_contract = '保留官方公告的四名單位成員、兒童節目預定時段及「11月下旬」，並與一位粉絲日記標示2006-11-20觀看錄影的日期分開；11月20日早於公告所述預定窗口，矛盾未解，不得改寫為NHK官方首播／as-run日期、普遍收看或玩家必然接觸。官方唱片目錄證明2007-02-21 CD，零售目錄記錄2007-04-18 DVD及其商品內容；不宣稱銷量、個別錄音credit、購買或收視。四位成員各新增一個2006共同電視題材及一個2007共同單位商品題材；新增4筆來源受限的2006-11-20日記日期presence，不新增身份／人年。玩家路線只能是research-only假設，可有家庭收看、同學提及、後來借看、錯過或略過；runtime／存檔／replay／凍結v0.11不變。';
matrixRow.research_status = `H519 links a directly opened official unit/schedule announcement and official discography with one contemporary viewer diary and a directly opened retail DVD entry. The diary date 2006-11-20 predates the official planned late-November window; the chronology is unresolved. It remains a one-viewer record, not an NHK-verified broadcast date; player access and all playability are unverified.`;
summary.latest_research_batch_note = 'H519 adds the source-limited ほね組 from AKB48 children’s-program route: an official late-November broadcast announcement, one fan-diary viewing note dated 2006-11-20, the official 2007 CD date, and a retailer-listed 2007 DVD date/content. The diary date predates the official planned window and the chronology remains unresolved. Four members share one topic in each year; 4 single-source date-presence facts are added for 2006-11-20. No official as-run log, audience reach, sales or player access is established; no runtime/save/replay change.';

writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.roster, roster);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({batch:'H519', reconciled:'2006-11-20 fan diary versus planned late-November official window', unresolved:true, updated_member_facts:registerFacts.length, backup}, null, 2));
