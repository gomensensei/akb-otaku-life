import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync,spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {mkdir, mkdtemp, readFile, writeFile, readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out=path.join(root,'output/origin-room-0.129');
const read=async name=>JSON.parse(await readFile(path.join(out,name),'utf8'));
async function write(name, value) {
  const file=path.join(out,name);
  await mkdir(path.dirname(file),{recursive:true});
  await writeFile(file,typeof value==='string'?value:JSON.stringify(value,null,2)+'\n','utf8');
}
const digest=s=>createHash('sha256').update(s).digest('hex');
const scenarios=['family','access','era'];
const actions=['first','second'];
const inputChoices=[[0,0],[0,1],[1,0],[1,1]];
const options=['A','B','C'];
function shuffled(a,salt){
  return [...a].sort((x,y)=>digest(salt+JSON.stringify(x)).localeCompare(digest(salt+JSON.stringify(y))));
}
async function score() {
  const [cards,key,votes]=await Promise.all(['blind/cards.json','evaluation/key.json','blind/verdicts.json'].map(read));
  assert.deepEqual(Object.keys(votes).sort(),cards.map(c=>c.card).sort());
  const results=cards.map(c=>{
    const {pick,cue}=votes[c.card];
    assert.ok([...options,'?'].includes(pick) && typeof cue==='string' && cue.trim());
    return {...key[c.card],card:c.card,pick,cue,result:pick==='?'?'undecided':pick===key[c.card].answer?'correct':'wrong'};
  });
  const counts=Object.fromEntries(['overall','出身','同一出身'].map(type=>{
    const subset=type==='overall'?results:results.filter(r=>r.type===type);
    return [type,Object.fromEntries(['correct','undecided','wrong'].map(k=>[k,subset.filter(r=>r.result===k).length]))];
  }));
  const deckSha=digest(await readFile(path.join(out,'blind/cards.json')));
  await write('evaluation/results.json',{cardsSha256:deckSha,counts,results});
  const meta=await read('index.json');
  const table=scenarios.flatMap(k=>meta.byType[k].map(story=>[k,story.id,story.seeds,story.completeRuns,story.distinctConsequences]));
  const kind={family:'家庭',access:'成長地點',era:'與劇場開幕相隔的歲月'};
  const control=await read('evaluation/controlled-starts.json');
  const lines=['# 出身故事的重玩與盲讀','',
    '同一批出生起點可由同一個程式重現。出生種子在故事正式重玩前已選定。下文有盲讀答案。[先自己試讀](自己試讀.html) · [不揭曉答案的卡面](blind/cards.json)','',
    '## 各個起點走到哪一年','',
    '隨機建角共 '+String(meta.adultOrigins+meta.postOpeningOrigins+meta.youngOrigins)+' 個新出生起點。'+meta.adultOrigins+' 人在所有故事有時間收束的年份出生，合共玩了 '+meta.fullAdultRandomRunsWithThreeConsequences+' 次。開幕後出生的兩個起點玩了 '+meta.postOpeningRuns+' 次，另有兩個起點到遊戲最後一天只得十四歲。全部 '+meta.randomLives+' 條跑到 2026 年 12 月 31 日。另有 '+meta.controlledLives+' 條受控對照。','',
    '登記生日、家庭及生活地點後，兩組固定的出生設定只換一個條件。'+control.base.life+' 和 '+control.far.life+' 只改出生都道府縣，同生日同家庭；'+[control.base.life,control.later.life,control.after.life].join('、')+' 只改出生年份，同種子、家庭及出生地。同一個地點和年份仍可選擇不同做法。[單一條件對照](evaluation/controlled-starts.json) · [同一出生、每次只改一組故事的選擇](evaluation/same-birth.json)','',
    '以下每項均玩到了隔年手記，表中的次數只計自然抽出的出生起點。每人可以同時有家庭、家鄉及年代故事。所有普通決定用同一套優先次序；當出身抉擇的實際選項不一樣，記錄會保留當時原文。','',
    '| 故事 | 程式識別名稱 | 出生起點 | 有收束的次數 | 不同收束 |','|---|---|---:|---:|---:|',...table.map(([k,id,n,r,c])=>'| '+[kind[k],id,n,r,c].join(' | ')+' |'),'',
    '成熟後還可以由同一個「把那一頁帶去見面」選項，測試對方會怎樣接住主角的前情。'+meta.reunions.lives+' 條人生合共選了 '+meta.reunions.occurrences+' 次，寫進 '+meta.reunions.differentJournalReactions+' 種不同回應。[重聚年記](evaluation/reunions.json) · [各線完整紀錄](index.json)','',
    '## 盲讀員看見甚麼','',
    '每張卡節錄同一條出身故事實際寫進年記的兩個時刻。一段在第一次決定之後，一段是第二次決定的年後收束。候選簡介為該人兩次實際選過的行動。讀者沒有看到答案、出生年份、地名、數值、人物姓名或人生結尾。這一輪有指明故事場景，與上一版從全本年記的三個固定年份抽樣不同。','',
    '| 候選怎樣選 | 認對 | 未定 | 認錯 |','|---|---:|---:|---:|',
    ...[['整套','overall'],['三人來自不同出身故事','出身'],['三人為同一出生種子、同一故事的不同選擇','同一出身']].map(([label,k])=>'| '+[label,counts[k].correct,counts[k].undecided,counts[k].wrong].join(' | ')+' |'),'',
    ...results.filter(r=>r.result!=='correct').map(r=>'- '+r.story+'（'+r.type+'），'+r.cue),'',
    '[獨立盲讀判詞](blind/verdicts.json) · [逐卡結果](evaluation/results.json) · [十一組故事的年記原文](出身讀本.md)','',
    '## 重現','',
    '在遊戲專案目錄執行以下指令。第一行列出固定的十二個隨機出生起點；第二行使用正常遊戲指令，寫出讀本、遮字卡面及獨立答案。判詞保存在 blind/verdicts.json，允許回答「分不出」。','',
    '```powershell','node scripts/read-origin-lines.mjs --origins','node scripts/read-origin-lines.mjs','node scripts/read-origin-lines.mjs --fan-recall','node scripts/read-origin-lines.mjs --fan-browser','node scripts/read-origin-lines.mjs --score','```','',
    '匿名卡 SHA-256 為 `'+deckSha+'`。',''];
  try{
    const visits=await read('fan/paired-recalls.json');
    lines.push('## 另外兩次追星手帳實玩','');
    for(const example of visits){
      const [first,next]=example.readings;
      lines.push('- '+example.place+'。主角選過「'+example.opening.chosen+'」。加入粉絲後，翻開「'+first.title+'」並選「'+first.response+'」。'+
        (first.listener?'這一頁交到'+first.listener+'手上。':'')+first.echo+' 之後再翻「'+next.title+'」，前一頁的出身回聲只寫了一次。');
    }
    lines.push('','這兩次實玩各由同一隨機種子、生日及家庭開局，只改出生地，分別採用私人補寫和給家人分享的抉擇。兩份存檔已匯出並完整重播。[實際按鍵、原文及回憶標題](fan/paired-recalls.json)','');
  }catch(error){if(error.code!=='ENOENT')throw error;}
  try{
    const browser=await read('fan/browser-recalls.json');
    assert.ok(browser.runs.length===4);
    lines.push('最終玩家 ZIP 中已在 Chrome 實際按開四次手帳，逐次核對讀到的標題和即時對白。[瀏覽器畫面文字](fan/browser-recalls.json) · [東京手帳畫面](fan/JP-screen.png) · [香港手帳畫面](fan/HK-screen.png)','');
  }catch(error){if(error.code!=='ENOENT')throw error;}
  await write('重玩與盲讀.md',lines.join('\n'));
  console.log(counts);
}
if(process.argv.includes('--score')){await score();process.exit(0);}
async function fanBrowser(){
  const require=createRequire(import.meta.url);
  let playwright;
  try{playwright=require('playwright');}
  catch{
    const cache=path.join(process.env.LOCALAPPDATA??'', 'npm-cache','_npx');
    for(const folder of await readdir(cache)){
      try{playwright=require(path.join(cache,folder,'node_modules/playwright'));break;}catch{}
    }
  }
  assert.ok(playwright,'Install Playwright or use the existing Playwright CLI cache.');
  const archived=path.join(root,'output/player-edition/AKB48-Otaku-Life.zip');
  const zip=digest(await readFile(archived));
  const proof=await read('portable-http.json');
  assert.equal(proof.archiveSha256.toLowerCase(),zip);
  const browser=await playwright.chromium.launch({channel:'chrome',headless:true});
  const server=spawn(process.platform==='win32'?'python':'python3',['-u',path.join(root,'output/story-room-0.127/fandom/serve_zip.py')],{stdio:['ignore','pipe','inherit'],windowsHide:true});
  try{
    const [chunk]=await once(server.stdout,'data');const origin=String(chunk).trim();
    assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
    const result=[];
    for(const example of await read('fan/paired-recalls.json')){
      for(const [i,scene] of example.readings.entries()){
        const ctx=await browser.newContext({viewport:{width:1050,height:850}});
        try{
          const page=await ctx.newPage();
          await page.goto(origin);
          await page.locator('[data-chapter="hk"]').click();
          await page.locator('#life-log').waitFor();
          if(await page.locator('#auto').getAttribute('aria-pressed')==='true')await page.locator('#auto').click();
          await page.locator('#open-save').click();
          await page.locator('#import').setInputFiles(path.join(out,'fan',example.country+'-before-'+(i+1)+'.save.json'));
          await page.locator('.notice').filter({hasText:'已通過重播校驗並載入'}).waitFor();
          if(!await page.locator('#fan-desk').isVisible())await page.locator('#decision-fan:visible,#open-fan-desk:visible').first().click();
          const show=page.locator('[data-fan-action="fan-recall"]');
          assert.ok((await show.innerText()).includes(scene.title));
          await show.click();
          const prompt=await page.locator('.fan-prompt').innerText();
          assert.ok(prompt.includes(scene.title));
          const button=page.locator('[data-fan-action="fan-'+(scene.listener?'tell':'keep')+'"]');
          assert.ok((await button.innerText()).includes(scene.response));
          await button.click();
          const visible=await page.locator('.fan-prompt').innerText();
          assert.ok(visible.includes(scene.title),'Actual title missing on screen: '+visible);
          if(scene.listener)assert.ok(visible.includes(scene.listener));
          const echo=example.readings[0].echo;
          assert.equal(visible.includes(echo),i===0,'Actual player did not show the expected origin response: '+visible);
          if(example.country==='HK')assert.ok(!visible.includes('上一次和你聽歌'));
          if(i===0)await page.locator('#fan-desk').screenshot({path:path.join(out,'fan',example.country+'-screen.png')});
          result.push({country:example.country,index:i+1,title:scene.title,opening:example.opening.chosen,button:scene.response,listener:scene.listener,visible});
        }finally{await ctx.close();}
      }
    }
    await write('fan/browser-recalls.json',{zipSha256:zip,chrome:browser.version(),runs:result});
    console.log('Chrome verified all four recall choices against ZIP',zip);
  }finally{server.kill();await browser.close();}
}
if(process.argv.includes('--fan-browser')){await fanBrowser();process.exit(0);}


const server=await createServer({root,configFile:path.join(root,'vite.player.config.mjs'),
  cacheDir:await mkdtemp(path.join(tmpdir(),'otaku-origin-reading-')),logLevel:'error',
  server:{middlewareMode:true,watch:null,hmr:false}});
try{
  const modules=['sim/engine','ui/random-birth','sim/player-journal','sim/annual-life','ui/player-copy',
    'ui/choice-aftermath','ui/life-closing','ui/place-label','sim/origin-family-stories','sim/origin-access-stories','sim/origin-era-stories','sim/save','sim/geography'];
  const [engine,birth,journal,annual,copy,aftermath,end,places,family,access,era,save,geo]=await Promise.all(modules.map(m=>server.ssrLoadModule('/src/'+m+'.ts')));
  assert.equal(engine.ENGINE_VERSION,'growth-0.129.0');
  const selectors={family:family.familyOriginStory,access:access.accessOriginStory,era:era.eraOriginStory};
  function details(config){
    const {state}=engine.create(config);
    const {birthplace,family:house}=state.origin;
    const templates=Object.fromEntries(scenarios.map(k=>[k,selectors[k](state)]));
    const birthBand=String(Math.floor(config.birthYear/10)*10);
    return {config,templates,birthBand,country:birthplace.country,urbanicity:birthplace.urbanicity,
      raw:{...state.origin,place:places.placeName(birthplace)},ids:scenarios.map(k=>templates[k].id)};
  }
  // Locked before the first new life was played. Each mature family/access setup
  // appeared at two distinct random starts; the younger births test the timeline limit.
  const fixed=ids=>ids.map(id=>details(birth.randomBirth('origin-reading-20261207-'+id)));
  const included=fixed([1,3,209,19,66,61,4,8]);
  const modern=fixed([0,51]);
  const young=fixed([10,37]);
  const possible=Object.fromEntries(scenarios.map(k=>[k,[...new Set([...included,...modern,...young].map(p=>p.templates[k].id))].sort()]));
  assert.deepEqual(scenarios.map(k=>possible[k].length),[4,4,3]);
  const cohort=[...included,...modern,...young].map(p=>({seed:p.config.seed,birth:p.raw.birthDate,country:p.country,ids:p.ids}));
  if(process.argv.includes('--origins')){console.log(JSON.stringify(cohort,null,2));}
  else if(process.argv.includes('--fan-recall'))await fanExamples();
  else await run();
  async function fanExamples(){
    const {fanDesk}=await server.ssrLoadModule('/src/sim/fan-life.ts');
    const base={...birth.randomBirth('origin-fan-reading-20261207'),birthYear:1994};
    const examples=[];
    for(const [country,share] of [['JP',false],['HK',true]]){
      const config={...base,country,...(country==='JP'?{prefecture:'JP-13'}:{})};
      let g=journal.beginPlayerJournal(engine.create(config));
      let joined,opening,lastRecallDate='';const readings=[];
      while(!g.state.ended && readings.length<2 && g.commands.length<2500){
        const s=g.state;const thread=s.annual?.origins?.access;
        if(thread && thread.firstDate<s.date){
          const available=(state,id)=>fanDesk(state)?.actions.find(x=>x.id===id && !x.blocked);
          const use=id=>{assert.ok(available(g.state,id));g=engine.command(g,{type:'fanAction',id});};
          if(!joined && available(s,'fan-home')){use('fan-home');continue;}
          if(!joined && available(s,'fan-join')){
            const label=available(s,'fan-join').label;use('fan-join');
            assert.ok(g.state.fan.active);
            joined={date:s.date,label,line:g.state.fanLife.story};continue;
          }
          if(!joined && s.fan.active && available(s,'fan-pause')){use('fan-pause');continue;}
          if(joined && readings.length<2 && lastRecallDate!==s.date){
            if(s.fanLife?.page==='recall' && available(s,'fan-home')){use('fan-home');continue;}
            const open=available(s,'fan-recall');
            if(open){
              const replayPage=save.encode(g);
              use('fan-recall');
              const desk=fanDesk(g.state),replyId=share?'fan-tell':'fan-keep';
              if(available(g.state,replyId)){
                const previous=g.state;
                const listener=share?(previous.friends.find(person=>person.available)?.name??'家人'):null;
                const pick=available(previous,replyId);
                use(replyId);
                const next=g.state,p=next.annual.origins.access;
                const memory=next.fanLife.recall.find((m,i)=>m.used && !previous.fanLife.recall[i].used);
                assert.ok(memory && open.label.includes(memory.title),'The opened page belongs to another entry.');
                const actual=next.fanLife.story;
                assert.ok(actual.includes(memory.title));
                if(share)assert.ok(actual.includes(listener));
                const expectedMarker=readings.length?readings[0].date:next.date;
                assert.equal(p.fanPage,expectedMarker);
                const echo=actual.split('\n')[1];
                if(!readings.length)assert.ok(echo?.trim(),'No access memory printed.');
                else assert.ok(!actual.includes(readings[0].echo) && !echo,'Birth memory repeated.');
                assert.equal(next.log.at(-1).text,actual);
                readings.push({date:next.date,opened:open.label,prompt:desk.prompt,title:memory.title,kind:memory.kind,
                  firstSaw:memory.date,response:pick.label,listener,text:actual,echo:echo??null});
                await write('fan/'+country+'-before-'+readings.length+'.save.json',replayPage);
                lastRecallDate=next.date;continue;
              }
              // No time to share today. Leave the memory unused and let the calendar run.
              use('fan-home');lastRecallDate=g.state.date;
            }
          }
        }
        const now=g.state;
        if(now.pending){
          const choices=now.pending.choices.filter(c=>!engine.choiceReason(now,c));
          const accessChoice=choices.find(c=>c.id===('annual:originAccess:'+(share?'second':'first')));
          const prefer=['akb-listen','akb-note','rest','school-listen','entry'];
          const choice=accessChoice??prefer.map(id=>choices.find(c=>c.id===id)).find(Boolean)??choices[0];
          assert.ok(choice);
          g=engine.command(g,{type:'choose',id:choice.id});
          if(accessChoice && !opening)opening={date:now.date,setup:now.pending.text,chosen:choice.label,after:g.state.annual.feeling};
        }else g=engine.command(g,{type:'advance',months:journal.monthsToNewYear(now.date)});
      }
      assert.ok(joined && opening && readings.length===2,country+' two actual fan memories were required: '+JSON.stringify({joined:!!joined,opening:!!opening,readings:readings.length,active:g.state.fan.active,page:g.state.fanLife?.page,when:g.state.date,access:g.state.annual.origins?.access,commands:g.commands.length}));
      const encoded=save.encode(g),again=save.decode(encoded);
      assert.deepEqual(again.state,g.state);
      assert.equal(again.state.annual.origins.access.fanPage,readings[0].date);
      const origin=g.state.origin;
      examples.push({country,place:places.placeName(origin.birthplace),birthday:origin.birthDate,seed:config.seed,
        family:origin.family,opening,joined,readings,verifiedCommands:g.commands.length,story:g.state.annual.origins.access.id});
      await write('fan/'+country+'.save.json',encoded);
    }
    assert.deepEqual(examples[0].family,examples[1].family);
    assert.equal(examples[0].birthday,examples[1].birthday);
    assert.notEqual(examples[0].story,examples[1].story);
    assert.notEqual(examples[0].readings[0].echo,examples[1].readings[0].echo);
    await write('fan/paired-recalls.json',examples);
    console.log('Fan recalls',examples.map(x=>[x.country,x.story,x.readings.map(r=>r.title),x.verifiedCommands]));
  }
  async function run(){
  const records=[];
  function defaultChoice(s){
    const open=s.pending.choices.filter(c=>!engine.choiceReason(s,c));
    assert.ok(open.length,'No available response at '+s.date);
    const bring=open.find(c=>c.id==='annual:reconnect:originpage');
    if(bring)return bring;
    // Every origin receives the same priority order for ordinary opportunities.
    for(const id of ['pair','show','friend','rest','home','pass','akb-listen','akb-echo','entry']){
      const reply=open.find(x=>x.id===id||x.id==='annual:'+s.annual?.cue+':'+id);
      if(reply)return reply;
    }
    if(!s.job){const firstJob=open.find(c=>c.effect.career);if(firstJob)return firstJob;}
    return open[0];
  }
  const checkpoints=new Set();
  async function play(info, fp, ap, ep, cohort='adult') {
    const profile={family:inputChoices[fp],access:inputChoices[ap],era:inputChoices[ep]};
    const found={family:[],access:[],era:[]},annualPages=[],seen=new Set();
    const id=({adult:'O',modern:'M',young:'Y',control:'C'}[cohort])+String(records.length+1).padStart(2,'0');
    let game=journal.beginPlayerJournal(engine.create(info.config));
    let ordinary=0;const otherChoices=[],returnVisits=[];
    while(!game.state.ended && game.commands.length<3500){
      const s=game.state;
      if(s.pending){
        const open=s.pending.choices;
        const cue=open.map(c=>c.id.match(/^annual:origin(Family|Access|Era):(first|second)$/)).find(Boolean);
        const k=cue?.[1].toLowerCase();
        const idx=k?found[k].length:undefined;
        if(k)assert.ok(idx<2,'Repeated origin opportunity '+id+'/'+k);
        const pick=k?open.find(c=>c.id===('annual:origin'+cue[1]+':'+actions[profile[k][idx]])):defaultChoice(s);
        assert.ok(pick && !engine.choiceReason(s,pick));
        if(k){
          const key=k+'/'+info.templates[k].id+'/'+idx;
          if(!checkpoints.has(key) && idx===0){
            checkpoints.add(key);
            await write('checkpoints/'+info.templates[k].id+'.save.json',save.encode(game));
          }
        }
        game=engine.command(game,{type:'choose',id:pick.id});
        if(k){
          const next=game.state;
          found[k].push({priorCommandsSha256:digest(JSON.stringify(game.commands.slice(0,-1))),date:s.date,age:engine.age(s),title:copy.playerText(s.pending.title,s),
            prompt:copy.playerText(s.pending.text,s),choice:copy.playerText(pick.label,s),
            id:pick.id,after:copy.playerText(aftermath.choiceAftermath(s,next,pick.id),next),
            before:annual.lifeVitals(s),vitals:annual.lifeVitals(next)});
        }else{
          ordinary++;otherChoices.push([s.date,pick.id]);
          if(pick.id==='annual:reconnect:originpage'){
            const next=game.state;
            returnVisits.push({date:s.date,label:copy.playerText(pick.label,s),
              reply:copy.playerText(aftermath.choiceAftermath(s,next,pick.id),next),
              journal:next.log.slice(s.log.length).filter(r=>r.kind==='life').map(r=>({text:copy.playerText(r.text,next),date:r.date}))});
          }
        }
      }else game=engine.command(game,{type:'advance',months:journal.monthsToNewYear(s.date)});
      for(const row of game.state.log.slice(s.log.length)){
        if(row.causes.some(c=>/^\d{4} 年的生活$/.test(c)) || row.kind==='life' &&
           scenarios.some(k=>[...info.templates[k].bridge,...info.templates[k].closing.flat()].some(line=>row.text.includes(line)))){
          if(seen.has(row.id))continue;
          seen.add(row.id);
          annualPages.push({date:row.date,text:copy.playerText(places.displayRecordedPlaces(row.text),game.state),
            annual:row.causes.some(c=>/^\d{4} 年的生活$/.test(c))});
        }
      }
    }
    assert.ok(game.state.ended && game.state.date==='2026-12-31',id+' stopped before timeline cutoff');
    const closing=end.lifeClosingLines(game).map(t=>copy.playerText(t,game.state));
    const threads={};
    for(const k of scenarios){
      const t=info.templates[k],choices=found[k],bits=profile[k];
      const expected=t.closing[bits[0]][bits[1]];
      const returned=annualPages.find(p=>p.text.includes(copy.playerText(expected,game.state)));
      const bridgeLine=copy.playerText(t.bridge[bits[0]],game.state);
      const bridge=annualPages.find(p=>p.text.includes(bridgeLine));
      if(cohort==='adult' || cohort==='modern' && k!=='access'){
        assert.equal(choices.length,2,id+' did not get '+k+' twice');
        assert.ok(choices[0].date<choices[1].date);
        assert.equal(choices[0].choice,copy.playerText(t.choices[bits[0]].label,game.state));
        assert.equal(choices[1].choice,copy.playerText(t.later[bits[0]].choices[bits[1]].label,game.state));
        assert.ok(bridge && bridge.date>choices[0].date && bridge.date<choices[1].date,id+' missing bridge for '+k);
        assert.ok(returned && returned.date>choices[1].date,id+' needs a lived later consequence for '+k+' '+t.id);
      }
      threads[k]={id:t.id,choices,bridge:bridge?{date:bridge.date,annual:bridge.annual,passage:bridgeLine}:null,returned:returned?{date:returned.date,annual:returned.annual,entry:returned.text,passage:copy.playerText(expected,game.state)}:null};
    }
    const s=game.state;
    const lived=scenarios.flatMap(k=>{
      const thread=threads[k],t=info.templates[k],state=s.annual.origins?.[k],bits=profile[k];
      if(!state){assert.equal(thread.choices.length,0);return [];}
      assert.equal(state.id,t.id);
      assert.equal(state.firstDate,thread.choices[0].date);
      assert.equal(state.secondDate,thread.choices[1]?.date);
      assert.equal(state.bridged,thread.bridge?.date);
      assert.equal(state.closed,thread.returned?.date);
      let date=thread.choices[0].date,line=t.choices[bits[0]].line;
      if(thread.bridge){date=thread.bridge.date;line=thread.bridge.passage;}
      if(state.second!==undefined){date=thread.choices[1].date;line=t.later[bits[0]].choices[bits[1]].line;}
      if(thread.returned){date=thread.returned.date;line=thread.returned.passage;}
      if(state.reunion){
        const visit=returnVisits.find(v=>v.date===state.reunion && v.journal.some(row=>row.text===t.reunion[bits[0]][bits[1]]));
        assert.ok(visit,id+' did not see the remembered reunion '+state.reunion);
        date=visit.date;line=t.reunion[bits[0]][bits[1]];
      }
      return [{date,line:copy.playerText(line,s),thread:k}];
    });
    const latest=lived.map(item=>item.date).sort().at(-1);
    const lastOrigin=lived.find(item=>item.date===latest && closing.some(line=>line.includes(item.line)));
    assert.ok(lastOrigin,id+' ending did not recall the latest lived origin page');
    const output={id,origin:info.raw,seed:info.config.seed,date:s.date,age:engine.age(s),threads,returnVisits,
      closing,endingOriginThread:lastOrigin.thread,vitals:{...annual.lifeVitals(s),savings:s.savings,income:s.income},statistics:{
        commands:game.commands.length,ordinaryChoices:ordinary,annualEntries:annualPages.filter(p=>p.annual).length,
        commandsSha256:digest(JSON.stringify(game.commands)),ordinaryChoiceSha256:digest(JSON.stringify(otherChoices))}};
    await write('lives/'+id+'.json',output);records.push(output);
    return output;
  }
  for(const [index,info] of included.entries()){
    for(let f=0;f<4;f++){
      for(const a of index===0?[0,1,2,3]:[f])await play(info,f,a,index===0?0:f);
      if(index===0 && f!==0)await play(info,0,0,f);
    }
    console.log('origin',index+1,info.ids.join('/'),records.length,'lives');
  }
  for(const info of modern)for(let k=0;k<4;k++)await play(info,k,k,k,'modern');
  for(const info of young)await play(info,0,0,0,'young');
  const adult=records.filter(r=>r.id.startsWith('O')),short=records.filter(r=>r.id.startsWith('Y'));
  for(const k of scenarios)assert.deepEqual([...new Set(records.filter(r=>r.threads[k].returned).map(r=>r.threads[k].id))].sort(),possible[k]);
  assert.ok(short.every(r=>r.threads.access.choices.length===0 && !r.threads.access.returned));
  const byType={};
  for(const k of scenarios){
    byType[k]=possible[k].map(id=>{
      const runs=records.filter(r=>r.threads[k].id===id && r.threads[k].returned);
      const endings=new Set(runs.map(r=>r.threads[k].returned.passage));
      assert.equal(endings.size,4,id+' lacks four distinct consequences');
      return {id,seeds:new Set(runs.map(r=>r.seed)).size,completeRuns:runs.length,distinctConsequences:endings.size};
    });
  }
  const records128=JSON.parse(await readFile(path.join(root,'output/story-room-0.128/index.json'),'utf8')).rows;
  assert.ok(records.every(r=>!records128.some(v=>r.seed===v.seed)));
  const paired={};
  for(const k of scenarios) {
    const other=scenarios.filter(id=>id!==k);
    const anchor=adult.filter(r=>r.seed===included[0].config.seed);
    const policy=r=>other.flatMap(id=>r.threads[id].choices.map(c=>c.id)).join(',');
    const policy0=policy(anchor[0]);
    const four=anchor.filter(r=>policy(r)===policy0);
    assert.equal(four.length,4);
    assert.equal(new Set(four.map(r=>r.threads[k].choices[0].priorCommandsSha256)).size,1);
    paired[k]={fixedOther:policy0,paths:four.map(r=>({life:r.id,choices:r.threads[k].choices.map(c=>c.choice),consequence:r.threads[k].returned.passage}))};
  }
  const placeNames=new Set([...Object.values(geo.COUNTRIES),...geo.PREFECTURES.map(p=>p.name),'東京','秋葉原','關東']);
  for(const r of records)for(const word of r.origin.place.split('・'))if(word.length>1)placeNames.add(word);
  const mask=t=>{
    for(const place of [...placeNames].sort((a,b)=>b.length-a.length))t=t.replaceAll(place,'某地');
    return t.replace(/阿[澄航晴岳]/g,'對方').replaceAll(/[0-9０-９]+/g,'…');
  };
  const cards=[],key={};
  for(const k of scenarios){
    const completed=records.filter(r=>r.threads[k].returned && !r.id.startsWith('Y'));
    const leads=possible[k].map(id=>completed.find(r=>r.threads[k].id===id));
    for(const [i,base] of leads.entries()){
      const family=completed.filter(r=>r.seed===base.seed);
      const unique=[...new Map(family.map(r=>[r.threads[k].choices.map(c=>c.id).join('/'),r])).values()];
      assert.equal(unique.length,4);
      for(const [branch,source] of unique.entries()){
        const type=branch%2===0?'出身':'同一出身';
        const equalPolicy=r=>r.threads[k].choices.map(c=>c.id).join('/')===source.threads[k].choices.map(c=>c.id).join('/');
        const alts=type==='出身'?leads.filter(l=>l.threads[k].id!==base.threads[k].id).map(l=>completed.find(r=>r.seed===l.seed&&equalPolicy(r))):unique.filter(r=>r!==source);
        const distractors=shuffled(alts,k+i+branch).slice(0,2);
        assert.equal(distractors.length,2);
        const order=shuffled([source,...distractors],k+'-options-'+i+'/'+branch);
        const card=digest('anonymous-origin-room/'+k+'/'+i+'/'+branch).slice(0,16);
        const people=Object.fromEntries(order.map((r,j)=>[options[j],r.threads[k].choices.map(c=>mask(c.choice)).join('；')]));
        assert.equal(new Set(Object.values(people)).size,3);
        // Only a passage actually displayed in the journal, with its ending page excluded.
        const page=[source.threads[k].bridge.passage,source.threads[k].returned.passage].map(mask);
        assert.ok(page.every(p=>p.trim()&&!/[0-9０-９]/.test(p)));
        cards.push({card,form:'出身年記',people,page});
        key[card]={type,thread:k,story:source.threads[k].id,life:source.id,answer:options[order.indexOf(source)]};
      }
    }
  }
  await write('blind/cards.json',shuffled(cards,'origin-cards'));
  await write('evaluation/key.json',key);
  await write('evaluation/same-birth.json',paired);
  const renderCode=[
    'from pathlib import Path',
    'import json,runpy,sys',
    "root=Path(sys.argv[1]); out=Path(sys.argv[2]); render=runpy.run_path(str(root/'scripts/make-story-reading-room.py'))['render']",
    "load=lambda p: json.loads((out/p).read_text(encoding='utf-8'))",
    "cards=load('blind/cards.json'); key=load('evaluation/key.json')",
    "(out/'自己試讀.html').write_text(render(cards,key,len(cards)),encoding='utf-8')",
  ].join('\n');
  execFileSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',renderCode,root,out]);
  const legacyChecks=[];
  for(const name of ['lead','teach']){
    const input=await readFile(path.join(root,'output/story-room-0.128',name+'.save.json'),'utf8');
    const original=save.decode(input);
    assert.equal(original.state.version,'growth-0.128.0');
    const upgraded=journal.beginPlayerJournal(original);
    assert.deepEqual(upgraded.state.log,original.state.log);
    assert.equal(upgraded.state.version,engine.ENGINE_VERSION);
    assert.deepEqual(save.decode(save.encode(upgraded)).state,upgraded.state);
    legacyChecks.push({name,date:original.state.date,oldVersion:original.state.version,newVersion:upgraded.state.version,
      matchedLogEntries:original.state.log.length,preservedPending:original.state.pending?.id===upgraded.state.pending?.id,
      newCommands:upgraded.commands.slice(original.commands.length)});
    assert.ok(legacyChecks.at(-1).preservedPending);
  }
  const naturalLength=records.length;
  const controlled={};
  const master={...included[0].config,seed:'origin-control-dec07',country:'JP',prefecture:'JP-13',birthYear:1975};
  for(const [name,config] of Object.entries({base:master,far:{...master,prefecture:'JP-47'},later:{...master,birthYear:1997},after:{...master,birthYear:2006}})){
    controlled[name]=await play(details(config),0,0,0,'control');
  }
  const base=controlled.base;
  for(const run of Object.values(controlled))assert.deepEqual(base.origin.family,run.origin.family);
  assert.deepEqual(base.origin.birthplace,controlled.later.origin.birthplace);
  assert.deepEqual(base.origin.birthplace,controlled.after.origin.birthplace);
  assert.equal(base.origin.birthDate,controlled.far.origin.birthDate);
  assert.equal(new Set(['base','later','after'].map(n=>controlled[n].threads.era.id)).size,3);
  assert.notEqual(base.threads.access.id,controlled.far.threads.access.id);
  assert.notEqual(base.threads.access.returned.passage,controlled.far.threads.access.returned.passage);
  assert.equal(base.threads.family.returned.passage,controlled.far.threads.family.returned.passage);
  await write('evaluation/controlled-starts.json',Object.fromEntries(Object.entries(controlled).map(([name,r])=>[name,{life:r.id,birth:r.origin.birthDate,place:r.origin.place,family:r.origin.family,
    threads:Object.fromEntries(scenarios.map(k=>[k,{id:r.threads[k].id,choices:r.threads[k].choices.map(c=>c.choice),later:r.threads[k].returned?.passage??null}]))}])));
  const reunions=records.flatMap(r=>r.returnVisits.map(v=>({life:r.id,seed:r.seed,...v})));
  await write('evaluation/reunions.json',reunions);
  const uniquePaths=new Set(records.map(r=>JSON.stringify([r.origin.birthDate,r.origin.birthplace,r.seed,r.statistics.commandsSha256])));
  assert.equal(uniquePaths.size,records.length);
  const summary={reunions:{occurrences:reunions.length,lives:new Set(reunions.map(v=>v.life)).size,visibleChoices:[...new Set(reunions.map(v=>v.label))],
    differentJournalReactions:new Set(reunions.map(v=>v.journal.map(l=>l.text).join(' '))).size},randomLives:naturalLength,controlledLives:records.length-naturalLength,version:engine.ENGINE_VERSION,adultOrigins:included.length,postOpeningOrigins:modern.length,postOpeningRuns:records.filter(r=>r.id.startsWith('M')).length,youngOrigins:short.length,completedToCutoff:records.length,
    fullAdultRandomRunsWithThreeConsequences:adult.length,totalRunsWithThreeConsequences:records.filter(r=>scenarios.every(k=>r.threads[k].returned)).length,cutoffRuns:short.map(r=>({id:r.id,age:r.age,choices:scenarios.map(k=>r.threads[k].choices.length)})),
    countries:[...new Set(records.map(r=>r.origin.birthplace.country))],birthYears:[...new Set(records.map(r=>Number(r.origin.birthDate.slice(0,4))))],possible,byType,blindCards:cards.length,
    closedInsideAnnualEntry:records.reduce((n,r)=>n+scenarios.filter(k=>r.threads[k].returned?.annual).length,0),
    legacyChecks,controlledAnchor:included[0].config.seed,
    runs:records.map(r=>({id:r.id,seed:r.seed,stories:scenarios.map(k=>r.threads[k].id),choices:scenarios.map(k=>r.threads[k].choices.map(c=>c.id))}))};
  await write('index.json',summary);
  const pages=['# 出生以後，哪個人一直在身邊？','',
    '本讀本收錄各組主角實際在遊戲選過的事和後來讀到的年度旁白。每組四種組合均走過，以下選其中兩種。想先辨認人物，可以先打開[離線盲讀頁](自己試讀.html)。','',
    '每張盲讀卡有兩段真正出現過的年記，以及三段曾玩過的選擇簡介。每種起點各有兩張要分辨不同出身，另有兩張要分辨同一個起點的不同決定。拿來比較的分支依實際年記選取，辨認結果只代表這些出身故事。',''];
  for(const k of scenarios){
    for(const story of possible[k]){
      const byStory=records.filter(r=>r.threads[k].id===story && r.threads[k].returned);
      const earliest=byStory[0]; const members=new Map(byStory.filter(r=>r.seed===earliest.seed).map(r=>[r.threads[k].choices.map(c=>c.id.split(':').at(-1)).join('/'),r]));
      const one=members.get('first/first'),two=members.get('first/second');
      assert.ok(one && two);
      const cut=one.threads[k], alternative=two.threads[k];
      pages.push('## '+cut.choices[0].title,'',cut.choices[0].date.slice(0,4)+' 年，'+cut.choices[0].prompt,'',
        '你選了「'+cut.choices[0].choice+'」。'+cut.bridge.date.slice(0,4)+' 年，有一幕寫進手記。','',
        '> '+cut.bridge.passage,'',
        cut.choices[1].date.slice(0,4)+' 年，'+cut.choices[1].prompt,'',
        '- 選「'+cut.choices[1].choice+'」後，'+cut.returned.date.slice(0,4)+' 年的手記寫道「'+cut.returned.passage+'」',
        '- 從同一起點改選「'+alternative.choices[1].choice+'」後，'+alternative.returned.date.slice(0,4)+' 年的手記寫道「'+alternative.returned.passage+'」','',
        '[原人生 '+one.id+'](lives/'+one.id+'.json) · [同一出身的另一選擇 '+two.id+'](lives/'+two.id+'.json)','');
    }
  }
  await write('出身讀本.md',pages.join('\n'));
  console.log('COMPLETE',summary.completedToCutoff,'timeline cutoffs,',summary.totalRunsWithThreeConsequences,'lives reached all three consequences,',cards.length,'blind cards.');
  }
}finally{await server.close();}
