// R12 isolated acceptance: valid imports and normal UI commands, no state injection.
async(page)=>{
  const plan=__WORKLOAD_PLAN__,results=[],observed=[],errors=[];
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
  const mobile=async(name,checksum)=>{
    await page.setViewportSize({width:320,height:780});check(`${name}: mobile dialog fits`,await page.locator('#decision-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;}));await page.screenshot({path:`output/r12/${plan.name}-${name}-320.png`});
    await page.keyboard.press('Escape');check(`${name}: Escape retains pending state and resources`,(await read()).checksum===checksum&&await page.locator('#month').isDisabled());await page.locator('#reopen-decision').click();await page.setViewportSize({width:1440,height:1000});
  };

  await page.goto('http://127.0.0.1:4174/');
  await page.locator('#birth-form, #life-scene').first().waitFor();
  await page.setViewportSize({width:1440,height:1000});await load(`output/r12/routes/${plan.name}-birth.json`,plan.birthChecksum);

  const birth=await read();
  if(plan.compat){check('legacy import keeps version without peak field',birth.engine===plan.engine&&!Object.hasOwn(birth.checkpoint,'workload'));check('legacy rule notice correct',(await page.locator('#life-details').innerText()).includes(`按 ${plan.engine.slice(7,10)} 規則`));}
  else check('newborn remains unassigned without peak',birth.engine==='growth-0.9.0'&&birth.commands.length===0&&!birth.checkpoint.job&&!birth.checkpoint.fan.active&&birth.checkpoint.workload.active===null&&birth.checkpoint.workload.episodes===0&&Object.values(birth.checkpoint.skills).every(x=>x===0));
  for(let i=0;i<plan.commands.length;i++){
    const c=plan.commands[i],before=(await read()).checkpoint;
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else{if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();if(c.type==='choose')await page.locator(`[data-choice="${c.id}"]`).click();else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);else await page.locator('#learning-focus').selectOption(c.domain);}
    const save=await read(),s=save.checkpoint;
    if(!plan.compat&&c.type==='choose'&&before.pending?.rule==='workload_review'){
      check(`response ${i+1}: no instant money or fan/skill assignment`,s.savings===before.savings&&s.debt===before.debt&&s.job===before.job&&JSON.stringify(s.fan)===JSON.stringify(before.fan)&&JSON.stringify(s.skills)===JSON.stringify(before.skills));
      if(c.id==='peak-request')check('negotiating uses one hour without instant refund or sharing',s.freeHours===before.freeHours-1&&!s.workload.active.shared&&s.income===before.income);
      if(c.id==='peak-keep')check('keeping does not invent rewards',s.freeHours===before.freeHours&&s.income===before.income&&s.energy===before.energy);
    }
    if(!plan.compat&&c.type==='advance'&&c.months===1&&before.job&&!s.ended)check(`month ${i+1}: living and actual course fee settled once`,s.savings-s.debt-(before.savings-before.debt)===s.income-s.livingCost-(s.learningHours?2:0));
    for(const m of plan.checkpoints.filter(m=>m.index===i+1)){
      check(`${m.name}: exact engine checkpoint`,save.checksum===m.checksum);observed.push({name:m.name,index:i+1,date:s.date,job:s.job,workload:s.workload,learning:s.learning,learningHours:s.learningHours,freeHours:s.freeHours,energy:s.energy,income:s.income,fan:s.fan,health:s.health});
      if(['peak-review','sector-peak','course-time-paused'].includes(m.name)){
        check('real active workload review has readable resource context',s.pending.rule==='workload_review'&&!!s.workload.active&&(await page.locator('.resource-context').innerText()).includes('短期工作高峰'));
        check('reduced-hours choice warns about income',await page.locator('[data-choice="peak-reduced"]').count()===0||(await page.locator('[data-choice="peak-reduced"]').innerText()).includes('月入約75%'));
        if(['peak-share','peak-declined','peak-course-recovery'].includes(plan.name))await mobile(m.name,m.checksum);
      }
      if(m.name==='shared-planned')check('sharing is a plan for next full month',s.workload.active.nextShared&&!s.workload.active.shared&&s.workload.active.response==='accepted');
      if(m.name==='shared-effective')check('sharing now reduces workload',s.workload.active.shared&&!s.workload.active.nextShared);
      if(m.name==='request-declined')check('rejection has no hidden approval',s.workload.active.response==='declined'&&!s.workload.active.nextShared&&!s.workload.active.shared);
      if(['reduced','reduced-month','reduced-after-peak'].includes(m.name))check('reduced income remains an explicit ongoing arrangement',s.employment.arrangement==='reduced'&&s.income===75);
      if(['peak-ended','shared-ended','declined-peak-ended','sector-recovered','ended-course-stays-stopped','fan-peak-ended'].includes(m.name))check('peak expires without assigning new job',s.workload.active===null&&s.job===before.job);
      if(m.name==='no-peak-before-tenure')check('a job does not force a peak immediately',s.workload.episodes===0&&s.workload.active===null);
      if(m.name==='before-peak-active-course')check('course was active before the workload',s.learning.status==='active'&&!s.workload.active);
      if(m.name==='course-time-paused'){
        check('actual workload leaves insufficient course time',s.learning.status==='time'&&s.learningHours===0&&s.freeHours<4);
        check('pause context preserves progress',(await page.locator('.resource-context').innerText()).includes('進修暫停'));
        const context=page.locator('.resource-context');if(await context.getAttribute('open')===null){await context.locator('summary').click();check('folded context expands real progress explanation',(await context.innerText()).includes('已完成 1/6'));await context.locator('summary').click();}
        if(plan.name==='peak-course-recovery'){await exportSave('output/r12/course-paused-mid-browser.json');await load('output/r12/course-paused-mid-browser.json',m.checksum);check('mid pause import exact',(await read()).checksum===m.checksum);}
      }
      if(m.name==='course-resumed')check('course resumes only after real capacity returns',!s.workload.active&&s.learning.status==='active'&&s.learningHours===4);
      if(m.name==='course-completed')check('six participated months eventually finish',s.learning===null&&s.log.some(l=>l.text.includes('完成六個可持續參與')));
      if(m.name==='course-stopped')check('stopping keeps earned skills and does not refund time',s.learning===null&&JSON.stringify(s.skills)===JSON.stringify(before.skills)&&s.freeHours===before.freeHours&&s.savings===before.savings);
      if(m.name==='ended-course-stays-stopped')check('ending work peak does not restart cancelled course',s.learning===null);
      if(m.name==='fan-time-blocked'){
        check('home activity truly disabled by available time',await page.locator('[data-choice="home"]').isDisabled()&&(await page.locator('[data-choice="home"]').innerText()).includes('需 3 小時'));
        check('neutral defer remains available',await page.locator('[data-choice="rest"]').isEnabled());await mobile('fan-time-blocked',m.checksum);
      }
      if(m.name==='fan-deferred')check('defer keeps actual fan state without new costs',JSON.stringify(s.fan)===JSON.stringify(before.fan)&&s.freeHours===before.freeHours&&s.savings===before.savings);
      if(m.name==='fan-capacity-returned')check('actual later home choice available',!s.workload.active&&await page.locator('[data-choice="home"]').isEnabled());
      if(m.name==='fan-home-again')check('later participation is explicit',s.fan.active&&save.commands.at(-1).id==='home'&&s.fan.memories===before.fan.memories+1);
    }
  }
  const final=await read();check('whole branch matches legal commands',final.checksum===plan.finalChecksum&&JSON.stringify(final.commands)===JSON.stringify(plan.allCommands??plan.commands));
  await page.reload();await page.locator('#life-scene').waitFor();check('reload exact',(await read()).checksum===plan.finalChecksum);await openSave();await page.locator('#replay').click();check('full UI replay exact',(await page.getByRole('status').innerText()).includes('完全一致'));
  await exportSave(`output/r12/${plan.name}-browser.json`);await load(`output/r12/${plan.name}-browser.json`,plan.finalChecksum);check('export/import exact',(await read()).checksum===plan.finalChecksum);
  if(plan.compat){await openSave();await page.locator('#restart').click();check('legacy restart retains engine',(await read()).engine===plan.engine&&(await read()).checksum===plan.restartChecksum);check('restart backup retained',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.finalChecksum));await dismiss();
    if(plan.name==='compat-v08'){await openSave();await page.locator('#new-life').click();check('birth remains fully random',await page.locator('#birth-form select').count()===0);await page.locator('.birth-button').click();check('new life uses 0.9 without predefined work',(await read()).engine==='growth-0.9.0'&&(await read()).commands.length===0&&(await read()).checkpoint.workload.episodes===0&&(await read()).checkpoint.workload.active===null);check('new life backs up restart',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.restartChecksum));await dismiss();}
  }
  await dismiss();if(await page.locator('#workload-details').count()){await page.locator('#open-life').click();if(await page.locator('#workload-details').getAttribute('open')===null)await page.locator('#workload-details summary').click();await page.setViewportSize({width:320,height:780});await page.locator('#workload-details').scrollIntoViewIfNeeded();await page.screenshot({path:`output/r12/${plan.name}-detail-320.png`});await page.setViewportSize({width:1440,height:1000});}
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r12/${plan.name}-final.png`});check('no page errors',errors.length===0);return {name:plan.name,seed:plan.initial.seed,commands:plan.commands.length,results,observed,errors};
}
