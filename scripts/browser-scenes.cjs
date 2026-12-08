async (page) => {
  await page.setViewportSize({width:1440,height:1000});
  const original=await page.evaluate(()=>localStorage.getItem('akb-otaku-life.save.v1'));
  const ids=await page.locator('#scene-select option').evaluateAll(options=>options.map(o=>o.value).filter(v=>v!=='auto'));
  const images=new Set(),reports=[];
  for(const id of ids){
    await page.locator('#scene-select').selectOption(id);
    const stats=await page.locator('#life-scene').evaluate(c=>{
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let minAlpha=255;const colors=new Set();for(let i=0;i<data.length;i+=4){minAlpha=Math.min(minAlpha,data[i+3]);colors.add(`${data[i]},${data[i+1]},${data[i+2]}`);}
      return {width:c.width,height:c.height,minAlpha,colors:colors.size,png:c.toDataURL()};
    });
    if(stats.width!==480||stats.height!==240||stats.minAlpha!==255||stats.colors<10)throw new Error('Invalid scene '+id);
    images.add(stats.png);delete stats.png;
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#life-scene').evaluate((c,id)=>{const a=document.createElement('a');a.download=id+'.png';a.href=c.toDataURL('image/png');a.click();},id);
    await (await downloadPromise).saveAs(`assets/scenes/${id}.png`);
    reports.push({id,...stats});
  }
  if(images.size!==12)throw new Error('Scene variants are not distinct');
  if(await page.evaluate(()=>localStorage.getItem('akb-otaku-life.save.v1'))!==original)throw new Error('Art preview mutated simulation');
  await page.locator('#scene-select').selectOption('dome');
  await page.screenshot({path:'output/playwright/tool48-dome-desktop.png',fullPage:true});
  await page.setViewportSize({width:360,height:780});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  if(overflow)throw new Error('Mobile scene overflow');
  await page.screenshot({path:'output/playwright/tool48-dome-mobile.png',fullPage:true});
  await page.setViewportSize({width:1280,height:900});await page.locator('#scene-select').selectOption('auto');
  return {scope:'Canvas scene family / Tool48 style',count:reports.length,uniqueImages:images.size,noSimulationMutation:true,mobileNoOverflow:true,scenes:reports};
}
