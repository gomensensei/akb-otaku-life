// Generated with scripts/build-recovery-browser.py; never injects game state.
async (page) => {
  const plan=__RECOVERY_PLAN__;
  const results=[],errors=[],observed=[];page.on('pageerror',e=>errors.push(String(e)));
  const check=(name,ok)=>{if(!ok)throw Error(`${plan.kind}: ${name}`);results.push({name,status:'PASS'});};
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  const dismiss=async()=>{if(await page.locator('#birth-dialog[open]').count())await page.locator('#begin-life').click();if(await page.locator('#decision-dialog[open]').count())await page.locator('#defer-decision').click();};
  const openSave=async()=>{await dismiss();await page.locator('#open-save').click();};
  const load=async(file,checksum)=>{
    let input;
    if(await page.locator('#recover-import').count()){
      const d=page.locator('details').filter({has:page.locator('#recover-import')});if((await d.getAttribute('open'))===null)await d.locator('summary').click();
      input=page.locator('#recover-import');
    }else {await openSave();input=page.locator('#import');}
    const original=await input.elementHandle();await input.setInputFiles(file);
    // file.text() is async; an identical previous success notice is not completion evidence.
    await page.waitForFunction(node=>!node.isConnected,original);
    await page.waitForFunction(expected=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).checksum===expected,checksum);
    await page.getByRole('status').filter({hasText:/通過重播校驗|已從檔案恢復/}).waitFor();
  };
  const exportSave=async file=>{await openSave();const pending=page.waitForEvent('download');await page.locator('#export').click();await (await pending).saveAs(file);};
  await load(`output/r05/routes/${plan.kind}-birth.json`,plan.birthChecksum);
  const birth=await read();check('starts at zero-command random birth, without assigned skills or job',birth.commands.length===0&&birth.initial.seed===plan.initial.seed&&Object.values(birth.checkpoint.skills).every(v=>v===0)&&birth.checkpoint.job===null);
  let courseStart=null,pauseState=null;
  for(let index=0;index<plan.commands.length;index++){
    const c=plan.commands[index];
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else {
      if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();
      if(c.type==='choose')await page.locator(`[data-choice="${c.id}"]`).click();
      else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);
      else if(c.type==='learningFocus')await page.locator('#learning-focus').selectOption(c.domain);
    }
    if(index%50===0)check(`UI command count ${index+1}`,await page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).commands.length)===index+1);
    const marks=plan.checkpoints.filter(m=>m.index===index+1);
    for(const m of marks){
      const save=await read(),s=save.checkpoint;check(`${m.name}: exact state checksum`,save.checksum===m.checksum);
      observed.push({name:m.name,commands:save.commands.length,date:s.date,learning:s.learning,language:s.skills.language,savings:s.savings,debt:s.debt,income:s.income,cost:s.livingCost,energy:s.energy,hours:s.freeHours,arrangement:s.employment.arrangement});
      if(m.name==='course-started')courseStart=s;
      if(m.name==='course-paused'){
        pauseState=s;
        check('paused progress retained, no completion bonus',s.learning.status===plan.kind&&s.learning.completed<6&&s.skills.language===Math.min(100,courseStart.skills.language+s.learning.completed));
        check('main story no longer calls paused course active',(await page.locator('.life-focus').innerText()).includes('進修暫停')&&!(await page.locator('.life-focus').innerText()).includes('正在累積'));
        check('pause reason and monthly fee rule visible inside actual decision modal',await page.locator('#decision-dialog').evaluate(n=>n.matches(':modal'))&&(await page.locator('.resource-context').innerText()).includes('暫停月份不扣課程費'));
        check('pause note refers to last settlement and next review',(await page.locator('.resource-context').innerText()).includes('上次月度結算')&&(await page.locator('.resource-context').innerText()).includes('下個月會重新檢查'));
        for(const [width,height]of [[320,780],[1440,1000]]){
          await page.setViewportSize({width,height});const fit=await page.locator('#decision-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;});
          check(`pause modal fits ${width}`,fit);await page.screenshot({path:`output/r05/${plan.kind}-paused-${width}.png`});
        }
        await page.keyboard.press('Escape');check('deferring pause context cannot skip the pending choice',(await read()).checksum===save.checksum&&await page.locator('#month').isDisabled());
        await page.reload();await page.locator('#life-scene').waitFor();check('reload retains pause, progress and RNG',(await read()).checksum===save.checksum);
        await openSave();await page.locator('#replay').click();check('paused save replays exactly',(await page.getByRole('status').innerText()).includes('完全一致'));
        await exportSave(`output/r05/${plan.kind}-paused-browser.json`);await load(`output/r05/${plan.kind}-paused-browser.json`,save.checksum);
        check('paused export/import preserves exact checkpoint',(await read()).checksum===save.checksum);
      }
      if(m.name==='course-resumed'){
        check('same course resumes, rather than being restarted',s.learning.domain===pauseState.learning.domain&&s.learning.completed===pauseState.learning.completed+1);
        check('resume gives only one month of experience',s.skills.language===Math.min(100,pauseState.skills.language+1));
        check('active main summary shown, old pause warning removed',(await page.locator('.life-focus').innerText()).includes('正在累積')&&!(await page.locator('.resource-context').allTextContents()).join('').includes('進修暫停'));
        await page.screenshot({path:`output/r05/${plan.kind}-resumed.png`});
      }
      if(m.name==='course-completed')check('six actual participation months complete once, preserving original job choice',s.learning===null&&s.skills.language===Math.min(100,courseStart.skills.language+8)&&s.log.filter(l=>l.text.includes('完成六個可持續參與的語言')).length===courseStart.log.filter(l=>l.text.includes('完成六個可持續參與的語言')).length+1);
      if(m.name==='reduced-deficit'){
        check('reduced salary does not cover living cost',s.employment.arrangement==='reduced'&&s.income<s.livingCost);
        check('deficit is explained inside an actual pending decision',(await page.locator('#decision-dialog .resource-context').innerText()).includes(`每月不足 ${s.livingCost-s.income}`));
        await page.screenshot({path:'output/r05/reduced-deficit.png'});
      }
      if(m.name==='standard-restored')check('restoring hours restores salary but retains health needs',s.employment.arrangement==='standard'&&s.income>s.livingCost&&s.health.supportNeeds);
      if(m.name==='balance-recovered'){
        check('restored income produces positive monthly balance',s.income>s.livingCost&&s.savings>observed.find(o=>o.name==='standard-restored').savings);
        check('obsolete deficit warning is removed',!(await page.locator('.resource-context').allTextContents()).join('').includes('每月不足'));
      }
    }
  }
  const final=await read();check('all planned commands were executed through UI, no state injection',JSON.stringify(final.commands)===JSON.stringify(plan.commands)&&final.checksum===plan.finalChecksum);
  await openSave();await page.locator('#replay').click();check('complete UI path replays exactly',(await page.getByRole('status').innerText()).includes('完全一致'));
  await exportSave(`output/r05/${plan.kind}-final-browser.json`);await load(`output/r05/${plan.kind}-final-browser.json`,plan.finalChecksum);check('final export/import exact', (await read()).checksum===plan.finalChecksum);
  // Alternate, voluntary exit from the exact same money-paused checkpoint.
  if(plan.kind==='money'){
    await load('output/r05/money-paused-browser.json',plan.checkpoints.find(m=>m.name==='course-paused').checksum);const before=await read();let exited=false;
    for(let i=0;i<60;i++){
      const s=(await read()).checkpoint;if(s.pending){
        if(s.pending.choices.some(c=>c.id==='cancel-learning')){await page.locator('[data-choice="cancel-learning"]').click();exited=true;break;}
        const ids=await page.locator('.choice:not(:disabled)').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-choice')));await page.locator(`[data-choice="${ids.includes('rest')?'rest':ids[0]}"]`).click();
      }else await page.locator('#month').click();
    }
    const after=await read();check('same paused life can opt out without a forced recovery story',exited&&after.checkpoint.learning===null&&after.checkpoint.skills.language===before.checkpoint.skills.language);
    await openSave();await page.locator('#replay').click();check('voluntary exit branch also replays',(await page.getByRole('status').innerText()).includes('完全一致'));await exportSave('output/r05/money-cancel-browser.json');
  }
  check('zero JavaScript page errors',errors.length===0);
  return {kind:plan.kind,scope:'Every command from random birth executed through real production UI; no state injection',uiCommands:plan.commands.length,initial:plan.initial,results,observed,errors};
}
