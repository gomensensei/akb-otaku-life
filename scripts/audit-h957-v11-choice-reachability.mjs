import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'output', 'h957', 'v11-choice-reason-reachability-h957.json');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const norm = (text) => text.replace(/\s+/g, ' ').trim();
const hash = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const unique = (values) => [...new Set(values)].sort();
const check = (id, statement, passed, details) => ({ id, statement, passed, details });

function closeBrace(text, open, file) {
  let depth = 0, quote = null;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (quote) { if (ch === '\\') { i++; continue; } if (ch === quote) quote = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i;
  }
  throw new Error(`${file}: unclosed brace`);
}
function fnBody(text, name, file) {
  const at = text.indexOf(`export function ${name}(`);
  if (at < 0) throw new Error(`${file}: missing ${name}`);
  const open = text.indexOf('{', at);
  return text.slice(open + 1, closeBrace(text, open, file));
}
function arrowLine(text, name, file) {
  const at = text.indexOf(`const ${name}=`);
  if (at < 0) throw new Error(`${file}: missing ${name}`);
  const equal = text.indexOf('=', at) + 1;
  let start = equal;
  while (/\s/.test(text[start] ?? '')) start++;
  if (text[start] === '{') {
    const end = closeBrace(text, start, file);
    return text.slice(at, text[end + 1] === ';' ? end + 2 : end + 1);
  }
  const end = text.indexOf(';', start);
  if (end < 0) throw new Error(`${file}: missing semicolon for ${name}`);
  return text.slice(at, end + 1);
}
function unionValues(source, field) {
  const found = new Set();
  for (const row of source.matchAll(new RegExp(`${field}:((?:'[^']+'(?:\\s*\\|\\s*'[^']+')*))`, 'g'))) {
    for (const value of row[1].matchAll(/'([^']+)'/g)) found.add(value[1]);
  }
  return [...found].sort();
}

function audit() {
  const h954 = JSON.parse(read('output/h954/save-dispatch-version-coverage-h954-r4.json'));
  const h956 = JSON.parse(read('output/h956/accessor-dependency-versions-h956.json'));
  const oldFile = 'src/sim/akb-life-v11.ts', activeFile = 'src/sim/akb-life.ts';
  const old = read(oldFile), active = read(activeFile), world = read('src/world/akb-moments-v11.ts');
  const decl = old.match(/^export type AkbAction=([\s\S]*?);$/m)?.[1];
  if (!decl) throw new Error('Could not extract v11 AkbAction union');
  const producerText = old.slice(old.indexOf('\n', old.indexOf('export type AkbAction=')) + 1);
  const unionTypes = unionValues(decl, 'type'), unionResponses = unionValues(decl, 'response');
  const emittedTypes = unique([...producerText.matchAll(/\{\s*type\s*:\s*'([^']+)'/g)].map((m) => m[1]));
  const emittedReact = unique([...producerText.matchAll(/\{\s*type\s*:\s*'react'[^}]*?\bresponse\s*:\s*'([^']+)'/g)].map((m) => m[1]));
  const oldReason = unique([...fnBody(old, 'akbChoiceReason', oldFile).matchAll(/c\.effect\.akb\?\.type==='([^']+)'/g)].map((m) => m[1]));
  const activeReason = unique([...fnBody(active, 'akbChoiceReason', activeFile).matchAll(/c\.effect\.akb\?\.type==='([^']+)'/g)].map((m) => m[1]));
  const oldMember = norm(arrowLine(old, 'memberIsEligible', oldFile));
  const activeMember = norm(arrowLine(active, 'memberIsEligible', activeFile));
  const activeListing = norm(arrowLine(active, 'memberListedForMoment', activeFile));
  const oldCapacity = norm(fnBody(old, 'poolCapacity', oldFile));
  const activeCapacity = norm(fnBody(active, 'poolCapacity', activeFile));
  const hasApplyExtras = /\b(?:dates|waitlist)\??\s*:/.test(decl);
  const hasReserveDate = /type:'reserve'[^|}]*(?:eventDate\??\s*:)/.test(decl);
  const planIds = unique([...world.matchAll(/^\s*\{id:'([^']+)'[^\n]*mode:'plan'/gm)].map((m) => m[1]));
  const momentV80 = read('src/world/akb-moments-v80.ts');
  const specialTour = momentV80.match(/export const KASHIWAGI_2016_FIRST_TOUR\s*=\s*'([^']+)'/)?.[1] ?? null;
  const checks = [
    check('h954_h956_baseline', 'H954 identifies a missing direct .11 reason route; H956 records the versioned .11 AKB life import.', h954.routeCoverage.choiceReason.missingAllowlistVersions.some((x) => x.version === 'growth-0.11.0') && h956.engineImports.some((x) => x.version === 'growth-0.11.0' && x.akbLife.file === oldFile), { missingRoute: h954.routeCoverage.choiceReason.missingAllowlistVersions, v11Import: h956.engineImports.find((x) => x.version === 'growth-0.11.0') }),
    check('union_and_literal_producers', 'The v11 AKB action union tags equal the literal action tags in the v11 life producers.', JSON.stringify(unionTypes) === JSON.stringify(emittedTypes), { unionTypes, emittedTypes }),
    check('react_response_vocabulary', 'Literal v11 react responses are present in the declared response vocabulary.', emittedReact.every((x) => unionResponses.includes(x)), { unionResponses, emittedReact }),
    check('reason_branch_intersection', 'v11 reason helper branches on member_focus/apply; active adds member_roster and event-date reserve checks.', oldReason.join(',') === 'apply,member_focus' && activeReason.join(',') === 'apply,member_focus,member_roster,reserve' && oldReason.every((x) => emittedTypes.includes(x)), { emittedTypes, oldReason, activeReason, intersection: oldReason.filter((x) => activeReason.includes(x)) }),
    check('legacy_apply_has_no_new_fields', 'The v11 action union has no dates/waitlist fields on apply and no eventDate on reserve.', !hasApplyExtras && !hasReserveDate && /type:'apply';count:number/.test(decl), { hasApplyExtras, hasReserveDate, applyShape: decl.match(/\{type:'apply'[^}]*/)?.[0], reserveShape: decl.match(/type:'reserve'[^}]*/)?.[0] }),
    check('v11_plan_catalog_excludes_tour_special_case', 'The v11 plan catalog does not include the pool ID that activates the active-only under-18 tour rule.', !!specialTour && planIds.length > 0 && !planIds.includes(specialTour), { v11PlanMomentIds: planIds, activeSpecialTourPoolId: specialTour, mapping: 'dome-2012 -> domePool; other v11 plan moment -> concertPool with moment ID' }),
    check('capacity_difference_is_scoped', 'poolCapacity differs between versions, but the identified active under-18 exception is absent from v11 plan IDs.', oldCapacity !== activeCapacity && !planIds.includes(specialTour), { oldSha256: hash(oldCapacity), activeSha256: hash(activeCapacity), oldRule: 'minimum age 18 across all pools', activeRule: 'minimum age 6 only for the Kashiwagi tour pool, with a support gate below 18' }),
    check('member_focus_difference_is_flagged', 'The old producer draws from moment.memberIds with date-only eligibility; active validation adds event-roster/event-scoped eligibility.', oldMember !== activeMember && activeListing.includes('eventRosterFor') && /memberIds\?\?\[\]/.test(old), { oldEligibilitySha256: hash(oldMember), activeEligibilitySha256: hash(activeMember), activeListingSha256: hash(activeListing), concreteMismatch: 'unknown; no full historical member/moment scope join was run' }),
  ];
  return {
    batch: 'H957', date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_V11_CHOICE_REASON_REACHABILITY_INVENTORY' : 'FINDINGS_STATIC_V11_CHOICE_REASON_REACHABILITY_INVENTORY',
    scope: 'Static source inventory of v11 AKB action tags, generated response vocabulary, plan pool IDs, and the overlap with active/v11 akbChoiceReason branches.',
    counts: { checks: checks.length, unionTypes: unionTypes.length, producerTypes: emittedTypes.length, reactResponses: emittedReact.length, v11ReasonBranches: oldReason.length, activeReasonBranches: activeReason.length, planMoments: planIds.length },
    actionUnion: { types: unionTypes, declaredResponses: unionResponses, emittedTypes, emittedReactResponses: emittedReact },
    reasonBranches: { v11: oldReason, active: activeReason, intersection: oldReason.filter((x) => activeReason.includes(x)) },
    planMoments: planIds.map((id) => ({ momentId: id, poolId: id, constructor: id === 'dome-2012' ? 'domePool()' : 'concertPool() non-dome branch uses m.id' })),
    helperDifferences: { memberEligibilityDiffers: oldMember !== activeMember, activeMomentListingUsesEventRoster: activeListing.includes('eventRosterFor'), poolCapacityDiffers: oldCapacity !== activeCapacity, specialTourPoolId: specialTour },
    checks,
    interpretation: [
      'For statically visible generated v11 actions, the shared reason branches are member_focus and apply. Active member_roster and reserve-with-eventDate guards cannot be reached with the v11 action shape.',
      'The old apply action carries count only, so active-only waitlist/date guards are inert. v11 plan pool IDs are dome-2012 and budokan-20; neither activates the active-only under-18 tour exception. This is source analysis, not runtime execution.',
      'member_focus remains an unresolved compatibility surface: active validation can apply event-scoped eligibility and roster data, while the v11 producer uses its versioned moment.memberIds and date-only eligibility. No specific old choice has been shown to receive a different reason.',
      'PASS means the bounded source inventory assertions passed; it does not validate serialized or crafted choices, runtime disabled reasons, save/replay behavior, or compatibility.',
    ],
    not_verified: ['No member-by-member historical eventScope join; no concrete member_focus mismatch established.', 'No parser/compiler/build/test/browser/gameplay/save-load/replay/R15 validation ran.', 'No source engine, schema, save, RNG, or player data changed.'],
  };
}

try {
  const report = audit();
  if (process.argv.includes('--run')) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((x) => x.passed).length}/${report.checks.length}; action types=${report.counts.unionTypes}, plan moments=${report.counts.planMoments}.\n`);
    for (const row of report.checks.filter((x) => !x.passed)) process.stderr.write(`FINDING ${row.id}: ${row.statement}\n`);
  } else process.stdout.write('Use --run to write the H957 v11 choice reachability inventory.\n');
} catch (error) {
  process.stderr.write(`H957 audit failed: ${error.message}\n`);
  process.exitCode = 1;
}
