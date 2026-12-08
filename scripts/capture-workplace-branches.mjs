// Replay the same playable career twice, changing only the original promotion choice.
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=fileURLToPath(new URL('..',import.meta.url));
const dir=new URL('../output/story-room-0.128/',import.meta.url);
const source=JSON.parse(await readFile(new URL('lead.save.json',dir),'utf8'));
const server=await createServer({root,configFile:root+'/vite.player.config.mjs',logLevel:'error',cacheDir:await mkdtemp(join(tmpdir(),'otaku-work-years-')),
  server:{middlewareMode:true,watch:null,hmr:false}});
try {
  const {create,command,choiceReason}=await server.ssrLoadModule('/src/sim/engine.ts');
  const {encode,decode}=await server.ssrLoadModule('/src/sim/save.ts');
  const {monthsToNewYear}=await server.ssrLoadModule('/src/sim/player-journal.ts');
  let game=create(source.initial,source.engine);
  const fork=source.commands.findIndex(c=>c.id==='annual:promotion:take');
  assert.ok(fork>=0);
  for(const c of source.commands.slice(0,fork))game=command(game,c);
  const former=game.state.workplace?.startedAt;
  const alternate=game.state.pending?.choices.find(c=>c.id==='annual:promotion:teach');
  assert.ok(alternate && !choiceReason(game.state,alternate));
  game=command(game,{type:'choose',id:alternate.id});
  // Keep the actual later inputs whenever this version of the life still offers them.
  for(const c of source.commands.slice(fork+1)){
    if(c.type==='choose' && !game.state.pending?.choices.some(x=>x.id===c.id && !choiceReason(game.state,x)))break;
    if(c.type==='advance' && game.state.pending)break;
    game=command(game,c);
  }
  for(let turn=0; turn<400 && !game.state.ended; turn++){
    const s=game.state;
    assert.equal(s.workplace?.startedAt,former,'The original employment ended before the meeting.');
    const choices=s.pending?.choices.filter(c=>!choiceReason(s,c));
    if(choices?.some(c=>c.id.endsWith(':reunion'))){
      assert.equal(s.annual.personal.workYears.role,'teach');
      const data=encode(game);
      assert.equal(encode(decode(data)),data);
      await writeFile(new URL('teach.save.json',dir),data);
      console.log('Same appointment, alternative teach choice at command',fork,'reunion on',s.date);
      break;
    }
    game=command(game,choices?{type:'choose',id:(choices.find(c=>c.id==='rest')??choices[0]).id}:
      {type:'advance',months:monthsToNewYear(s.date)});
    if(turn===399 || game.state.ended)throw Error('No meeting along this career.');
  }
} finally {await server.close();}
