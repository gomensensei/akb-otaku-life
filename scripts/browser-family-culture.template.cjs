// QA-only; normal UI commands from validated saves, with no state injection.
async(page)=>{
  const plan=__FAMILY_PLAN__,results=[],observed=[],errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const check=(name,ok)=>{if(!ok)throw Error(`${plan.name}: ${name}`);results.push({name,status:'PASS'});};
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  const dismiss=async()=>{if(await page.locator('#birth-dialog[open]').count())await page.locator('#begin-life').click();if(await page.locator('#decision-dialog[open]').count())await page.locator('#defer-decision').click();};
  const openSave=async()=>{await dismiss();await page.locator('#open-save').click();};
  const load=async(path,checksum)=>{
    let input;
    if(await page.locator('#recover-import').count()){
      const d=page.locator('details').filter({has:page.locator('#recover-import')});if(await d.getAttribute('open')===null)await d.locator('summary').click();input=page.locator('#recover-import');
    }else{await openSave();input=page.locator('#import');}
    const old=await input.elementHandle();await input.setInputFiles(path);await page.waitForFunction(n=>!n.isConnected,old);
    await page.waitForFunction(c=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).checksum===c,checksum);
  };
  await page.setViewportSize({width:1440,height:1000});
  await load(`output/r07/routes/${plan.name}-birth.json`,plan.birthChecksum);
  const birth=await read(),base=birth.commands.length;
  if(plan.compat){
    check('legacy import keeps exact engine and omits new family state',birth.engine===plan.engine&&!Object.hasOwn(birth.checkpoint,'familyCulture'));
    check('legacy rule notice is visible',(await page.locator('#life-details').innerText()).includes(plan.engine==='growth-0.3.0'?'按 0.3 規則':'按 0.4 規則'));
  }else check('randomBirth starts without child skills, tastes, job or fan identity',base===0&&birth.checkpoint.job===null&&!birth.checkpoint.fan.aware&&!birth.checkpoint.fan.active&&Object.values(birth.checkpoint.skills).every(v=>v===0)&&Object.values(birth.checkpoint.interests).every(v=>v===0));
  for(let index=0;index<plan.commands.length;index++){
    const c=plan.commands[index];
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else{
      if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();
      if(c.type==='choose')await page.locator(`[data-choice="${c.id}"]`).click();
      else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);
      else await page.locator('#learning-focus').selectOption(c.domain);
    }
    for(const m of plan.checkpoints.filter(m=>m.index===index+1)){
      const save=await read(),s=save.checkpoint;check(`${m.name}: exact legal checkpoint`,save.checksum===m.checksum);
      observed.push({name:m.name,date:s.date,fan:s.fan,job:s.job,familyCulture:s.familyCulture,skills:s.skills,interests:s.interests});
      if(m.name==='family-choice'){
        check('family and child interests are explicitly separated',(await page.locator('#decision-story').innerText()).includes('家人的興趣不會決定'));
        check('all three free childhood choices available',await page.locator('[data-choice="family-share"]').isEnabled()&&await page.locator('[data-choice="family-other"]').isEnabled()&&await page.locator('[data-choice="rest"]').isEnabled());
        if(plan.name==='family-share'){
          await page.setViewportSize({width:320,height:780});
          check('320px native decision has no horizontal overflow',await page.locator('#decision-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=innerWidth+1));
          check('choice text remains readable at 17px with 44px touch targets',await page.locator('.choice strong').first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=17)&&await page.locator('.choice').first().evaluate(n=>n.getBoundingClientRect().height>=44));
          await page.locator('.choice-explanations summary').click();
          check('expanded explanation contains opt-out freedom',(await page.locator('.choice-explanations').textContent()).includes('以後仍可重新選擇'));
          await page.screenshot({path:'output/r07/family-choice-320.png'});
          await page.keyboard.press('Tab');check('keyboard focus stays inside dialog',await page.locator('#decision-dialog').evaluate(n=>n.contains(document.activeElement)));
          await page.keyboard.press('Escape');check('Escape keeps pending choice and checksum',(await read()).checksum===m.checksum&&await page.locator('#month').isDisabled());
          await page.locator('#reopen-decision').click();await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:'output/r07/family-choice-desktop.png'});
        }
      }
      if(['shared-no-membership','changed-mind','adult-shared'].includes(m.name))check('sharing does not activate fandom',!s.fan.active&&s.familyCulture.sharedMoments>0);
      if(m.name==='own-interest')check('alternative interest leaves fandom and childhood impressions unassigned',!s.fan.aware&&!s.fan.active&&s.familyCulture.childhoodImpressions===0&&Object.values(s.skills).some(v=>v>0));
      if(['declined','overseas-decline'].includes(m.name))check('declining leaves parent interest intact and no child membership',s.familyCulture.akbInterest&&!s.fan.active&&s.familyCulture.childhoodImpressions===0);
      if(['teen-entry','adult-return'].includes(m.name))check('participation follows a separate explicit choice',s.fan.active&&save.commands.at(-1).id==='home');
      if(['teen-exit','adult-declined'].includes(m.name))check('exit/decline leaves childhood memory without active membership',!s.fan.active&&s.familyCulture.childhoodImpressions>0);
      if(m.name==='adult-recall'){
        check('adult recall preserves childhood memory without forcing return',Number(s.date.slice(0,4))-s.config.birthYear>=18&&s.familyCulture.childhoodImpressions>0&&!s.fan.active);
        if(plan.name==='family-adult-return'){await page.setViewportSize({width:320,height:780});check('adult recall fits mobile dialog',await page.locator('#decision-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1));await page.screenshot({path:'output/r07/family-adult-320.png'});await page.setViewportSize({width:1440,height:1000});}
      }
    }
  }
  const final=await read();check('entire UI branch equals engine plan',final.checksum===plan.finalChecksum&&JSON.stringify(final.commands)===JSON.stringify(plan.allCommands??plan.commands)&&final.commands.length===base+plan.commands.length);
  await page.reload();await page.locator('#life-scene').waitFor();check('reload retains exact family memory and version',(await read()).checksum===plan.finalChecksum);
  await openSave();await page.locator('#replay').click();check('UI full replay matches',(await page.getByRole('status').innerText()).includes('完全一致'));
  await openSave();const download=page.waitForEvent('download');await page.locator('#export').click();await(await download).saveAs(`output/r07/${plan.name}-browser.json`);
  await load(`output/r07/${plan.name}-browser.json`,plan.finalChecksum);check('export can be imported unchanged',(await read()).checksum===plan.finalChecksum);
  if(plan.compat){
    await openSave();await page.locator('#restart').click();check('same-start restart retains frozen engine',(await read()).engine===plan.engine&&(await read()).checksum===plan.restartChecksum);
    check('restart preserves pre-restart save in backup',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.finalChecksum));
    await dismiss();
    if(plan.name==='compat-v04'){
      await openSave();await page.locator('#new-life').click();check('new birth UI has no manual geography/year/preset controls',await page.locator('#birth-form select').count()===0);
      await page.locator('.birth-button').click();check('new random life uses current engine',(await read()).engine==='growth-0.5.0'&&(await read()).commands.length===0);
      check('birth receipt explains unformed child tastes',(await page.locator('#birth-dialog').innerText()).includes('還沒有固定興趣'));
      check('new life backs up old engine without migration',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.restartChecksum));await dismiss();
    }
  }
  await dismiss();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r07/${plan.name}-final.png`});
  check('no page errors',errors.length===0);return {name:plan.name,commands:plan.commands.length,seed:plan.initial.seed,results,observed,errors};
}
