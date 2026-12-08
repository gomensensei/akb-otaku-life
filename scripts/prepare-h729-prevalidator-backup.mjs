import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const target='output/h729/pre-validator-2026-11-23';
if(fs.existsSync(target))throw new Error('Refusing to overwrite H729 validator backup');
fs.mkdirSync(target,{recursive:true});
const files=['output/r15-summary.json','output/r15/research-validation.json'];
const entries=[];
for(const file of files){
  if(!fs.existsSync(file))throw new Error('Missing validator-mutated file: '+file);
  const bytes=fs.readFileSync(file),destination=path.join(target,path.basename(file));
  fs.writeFileSync(destination,bytes);
  entries.push({path:file,backup:path.relative('.',destination).replaceAll('\\','/'),bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase()});
}
fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify({id:'H729-pre-validator',created_at:'2026-11-23',files:entries},null,2)+'\n','utf8');
console.log(`H729 validator backup complete: ${entries.length}/${files.length} files with SHA-256 in ${target}`);
