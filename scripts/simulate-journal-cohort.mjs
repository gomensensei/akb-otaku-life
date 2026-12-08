import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const output=path.join(root,'output/journal-qa/paired-lives.json');
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,18);
const cacheDir=await mkdtemp(path.join(tmpdir(),'otaku-journal-cohort-'));
const server=await createServer({root,cacheDir,configFile:path.join(root,'vite.player.config.mjs'),logLevel:'error',server:{middlewareMode:true,watch:null,hmr:false}});
try {
  const [engine,birth,annual,fan]=await Promise.all(['/src/sim/engine.ts','/src/ui/random-birth.ts','/src/sim/annual-life.ts','/src/sim/fan-life.ts'].map(id=>server.ssrLoadModule(id)));
  const {create,command,choiceReason,age}=engine;
  // Stratify genuine random births so that each age band contains Japanese and overseas lives.
  const seeds=[];
  for (const [min,max] of [[1960,1975],[1976,1990],[1991,2003],[2004,2012]]) {
    const counts=[0,0];
    for (let i=0;counts.some(count=>count<2)&&i<5000;i++) {
      const config=birth.randomBirth('annual-pairs-'+i);
      if (config.birthYear<min || config.birthYear>max) continue;
      const jp=Number(create(config).state.residence.country==='JP');
      if(counts[jp]<2){counts[jp]++;seeds.push(config);}
    }
    assert.deepEqual(counts,[2,2]);
  }
  function pickDaily(s,outgoing) {
    const p=s.pending;
    const available=p.choices.filter(c=>!choiceReason(s,c));
    const ids=outgoing?
      ['entry','annual:promotion:take','annual:hours:take','annual:yard:play','annual:teams:lead','annual:club:try','annual:exam:play','annual:reconnect:call','home','akb-buy','school-exchange','family-share']:
      ['college','annual:promotion:teach','annual:hours:cap','annual:yard:pair','annual:teams:invite','annual:club:stay','annual:exam:study','annual:reconnect:letter','akb-listen','school-listen','family-other','pause'];
    for (const wanted of ids) {const match=available.find(c=>c.id===wanted);if(match)return match;}
    if (p.rule==='career' && s.job) return available.find(c=>c.id===(outgoing?'rest':'training'))??available[0];
    if (!s.job) {const job=available.find(c=>c.effect.career);if(job)return job;}
    const preferred=outgoing?['friend','share','accept','attend','apply','group','invite']:['rest','note','home','plan','own','sleep','watch','keep'];
    for (const word of preferred) {const match=available.find(c=>c.id.includes(word));if(match)return match;}
    return available[0];
  }
  function visitDesk(game,outgoing,stats) {
    for(let i=0;i<6;i++) {
      const s=game.state, f=s.fanLife, desk=fan.fanDesk(s);
      if(!desk)return game;
      const choices=desk.actions.filter(c=>!c.blocked);
      const ids=choices.map(c=>c.id);
      const find=id=>ids.includes(id)?id:undefined;
      const prefix=id=>ids.find(value=>value.startsWith(id));
      let id;
      if(f?.page==='members')id=prefix('fan-member:');
      else if(f?.page==='event') {
        const hasTicket=Object.values(f.tickets).some(n=>n>0);
        id=find('fan-book-three')??find('fan-book')??(!hasTicket?find(outgoing?'fan-ticket:3':'fan-ticket:1'):undefined)??find('fan-stay');
      } else if(f?.page==='recall') id=ids.find(a=>a!=='fan-home');
      else if(f?.page==='records') id=ids.find(a=>outgoing?/buy|copy|copies/.test(a):/lend|loan|share/.test(a))??find('fan-home');
      else id=find('fan-join')??find('fan-pick')??(outgoing?prefix('fan-event:'):undefined)??
        (outgoing&&f?.main&&!f?.others.length?find('fan-add'):undefined)??
        (!outgoing?find('fan-recall'):undefined)??find('fan-invite')??find('fan-listen')??find('fan-records');
      if(!id||id==='fan-home')return game;
      game=command(game,{type:'fanAction',id});
      stats[id.split(':')[0]]=(stats[id.split(':')[0]]??0)+1;
      if (id.startsWith('fan-member:')||['fan-book','fan-book-three','fan-stay','fan-invite','fan-listen'].includes(id)||f?.page==='recall'||f?.page==='records')return game;
    }
    return game;
  }
  function run(config,outgoing) {
    let game=command(create(config),{type:'beginJournal'});
    let lastDesk='',displaced=false,rehires=0,losses=0,promotions=0;
    const jobs=new Set(),actions={},blocked=[];
    while(!game.state.ended && game.commands.length<3600) {
      let s=game.state;
      const month=Number(s.date.slice(5,7));
      const ym=s.date.slice(0,7);
      if(lastDesk!==ym && s.date>='2005-12-08' && (month%(outgoing?2:4)===0||fan.fanDesk(s)?.actions.some(a=>a.id.startsWith('fan-event:')))) {
        lastDesk=ym;game=visitDesk(game,outgoing,actions);s=game.state;
      }
      const action=s.pending?pickDaily(s,outgoing):null;
      if(s.pending&&!action){blocked.push({date:s.date,rule:s.pending.rule,reasons:s.pending.choices.map(c=>choiceReason(s,c))});break;}
      const next=command(game,action?{type:'choose',id:action.id}:{type:'advance',months:12});
      const end=next.state;
      if (end.annual.lastJobLost && end.annual.lastJobLost!==s.annual.lastJobLost) {losses++;displaced=true;}
      if (end.job){jobs.add(end.job);if(displaced&&!s.job){rehires++;displaced=false;}}
      if (end.annual.grade>s.annual.grade)promotions++;
      game=next;
    }
    const s=game.state,years=s.annual.history.map(h=>h.year),expectYears=2026-config.birthYear+1;
    const journal=s.log.filter(row=>row.causes.some(c=>/^\d{4} 年的生活$/.test(c)));
    const actualYears=years.length===expectYears && years.every((v,i)=>v===config.birthYear+i);
    return {seed:config.seed,birth:config.birthYear,country:s.origin.birthplace.country,family:s.origin.family.resources,
      style:outgoing?'帶班及現場參與':'進修及在宅',end:s.date,ended:s.ended,age:age(s),years:years.length,expectedYears:expectYears,
      yearlyGaps:!actualYears,annualStories:journal.length,blocked,commands:game.commands.length,jobs:[...jobs],
      promotions,losses,rehires,fanActions:actions,endingVitals:annual.lifeVitals(s),monthlyIncome:annual.formatLifeMoney(s,s.income),
      savings:annual.formatLifeMoney(s,s.savings),circle:s.annual.circle,heat:fan.fanHeat(s),
      historyFingerprint:hash(s.annual.history),storyFingerprint:hash(s.log.filter(r=>r.kind!=='world').map(r=>[r.date,r.text])),
      ranges:Object.fromEntries(['health','happiness','knowledge','relationships','condition'].map(k=>[k,[Math.min(...s.annual.history.map(h=>h[k])),Math.max(...s.annual.history.map(h=>h[k]))]]))};
  }
  const rows=[];
  for(const config of seeds) {
    rows.push(run(config,true),run(config,false));
    console.log(`${rows.length}/32 · ${config.seed}`);
  }
  const sum=key=>rows.reduce((a,b)=>a+b[key],0);
  const summary={seeds:seeds.length,lives:rows.length,ended:rows.filter(r=>r.ended&&r.end==='2026-12-31').length,
    blocked:rows.filter(r=>r.blocked.length).length,years:sum('years'),expectedYears:sum('expectedYears'),yearlyGaps:rows.filter(r=>r.yearlyGaps).length,
    annualStories:sum('annualStories'),expectedAnnualStories:sum('expectedYears')-rows.length,
    storyTrajectories:new Set(rows.map(r=>r.storyFingerprint)).size,statTrajectories:new Set(rows.map(r=>r.historyFingerprint)).size,
    jobTypes:new Set(rows.flatMap(r=>r.jobs)).size,promotions:sum('promotions'),layoffs:sum('losses'),rehiresAfterLayoff:sum('rehires'),
    countries:[...new Set(rows.map(r=>r.country))],fanActions:rows.reduce((t,r)=>t+Object.values(r.fanActions).reduce((a,b)=>a+b,0),0),
    endpointRanges:Object.fromEntries(Object.keys(rows[0].endingVitals).map(k=>[k,[Math.min(...rows.map(r=>r.endingVitals[k])),Math.max(...rows.map(r=>r.endingVitals[k]))]]))};
  await mkdir(path.dirname(output),{recursive:true});
  await writeFile(output,JSON.stringify({engine:engine.ENGINE_VERSION,method:'Two policies use publicly available dated decisions only. Four birth-year bands each contain two natural Japanese and two natural overseas births. Results are scenario coverage, not population estimates.',summary,rows},null,2)+'\n');
  console.log(JSON.stringify(summary));
  assert.equal(summary.ended,rows.length);assert.equal(summary.blocked,0);assert.equal(summary.yearlyGaps,0);
  assert.equal(summary.annualStories,summary.expectedAnnualStories);
} finally {await server.close();}
