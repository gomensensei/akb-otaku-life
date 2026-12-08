import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

async function digest(text) {
  return createHash('sha256').update(text).digest('hex');
}

export async function prepareHistoricalSources(root) {
  const changes = [];
  const repairedSources = new Map();
  async function readSource(relativePath) {
    return repairedSources.get(relativePath) ?? await readFile(path.join(root, relativePath), 'utf8');
  }
  async function stageTransform(relativePath, transform, expectedMinimum = 1) {
    const original = await readSource(relativePath);
    const result = transform(original);
    if (result.count < expectedMinimum) {
      throw new Error(`${relativePath}: expected at least ${expectedMinimum} targeted repair(s), found ${result.count}`);
    }
    if (result.code === original) throw new Error(`${relativePath}: repair did not change staged source`);
    repairedSources.set(relativePath, result.code);
    changes.push({
      path: relativePath.replaceAll(path.sep, '/'),
      kind: result.kind,
      count: result.count,
      sourceSha256: await digest(original),
      stagedSha256: await digest(result.code),
    });
  }

  // These source snapshots are immutable. The candidate copy only restores punctuation
  // lost in generated historical files; it keeps every engine import and dispatcher route.
  for (let version = 57; version <= 124; version += 1) {
    const relativePath = `src/sim/akb-life-v${version}.ts`;
    const stagedSource = await readSource(relativePath);
    const broken = /if\(e\.id===TEAM_K_FINALE&&TEAM_K_FINALE_RESPONSES\.has\(e\.response\)\)\r?\n(\s*)const saved=/;
    if (!broken.test(stagedSource)) continue;
    await stageTransform(relativePath, (code) => {
      let count = 0;
      const repaired = code.replace(/if\(e\.id===TEAM_K_FINALE&&TEAM_K_FINALE_RESPONSES\.has\(e\.response\)\)\r?\n(\s*)const saved=/g, (_match, indent) => {
        count += 1;
        return `if(e.id===TEAM_K_FINALE&&TEAM_K_FINALE_RESPONSES.has(e.response)){\n${indent}const saved=`;
      });
      return {
        code: repaired,
        count,
        kind: 'restore missing choice-branch opener in staging copy',
      };
    });
  }

  for (let version = 86; version <= 124; version += 1) {
    await stageTransform(`src/sim/akb-life-v${version}.ts`, (code) => {
      let count = 0;
      const repaired = code.replace(/(const\s+\w+Choices=m\.id===[^\r\n]*\?)\r?\n(\s*)o\(/g, (_match, head, indent) => {
        count += 1;
        return `${head}\n${indent}[o(`;
      });
      return { code: repaired, count, kind: 'restore array opener after conditional in staging copy' };
    });
  }

  for (let version = 113; version <= 124; version += 1) {
    await stageTransform(`src/sim/akb-life-v${version}.ts`, (code) => {
      const start = code.indexOf('const requestHourLifeCue=(s:State)=>{');
      const end = code.indexOf('\n', start);
      if (start < 0 || end < 0) throw new Error(`akb-life-v${version}: request-hour cue shape changed`);
      const originalLine = code.slice(start, end);
      const correctedLine = originalLine
        .replace('const requestHourLifeCue=', 'const requestHourVoteLifeCue=')
        .replace('return ${schedule}；;};', "return schedule+'；'+place;};");
      if (correctedLine === originalLine || !originalLine.includes('return ${schedule}；;};')) {
        throw new Error(`akb-life-v${version}: expected malformed duplicate cue was not found`);
      }
      let count = 1;
      let staged = code.slice(0, start) + correctedLine + code.slice(end);
      staged = staged.replace(/o\('akb-request-hour-[^\r\n]*/g, (line) => {
        if (!line.includes('requestHourLifeCue(s)')) return line;
        count += 1;
        return line.replaceAll('requestHourLifeCue(s)', 'requestHourVoteLifeCue(s)');
      });
      const brokenSpread = ',`r`n      ...requestHourChoices,';
      if (staged.includes(brokenSpread)) {
        staged = staged.replaceAll(brokenSpread, ',\n      ...requestHourChoices,');
        count += 1;
      }
      const archiveChoiceStart = staged.indexOf('const requestHourChoices=m.id===REQHOUR_FINAL?');
      if (archiveChoiceStart < 0) throw new Error(`akb-life-v${version}: final Request Hour choice block not found`);
      staged = staged.slice(0, archiveChoiceStart)
        + staged.slice(archiveChoiceStart).replace('const requestHourChoices=', 'const requestHourArchiveChoices=')
        .replace('...requestHourChoices,', '...requestHourArchiveChoices,');
      count += 1;
      return { code: staged, count, kind: 'separate and restore the added Request Hour life cue in staging copy' };
    }, 2);
  }

  for (let version = 90; version <= 124; version += 1) {
    await stageTransform(`src/sim/akb-life-v${version}.ts`, (code) => {
      const broken = "maeda-march-save|'maeda-election-read'";
      const count = code.split(broken).length - 1;
      return {
        code: code.replaceAll(broken, "maeda-march-save'|'maeda-election-read'"),
        count,
        kind: 'restore missing quote in historical response union in staging copy',
      };
    });
  }

  await stageTransform('src/sim/engine-v70.ts', (code) => {
    const broken = ')if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION';
    const count = code.split(broken).length - 1;
    return { code: code.replace(broken, ');if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION'), count, kind: 'restore statement separator in staging copy' };
  });

  await stageTransform('src/world/akb-moments-v76.ts', (code) => {
    const original = 'export {ELECTION_APPEAL_ROSTER_2010,ELECTION_APPEAL_ROSTER_2010_MOMENT,KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT};';
    const repaired = "export {ELECTION_APPEAL_ROSTER_2010,ELECTION_APPEAL_ROSTER_2010_MOMENT};\nexport {KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT} from './akb-moments-v74';\nexport {SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT} from './akb-moments-v73';";
    return { code: code.replace(original, repaired), count: code.includes(original) ? 1 : 0, kind: 'restore moment exports to their owning historical modules in staging copy' };
  });

  await stageTransform('src/world/akb-moments-v89.ts', (code) => {
    const original = 'AKB_MOMENT_SOURCES as V88_SOURCES';
    return { code: code.replace(original, 'H841_AKB_MOMENT_SOURCES as V88_SOURCES'), count: code.includes(original) ? 1 : 0, kind: 'restore source export ownership in staging copy' };
  });

  await stageTransform('src/world/akb-moments-v60.ts', (code) => {
    const anchor = "export const DRAFT3_METHOD=";
    const reexports = "export {SEIBU_DOME_NOTICE,SEIBU_DOME_OVERSEAS,SEIBU_DOME_GUIDE,SEIBU_DOME_DAY1,SEIBU_DOME_TEAM4,SEIBU_DOME_FINAL} from './akb-moments-v58';\nexport {OKINAWA_ANNIVERSARY_NOTICE,OKINAWA_TICKET_NOTICE,OKINAWA_SCHEDULE_UPDATE,OKINAWA_DAY1_REPORT,OKINAWA_DAY2_REPORT,TEAM8_OKINAWA_MOMENTS} from './akb-moments-v59';\n";
    const count = code.includes(anchor) && !code.includes(reexports) ? 1 : 0;
    return { code: code.replace(anchor, reexports + anchor), count, kind: 'restore inherited event identifiers from their owning historical moment modules in staging copy' };
  });

  await stageTransform('src/world/akb-moments-v59.ts', (code) => {
    const anchor = 'export const OKINAWA_ANNIVERSARY_NOTICE=';
    const reexports = "export {SEIBU_DOME_NOTICE,SEIBU_DOME_OVERSEAS,SEIBU_DOME_GUIDE,SEIBU_DOME_DAY1,SEIBU_DOME_TEAM4,SEIBU_DOME_FINAL} from './akb-moments-v58';\n";
    const count = code.includes(anchor) && !code.includes(reexports) ? 1 : 0;
    return { code: code.replace(anchor, reexports + anchor), count, kind: 'restore inherited Seibu Dome identifiers for the v59 life route in staging copy' };
  });

  // Versioned life snapshots import historical moment IDs from intermediate modules.
  // Those modules must forward their predecessor's named IDs as well as the moment array.
  for (let version = 2; version <= 107; version += 1) {
    const relativePath = `src/world/akb-moments-v${version}.ts`;
    let code;
    try {
      code = await readSource(relativePath);
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    const previous = code.match(/import[^\r\n]*\bAKB_MOMENTS\s+as\s+\w+[^\r\n]*from ['"]\.\/akb-moments-v(\d+)['"]/);
    if (!previous) continue;
    const exportStar = `export * from './akb-moments-v${previous[1]}';`;
    if (code.includes(exportStar)) continue;
    await stageTransform(relativePath, (source) => ({
      code: `${source}\n${exportStar}\n`,
      count: 1,
      kind: 'forward predecessor moment identifiers for legacy life imports in staging copy',
    }));
  }

  for (const [version, exportName, owner] of [[61, 'NAEBA_TOUR_NOTICE', 'akb-members-v33'], [62, 'ASIA_FESTIVAL_REPORT', 'akb-members-v34']]) {
    await stageTransform(`src/world/akb-moments-v${version}.ts`, (code) => {
      const anchor = 'export const ';
      const declaration = `export {${exportName}} from './${owner}';\n`;
      const count = code.includes(`import {${exportName}`) && !code.includes(declaration) ? 1 : 0;
      return { code: code.replace(anchor, declaration + anchor), count, kind: `forward ${exportName} from its owning member data module in staging copy` };
    });
  }

  // The collision is present across the complete generated v98-v124 range:
  // these snapshots merge the 2009 and 2014 election routes under the same
  // identifiers. Repair each staged copy while leaving frozen originals intact.
  for (let version = 98; version <= 124; version += 1) {
    await stageTransform(`src/sim/akb-life-v${version}.ts`, (code) => {
      let staged = code;
      let count = 0;
      const replaceExactly = (original, replacement) => {
        const occurrences = staged.split(original).length - 1;
        if (occurrences !== 1) throw new Error(`akb-life-v${version}: expected one occurrence of ${original.slice(0, 70)}, found ${occurrences}`);
        staged = staged.replace(original, replacement);
        count += 1;
      };

      replaceExactly("const ELECTION_RESULTS='akb-2014-37th-election-results-night';", "const ELECTION_2014_RESULTS='akb-2014-37th-election-results-night';");
      staged = staged.replaceAll('electionLifeCue', 'election2014LifeCue');
      count += code.split('electionLifeCue').length - 1;
      replaceExactly('const election2014LifeCue=(s:State)=>{', 'const election2009LifeCue=(s:State)=>{');

      const contextStart = staged.indexOf('const electionContext=');
      const contextEnd = staged.indexOf('\n', contextStart);
      if (contextStart < 0 || contextEnd < 0) throw new Error(`akb-life-v${version}: 2014 election context not found`);
      const context = staged.slice(contextStart, contextEnd);
      if (!context.includes('ELECTION_RESULTS')) throw new Error(`akb-life-v${version}: 2014 result reference not found in context`);
      staged = staged.slice(0, contextStart) + context.replaceAll('ELECTION_RESULTS', 'ELECTION_2014_RESULTS') + staged.slice(contextEnd);
      count += 1;

      const firstChoiceStart = staged.indexOf('const electionChoices=m.id===ELECTION_CANDIDACY?');
      const optionsStart = staged.indexOf('const electionOptions=', firstChoiceStart);
      if (firstChoiceStart < 0 || optionsStart < 0) throw new Error(`akb-life-v${version}: 2014/2009 election choice boundary not found`);
      const currentBlock = staged.slice(firstChoiceStart, optionsStart);
      if (!currentBlock.includes('ELECTION_RESULTS')) throw new Error(`akb-life-v${version}: 2014 result choice not found`);
      staged = staged.slice(0, firstChoiceStart)
        + currentBlock.replace('const electionChoices=', 'const election2014Choices=').replaceAll('ELECTION_RESULTS', 'ELECTION_2014_RESULTS')
        + staged.slice(optionsStart);
      count += 1;

      const secondChoiceStart = staged.indexOf('const electionChoices=electionOptions?');
      const riverStart = staged.indexOf('  const riverCopy:', secondChoiceStart);
      if (secondChoiceStart < 0 || riverStart < 0) throw new Error(`akb-life-v${version}: 2009 election choice block not found`);
      const secondBlock = staged.slice(secondChoiceStart, riverStart);
      const tail = staged.slice(riverStart);
      staged = staged.slice(0, secondChoiceStart)
        + secondBlock.replace('const electionChoices=', 'const election2009Choices=').replaceAll('election2014LifeCue(s)', 'election2009LifeCue(s)')
        + '\n  const electionChoices=[...election2014Choices,...election2009Choices];\n'
        + tail;
      count += 1;
      return { code: staged, count, kind: 'give the 2009 and 2014 election routes distinct identifiers in staging copy' };
    }, 5);
  }

  // These scenes read the two single identifiers on every news encounter.
  // They were already defined in the same versioned catalogue as the Heart Ereki pair.
  for (let version = 101; version <= 124; version += 1) {
    await stageTransform(`src/sim/akb-life-v${version}.ts`, code => {
      const anchor = "HEART_ELEKI_SINGLE_RELEASE} from '../world/akb-moments-v87'";
      return {
        code: code.replace(anchor, "HEART_ELEKI_SINGLE_RELEASE,SAYONARA_CRAWL_FIRST_LINEUP,SAYONARA_CRAWL_RELEASE} from '../world/akb-moments-v87'"),
        count: code.split(anchor).length - 1,
        kind: 'restore the two single IDs used by legacy news encounters',
      };
    });
  }
  // The 2010 radio callback was declared while building the question but read
  // from the separate action handler. Move its existing text to the scope that uses it.
  const radioSnapshots = ['src/sim/akb-life-h960-v124.ts'];
  for (let version = 64; version <= 124; version += 1) {
    radioSnapshots.push(`src/sim/akb-life-v${version}.ts`);
  }
  for (const relativePath of radioSnapshots) {
    await stageTransform(relativePath, source => {
      const declarations = source.match(/^  const radioScheduleMemory=.*\r?\n  const radioReleaseEcho=.*\r?\n/m);
      const anchor = '      note(s,text+callback+radioReleaseEcho+';
      if (!declarations || source.split(anchor).length !== 2) {
        throw new Error(`${relativePath}: radio callback declarations or action changed`);
      }
      const local = declarations[0].replace(/^  const /gm, '      const ').replace('s.akb!.memories', 'a.memories');
      return {
        code: source.replace(declarations[0], '').replace(anchor, () => local + anchor),
        count: 1,
        kind: 'restore the existing radio callback in the Heavy Rotation action scope',
      };
    });
  }
  return { repairedSources, changes };
}
