'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const lang = () => root.lang === 'en';
const tr = (pt,en) => lang() ? en : pt;
function setting(key, value) {
  try {
    if (value) localStorage.setItem('dex-site-'+key,value);
    return localStorage.getItem('dex-site-'+key);
  } catch { return null; }
}
root.dataset.theme = setting('theme') === 'dark' ? 'dark' : 'light';
root.lang = setting('lang') === 'en' ? 'en' : 'pt';
const titlePT = document.title;
function translate(){
  document.title = lang() ? 'Dex · '+($('#keys')?'Three keys. One shortcut.':$('.license')?'Open source':'Features') : titlePT;
  all('[data-en]').forEach(el=>{
    el.dataset.pt ??= el.textContent;
    el.textContent=tr(el.dataset.pt,el.dataset.en);
  });
  all('[data-pt-label]').forEach(el=>el.setAttribute('aria-label',tr(el.dataset.ptLabel,el.dataset.enLabel)));
  $('.support').setAttribute('aria-label',$('.support span').textContent);
  $('#lang').textContent=root.lang.toUpperCase();
  if ($('.screen')) $('.screen img').alt='Dex · '+$('.choices [aria-pressed=true]').textContent;
  document.dispatchEvent(new Event('dex-language'));
}
translate();
$('#lang').onclick=()=>{
  root.lang=tr('en','pt');
  setting('lang',root.lang);
  translate();
};
$('#theme').onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  setting('theme',root.dataset.theme);
};
function menu(open){
  $('#menu').setAttribute('aria-expanded',open);
  $('#nav').classList.toggle('open',open);
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',event=>{if(!event.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && $('#nav').classList.contains('open')){
    menu(false);
    $('#menu').focus();
  }
});
for (const button of all('[data-screen]')) button.onclick=()=>{
  for (const el of all('[data-screen]')) el.setAttribute('aria-pressed',el===button);
  const image=$('.screen img');
  image.alt='Dex · '+button.textContent;
  image.src = new URL('shot-'+button.dataset.screen+'.png',image.src);
};
if ($('.screen')) $('.screen').onclick=()=>{
  const img=$('#viewer img');
  img.src=$('.screen img').src;
  img.alt=$('.screen img').alt;
  $('#viewer').showModal();
};
for (const dialog of all('dialog')){
  dialog.onclick=e=>{if(e.target===dialog || e.target.closest('[data-close]'))dialog.close()};
}
// Prefer the local setup. If it is unavailable, check for the official release asset.
async function findInstaller(){
  const repo='https://github.com/danielcodemoz/dex';
  const path='/download/Dex-Setup.exe';
  try{
    const response=await fetch(path,{method:'HEAD',signal:AbortSignal.timeout(4500)});
    if(response.ok && !response.headers.get('content-type')?.includes('text/html')){
      return {url:path};
    }
  }catch{ /* offline or the server does not support HEAD */ }
  try{
    const response=await fetch('https://api.github.com/repos/danielcodemoz/dex/releases/latest',{
      credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(5500)
    });
    if(!response.ok)return null;
    const release=await response.json();
    const file=release.assets.find(a=>a.name==='Dex-Setup.exe' && a.size>0);
    if(file?.browser_download_url.startsWith(repo+'/releases/download/')){
      return {url:file.browser_download_url,version:release.tag_name};
    }
  }catch{ /* keep the repository available */ }
  return null;
}
findInstaller().then(installer=>{
  for(const link of all('[data-installer]')){
    if(installer){
      link.href=installer.url;
      link.download='Dex-Setup.exe';
      continue;
    }
    link.href='https://github.com/danielcodemoz/dex';
    link.classList.add('repo');
    const label=link.querySelector('span');
    label.dataset.pt='Ver no GitHub';
    label.dataset.en='View on GitHub';
    label.textContent=tr(label.dataset.pt,label.dataset.en);
  }
  const version=$('.version');
  if(version && installer?.version)version.textContent=installer.version;
  if(!installer){
    for(const link of all('.releases')){
      const status=document.createElement('span');
      status.className='unavailable';
      status.dataset.pt='Instalador temporariamente indisponível';
      status.dataset.en='Installer temporarily unavailable';
      status.textContent=tr(status.dataset.pt,status.dataset.en);
      link.replaceWith(status);
    }
  }
});
