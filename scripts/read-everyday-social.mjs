import assert from 'node:assert/strict';
import {mkdtemp, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'output','everyday-0.131');
const server=await createServer({root,configFile:path.join(root,'vite.player.config.mjs'),cacheDir:await mkdtemp(path.join(tmpdir(),'otaku-social-')),logLevel:'error',server:{middlewareMode:true,watch:null,hmr:false}});
try {
  const engine=await server.ssrLoadModule('/src/sim/engine.ts');
  const journal=await server.ssrLoadModule('/src/sim/player-journal.ts');
  const birth=await server.ssrLoadModule('/src/ui/random-birth.ts');
  const fan=await server.ssrLoadModule('/src/sim/fan-life.ts');
  const save=await server.ssrLoadModule('/src/sim/save.ts');
  async function live(birthYear,i,enthusiast,extraShifts=false){
    const seed=(enthusiast?'倦了也想聽完-':'social-notebook-proof-')+i;
    let g=engine.command(engine.create({...birth.randomBirth(seed,extraShifts),seed,birthYear,country:'JP'},engine.JOURNAL_131_VERSION),{type:'beginJournal'});
    const samples=[],eligible=new Set();let replay=false,lastFanMonth='';
    const advance=cmd=>{g=engine.command(g,cmd);};
    while(!g.state.ended){
      const s=g.state,p=s.pending;
      for(const id of s.annual.everydaySocial?.eligible??[])eligible.add(id);
      if(p){
        if(extraShifts && p.rule==='career' && s.careerFocus!=='agriculture'){
          advance({type:'careerFocus',sector:'agriculture'});continue;
        }
        const possible=p.choices.filter(c=>!engine.choiceReason(s,c));
        if(p.id.startsWith('everyday-social:')){
          const rule=p.id.split(':')[1],m=s.annual.everydaySocial.offer;
          if(!replay){
            assert.equal(save.decode(save.encode(g)).state.pending.id,p.id);replay=true;
            if(!enthusiast && i===0)await writeFile(path.join(out,'browser-social-opening.save.json'),save.encode(g)+'\n');
          }
          const answer=possible.find(c=>c.id===p.id+':'+(i%2))??possible[0];
          advance({type:'choose',id:answer.id});
          const passed=answer.id.endsWith(':pass');
          const memory=passed?undefined:g.state.annual.everydaySocial.memories.at(-1);
          if(memory)assert.equal(memory.date,s.date);
          samples.push({rule,date:s.date,person:m.person.name,prompt:p.text,label:answer.label,paid:answer.cost,passed,later:memory?.later});
        }else{
          const preferred=enthusiast?['friend','akb-buy','entry','work','accept']:i%3===1?['friend','college','study','home']:i%3===2?['entry','accept','friend','home']:[];
          const farm=extraShifts?possible.find(c=>['farmworker','agriculture','orchard'].includes(c.effect.career)):undefined;
          const c=farm??preferred.map(id=>possible.find(x=>x.id===id)).find(Boolean)??(enthusiast && !s.job?possible.find(c=>c.effect.career):undefined)??possible[0];
          advance({type:'choose',id:c.id});
        }
        continue;
      }
      if(enthusiast && s.date>='2005-12' && lastFanMonth!==s.date.slice(0,7)){
        lastFanMonth=s.date.slice(0,7);
        const ownDisc=Object.keys(s.fanLife?.copies??{}).length>0;
        const ids=extraShifts && ownDisc?['fan-join','fan-records','fan-shift']:['fan-join','fan-records','fan-shift','fan-buy:1','fan-listen'];
        for(const id of ids){
          const offer=fan.fanDesk(g.state)?.actions.find(a=>a.id===id && !a.blocked);
          if(offer)advance({type:'fanAction',id});
        }
      }
      advance({type:'advance',months:enthusiast?1:12});
    }
    const month=date=>Number(date.slice(0,4))*12+Number(date.slice(5,7));
    for(const row of samples){
      row.printed=!!row.later && g.state.log.some(l=>month(l.date)-month(row.date)===6 && l.text.includes(row.later));
      if(!row.passed && month(g.state.date)-month(row.date)>6)assert.ok(row.printed,'Missing six-month callback for '+row.date+' '+row.rule);
    }
    console.log(seed,samples.length,[...new Set(samples.map(s=>s.rule))].join(','));
    return {seed,birthYear,end:g.state.date,commands:g.commands.length,replay,eligible:[...eligible],samples};
  }
  if(process.argv.includes('--extra-shifts')){
    const life=await live(1987,0,true,true);
    assert.ok(life.samples.some(row=>row.rule==='short-walk' && row.printed),'No short-walk callback');
    await writeFile(path.join(out,'social-extra-shifts.json'),JSON.stringify(life,null,2)+'\n');
  }else{
    for(const [enthusiast,years] of [[false,[1960,1970,1982,1991,2000,2008,1964,1980,2002]],[true,[1987,1978,1982,1970,1995,1984]]]){
      const lives=[];
      for(const [i,birthYear] of years.entries())lives.push(await live(birthYear,i,enthusiast));
      const all=lives.flatMap(l=>l.samples),themeFamilies=[...new Set(all.map(s=>s.rule))].sort();
      const result={version:engine.JOURNAL_131_VERSION,themeFamilies,total:all.length,printed:all.filter(s=>s.printed).length,lives};
      await writeFile(path.join(out,enthusiast?'social-directed.json':'social-commands.json'),JSON.stringify(result,null,2)+'\n');
    }
  }
}finally{await server.close();}
