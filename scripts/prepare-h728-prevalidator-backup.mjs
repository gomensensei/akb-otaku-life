import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=process.cwd();
const target=path.join(root,'output/h728/pre-validator-2026-11-23');
if(fs.existsSync(target))throw new Error(`Refusing to overwrite existing backup: ${target}`);
fs.mkdirSync(target,{recursive:true});
const files=['output/r15-summary.json','output/r15/research-validation.json'];
const manifest=[];
for(const rel of files){
  const source=path.join(root,rel);
  if(!fs.existsSync(source))continue;
  const bytes=fs.readFileSync(source),copy=path.join(target,path.basename(rel));
  fs.writeFileSync(copy,bytes,{flag:'wx'});
  manifest.push({source:rel,backup:path.relative(root,copy).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(),bytes:bytes.length});
}
if(manifest.length!==files.length)throw new Error(`Expected ${files.length} validator inputs, backed up ${manifest.length}`);
fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify({schema:1,id:'H728-pre-validator-backup',created_at:'2026-11-23',files:manifest},null,2)+'\n',{flag:'wx'});
console.log(`H728 validator pre-backup: ${manifest.length}/${files.length} files copied with SHA-256.`);
