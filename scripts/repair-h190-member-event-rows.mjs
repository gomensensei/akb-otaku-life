import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const discoveries = read(`${pack}/member-discoveries.json`);
const resolutions = read('data/research/2026-10-25-member-chronology/identity-resolutions.json').resolutions;
const matrix = read('config/qa/history-interaction-matrix.json');
const base = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
if (JSON.stringify(base) !== JSON.stringify({ sources: 990, claims: 996, events: 824, memberEvents: 3093 })) throw new Error(`Unexpected post-H190 apply state: ${JSON.stringify(base)}`);
if (!matrix.rows.some((row) => row.id === 'H190')) throw new Error('H190 matrix row missing');
const sourceByName = new Map([...staged, ...discoveries].map((person) => [person.name_ja.normalize('NFKC').replace(/\s/gu, ''), person]));
const normalize = (name) => name.normalize('NFKC').replace(/\s/gu, '');
const canonicalId = (person) => resolutions.find((row) => row.source_member_id === person.id)?.canonical_member_id ?? person.id;
const toLabel = (person) => person.cohort ?? person.cohort_labels?.[0] ?? 'cohort_unresolved';
const generationFor = (person) => Number.isFinite(person.generation) ? person.generation : (() => { const m = String(toLabel(person)).match(/^(\d+(?:\.\d+)?)期$/); return m ? Number(m[1]) : null; })();
const mapped = (name) => { const person = sourceByName.get(normalize(name)); return person ? { person, id: canonicalId(person) } : null; };
const expectedTopics = [
  ['大島優子','2013_ohtsuchi_two_year_return_report'],
  ['横山由依','2013_yamada_hope_bell_public_action'],
];
for (const [name, topic] of expectedTopics) {
  const match = mapped(name);
  if (!match || memberEvents.some((row) => row.member_id === match.id && row.topic_group === topic)) throw new Error(`Unexpected duplicate/missing target ${name}/${topic}`);
}
const theaterRoster = ['伊豆田莉奈','小林茉里奈','仲俣汐里','森川彩香','近野莉菜','中田ちさと','藤田奈那','松原夏海','石田晴香','市川美織','中村麻里子','相笠萌','岩立沙穂','内山奈月','梅田綾乃','大森美優','岡田彩花','岡田奈々','北澤早紀','小嶋真子','佐々木優佳里','篠崎彩奈','高島祐利奈','西野未姫','橋本耀','平田梨奈','前田美月','村山彩希'];
const unresolvedTheaterNames = theaterRoster.filter((name) => !mapped(name));
if (unresolvedTheaterNames.join('|') !== '高島祐利奈') throw new Error(`Theater roster mapping differs from research note: ${unresolvedTheaterNames.join('|')}`);
const makeRow = ({ person, id, name, eventDate, knownSince, kind, topicGroup, relatedEventId, sourceIds, claimIds, verificationStatus, counted, participationRole, scopeNote }) => {
  const suffix = id.replace(/^akb-(?:person|candidate):/, '').replace(/[^\p{L}\p{N}-]+/gu, '-');
  return {
    id: `akb15-member-h190-${topicGroup}-${suffix}`,
    generation: generationFor(person), cohort: toLabel(person), member_id: id, member_name_ja: name,
    event_date: eventDate, known_since: knownSince, kind, topic_group: topicGroup,
    related_event_id: relatedEventId, source_ids: sourceIds, claim_ids: claimIds,
    verification_status: verificationStatus,
    content_sensitivity: 'public group event roster or sourced public action; no private dialogue or personal relationship inferred',
    member_year_counted: counted,
    research_target_tier: counted ? 'One shared source-backed group event topic for a named participant; this is not an individual scene quota.' : 'Scheduled lineup candidate only; no as-performed member event or topic credit is inferred.',
    participation_role: participationRole,
    playability: 'research_only; a character may encounter a contemporaneous report, a later archive, local discussion, free media, an unrelated path, no access, or no encounter. No attendance or mandatory response is assumed.',
    date_precision: knownSince ? `Event dated ${eventDate}; public knowledge time is tied to the contemporaneous source.` : `Event date ${eventDate}; original notice/archive publication time is unknown.`,
    scope_note: scopeNote,
  };
};

const additional = [];
const ooshima = mapped('大島優子');
additional.push(makeRow({ person: ooshima.person, id: ooshima.id, name: '大島優子', eventDate: '2013-03-11', knownSince: '2013-03-14T04:00:00+09:00', kind: 'member_named_in_delayed_return_visit_report', topicGroup: '2013_ohtsuchi_two_year_return_report', relatedEventId: 'akb-2013-dareka-visit-otsuchi-2013-03-11', sourceIds: ['AKB15-S989'], claimIds: ['AKB15-C992'], verificationStatus: 'Eiga.com contemporaneously reports her return to 大槌町 and the unnamed student’s later exam result; no causal credit or personal relationship is inferred.', counted: true, participationRole: 'A 2013 report recalls a prior visit and says an unnamed student who had been studying for exams later told 大島優子 they had passed. The identity and private details of the student remain unreported.', scopeNote: 'A sourced delayed echo linked to the 2011 visit history; this is a media report, not proof that a player met the student or that the member caused the outcome.' }));
const yokoyama = mapped('横山由依');
additional.push(makeRow({ person: yokoyama.person, id: yokoyama.id, name: '横山由依', eventDate: '2013-03-11', knownSince: null, kind: 'member_named_in_undated_official_visit_detail', topicGroup: '2013_yamada_hope_bell_public_action', relatedEventId: 'akb-2013-dareka-visit-yamada-2013-03-11', sourceIds: ['AKB15-S987'], claimIds: ['AKB15-C990'], verificationStatus: 'The official report names her ringing the 希望の鐘 in 山田町; report original publication date is unknown.', counted: true, participationRole: 'The undated official project report names 横山由依 as the member who rang 山田町’s 希望の鐘 after a memorial visit. No private thoughts or player connection are inferred.', scopeNote: 'One public action tied to the same visit; the source page does not provide a dated publication timestamp, so this is not an assumed live-time trigger.' }));
for (const name of theaterRoster) {
  const match = mapped(name);
  if (!match) continue;
  additional.push(makeRow({ person: match.person, id: match.id, name, eventDate: '2013-03-11', knownSince: null, kind: 'member_named_in_scheduled_theater_cast_notice', topicGroup: '2013_akb_theater_scheduled_cast_notice', relatedEventId: 'akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11', sourceIds: ['AKB15-S988'], claimIds: ['AKB15-C996'], verificationStatus: 'Official blog announces this 28-name AKB48 Theater lineup for the event day; no complete post-show attendance roster was found in this research batch.', counted: false, participationRole: 'Named in the scheduled AKB48 Theater cast; preserve as announced lineup only, not confirmed individual performance.', scopeNote: 'Scheduled-only candidates do not count as performed activity or member-year topic credit; keep the event accessible as a possible notice, not guaranteed viewing.' }));
}
if (additional.length !== 29 || new Set(additional.map((row) => row.id)).size !== 29 || additional.some((row) => memberEvents.some((old) => old.id === row.id))) throw new Error(`Repair rows failed validation: ${JSON.stringify({ count: additional.length })}`);
const refs = new Set(matrix.rows.find((row) => row.id === 'H190').evidence);
if (additional.some((row) => !refs.has(`${pack}/member-events.json#${row.id}`))) throw new Error('H190 evidence matrix does not list every repaired row');
memberEvents.push(...additional);
write(`${pack}/member-events.json`, memberEvents);
console.log(JSON.stringify({ repaired_member_event_rows: additional.length, scheduled_unresolved_names: unresolvedTheaterNames, total_member_events: memberEvents.length }, null, 2));
