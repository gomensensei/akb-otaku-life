// R11 isolated acceptance: valid imports and normal UI commands, no state injection.
async(page)=>{
  const plan=__WORKPLACE_PLAN__,results=[],observed=[],errors=[];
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
    await page.setViewportSize({width:320,height:780});check(`${name}: mobile dialog fits`,await page.locator('#decision-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;}));await page.screenshot({path:`output/r11/${plan.name}-${name}-320.png`});
    await page.keyboard.press('Escape');check(`${name}: Escape retains pending state and resources`,(await read()).checksum===checksum&&await page.locator('#month').isDisabled());await page.locator('#reopen-decision').click();await page.setViewportSize({width:1440,height:1000});
  };

  await page.goto('http://127.0.0.1:4174/');
  await page.locator('#birth-form, #life-scene').first().waitFor();
  await page.setViewportSize({width:1440,height:1000});await load(`output/r11/routes/${plan.name}-birth.json`,plan.birthChecksum);
  const birth=await read();
  if(plan.compat){check('legacy import retains engine and omits workplace',birth.engine===plan.engine&&!Object.hasOwn(birth.checkpoint,'workplace'));check('legacy version notice correct',(await page.locator('#life-details').innerText()).includes(`按 ${plan.engine.slice(7,10)} 規則`));}
  else check('randomBirth newborn remains unassigned',birth.engine==='growth-0.8.0'&&birth.commands.length===0&&birth.checkpoint.workplace===null&&!birth.checkpoint.job&&!birth.checkpoint.fan.active&&Object.values(birth.checkpoint.skills).every(x=>x===0));
  for(let i=0;i<plan.commands.length;i++){
    const c=plan.commands[i],before=(await read()).checkpoint;
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else{if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();if(c.type==='choose')await page.locator(`[data-choice="${c.id}"]`).click();else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);else await page.locator('#learning-focus').selectOption(c.domain);}
    const save=await read(),s=save.checkpoint;
    if(!plan.compat&&c.type==='choose'&&c.id.startsWith('roster-')){
      check(`request ${i+1}: no money, skill, job or fandom assignment`,s.savings===before.savings&&s.debt===before.debt&&s.income===before.income&&s.job===before.job&&JSON.stringify(s.skills)===JSON.stringify(before.skills)&&JSON.stringify(s.fan)===JSON.stringify(before.fan));
      check(`request ${i+1}: no same-month agreement or time refund`,s.workplace.advance===before.workplace.advance&&s.freeHours===before.freeHours-(c.id==='roster-request'?1:0)&&s.leave===before.leave);
    }
    if(!plan.compat&&c.type==='advance'&&c.months===1&&before.job&&!s.ended){
      check(`month ${i+1}: income/living balance settled once`,s.savings-s.debt-(before.savings-before.debt)===s.income-s.livingCost-(s.learningHours?2:0));
    }
    for(const m of plan.checkpoints.filter(m=>m.index===i+1)){
      check(`${m.name}: exact engine checkpoint`,save.checksum===m.checksum);observed.push({name:m.name,index:i+1,date:s.date,job:s.job,workplace:s.workplace,income:s.income,freeHours:s.freeHours,leave:s.leave,fan:s.fan,skills:s.skills});
      if(['job-offer','switch-offer'].includes(m.name)){
        check('job preview exposes context before accepting',(await page.locator('#decision-dialog').innerText()).includes('排班'));
        if(plan.name==='roster-accept'&&m.name==='job-offer'){await mobile('job-offer',m.checksum);await page.screenshot({path:'output/r11/job-offer-desktop.png'});}
      }
      if(['job-started','job-switched'].includes(m.name)){
        check('job has its own saved workplace',s.workplace&&s.workplace.job===s.job&&s.workplace.startedAt===s.date&&!s.workplace.advance);
        await dismiss();await page.locator('#open-life').click();await page.locator('#workplace-details summary').click();check('workplace detail readable in existing life panel',(await page.locator('#workplace-details').innerText()).includes('遊戲假設'));if(await page.locator('#reopen-decision').count())await page.locator('#reopen-decision').click();
      }
      if(m.name==='roster-review'){
        check('request has acceptance/refusal context on button',(await page.locator('[data-choice="roster-request"]').innerText()).includes(s.workplace.negotiation==='open'?'目前可配合':'今次未獲同意'));
        if(['roster-accept','roster-limited-recovery'].includes(plan.name))await mobile('roster-review',m.checksum);
      }
      if(['request-accepted','later-accepted'].includes(m.name))check('accepted request awaits next full month',s.workplace.next==='advance'&&!s.workplace.advance&&s.workplace.lastRequest==='accepted');
      if(m.name==='request-not-made')check('no request retains original schedule',!s.workplace.advance&&s.workplace.next===null);
      if(m.name==='request-declined')check('declined request has no hidden permission',s.workplace.lastRequest==='declined'&&s.workplace.next===null&&!s.workplace.advance);
      if(m.name==='same-job-now-open')check('workplace can open later while keeping same job',s.job==='service'&&s.workplace.negotiation==='open'&&s.workplace.lastRequest==='declined');
      if(['advance-effective','later-effective','busy-advance'].includes(m.name))check('approved schedule effective without ticket guarantee',s.workplace.advance&&s.workplace.next===null&&s.job==='service');
      if(m.name==='busy-advance')check('approved busy-month capacity',s.leave===2);
      if(m.name==='busy-usual')check('usual busy-month capacity',!s.workplace.advance&&s.leave===1);
      if(m.name==='fan-trip-review'){check('actual two-day trip enabled after agreement',await page.locator('[data-choice="meet"]').isEnabled()&&s.pending.choices.find(c=>c.id==='meet').leave===2);await mobile('fan-trip-review',m.checksum);}
      if(m.name==='fan-trip-blocked'){check('actual two-day trip disabled by usual roster',await page.locator('[data-choice="meet"]').isDisabled()&&(await page.locator('[data-choice="meet"]').innerText()).includes('班表只容許 1 日'));await mobile('fan-trip-blocked',m.checksum);}
      if(m.name==='fan-trip-selected')check('trip uses its real budget and leave without official ticket',s.savings===before.savings-before.pending.choices.find(c=>c.id==='meet').cost&&s.leave===before.leave-2&&s.log.some(l=>l.text.includes('不是 AKB48 官方活動')));
      if(m.name==='home-instead')check('blocked trip still permits free home participation',s.fan.active&&s.savings===before.savings);
      if(m.name==='return-planned')check('return does not revoke current month',s.workplace.advance&&s.workplace.next==='original');
      if(m.name==='original-effective')check('voluntary return completes next month',!s.workplace.advance&&s.workplace.next===null);
      if(m.name==='fixed-without-request')check('same profession can use regular early schedule',s.job==='service'&&s.workplace.schedule==='fixed'&&s.workplace.notice==='early'&&!s.workplace.advance);
    }
  }
  const final=await read();check('whole branch matches legal commands',final.checksum===plan.finalChecksum&&JSON.stringify(final.commands)===JSON.stringify(plan.allCommands??plan.commands));
  await page.reload();await page.locator('#life-scene').waitFor();check('reload exact',(await read()).checksum===plan.finalChecksum);await openSave();await page.locator('#replay').click();check('UI full replay exact',(await page.getByRole('status').innerText()).includes('完全一致'));
  await exportSave(`output/r11/${plan.name}-browser.json`);await load(`output/r11/${plan.name}-browser.json`,plan.finalChecksum);check('export/import exact',(await read()).checksum===plan.finalChecksum);
  if(plan.compat){await openSave();await page.locator('#restart').click();check('legacy restart retains original rules',(await read()).engine===plan.engine&&(await read()).checksum===plan.restartChecksum);check('restart backup retained',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.finalChecksum));await dismiss();
    if(plan.name==='compat-v07'){await openSave();await page.locator('#new-life').click();check('birth remains fully random',await page.locator('#birth-form select').count()===0);await page.locator('.birth-button').click();check('new life uses 0.8 alone',(await read()).engine==='growth-0.8.0'&&(await read()).commands.length===0&&(await read()).checkpoint.workplace===null);check('new life backs up restart',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.restartChecksum));await dismiss();}
  }
  await dismiss();if(await page.locator('#workplace-details').count()){await page.locator('#open-life').click();if(await page.locator('#workplace-details').getAttribute('open')===null)await page.locator('#workplace-details summary').click();await page.setViewportSize({width:320,height:780});await page.screenshot({path:`output/r11/${plan.name}-detail-320.png`});await page.setViewportSize({width:1440,height:1000});}
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r11/${plan.name}-final.png`});check('no page errors',errors.length===0);return {name:plan.name,seed:plan.initial.seed,commands:plan.commands.length,results,observed,errors};
}
