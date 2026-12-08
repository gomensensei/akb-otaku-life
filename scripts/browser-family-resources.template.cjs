// Isolated R08 QA: legal randomBirth commands only, no state injection.
async(page)=>{
  const plan=__RESOURCE_PLAN__,results=[],observed=[],errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const check=(name,ok)=>{if(!ok)throw Error(`${plan.name}: ${name}`);results.push({name,status:'PASS'});};
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  const dismiss=async()=>{if(await page.locator('#birth-dialog[open]').count())await page.locator('#begin-life').click();if(await page.locator('#decision-dialog[open]').count())await page.locator('#defer-decision').click();};
  const openSave=async()=>{await dismiss();await page.locator('#open-save').click();};
  const load=async(path,checksum)=>{
    let input;if(await page.locator('#recover-import').count()){
      const d=page.locator('details').filter({has:page.locator('#recover-import')});if(await d.getAttribute('open')===null)await d.locator('summary').click();input=page.locator('#recover-import');
    }else{await openSave();input=page.locator('#import');}
    const old=await input.elementHandle();await input.setInputFiles(path);await page.waitForFunction(n=>!n.isConnected,old);await page.waitForFunction(c=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).checksum===c,checksum);
  };
  const exportSave=async(path)=>{await openSave();const download=page.waitForEvent('download');await page.locator('#export').click();await(await download).saveAs(path);};
  await page.setViewportSize({width:1440,height:1000});await load(`output/r08/routes/${plan.name}-birth.json`,plan.birthChecksum);
  const birth=await read();check('newborn current engine with no assigned job/skills/fan identity',birth.engine==='growth-0.5.0'&&birth.commands.length===0&&!birth.checkpoint.job&&!birth.checkpoint.fan.aware&&Object.values(birth.checkpoint.skills).every(v=>v===0));
  for(let i=0;i<plan.commands.length;i++){
    const c=plan.commands[i],before=(await read()).checkpoint;
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else{
      if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();
      if(c.type==='choose')await page.locator(`[data-choice="${c.id}"]`).click();
      else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);
      else await page.locator('#learning-focus').selectOption(c.domain);
    }
    const save=await read(),s=save.checkpoint;
    if(c.type==='advance'&&before.learning&&!s.ended){
      const participated=(s.learning?.completed??6)>before.learning.completed;
      check(`month ${i+1}: actual fee and learning time conserved`,s.savings-s.debt-(before.savings-before.debt)===s.income-s.livingCost-(participated?2:0)&&s.learningHours===(participated?4:0));
    }
    if(c.type==='choose'&&before.pending?.rule==='family_exposure'&&before.learning){
      const choice=before.pending.choices.find(x=>x.id===c.id);
      check(`family ${i+1}: 2/4/0 hours charged without refunding course time`,s.freeHours===before.freeHours-choice.time&&s.learningHours===before.learningHours&&s.leave===before.leave-choice.leave);
      check(`family ${i+1}: no course fee/progress, debt, job or relationship mutation`,JSON.stringify(s.learning)===JSON.stringify(before.learning)&&s.savings===before.savings&&s.debt===before.debt&&s.job===before.job&&JSON.stringify(s.household)===JSON.stringify(before.household)&&JSON.stringify(s.friends)===JSON.stringify(before.friends));
      check(`family ${i+1}: parent taste and child participation remain separate`,s.familyCulture.akbInterest&&s.familyCulture.knownSince===before.familyCulture.knownSince&&s.fan.active===before.fan.active);
      if(c.id==='rest'||c.id==='family-share')check(`family ${i+1}: no free skill gain`,JSON.stringify(s.skills)===JSON.stringify(before.skills));
    }
    for(const m of plan.checkpoints.filter(m=>m.index===i+1)){
      check(`${m.name}: exact engine checkpoint`,save.checksum===m.checksum);
      observed.push({name:m.name,index:i+1,date:s.date,learning:s.learning,learningHours:s.learningHours,freeHours:s.freeHours,energy:s.energy,savings:s.savings,debt:s.debt,income:s.income,cost:s.livingCost,skills:s.skills,familyCulture:s.familyCulture,health:s.health,employment:s.employment,job:s.job,fan:s.fan});
      if(m.name==='course-paused')check('pause summary preserves progress and states the cause',(await page.locator('.life-focus').innerText()).includes('進修暫停')&&s.learning.status!=='active');
      if(m.name==='paused-family'){
        check('paused course and a real family invitation coexist',s.pending.rule==='family_exposure'&&s.learning.status!=='active'&&s.familyCulture.childhoodImpressions>0);
        const text=await page.locator('.resource-context').innerText();check('family dialog explains previous settlement and next review',text.includes('上次月度結算')&&text.includes('暫停月份不扣課程費')&&text.includes('下個月會重新檢查'));
      }
      if(['active-family','paused-family'].includes(m.name)&&['active-share','money-recovery','energy-recovery','time-family-recovery'].includes(plan.name)){
        await page.setViewportSize({width:320,height:780});check('family resource dialog fits 320px',await page.locator('#decision-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;}));
        await page.screenshot({path:`output/r08/${plan.name}-${m.name}-320.png`});
        await page.keyboard.press('Escape');check('Escape cannot skip family choice or refund resources',(await read()).checksum===save.checksum&&await page.locator('#month').isDisabled());
        await page.reload();await page.locator('#life-scene').waitFor();check('reload retains family invitation, course progress and RNG',(await read()).checksum===save.checksum);
        await exportSave(`output/r08/${plan.name}-mid-browser.json`);await load(`output/r08/${plan.name}-mid-browser.json`,save.checksum);check('mid-course export/import retains checkpoint',(await read()).checksum===save.checksum);
        await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:`output/r08/${plan.name}-${m.name}-desktop.png`});
      }
      if(m.name==='course-resumed'){
        const paused=observed.find(o=>o.name==='course-paused');check('same course resumes by one actual participation month',s.learning.domain===paused.learning.domain&&s.learning.completed===paused.learning.completed+1&&s.skills.language===paused.skills.language+1);
        check('resume removes stale pause message',(await page.locator('.life-focus').innerText()).includes('正在累積')&&!(await page.locator('.resource-context').allTextContents()).join('').includes('進修暫停'));
      }
      if(m.name==='course-completed')check('course completes exactly once after six participation months',s.learning===null&&s.log.filter(l=>l.text.includes('完成六個可持續參與的語言')).length===plan.completionsAtStart+1);
      if(m.name==='course-cancelled')check('voluntary cancellation keeps learned skill and family memory',s.learning===null&&JSON.stringify(s.skills)===JSON.stringify(before.skills)&&JSON.stringify(s.familyCulture)===JSON.stringify(before.familyCulture)&&s.savings===before.savings&&s.debt===before.debt);
      if(m.name==='cancel-retained')check('cancelled course stays cancelled',s.learning===null);
    }
  }
  const final=await read();check('all normal UI commands match full engine plan',final.checksum===plan.finalChecksum&&JSON.stringify(final.commands)===JSON.stringify(plan.commands));
  await page.reload();await page.locator('#life-scene').waitFor();check('final reload exact',(await read()).checksum===plan.finalChecksum);
  await openSave();await page.locator('#replay').click();check('full UI replay exact',(await page.getByRole('status').innerText()).includes('完全一致'));
  await exportSave(`output/r08/${plan.name}-browser.json`);await load(`output/r08/${plan.name}-browser.json`,plan.finalChecksum);check('full export/import exact',(await read()).checksum===plan.finalChecksum);
  await dismiss();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r08/${plan.name}-final.png`});check('no page errors',errors.length===0);
  return {name:plan.name,seed:plan.initial.seed,commands:plan.commands.length,results,observed,errors};
}
