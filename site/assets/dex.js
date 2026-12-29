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
// Prefer the local installer only if it is available on this host.
const installer=$('a[download]');
if(installer){
  const fallback=()=>{
    all('a[download]').forEach(a=>{
      a.removeAttribute('download');
      a.href='https://github.com/danielcodemoz/dex';
      a.querySelector('span').dataset.pt='Ver no GitHub';
      a.querySelector('span').dataset.en='View on GitHub';
    });
    all('.primary span').forEach(el=>el.textContent=tr(el.dataset.pt,el.dataset.en));
    all('.meta a:last-child').forEach(el=>el.hidden=true);
  };
  fetch(installer.href,{method:'HEAD'}).then(r=>{
    if(!r.ok || r.headers.get('content-type')?.includes('text/html'))fallback();
  }).catch(fallback);
}
