// Continue the real UI to historical cutoff. Read-only save inspections verify causal states.
async (page) => {
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  let turns=0;
  while(turns++<400){
    const save=await read(),s=save.checkpoint;if(s.ended)break;
    if(s.pending){
      if(s.pending.rule==='career'&&s.careerFocus!=='industry'){await page.locator('#career-focus').selectOption('industry');continue;}
      const ids=await page.locator('.choice:not(:disabled)').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-choice')));
      const preferred=['support','entry','factory','listen','home','craft','movement','language','digital','friend','rest'];
      const id=preferred.find(id=>ids.includes(id))??ids[0];
      await page.locator(`[data-choice="${id}"]`).click();
    }else await page.getByRole('button',{name:'下一個抉擇 →'}).click();
  }
  const save=await read(),s=save.checkpoint;
  if(!s.ended||s.date!=='2026-10-23')throw new Error('did not reach cutoff');
  if(!s.fan.aware||s.fan.memories<1)throw new Error('no fan journey');
  if(!s.log.some(l=>l.text.endsWith('→ 工廠輪班')))throw new Error('factory choice unreachable');
  await page.getByText('存檔與重玩',{exact:true}).click();await page.getByRole('button',{name:'驗證完整重播'}).click();
  if(!(await page.getByRole('status').innerText()).includes('完全一致'))throw new Error('replay failed');
  await page.screenshot({path:'output/playwright/life-review.png',fullPage:true});
  const result={scope:'real UI lifecycle',turns,commands:save.commands.length,date:s.date,birth:s.origin.birthplace,residence:s.residence,job:s.job,skills:s.skills,fan:s.fan,health:s.health,errors};
  if(errors.length)throw new Error(JSON.stringify(errors));return result;
}
