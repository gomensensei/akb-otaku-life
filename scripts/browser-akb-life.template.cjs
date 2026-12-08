// Normal visible UI only. Fork imports originate in prior UI exports, never mutated states.
async(page)=>{
  const plan=__AKB_PLAN__,results=[],observed=[],errors=[];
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
  const mobile=async(mark,checksum)=>{
    if(!await page.locator('#decision-dialog[open]').count())await page.locator('#reopen-decision').click();
    await page.setViewportSize({width:320,height:780});check(`${mark}: dialog fits 320`,await page.locator('#decision-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return n.scrollWidth<=n.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;}));
    check(`${mark}: actions remain readable`,await page.locator('button.choice').first().evaluate(n=>parseFloat(getComputedStyle(n.querySelector('strong')).fontSize)>=16));
    await page.screenshot({path:`output/r13/${plan.name}-${mark}-320.png`});await page.keyboard.press('Escape');check(`${mark}: Escape preserves state`,(await read()).checksum===checksum&&await page.locator('#month').isDisabled());await page.locator('#reopen-decision').click();await page.setViewportSize({width:1440,height:1000});
  };
  await page.goto('http://127.0.0.1:4174/');await page.locator('#birth-form, #life-scene').first().waitFor();await page.setViewportSize({width:1440,height:1000});
  await load(plan.startFile,plan.startChecksum);const start=await read();
  check('import binds correct command prefix',start.commands.length===plan.startIndex);
  if(plan.compat){check('legacy keeps original version and no AKB field',start.engine===plan.engine&&!Object.hasOwn(start.checkpoint,'akb'));check('legacy notice',(await page.locator('#life-details').innerText()).includes(`按 ${plan.engine.slice(7,10)} 規則`));}
  else{check('current version and new chronicle',start.engine==='growth-0.10.0'&&!!start.checkpoint.akb);check('interest is qualitative outside old HUD',await page.getByText('追星興趣',{exact:true}).count()===0);if(plan.startIndex===0)check('actual newborn unassigned',!start.checkpoint.job&&!start.checkpoint.fan.active&&start.checkpoint.akb.visits.length===0&&Object.values(start.checkpoint.skills).every(x=>x===0));}
  for(let i=plan.startIndex;i<plan.allCommands.length;i++){
    const c=plan.allCommands[i],before=(await read()).checkpoint;
    if(c.type==='advance')await page.locator(c.months===1?'#month':'#next').click();
    else{if(!await page.locator('#decision-dialog[open]').count())await page.locator('#reopen-decision').click();if(c.type==='choose')await page.locator(`[data-choice="${c.id}"]`).click();else if(c.type==='careerFocus')await page.locator('#career-focus').selectOption(c.sector);else await page.locator('#learning-focus').selectOption(c.domain);}
    const save=await read(),s=save.checkpoint;
    if(!plan.compat&&c.type==='choose'&&before.pending?.rule==='akb_lottery'){
      const choice=before.pending.choices.find(x=>x.id===c.id);check(`lottery ${i+1}: preparation time only`,s.savings===before.savings&&s.freeHours===before.freeHours-choice.time&&s.akb.visits.length===before.akb.visits.length);
      if(c.id.startsWith('apply-'))check('result is distinct from attendance',!!s.akb.scheduled||s.pending?.rule==='akb_offer');
    }
    if(!plan.compat&&c.type==='advance'&&c.months===1&&before.job&&!s.ended)check(`month ${i+1}: money settles once`,s.savings-s.debt-(before.savings-before.debt)===s.income-s.livingCost-(s.learningHours?2:0));
    for(const m of plan.checkpoints.filter(m=>m.index===i+1)){
      check(`${m.name}: exact checkpoint`,save.checksum===m.checksum);observed.push({name:m.name,index:i+1,date:s.date,fan:s.fan,akb:s.akb,freeHours:s.freeHours,leave:s.leave,energy:s.energy,savings:s.savings,pendingRule:s.pending?.rule});
      if(m.name==='same-planning-root'){check('one versus 20 odds visible',(await page.locator('[data-choice="apply-one"]').innerText()).includes('4.0%')&&(await page.locator('[data-choice="apply-all"]').innerText()).includes('55.8%'));await exportSave('output/r13/lottery-root-browser.json');await mobile(m.name,m.checksum);}
      if(m.name==='multiple-win'){check('win without invented attendance',s.akb.draws.at(-1).wins>0&&s.akb.visits.length===0);if(plan.name==='lottery-booked-attend')await exportSave('output/r13/lottery-win-browser.json');}
      if(m.name==='ticket-reserved')check('ticket paid without trip yet',!!s.akb.booking&&s.akb.visits.length===0);
      if(m.name==='activity-month'){if(plan.name==='lottery-booked-attend')await exportSave('output/r13/lottery-activity-browser.json');await mobile(m.name,m.checksum);}
      if(m.name==='trip-attended')check('one visit and cleared booking',s.akb.visits.length===1&&s.akb.booking===null);
      if(m.name==='trip-missed')check('miss retains fandom',s.akb.visits.length===0&&s.akb.missed.length===1&&JSON.stringify(s.fan)===JSON.stringify(before.fan));
      if(m.name==='release-news'){check('source link rendered',await page.locator('.event-sources a[href="https://www.kingrecords.co.jp/cs/g/gKIZM-25/"]').count()===1);await exportSave('output/r13/release-root-browser.json');await mobile(m.name,m.checksum);}
      if(m.name==='cd-owned')check('CD is not ticket',s.akb.cds.includes('10nen-release')&&s.akb.booking===null);
      if(m.name==='release-ignored')check('ignore has no false memory',!s.akb.memories.some(x=>x.id==='10nen-release'));
      if(m.name==='song-echo')check('echo references actual past contact',s.pending.rule==='akb_echo'&&s.pending.text.includes('2009-03-07'));
      if(m.name==='election-news'){check('public quote translation labelled',(await page.locator('#decision-story').innerText()).includes('譯意'));await mobile(m.name,m.checksum);}
      if(m.name==='limited-dates'){check('capacity actually restricts options',await page.locator('[data-choice="apply-all"]').count()===0||!(await page.locator('[data-choice="apply-all"]').innerText()).includes('全部 20 場'));await mobile(m.name,m.checksum);}
      if(m.name==='dates-recovered')check('later 20-date capacity restored',(await page.locator('[data-choice="apply-all"]').innerText()).includes('全部 20 場'));
      if(m.name==='dome-planning')check('major concert distinct pool',s.pending.akb.pool.id==='dome-2012'&&s.pending.akb.pool.dates===3);
      if(m.name==='twenty-year-planning')await mobile(m.name,m.checksum);
      if(m.name==='anniversary-application-prepared')check('no advance knowledge of result',!!s.akb.scheduled&&!s.akb.draws.some(x=>x.pool.id==='budokan-20'));
      if(m.name==='anniversary-result-observed')check('scheduled submission after official opening',s.akb.scheduled===null&&s.akb.draws.at(-1).appliedAt==='2025-09-26');
    }
  }
  const final=await read();check('exact final and command history',final.checksum===plan.finalChecksum&&JSON.stringify(final.commands)===JSON.stringify(plan.allCommands));
  await page.reload();await page.locator('#life-scene').waitFor();check('reload exact',(await read()).checksum===plan.finalChecksum);await openSave();await page.locator('#replay').click();check('UI replay exact',(await page.getByRole('status').innerText()).includes('完全一致'));
  await exportSave(`output/r13/${plan.name}-browser.json`);await load(`output/r13/${plan.name}-browser.json`,plan.finalChecksum);check('export/import exact',(await read()).checksum===plan.finalChecksum);
  if(plan.compat){await openSave();await page.locator('#restart').click();check('legacy restart exact',(await read()).engine===plan.engine&&(await read()).checksum===plan.restartChecksum);check('restart backs up prior life',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.finalChecksum));if(plan.name==='compat-v09'){await openSave();await page.locator('#new-life').click();check('birth has no manual place/year selectors',await page.locator('#birth-form select').count()===0);await page.locator('.birth-button').click();check('new life uses current version without scripted fandom',(await read()).engine==='growth-0.10.0'&&(await read()).commands.length===0&&(await read()).checkpoint.akb.draws.length===0);await dismiss();}}
  await dismiss();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r13/${plan.name}-final.png`});check('no page errors',errors.length===0);
  return {name:plan.name,seed:plan.initial.seed,startIndex:plan.startIndex,executedCommands:plan.allCommands.length-plan.startIndex,results,observed,errors};
}
