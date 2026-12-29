const assert=require('node:assert/strict');
const http=require('node:http');
const serve=require('./check/node_modules/serve-handler');
const {chromium}=require('./check/node_modules/playwright-core');
const live=process.env.LIVE==='true';
const server=http.createServer((req,res)=>serve(req,res,{public:'site',directoryListing:false}));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

(async()=>{
  if(!live)await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const base=live?'https://dex.danielpro.dev/':'http://127.0.0.1:'+server.address().port+'/';
  const browser=await chromium.launch({channel:'msedge'});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:920}});
    page.setDefaultTimeout(15000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if(live){
      for(let i=0;i<35;i++){
        const result=await page.request.get(base,{failOnStatusCode:false});
        if(result.ok() && (await result.text()).includes('dex-tour.mp4'))break;
        await wait(5000);
      }
    }
    const video=page.locator('#tourVideo');
    const playing=()=>page.waitForFunction(()=>{
      const v=document.querySelector('#tourVideo');
      return !v.paused && v.loop && v.muted && v.playsInline && v.videoWidth===1280 && v.currentTime>.12;
    });
    const paused=()=>page.waitForFunction(()=>document.querySelector('#tourVideo').paused);
    const centre=()=>page.locator('.gallery').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const snap=async name=>{
      const jpg=await page.screenshot({path:'gallery-'+name+'.jpg',quality:82,type:'jpeg'});
      console.log('TOURFRAME '+name);
      for(const line of jpg.toString('base64').match(/.{1,6000}/g))console.log('TOURJPG '+line);
    };
    for(const path of ['','funcionalidades/']){
      await page.goto(base+path,{waitUntil:'domcontentloaded'});
      await centre();
      await playing();
      const seconds=await video.evaluate(v=>v.duration);
      assert(Math.abs(seconds-26.2)<.1);
      console.log('Autoplay OK',base+path,seconds);
      await video.evaluate(v=>v.playbackRate=5);
      await page.waitForFunction(()=>document.querySelector('#tourVideo').currentTime>24);
      await page.waitForFunction(()=>document.querySelector('#tourVideo').currentTime<2);
      await video.evaluate(v=>v.playbackRate=1);
      await playing();
      await page.click('#toggleTour');await paused();
      await page.locator('#seekTour').fill('672');
      await page.waitForFunction(()=>Math.abs(document.querySelector('#tourVideo').currentTime-17.6)<.1 && !document.querySelector('#tourVideo').seeking);
      await page.click('#fullTour');await page.waitForFunction(()=>!!document.fullscreenElement);
      await page.click('#fullTour');await page.waitForFunction(()=>!document.fullscreenElement);
      await centre();
      if(!path)await snap('desktop');
      await video.click();await playing();
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await paused();
      await page.click('#lang');await centre();await playing();
      await page.click('[data-screen=calc]');await paused();
      await page.click('button.screen');await page.locator('#viewer[open]').waitFor();
      assert.match(await page.locator('#viewer img').getAttribute('src'),/shot-calc\.png/);
      await page.click('#zoom');await page.keyboard.press('Escape');
      await page.click('[data-screen=home]');await page.keyboard.press('ArrowLeft');
      await playing();
      assert.equal(await page.innerText('.count b'),'01');
      await page.click('[data-move="-1"]');await paused();
      assert.equal(await page.innerText('.count b'),'06');
      await page.click('[data-move="1"]');await playing();
      console.log('Loop, controls, fullscreen, offscreen, language, zoom and keys OK');
      if(!path){
        await page.click('#theme');
        await page.setViewportSize({width:390,height:844});
        await centre();await playing();
        await video.evaluate(v=>v.currentTime=6.13);await wait(240);
        await snap('phone');
        await page.keyboard.press('Control+Alt+Space');
        await page.locator('#popup[open]').waitFor();await paused();
        await page.keyboard.press('Escape');
        await centre();await playing();
        for(const width of [320,390,768,861,1024,1280,1440]){
          await page.setViewportSize({width,height:860});
          await centre();
          assert(await page.evaluate(()=>{
            const r=document.querySelector('#player').getBoundingClientRect();
            return r.left>=0 && r.right<=innerWidth+1 && document.documentElement.scrollWidth<=innerWidth+1 &&
              [...document.querySelectorAll('.choices button')].every(b=>b.scrollWidth<=b.clientWidth+1);
          }),'overflow '+width);
        }
        await page.emulateMedia({reducedMotion:'reduce'});await paused();
        await page.reload();await centre();await wait(400);
        assert(await video.evaluate(v=>v.paused && v.currentTime===0));
        await page.click('#toggleTour');await playing();
        await page.emulateMedia({reducedMotion:'no-preference'});
        console.log('Widths, shortcut and reduced motion OK');
      }
    }
    await page.route('**/dex-tour.mp4',route=>route.abort());
    await page.goto(base+'#galeria');await centre();
    await page.locator('button.screen:visible').waitFor();
    assert.equal(await page.innerText('.count b'),'02');
    await page.unroute('**/dex-tour.mp4');
    await page.click('[data-screen=tour]');
    await playing();
    await page.goto(base+'codigo/');
    assert.equal(await page.locator('#tourVideo').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Passed: missing-video fallback, code page, no runtime errors');
  } finally {
    await browser.close();server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
