// QA-only generated function. Every command is executed through normal UI.
async(page)=>{
  const plan=__STORY_PLAN__;
  const results=[],observed=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const check=(name,ok)=>{if(!ok)throw Error(`${plan.name}: ${name}`);results.push({name,status:'PASS'});};
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  const dismiss=async()=>{if(await page.locator('#birth-dialog[open]').count())await page.locator('#begin-life').click();if(await page.locator('#decision-dialog[open]').count())await page.locator('#defer-decision').click();};
  const openSave=async()=>{await dismiss();await page.locator('#open-save').click();};
  let input;
  if(await page.locator('#recover-import').count()){
    const d=page.locator('details').filter({has:page.locator('#recover-import')});if((await d.getAttribute('open'))===null)await d.locator('summary').click();input=page.locator('#recover-import');
  }else{await openSave();input=page.locator('#import');}
  const original=await input.elementHandle();await input.setInputFiles(`output/r06/routes/${plan.name}-birth.json`);
  await page.waitForFunction(n=>!n.isConnected,original);
  await page.waitForFunction(c=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).checksum===c,plan.birthChecksum);
  const birth=await read();check('zero-command newborn, no assigned skills/job',birth.commands.length===0&&birth.checkpoint.job===null&&Object.values(birth.checkpoint.skills).every(v=>v===0));
  await page.setViewportSize({width:1440,height:1000});
  for(let index=0;index<plan.commands.length;index++){
    const c=plan.commands[index];
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else{
      if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();
      if(c.type==='choose'){
        if(c.id==='meet')check('paid trip explicitly has no official member participation',(await page.locator('#decision-story').innerText()).includes('私人感情')&&(await page.locator('.choice-explanations').textContent()).includes('非 AKB48 官方活動'));
        await page.locator(`[data-choice="${c.id}"]`).click();
      }else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);
      else if(c.type==='learningFocus')await page.locator('#learning-focus').selectOption(c.domain);
    }
    if(index%75===0)check(`command count ${index+1}`,await page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).commands.length)===index+1);
    for(const m of plan.checkpoints.filter(m=>m.index===index+1)){
      const save=await read(),s=save.checkpoint;
      check(`${m.name}: exact replay checkpoint`,save.checksum===m.checksum);
      const point={name:m.name,index:save.commands.length,date:s.date,fan:s.fan,education:s.education,job:s.job,care:s.household.careLoad,energy:s.energy,needs:s.health.supportNeeds,support:s.health.supportPlan,savings:s.savings,debt:s.debt,freeHours:s.freeHours,friends:s.friends};
      observed.push(point);
      if(m.name==='limited-student')check('student with debt cannot pay the optional trip',s.education==='college'&&s.debt>0&&await page.locator('[data-choice="meet"]').isDisabled());
      if(m.name==='not-student')check('same education fork permits employment',s.education!=='college'&&s.job==='service');
      if(['at-home','low-cost-return','home-instead','return','fan-return','care-return','keep-participating'].includes(m.name))check(`${m.name}: home participation is active`,s.fan.active);
      if(['paused','teen-exit','decline-return','fan-exit','care-exit','work-exit'].includes(m.name))check(`${m.name}: fan participation may stop`,!s.fan.active);
      if(m.name==='budget-recovered')check('income can clear basic-living debt and restore choice',!!s.job&&s.debt===0&&await page.locator('[data-choice="meet"]').isEnabled());
      if(m.name==='friend-created')check('persistent friend is explicitly fictional',s.friends.length===1&&s.friends[0].name.includes('虛構'));
      if(m.name==='no-friend')check('declining social contact creates no persistent friend',s.friends.length===0);
      if(m.name==='fan-exit'&&plan.name==='friendship-persistence')check('friend survives fan exit',s.friends[0].id===observed.find(p=>p.name==='friend-created').friends[0].id);
      if(m.name==='friend-after-exit')check('chat improves friendship while fan participation remains stopped',!s.fan.active&&s.friends[0].closeness>observed.find(p=>p.name==='fan-exit').friends[0].closeness);
      if(m.name==='decade-opportunity'){
        const from=observed.find(p=>p.name==='teen-exit').date,months=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7));
        check('later opportunity occurs after at least ten inactive years',!s.fan.active&&!!s.job&&months(s.date)-months(from)>=120);
      }
      if(['care-with-fandom','care-return','keep-participating'].includes(m.name))check('ordinary care and fandom coexist without inventing parenting',s.household.careLoad>0&&s.fan.active&&!Object.hasOwn(s,'children'));
      if(m.name==='work-contact')check('employment/low energy does not force fan identity',!!s.job&&s.energy<55&&!s.fan.aware);
      if(m.name==='no-interest')check('declining interest leaves job intact and no fan assignment',!!s.job&&!s.fan.aware);
      if(m.name==='work-rebalanced')check('support and participation do not remove health needs',s.fan.active&&s.health.supportNeeds&&s.health.supportPlan&&s.energy>=55);
      if(m.name==='paid-friend-trip')check('paid choice concerns fictional friends, with no private-affection state',save.commands.at(-1).id==='meet'&&s.friends.every(f=>f.name.includes('虛構'))&&!Object.keys(s).some(k=>/affection|privateLove|romance/i.test(k)));
      if(m.name==='other-job')check('rural birthplace does not assign farming',s.residence.urbanicity==='rural'&&s.job==='service');
      if(m.name==='limited-student'||m.name==='decade-opportunity'){
        await page.setViewportSize({width:320,height:780});
        check('story decision fits 320px',await page.locator('#decision-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=innerWidth+1));
        await page.screenshot({path:`output/r06/${plan.name}-${m.name}-320.png`});await page.setViewportSize({width:1440,height:1000});
      }
    }
  }
  const final=await read();check('entire branch matches legal command plan',JSON.stringify(final.commands)===JSON.stringify(plan.commands)&&final.checksum===plan.finalChecksum);
  await page.reload();await page.locator('#life-scene').waitFor();check('reload preserves chosen branch',(await read()).checksum===plan.finalChecksum);
  await openSave();await page.locator('#replay').click();check('complete branch UI replay matches',(await page.getByRole('status').innerText()).includes('完全一致'));
  await openSave();const pending=page.waitForEvent('download');await page.locator('#export').click();await(await pending).saveAs(`output/r06/${plan.name}-browser.json`);
  await dismiss();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r06/${plan.name}-final.png`});
  check('no page errors',errors.length===0);
  return {name:plan.name,scope:'Declared partial mechanisms only; no complete F-story claim',commands:plan.commands.length,seed:plan.initial.seed,results,observed,errors};
}
