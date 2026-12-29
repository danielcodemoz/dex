// Record the Dex React interface. Run with Vite's preview build and a clean Edge profile.
// Additional capture-only dependencies are pinned in record-tour.yml.
import { chromium } from 'playwright';
import { preview } from 'vite';
import graphics from './recorder/node_modules/@napi-rs/canvas/index.js';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync,writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { createCanvas, loadImage }=graphics;
const server = await preview({ preview:{host:'127.0.0.1',port:4173,strictPort:true} });
const browser=await chromium.launch({channel:'msedge'});
const origin='http://127.0.0.1:4173';
const W=960,H=600, frames=[],points=[],taps=[];
const samples=['bridge','station','bay'].map((id,i)=>({
  id, title:['Ponte de Maputo','Estação de Maputo','Baía de Maputo'][i],
  url:origin+'/examples/'+id+'.webp',creator:'DanielPro',license:'Exemplo',width:900,height:600
}));
try {
  const page=await browser.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});
  page.setDefaultTimeout(7000);
  // Never access the machine clipboard or query third-party providers while filming.
  await page.addInitScript(()=>{
    let value='';
    Object.defineProperty(navigator,'clipboard',{value:{
      writeText:async text=>{value=text},readText:async()=>value
    }});
  });
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.hostname==='api.openverse.org')return route.fulfill({json:{results:samples},headers:{'access-control-allow-origin':'*'}});
    if(u.hostname==='commons.wikimedia.org')return route.fulfill({json:{query:{pages:{}}},headers:{'access-control-allow-origin':'*'}});
    if(u.origin!==origin)return route.abort();
    if(samples.some(s=>u.href===s.url))return route.fulfill({path:'site/assets/'+u.pathname.split('/').pop()});
    return route.continue();
  });
  await page.goto(origin);
  const home=page.locator('[data-search-input=home]');
  await home.waitFor();
  await page.addStyleTag({content:'input{caret-color:transparent!important}*{scrollbar-width:none}'});
  if(await page.locator('header button').first().innerText()==='Escuro')await page.locator('header button').first().click();
  await page.locator('html.dark').waitFor();
  const shot=async t=>{
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    const data=await page.screenshot({animations:'disabled'});
    frames.push([t,await loadImage(data)]);
  };
  async function type(field,str,start,step){
    for(const [i,c] of [...str].entries()){
      await field.pressSequentially(c);
      await shot(start+step*i);
    }
  }
  function point(t,x,y){points.push([t,x,y])}
  async function click(t,el){
    const r=await el.boundingBox();assert.ok(r);
    const x=r.x+r.width/2,y=r.y+r.height/2;
    point(t-.14,x,y); point(t+.24,x,y);taps.push([t,x,y]);
    await el.click();await shot(t+.07);
  }
  const tab=name=>page.locator('nav button').filter({hasText:name});
  const top=page.locator('header button').first();
  point(0,640,406);point(.5,640,406);
  await shot(0);
  point(1.24,175,44);point(1.7,175,44);taps.push([1.28,175,44]);
  await type(home,'12*8',1.52,.16);
  point(2.8,181,213);point(3.2,181,213);
  await page.getByText('96',{exact:true}).waitFor();
  await home.press('Enter');await page.getByText('Resultado copiado').waitFor();
  await shot(3.32);
  await page.waitForSelector('text=Resultado copiado',{state:'hidden'});
  await home.press('Escape');await shot(4.65);
  point(4.65,207,58);point(6.2,207,58);
  await type(home,'5 km em m',4.83,.13);
  await page.getByText('5000 m',{exact:true}).waitFor();
  point(6.95,187,203);point(7.28,187,203);
  await home.press('Enter');await page.getByText('Resultado copiado').waitFor();
  await shot(7.34);
  await page.waitForSelector('text=Resultado copiado',{state:'hidden'});
  await home.press('Escape');await shot(8.46);
  await click(8.85,tab('Clipboard'));
  assert.equal(await page.locator('main button').count(),3);
  point(9.55,188,222);point(10.45,164,322);
  await click(11.35,tab('Snippets'));
  await click(12.65,page.getByRole('button',{name:'Copiar',exact:true}).first());
  await page.getByText('Snippet copiado').waitFor();
  await page.waitForSelector('text=Snippet copiado',{state:'hidden'});
  await shot(14.18);
  await click(14.55,tab('Imagens'));
  const search=page.locator('[data-search-input=images]');
  await search.focus();point(15.27,163,168);point(16.05,163,168);
  await type(search,'Maputo',15.32,.145);
  await click(16.97,page.getByRole('button',{name:'Pesquisar',exact:true}));
  await page.locator('article').nth(2).waitFor();
  await shot(17.25);
  const photo=page.locator('article').filter({hasText:'Ponte de Maputo'});
  await click(18.72,photo);
  await page.getByText('Esc',{exact:true}).waitFor();
  point(19.54,742,376);point(20.15,742,376);
  const esc=page.getByRole('button',{name:'Esc',exact:true});
  await click(20.78,esc);
  await esc.waitFor({state:'hidden'});
  await home.press('Escape');await shot(21.21);
  await click(21.63,tab('Início'));
  await click(22.65,top);
  await page.locator('html:not(.dark)').waitFor();
  await shot(22.85);
  await click(24.62,top);
  await home.focus();await shot(24.95);
  point(25.72,640,406);frames.push([25.72,frames[0][1]]);
  console.log('Captured',frames.length,'states');
} finally {
  await browser.close();
  await new Promise(done=>server.httpServer.close(done));
}

// Camera and pointer tracks, in application coordinates. Hold the same pose across the loop.
const camera=[
  [0,1,0,0],[.65,1,0,0],[1.6,1.68,0,0],[2.35,1.68,0,0],[3.26,1,0,0],[4.14,1,0,0],
  [5.12,1.72,0,0],[6.52,1.72,0,0],[7.29,1,0,0],[8.92,1,0,0],
  [9.6,1.53,0,35],[10.38,1.53,0,35],[11.44,1.24,0,0],[12.36,1.39,0,25],
  [13,1,0,0],[14.55,1,0,0],[15.36,1.55,0,24],[16,1.55,0,24],[17,1,0,0],
  [17.44,1,0,0],[18.2,1.18,0,85],[18.74,1,0,0],[19.55,1.14,59,41],[20.15,1.14,59,41],[20.87,1,0,0]
];
function interpolate(track,t){
  let i=0;
  while(i<track.length-1&&track[i+1][0]<=t)i++;
  const a=track[i],b=track[i+1]||a;
  const u=a===b?0:(1-Math.cos(Math.PI*(t-a[0])/(b[0]-a[0])))/2;
  return a.slice(1).map((x,j)=>x+(b[j+1]-x)*u);
}
const out='site/assets/dex-tour.mp4';
const ff=spawn('scripts/recorder/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',[
  '-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x800','-r','30','-i','pipe:0',
  '-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out
],{stdio:['pipe','inherit','inherit']});
const done=once(ff,'close');
const canvas=createCanvas(1280,800),ctx=canvas.getContext('2d');
const strip=createCanvas(1440,1200),review=strip.getContext('2d');
let current=0,k=0;
for(let f=0;f<786;f++){
  const t=f/30,[z,left,top]=interpolate(camera,t),[x,y]=interpolate(points,t);
  while(frames[current+1]?.[0]<=t)current++;
  ctx.save();ctx.scale(1280/W,800/H);ctx.scale(z,z);ctx.translate(-left,-top);
  ctx.drawImage(frames[current][1],0,0,W,H);
  for(const [time,m,n] of taps){
    const d=(t-time)/.55;if(d<0||d>=1)continue;
    ctx.beginPath();ctx.arc(m,n,10+d*23,0,Math.PI*2);
    ctx.strokeStyle='rgba(175,130,255,'+(1-d)+')';ctx.lineWidth=3;ctx.stroke();
  }
  ctx.translate(x,y);ctx.scale(1/z,1/z);
  ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fillStyle='#9062ff55';ctx.fill();
  ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fillStyle='#7022ea';ctx.fill();
  ctx.strokeStyle='white';ctx.lineWidth=2.3;ctx.stroke();ctx.restore();
  if([0,72,115,188,290,364,399,477,533,585,704,779].includes(f)){
    review.drawImage(canvas,k%3*480,Math.floor(k/3)*300,480,300);k++;
  }
  if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain');
}
ff.stdin.end();
assert.equal((await done)[0],0);
writeFileSync('tour-review.jpg',strip.toBuffer('image/jpeg',86));
console.log('Recorded 26.2 s',readFileSync(out).length,'bytes');
