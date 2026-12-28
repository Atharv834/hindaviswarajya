import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import manifest from '../src/content/manifest.json' with {type:'json'};

const browser=await chromium.launch({channel:'chrome',headless:true});
try {
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const base=process.env.TEST_URL||'http://127.0.0.1:5173';
  const frame=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  const signature=async canvas=>{
    await frame();
    return canvas.evaluate(el=>{
      const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
      let sum=0;
      for(let i=0;i<data.length;i+=52)sum+=data[i];
      return sum;
    });
  };
  for(const slug of Object.keys(manifest)){
    await page.goto(base+'/'+slug+'.html');
    const object=page.locator('.exhibit-side canvas');
    await object.waitFor();
    await page.waitForFunction(()=>document.querySelector('.exhibit-side canvas')?.toDataURL().length>6000);
    const start=await signature(object);
    assert.ok(start>0,slug+' must draw visible geometry');
    await object.press('ArrowLeft');
    assert.notEqual(await signature(object),start,slug+' must rotate');
    await object.press('Home');
    assert.equal(await signature(object),start,slug+' must reset');
    await page.locator('.exhibit-side .inspect').tap();
    assert.notEqual(await signature(object),start,slug+' detail');
    await page.locator('.language-switch button').last().click();
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:860});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,slug+' Marathi '+width);
    }
    await page.setViewportSize({width:390,height:844});
    await page.locator('.language-switch button').first().click();
    if(slug.startsWith('fort-')){
      await page.locator('.time-places button').last().click();
      await page.locator('.show-terrain canvas').waitFor();
      assert.ok(await signature(page.locator('.show-terrain canvas'))>0);
      await page.locator('.time-places button').first().click();
      await object.waitFor();
    }
    if(slug==='index'){
      await page.locator('.art-toggle').tap();
      await page.locator('.portrait-frame img').waitFor();
      await page.locator('.art-toggle').tap();
      const link=page.locator('#prologue .model-link');
      await link.click();
      await page.locator('dialog.study[open] canvas').waitFor();
      await page.keyboard.press('Escape');
      assert.ok(await link.evaluate(el=>el===document.activeElement));
    }
    console.log(slug+' OK');
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close()}
