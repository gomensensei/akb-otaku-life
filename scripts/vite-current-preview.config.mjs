export default {
  plugins: [{
    name: 'current-engine-preview-without-legacy-imports',
    enforce: 'pre',
    transform(code, id) {
      const normalized = id.replaceAll('\\\\', '/');
      if (normalized.endsWith('/src/world/akb-moments-v76.ts')) {
        const original = "export {ELECTION_APPEAL_ROSTER_2010,ELECTION_APPEAL_ROSTER_2010_MOMENT,KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT};";
        const repaired = "export {ELECTION_APPEAL_ROSTER_2010,ELECTION_APPEAL_ROSTER_2010_MOMENT};\nexport {KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT} from './akb-moments-v74';\nexport {SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT} from './akb-moments-v73';";
        if (!code.includes(original)) throw new Error('Unexpected v76 export shape');
        return code.replace(original, repaired);
      }
      if (normalized.endsWith('/src/world/akb-moments-v89.ts')) {
        const original = 'AKB_MOMENT_SOURCES as V88_SOURCES';
        if (!code.includes(original)) throw new Error('Unexpected v89 source-list import shape');
        return code.replace(original, 'H841_AKB_MOMENT_SOURCES as V88_SOURCES');
      }
      if (!normalized.endsWith('/src/sim/engine.ts')) return null;
      const lines = code.split(/\r?\n/);
      const kept = [];
      let skippingLegacyBranch = false;
      let removedImports = 0;
      let removedRoutes = 0;
      for (const line of lines) {
        if (/^import \* as v\d+ from ['"]\.\/engine-v\d+['"];?$/.test(line.trim())) {
          removedImports++;
          continue;
        }
        if (line.trim() === 'if(session.state.version===LEGACY_VERSION){') {
          skippingLegacyBranch = true;
          continue;
        }
        if (skippingLegacyBranch) {
          if (line.trim() === '}') skippingLegacyBranch = false;
          continue;
        }
        if (/return v\d+\./.test(line)) {
          removedRoutes++;
          continue;
        }
        kept.push(line);
      }
      if (skippingLegacyBranch || removedImports < 100 || removedRoutes < 300) {
        throw new Error(`Unexpected legacy-route shape: imports=${removedImports}, routes=${removedRoutes}, block=${skippingLegacyBranch}`);
      }
      console.info(`[current preview] kept current engine; omitted ${removedImports} archived engine modules and ${removedRoutes} historical dispatch lines`);
      return { code: kept.join('\n'), map: null };
    }
  }]
};
