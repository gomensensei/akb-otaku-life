// Real UI only; isolated -s=otaku-r03 profile. Reads saves, never injects gameplay state.
async (page) => {
  const results=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const check=(name,ok)=>{if(!ok)throw Error(name);results.push({name,status:'PASS'});};
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  const details=async text=>{const d=page.locator('details').filter({has:page.locator('summary').filter({hasText:text})}).first();if((await d.getAttribute('open'))===null)await d.locator('summary').first().click();};
  if(await page.locator('#recover-import').count())await page.locator('#recover-import').setInputFiles('tests/fixtures/v03-childhood.json');
  else {await details('存檔與重玩');await page.locator('#import').setInputFiles('tests/fixtures/v03-childhood.json');}
  await page.getByRole('status').filter({hasText:/通過重播校驗|已從檔案恢復/}).waitFor();
  check('real v0.3 export accepted under frozen rules',(await read()).engine==='growth-0.3.0'&&(await read()).checksum==='3c0db15d');
  check('legacy rule notice visible',await page.getByText('舊版人生按 0.3 規則繼續；另開人生才使用新版規則。',{exact:true}).isVisible());
  await page.getByRole('button',{name:'下一個抉擇 →'}).click();
  check('legacy life continues without silent upgrade',(await read()).commands.length===3&&(await read()).engine==='growth-0.3.0');
  await details('存檔與重玩');await page.locator('#replay').click();
  check('legacy browser replay matches',(await page.getByRole('status').innerText()).includes('完全一致'));
  await details('存檔與重玩');await page.locator('#restart').click();check('same starting point keeps legacy rules',(await read()).engine==='growth-0.3.0'&&(await read()).commands.length===0);
  await details('存檔與重玩');await page.locator('#new-life').click();
  await page.getByLabel('人生種子',{exact:true}).fill('language-path-0');
  await page.getByLabel('出生年份',{exact:true}).fill('1980');
  await page.locator('#country').selectOption('JP');await page.locator('#prefecture:not(:disabled)').selectOption('JP-07');
  await page.getByRole('button',{name:'從出生開始 →'}).click();
  const newborn=(await read()).checkpoint,birth=JSON.stringify(newborn.origin);
  check('new life uses v0.4 with no assigned interests or job',newborn.version==='growth-0.4.0'&&newborn.job===null&&Object.values(newborn.skills).every(v=>v===0));
  check('new life preserves readable legacy backup',await page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).engine==='growth-0.3.0'));
  let reloadChecked=false,filterChecked=false,mobileChecked=false,turns=0;
  const observed=new Set(),arrangements=new Set(),courses=new Set();
  while(turns++<750){
    const save=await read(),s=save.checkpoint;if(s.ended)break;
    arrangements.add(s.employment.arrangement);if(s.learning)courses.add(s.learning.status);
    if(s.learning?.completed===2&&!reloadChecked){
      await page.reload();await page.locator('#life-scene').waitFor();
      const reloaded=await read();check('partial course reload preserves checksum and commands',reloaded.checksum===save.checksum&&JSON.stringify(reloaded.commands)===JSON.stringify(save.commands));
      await details('存檔與重玩');await page.locator('#replay').click();check('partial course browser replay matches',(await page.getByRole('status').innerText()).includes('完全一致'));reloadChecked=true;
    }
    if(!s.pending){await page.locator(s.learning?'#month':'#next').click();continue;}
    observed.add(s.pending.rule);
    if(s.pending.rule==='career'){
      if(s.careerFocus!=='office')await page.locator('#career-focus').selectOption('office');
      await page.locator('#learning-focus').selectOption('language');
      if(!filterChecked){
        const a=await read(),offers=a.checkpoint.pending.choices.filter(c=>c.effect.career);
        await page.locator('#learning-focus').selectOption('music');await page.locator('#learning-focus').selectOption('language');
        const b=await read();check('learning filter preserves RNG and job offers',JSON.stringify(a.checkpoint.rng)===JSON.stringify(b.checkpoint.rng)&&JSON.stringify(offers)===JSON.stringify(b.checkpoint.pending.choices.filter(c=>c.effect.career)));filterChecked=true;
      }
      if(!mobileChecked){
        await details('家庭、工作與進修安排');
        for(const [width,height]of [[1440,1000],[360,780],[320,640]]){
          await page.setViewportSize({width,height});
          const layout=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth,min:Math.min(...Array.from(document.querySelectorAll('.choice')).map(b=>b.getBoundingClientRect().height)),font:parseFloat(getComputedStyle(document.querySelector('.choice small')).fontSize)}));
          check(`career and folded details at ${width}: no overflow, choices >=44px, text >=15px`,layout.scroll<=layout.width+1&&layout.min>=44&&layout.font>=15);
          await page.screenshot({path:`output/r03/browser-${width}.png`,fullPage:true});
        }
        await page.setViewportSize({width:1440,height:1000});mobileChecked=true;
      }
    }
    const current=(await read()).checkpoint;
    const ids=await page.locator('.choice:not(:disabled)').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-choice')));
    const years=Math.floor((Number(current.date.slice(0,4))-1980)+(Number(current.date.slice(5,7))<5?-1:0));
    const pref=['translator','support','entry',...(years>=18?['language']:[]),...(current.job?['training']:[]),'office',
      ...(current.pending.rule==='work_adjustment'&&current.savings>current.livingCost*5?['work-leave']:[]),'reduced','listen','home','stop-contribution','contribute','rest'];
    const id=pref.find(id=>ids.includes(id))??ids.find(id=>id!=='language')??ids[0];
    await page.locator(`[data-choice="${id}"]`).click();
  }
  const save=await read(),s=save.checkpoint;
  check('life reaches fixed historical cutoff',s.ended&&s.date==='2026-10-23');
  check('birth family remains immutable',JSON.stringify(s.origin)===birth);
  check('player chose sustained language course',save.commands.some(c=>c.type==='learningFocus'&&c.domain==='language')&&s.log.some(l=>l.text.includes('六個可持續參與的語言')));
  check('translator branch was played',s.log.some(l=>l.text.endsWith('→ 一般翻譯接案')));
  check('partial learning reload was actually tested',reloadChecked);
  check('work interruption and gradual return were played',arrangements.has('leave')&&arrangements.has('reduced'));
  check('current household change and budget review occurred',s.log.some(l=>l.text.includes('家庭資源變動'))&&observed.has('household_review'));
  check('fan life coexists with work and learning',s.fan.aware&&s.fan.memories>0);
  await details('存檔與重玩');await page.locator('#replay').click();
  check('full browser replay matches',(await page.getByRole('status').innerText()).includes('完全一致'));
  await details('存檔與重玩');const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();const download=await downloadPromise;await download.saveAs('output/r03/browser-life-save.json');
  await page.locator('#import').setInputFiles('output/r03/browser-life-save.json');await page.getByRole('status').filter({hasText:'通過重播校驗'}).waitFor();
  check('final export imports with same checksum',(await read()).checksum===save.checksum);
  const beforeBad=await read();await details('存檔與重玩');await page.locator('#import').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{}')});await page.getByRole('status').filter({hasText:'匯入失敗'}).waitFor();
  check('bad import preserves active life',(await read()).checksum===beforeBad.checksum);
  await page.screenshot({path:'output/r03/browser-review.png',fullPage:true});
  check('zero page errors',errors.length===0);
  return {scope:'v0.4 production bundle in isolated Chrome; real UI choices and v0.3 import',results,turns,commands:save.commands.length,observedRules:[...observed],arrangements:[...arrangements],courseStatuses:[...courses],date:s.date,job:s.job,fan:s.fan,errors};
}
