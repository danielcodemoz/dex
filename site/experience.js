(() => {
  'use strict';
  const app='dex';
  // Fixed categories only. No visitor identifier, note text, filename or key press.
  const sent=new Set();
  function send(kind,raw=false){
    if(location.hostname!==app+'.danielpro.dev'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl||sent.has(kind))return;
    sent.add(kind);
    fetch('https://danielpro.dev/platform-info.php?app='+app,{method:'POST',body:raw?kind:'exp-'+kind,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true}).catch(()=>{});
  }
  const ua=navigator.userAgent;
  send(/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)?'tablet':/Mobile/i.test(ua)?'mobile':'desktop');
  document.addEventListener('timeupdate',event=>{
    const v=event.target;
    if(v.tagName!=='VIDEO'||document.hidden||v.paused||!(v.duration>0)||v.currentTime<1||/safety|guide/.test(v.id))return;
    const rect=v.getBoundingClientRect();
    if(rect.height>0&&rect.top<innerHeight-30&&rect.bottom>30)send('video-'+Math.min(5,1+Math.floor(5*v.currentTime/v.duration)));
  },true);
  document.addEventListener('click',e=>{
    const mode=e.target.closest('[data-mode]')?.dataset.mode;
    if(e.isTrusted&&['photo','text','calc','code','copy'].includes(mode))send(mode);
  });
  document.addEventListener('dex-command',()=>send('demo'));
})();
