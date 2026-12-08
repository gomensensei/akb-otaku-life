// R10 isolated acceptance: valid imports and normal UI commands, no state injection.
async(page)=>{
  const plan=__STUDENT_SCHOOL_PLAN__,results=[],observed=[],errors=[];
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
    await page.setViewportSize({width:320,height:780});check(`${name}: mobile dialog fits`,await page.locator('#decision-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;}));await page.screenshot({path:`output/r10/${plan.name}-${name}-320.png`});
    await page.keyboard.press('Escape');check(`${name}: Escape retains pending state and resources`,(await read()).checksum===checksum&&await page.locator('#month').isDisabled());await page.locator('#reopen-decision').click();await page.setViewportSize({width:1440,height:1000});
  };
  await page.setViewportSize({width:1440,height:1000});await load(`output/r10/routes/${plan.name}-birth.json`,plan.birthChecksum);
  const birth=await read();if(plan.compat){check('legacy import omits new student/school state',birth.engine===plan.engine&&!Object.hasOwn(birth.checkpoint,'studentWork')&&!Object.hasOwn(birth.checkpoint,'schoolCircle'));check('legacy rule notice correct',(await page.locator('#life-details').innerText()).includes(`按 ${plan.engine.slice(7,10)} 規則`));}
  else check('zero-command newborn has no assigned job, interests or fan identity',birth.engine==='growth-0.7.0'&&birth.commands.length===0&&!birth.checkpoint.job&&!birth.checkpoint.fan.aware&&!birth.checkpoint.fan.active&&Object.values(birth.checkpoint.skills).every(v=>v===0)&&Object.values(birth.checkpoint.interests).every(v=>v===0));
  for(let i=0;i<plan.commands.length;i++){
    const c=plan.commands[i],before=(await read()).checkpoint;
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else{if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();if(c.type==='choose')await page.locator(`[data-choice="${c.id}"]`).click();else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);else await page.locator('#learning-focus').selectOption(c.domain);}
    const save=await read(),s=save.checkpoint;
    if(!plan.compat&&c.type==='choose'&&['student-start','student-stop'].includes(c.id)){
      check(`plan ${i+1}: no immediate pay, time refund, identity or skill assignment`,s.savings===before.savings&&s.debt===before.debt&&s.freeHours===before.freeHours&&s.studentWork.hoursUsed===before.studentWork.hoursUsed&&s.studentWork.incomeEarned===before.studentWork.incomeEarned&&s.job===null&&s.education==='college'&&JSON.stringify(s.skills)===JSON.stringify(before.skills)&&JSON.stringify(s.fan)===JSON.stringify(before.fan));
    }
    if(!plan.compat&&c.type==='advance'&&before.education==='college'&&!s.ended){
      check(`month ${i+1}: actual work pay/counter match`,s.studentWork.totalEarned-before.studentWork.totalEarned===s.studentWork.incomeEarned&&s.studentWork.monthsWorked-before.studentWork.monthsWorked===(s.studentWork.lastReview==='worked'?1:0));
      check(`month ${i+1}: living net includes actual pay once`,s.savings-s.debt-(before.savings-before.debt)===s.income-s.livingCost-(s.learningHours?2:0));
      check(`month ${i+1}: only worked months consume work hours`,s.studentWork.hoursUsed===(s.studentWork.lastReview==='worked'?24:0)&&s.studentWork.incomeEarned===(s.studentWork.lastReview==='worked'?24:0));
    }
    for(const m of plan.checkpoints.filter(m=>m.index===i+1)){
      check(`${m.name}: exact engine checkpoint`,save.checksum===m.checksum);observed.push({name:m.name,index:i+1,date:s.date,education:s.education,job:s.job,studentWork:s.studentWork,schoolCircle:s.schoolCircle,fan:s.fan,skills:s.skills,energy:s.energy,freeHours:s.freeHours,savings:s.savings,debt:s.debt,health:s.health});
      if(m.name==='work-choice'){
        check('work choice shows future income and time tradeoff',(await page.locator('[data-choice="student-start"]').innerText()).includes('有參與才月入 24'));
        if(plan.name==='student-work'){await mobile('work-choice',m.checksum);await page.screenshot({path:'output/r10/student-work-choice-desktop.png'});}
      }
      if(['work-planned','work-replanned'].includes(m.name))check('planning alone does not pay',s.studentWork.planned&&s.studentWork.incomeEarned===0);
      if(['first-paid','work-restarted','work-resumed'].includes(m.name))check('actual work month retains student identity',s.education==='college'&&s.job===null&&s.studentWork.lastReview==='worked'&&s.studentWork.incomeEarned===24&&s.studentWork.hoursUsed===24);
      if(['work-stopped','fatigue-work-stopped'].includes(m.name))check('stopping leaves the current paid month intact',!s.studentWork.planned&&s.studentWork.hoursUsed===before.studentWork.hoursUsed&&s.studentWork.totalEarned===before.studentWork.totalEarned);
      if(m.name==='month-without-work')check('next month after stopping has no work income/hours',!s.studentWork.planned&&s.studentWork.incomeEarned===0&&s.studentWork.hoursUsed===0&&s.education==='college');
      if(m.name==='work-paused')check('fatigue pauses work without ending study or removing health needs',s.studentWork.planned&&s.studentWork.lastReview==='energy'&&s.studentWork.incomeEarned===0&&s.studentWork.hoursUsed===0&&s.education==='college'&&s.health.supportNeeds);
      if(m.name==='paused-work-review'){
        check('real review explains prior pause and next full month',(await page.locator('.resource-context').innerText()).includes('在學兼職暫停')&&(await page.locator('.resource-context').innerText()).includes('下個完整月份再檢查'));
        if(plan.name==='student-fatigue'){await mobile('paused-work-review',m.checksum);await exportSave('output/r10/student-fatigue-mid-browser.json');await load('output/r10/student-fatigue-mid-browser.json',m.checksum);check('paused work export/import exact',(await read()).checksum===m.checksum);}
      }
      if(m.name==='study-completed')check('study ends part-time plan without assigning full-time work',s.education==='work_path'&&!s.studentWork.planned&&s.studentWork.incomeEarned===0&&s.job===null);
      if(m.name==='school-contact'){
        check('school topic is regional news with temporal source, not forced participation',s.pending.rule==='school_circle'&&s.schoolCircle.seenTopics.length===0&&!s.fan.active&&(await page.locator('#decision-story').innerText()).includes('不代表大家都會喜歡'));
        check('school exposes listen, exchange and decline choices',await page.locator('[data-choice="school-listen"]').isEnabled()&&await page.locator('[data-choice="school-exchange"]').isEnabled()&&await page.locator('[data-choice="rest"]').isEnabled());
        if(['school-hk-young-fan','school-jp-primary'].includes(plan.name)){await mobile('school-contact',m.checksum);await page.screenshot({path:`output/r10/${plan.name}-school-desktop.png`});}
      }
      if(['school-heard','primary-heard'].includes(m.name)){
        check('hearing creates awareness but no fan membership or skill assignment',s.fan.aware&&!s.fan.active&&JSON.stringify(s.skills)===JSON.stringify(before.skills));
        const local=s.log.find(l=>l.sourceIds.some(id=>id.startsWith('R10')));check('school background has a real source link in the log',!!local&&await page.locator('#life-log a').evaluateAll(ns=>ns.some(a=>a.href.includes('akb48.co.jp/news/detailpage/')||a.href.includes('oricon.jp/files/news/20111219.pdf'))));
      }
      if(['school-young-fan','primary-young-fan'].includes(m.name))check('young fandom follows an explicit free home choice',s.fan.active&&save.commands.at(-1).id==='home'&&Number(s.date.slice(0,4))-s.config.birthYear<18);
      if(['school-young-exit','primary-young-exit'].includes(m.name))check('young fan can explicitly leave',!s.fan.active&&save.commands.at(-1).id==='pause');
      if(m.name==='school-other-interests')check('school friendship does not assign fandom',s.friends.length===1&&s.friends[0].name.includes('虛構')&&!s.fan.aware&&!s.fan.active);
      if(m.name==='school-declined')check('declining school topic leaves no fan identity',!s.fan.aware&&!s.fan.active);
    }
  }
  const final=await read();check('whole branch exactly matches legal commands',final.checksum===plan.finalChecksum&&JSON.stringify(final.commands)===JSON.stringify(plan.allCommands??plan.commands));
  await page.reload();await page.locator('#life-scene').waitFor();check('reload exact',(await read()).checksum===plan.finalChecksum);await openSave();await page.locator('#replay').click();check('full replay exact',(await page.getByRole('status').innerText()).includes('完全一致'));
  await exportSave(`output/r10/${plan.name}-browser.json`);await load(`output/r10/${plan.name}-browser.json`,plan.finalChecksum);check('full export/import exact',(await read()).checksum===plan.finalChecksum);
  if(plan.compat){await openSave();await page.locator('#restart').click();check('legacy restart retains original rules',(await read()).engine===plan.engine&&(await read()).checksum===plan.restartChecksum);check('restart backup retained',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.finalChecksum));await dismiss();
    if(plan.name==='compat-v06'){await openSave();await page.locator('#new-life').click();check('birth remains fully random',await page.locator('#birth-form select').count()===0);await page.locator('.birth-button').click();check('new life uses 0.7 alone',(await read()).engine==='growth-0.7.0'&&(await read()).commands.length===0&&!(await read()).checkpoint.studentWork.planned&&(await read()).checkpoint.schoolCircle.encounters===0);check('new life backs up old restart',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.restartChecksum));await dismiss();}
  }
  await dismiss();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r10/${plan.name}-final.png`});check('no page errors',errors.length===0);return {name:plan.name,seed:plan.initial.seed,commands:plan.commands.length,results,observed,errors};
}
