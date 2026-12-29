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
  if ($('button.screen:not([hidden])')) $('.screen img').alt='Dex · '+$('.choices [aria-pressed=true]').textContent;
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
if ($('button.screen')) {
  const shots=all('[data-screen]'), image=$('.screen img'), viewer=$('#viewer');
  const still=$('button.screen'), player=$('#player'), video=$('#tourVideo');
  const play=$('#toggleTour'), seek=$('#seekTour'), full=$('#fullTour');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, paused=reduced.matches, blocked=false;
  const clock=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
  const chapters=[
    [0,'Início','Home'],[1.32,'Cálculo','Calculator'],[4.65,'Conversão','Conversion'],
    [8.85,'Histórico','Clipboard'],[11.35,'Snippets','Snippets'],[14.55,'Imagens','Images'],
    [21.63,'Tema','Theme'],[24.95,'Início','Home']
  ];
  function controls(){
    const t=video.currentTime;
    const chapter=chapters.filter(c=>t>=c[0]).pop();
    $('#chapter').textContent=tr(chapter[1],chapter[2]);
    $('#timeTour').textContent=clock(t);
    if(video.duration && Number.isFinite(video.duration)){
      seek.value=Math.round(1000*t/video.duration);
      seek.setAttribute('aria-valuetext',clock(t)+' / '+clock(video.duration));
    }
    play.title=video.paused?tr('Reproduzir vídeo','Play video'):tr('Pausar vídeo','Pause video');
    play.setAttribute('aria-label',play.title);
    play.querySelector('path').setAttribute('d',video.paused?'M6 4v16l13-8Z':'M5 4h5v16H5zM14 4h5v16h-5z');
    full.title=document.fullscreenElement?tr('Sair do ecrã inteiro','Exit full screen'):tr('Ecrã inteiro','Full screen');
    full.setAttribute('aria-label',full.title);
  }
  function sync(){
    const shown=!player.hidden && !document.hidden && !document.querySelector('dialog[open]') &&
      (visible || document.fullscreenElement===player || video.webkitDisplayingFullscreen);
    const run=shown&&!paused&&!blocked;
    video.autoplay=run;
    if(!run)video.pause();
    else {
      if(!video.hasAttribute('src'))video.src=video.dataset.src;
      if(video.paused)video.play().catch(error=>{
        if(error.name==='NotAllowedError')blocked=true;
        controls();
      });
    }
    controls();
  }
  video.muted=true;
  play.onclick=video.onclick=()=>{paused=!video.paused;blocked=false;sync()};
  seek.oninput=()=>{
    if(!video.hasAttribute('src')){
      video.preload='metadata';
      video.src=video.dataset.src;
      const fraction=Number(seek.value)/1000;
      video.addEventListener('loadedmetadata',()=>{video.currentTime=video.duration*fraction},{once:true});
    } else if(Number.isFinite(video.duration))video.currentTime=video.duration*Number(seek.value)/1000;
  };
  full.hidden=!player.requestFullscreen&&!video.webkitEnterFullscreen;
  full.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(player.requestFullscreen)await player.requestFullscreen();
    else video.webkitEnterFullscreen();
  };
  for(const event of ['loadedmetadata','timeupdate','pause','play'])video.addEventListener(event,controls);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('fullscreenchange',sync);
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
  const modalObserver=new MutationObserver(sync);
  for(const modal of all('dialog'))modalObserver.observe(modal,{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
  }).observe(player);
  const captions={
    tour:['Calcula, converte medidas e recupera texto copiado. Vê como pesquisar imagens com exemplos de Maputo.','Calculate, convert units and find images of Maputo. Demo in Portuguese with sample results.'],
    home:['Encontra comandos, recupera texto copiado e abre os teus snippets num só lugar.','Find commands, retrieve copied text and open your snippets in one place.'],
    images:['Pesquisa imagens em várias fontes e consulta a licença de cada fotografia.','Search across sources and check the licence for each photo.'],
    ai:['Traduz ou reescreve um texto sem sair da janela do Dex.','Translate or rewrite text without leaving the Dex window.'],
    calc:['Escreve 12 × 8 na pesquisa e vê o resultado sem abrir a calculadora.','Enter 12 × 8 in search to see the answer without opening a calculator.'],
    settings:['Escolhe o tema, muda o atalho e activa as tuas fontes de imagens.','Choose your theme, change the shortcut and enable your image sources.']
  };
  let current=0;
  function select(index){
    current=(index+shots.length)%shots.length;
    const button=shots[current], id=button.dataset.screen;
    shots.forEach(el=>el.setAttribute('aria-pressed',el===button));
    $('.count b').textContent=String(current+1).padStart(2,'0');
    $('#caption').textContent=tr(...captions[id]);
    if(id==='tour' && video.error)video.load();
    player.hidden=id!=='tour';
    still.hidden=!player.hidden;
    sync();
    if(!player.hidden)return;
    image.alt=$('.window-title').textContent='Dex · '+button.textContent;
    const path=new URL('shot-'+id+'.png',image.src).href;
    if(image.src!==path)image.src=path;
  }
  image.onload=()=>{
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      image.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220});
  };
  shots.forEach((button,i)=>button.onclick=()=>select(i));
  for (const button of all('[data-move]')) button.onclick=()=>select(current+Number(button.dataset.move));
  $('.choices').onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select(current+(e.key==='ArrowRight'?1:-1));
    shots[current].focus();
  };
  document.addEventListener('dex-language',()=>select(current));
  video.addEventListener('error',()=>{
    if(!player.hidden){
      select(1);
      $('#caption').textContent=tr('Vídeo indisponível. Explora as capturas do Dex.','Video unavailable. Explore the Dex screenshots.');
    }
  });
  select(0);
  function zoom(on){
    $('#zoom').setAttribute('aria-pressed',on);
    $('.pan').classList.toggle('zoomed',on);
    $('.pan').scrollTo(0,0);
  }
  $('button.screen').onclick=()=>{
    const img=$('#viewer img');
    img.src=image.src;
    img.alt=$('#shotTitle').textContent=image.alt;
    viewer.showModal();
    zoom(matchMedia('(max-width: 600px)').matches);
  };
  $('#zoom').onclick=()=>zoom(!$('.pan').classList.contains('zoomed'));
  $('#viewer img').onclick=$('#zoom').onclick;
}
for (const dialog of all('dialog')){
  dialog.onclick=e=>{if(e.target===dialog || e.target.closest('[data-close]'))dialog.close()};
}
const install=$('#download'), film=install.querySelector('video');
for(const link of all('[data-installer]')){
  link.onclick=e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    // Keep the native attachment link working even without JavaScript.
    const src=new URL('edge-'+root.lang+'.mp4',$('.brand img').src).href;
    if(film.src!==src) film.src=src;
    film.muted=true;
    film.currentTime=0;
    install.querySelector('details').open=false;
    install.showModal();
    install.scrollTop=0;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)film.play().catch(()=>{});
    else film.preload='metadata';
  };
}
install.addEventListener('close',()=>film.pause());
