// R09 isolated QA: every state is reached through validated import + normal UI commands.
async(page)=>{
  const plan=__TRANSITION_PLAN__,results=[],observed=[],errors=[];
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
  await page.setViewportSize({width:1440,height:1000});await load(`output/r09/routes/${plan.name}-birth.json`,plan.birthChecksum);
  const initial=await read();
  if(plan.compat){
    check('legacy import keeps exact engine',initial.engine===plan.engine);
    check('legacy family transition fields are not fabricated',!initial.checkpoint.familyCulture||initial.checkpoint.familyCulture.lastChanged===undefined);
    check('legacy version notice is correct',(await page.locator('#life-details').innerText()).includes(`按 ${plan.engine.slice(7,10)} 規則`));
  }else check('newborn has no assigned interests, skills, work or fan identity',initial.engine==='growth-0.6.0'&&initial.commands.length===0&&!initial.checkpoint.job&&!initial.checkpoint.fan.aware&&!initial.checkpoint.fan.active&&Object.values(initial.checkpoint.skills).every(v=>v===0)&&Object.values(initial.checkpoint.interests).every(v=>v===0));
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
      observed.push({name:m.name,index:index+1,date:s.date,familyCulture:s.familyCulture,fan:s.fan,skills:s.skills,interests:s.interests,job:s.job});
      if(m.name==='parent-paused'||m.name==='parent-returned'){
        const before=observed.find(o=>o.name===(m.name==='parent-paused'?'before-parent-pause':'before-parent-return'));
        check(`${m.name}: child fan identity, skills and impressions are unchanged`,JSON.stringify(s.fan)===JSON.stringify(before.fan)&&JSON.stringify(s.skills)===JSON.stringify(before.skills)&&JSON.stringify(s.interests)===JSON.stringify(before.interests)&&s.familyCulture.childhoodImpressions===before.familyCulture.childhoodImpressions&&s.familyCulture.sharedMoments===before.familyCulture.sharedMoments&&s.familyCulture.knownSince===before.familyCulture.knownSince);
        check(`${m.name}: parent changed independently`,s.familyCulture.akbInterest===(m.name==='parent-returned'));
        check('parent changes are neutral rather than child punishment',s.log.filter(l=>l.date===s.familyCulture.lastChanged&&l.text.startsWith(m.name==='parent-paused'?'家人最近把時間':'家人最近又開始')).some(l=>l.valence==='neutral'));
        await dismiss();const panel=page.locator('#life-details');if(await panel.getAttribute('open')===null)await panel.locator(':scope > summary').click();
        const details=panel.locator('dd details');if(await details.getAttribute('open')===null)await details.locator('summary').click();
        check('family panel distinguishes a pause from never having an interest',(await panel.innerText()).includes(m.name==='parent-paused'?'家人暫時少了關注 AKB48':'家人再次關注 AKB48'));
        check('family transition date and counts remain folded with memories',(await details.innerText()).includes(s.familyCulture.lastChanged));
        if(plan.name==='parent-return-child-active'){
          await page.screenshot({path:`output/r09/${m.name}-desktop.png`});await page.setViewportSize({width:320,height:780});await page.locator('#open-life').click();
          check('family detail fits 320px without horizontal overflow',await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.getBoundingClientRect().right<=innerWidth+1));
          await page.screenshot({path:`output/r09/${m.name}-320.png`});await page.setViewportSize({width:1440,height:1000});
        }
      }
      if(m.name==='return-invitation'){
        if(!(await page.locator('#decision-dialog[open]').count()))await page.locator('#reopen-decision').click();
        check('family return offers a real optional invitation',s.pending.rule==='family_exposure'&&await page.locator('[data-choice="family-share"]').isEnabled()&&await page.locator('[data-choice="rest"]').isEnabled());
        if(plan.name==='parent-return-child-returns'){
          await page.setViewportSize({width:320,height:780});check('return invitation fits mobile dialog',await page.locator('#decision-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1));await page.screenshot({path:'output/r09/return-invitation-320.png'});
          await page.keyboard.press('Escape');check('Escape preserves parent, child and pending choice',(await read()).checksum===m.checksum&&await page.locator('#month').isDisabled());await page.locator('#reopen-decision').click();await page.setViewportSize({width:1440,height:1000});
        }
      }
      if(m.name==='child-declines-invitation')check('already active child can decline family invitation and remain active',s.fan.active&&save.commands.at(-1).id==='rest');
      if(['child-exits','child-keeps-paused','child-shares-still-paused'].includes(m.name))check('child may remain paused independently',!s.fan.active&&s.familyCulture.childhoodImpressions>0);
      if(m.name==='child-chooses-other-interest')check('own interest does not reactivate child or change parent participation',!s.fan.active&&s.familyCulture.akbInterest&&save.commands.at(-1).id==='family-other');
      if(m.name==='child-chooses-return')check('child participation returns only after explicit home choice',s.fan.active&&save.commands.at(-1).id==='home');
      if(m.name==='no-parent-contact')check('family need never acquire interest; child is not assigned fandom',s.familyCulture.knownSince===null&&s.familyCulture.pauses===0&&s.familyCulture.returns===0&&!s.fan.aware&&!s.fan.active);
      if(m.name==='parent-pauses-before-school'){
        check('infant parent pause preserves birth interest record without assigning child tastes',s.familyCulture.presentAtBirth&&s.familyCulture.knownSince===s.origin.birthDate&&!s.fan.aware&&Object.values(s.skills).every(v=>v===0)&&Object.values(s.interests).every(v=>v===0));
        check('infant parent pause is labelled as a pause, not absent history',(await page.locator('#life-details').innerText()).includes('暫時少了關注'));
      }
    }
  }
  const final=await read();check('entire UI branch matches engine plan',final.checksum===plan.finalChecksum&&JSON.stringify(final.commands)===JSON.stringify(plan.allCommands??plan.commands));
  await page.reload();await page.locator('#life-scene').waitFor();check('reload preserves parent and child states',(await read()).checksum===plan.finalChecksum);
  await openSave();await page.locator('#replay').click();check('full UI replay exact',(await page.getByRole('status').innerText()).includes('完全一致'));
  await exportSave(`output/r09/${plan.name}-browser.json`);await load(`output/r09/${plan.name}-browser.json`,plan.finalChecksum);check('full export/import exact',(await read()).checksum===plan.finalChecksum);
  if(plan.compat){
    await openSave();await page.locator('#restart').click();check('restart keeps original engine and history',(await read()).checksum===plan.restartChecksum&&(await read()).engine===plan.engine);
    check('restart retains previous full save in backup',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.finalChecksum));
    await dismiss();
    if(plan.name==='compat-v05'){
      await openSave();await page.locator('#new-life').click();check('birth UI remains fully random',await page.locator('#birth-form select').count()===0);await page.locator('.birth-button').click();
      check('new life alone uses 0.6 rules',(await read()).engine==='growth-0.6.0'&&(await read()).commands.length===0&&(await read()).checkpoint.familyCulture.pauses===0);
      check('new life backs up old-version restart without migration',await page.evaluate(c=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum===c,plan.restartChecksum));await dismiss();
    }
  }
  await dismiss();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`output/r09/${plan.name}-final.png`});check('no page errors',errors.length===0);
  return {name:plan.name,seed:plan.initial.seed,commands:plan.commands.length,results,observed,errors};
}
