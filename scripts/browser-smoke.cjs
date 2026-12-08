// Run through @playwright/cli run-code --filename scripts/browser-smoke.cjs
async (page) => {
  const results=[];const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const check=(name,ok)=>{if(!ok)throw new Error(name);results.push({name,status:'PASS'});};
  const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')));
  if((await stored()).commands.length>1){
    await page.getByText('存檔與重玩',{exact:true}).click();
    await page.getByRole('button',{name:'同一起點，再作選擇'}).click();
    await page.getByRole('button',{name:'下一個抉擇 →'}).click();
  }
  await page.setViewportSize({width:1440,height:1000});
  check('first school encounter, no assigned job',(await stored()).checkpoint.job===null);
  await page.screenshot({path:'output/playwright/desktop-childhood.png',fullPage:true});
  await page.getByRole('button',{name:/^試試語言 /}).click();
  const chosen=await stored();check('practice creates language interest and skill',chosen.checkpoint.skills.language>0&&chosen.checkpoint.interests.language>0);
  await page.reload();await page.getByRole('heading',{name:'讓日子慢慢往前。'}).waitFor();
  check('reload retains save including RNG',JSON.stringify(await stored())===JSON.stringify(chosen));
  await page.getByText('存檔與重玩',{exact:true}).click();
  await page.getByRole('button',{name:'驗證完整重播'}).click();
  check('browser replay verification',(await page.getByRole('status').innerText()).includes('完全一致'));
  await page.getByText('存檔與重玩',{exact:true}).click();
  await page.locator('#import').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.getByRole('status').filter({hasText:'匯入失敗'}).waitFor();
  check('invalid import is visible and preserves current life',(await page.getByRole('status').innerText()).includes('匯入失敗')&&JSON.stringify(await stored())===JSON.stringify(chosen));
  await page.getByText('存檔與重玩',{exact:true}).click();
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'匯出存檔'}).click();
  const download=await downloadPromise;await download.saveAs('output/playwright/browser-export.json');
  check('save export downloaded',download.suggestedFilename().endsWith('.json'));
  await page.locator('#import').setInputFiles('output/playwright/browser-export.json');
  await page.getByRole('status').filter({hasText:'通過重播校驗'}).waitFor();
  check('export imports and replays',(await page.getByRole('status').innerText()).includes('通過重播校驗'));
  await page.getByRole('button',{name:'下一個抉擇 →'}).click();
  for(const [width,height] of [[720,1280],[1080,2400],[360,780],[320,640]]){
    await page.setViewportSize({width,height});
    const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,minButton:Math.min(...Array.from(document.querySelectorAll('.choice')).map(b=>b.getBoundingClientRect().height)),font:parseFloat(getComputedStyle(document.querySelector('.choice small')).fontSize)}));
    check(`viewport ${width}x${height}: no overflow, choices >=44px, text >=15px`,layout.scroll<=layout.width+1&&layout.minButton>=44&&layout.font>=15);
    await page.screenshot({path:`output/playwright/mobile-${width}x${height}.png`,fullPage:true});
  }
  await page.setViewportSize({width:1280,height:900});
  const before=(await stored()).commands.length;await page.getByRole('button',{name:'自動體驗',exact:true}).click();
  await page.waitForFunction(n=>JSON.parse(localStorage.getItem('akb-otaku-life.save.v1')).commands.length>n,before);
  await page.getByRole('button',{name:'暫停自動',exact:true}).click();const paused=(await stored()).commands.length;
  await page.waitForTimeout(1100);check('auto progresses then pause stays paused',(await stored()).commands.length===paused);
  check('no JavaScript page errors',errors.length===0);
  return {scope:'browser smoke, real Chrome UI',results,errors};
}
