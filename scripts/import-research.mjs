import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const dir=resolve(root,'data/research/2026-10-23');
const read=name=>JSON.parse(readFileSync(resolve(dir,name),'utf8'));
const sources=read('sources.json'),claims=read('claims.json'),episodes=read('media-samples.json');
mkdirSync(resolve(root,'data'),{recursive:true});
const db=new DatabaseSync(resolve(root,'data/research.sqlite'));
db.exec(`PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS schema_migrations(version INTEGER PRIMARY KEY, description TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS modules(id TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, url TEXT NOT NULL, retrieval_status TEXT NOT NULL, metadata_json TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS claims(id TEXT PRIMARY KEY, module_id TEXT NOT NULL REFERENCES modules(id), verification_status TEXT NOT NULL, event_date TEXT, metadata_json TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS claim_sources(claim_id TEXT REFERENCES claims(id),source_id TEXT REFERENCES sources(id),PRIMARY KEY(claim_id,source_id));
CREATE TABLE IF NOT EXISTS entities(id TEXT PRIMARY KEY,module_id TEXT NOT NULL REFERENCES modules(id),verification_status TEXT NOT NULL,metadata_json TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS entity_sources(entity_id TEXT REFERENCES entities(id),source_id TEXT REFERENCES sources(id),PRIMARY KEY(entity_id,source_id));
CREATE TABLE IF NOT EXISTS import_batches(id TEXT PRIMARY KEY, input_sha256 TEXT NOT NULL, source_count INTEGER NOT NULL,claim_count INTEGER NOT NULL,episode_count INTEGER NOT NULL);
INSERT OR IGNORE INTO schema_migrations VALUES(1,'Research provenance core; module payload schemas not complete');`);
const modules=['MEMBERS','GROUP_RELATIONS','MUSIC','MEDIA','MEDIA_EPISODES','LIVE_EVENTS','FAN_SYSTEMS','HISTORICAL_EVENTS','FAN_CULTURE','FAN_TESTIMONIES','LIFE_SIMULATION','NARRATIVE_EVENTS','REGION_EXPOSURE_WINDOWS'];
const insertModule=db.prepare('INSERT OR IGNORE INTO modules VALUES(?)');
const source=db.prepare('INSERT INTO sources VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET url=excluded.url,retrieval_status=excluded.retrieval_status,metadata_json=excluded.metadata_json');
const claim=db.prepare('INSERT INTO claims VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET module_id=excluded.module_id,verification_status=excluded.verification_status,event_date=excluded.event_date,metadata_json=excluded.metadata_json');
const claimSource=db.prepare('INSERT OR IGNORE INTO claim_sources VALUES(?,?)');
const entity=db.prepare('INSERT INTO entities VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET module_id=excluded.module_id,verification_status=excluded.verification_status,metadata_json=excluded.metadata_json');
const entitySource=db.prepare('INSERT OR IGNORE INTO entity_sources VALUES(?,?)');
const ids=new Set(sources.map(s=>s.source_id));
for(const c of [...claims,...episodes]){
  if(!c.source_ids?.length||!c.source_ids.every(id=>ids.has(id)))throw new Error('Missing provenance: '+c.id);
  if(c.verification_status==='verified_official'&&!c.source_ids.every(id=>sources.find(s=>s.source_id===id).retrieval_status==='body_reviewed'))throw new Error('Unread source promoted: '+c.id);
}
db.exec('BEGIN IMMEDIATE');
try{
  modules.forEach(m=>insertModule.run(m));
  sources.forEach(s=>source.run(s.source_id,s.url,s.retrieval_status,JSON.stringify(s)));
  claims.forEach(c=>{claim.run(c.id,c.module,c.verification_status,c.event_date,JSON.stringify(c));db.prepare('DELETE FROM claim_sources WHERE claim_id=?').run(c.id);c.source_ids.forEach(id=>claimSource.run(c.id,id));});
  episodes.forEach(e=>{entity.run(e.id,'MEDIA_EPISODES',e.verification_status,JSON.stringify(e));db.prepare('DELETE FROM entity_sources WHERE entity_id=?').run(e.id);e.source_ids.forEach(id=>entitySource.run(e.id,id));});
  const sha=createHash('sha256').update(JSON.stringify({sources,claims,episodes})).digest('hex');
  db.prepare('INSERT INTO import_batches VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET input_sha256=excluded.input_sha256,source_count=excluded.source_count,claim_count=excluded.claim_count,episode_count=excluded.episode_count').run('2026-10-23-r01',sha,sources.length,claims.length,episodes.length);
  db.exec('COMMIT');
}catch(e){db.exec('ROLLBACK');throw e;}
const result={integrity:db.prepare('PRAGMA quick_check').get(),foreignKeyErrors:db.prepare('PRAGMA foreign_key_check').all(),sources:db.prepare('SELECT count(*) n FROM sources').get().n,claims:db.prepare('SELECT count(*) n FROM claims').get().n,episodes:db.prepare('SELECT count(*) n FROM entities').get().n,
  verifiedClaims:db.prepare("SELECT count(*) n FROM claims WHERE verification_status='verified_official'").get().n,
  scope:'Provenance core + 15 episode metadata records; not complete 12-module domain schemas. No verification promotion.'};
db.close();
mkdirSync(resolve(root,'output'),{recursive:true});
writeFileSync(resolve(root,'output/research-import.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
