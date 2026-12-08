async(page)=>{
  const results=[];const check=(name,ok)=>{if(!ok)throw new Error(name);results.push({name,status:'PASS'});};
  const colors=await page.evaluate(()=>{const p=document.querySelector('.entry.positive .event-text'),n=document.querySelector('.entry.negative .event-text');const css=getComputedStyle(document.documentElement);return p&&n?{positive:getComputedStyle(p).color,negative:getComputedStyle(n).color,basis:'rendered events'}:{positive:css.getPropertyValue('--positive').trim(),negative:css.getPropertyValue('--negative').trim(),basis:'theme tokens; no prior life events'};});
  check('positive green / negative red remain distinct',['rgb(24, 116, 72)','#187448'].includes(colors.positive)&&['rgb(180, 35, 53)','#b42335'].includes(colors.negative));
  await page.getByText('存檔與重玩',{exact:true}).click();await page.getByRole('button',{name:'另開一個人生'}).click();
  await page.getByLabel('出生國家／地區').selectOption('US');
  check('US exposes 50 states + DC as dataset areas',(await page.locator('#prefecture option').count())===52);
  await page.locator('#prefecture').selectOption('US.CA');await page.locator('#locality').selectOption({label:'Los Angeles'});
  await page.getByRole('button',{name:'從出生開始 →'}).click();
  const valid=await page.evaluate(()=>localStorage.getItem('akb-otaku-life.save.v1'));
  const born=JSON.parse(valid).checkpoint.origin.birthplace;
  check('state and city selection actually reach player state',born.country==='US'&&born.admin1==='US.CA'&&born.locality==='5368361');
  // Fault injection only in this isolated Playwright test profile, never the user's real browser.
  await page.evaluate(valid=>{localStorage.setItem('akb-otaku-life.previous.v1',valid);localStorage.setItem('akb-otaku-life.save.v1','{intentionally broken QA save');},valid);
  await page.reload();await page.getByRole('status').filter({hasText:'未能讀取存檔'}).waitFor();
  await page.getByRole('button',{name:'讀取上一次人生備份',exact:true}).click();
  await page.getByRole('status').filter({hasText:'已從備份恢復人生'}).waitFor();
  const recovered=await page.evaluate(()=>({raw:localStorage.getItem('akb-otaku-life.save.v1'),quarantined:Object.keys(localStorage).some(k=>k.includes('.unreadable.'))}));
  check('corrupt startup can recover through visible UI',JSON.parse(recovered.raw).checksum===JSON.parse(valid).checksum&&JSON.stringify(JSON.parse(recovered.raw).commands)===JSON.stringify(JSON.parse(valid).commands));
  check('unreadable raw preserved separately from good backup',recovered.quarantined);
  return{scope:'Tool48 event semantics + geographic UI + startup recovery',results,colors};
}
