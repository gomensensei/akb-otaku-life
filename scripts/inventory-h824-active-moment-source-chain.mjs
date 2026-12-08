import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const readJson = async path => JSON.parse(await readFile(resolve(path), 'utf8'));
const getExportedNames = source => {
  const local = new Set();
  const exported = new Set();
  const unresolved = [];
  for (const match of source.matchAll(/\b(?:export\s+)?(?:const|let|var|function|class|interface|type|enum)\s+([A-Za-z_$][\w$]*)/g)) local.add(match[1]);
  for (const match of source.matchAll(/\bimport\s*\{([^}]+)\}/g)) {
    for (const item of match[1].split(',')) {
      const trimmed = item.trim().replace(/^type\s+/, '');
      if (!trimmed) continue;
      const names = trimmed.split(/\s+as\s+/);
      local.add((names[1] ?? names[0]).trim());
    }
  }
  for (const match of source.matchAll(/\bexport\s+(?:const|let|var|function|class|interface|type|enum)\s+([^;\n]+)/g)) {
    const declaration = match[1].split('=')[0];
    for (const piece of declaration.split(',')) {
      const name = piece.trim().match(/^([A-Za-z_$][\w$]*)/);
      if (name) exported.add(name[1]);
    }
  }
  for (const match of source.matchAll(/\bexport\s*\{([^}]+)\}(?:\s*from\s*['"]\.\/akb-moments-v(\d+)['"])?\s*;?/g)) {
    const fromVersion = match[2] ? Number(match[2]) : null;
    for (const item of match[1].split(',')) {
      const names = item.trim().split(/\s+as\s+/);
      const localName = names[0].trim().replace(/^type\s+/, '');
      const exportedName = (names[1] ?? names[0]).trim();
      if (fromVersion !== null) {
        exported.add(`@reexport:${fromVersion}:${localName}:${exportedName}`);
      } else if (local.has(localName)) {
        exported.add(exportedName);
      } else {
        unresolved.push(localName);
      }
    }
  }
  for (const match of source.matchAll(/\bexport\s+\*\s+from\s+['"]\.\/akb-moments-v(\d+)['"]/g)) exported.add(`@star:${Number(match[1])}`);
  return { exported, unresolved };
};

const sources = new Map();
const modules = [];
for (let version = 12; version <= 80; version++) {
  const path = `src/world/akb-moments-v${version}.ts`;
  let source;
  try { source = await readFile(resolve(path), 'utf8'); }
  catch { modules.push({ version, path, missing_file: true }); continue; }
  sources.set(version, source);
  const prevImport = [...source.matchAll(/from\s+['"]\.\/akb-moments-v(\d+)['"]/g)].map(m => Number(m[1]));
  const finalLine = source.split(/\r?\n/).find(line => /export\s+const\s+AKB_MOMENTS\b/.test(line)) ?? null;
  const literalMomentIds = [...source.matchAll(/\bid\s*:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  const constantMomentIds = [...source.matchAll(/\b(?:const|let|var)\s+([A-Z][A-Z0-9_]*)\s*=\s*['"](akb-[^'"]+)['"]/g)].map(m => ({ name: m[1], id: m[2] }));
  const expressionKinds = [];
  if (/\.map\s*\(/.test(source)) expressionKinds.push('map/replace-existing');
  if (/\.filter\s*\(/.test(source)) expressionKinds.push('filter/remove-before-merge');
  if (/\[\s*\.\.\./.test(source)) expressionKinds.push('spread/append-or-merge');
  if (/\.sort\s*\(/.test(source)) expressionKinds.push('sort-only-present');
  modules.push({
    version, path, missing_file: false,
    previous_moment_imports: prevImport,
    predecessor_is_consecutive: version < 15 || prevImport.includes(version - 1),
    final_export_expression: finalLine?.trim() ?? null,
    composition_kinds: expressionKinds,
    literal_object_id_properties: literalMomentIds.length,
    distinct_literal_object_ids: [...new Set(literalMomentIds)].length,
    id_constants: constantMomentIds,
    source_bytes: Buffer.byteLength(source, 'utf8'),
  });
}

const exportCache = new Map();
const getExports = version => {
  if (exportCache.has(version)) return exportCache.get(version);
  const source = sources.get(version);
  if (!source) return new Set();
  const { exported, unresolved } = getExportedNames(source);
  const names = new Set([...exported].filter(name => !name.startsWith('@')));
  for (const item of exported) {
    if (item.startsWith('@star:')) {
      const predecessor = Number(item.split(':')[1]);
      for (const name of getExports(predecessor)) names.add(name);
    } else if (item.startsWith('@reexport:')) {
      const [, predecessor, remoteName, exportedName] = item.split(':');
      if (getExports(Number(predecessor)).has(remoteName)) names.add(exportedName);
    }
  }
  for (const name of unresolved) names.delete(name);
  exportCache.set(version, names);
  return names;
};

const importProblems = [];
const exportDeclarationProblems = [];
for (const [version, source] of sources) {
  const parsed = getExportedNames(source);
  for (const name of parsed.unresolved) exportDeclarationProblems.push({ version, unresolved_local_export: name });
  for (const match of source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/akb-moments-v(\d+)['"]/g)) {
    const predecessor = Number(match[2]);
    const available = getExports(predecessor);
    for (const specifier of match[1].split(',')) {
      const trimmed = specifier.trim();
      if (!trimmed || /^type\s+/.test(trimmed)) continue;
      const remoteName = trimmed.split(/\s+as\s+/)[0].trim();
      if (!available.has(remoteName)) importProblems.push({ consumer_version: version, predecessor_version: predecessor, missing_export: remoteName });
    }
  }
}

const h787 = await readJson('data/research/2026-10-25-akb-milestones/akb-annual-mandatory-floor-audit-h787.json');
const canonicalEvents = await readJson('data/research/2026-10-25-akb-milestones/events.json');
const h788 = await readJson('data/research/2026-10-25-akb-milestones/akb-static-source-crosswalk-h788.json');
const allFiles = await readdir(resolve('src/world'));
const momentFiles = allFiles.filter(name => /^akb-moments-v\d+\.ts$/.test(name)).sort((a, b) => Number(a.match(/v(\d+)/)[1]) - Number(b.match(/v(\d+)/)[1]));
const candidatePresence = [];
for (const year of h787.scope.target_years) {
  const annual = h787.annual.find(row => row.year === year);
  for (const candidate of annual?.candidate_pool ?? []) {
    const event = canonicalEvents.find(row => row.id === candidate.event_id);
    const hits = [];
    for (const file of momentFiles) {
      const source = await readFile(resolve('src/world', file), 'utf8');
      const lines = source.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) if (lines[i].includes(candidate.event_id)) hits.push({ file, line: i + 1 });
    }
    const sourceMatches = [];
    for (const sourceId of event?.source_ids ?? []) {
      const files = [];
      for (const file of momentFiles) {
        const source = await readFile(resolve('src/world', file), 'utf8');
        const momentSourceFields = [...source.matchAll(/\bsources\s*:\s*\[([^\]]*)\]/g)].map(match => match[1]);
        if (momentSourceFields.some(field => new RegExp(`['\"]${sourceId}['\"]`).test(field))) files.push(file);
      }
      sourceMatches.push({ source_id: sourceId, version_source_files: files });
    }
    candidatePresence.push({ year, event_id: candidate.event_id, label: candidate.label, canonical_source_ids: event?.source_ids ?? [], source_code_matches: hits, source_id_moment_field_matches: sourceMatches, active_membership_status: 'candidate event IDs use a separate namespace from runtime moment IDs; source-field overlap is only a lead until the composed v80 array is resolved' });
  }
}

const v80 = modules.find(row => row.version === 80);
const tailLayers = modules.filter(row => row.version >= 73).map(row => ({
  version: row.version,
  predecessor: row.previous_moment_imports?.[0] ?? null,
  expression: row.final_export_expression,
  classification: row.composition_kinds,
}));
const candidatesWithSourceOverlap = candidatePresence.filter(row => row.source_id_moment_field_matches.some(link => link.version_source_files.length));
const priorH788Candidates = h788.h787_candidate_crosswalk ?? [];
const priorH788ExactSource = priorH788Candidates.filter(row => row.source_chain_id_matches?.length);
const priorH788UniqueUrlAlias = priorH788Candidates.filter(row => !row.source_chain_id_matches?.length && row.unique_exact_url_match_count === 1);
const priorH788Unmapped = priorH788Candidates.filter(row => row.mapped_moment_card_count === 0);
const output = {
  id: 'H824',
  status: 'source_only_partial; exact_composed_active_moment_count_unresolved',
  data_cutoff: '2026-10-23',
  active_entrypoint: 'src/world/akb-moments-v80.ts',
  inventory_scope: { first_version: 12, last_version: 80, expected_file_count: 69, files_found: modules.filter(row => !row.missing_file).length, missing_versions: modules.filter(row => row.missing_file).map(row => row.version) },
  predecessor_chain: { versions_15_to_80_are_consecutive: modules.filter(row => row.version >= 15).every(row => row.predecessor_is_consecutive), missing_or_nonconsecutive: modules.filter(row => row.version >= 15 && !row.predecessor_is_consecutive).map(row => ({ version: row.version, imports: row.previous_moment_imports })) },
  transformations: {
    total_source_literal_id_properties: modules.reduce((sum, row) => sum + (row.literal_object_id_properties ?? 0), 0),
    total_distinct_per_file_literal_id_properties: modules.reduce((sum, row) => sum + (row.distinct_literal_object_ids ?? 0), 0),
    warning: 'Literal source IDs are not the effective active array: map, filter, replacement, spreads and imported constants must be evaluated in order.',
    tail_v73_to_v80: tailLayers,
    v80_exact_layer: { predecessor: v80?.previous_moment_imports?.[0] ?? null, appends_kashiwagi_first_tour: /\.\.\.V79\s*,\s*kashiwagiFirstTour/.test(sources.get(80) ?? ''), new_moment_object_count: 1 },
  },
  source_export_consistency: { unresolved_local_export_count: exportDeclarationProblems.length, unresolved_local_exports: exportDeclarationProblems, missing_named_import_count: importProblems.length, missing_named_imports: importProblems },
  annual_group_floor_reconciliation: h788.annual_floor_reconciliation,
  h787_candidates: {
    candidate_count: candidatePresence.length,
    years: [...new Set(candidatePresence.map(row => row.year))],
    v80_source_field_exact_id_hits: candidatesWithSourceOverlap.length,
    prior_h788_crosswalk: { exact_source_id_candidates: priorH788ExactSource.length, unique_full_url_alias_candidates: priorH788UniqueUrlAlias.length, no_direct_crosswalk_candidates: priorH788Unmapped.length, mapped_candidates: priorH788Candidates.length },
    active_membership_resolved: false,
    presence: candidatePresence,
  },
  denominator: { exact_composed_active_moment_count: null, unique_active_event_family_count_for_target_years: null, overall_completion_percent: null },
  runtime_changes: 0,
  runtime_verified: false,
  next_entry: 'Do not repeat the H787 group candidate pass: H756/H788 already establish a source-backed group-topic floor for all 22 years and preserve the 12 candidates as optional story material. Next rebase the 5/8/3 member-year planning floor against the refreshed 1,412 known rows, then choose an independently playable slice.',
};

await writeFile(resolve('data/research/2026-10-25-akb-milestones/akb-active-moment-source-chain-h824.json'), `${JSON.stringify(output, null, 2)}\n`, 'utf8');
const matrixPath = resolve('config/qa/history-interaction-matrix.json');
const matrix = await readJson('config/qa/history-interaction-matrix.json');
const checkpoints = matrix.research_budget_checkpoints ?? (matrix.research_budget_checkpoints = []);
const checkpoint = {
  id: 'H824',
  scope: 'Non-executing source inventory of the v80 moment chain and H787 candidate key/source-text overlaps; exact composed catalogue remains unresolved.',
  report: 'docs/research/akb-active-moment-source-chain-h824.md',
  machine_inventory: 'data/research/2026-10-25-akb-milestones/akb-active-moment-source-chain-h824.json',
  generator: 'scripts/inventory-h824-active-moment-source-chain.mjs',
  source_version_files: output.inventory_scope.files_found,
  missing_named_imports: output.source_export_consistency.missing_named_import_count,
  h787_candidate_count: output.h787_candidates.candidate_count,
  candidates_with_source_id_text_overlap: output.h787_candidates.v80_source_field_exact_id_hits,
  h788_exact_source_id_candidate_crosswalks: output.h787_candidates.prior_h788_crosswalk.exact_source_id_candidates,
  h788_unique_url_alias_crosswalks: output.h787_candidates.prior_h788_crosswalk.unique_full_url_alias_candidates,
  h788_unmapped_optional_candidates: output.h787_candidates.prior_h788_crosswalk.no_direct_crosswalk_candidates,
  group_years_with_source_floor_at_least_five: output.annual_group_floor_reconciliation.years_with_source_backed_floor_at_least_five,
  group_years_total: output.annual_group_floor_reconciliation.years_total,
  exact_active_moment_count: null,
  unique_active_event_family_count_for_target_years: null,
  playable_events_added: 0,
  runtime_verified: false,
};
const existing = checkpoints.findIndex(row => row.id === 'H824');
if (existing < 0) checkpoints.push(checkpoint); else checkpoints[existing] = checkpoint;
await writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(`H824 source-only inventory: ${output.inventory_scope.files_found}/${output.inventory_scope.expected_file_count} files; exact active count unresolved; ${importProblems.length} missing named imports, ${candidatePresence.length} H787 candidates indexed.`);
