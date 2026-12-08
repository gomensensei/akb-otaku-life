import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const worldDir = path.join(root, 'src/world');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const versionArg = process.argv.find((arg) => /^--version=\d+$/.test(arg));
const targetVersion = versionArg ? Number(versionArg.split('=')[1]) : 79;
const outputArg = process.argv.find((arg) => arg.startsWith('--output='));
const outputRelative = outputArg ? outputArg.slice('--output='.length) : 'data/research/2026-10-25-akb-milestones/akb-static-source-crosswalk-h788.json';
if (targetVersion < 14 || targetVersion > 79) throw new Error(`Unsupported moment version ${targetVersion}; expected 14..79.`);

function stringAt(text, index) {
  const quote = text[index];
  if (quote !== "'" && quote !== '"') return null;
  let raw = '';
  for (let i = index + 1; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '\\') {
      raw += ch + (text[i + 1] ?? '');
      i += 1;
    } else if (ch === quote) {
      let value = raw;
      if (quote === '"') {
        try { value = JSON.parse(`"${raw}"`); } catch { /* keep source escapes */ }
      } else value = raw.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
      return { value, end: i + 1 };
    } else raw += ch;
  }
  return null;
}

function braceBlocks(text) {
  const blocks = [];
  const stack = [];
  let mode = 'code';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (mode === 'line-comment') { if (ch === '\n') mode = 'code'; continue; }
    if (mode === 'block-comment') { if (ch === '*' && next === '/') { mode = 'code'; i += 1; } continue; }
    if (mode === 'single' || mode === 'double' || mode === 'template') {
      const end = mode === 'single' ? "'" : mode === 'double' ? '"' : '`';
      if (ch === '\\') { i += 1; continue; }
      if (ch === end) mode = 'code';
      continue;
    }
    if (ch === '/' && next === '/') { mode = 'line-comment'; i += 1; continue; }
    if (ch === '/' && next === '*') { mode = 'block-comment'; i += 1; continue; }
    if (ch === "'") { mode = 'single'; continue; }
    if (ch === '"') { mode = 'double'; continue; }
    if (ch === '`') { mode = 'template'; continue; }
    if (ch === '{') stack.push(i);
    if (ch === '}' && stack.length) {
      const start = stack.pop();
      if (stack.length === 0) blocks.push({ start, end: i + 1, text: text.slice(start, i + 1) });
    }
  }
  return blocks;
}

function propertyValue(block, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|[,{])\\s*${escaped}\\s*:\\s*`).exec(block);
  if (!match) return null;
  const start = match.index + match[0].length;
  if (block[start] === "'" || block[start] === '"') return stringAt(block, start)?.value ?? null;
  const token = /^[A-Za-z_$][\w$-]*/.exec(block.slice(start))?.[0];
  if (token) return { identifier: token };
  return null;
}

function constStrings(source) {
  const values = new Map();
  const head = /\bconst\s+([A-Za-z_$][\w$]*)\s*(?::\s*[^=;\n]+)?=\s*/g;
  let match;
  while ((match = head.exec(source))) {
    const value = stringAt(source, head.lastIndex);
    if (!value) continue;
    values.set(match[1], value.value);
    head.lastIndex = value.end;
  }
  return values;
}

function resolve(value, constants) {
  if (value && typeof value === 'object' && value.identifier) return constants.get(value.identifier) ?? null;
  return value;
}

function recordFromBlock(block, constants, mode) {
  const idValue = resolve(propertyValue(block, 'id'), constants);
  if (!idValue) return null;
  if (mode === 'moment') {
    const kind = resolve(propertyValue(block, 'kind'), constants);
    const available = resolve(propertyValue(block, 'available'), constants);
    if (!kind || !available) return null;
    return {
      id: idValue,
      kind,
      available,
      event_date: resolve(propertyValue(block, 'date'), constants),
      title: resolve(propertyValue(block, 'title'), constants),
      source_ids: [...(block.match(/\bsources\s*:\s*\[([^\]]*)\]/s)?.[1]?.matchAll(/(['"])(.*?)\1/g) ?? [])].map((item) => item[2]),
    };
  }
  const url = resolve(propertyValue(block, 'url'), constants);
  if (!url || !/^https?:/.test(url)) return null;
  return { id: idValue, title: resolve(propertyValue(block, 'title'), constants), url };
}

function importParent(source, version) {
  const imports = [...source.matchAll(/import\s*\{[^}]*\bAKB_MOMENTS\s+as\s+\w+[^}]*\}\s*from\s*['"]\.\/akb-moments-v(\d+)['"]/gs)];
  if (imports.length !== 1) throw new Error(`v${version}: expected one statically linked AKB_MOMENTS parent, found ${imports.length}`);
  return Number(imports[0][1]);
}

function literalSetValues(source, constants) {
  const result = new Set();
  for (const match of source.matchAll(/new\s+Set\s*\(\s*\[([\s\S]*?)\]\s*\)/g)) {
    const body = match[1];
    for (const item of body.matchAll(/(['"])(.*?)\1|\b([A-Z_$][\w$]*)\b/g)) {
      const value = item[2] ?? constants.get(item[3]);
      if (value) result.add(value);
    }
  }
  return result;
}

const chain = [];
let cursor = targetVersion;
while (true) {
  const relative = `src/world/akb-moments-v${cursor}.ts`;
  const absolute = path.join(root, relative);
  if (!fs.existsSync(absolute)) throw new Error(`Missing source ${relative}`);
  const source = fs.readFileSync(absolute, 'utf8');
  chain.push({ version: cursor, relative, source });
  if (cursor === 14) break;
  const parent = importParent(source, cursor);
  if (parent !== cursor - 1) throw new Error(`v${cursor} links to v${parent}; expected the documented adjacent snapshot v${cursor - 1}`);
  cursor = parent;
}
chain.reverse();

const active = new Map();
const sourceDefinitions = new Map();
const perVersion = [];
const unparsedMomentDefinitions = [];
const overrideNotes = [];

for (const item of chain) {
  const constants = constStrings(item.source);
  const momentDefinitions = braceBlocks(item.source)
    .map((block) => ({ ...block, record: recordFromBlock(block.text, constants, 'moment') }))
    .filter((block) => block.record);
  const sourceDefinitionsThisVersion = braceBlocks(item.source)
    .map((block) => ({ ...block, record: recordFromBlock(block.text, constants, 'source') }))
    .filter((block) => block.record);

  if (item.version === 14) {
    for (const definition of momentDefinitions) active.set(definition.record.id, definition.record);
  } else {
    const removals = literalSetValues(item.source, constants);
    for (const id of removals) if (active.has(id)) active.delete(id);
    for (const definition of momentDefinitions) active.set(definition.record.id, definition.record);
  }
  for (const definition of sourceDefinitionsThisVersion) sourceDefinitions.set(definition.record.id, definition.record);

  // Preserve property overrides to existing cards when the source explicitly clones a base card.
  const cloneBlocks = braceBlocks(item.source).filter((block) => /\.\.\s*[A-Za-z_$][\w$]*/.test(block.text)
    && /\b(?:available|date|title|kind)\s*:/.test(block.text));
  const targets = [...item.source.matchAll(/\b\w+\.id\s*===\s*([A-Z_$][\w$]*)/g)].map((match) => constants.get(match[1])).filter(Boolean);
  if (cloneBlocks.length === 1 && targets.length === 1) {
    const target = active.get(targets[0]);
    if (target) {
      for (const field of ['available', 'date', 'title', 'kind']) {
        const value = resolve(propertyValue(cloneBlocks[0].text, field), constants);
        if (value !== null && value !== undefined) target[field === 'date' ? 'event_date' : field] = value;
      }
      overrideNotes.push({ version: item.version, id: targets[0], changed_fields: ['available', 'date', 'title', 'kind'].filter((field) => propertyValue(cloneBlocks[0].text, field) !== null) });
    }
  } else if (cloneBlocks.length > 0) {
    const dateOverrides = cloneBlocks.filter((block) => /\bavailable\s*:/.test(block.text));
    if (dateOverrides.length) unparsedMomentDefinitions.push({ version: item.version, reason: 'multiple clone-based date overrides require manual mapping', count: dateOverrides.length });
  }

  perVersion.push({ version: item.version, full_card_objects_found: momentDefinitions.length, source_objects_found: sourceDefinitionsThisVersion.length, literal_set_ids: literalSetValues(item.source, constants).size });
}

const h787 = readJson('data/research/2026-10-25-akb-milestones/akb-annual-mandatory-floor-audit-h787.json');
const sourceIdToMomentCards = new Map();
const sourceUrlToMomentCards = new Map();
for (const card of active.values()) {
  for (const sourceId of card.source_ids) {
    const source = sourceDefinitions.get(sourceId);
    if (!source) continue;
    if (!sourceIdToMomentCards.has(sourceId)) sourceIdToMomentCards.set(sourceId, []);
    sourceIdToMomentCards.get(sourceId).push(card.id);
    if (!sourceUrlToMomentCards.has(source.url)) sourceUrlToMomentCards.set(source.url, []);
    sourceUrlToMomentCards.get(source.url).push(card.id);
  }
}
const candidateCrosswalk = h787.annual.flatMap((year) => year.candidate_pool.map((candidate) => {
  const sourceIdMatches = new Map();
  const exactUrlMatches = new Map();
  for (const source of candidate.source_refs) {
    for (const id of sourceIdToMomentCards.get(source.source_id) ?? []) sourceIdMatches.set(id, active.get(id));
    for (const id of sourceUrlToMomentCards.get(source.url) ?? []) exactUrlMatches.set(id, active.get(id));
  }
  const uniqueUrlMatches = exactUrlMatches.size === 1 ? [...exactUrlMatches.values()] : [];
  const mappedCards = new Map([...sourceIdMatches, ...uniqueUrlMatches.map((card) => [card.id, card])]);
  return {
    year: year.year,
    event_id: candidate.event_id,
    label: candidate.label,
    exact_source_ids: candidate.source_refs.map((source) => source.source_id),
    source_chain_id_matches: [...sourceIdMatches.values()].map((card) => ({ id: card.id, available: card.available, title: card.title })),
    source_chain_url_matches: [...exactUrlMatches.values()].map((card) => ({ id: card.id, available: card.available, title: card.title })),
    unique_exact_url_match_count: uniqueUrlMatches.length,
    ambiguous_exact_url_match_count: exactUrlMatches.size > 1 ? exactUrlMatches.size : 0,
    mapped_moment_card_count: mappedCards.size,
    status: mappedCards.size ? 'source_chain_crosswalk_candidate_found; confirm active inclusion and review family boundary' : 'no_direct_source_id_or_unique_url_crosswalk; candidate remains optional',
  };
}));

const validation = {
  adjacent_version_chain: chain.length === targetVersion - 13 && chain[0].version === 14 && chain.at(-1).version === targetVersion,
  unique_ids_in_literal_parent_chain_map: active.size,
  direct_source_id_candidate_matches: candidateCrosswalk.filter((row) => row.source_chain_id_matches.length > 0).length,
  unique_exact_url_candidate_aliases: candidateCrosswalk.filter((row) => row.unique_exact_url_match_count > 0 && row.source_chain_id_matches.length === 0).length,
  candidates_without_direct_moment_crosswalk: candidateCrosswalk.filter((row) => row.mapped_moment_card_count === 0).length,
  candidate_years_with_at_least_one_source_crosswalk: new Set(candidateCrosswalk.filter((row) => row.mapped_moment_card_count > 0).map((row) => row.year)).size,
  exact_family_counts_established: false,
};

const report = {
  schema: 'akb-static-active-moment-census-h788-v1',
  id: 'H788',
  as_of: '2026-11-26',
  status: validation.adjacent_version_chain ? 'static_source_crosswalk_only_active_catalogue_not_proven' : 'static_source_scan_incomplete',
  purpose: 'Locate source-linked moment candidates by static source-text scan without executing TypeScript modules; not an active catalogue or event-family census.',
  method: {
    project_module_execution: false,
    parser: 'UTF-8 source text, balanced-brace scan outside strings/comments, literal id/kind/available/date/title/source extraction, and exact source-id plus exact full-URL candidate lookup.',
    versions_scanned: [chain[0].version, chain.at(-1).version],
    target_version: targetVersion,
    versions_in_chain: chain.map((item) => item.version),
    literal_set_deletions: perVersion.reduce((sum, item) => sum + item.literal_set_ids, 0),
    clone_overrides_applied: overrideNotes,
    unparsed_date_overrides: unparsedMomentDefinitions,
  },
  literal_source_scan_summary: {
    moment_index_version: targetVersion,
    unique_ids_in_parent_chain_map: active.size,
    note: 'Counts include literal root objects and additions de-duplicated by ID; filter/re-export/date-clone semantics are not fully interpreted. Do not treat these as current active card totals.',
    versions_with_unparsed_clone_date_overrides: unparsedMomentDefinitions.map((row) => row.version),
  },
  h787_candidate_crosswalk: candidateCrosswalk,
  version_trace: perVersion,
  validation,
  annual_floor_reconciliation: {
    source: 'data/research/2026-10-25-akb-milestones/akb-annual-group-core-floor-rebase-h756.json',
    years_with_source_backed_floor_at_least_five: 22,
    years_total: 22,
    floor_coverage_percent: 100,
    interpretation: 'H756 already reconciles all nine H669 historical gaps to conservative lower bounds of at least five group/shared topics. H787 shortfalls are single-only gross slots, not actual annual family gaps; its 12 leads remain optional content candidates, not required floor-fill work.',
  },
  frozen_boundary: { active_growth_engine: 'growth-0.90.0', active_moment_index: 'v79', member_index: 'v43', save_schema: 1, runtime_changed: false },
  next_entry: 'Stop floor-filling searches for group events. Keep the H787 pool as optional content candidates; proceed to member-year owner-topic joins or playable trigger and choice verification. Research source crosswalk does not certify runtime playability.',
};

fs.writeFileSync(path.join(root, outputRelative), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ id: report.id, target_version: targetVersion, version_count: chain.length, root_version: chain[0].version, literal_unique_id_count_unverified: active.size, exact_source_id_candidates: validation.direct_source_id_candidate_matches, unique_exact_url_alias_candidates: validation.unique_exact_url_candidate_aliases, candidates_without_direct_crosswalk: validation.candidates_without_direct_moment_crosswalk, candidate_years_with_crosswalk: validation.candidate_years_with_at_least_one_source_crosswalk, annual_floor: 'H756 22/22 source-backed floor; not gameplay', unresolved_date_overrides: unparsedMomentDefinitions.length, runtime_changed: false, output: outputRelative }, null, 2));
