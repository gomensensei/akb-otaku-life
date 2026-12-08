import assert from 'node:assert/strict';
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'output','everyday-0.131');
const server=await createServer({root,configFile:path.join(root,'vite.player.config.mjs'),cacheDir:await mkdtemp(path.join(tmpdir(),'otaku-health-')),logLevel:'error',server:{middlewareMode:true,watch:null,hmr:false}});
try{
  const [engine,journal,health,save]=await Promise.all(['engine','player-journal','everyday-health','save'].map(name=>server.ssrLoadModule('/src/sim/'+name+'.ts')));
  const config=(seed,healthStories)=>({seed,birthYear:1960,country:'JP',prefecture:'JP-19',preset:'conservative',healthStories,mode:'FAN_LIFE'});
  // Repeat the same naturally qualifying births for every subsequent reading.
  // This selection deliberately enriches rare stories; it is not a prevalence estimate.
  const colourSeed='health-reader-375',appendixSeed='health-reader-14';
  await mkdir(out,{recursive:true});
  const verified=new Set(),saved=new Set(),routes=[];
  let friendship;
  function ordinary(s){
    const choices=s.pending.choices.filter(c=>!engine.choiceReason(s,c));
    const ids=['home','college','friend','study','school-exchange','akb-ignore'];
    return choices.find(c=>c.effect.friend)??choices.find(c=>c.id.endsWith(':no'))??ids.map(id=>choices.find(c=>c.id===id)).find(Boolean)??choices[0];
  }
  const choose=(g,id)=>engine.command(g,{type:'choose',id});
  async function play(seed,consent,untilAge){
    let g=engine.command(engine.create(config(seed,consent),engine.JOURNAL_131_VERSION),{type:'beginJournal'});
    const events=[],counts={},echoes=[];
    const age=()=>engine.age(g.state);
    while(!g.state.ended && age()<untilAge){
      const s=g.state,p=s.pending;
      if(!p){g=engine.command(g,{type:'advance',months:12});continue;}
      if(!p.id.startsWith('health-life:')){g=choose(g,ordinary(s).id);continue;}
      const kind=p.id.split(':')[1];
      counts[kind]=(counts[kind]??0)+1;
      if(kind==='appendix')assert.ok(consent);
      if(['colour','appendix'].includes(kind) && !saved.has(kind)){
        const raw=save.encode(g);
        assert.equal(save.decode(raw).state.pending.id,p.id);
        await writeFile(path.join(out,kind+'.save.json'),raw+'\n','utf8');
        saved.add(kind);
      }
      const friendAnswer=p.choices.find(c=>c.id.endsWith(':news'));
      const answer=!friendship && friendAnswer?friendAnswer:p.choices[0];
      if(answer===friendAnswer){
        const helper=s.annual.everydayHealth.offered.helper;
        const after=choose(g,answer.id);
        const beforeBond=s.friends.find(f=>f.id===helper.id).closeness;
        const afterBond=after.state.friends.find(f=>f.id===helper.id).closeness;
        assert.equal(afterBond,Math.min(100,beforeBond+2));
        const text=after.state.annual.everydayHealth.echoes.find(e=>e.kind===kind).text;
        friendship={seed,kind,date:s.date,friend:helper.name,beforeBond,afterBond,answer:answer.label,text};
      }
      if(!verified.has(kind)){
        const branches=p.choices.map(c=>{
          const branch=choose(g,c.id),h=branch.state.annual.everydayHealth;
          const memory=h.memories[kind],later=h.echoes.find(e=>e.kind===kind);
          if(c.id.endsWith(':skip'))assert.equal(later,undefined);
          else assert.equal(memory.action,c.id.split(':').at(-1));
          return {label:c.label,after:branch.state.annual.feeling,later:later?.text};
        });
        assert.equal(new Set(branches.map(b=>b.after)).size,branches.length);
        events.push({kind,date:s.date,age:age(),title:p.title,intro:p.text,branches});
        echoes.push({kind,text:branches.find(b=>b.label===answer.label).later});
        verified.add(kind);
      }
      g=choose(g,answer.id);
    }
    for(const e of echoes){
      const page=g.state.log.find(l=>l.text.includes(e.text));
      assert.ok(page,'missing callback for '+e.kind);
      events.find(r=>r.kind===e.kind).laterDate=page.date;
    }
    if(friendship?.seed===seed && !friendship.laterDate)friendship.laterDate=g.state.log.find(l=>l.text.includes(friendship.text))?.date;
    routes.push({seed,consent,birth:g.state.origin.birthDate,through:g.state.date,commands:g.commands.length,counts,events});
  }
  await play(colourSeed,false,60);
  await play(appendixSeed,true,15);
  await play(appendixSeed,false,15);
  assert.deepEqual([...verified].sort(),['appendix','cold','colour','flu','near','teeth']);
  assert.ok(routes[1].counts.appendix && !routes[2].counts.appendix);
  assert.ok(friendship?.laterDate,'no lived callback from a close friend');
  const distribution={total:100000,colour:0,teeth:0};
  for(let i=0;i<distribution.total;i++){
    const t=health.healthAtBirth('birth-'+i,'1980-02-12');
    distribution.colour+=Number(t.colourVision);distribution.teeth+=Number(t.childhoodCaries);
  }
  const result={edition:engine.JOURNAL_131_VERSION,distribution,friendship,routes};
  await writeFile(path.join(out,'health-routes.json'),JSON.stringify(result,null,2)+'\n','utf8');
  console.log(JSON.stringify({distribution,friendship,routes:routes.map(({seed,consent,through,commands,counts})=>({seed,consent,through,commands,counts}))}));
}finally{await server.close();}
