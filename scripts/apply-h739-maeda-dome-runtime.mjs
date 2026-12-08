import fs from 'node:fs';
import { createHash } from 'node:crypto';

const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s, 'utf8');
const json = (p) => JSON.parse(read(p));
const sha = (s) => createHash('sha256').update(s).digest('hex');
const once = (s, a, b, label) => {
  const i = s.indexOf(a);
  if (i < 0 || s.indexOf(a, i + a.length) >= 0) throw new Error(`Expected one exact match: ${label}`);
  return s.slice(0, i) + b + s.slice(i + a.length);
};
const today = '2026-11-24';
const root = 'data/research/2026-10-25-akb-milestones/';
const output = 'output/h739';
const newMomentId = 'akb-2012-maeda-election-decline-video-report';
const graduationId = 'akb-maeda-graduation-announcement-2012-03-25';
const correctedElectionId = 'akb-maeda-declines-4th-election-candidacy-2012-04-04';
const oldElectionId = 'akb-maeda-declines-4th-election-candidacy-2012-03-25';
const domeId = 'akb-2012-tokyo-dome-opening-recap';
const responseIds = ['maeda-march-read','maeda-march-save','maeda-election-read','maeda-election-reflect','dome-1830m-read','dome-first-contact-save'];
const sourceIds = ['AKB15-S2321','AKB15-S2322'];
const claimIds = ['AKB15-C2317','AKB15-C2318'];

if (json('package.json').version !== '0.88.0' || !read('src/sim/engine.ts').includes("ENGINE_VERSION = 'growth-0.88.0'")) throw new Error('H739 expects active growth-0.88 baseline.');
if (fs.existsSync(`${output}/runtime-vertical-slice-h739.json`)) throw new Error('H739 output already exists; refusing to overwrite.');
const sources = json(root + 'sources.json');
const claims = json(root + 'claims.json');
const events = json(root + 'events.json');
const memberEvents = json(root + 'member-events.json');
if (sources.some((x) => sourceIds.includes(x.id)) || claims.some((x) => claimIds.includes(x.id)) || events.some((x) => x.id === graduationId || x.id === correctedElectionId)) throw new Error('H739 research records already exist.');
if (!events.some((x) => x.id === oldElectionId) || !claims.some((x) => x.id === 'AKB15-C76') || !sources.some((x) => x.id === 'AKB15-S66')) throw new Error('Expected H589 chronology records are missing.');

const backupPaths = [
  'package.json','package-lock.json','src/sim/engine.ts','src/sim/save.ts','src/sim/akb-life.ts',
  'src/world/akb-moments-v77.ts','data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json','data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'data/research/2026-10-25-akb-milestones/akb-2012-runtime-slice-h589.json',
  'config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json',
  'README.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md',
  'docs/research/akb-2012-runtime-slice-h589.md'
];
const backupDir = `${output}/prewrite-2026-11-24`;
fs.mkdirSync(backupDir, { recursive: true });
const backup = { id: 'H739-prewrite-backup', date: today, files: [] };
for (const p of backupPaths) {
  const value = read(p);
  const saved = `${backupDir}/${p.replaceAll('/', '__')}`;
  write(saved, value);
  backup.files.push({ path: p, backup: saved, sha256: sha(value) });
}
write(`${backupDir}/manifest.json`, JSON.stringify(backup, null, 2) + '\n');

let engine = read('src/sim/engine.ts');
let life = read('src/sim/akb-life.ts');
let save = read('src/sim/save.ts');
if (!life.includes("from '../world/akb-moments-v77';") || life.includes(newMomentId)) throw new Error('Unexpected life / moment baseline.');
const oldAliases = [...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map((m) => m[1]);
if (oldAliases.length !== 75 || oldAliases.at(-1) !== 'PREVIOUS_SEVENTY_FIFTH_ENGINE_VERSION') throw new Error(`Unexpected .88 alias chain (${oldAliases.length}).`);

if (!fs.existsSync(`${output}/frozen-v88-sha256.json`)) {
  write('src/sim/akb-life-v88.ts', life);
  write('src/sim/engine-v88.ts', engine.replace("from './akb-life';", "from './akb-life-v88';"));
  write(`${output}/frozen-v88-sha256.json`, JSON.stringify({ id: 'H739-frozen-growth-0.88', date: today, engine_version: 'growth-0.88.0', files: Object.fromEntries(['src/sim/engine-v88.ts','src/sim/akb-life-v88.ts'].map((p) => [p, sha(read(p))])), note: 'Frozen before H739 .89 runtime changes; SHA-only, not execution or save-compatibility evidence.' }, null, 2) + '\n');
}

// Keep the legacy H589 rows for audit, while marking the misdated election entry superseded.
const oldEvent = events.find((x) => x.id === oldElectionId);
oldEvent.verification_status = 'superseded_date_conflict; the archived official page displays 2012-03-25 but its live body is 404 and its edit history is unavailable; contemporaneous reporting dates the public withdrawal statement to 2012-04-04.';
oldEvent.playability = 'research_only; superseded by the corrected 2012-04-04 public statement record.';
oldEvent.superseded_by_event_id = correctedElectionId;
oldEvent.scope_note += ' H739 preserves this legacy row for audit only; it is not the current event date.';
events.push({ id: graduationId, generation: 1, member_ids: ['akb-person:6df6b6046973'], member_names_ja: ['前田敦子'], event_date: '2012-03-25', known_since: '2012-03-25', kind: 'public_graduation_announcement_at_saitama_super_arena_final_day', source_ids: ['AKB15-S2321'], claim_ids: ['AKB15-C2317'], verification_status: 'verified_contemporaneous_ORICON_report; announcement date distinct from effective graduation date', actual_attendance: 'not_assumed', playability: 'research_only; no player attendance or member response inferred.', scope_note: 'ORICON dates the public graduation announcement to the final performance of the Saitama Super Arena three-day concert. It does not establish the player was there; later departure date is separate.' });
events.push({ id: correctedElectionId, generation: 1, member_ids: ['akb-person:6df6b6046973'], member_names_ja: ['前田敦子'], event_date: '2012-04-04', known_since: '2012-04-04', kind: 'public_announcement_declining_fourth_senbatsu_election', source_ids: ['AKB15-S2322'], claim_ids: ['AKB15-C2318'], verification_status: 'verified_contemporaneous_CinemaToday_report_of_official_video; the 2012-03-25 official page index date cannot establish when its current text was added', actual_attendance: 'not_applicable', playability: 'research_only; no ballot purchase, voting, viewing or private motive is inferred.', scope_note: 'The same-day report dates her public non-participation statement to April 4. Keep this distinct from the March 25 graduation announcement and do not infer a private motive.' });

const sourcesNew = [
  { id: 'AKB15-S2321', title: 'ORICON同期報道：前田敦子在埼玉スーパーアリーナ最終日宣布卒業', url: 'https://www.oricon.co.jp/news/2009056/full/', published_at: '2012-03-25', publication_date_status: 'Direct page displays 2012-03-25 20:16.', retrieved_at: today, source_level: 'B_contemporaneous_national_news_report_directly_reopened', retrieval_status: 'directly_reopened_2026-11-24', observed_via: 'Directly reopened. ORICON reports that 前田敦子 announced her graduation after the final segment of the Saitama Super Arena three-day concert on March 25; it says the effective departure date had not yet been decided. The article does not establish player attendance or universal reaction.', content_sensitivity: 'Public career announcement; no private motive inferred.', rights_status: 'Metadata and concise paraphrase only; no article text, images, audio, video or lyrics copied.', claims: ['AKB15-C2317'] },
  { id: 'AKB15-S2322', title: 'CinemaToday同期報道：前田敦子が第4回選抜総選挙の辞退を公表', url: 'https://www.cinematoday.jp/news/N0040938', published_at: '2012-04-04', publication_date_status: 'Direct page displays 2012-04-04 15:11.', retrieved_at: today, source_level: 'B_contemporaneous_news_report_directly_reopened', retrieval_status: 'directly_reopened_2026-11-24', observed_via: 'Directly reopened. CinemaToday reports that on April 4 Maeda publicly declined to participate in the fourth senbatsu election, and says her comment video was released at 15:00 on her Google+ page and the AKB48 official YouTube channel. It also reports that the graduation date was still under discussion. The article is a contemporaneous report, not an independently archived video transcript.', content_sensitivity: 'Public election-cycle statement; no additional private motive inferred.', rights_status: 'Metadata and concise paraphrase only; no article text, images, audio, video or lyrics copied.', claims: ['AKB15-C2318'] }
];
sources.push(...sourcesNew);
const oldSource = sources.find((x) => x.id === 'AKB15-S66');
oldSource.retrieval_status = 'current_live_page_404; historical indexed text and publication/edit timestamp unavailable';
oldSource.last_retrieval_attempt_at = today;
oldSource.observed_via += ' H739 retried the page and received HTTP 404. The search index still shows the page dated 2012-03-25 and includes the candidacy-decline line, but the live body/edit history is unavailable; that index date is not used as proof of when that line first became public.';
for (const id of ['AKB15-S646','AKB15-S647']) sources.find((x) => x.id === id).retrieved_at = today;

const c76 = claims.find((x) => x.id === 'AKB15-C76');
c76.verification_status = 'superseded_by_AKB15-C2318; the original displayed 2012-03-25 date is not reliable for the candidacy-decline text because S66 is no longer retrievable and its edit history is unknown.';
c76.superseded_by_claim_id = 'AKB15-C2318';
claims.push({ id: 'AKB15-C2317', claim: 'ORICONの2012-03-25同期報道は、さいたまスーパーアリーナ三日公演最終日の終演後に前田敦子がAKB48卒業を発表したと記録する。具体的な卒業時期は未定であり、発表日と卒業効力日は別である。', source_ids: ['AKB15-S2321'], event_date: '2012-03-25', known_since: '2012-03-25', date_precision: 'same-day contemporaneous news report', verification_status: 'verified_contemporaneous_ORICON_report', scope: 'Public graduation announcement only. Do not infer player attendance or treat the announcement date as the effective departure date.' });
claims.push({ id: 'AKB15-C2318', claim: 'CinemaTodayの2012-04-04同期報道によれば、前田敦子は同日、公式YouTube／Google+で第4回選抜総選挙への不参加を公表した。報道は卒業日程がなお協議中とする。公式ニュース頁の表示日は3月25日だが現行本文を再取得できず、本文の掲載・更新日不明のため不参加発表の可知日は4月4日とする。', source_ids: ['AKB15-S2322'], event_date: '2012-04-04', known_since: '2012-04-04', date_precision: 'same-day contemporaneous report; official archived page publication/edit history unavailable', verification_status: 'verified_contemporaneous_report_with_official_video_attribution; official-page date conflict explicitly retained', scope: 'Separate April 4 public election statement from March 25 graduation announcement; do not infer a private motive or player video access.' });

const electionMember = memberEvents.find((x) => x.id === 'akb15-member-maeda-election-decline-2012');
if (!electionMember || electionMember.event_date !== '2012-03-25') throw new Error('Expected Maeda member-year source row is missing or changed.');
electionMember.event_date = '2012-04-04';
electionMember.known_since = '2012-04-04';
electionMember.related_event_id = correctedElectionId;
electionMember.source_ids = ['AKB15-S2322'];
electionMember.claim_ids = ['AKB15-C2318'];
electionMember.verification_status = 'verified_contemporaneous_CinemaToday_report_of_official_video; supersedes undated-current-text reading of S66';
electionMember.date_precision = 'same-day contemporary report 2012-04-04';
electionMember.scope_note = 'This is the public election-cycle decision dated April 4, not the March 25 graduation announcement. No motive, vote, attendance or player viewing is inferred.';
memberEvents.push({ id: 'akb15-member-maeda-graduation-announcement-2012', generation: 1, member_id: 'akb-person:6df6b6046973', member_name_ja: '前田敦子', event_date: '2012-03-25', known_since: '2012-03-25', kind: 'public_graduation_announcement', topic_group: '2012_maeda_graduation_announcement', related_event_id: graduationId, source_ids: ['AKB15-S2321'], claim_ids: ['AKB15-C2317'], verification_status: 'verified_contemporaneous_ORICON_report; announcement is distinct from effective departure', content_sensitivity: 'public_career_announcement', member_year_counted: true, research_target_tier: 'historical_kami8_priority_8_topics', playability: 'research_only; player attendance and private member response are not assumed', date_precision: 'same-day contemporaneous report', scope_note: 'One personal public career-announcement topic for 前田敦子; the announcement date is not the effective graduation date and is not proof that a player attended.' });

const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const coverage = json(coveragePath);
const maedaYear = coverage.member_years.find((x) => x.id === 'akb-person:6df6b6046973@2012');
if (!maedaYear || maedaYear.counted_topic_count !== 6) throw new Error('Unexpected Maeda 2012 coverage baseline.');
maedaYear.counted_topic_count++;
maedaYear.counted_topic_ids.push('2012_maeda_graduation_announcement');
maedaYear.supporting_date_facts.push({ fact_type: 'source_linked_lifecycle_topic_date', date_value: '2012-03-25', source_ids: ['AKB15-S2321'], status: 'verified_public_graduation_announcement; not an effective departure date', interpretation: 'A dated public career topic for a member-year already supported by separate interval evidence; not a continuous membership or departure-date record.' });
coverage.updated_at = today;
coverage.counts.source_member_event_candidate_rows++;

// Correct the canonical H589 claim/moments without rewriting its historic batch snapshot.
const h589 = json(root + 'akb-2012-runtime-slice-h589.json');
h589.h739_chronology_correction = { applied_at: today, supersedes_legacy_combined_card: true, correction: 'H589 combined the March 25 graduation announcement with a 4th-election decline based on an official page whose visible archive date is March 25. The page now returns 404 and edit history is unavailable. Directly opened same-day reporting dates the public decline statement to April 4. Current runtime separates March 25 graduation, April 4 election statement, and August 24 performance / August 25 recap.', sources: sourceIds, claims: claimIds, events: [graduationId, correctedElectionId], runtime_moment_added: newMomentId, effective_graduation_date_stays_separate: true };

write(root + 'sources.json', JSON.stringify(sources, null, 2) + '\n');
write(root + 'claims.json', JSON.stringify(claims, null, 2) + '\n');
write(root + 'events.json', JSON.stringify(events, null, 2) + '\n');
write(root + 'member-events.json', JSON.stringify(memberEvents, null, 2) + '\n');
write(coveragePath, JSON.stringify(coverage, null, 2) + '\n');
write(root + 'akb-2012-runtime-slice-h589.json', JSON.stringify(h589, null, 2) + '\n');

const momentSource = `import {AKB_MOMENTS as V77} from './akb-moments-v77';
import type {AkbMoment} from './akb-moments-v12';
export * from './akb-moments-v77';
const MAEDA_ANNOUNCEMENT='akb-2012-maeda-graduation-announcement-and-election-decline';
const MAEDA_DOME_RECAP='${domeId}';
export const MAEDA_ELECTION_DECLINE='${newMomentId}';
const correctedMarchAndDome=V77.map((moment):AkbMoment=>{
 if(moment.id===MAEDA_ANNOUNCEMENT)return {...moment,title:'さいたまスーパーアリーナ最終日：前田敦子が卒業を発表',text:'ORICON於2012年3月25日報道，前田敦子在さいたまスーパーアリーナ三日演出的最終日、全部演目結束後宣布從AKB48卒業；當時具體離隊日期尚未決定。這是公開公告，不證明你在場；總選舉不參選的公開表態另在4月4日。',sources:['AKB15-S2321']};
 if(moment.id===MAEDA_DOME_RECAP)return {...moment,text:'初日翌日的AKB48官方回顧與日刊スポーツ報道記錄，8月24日東京ドーム演出以「PARTYが始まるよ」開場，並以劇場到巨蛋的1830米回顧長路。官方回顧於8月25日刊出，這是事後閱讀入口；不代表你親自到場或每位觀眾都抱有相同感受。',sources:['AKB15-S646','AKB15-S647']};
 return moment;
});
export const MAEDA_DOME_CHRONOLOGY_MOMENTS:AkbMoment[]=[{id:MAEDA_ELECTION_DECLINE,kind:'election',available:'2012-04-04',date:'2012-04-04',publiclyKnownFrom:'2012-04-04',title:'前田敦子公開宣布不參加第4回選拔總選舉',text:'CinemaToday於4月4日報道，前田敦子透過本人Google+及AKB48官方YouTube公開表示不參加6月舉行的第4回選拔總選舉；報道並稱具體畢業日程仍在協議。3月25日的畢業公告與今天的選舉決定是兩個日期。讀到這篇報道只是一段可選的媒體接觸，不證明你當年看過官方影片或知道她的私人動機。',sources:['AKB15-S2322'],mode:'news',exposureChance:0.2,memberIds:['akb-person:6df6b6046973']}];
export const AKB_MOMENTS:AkbMoment[]=[...correctedMarchAndDome,...MAEDA_DOME_CHRONOLOGY_MOMENTS];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
`;
write('src/world/akb-moments-v78.ts', momentSource);

const aliases = [...oldAliases.slice(1), 'PREVIOUS_SEVENTY_SIXTH_ENGINE_VERSION'];
for (const name of oldAliases) {
  engine = engine.replace(new RegExp(`\\b${name}\\b`, 'g'), `__H739_${name}__`);
  save = save.replace(new RegExp(`\\b${name}\\b`, 'g'), `__H739_${name}__`);
}
for (let i = 0; i < oldAliases.length; i++) {
  engine = engine.replaceAll(`__H739_${oldAliases[i]}__`, aliases[i]);
  save = save.replaceAll(`__H739_${oldAliases[i]}__`, aliases[i]);
}
save = save.replace('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION');
save = once(save, 'engine:z.enum([ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'engine:z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'save schema alias');
save = once(save, '${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}', '${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}', 'save error version list');
engine = once(engine, "export const ENGINE_VERSION = 'growth-0.88.0';", "export const ENGINE_VERSION = 'growth-0.89.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.88.0';", 'engine version bump');
engine = once(engine, "import * as v87 from './engine-v87';", "import * as v87 from './engine-v87';\nimport * as v88 from './engine-v88';", 'frozen .88 import');
for (const [before, after, label] of [
  ['if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.create(config);','if(version===PREVIOUS_ENGINE_VERSION)return v88.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.create(config);','create route'],
  ['if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.resources(s as v87.State);','if(s.version===PREVIOUS_ENGINE_VERSION)return v88.resources(s as v88.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.resources(s as v87.State);','resources route'],
  ['if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.choiceReason(s as v87.State,c as v87.Choice);','if(s.version===PREVIOUS_ENGINE_VERSION)return v88.choiceReason(s as v88.State,c as v88.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.choiceReason(s as v87.State,c as v87.Choice);','choice route'],
  ['if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.command(session as v87.Session,input as v87.Command);','if(session.state.version===PREVIOUS_ENGINE_VERSION)return v88.command(session as v88.Session,input as v88.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v87.command(session as v87.Session,input as v87.Command);','command route']
]) engine = once(engine, before, after, label);
for (const p of ['package.json','package-lock.json']) {
  const value = json(p);
  if (value.version !== '0.88.0') throw new Error(`${p} version is not .88.0.`);
  value.version = '0.89.0';
  if (value.packages?.['']) value.packages[''].version = '0.89.0';
  write(p, JSON.stringify(value, null, 2) + '\n');
}
save = save.replace('ENGINE_VERSION = \'growth-0.88.0\'', 'ENGINE_VERSION = \'growth-0.89.0\'');
life = once(life, "from '../world/akb-moments-v77';", "from '../world/akb-moments-v78';", 'life moment import');
life = once(life, "|'french-kiss-unit-read'", "|'maeda-march-read'|'maeda-march-save'|'maeda-election-read'|'maeda-election-reflect'|'dome-1830m-read'|'dome-first-contact-save'|'french-kiss-unit-read'", 'typed response ids');
life = once(life, 'const FRENCH_KISS_RESPONSES=new Set(', `const MAEDA_ANNOUNCEMENT='akb-2012-maeda-graduation-announcement-and-election-decline',MAEDA_ELECTION_DECLINE='${newMomentId}',MAEDA_DOME_RECAP='${domeId}';
const MAEDA_DOME_RESPONSES=new Set(${JSON.stringify(responseIds)});
const FRENCH_KISS_RESPONSES=new Set(`, 'Maeda response set');
life = once(life, 'const animeExpoLifeCue=(s:State)=>{', `const maedaDomeLifeCue=(s:State)=>{const schedule=age(s)<18?'你當時仍在學；先讀新聞或留待課後，不必守候官方影片':s.workplace?.schedule==='rotating'?'輪班者可等休息時讀報，不預設能調班或即時收看':s.job?'你可以按工時、家庭照顧和收入選擇免費閱讀或略過':'可按家庭、學業和生活階段決定何時接觸這段歷史';const place=s.residence.country==='JP'?'地點只影響這個模擬玩家的媒體接觸；居於日本亦不保證看到官方影片或能赴東京':'海外玩家的當年YouTube／Google+可達性未經證實，卡片只模擬一條個人新聞閱讀路徑';return schedule+'；'+place+'。所有選項不花遊戲金錢、不代表到場、觀看或成員私人回應。'};
const animeExpoLifeCue=(s:State)=>{`, 'Maeda / Dome life cue');

const choiceBlock = `  const maedaDomeChoices=m.id===MAEDA_ANNOUNCEMENT?[
    o('akb-maeda-march-read','讀3月25日的畢業公告','花1小時讀同日報道：前田敦子在さいたまスーパーアリーナ最終日宣布畢業，離隊日期當時未定。選讀報道不代表你在現場。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-march-read'},0,1),
    o('akb-maeda-march-save','只保存公告日，先不推測後續','花1小時把3月25日記成「公開宣布日」，把正式離隊日留作未知。你可以只保存日期，也可以不追這條消息。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-march-save'},0,1),
  ]:m.id===MAEDA_ELECTION_DECLINE?[
    o('akb-maeda-election-read','讀4月4日的總選舉消息','花1小時了解她公開表示不參加第4回選拔總選舉；把今天的表態與3月25日畢業公告分開記錄，不替她補寫私人原因。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-election-read'},0,1),
    o('akb-maeda-election-reflect','保存「兩個日期、兩種決定」','花1小時整理3月公告與4月表態的先後；若你沒有先讀過3月那篇，今天也可以成為首次認識這段事件的入口。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-election-reflect'},0,1),
  ]:m.id===MAEDA_DOME_RECAP?[
    o('akb-dome-1830m-read','讀東京巨蛋首日的劇場回聲','花2小時讀官方回顧與同期報道：8月24日首曲是「PARTYが始まるよ」，翌日官方以劇場與巨蛋作對照。約48,000是報道數字，不是你的人生獎勵或到場紀錄。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'dome-1830m-read'},0,2),
    o('akb-dome-first-contact-save','把這篇回顧記作自己的初次接觸','花1小時保存你今天讀到的東京巨蛋故事；即使錯過3月與4月消息，也不用補造早期粉絲記憶。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'dome-first-contact-save'},0,1),
  ]:[];
`;
life = once(life, '  const frenchKissChoices=', choiceBlock + '  const frenchKissChoices=', 'Maeda and Dome choices');
life = once(life, '    ...frenchKissChoices,', '    ...maedaDomeChoices,\n    ...frenchKissChoices,', 'choice list include');
life = once(life, '  const frenchKissPrior=', `  const maedaDomePrior=m.id===MAEDA_ELECTION_DECLINE?s.akb!.memories.some(x=>x.id===MAEDA_ANNOUNCEMENT&&MAEDA_DOME_RESPONSES.has(x.response)):m.id===MAEDA_DOME_RECAP?s.akb!.memories.some(x=>(x.id===MAEDA_ANNOUNCEMENT||x.id===MAEDA_ELECTION_DECLINE)&&MAEDA_DOME_RESPONSES.has(x.response)):false;
  const maedaDomeCallback=m.id===MAEDA_ANNOUNCEMENT?' 新飯可以由3月25日公開公告開始':m.id===MAEDA_ELECTION_DECLINE?(maedaDomePrior?'你曾記下3月25日的公告；4月4日是後來公開的選舉決定。':'若你到4月4日才接觸這段消息，可由今天開始，不補造3月記憶。'):m.id===MAEDA_DOME_RECAP?(maedaDomePrior?'你曾保存春天的公告或退選消息；這是8月的演出及翌日回顧，個人記憶可以接連起來。':'你可以在巨蛋首日後才第一次認識這段故事；沒有追過前面消息也完全成立。'):'';
  const frenchKissPrior=`, 'Maeda / Dome delayed callback');
life = once(life, "const newsText=m.text+(m.quote?' '+m.quote:'')+(frenchKissCallback?", "const newsText=m.text+(m.quote?' '+m.quote:'')+(maedaDomeCallback?' '+maedaDomeCallback:'')+(frenchKissCallback?", 'news text callback');
life = once(life, '||FRENCH_KISS_RESPONSES.has(e.response)||ANIME_EXPO_RESPONSES.has(e.response)', '||MAEDA_DOME_RESPONSES.has(e.response)||FRENCH_KISS_RESPONSES.has(e.response)||ANIME_EXPO_RESPONSES.has(e.response)', 'interest accounting');
const handler = `    if(MAEDA_DOME_RESPONSES.has(e.response)&&(e.id===MAEDA_ANNOUNCEMENT||e.id===MAEDA_ELECTION_DECLINE||e.id===MAEDA_DOME_RECAP)){
      const prior=a.memories.some(x=>(x.id===MAEDA_ANNOUNCEMENT||x.id===MAEDA_ELECTION_DECLINE)&&MAEDA_DOME_RESPONSES.has(x.response));
      const detail=e.id===MAEDA_ANNOUNCEMENT?'你讀到3月25日的畢業公告':e.id===MAEDA_ELECTION_DECLINE?'你讀到4月4日公開不參選的同期報道':'你在翌日官方回顧／同期報道中讀到東京ドーム首曲與「1830m」長路';
      const bridge=e.id===MAEDA_DOME_RECAP?(prior?'你把自己先前保存的消息與8月回顧接起來。':'你從8月回顧第一次認識這段歷史，沒有虛構早年的追星經歷。'):e.id===MAEDA_ELECTION_DECLINE?(prior?'你把4月4日的決定和自己曾讀到的3月公告分開記下。':'這可以成為你第一次接觸前田敦子這段2012故事的入口。'):'你只記錄公開公告，不推定已到場或知道成員未公開的想法。';
      note(s,detail+'。'+bridge+'新聞接觸是玩家分支；海外可達性、觀看、抽票、出席及私人回應均不作推定。','neutral',['S2321/C2317：2012-03-25 ORICON畢業公告報道；S2322/C2318：2012-04-04同期不參選報道；S646/C642與S647/C642：8月24日演出及翌日回顧；玩家時間線為虛構。'],m.sources);return null;
    }
`;
life = once(life, '    if(FRENCH_KISS_RESPONSES.has(e.response)', handler + '    if(FRENCH_KISS_RESPONSES.has(e.response)', 'event response handler');
const memory = `  const maedaDomeMemoryText=MAEDA_DOME_RESPONSES.has(echo.response)&&(echo.id===MAEDA_ANNOUNCEMENT||echo.id===MAEDA_ELECTION_DECLINE||echo.id===MAEDA_DOME_RECAP)?'你在'+echo.observed+'閱讀／保存了前田敦子公告或東京ドーム回顧；這只記錄自己的媒體時間線，不代表到場、觀看影片或成員認得你。':null;
  const frenchKissMemoryText=`;
life = once(life, '  const frenchKissMemoryText=', memory, 'echo memory');
life = once(life, 'frenchKissMemoryText??animeExpoMemoryText??', 'maedaDomeMemoryText??frenchKissMemoryText??animeExpoMemoryText??', 'echo renderer');

write('src/sim/engine.ts', engine);
write('src/sim/save.ts', save);
write('src/sim/akb-life.ts', life);

const playable = json('config/qa/playable-slice-matrix.json');
if (playable.engine_version !== 'growth-0.88.0' || playable.features.length !== 155) throw new Error('Unexpected H738 playable matrix baseline.');
playable.engine_version = 'growth-0.89.0';
const criteria = [
  'Freeze the .88 engine and life files before editing and record their SHA hashes.',
  'Activate .89 while preserving the .88 dispatcher and schema-1 version aliases.',
  'Correct the active March 25 Maeda card to cover the graduation announcement only.',
  'Separate the April 4 public election-withdrawal statement into its own dated encounter.',
  'Keep the official election page publication/edit-date ambiguity explicit because the live page returns 404.',
  'Use the directly reopened same-day ORICON and CinemaToday reports for the two distinct dates.',
  'Keep the Tokyo Dome performance on August 24 and its next-day official/newspaper reporting on August 25.',
  'Preserve 「PARTYが始まるよ」 and the 1,830m retrospective without turning attendance estimates into rewards.',
  'Connect March, April and August only through memories the player actually selected.',
  'Let a player first encounter the story in March, April or August without invented prior fandom.',
  'Provide student, rotating-shift, employed/caregiving and regional-access cues.',
  'Do not assume overseas access to the 2012 Google+ or YouTube video.',
  'All six reactions cost zero game currency; time costs are explicit and the generic skip remains available.',
  'Add a source-backed graduation-announcement member topic without treating it as the effective departure date.',
  'Update the 2012 Maeda member-year count and leave her eight-topic assigned target shortfall visible.',
  'Reuse Dome sources and claims; add no unsourced cast, attendance, ballot purchase or member dialogue.',
  'Keep central event rows research-only and the interaction matrix partial, not runtime-verified.',
  'Keep v0.11, replay format and save schema 1 unchanged.',
  'Do not claim compile, runtime, save-load or replay success without those checks.'
];
playable.features.push({ id: 'H739-2012-maeda-to-tokyo-dome-chronology-and-entry-path', title: '2012年前田敦子公告至東京巨蛋回顧：日期分層、新飯入口與生活排程', status: 'runtime_code_wired_unverified', scope: 'Three dated contact points distinguish the March graduation announcement, April election statement and August next-day Dome recap. Choices are free; remembered callbacks require an actual earlier player choice.', acceptance: criteria.map((criterion, i) => ({ id: `H739-${String.fromCharCode(65 + i)}`, criterion, evidence: 'src/world/akb-moments-v78.ts; src/sim/akb-life.ts; data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h739.json', implemented: true, runtime_verified: false })), runtime_verified: false });
write('config/qa/playable-slice-matrix.json', JSON.stringify(playable, null, 2) + '\n');

const history = json('config/qa/history-interaction-matrix.json');
if (history.runtime !== 'growth-0.88.0' || history.rows.length !== 593) throw new Error('Unexpected H738 history matrix baseline.');
history.runtime = 'growth-0.89.0';
history.date = today;
history.rows.push({ id: 'H739', subject: '2012前田敦子公告、總選舉表態日期更正及東京ドーム翌日回顧', year_range: '2012-03-25/2012-08-25', claim_ids: claimIds, claim_source: root + 'claims.json', research_status: '直接重開2012-03-25 ORICON及2012-04-04 CinemaToday同期報道；官方總選舉頁現時404，保留索引日期／本文修訂時間不明的證據界線；官方及同期報道重開2012-08-25東京ドーム回顧。', runtime_status: 'partial_mechanism', runtime_verified: false, partial_mechanism_verified: false, tested_engine: 'growth-0.89.0 code-wired; static source/matrix inspection only', acceptance_contract: '將3月25日畢業公告與4月4日不參選公開表態分日呈現，8月24日演出及8月25日回顧維持事後路徑；連續回響只看玩家實際記憶；新飯可在任一日期開始；提供免費閱讀、保存、延期／略過、學生與輪班生活、照顧責任及地域限制。日期修正不推測私人動機，不把公告日當有效畢業日。中央事件research-only；member-year只新增一項有來源的畢業公告topic。', evidence: [...sourceIds, ...claimIds, 'AKB15-S646','AKB15-S647', graduationId, correctedElectionId, oldElectionId, newMomentId, 'src/sim/engine-v88.ts','src/sim/akb-life-v88.ts','src/sim/akb-life.ts'] });
history.counts.rows++;
history.counts.checks++;
history.counts.partial_mechanism++;
write('config/qa/history-interaction-matrix.json', JSON.stringify(history, null, 2) + '\n');

const manifest = { id: 'H739', date: today, status: 'runtime_code_wired_unverified', runtime_verified: false, base_to_addition: { baseline: { package: '0.88.0', engine: 'growth-0.88.0', moments: 'v77', members: 'v43', playable_features: 155, history: { rows: 593, partial_mechanism: 69, gap: 522, reference_study_only: 2, runtime_verified: 0 }, known_member_year_rows: 1331, known_lower_bound_meeting_reference_target: 526, remaining_topic_assignment_slots: 1689, candidate_reserve: { families: 18, assignment_leads: 50 } }, additions: { package: '0.89.0', engine: 'growth-0.89.0', moments: 'v78', members: 'v43', new_runtime_moments: 1, corrected_existing_moments: 2, responses: 6, playable_features: 156, history: { rows: 594, partial_mechanism: 70, gap: 522, reference_study_only: 2, runtime_verified: 0 }, sources_added: 2, claims_added: 2, claims_corrected_or_superseded: 1, group_events_added: 2, member_events_added: 1, member_event_rows_updated: 1, member_year_rows_added: 0, member_year_topic_credit_added: 1, member_year_rows_after: 1331, remaining_topic_assignment_slots_after: 1688, member_year_2012_maeda_topics_before: 6, member_year_2012_maeda_topics_after: 7, candidate_reserve: { families: 18, assignment_leads: 50 } } }, selection: { selected_event: 'akb-2012-maeda-graduation-announcement-to-dome-recap-life-route', decision: 'H638 stopline selected Maeda and Tokyo Dome facts for wiring; H739 splits the earlier misdated election statement and adds one sourced graduation topic', sources: [...sourceIds,'AKB15-S646','AKB15-S647'], claims: [...claimIds,'AKB15-C642'], events: [graduationId,correctedElectionId,domeId], moments: ['akb-2012-maeda-graduation-announcement-and-election-decline',newMomentId,domeId] }, compatibility: { frozen_engine: 'growth-0.88.0', active_engine: 'growth-0.89.0', save_schema: 1, static_only: true, save_replay_verified: false }, criteria: criteria.map((criterion, i) => ({ id: `H739-${String.fromCharCode(65 + i)}`, criterion, implemented: true, runtime_verified: false })), verification: { prescribed_research_validation: 'node scripts/validate-r15-research.mjs', no_build_or_gameplay: true }, limits: ['S66 current URL returns 404; search index page date does not reveal later text edit time', 'CinemaToday is contemporaneous reporting of an official video, not an archived transcript', 'no overseas player video availability is inferred', 'about 48,000 is attributed reporting and not a player reward', 'central event records remain research_only', 'full member-year denominator remains unknown'] };
write(root + 'runtime-vertical-slice-h739.json', JSON.stringify(manifest, null, 2) + '\n');

const research = `# H739研究｜2012年3月公告、4月退選表態與8月東京ドーム回顧\n\n- **2012-03-25：畢業公告。** ORICON同日20:16報道，前田敦子在さいたまスーパーアリーナ三日公演最終日、全演目結束後宣布畢業，當時離隊時間未決。[ORICON同期報道](https://www.oricon.co.jp/news/2009056/full/)\n- **2012-04-04：總選舉不參選表態。** CinemaToday同日15:11報道，前田透過本人Google+及AKB48官方YouTube公開表示不參加第4回選拔總選舉；她的具體畢業日程仍在協議。[CinemaToday同期報道](https://www.cinematoday.jp/news/N0040938)\n- **日期來源衝突。** AKB官方總選舉概要頁的搜尋索引仍標2012-03-25並包含不參選一行，但本輪官方原頁404、修訂時間無法取得。同期3月26日新聞尚稱是否參選未定；4月4日同日報道明確記錄公開表態。故遊戲的可知日期採4月4日；保留S66為舊索引證據並標示不確定，不稱官方舊頁已證明3月25日可知。\n- **2012-08-24／25：巨蛋開幕與翌日回顧。** AKB官方8月25日回顧記錄聽到「Partyが始まるよ」前奏時湧現往昔記憶，並將A1st的劇場畫面與超過48,000人的場館作對照；日刊スポーツ同日報道稱首曲是「PARTYが始まるよ」，把2005-12-08劇場初公演與巨蛋相隔2,452日、約1,830米串起。[AKB48官方翌日回顧](https://www.akb48.co.jp/news/detailpage/7932)、[日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20120825-1005909.html)\n- **玩法。** 三個接觸節點分開：3月畢業公告、4月不參選報道、8月演出翌日回顧。六個選項全部免費，按學生／輪班／工作與照顧安排提供生活提示；玩家可保存日期、閱讀、先不推測或略過。只有玩家真的選過前置反應，後文才描述個人記憶接續；8月可作新粉首次接觸。\n- **成員年度。** 以前田敦子已有的2012六項計數題材為基線，新增一筆有來源的個人畢業公告，成員年topic由6到7；目前神8參考目標8仍未達，沒有追溯推定正式離隊日。\n- 重用S646/S647及C642；新增S2321/S2322、C2317/C2318、兩筆中央事件及一筆member-event。舊C76與3月25日事件列保留為被更正歷史，不能再作現行日期依據。中央事件仍research_only。\n`;
write('docs/research/akb-2012-maeda-to-tokyo-dome-interaction-h739.md', research);
write('docs/qa/h739-report.md', `# H739 QA｜前田敦子日期更正與東京ドーム回聲\n\n- Active .89／moments v78；frozen .88 SHA存於output/h739。schema 1維持，舊engine dispatcher及歷史aliases只作靜態路由。\n- 一個新runtime moment、兩張既有moment更正文案、六個response；Playable156。History594/594/70/522/2/0，partial機制未實玩。\n- 來源新增2（S2321/S2322）、主張新增2（C2317/C2318），C76標為superseded；新增兩筆中央事件、一筆成員年度topic；前田敦子2012 topic 6→7，人年分母仍unknown。\n- S66頁面404與搜尋索引／可知日期差異明示；4月4日期以直接重開的同期CinemaToday報道為準。\n- 不跑TypeScript、build、tests、browser、gameplay、save/load、舊save或replay；node scripts/validate-r15-research.mjs只驗研究資料。runtime_verified=0。\n`);

const reports = [
  ['PROGRESS.md', `# H739 最新進度｜2012前田敦子公告日期更正與東京巨蛋回聲\n\nH738基線 .88／Playable155／History593/593/69/522/2/0／人年1,331、參考下界526、topic slots1,689、分母unknown → 重開ORICON 2012-03-25、CinemaToday 2012-04-04、AKB官方及日刊スポーツ 2012-08-25；發現H589把3月25日畢業公告與4月4日退選表態併日，且官方頁S66已404 → 新增S2321/S2322、C2317/C2318、兩中央事件及一筆前田敦子年度topic，舊C76與事件列標記superseded；新增1個2012 runtime moment／6回應，更新3月與8月既有卡文案；前田2012 topics 6→7、remaining topic slots 1,689→1,688 → 凍結.88升.89／v78、Playable156／History594/594/70/522/2/0；runtime verified 0 → 下一步執行指定R15研究驗證器並比較H738既有fail set；不跑build/gameplay/save-load。\n\n## 本輪實際狀態\n\n- 史實、來源與日期修正已寫入H739研究文件、source/claim/event/member-event表與成員年度覆蓋表。\n- 程式已接線但未編譯或實玩；舊save與replay僅靜態路由，不能聲稱已驗證。\n- R15研究驗證尚待執行；通過率及本輪新增／清除fail數未知。\n- 2012官方總選舉頁S66目前404；索引顯示日期不等於本文現行句子的新增日期，故保留差異。\n`],
  ['README.md', `# 最新專案狀態｜H739\n\n目前active為growth-0.89.0、moments v78；Playable156，History594列／594 checks／70 partial／522 gap／2 reference-only／0 runtime-verified。新增的2012互動把前田敦子3月25日畢業公告、4月4日總選舉不參選表態、8月24日東京巨蛋首場與8月25日回顧按各自可知日期分開；全部選項免費，容許新飯從後段首次接觸。\n\nH739更新前田敦子2012年度已來源支持topic由6至7，assigned神8參考目標仍為8；完整成員年度分母unknown。R15研究驗證待本輪執行。未跑TypeScript、build、tests、browser、gameplay、save/load或replay；不可把code-wired視為已玩。詳見[H739研究](docs/research/akb-2012-maeda-to-tokyo-dome-interaction-h739.md)、[QA](docs/qa/h739-report.md)及[交接](CODEX_HANDOFF.md)。\n\n---\n\n`],
  ['TASKS.md', `# 最新任務狀態 H739\n\n- [x] 直接重開2012-03-25 ORICON、2012-04-04 CinemaToday、AKB48官方東京ドーム翌日回顧及日刊スポーツ同期報道。\n- [x] 將H589同日畢業／退選混合日期拆開；S66官方頁目前404，保留索引日期與文本修訂時間不明。\n- [x] 新增來源、主張、兩筆中央事件及前田敦子畢業公告member-year題材；2012 topic 6→7、remaining slots 1,689→1,688。\n- [x] 凍結growth-0.88並升.89／v78；schema1及舊路由保留。\n- [x] 三個接觸節點六個免費response，生活條件與記憶回響已接線；Playable156、History594/594/70/522/2/0。\n- [ ] 執行指定node scripts/validate-r15-research.mjs並對比H738基線。\n- [ ] runtime／save-load／replay均未實測；不可寫成完成驗收。\n- [ ] 下一入口：按有限候選索引，挑2013或其他不同年份且已有來源的必納作品／工作題材；先扣除已接線family及該年既有卡片數。\n\n---\n\n`],
  ['CODEX_HANDOFF.md', `# 最新交接 H739｜growth-0.89：2012前田敦子日期修正與東京ドーム回聲\n\n- Active .89／moments v78／members v43／schema1；frozen .88 snapshots為src/sim/engine-v88.ts與src/sim/akb-life-v88.ts，SHA在output/h739/frozen-v88-sha256.json。\n- 新runtime moment akb-2012-maeda-election-decline-video-report；六response IDs在data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h739.json。原3月卡仍用舊ID但文案已改為純畢業公告；東京巨蛋卡仍為既有日期。\n- 時序：3/25畢業公告（ORICON S2321/C2317）；4/4不參選公開表態（CinemaToday S2322/C2318）；8/24首場「PARTYが始まるよ」、8/25官方回顧與日刊スポーツ（S646/S647/C642）。S66官方公告頁目前404，歷史索引日期及文字修訂日不一致／未知；舊C76與事件列標記superseded，保留供audit。\n- 前田敦子2012已計topic 6→7；新增一筆真實公開畢業公告，不代表有效離隊日或玩家在場。2012年assigned 8題參考仍短1；全體分母unknown。\n- H739 R15 research validator尚待跑。不得跑TypeScript/build/tests/browser/gameplay/save-load/old-save/replay；靜態路由不等於存檔實載。runtime_verified=0。\n- H738的18 family／50 leads候選池不變；下一輪按有限候選一次比較，優先不同年份且必納single／solo／公開工作，不無界找料。\n\n---\n\n`],
  ['DEBUG_HANDOFF.md', `# 最新Debug交接 H739｜growth-0.89\n\n- 凍結.88 SHA於output/h739/frozen-v88-sha256.json；active .89／v78／members v43／schema1。\n- engine.ts四路dispatcher新加.88→engine-v88，舊aliases整體移一位；save schema 1字串靜態延續。未跑解碼／存檔／replay。\n- life choices新增6個Maeda/Dome response、handler、interest、條件式callback、echo；新增moment 1，覆寫既有3月卡並覆寫Dome卡文案。\n- 研究資料新增S2321/S2322、C2317/C2318、graduation與Apr4 election event rows；舊S66/C76/Mar25 election row標記superseded；member-event +1、Maeda 2012 topic 6→7；來源可知日差異已明示。\n- H739 QA矩陣已更新；R15 validator待本輪執行。禁止跑build、tests、browser、gameplay、save/load、舊save或replay。\n\n---\n\n`],
  ['RESEARCH_REPORT.md', `# H739｜2012前田敦子公告日期修正與東京巨蛋玩家回聲\n\n直接重開ORICON 2012-03-25及CinemaToday 2012-04-04後，確認前田敦子畢業公告與總選舉不參選公開表態是分日資訊。舊官方總選舉概要頁顯示日期2012-03-25，但現行URL返回404，亦無法查頁面修訂史；故把直接同期報道的4月4日作為不參選公開表態的當下可知日期，保留舊行為更正痕跡。新增兩個source、兩個claim、兩個group-event、1 member-event／topic credit；東京巨蛋來源S646/S647重開。Runtime新增4月4日卡、六個選項，並修正3月與8月既有卡文案。前田敦子2012 topic 6→7，參考目標8未達；人年分母unknown。R15驗證待跑，runtime未驗。詳見[H739研究](docs/research/akb-2012-maeda-to-tokyo-dome-interaction-h739.md)與[H739 QA](docs/qa/h739-report.md)。\n\n---\n\n`],
  ['SOURCE_INVENTORY.md', `# 最新來源增補 H739｜2012前田敦子公告日期與東京巨蛋回顧\n\n- **AKB15-S2321｜ORICON，2012-03-25**：[同期畢業公告報道](https://www.oricon.co.jp/news/2009056/full/)，本輪直接重開。支持3月25日宣布畢業；離隊日當時未定。\n- **AKB15-S2322｜CinemaToday，2012-04-04**：[同期退選表態報道](https://www.cinematoday.jp/news/N0040938)，本輪直接重開。支持4月4日公開不參加第4回總選舉；報道指官方YouTube／Google+影片已發布。\n- **AKB15-S66｜舊AKB官方總選舉概要頁**：原頁本輪404。搜尋索引仍帶3月25日並顯示退選句，但本文目前無法重讀、編修時間未知。不能據此把退選資訊倒填至3月25日。\n- **AKB15-S646/S647**：AKB官方8月25日回顧及日刊スポーツ同期報道本輪重開；支持8月24日首曲「PARTYが始まるよ」及翌日報道回顧。48,000為報道口徑，非玩家經歷。\n\n---\n\n`],
];
for (const [file, head] of reports) write(file, head + read(file));

const oldH589 = read('docs/research/akb-2012-runtime-slice-h589.md');
write('docs/research/akb-2012-runtime-slice-h589.md', oldH589 + `\n\n## H739日期更正｜保留批次歷史、修正現行時間線\n\nH589當時把前田敦子3月25日的畢業公告與不參選資訊合在同一張卡，引用一個目前已404、無修訂紀錄可查的官方頁面。後來直接重開的ORICON報道確認3月25日是畢業公告；CinemaToday 2012-04-04同期報道確認不參選表態於4月4日公開。現行runtime已拆成兩個節點；H589在此保留原批次快照並標記被H739更正。其舊時間不再作現行史實依據。詳見[H739研究](akb-2012-maeda-to-tokyo-dome-interaction-h739.md)。\n`);

const sourceInventory = read('SOURCE_INVENTORY.md');
const playableAfter = json('config/qa/playable-slice-matrix.json');
const historyAfter = json('config/qa/history-interaction-matrix.json');
if (playableAfter.features.length !== 156 || historyAfter.rows.length !== 594) throw new Error('H739 QA matrix count drift.');
console.log('H739 applied: research correction, member-year credit, v78 moments and growth-0.89 runtime wiring; validation pending.');
