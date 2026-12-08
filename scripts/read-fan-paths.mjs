// Play the archived 36 lives and additional directed starts exclusively through player commands.
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,readFile,readdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out=path.join(root,'output','fan-paths-0.130');
const read=async file=>JSON.parse(await readFile(file,'utf8'));
async function write(rel,data){
  const file=path.join(out,rel);await mkdir(path.dirname(file),{recursive:true});
  await writeFile(file,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n','utf8');
}
const ref=await read(path.join(root,'output','story-room-0.128','index.json'));
assert.equal(ref.rows.length,36);
const roles=[
  {name:'我想有人等我上場',ids:['entry','home','akb-buy','school-exchange','play','lead','try','take','network','start','go','call','group','akb-echo','friend','family-share'],fallback:['attend','apply','accept','share']},
  {name:'我想替一個人留位',ids:['college','home','akb-listen','school-exchange','pair','invite','show','teach','friend','group','network','split','call','akb-echo','family-share'],fallback:['friend','share','exchange','listen']},
  {name:'我想守住下班後的生活',ids:['college','akb-ignore','school-listen','watch','learn','finish','study','own','cap','plan','train','letter','sleep','pause','lottery-home','akb-echo-skip'],fallback:['rest','home','skip','pass','own','note']}
];
const targets=[
  {id:'T01',focus:'return',seed:'reading-room-dec06-6',birthYear:1993,role:0},
  {id:'T02',focus:'farm',seed:'farm-fukushima-07',birthYear:1988,country:'JP',prefecture:'JP-07',role:0},
  {id:'T03',focus:'marriage',seed:'married-before-radio',birthYear:1977,role:1},
  {id:'T04',focus:'access',seed:'pencil-before-ticket',birthYear:1988,country:'JP',prefecture:'JP-13',role:0},
  {id:'T05',focus:'club',seed:'talk-after-the-meeting',birthYear:1989,country:'HK',role:0},
  {id:'T06',focus:'overseas',seed:'letter-and-fare',birthYear:1989,country:'HK',role:1},
  {id:'T08',focus:'return',seed:'reading-room-dec06-6',birthYear:1992,country:'JP',prefecture:'JP-13',role:1},
  {id:'T09',focus:'student',seed:'life-choice-7',birthYear:1990,country:'JP',prefecture:'JP-13',role:0},
  {id:'T10',focus:'chair',seed:'reading-room-dec06-6',birthYear:1975,country:'JP',prefecture:'JP-14',role:0},
  {id:'T11',focus:'farm',seed:'farm-fukushima-07',birthYear:1976,country:'JP',prefecture:'JP-07',role:0},
  {id:'T07',focus:'student',seed:'student-on-a-budget',birthYear:1991,country:'HK',role:1},
];
// Directed starts use real birth settings. A student leaves cash untouched until enrolment.
for(const [i,n] of [1,5,9,10,12,26,50,57,77,79,91,96].entries()){
  targets.push({id:'T'+(20+i),focus:'student',seed:'life-choice-'+n,birthYear:1992,country:'JP',prefecture:'JP-13',role:i%2});
}
targets.push({id:'T12',focus:'farm',seed:'farm-fukushima-07',birthYear:1976,country:'JP',prefecture:'JP-07',role:0,planStart:'2007-07-01'});
targets.push({id:'T13',focus:'lonely',seed:'reading-room-dec06-6',birthYear:1975,role:2});
targets.push({id:'T32',focus:'student',seed:'life-choice-79',birthYear:1992,country:'JP',prefecture:'JP-13',role:1,replies:{F02:0}});
targets.push({id:'T33',focus:'return',seed:'reading-room-dec06-6',birthYear:1992,country:'JP',prefecture:'JP-13',role:1,replies:{F05:0}});
for(const [offset,planStart] of ['2016-01-01','2015-12-01','2016-09-01'].entries()){
  targets.push({id:'T'+(34+offset),focus:'farm',seed:'farm-fukushima-07',birthYear:1976,country:'JP',prefecture:'JP-07',role:0,planStart});
}
const base=ref.rows.map(r=>({id:r.id,seed:r.seed,role:roles.findIndex(p=>p.name===r.role),ref:r}));
const flags=process.argv.slice(2);
const req=flags.find(a=>a.startsWith('--only='))?.slice(7).split(',');
const subset=(flags.includes('--targets')?targets:flags.includes('--cohort')?base:[...base,...targets]).filter(r=>!req||req.includes(r.id));
const server=await createServer({root,configFile:path.join(root,'vite.player.config.mjs'),cacheDir:await mkdtemp(path.join(tmpdir(),'otaku-path-reading-')),logLevel:'error',server:{middlewareMode:true,watch:null,hmr:false}});
try{
  const [engine,birth,journal,fan,paths,save]=await Promise.all(['sim/engine','ui/random-birth','sim/player-journal','sim/fan-life','sim/fan-paths','sim/save'].map(m=>server.ssrLoadModule('/src/'+m+'.ts')));
  const version=engine.JOURNAL_130_VERSION;assert.equal(paths.fanPaths(version).length,17);
  const checkpointSeen=new Set(), forks=new Set(), conflicts=new Set();
  async function forkInvitation(game,path,run){
    const other=path==='F09'?'F15':path==='F15'?'F09':undefined;
    if(forks.has(path) && (!other||conflicts.has(path)))return;
    const pick=(g,a)=>engine.command(g,{type:'choose',id:'path:'+path+':'+a});
    const open=g=>engine.command(g,{type:'visitFanPath',id:path});
    const record=g=>g.state.annual.fanPaths.records[path];
    const declined=pick(game,'no'), held=pick(game,'later');
    assert.equal(record(declined).phase,'declined');
    assert.equal(paths.fanPathDecision(declined.state,path),null);
    assert.equal(record(held).phase,'deferred');
    if(path==='F15' && flags.includes('--check-contacts') && conflicts.size<2){
      let adult=held;
      // The overseas invitation can precede the local club's adult social season by years.
      for(let i=0;i<240 && !adult.state.ended;i++){
        const s=adult.state;
        if(!s.pending && ['F09','F15'].every(k=>paths.fanPathDecision(s,k)?.choices.some(c=>c.id.endsWith(':join')))){
          for(const [first,next] of [['F09','F15'],['F15','F09']]){
            const visit=(g,k)=>engine.command(g,{type:'visitFanPath',id:k});
            const reply=(g,k,a)=>engine.command(g,{type:'choose',id:'path:'+k+':'+a});
            const one=reply(visit(adult,first),first,'join');
            const left=reply(visit(one,first),first,'pause');
            const two=reply(visit(left,next),next,'join');
            const back=visit(two,first),again=back.state.pending.choices.find(c=>c.id.endsWith(':join'));
            const reason=engine.choiceReason(back.state,again);
            assert.ok(reason);assert.throws(()=>reply(back,first,'join'));
            await write('choice-checks/conflict-'+first+'.json',{run,date:s.date,path:first,other:next,reason});
            conflicts.add(first);
          }
          break;
        }
        if(!s.pending){adult=engine.command(adult,{type:'advance',months:1});continue;}
        const opts=s.pending.choices.filter(c=>!engine.choiceReason(s,c));
        const next=opts.find(c=>c.id.endsWith(':later'))??opts.find(c=>c.id.endsWith(':no'))??opts.find(c=>c.id==='home')??opts[0];
        adult=engine.command(adult,{type:'choose',id:next.id});
      }
    }
    const joined=pick(open(held),'join');
    assert.equal(record(joined).phase,'active');
    const paused=pick(open(joined),'pause');
    assert.equal(record(paused).phase,'paused');
    const resumed=pick(open(paused),'join');
    assert.equal(record(resumed).phase,'active');
    assert.equal(record(resumed).entered,record(joined).entered);
    if(path==='F10'){assert.equal(resumed.state.debt,joined.state.debt);assert.equal(resumed.state.savings,joined.state.savings);}
    if(other && !conflicts.has(path) && paths.fanPathDecision(paused.state,other)?.choices.some(c=>c.id==='path:'+other+':join')){
      const second=engine.command(paused,{type:'visitFanPath',id:other});
      const involved=engine.command(second,{type:'choose',id:'path:'+other+':join'});
      const attempt=open(involved),join=attempt.state.pending.choices.find(c=>c.id==='path:'+path+':join');
      const reason=engine.choiceReason(attempt.state,join);
      assert.ok(reason);assert.throws(()=>pick(attempt,'join'));
      assert.equal(record(attempt).phase,'paused');
      conflicts.add(path);await write('choice-checks/conflict-'+path+'.json',{run,date:game.state.date,path,other,reason});
    }
    forks.add(path);
    await write('choice-checks/'+path+'.json',{run,path,date:game.state.date,held:record(held),joined:record(joined),paused:record(paused),resumed:record(resumed),declined:record(declined)});
  }
  async function run(profile){
    const {id,seed,focus,role}=profile,policy=roles[role];
    const config=birth.randomBirth(seed,true);
    for(const key of ['birthYear','country','prefecture'])if(profile[key]!==undefined)config[key]=profile[key];
    let g=engine.command(engine.create(config,version),{type:'beginJournal'});
    if(profile.ref){assert.equal(g.state.origin.birthDate,profile.ref.birth);assert.equal(g.state.origin.birthplace.country,profile.ref.country);}
    const steps=[],payoffs=[],thresholds=[],relations=[],blocked=[],diagnostics={},roleLabels=policy.name;
    const checkpoints=[],blockedKeys=new Set(),study=[],fandomChanges=[],tripPlans=[];
    async function checkPoint(g,tag){
      if(checkpointSeen.has(tag))return;
      const file='checkpoints/'+id+'-'+tag+'.save.json';
      const encoded=save.encode(g);
      // The import replays from birth and checks the entire snapshot.
      assert.equal(save.decode(encoded).state.date,g.state.date);
      checkpointSeen.add(tag);await write(file,encoded);checkpoints.push({date:g.state.date,file});
    }
    const pathFor=(s,id)=>s.annual?.fanPaths?.records[id];
    const held=s=>Object.values(s.fanLife?.copies??{}).reduce((n,a)=>n+a,0);
    let lastDesk='';
    function deskChoice(s,step){
      const a=fan.fanDesk(s)?.actions.filter(x=>!x.blocked)??[];
      const get=(...ids)=>ids.map(k=>a.find(c=>c.id===k)).find(Boolean);
      if(focus==='student' && engine.age(s)<18)return s.fan.active?undefined:get('fan-join');
      if(focus==='return' && !pathFor(s,'F05')?.entered){
        if(engine.age(s)>=16 && s.fan.active){const pause=get('fan-pause');if(pause){return pause;}return get('fan-home');}
        if(engine.age(s)>=16)return;
      }
      if(focus==='marriage'&&!s.annual?.fanHousehold?.married)return;
      if(role===2)return;
      const page=s.fanLife?.page;
      if(focus==='farm' || focus==='chair' || focus==='return' && pathFor(s,'F05')?.entered){
        const rec=pathFor(s,focus==='farm'?'F13':focus==='chair'?'F07':'F05');
        const hasTime=focus!=='farm'||rec?.entered && s.date.slice(0,4)-rec.entered.slice(0,4)>=3 && s.date>=rec.entered.replace(/^\d{4}/,String(Number(rec.entered.slice(0,4))+3));
        if(!hasTime || !rec?.entered)return !s.fan.active?get('fan-join'):undefined;
        if(s.fanLife?.reserved)return;
        const evt=a.find(c=>c.id.startsWith('fan-event:'));
        if(page==='event')return get('fan-book','fan-ticket:1','fan-shift','fan-home');
        return evt??get('fan-join','fan-pick')??(page!=='home'?get('fan-home'):undefined);
      }
      if(page==='members')return a.filter(c=>c.id.startsWith('fan-member:'))[role]??a.find(c=>c.id.startsWith('fan-member:'));
      if(page==='event')return get('fan-book','fan-ticket:'+(role===0?'3':'1'),'fan-stay');
      if(page==='records')return (role===1?get('fan-lend'):null)??get('fan-buy:1','fan-listen');
      if(page==='recall')return get(role===1?'fan-tell':'fan-keep');
      if(step>0)return;
      if(focus==='return' && engine.age(s)<=15 && s.fanLife?.main)return get('fan-records');
      if(focus==='farm' && !pathFor(s,'F13')?.entered && s.fanLife?.main)return;
      if(['student','access','marriage','club','overseas'].includes(focus) && !held(s) && s.fan.active)return get('fan-records','fan-pick');
      return get('fan-join','fan-pick')??a.find(c=>c.id.startsWith('fan-event:'))??get('fan-recall',...(role===0&&!s.fanLife?.others.length?['fan-add']:[]),'fan-records','fan-invite');
    }
    function pick(s,options){
      const p=s.pending;
      if(p.id.startsWith('fanpath:')){
        const key=p.id.slice(8);
        if(focus==='student' && key==='F06')return options.find(c=>c.id.endsWith(':no'))??options[0];
        if((focus==='farm'||focus==='chair') && ['F06','F10','F14','F16'].includes(key))return options.find(c=>c.id.endsWith(':no'))??options[0];
        if(focus==='return' && !pathFor(s,'F05')?.entered && key!=='F05')return options.find(c=>c.id.endsWith(':no'));
        if(focus==='marriage' && !s.annual?.fanHousehold?.married && ['F09','F15'].includes(key))return options.find(c=>c.id.endsWith(':no'));
        if(focus==='farm' && key==='F13' && profile.planStart){
          const joined=pathFor(s,key)?.entered;
          if(!joined && s.date<profile.planStart)return options.find(c=>c.id.endsWith(':later'));
          if(joined && !s.fanLife?.recall.some(m=>m.kind==='show'))return options.find(c=>c.id.endsWith(':pause'))??options.find(c=>c.id.endsWith(':later'))??options[0];
        }
        const preferred=String(profile.replies?.[key]??(role===1 || focus==='lonely' && key==='F04'?1:0));
        return options.find(c=>c.id.endsWith(':join'))??options.find(c=>c.id.endsWith(':'+preferred))??options[0];
      }
      if(p.id.startsWith('personal-household:')){
        const want=(focus==='club'||focus==='overseas')&&p.id.endsWith(':meeting')?'no':'yes';
        return options.find(c=>c.id.endsWith(':'+want))??options[0];
      }
      const recent=focus==='return' && engine.age(s)>=16 && !pathFor(s,'F05')?.entered;
      if(recent || focus==='marriage' && !s.annual?.fanHousehold?.married){
        const quiet=options.find(c=>c.id==='akb-ignore'||c.id==='akb-echo-skip'||c.id==='family-other'||c.id==='school-listen'||c.id.includes('-pass'));
        if(quiet)return quiet;
      }
      if(focus==='student' && p.rule==='student_work')return options.find(c=>c.effect.studentWork===false)??options[0];
      if(focus==='student' && p.rule==='education')return options.find(c=>c.id==='college')??options.find(c=>c.id==='explore');
      if(recent && p.rule==='fan_life')return options.find(c=>c.id==='pause')??options[0];
      if(recent){
        const away=options.find(c=>c.effect.pauseFan || /skip|ignore|pass|decline|leave|never/i.test(c.id));
        if(away)return away;
        if(options.some(c=>c.effect.joinFan || c.effect.akb)){
          const quiet=options.find(c=>!c.effect.joinFan && !c.effect.akb);
          if(quiet)return quiet;
        }
      }
      if(focus==='farm'){
        const farmer=options.find(c=>c.effect.career==='farmworker');if(farmer)return farmer;
      }
      for(const key of policy.ids){const c=options.find(c=>c.id===key||c.id.startsWith('annual:')&&c.id.endsWith(':'+key));if(c)return c;}
      if(!s.job){const job=options.find(c=>c.effect.career);if(job)return job;}
      for(const word of policy.fallback){const c=options.find(c=>c.id.includes(word));if(c)return c;}
      return options[0];
    }
    while(!g.state.ended && g.commands.length<4800){
      let s=g.state;
      if(s.date.slice(0,7)!==lastDesk && s.date>='2005-12-08'){
        lastDesk=s.date.slice(0,7);
        for(let step=0;step<3;step++){
          const action=deskChoice(s,step);if(!action)break;
          g=engine.command(g,{type:'fanAction',id:action.id});
          if(action.id==='fan-book')tripPlans.push({event:g.state.fanLife.reserved,date:s.date,origin:s.residence.prefecture??s.residence.country});
          s=g.state;
          if(!['fan-records','fan-pick','fan-add','fan-recall'].includes(action.id)&&!action.id.startsWith('fan-event:')&&!action.id.startsWith('fan-ticket:'))break;
        }
      }
      if(focus==='farm' && s.pending?.rule==='career'){
        const job=await server.ssrLoadModule('/src/sim/jobs.ts');
        const sector=job.JOBS.farmworker.sector;
        if(s.careerFocus!==sector){g=engine.command(g,{type:'careerFocus',sector});continue;}
      }
      if(s.date>='2005-12-08'){
        for(const p of paths.fanPaths(version))if(!diagnostics[p.id] && p.eligible(s,engine.age(s)))diagnostics[p.id]=s.date;
      }
      const target={student:'F02',return:'F05',chair:'F07',farm:'F13',lonely:'F04'}[focus];
      const path=target&&pathFor(s,target);
      const ready=focus==='farm' && profile.planStart ? s.date>=profile.planStart && (!path?.entered || path.phase==='paused' && s.fanLife?.recall.some(m=>m.kind==='show')) : !path;
      if(target && !s.pending && ready && paths.fanPathDecision(s,target)){
        g=engine.command(g,{type:'visitFanPath',id:target});continue;
      }
      const p=s.pending;
      if(p){
        if(p.rule==='education')study.push({date:s.date,cash:s.savings,family:s.household.resources,options:p.choices.map(c=>[c.id,engine.choiceReason(s,c)])});
        const options=p.choices.filter(c=>!engine.choiceReason(s,c));
        const c=pick(s,options);assert.ok(c,id+' '+p.id);
        const reasonFor=choice=>engine.choiceReason(s,choice);
        if(p.id.startsWith('fanpath:')){
          if(!pathFor(s,p.id.slice(8)) && p.choices.some(c=>c.id.endsWith(':join')&&!reasonFor(c)))await forkInvitation(g,p.id.slice(8),id);
          for(const opt of p.choices){const reason=reasonFor(opt);if(reason&&!blockedKeys.has(opt.id)){blocked.push({date:s.date,id:opt.id,reason});blockedKeys.add(opt.id);}}
          if(['F05','F08','F13','F17'].includes(p.id.slice(8))){const stage=c.id.split(':').at(-1);if(stage==='join'||stage==='0'||stage==='1')await checkPoint(g,p.id.slice(8)+'-'+stage);}
        }
        g=engine.command(g,{type:'choose',id:c.id});
        const event={date:s.date,id:c.id,label:c.label,prompt:p.text};
        if(focus==='return' && (s.fan.active!==g.state.fan.active || g.state.fanLife?.last.activity!==s.fanLife?.last.activity))fandomChanges.push({date:s.date,c:c.id,active:g.state.fan.active});
        if(p.id.startsWith('fanpath:'))steps.push({...event,response:pathFor(g.state,p.id.slice(8)).memory});
        else if(p.id.startsWith('personal-household:'))relations.push(event);
        else if(/shared|factor|threshold/.test(p.id)||/shared|factor|threshold/.test(c.id))thresholds.push(event);
      }else g=engine.command(g,{type:'advance',months:journal.monthsToNewYear(s.date)});
      for(const [key,r] of Object.entries(g.state.annual?.fanPaths?.records??{})){
        if(r.phase==='closed' && pathFor(s,key)?.phase!=='closed'){
          const printed=g.state.log.slice(s.log.length).some(row=>row.text.includes(r.memory));
          assert.ok(printed,id+' '+key+' payoff missing from diary');
          payoffs.push({date:r.date,id:key,choice:r.choice,line:r.memory});
        }
      }
    }
    assert.ok(g.state.ended,id+' did not finish');
    const records=g.state.annual?.fanPaths?.records??{};
    const row={id,seed,role:roleLabels,focus:focus??null,birth:g.state.origin.birthDate,country:g.state.origin.birthplace.country,end:g.state.date,
      commands:g.commands.length,endedBeforeCutoff:g.state.date!=='2026-12-31',eligible:diagnostics,steps,payoffs,records,blocked,relations,thresholds,checkpoints,study,fandomChanges,tripPlans,health:g.state.health,visits:g.state.annual?.fanHousehold?.visits??[],shows:g.state.fanLife?.recall.filter(m=>m.kind==='show')??[],family:g.state.origin.family.resources};
    await write('lives/'+id+'.json',row);
    console.log(id,g.state.date,'opened',Object.keys(records).join(','),'paid',payoffs.map(p=>p.id).join(','));
  }
  if(!flags.includes('--report'))for(const p of subset)await run(p);
  const directory=path.join(out,'lives');
  const lives=await Promise.all((await readdir(directory)).filter(p=>p.endsWith('.json')).sort().map(p=>read(path.join(directory,p))));
  const routes=paths.fanPaths(version).map(p=>{
    const eligible=lives.filter(l=>l.eligible[p.id]),opened=lives.filter(l=>l.records[p.id]),joined=opened.filter(l=>l.records[p.id].entered);
    const payoff=joined.flatMap(l=>l.payoffs.filter(r=>r.id===p.id).map(r=>({run:l.id,date:r.date,branch:r.choice})));
    return {id:p.id,title:p.title,eligible:eligible.map(l=>l.id),offered:opened.map(l=>l.id),joined:joined.map(l=>l.id),payoff,branches:[...new Set(payoff.map(l=>l.branch))].sort()};
  });
  const subsetCounts=set=>({runs:set.length,offered:routes.filter(p=>p.offered.some(id=>set.find(l=>l.id===id))).length,
    paid:routes.filter(p=>p.payoff.some(e=>set.find(l=>l.id===e.run))).length});
  const archiveChecks=await readdir(path.join(out,'choice-checks')).catch(()=>[]);
  const result={version,verifiedDecisions:routes.reduce((n,p)=>n+p.branches.length,0),verifiedOptOuts:archiveChecks.filter(f=>/^F\d\d\.json$/.test(f)).length,cohort:subsetCounts(lives.filter(l=>l.id.startsWith('L'))),directed:subsetCounts(lives.filter(l=>l.id.startsWith('T'))),
    total:subsetCounts(lives),mixedLives:lives.filter(l=>l.payoffs.length>=2).map(l=>l.id),thresholdEvents:lives.reduce((n,l)=>n+l.thresholds.length,0),routes};
  await write('coverage.json',result);
  const rows=routes.map(p=>'| '+[p.id,p.title,p.eligible.length,p.offered.length,p.joined.length,p.payoff.length,p.branches.map(i=>i===0?'甲':'乙').join('、')||'—'].join(' | ')+' |');
  const lines=['# 從出生開始的故事重玩','',result.cohort.runs+' 條沿用上次相同的出生種子、家庭、出生日期及三種玩家取向。'+result.directed.runs+' 條另外以特定出生設定、職業選擇或追星習慣試玩。全部由建角開始，經正常指令推進。表中「符合」指曾經滿足初次條件，「出現」指遊戲實際給了選項，「隔年回音」只計已印進日誌的原文。','',
    '| 故事 | 題目 | 符合 | 出現 | 接下 | 隔年回音 | 已讀分岔 |','|---|---|---:|---:|---:|---:|---|',...rows,'',
    '同一人讀到至少兩組故事回音的有 '+result.mixedLives.length+' 條。「甲、乙」是玩家在第二次決定所選的兩個不同選項。每組故事可以延後、暫停或拒絕。表中數字沒有將只讀條件函式當成玩過。','',
    '共讀到 '+result.verifiedDecisions+' 種分岔的多年後原文。另有 '+result.verifiedOptOuts+' 組在同一份真實待選存檔，試過拒絕後停止邀請、延後再接下、暫退再回來。', '',
    '正式拒絕後，該邀約會停止。尚未答應而延後，重開時仍要符合當下條件。暫退出去再回來則沿用原來開始的日子。自動再次邀請至少相隔兩年，玩家可提早在「最近牽掛的事」翻開。應援隊一線與遠距通信一線會重新核對兩人的承諾，已有伴侶或另一段進行中的私人約定，便會出現原因並保留暫停狀態。', '',
    '[逐線紀錄與分類](coverage.json) · [拒絕、暫停與回來的逐組紀錄](choice-checks)',''];
  const exemplar=(id,check,description)=>{
    const life=lives.find(l=>l.id===id);
    if(life && check(life))lines.push('- '+description(life)+' [重玩原文 '+id+'](lives/'+id+'.json)');
  };
  lines.push('## 在遊戲中真正發生過的事','');
  exemplar('T33',l=>l.records.F05?.choice===0 && l.shows?.length>=3,l=>'主角中學後停止追星，'+l.records.F05.entered.slice(0,4)+' 年回坑，其後接任生誕委員長。回坑後實際到過 '+l.shows.map(m=>m.date+' '+m.title.replace(/的第一句話$/,'')).join('、')+'。');
  exemplar('T34',l=>!!l.records.F13?.entered && l.shows?.length && l.records.F13.memory.includes(l.shows[0].date),l=>'主角從 '+l.records.F13.entered+' 記下農務日曆，到 '+l.shows[0].date+' 第一次真正入場。後來翻日曆，這次入場的日期寫進了手帳。');
  exemplar('T10',l=>l.visits?.filter(v=>v.mode==='both').length>=2,l=>'主角帶白色畫簿，坐輪椅入場。同時用到兩種安排的日子有 '+l.visits.filter(v=>v.mode==='both').map(v=>v.date).join('、')+'。');
  exemplar('T03',l=>l.records.F06?.choice===1 && l.end<'2023',l=>'主角與阿言結婚後一起寫床頭歌單。玩家選擇告別，人生在 '+l.end+' 完結。');
  exemplar('L10',l=>l.records.F09?.choice===0 && l.relations.some(v=>v.id==='household:child:yes'),l=>'主角與應援隊的小岑拍拖，後來相約結婚，再在 '+l.relations.find(v=>v.id==='household:child:yes').date.slice(0,4)+' 年成為父母。');
  exemplar('L11',l=>l.records.F09?.choice===1 && l.relations.some(v=>v.id==='household:repair:yes'),()=> '另一位主角越過聯絡名單的使用界線。組員交由別人保管名單，主角後來向對方道歉。');
  for(const id of ['T29','T32'])exemplar(id,l=>l.records.F02?.phase==='closed',l=>'同一位手緊的大學生'+(l.records.F02.choice===0?'做了有酬資料整理。':'為錄音補上文字，後來收到讀者回應。'));
  lines.push('');

  await write('實玩覆核.md',lines.join('\n'));
  console.log('Summary',JSON.stringify({...result,routes:routes.map(p=>p.id+'='+p.payoff.length)}));
}finally{await server.close();}
