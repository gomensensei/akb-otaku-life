// Run only in isolated -s=otaku-r04. Normal UI actions; no gameplay state injection.
async (page) => {
  const results=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const check=(name,ok)=>{if(!ok)throw Error(name);results.push({name,status:'PASS'});};
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  const dismiss=async()=>{if(await page.locator('#birth-dialog[open]').count())await page.locator('#begin-life').click();if(await page.locator('#decision-dialog[open]').count())await page.locator('#defer-decision').click();};
  const openSave=async()=>{await dismiss();await page.locator('#open-save').click();};
  // This script can be rerun safely in the same isolated QA profile.
  if(await page.locator('#open-save').count()){await openSave();await page.locator('#new-life').click();}
  await page.setViewportSize({width:1440,height:1000});
  check('no manual birth year, country, region, locality, seed or preset fields',await page.locator('#birth-form select,#birth-form input:not([type=checkbox])').count()===0);
  check('one random birth action',await page.locator('#birth-form button[type=submit]').count()===1);
  await page.screenshot({path:'output/r04/setup-1440.png'});
  await page.locator('#birth-form button[type=submit]').click();await page.locator('#birth-dialog[open]').waitFor();
  const first=await read();
  check('random result has valid supported year and resolved geography',first.initial.birthYear>=1960&&first.initial.birthYear<=2012&&!!first.checkpoint.origin.birthplace.country&&!!first.checkpoint.origin.birthplace.locality);
  check('random birth is newborn with no assigned skill, interest or job',first.commands.length===0&&first.checkpoint.job===null&&Object.values(first.checkpoint.skills).every(v=>v===0)&&Object.values(first.checkpoint.interests).every(v=>v===0));
  check('birth result card is a native modal',await page.locator('#birth-dialog').evaluate(n=>n.matches(':modal')));
  await page.screenshot({path:'output/r04/birth-1440.png'});
  await page.locator('#begin-life').click();
  const columns=await page.evaluate(()=>{const bounds=s=>{const r=document.querySelector(s).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top};};return {person:bounds('.person-column'),story:bounds('.story-column'),life:bounds('.life-column')};});
  check('desktop has identity/status left, story center, family right',columns.person.right<=columns.story.left&&columns.story.right<=columns.life.left);
  check('toolbar contains real time and speed controls',await page.locator('[data-speed]').count()===4&&await page.locator('#next').isVisible());
  await page.screenshot({path:'output/r04/life-1440.png'});
  for(const [width,height]of [[320,780],[360,780],[768,1024]]){
    await page.setViewportSize({width,height});
    check(`life viewport ${width} has no horizontal overflow`,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.screenshot({path:`output/r04/life-${width}.png`});
  }
  await page.locator('#next').click();await page.locator('#decision-dialog[open]').waitFor();
  const pending=await read();
  check('decisions use modal overlay, background is not interactive',await page.locator('#decision-dialog').evaluate(n=>n.matches(':modal'))&&await page.locator('#next').isDisabled());
  await page.locator('.choice-explanations > summary').click();check('full choice impacts remain available without changing the life',await page.getByText(pending.checkpoint.pending.choices[0].description,{exact:true}).isVisible()&&(await read()).checksum===pending.checksum);await page.locator('.choice-explanations > summary').click();
  for(const [width,height]of [[320,780],[360,780],[1440,1000]]){
    await page.setViewportSize({width,height});
    const layout=await page.locator('#decision-dialog').evaluate(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,top:r.top,innerOverflow:n.scrollWidth>n.clientWidth+1,minChoice:Math.min(...Array.from(n.querySelectorAll('.choice')).map(b=>b.getBoundingClientRect().height)),font:parseFloat(getComputedStyle(n.querySelector('.choice small')).fontSize)};});
    check(`decision ${width} fits viewport and has readable choices`,layout.left>=0&&layout.right<=width+1&&layout.top>=0&&layout.bottom<=height+1&&!layout.innerOverflow&&layout.minChoice>=44&&layout.font>=14);
    await page.screenshot({path:`output/r04/decision-${width}.png`});
  }
  await page.keyboard.press('Tab');
  check('keyboard focus stays inside modal',await page.locator('#decision-dialog').evaluate(n=>n.contains(document.activeElement)));
  await page.keyboard.press('Escape');
  check('Escape defers decision without spending time or money',(await read()).checksum===pending.checksum&&await page.locator('#reopen-decision').isVisible());
  await page.locator('#reopen-decision').click();await page.locator('#defer-decision').click();
  check('defer and reopen never dismiss pending simulation choice',(await read()).checksum===pending.checksum&&await page.locator('#month').isDisabled());
  await page.locator('#reopen-decision').click();await page.locator('.choice:not(:disabled)').first().click();
  check('choosing closes modal and records actual command',!(await page.locator('#decision-dialog[open]').count())&&(await read()).commands.at(-1).type==='choose');
  check('Tool48 font and positive event green retained',await page.evaluate(()=>getComputedStyle(document.body).fontFamily.includes('Microsoft JhengHei')&&getComputedStyle(document.querySelector('.entry.positive .event-text')).color==='rgb(24, 116, 72)'));
  const beforeReload=await read();await page.reload();await page.locator('#life-scene').waitFor();
  check('reload preserves random config, RNG and full checkpoint',(await read()).checksum===beforeReload.checksum&&JSON.stringify((await read()).initial)===JSON.stringify(beforeReload.initial));
  await openSave();await page.locator('#replay').click();check('random life replays exactly',(await page.getByRole('status').innerText()).includes('完全一致'));
  await openSave();const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();await (await downloadPromise).saveAs('output/r04/random-birth-save.json');
  await page.locator('#import').setInputFiles('output/r04/random-birth-save.json');await page.getByRole('status').filter({hasText:'通過重播校驗'}).waitFor();
  check('random life export/import matches',(await read()).checksum===beforeReload.checksum);
  await openSave();await page.locator('#new-life').click();await page.locator('#birth-form button[type=submit]').click();await page.locator('#birth-dialog[open]').waitFor();
  const second=await read();check('another birth generates a new seed',second.initial.seed!==first.initial.seed);
  check('new random life retains previous readable backup',await page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.previous.v1')).checksum)===beforeReload.checksum);
  await page.locator('#begin-life').click();await openSave();await page.locator('#import').setInputFiles('tests/fixtures/v03-childhood.json');await page.getByRole('status').filter({hasText:'通過重播校驗'}).waitFor();
  check('old v0.3 save imports into redesigned layout without migration',(await read()).engine==='growth-0.3.0');
  await openSave();await page.locator('#replay').click();check('legacy replay remains exact',(await page.getByRole('status').innerText()).includes('完全一致'));
  await openSave();await page.locator('#import').setInputFiles('output/r03/translator-save.json');await page.getByRole('status').filter({hasText:'通過重播校驗'}).waitFor();
  for(let i=0;i<40;i++){
    const s=(await read()).checkpoint;if(s.pending?.rule==='career')break;
    if(s.pending){const ids=await page.locator('.choice:not(:disabled)').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-choice')));await page.locator(`[data-choice="${ids.includes('rest')?'rest':ids[0]}"]`).click();}
    else await page.locator('#next').click();
  }
  check('career modal reached through actual decisions',(await read()).checkpoint.pending?.rule==='career');
  await page.locator('#career-focus').selectOption('office');const offers=(await read()).checkpoint.pending.choices.filter(c=>c.effect.career),rng=(await read()).checkpoint.rng;
  await page.locator('#learning-focus').selectOption('language');await page.locator('#learning-focus').selectOption('music');await page.locator('#learning-focus').selectOption('language');
  check('career filter re-render keeps modal, focus and deterministic offers',await page.locator('#decision-dialog').evaluate(n=>n.matches(':modal'))&&JSON.stringify((await read()).checkpoint.rng)===JSON.stringify(rng)&&JSON.stringify((await read()).checkpoint.pending.choices.filter(c=>c.effect.career))===JSON.stringify(offers));
  await page.setViewportSize({width:320,height:780});
  check('long career modal has no horizontal clipping',await page.locator('#decision-dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  await page.screenshot({path:'output/r04/career-320.png'});
  await page.locator('#defer-decision').click();await page.locator('[data-speed="8"]').click();await page.locator('#auto').click();
  const autoStart=(await read()).commands.length;await page.waitForFunction(n=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).commands.length>n,autoStart);
  if(await page.locator('#decision-dialog[open]').count())await page.locator('#decision-auto').click();else await page.locator('#auto').click();
  const stopped=(await read()).commands.length;await page.waitForTimeout(400);
  check('8x auto actually advances and pause stops it',(await read()).commands.length===stopped&&await page.locator('#auto').getAttribute('aria-pressed')==='false');
  await dismiss();await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'output/r04/final-desktop.png'});
  check('no JavaScript page errors',errors.length===0);
  return {scope:'Production bundle UI: random birth, three-column layout, native decision overlays; isolated Chrome',results,randomBirths:[first.initial,second.initial],errors};
}
