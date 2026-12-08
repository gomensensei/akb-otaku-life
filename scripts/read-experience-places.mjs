// Same birthplace and seed, two contrasting uses of each object. All progress uses player commands.
import assert from 'node:assert/strict';
import {mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'output','experiences-0.132');
await mkdir(out,{recursive:true});
const server=await createServer({root,configFile:path.join(root,'vite.player.config.mjs'),cacheDir:await mkdtemp(path.join(tmpdir(),'otaku-place-read-')),logLevel:'error',server:{middlewareMode:true,watch:null,hmr:false}});

try {
  const [engine,journal,life,fan,save,paths]=await Promise.all(['engine','player-journal','lived-experiences','fan-life','save','fan-paths'].map(n=>server.ssrLoadModule('/src/sim/'+n+'.ts')));
  assert.match(engine.ENGINE_VERSION,/0\.132/);
  const targets=['library-corner','first-visitor','bag-seam','carried-again','wrong-turn','split-breakfast','care-basket','faraway-sounds'];
  const routes=[];
  async function run(config,variant,fanTrip=false) {
    let g=journal.beginPlayerJournal(engine.create(config)),lastDesk='',restored=false;
    const samples=[],relocations=[],known=new Set();
    const go=cmd=>{g=engine.command(g,cmd);};
    while(!g.state.ended && g.commands.length<4000){
      const s=g.state, p=s.pending;
      if(!p){
        const desired=life.experienceInvitations(s).find(c=>targets.includes(c.id) &&
          !(c.id==='bag-seam' && variant===0 && (s.savings<0.18 || s.freeHours<1.5)));
        if(desired){go({type:'visitExperience',id:desired.id});continue;}
        if(fanTrip && s.date>='2005-12-08' && s.date.slice(0,7)!==lastDesk){
          lastDesk=s.date.slice(0,7);
          for(let i=0;i<4;i++){
            const f=g.state,available=fan.fanDesk(f)?.actions.filter(a=>!a.blocked)??[];
            const preferred=available.find(a=>a.id==='fan-join')??available.find(a=>a.id==='fan-stay')??available.find(a=>a.id.startsWith('fan-event:'));
            if(!preferred)break;
            go({type:'fanAction',id:preferred.id});
          }
          if(!s.annual?.fanHousehold?.partner && !s.annual?.fanPaths?.records?.F13 && paths.fanPathDecision(s,'F13')){
            go({type:'visitFanPath',id:'F13'});continue;
          }
        }
        const lookingForMaterials=config.country==='HK' && variant===0 && engine.age(s)>=17 && !known.has('bag-seam');
        go({type:'advance',months:lookingForMaterials || (fanTrip && s.date>='2005-12-08')?1:12});continue;
      }
      const allowed=p.choices.filter(c=>!engine.choiceReason(s,c));
      if(p.lived){
        const id=p.lived.scene.id;
        if((id==='first-visitor' && config.country==='JP') || (id==='carried-again' && config.country==='HK')){
          const checkpoint=save.encode(g);
          assert.deepEqual(save.decode(checkpoint).state.pending,p);
          await writeFile(path.join(out,'place-'+id+'-'+variant+'.save.json'),checkpoint);
        }
        const preferred=allowed.find(c=>c.id===p.id+':'+variant);
        const waitForHandle=id==='bag-seam' && variant===0 && !preferred;
        const choice=preferred??(waitForHandle?allowed.find(c=>c.id.endsWith(':pass')):undefined)??allowed.find(c=>!c.id.endsWith(':pass'))??allowed[0];
        go({type:'choose',id:choice.id});
        if(targets.includes(id) && !choice.id.endsWith(':pass')){
          const memory=g.state.annual.experiences.memories.at(-1);
          assert.equal(memory.id,id);
          if(id==='wrong-turn')assert.ok(relocations.length,'A move story must follow a relocation that the player chose');
          if(id==='first-visitor')assert.ok(known.has('library-corner'));
          if(id==='carried-again')assert.ok(known.has('bag-seam'));
          known.add(id);
          samples.push({...memory,setup:p.text,shown:p.choices.map(c=>c.label),cost:choice.cost,hours:choice.time,
            deltaCash:+(g.state.savings-s.savings).toFixed(3)});
          if(!restored && (id==='first-visitor'||id==='carried-again')){
            const restoredGame=save.decode(save.encode(g));
            assert.deepEqual(restoredGame.state.annual.experiences,g.state.annual.experiences);
            assert.deepEqual(restoredGame.state.log,g.state.log);
            g=restoredGame;restored=true;
          }
        }
        continue;
      }
      const preferred=['relocate','care','entry','akb-listen','school-exchange','friend','home','path:F13:join','path:F13:0'];
      const learningToMend=config.country==='HK' && variant===0 && s.skills.craft<6;
      const training=learningToMend?(allowed.find(c=>c.effect.practice==='craft')??
        (s.job && !s.learning?allowed.find(c=>c.effect.training):undefined)):undefined;
      const choice=training ?? preferred.map(id=>allowed.find(c=>c.id===id)).find(Boolean)
        ??allowed.find(c=>c.effect.career)
        ??allowed.find(c=>c.id.includes('craft')||c.effect.careLoad>0)
        ??allowed[0];
      go({type:'choose',id:choice.id});
      if(choice.effect.relocate){
        assert.notEqual(s.residence.prefecture,g.state.residence.prefecture);
        assert.ok(g.state.rng.counters['life.move']>(s.rng.counters['life.move']??0));
        relocations.push({date:s.date,choice:choice.label,from:s.residence.prefecture,to:g.state.residence.prefecture});
      }
    }
    assert.ok(g.state.ended);
    for(const m of samples){
      const row=g.state.log.find(r=>engine.monthsBetween(m.date,r.date)>=6 && r.text.includes(m.echo));
      m.publishedOn=row?.date??null;
      if(engine.monthsBetween(m.date,g.state.date)>6)assert.ok(row,'Missing echo '+m.id);
    }
    const result={seed:config.seed,country:config.country,birthYear:config.birthYear,variant,fanTrip,end:g.state.date,commands:g.commands.length,restored,relocations,samples};
    routes.push(result);
    console.log(config.seed,variant,[...known].join(','),'relocations',relocations.length);
  }
  const base={seed:'origin-start-4',birthYear:1974,country:'JP',prefecture:'JP-19',preset:'exploratory',healthStories:false,mode:'FAN_LIFE'};
  const overseas={...base,seed:'letter-and-fare',country:'HK',prefecture:undefined,birthYear:1985};
  if(process.argv.includes('--refresh-handle')){
    const previous=JSON.parse(await readFile(path.join(out,'place-routes.json'),'utf8'));
    assert.equal(previous.edition,engine.ENGINE_VERSION);
    routes.push(...previous.routes.filter(r=>r.country!=='HK'||r.variant!==0));
    await run(overseas,0,true);
  }else{
    for(const variant of [0,1])await run(base,variant);
    for(const variant of [0,1])await run(overseas,variant,true);
  }
  const seen=()=>new Set(routes.flatMap(r=>r.samples.map(s=>s.id)));
  for(let i=0;i<6 && targets.some(id=>!seen().has(id));i++)
    await run({...base,seed:'place-route-'+i,birthYear:1971+i},i%2,!seen().has('faraway-sounds'));
  const covered=seen();
  for(const id of ['wrong-turn','first-visitor','carried-again'])assert.ok(covered.has(id),id+' not reached');
  routes.sort((a,b)=>a.country.localeCompare(b.country)||a.variant-b.variant);
  for(const route of routes)assert.ok(route.restored);
  const old=save.decode(await readFile(path.join(root,'output/everyday-0.131/browser/pear.save.json'),'utf8'));
  const next=journal.beginPlayerJournal(old);
  assert.deepEqual(next.state.log,old.state.log);assert.deepEqual(next.state.pending,old.state.pending);
  assert.deepEqual(next.state.annual.gifts,old.state.annual.gifts);assert.deepEqual(next.state.annual.experiences?.memories??[],[]);
  assert.deepEqual(save.decode(save.encode(next)),next);
  const saved={edition:engine.ENGINE_VERSION,covered:[...covered],missing:targets.filter(id=>!covered.has(id)),migration:{date:old.state.date,log:old.state.log.length,pending:old.state.pending?.title},routes};
  await writeFile(path.join(out,'place-routes.json'),JSON.stringify(saved,null,2)+'\n');
}finally{await server.close();}
