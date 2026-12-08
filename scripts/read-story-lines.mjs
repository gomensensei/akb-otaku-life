// Export chronological reading copies using the player's available choices and UI wording.
import {mkdir, mkdtemp, readFile, writeFile, rename} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createServer} from 'vite';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [editionFolder='output/origin-room-0.129/returning',...flags]=process.argv.slice(2);
const frozen=flags.includes('--verify-128');
const destination=path.resolve(root,editionFolder);
const use127=flags.includes('--replay-127') || destination===path.join(root,'output','story-room-0.127');
const use128=frozen || destination===path.join(root,'output','story-room-0.128');
if(use127 && use128)throw new Error('The selected replay version differs from the archived edition.');
const use129=destination===path.join(root,'output','origin-room-0.129','returning');
const use130=['returning','returning-final'].some(d=>destination===path.join(root,'output','fan-paths-0.130',d));
const use131=destination===path.join(root,'output','everyday-0.131','returning');
const use132=destination===path.join(root,'output','experiences-0.132','returning');
const use133=destination===path.join(root,'output','crossings-0.133','returning');
const use134=destination===path.join(root,'output','supper-0.134','final-runs');
const archive=use134 || use133 || use132 || use127 || use128 || use129 || use130 || use131;
const sameBirths=flags.includes('--same-135-starts');
const capture=flags.includes('--capture-examples');
const generationSamples=flags.includes('--capture-generation');
const out=path.resolve(root,editionFolder,'lives');
await mkdir(out,{recursive:true});
const server=await createServer({root,configFile:path.join(root,'vite.player.config.mjs'),
  cacheDir:await mkdtemp(path.join(tmpdir(),'otaku-story-room-')),logLevel:'error',
  server:{middlewareMode:true,watch:null,hmr:false}});
try {
  const [engine,birth,journal,fan,copy,aftermath,ending,places]=await Promise.all(
    ['sim/engine','ui/random-birth','sim/player-journal','sim/fan-life','ui/player-copy','ui/choice-aftermath','ui/life-closing','ui/place-label']
      .map(name=>server.ssrLoadModule('/src/'+name+'.ts')));
  const version=use134?engine.JOURNAL_134_VERSION:use133?engine.JOURNAL_133_VERSION:use132?engine.JOURNAL_132_VERSION:use131?engine.JOURNAL_131_VERSION:use130?engine.JOURNAL_130_VERSION:use129?engine.JOURNAL_129_VERSION:use128?engine.JOURNAL_128_VERSION:use127?engine.JOURNAL_127_VERSION:engine.ENGINE_VERSION;
  const examples=new Set();
  const shiftCheckpoint=flags.includes('--capture-shift-friend');
  const lossCheckpoint=flags.includes('--capture-lost-shift');
  const personalPages=flags.includes('--capture-personal-pages');
  const elderPages=flags.includes('--capture-elder-pages');
  const save=(elderPages || personalPages || lossCheckpoint || capture || generationSamples || shiftCheckpoint) ? await server.ssrLoadModule('/src/sim/save.ts') : undefined;
  const roles=[
    {name:'我想有人等我上場',ids:['entry','home','akb-buy','school-exchange','play','lead','try','take','network','start','go','call','group','akb-echo','friend','family-share'],fallback:['attend','apply','accept','share']},
    {name:'我想替一個人留位',ids:['college','home','akb-listen','school-exchange','pair','invite','show','teach','friend','group','network','split','call','akb-echo','family-share'],fallback:['friend','share','exchange','listen']},
    {name:'我想守住下班後的生活',ids:['college','akb-ignore','school-listen','watch','learn','finish','study','own','cap','plan','train','letter','sleep','pause','lottery-home','akb-echo-skip'],fallback:['rest','home','skip','pass','own','note']}
  ];
  function decide(s,role) {
    const choices=s.pending.choices.filter(c=>!engine.choiceReason(s,c));
    const annual=s.pending.choices.some(c=>c.id.startsWith('annual:'));
    for(const id of role.ids){
      const picked=choices.find(c=>c.id===id || (annual && c.id.endsWith(':'+id)));
      if(picked)return picked;
    }
    if(!s.job){const job=choices.find(c=>c.effect.career);if(job)return job;}
    for(const word of role.fallback){
      const picked=choices.find(c=>c.id.includes(word));if(picked)return picked;
    }
    return choices[0];
  }
  function deskChoice(s,index,step){
    const desk=fan.fanDesk(s);
    if(!desk || index===2)return;
    const available=desk.actions.filter(c=>!c.blocked);
    const exact=(...ids)=>ids.map(id=>available.find(c=>c.id===id)).find(Boolean);
    const page=s.fanLife?.page;
    if(page==='members')return available.filter(c=>c.id.startsWith('fan-member:'))[index]??available.find(c=>c.id.startsWith('fan-member:'));
    if(page==='event')return exact('fan-book','fan-ticket:'+ (index===0?'3':'1'),'fan-stay');
    if(page==='records')return (index===1?exact('fan-lend'):null)??exact('fan-buy:1','fan-listen');
    if(page==='recall')return exact(index===1?'fan-tell':'fan-keep');
    if(step>0)return;
    return exact('fan-join','fan-pick')??available.find(c=>c.id.startsWith('fan-event:'))??
      exact('fan-recall',...(index===0&&!s.fanLife?.others.length?['fan-add']:[]),'fan-records','fan-invite');
  }
  const paired=flags.includes('--paired-years');
  const pairIds=['note','meal','cover','disc','light','fare','teach'];
  const pairs=await server.ssrLoadModule('/src/sim/lived-experiences.ts');
  const configs=[];
  if(paired){
    for(let i=0;configs.length<7;i++){
      const c=birth.randomBirth('paired-years-146-'+i,true);
      if(c.birthYear>=1974 && c.birthYear<=1988)configs.push(c);
    }
  }else if(flags.includes('--generation-births')){
    const starts=await server.ssrLoadModule('/src/ui/origin-starts.ts');
    for(const id of ['hokkaido','osaka','fukuoka','miyagi','taiwan','korea','singapore','malaysia','france','canada','fukui','hong-kong'])configs.push(starts.birthFromSelection(id,true));
  }else for(const [low,high] of [[1960,1975],[1976,1992],[1993,2003],[2004,2012]]){
    const countries=new Set();
    for(let i=0;countries.size<3 && i<6000;i++){
      const c=birth.randomBirth('reading-room-dec06-'+i,true);
      if(c.birthYear<low || c.birthYear>high)continue;
      const country=engine.create(c,sameBirths?engine.JOURNAL_135_VERSION:version).state.origin.birthplace.country;
      if(countries.has(country) || (country!=='JP' && !countries.has('JP') && countries.size===2))continue;
      countries.add(country);configs.push(c);
    }
    assert.equal(countries.size,3);
  }
  const planFork=flags.includes('--l01-plan');
  const index=[];
  for(const config of (planFork?configs.slice(0,1):configs)){
    for(const [branch,role] of (paired?[roles[0],roles[0]]:planFork?roles.slice(0,1):roles).entries()){
      const actor=paired?0:branch;
      const target='paired-'+pairIds[configs.indexOf(config)];
      let forkDate='',prefix='',companion='';
      let game=archive ? engine.command(engine.create(config,version),{type:'beginJournal'}) : journal.beginPlayerJournal(engine.create(config,sameBirths?engine.JOURNAL_135_VERSION:version));
      let recorded=0, lastDesk='', forked=false;
      const lines=[],scenes=[];
      function logNew(){
        const s=game.state;
        for(const row of s.log.slice(recorded)){
          lines.push({date:row.date,kind:row.kind,tone:row.valence,annual:row.causes.some(c=>/^\d{4} 年的生活$/.test(c)),
            text:copy.playerText(places.displayRecordedPlaces(row.text),s)});
        }
        recorded=s.log.length;
      }
      logNew();
      while(!game.state.ended && game.commands.length<4500){
        let s=game.state;
        if(shiftCheckpoint && index.length===5 && !examples.has('worked-together') && s.annual?.shiftFriends?.some(b=>b.favour&&!b.covered)){
          await writeFile(path.join(out,'../L06-before-cover.save.json'),save.encode(game));
          examples.add('worked-together');
        }
        if(personalPages && save && examples.size<6){
          const page=lines.slice(-12).findLast(row=>row.annual && row.date===s.date)?.text??'';
          for(const [name,quote] of [['own-evening','不用預你的位'],['private-notes','留下原頁'],['exam-friend','半塊餅'],['shift-request','把他寫了原因的下半截摺起']]){
            if(!examples.has(name) && page.includes(quote)){
              await writeFile(path.join(out,'../'+name+'.save.json'),save.encode(game));
              examples.add(name);
            }
          }
        }
        if(elderPages && save && index.length===20){
          const annual=lines.slice(-12).findLast(row=>row.annual && row.date===s.date);
          for(const [name,quote] of [['portrait','剩下半日是你的'],['reading','你若是想聽，我現在讀也得']]){
            if(annual?.text.includes(quote) && !examples.has(name)){
              await writeFile(path.join(out,'../'+name+'.save.json'),save.encode(game));
              examples.add(name);
            }
          }
        }
        if(paired && !forkDate && !s.pending && Number(s.date.slice(0,4))>=Math.max(2008,config.birthYear+24)){
          const meeting=pairs.experienceInvitations(s).find(o=>o.id===target);
          if(meeting && s.freeHours>=1){
            prefix=createHash('sha256').update(JSON.stringify(game.commands)).digest('hex');
            game=engine.command(game,{type:'visitExperience',id:target});
            s=game.state;forkDate=s.date;companion=meeting.actor.name;
          }
        }
        const month=s.date.slice(0,7);
        if(lastDesk!==month && s.date>='2005-12-08' && actor!==2){
          lastDesk=month;
          for(let step=0;step<3;step++){
            const option=deskChoice(s,actor,step);if(!option)break;
            const desk=fan.fanDesk(s);
            game=engine.command(game,{type:'fanAction',id:option.id});
            const next=game.state;
            scenes.push({date:s.date,title:'我的推し活',setup:copy.playerText(desk.prompt,s),choice:copy.playerText(option.label,s),
              after:next.fanLife.story!==s.fanLife?.story?copy.playerText(next.fanLife.story,next):''});
            logNew();s=next;
            if(!['fan-records','fan-pick','fan-add','fan-recall'].includes(option.id) && !option.id.startsWith('fan-event:'))break;
          }
        }
        if(s.pending){
          if(generationSamples && save && s.pending.id.startsWith('fanpath:F') && s.pending.id.split(':')[1]>='F18'){
            const id=s.pending.id.split(':')[1];
            if(s.pending.choices.some(c=>c.id==='path:'+id+':join') && !examples.has(id)){
              await writeFile(path.join(out,'../'+id+'.save.json'),save.encode(game));
              examples.add(id);
            }
          }
          if (capture && save) {
            const reunion=s.pending.choices.find(c=>c.id.endsWith(':reunion') && !engine.choiceReason(s,c));
            const kind=use127 && s.annual?.personal?.work?.kind==='promote' ? 'old-journal' : reunion && s.annual?.personal?.workYears?.role;
            if(kind && !examples.has(kind)){
              await writeFile(path.join(out,'../'+kind+'.save.json'),save.encode(game));
              examples.add(kind);
            }
          }
          if(lossCheckpoint && index.length===0 && s.annual?.cue==='layoff' && s.pending.choices.some(c=>c.id==='annual:layoff:network') && !examples.has('before-layoff-choice')){
            await writeFile(path.join(out,'../L01-before-choice.save.json'),save.encode(game));
            examples.add('before-layoff-choice');
          }
          const override=planFork && !forked && s.pending.choices.find(c=>c.id==='annual:layoff:plan');
          if(override)forked=true;
          const picked=(paired && s.pending.id==='lived:'+target?s.pending.choices[branch]:undefined) || override || decide(s,role);assert.ok(picked,s.date+' '+s.pending.title);
          game=engine.command(game,{type:'choose',id:picked.id});
          scenes.push({date:s.date,title:copy.playerText(s.pending.title,s),setup:copy.playerText(s.pending.text,s),
            choice:copy.playerText(picked.label,s),after:copy.playerText(aftermath.choiceAftermath(s,game.state,picked.id),game.state)});
        }else game=engine.command(game,{type:'advance',months:journal.monthsToNewYear(s.date)});
        logNew();
      }
      const s=game.state;
      assert.equal(s.ended,true);
      assert.equal(s.date,'2026-12-31');
      const id='L'+String(index.length+(paired?37:1)).padStart(2,'0');
      if(paired)assert.ok(forkDate && Number(forkDate.slice(0,4))<=2020,'missing mature fork '+target);
      const record={id,...(paired?{forkDate,prefix,target,branch,companion}:{}),seed:config.seed,role:role.name,birth:s.origin.birthDate,dateEnd:s.date,ageAtEnd:engine.age(s),
        place:places.placeName(s.origin.birthplace),country:s.origin.birthplace.country,family:s.origin.family.resources,
        closing:ending.lifeClosingLines(game).map(line=>copy.playerText(line,s)),journal:lines,scenes};
      const file=path.join(out,id+'.json');
      const transcript=JSON.stringify(record,null,1)+'\n';
      if(frozen){
        const reference=await readFile(path.join(root,'output/story-room-0.128/lives',id+'.json'),'utf8');
        assert.ok(transcript===reference,'Original 0.128 transcript differs for '+id);
      }else{
        await writeFile(file+'.tmp',transcript);await rename(file+'.tmp',file);
      }
      const fingerprint=createHash('sha256').update(JSON.stringify(scenes.map(({date,choice})=>[date,choice]))).digest('hex');
      index.push({id,seed:record.seed,birth:record.birth,role:record.role,country:record.country,dateEnd:s.date,journal:lines.length,scenes:scenes.length,fingerprint});
      console.log(id,record.birth,record.country,lines.length,scenes.length);
    }
  }
  assert.equal(new Set(index.map(r=>r.fingerprint)).size,paired?14:planFork?1:36);
  await writeFile(path.join(out,'../index.json'),JSON.stringify({version,...(frozen?{byteIdenticalToArchivedTranscripts:index.length}:{}),rows:index},null,2)+'\n');
} finally {await server.close();}
