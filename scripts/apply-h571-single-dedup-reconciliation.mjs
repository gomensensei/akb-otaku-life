import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'data/research/2026-10-25-akb-milestones');
const paths = {
  sources: resolve(dir, 'sources.json'),
  claims: resolve(dir, 'claims.json'),
  events: resolve(dir, 'events.json'),
  census: resolve(dir, 'akb48-single-catalogue-census-h569.json'),
};
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const data = Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, readJson(path)]));
const census = data.census;
if (census.h571_reconciliation?.status === 'resolved') {
  console.log('H571 reconciliation is already applied; no files changed.');
  process.exit(0);
}

const source = data.sources.find((row) => row.id === 'AKB15-S2178');
const bingoClaim = data.claims.find((row) => row.id === 'AKB15-C2242');
const kazeClaim = data.claims.find((row) => row.id === 'AKB15-C979');
const kazeEvent = data.events.find((row) => row.id === 'akb-2011-kaze-fuiteiru-theater-edition-sales-handshake-route-2011-10-26');
const bingo = census.numbered_single_entries.find((row) => row.number === 4);
const kaze = census.numbered_single_entries.find((row) => row.number === 23);
if (!source || !bingoClaim || !kazeClaim || !kazeEvent || !bingo || !kaze) throw new Error('H571 expected source, claims, event or catalogue entries are missing.');
if (bingo.event_database_mapping !== 'existing_same_date_title_reference_needs_manual_dedup' || kaze.event_database_mapping !== 'existing_same_date_title_reference_needs_manual_dedup') throw new Error('H571 expected both same-date entries to be in manual-review state.');
if (!bingoClaim.source_ids.includes('AKB15-S2128')) throw new Error('BINGO! release-date claim must retain its original official catalogue source.');
if (!kazeClaim.source_ids.includes('AKB15-S979') || !kazeEvent.source_ids.includes('AKB15-S979')) throw new Error('風は吹いている route claim/event must retain the contemporaneous official terms source.');

const addSorted = (items, value, prefix) => [...new Set([...items, value])].sort((a, b) => Number(a.slice(prefix.length)) - Number(b.slice(prefix.length)));
kazeClaim.source_ids = addSorted(kazeClaim.source_ids, 'AKB15-S2178', 'AKB15-S');
kazeClaim.verification_status = 'Contemporaneous official theater-edition route notice plus current official discography confirms the 23rd single title and 2011-10-26 catalogue release date. The ticket, purchase and three handshake-date terms apply to the named theater-edition path only.';
kazeEvent.source_ids = addSorted(kazeEvent.source_ids, 'AKB15-S2178', 'AKB15-S');
kazeEvent.verification_status = 'Current official discography confirms「風は吹いている」as the 23rd single released 2011-10-26; the contemporaneous official notice confirms theater-edition price, lottery-purchase route and planned handshake dates. No player purchase or attendance is inferred.';
source.claims = addSorted(source.claims, 'AKB15-C979', 'AKB15-C');

bingo.event_database_mapping = 'existing_core_single_topic_reconciled_H571';
bingo.core_topic_event_id = 'akb-2007-bingo-single-selection-roster';
bingo.core_topic_claim_ids = ['AKB15-C2242'];
bingo.catalogue_source_ids = ['AKB15-S2128'];
bingo.linked_release_campaign_event_ids = [
  'akb-2007-bingo-single-selection-roster',
  'akb-2007-bingo-site-jack-online-video-promotion-scheduled',
  'akb-2007-bingo-release-handshake-campaign-schedule',
  'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20',
  'akb-bingo-single-ishimaru-handshake-event-2007-07-22',
];
bingo.dedup_resolution = 'Count the official 4th single release once within the existing selection-work topic. Keep the time-limited web promotion and handshake schedule as linked access branches, not extra core single-release floor topics. Existing official catalogue source AKB15-S2128 already confirms the same title/date; no new source or claim is required.';

kaze.event_database_mapping = 'existing_product_route_event_reconciled_H571';
kaze.core_topic_event_id = 'akb-2011-kaze-fuiteiru-theater-edition-sales-handshake-route-2011-10-26';
kaze.core_topic_claim_ids = ['AKB15-C979'];
kaze.catalogue_source_ids = ['AKB15-S2178'];
kaze.linked_release_campaign_event_ids = [
  'akb-2011-kaze-fuiteiru-title-announcement-nagoya-2011-09-04',
  'akb-2011-kaze-fuiteiru-partial-proceeds-support-announcement-2011-09-15',
  'akb-2011-kaze-fuiteiru-theater-edition-sales-handshake-route-2011-10-26',
];
kaze.dedup_resolution = 'Count the single title/date once through the existing official theater-edition route event; add the official catalogue citation to establish the general numbered single title/date. Do not create another release event or infer a player purchase/handshake. The separate 2011-09-04 title announcement and 2011-09-15 proceeds announcement remain distinct dated public events.';

census.dedup_audit.existing_same_date_title_reference_needs_manual_dedup = 0;
census.dedup_audit.existing_same_date_title_reference_resolved_H571 = 2;
census.h571_reconciliation = {
  status: 'resolved',
  resolved_at: new Date().toISOString().slice(0, 10),
  entries: [
    { number: 4, title: 'BINGO!', core_event_id: bingo.core_topic_event_id, existing_official_catalogue_source_id: 'AKB15-S2128', new_event_or_claim: false },
    { number: 23, title: '風は吹いている', core_event_id: kaze.core_topic_event_id, added_catalogue_source_id_to_existing_claim: 'AKB15-S2178', new_event_or_claim: false },
  ],
  source_rule: 'One official single title/release fact is counted once. Event-date access branches are linked; they do not multiply the annual core-topic count.',
  additions: { sources: 0, claims: 0, group_events: 0, member_event_rows: 0, identities: 0, member_years: 0 },
};

for (const [key, path] of Object.entries(paths)) {
  const raw = readFileSync(path, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const serialized = `${JSON.stringify(data[key], null, 2).replace(/\n/g, eol)}${eol}`;
  writeFileSync(path, serialized, 'utf8');
}
console.log(JSON.stringify({
  checkpoint: 'H571',
  resolved: ['4th「BINGO!」', '23rd「風は吹いている」'],
  newSources: 0,
  newClaims: 0,
  newEvents: 0,
  addedSourceReference: 'AKB15-S2178 -> AKB15-C979 / existing theater-edition event',
}, null, 2));
