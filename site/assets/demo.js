'use strict';
// Example content never leaves this page. Only remember successful copies in this tab.
const palette=$('#palette'), popup=$('#popup'), keys=$('#keys');
const input=$('.search input'), results=$('.results'), hint=$('#hint'), copyButton=$('#copy');
const examples=[
  ['bay','Baía','Bay','maputo mar praia barco costa oceano beach sea sail'],
  ['station','Estação','Station','maputo cfm comboios arquitectura train railway'],
  ['bridge','Ponte','Bridge','maputo katembe catembe sol sunset noite']
];
const pairs=[
  ['Bom dia, Maputo!','Good morning, Maputo!'],
  ['O projecto está pronto.','The project is ready.'],
  ['Até amanhã!','See you tomorrow!'],
  ['Muito obrigado!','Thank you very much!']
];
const historyItems=[];
let mode='photo', selection=0, items=[], notice, introTimer, pressTimer, opening=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.!?,]/g,'').trim();
const demoAsset=name=>new URL(name+'.webp',$('.cap').src).href;

function calculate(value){
  // Restricted arithmetic grammar. Never execute a visitor's input as JavaScript.
  let s=value.toLowerCase().replaceAll(',','.').trim();
  const conversion=/^(-?\d+(?:\.\d+)?)\s*(km|mi|m|cm|kg|g)\s+(?:to|em|para)\s+(km|mi|m|cm|kg|g)$/.exec(s);
  if(conversion){
    const [,num,from,to]=conversion;
    const factors={km:1000,mi:1609.344,m:1,cm:.01,kg:1000,g:1};
    if(from.endsWith('g')!==to.endsWith('g'))return null;
    return format(+num*factors[from]/factors[to])+' '+to;
  }
  s=s.replaceAll('×','*').replaceAll('x','*').replaceAll('÷','/').replaceAll('−','-');
  const tokens=s.match(/\d+(?:\.\d*)?|\.\d+|[^\s]/g)||[];
  let i=0;
  function atom(){
    const t=tokens[i++];
    if(t==='-')return -atom();
    if(t==='+')return atom();
    if(t==='('){
      const v=sum();
      if(tokens[i++]!==')')return NaN;
      return v;
    }
    return Number(t);
  }
  function product(){
    let v=atom();
    while(tokens[i]==='*'||tokens[i]==='/')v=tokens[i++]==='*'?v*atom():v/atom();
    return v;
  }
  function sum(){
    let v=product();
    while(tokens[i]==='+'||tokens[i]==='-')v+=tokens[i++]==='+'?product():-product();
    return v;
  }
  const n=sum();
  return i===tokens.length && Number.isFinite(n)?format(n):null;
}
function format(n){
  return n.toLocaleString(tr('pt-MZ','en-GB'),{maximumSignificantDigits:12,useGrouping:false});
}
function node(tag,text,cls){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
}
function select(i){
  selection=i;
  [...results.querySelectorAll('button')].forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i));
}
function show(){
  clearTimeout(notice);
  const q=clean(input.value);
  items=[];
  let message='',empty=tr('Sem resultados. Limpa a pesquisa para ver os exemplos.','No matches. Clear the search to see the examples.');
  results.replaceChildren();
  results.classList.toggle('list',mode!=='photo');
  $('#clear').hidden=!input.value;
  input.placeholder=tr('Pesquisar exemplos…','Search examples…');
  if(mode==='photo'){
    items=examples.filter(([name,pt,en,tags])=>q.split(/\s+/).every(w=>clean([pt,en,tags].join(' ')).includes(w)))
      .map(([name,pt,en])=>({image:name,title:tr(pt,en)}));
    message=tr('Imagens ilustrativas · Usa ← e → para escolher','Sample images · Select with ← and →');
  }else if(mode==='text'){
    input.placeholder=tr('Escreve “bom dia”…','Type “good morning”…');
    for(const pair of pairs){
      const reverse=!!q && clean(pair[1]).includes(q);
      if(!q||reverse||clean(pair[0]).includes(q)){
        const [from,to]=reverse||(!q && lang())?[pair[1],pair[0]]:pair;
        items.push({label:from,title:to});
      }
    }
    message=tr('Traduções de exemplo · Limpa para ver todas','Sample translations · Clear to see all');
  }else if(mode==='calc'){
    input.placeholder='12 × 8';
    const answer=calculate(input.value);
    if(answer!==null)items.push({title:answer,label:tr('Resultado','Result')});
    empty=tr('Experimenta (12 + 8) × 3 ou 10 km em mi.','Try (12 + 8) × 3 or 10 km to mi.');
    message=tr('Enter para copiar o resultado','Press Enter to copy the result');
  }else if(mode==='code'){
    items=[
      {label:tr('Saudação','Greeting'),title:tr('Olá! Como posso ajudar?','Hi! How can I help?')},
      {label:tr('Assinatura','Signature'),title:tr('Cumprimentos, Daniel Marcos','Kind regards, Daniel Marcos')},
      {label:'Website',title:'https://danielpro.dev'}
    ].filter(i=>clean(i.title+' '+i.label).includes(q));
    message=tr('Escolhe um texto para copiar','Select a snippet to copy');
  }else{
    items=historyItems.filter(i=>clean(i.title).includes(q));
    empty=tr('Copia um resultado desta demonstração para o veres aqui.','Copy a demo result to see it here.');
    message=tr('Só itens copiados nesta demonstração','Only items copied in this demo');
  }
  if(!items.length)results.append(node('p',empty));
  items.forEach((item,i)=>{
    const button=node('button',undefined,item.image && mode==='photo'?'tile':'answer');
    if(item.image && mode==='photo'){
      const img=node('img');
      img.src=demoAsset(item.image);
      img.alt='';
      button.append(img);
    }
    if(item.label)button.append(node('small',item.label));
    button.append(node('span',item.title,mode==='calc'?'big':''));
    button.onclick=()=>select(i);
    results.append(button);
  });
  select(0);
  hint.dataset.description=message;
  hint.textContent=message;
  copyButton.disabled=!items.length;
  $('#copy span').textContent=items[0]?.image?tr('Copiar imagem','Copy image'):tr('Copiar','Copy');
  if(mode==='history')$('#copy span').textContent=tr('Copiar','Copy');
}
async function imageBlob(name){
  const img=new Image();
  img.src=demoAsset(name);
  await img.decode();
  const canvas=document.createElement('canvas');
  canvas.width=img.naturalWidth;
  canvas.height=img.naturalHeight;
  canvas.getContext('2d').drawImage(img,0,0);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(),'image/png'));
}
async function copySelection(){
  const item=items[selection];
  if(!item)return;
  const original=hint.dataset.description;
  try{
    if(item.image)await navigator.clipboard.write([new ClipboardItem({'image/png':imageBlob(item.image)})]);
    else await navigator.clipboard.writeText(item.title);
    if(!historyItems.some(recent=>recent.title===item.title)){
      historyItems.unshift(item);
      historyItems.length=Math.min(8,historyItems.length);
    }
    hint.textContent=tr('Copiado!','Copied!');
  }catch{
    hint.textContent=tr('O navegador bloqueou a cópia.','The browser blocked copying.');
  }
  clearTimeout(notice);
  notice=setTimeout(()=>{hint.textContent=original},2200);
}
function switchMode(next){
  mode=next;
  for(const b of all('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
  input.value=({photo:'Maputo',text:tr(pairs[0][0],pairs[0][1]),calc:'12 × 8'})[mode]||'';
  show();
}
for(const b of all('[data-mode]'))b.onclick=()=>switchMode(b.dataset.mode);
copyButton.onclick=copySelection;
function quickMode(next,value){
  switchMode(next);
  input.focus();
  input.value=value;
  show();
  document.dispatchEvent(new CustomEvent('dex-command'));
}
input.oninput=()=>{
  const command=input.value.match(/^\/(calc|text|traduz|foto|photo|code|copy)\s(.*)$/i);
  if(!command)return show();
  const name=command[1].toLowerCase();
  quickMode(({foto:'photo',traduz:'text'})[name]||name,command[2]);
};
input.onfocus=()=>input.select();
$('#clear').onclick=()=>{input.value='';show();input.focus()};
palette.onkeydown=e=>{
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-5]$/.test(e.key)){
    e.preventDefault();
    quickMode(['photo','text','calc','code','copy'][Number(e.key)-1],'');
    return;
  }
  if(e.key==='Enter' && e.target===input){e.preventDefault();copySelection()}
  const step=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1})[e.key];
  const editing=e.target===input && input.selectionStart===input.selectionEnd;
  if(!step||items.length<2||editing && ['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  select((selection+step+items.length)%items.length);
  if(e.target!==input)results.children[selection].focus();
};
document.addEventListener('dex-language',()=>switchMode(mode));
switchMode('photo');

function animateKeys(){
  clearTimeout(pressTimer);
  keys.classList.remove('strike');
  if(motion.matches)return;
  void keys.offsetWidth;
  keys.classList.add('strike');
  pressTimer=setTimeout(()=>keys.classList.remove('strike'),900);
}
function reveal(){
  palette.removeAttribute('aria-busy');
  palette.classList.remove('arrive');
  void palette.offsetWidth;
  palette.classList.add('arrive');
}
// Show the live window at the shortcut before it settles in the demo section.
let flight;
function introduce(){
  const target=keys.getBoundingClientRect();
  if (motion.matches || target.top<0 || target.bottom>innerHeight+80 || !palette.animate){
    reveal();
    return;
  }
  const base=palette.getBoundingClientRect();
  const x=target.left+target.width/2-base.left-base.width/2;
  const y=target.top+target.height/2-base.top-base.height/2;
  const scale=Math.min(1,target.width*.96/base.width,target.height*.92/base.height);
  const atKeys='translate('+x+'px,'+y+'px) scale('+scale+')';
  palette.removeAttribute('aria-busy');
  flight=palette.animate([
    {transform:atKeys+' scale(.84)',opacity:0},
    {transform:atKeys,opacity:1,offset:.19},
    {transform:atKeys,opacity:1,offset:.69},
    {transform:'translate(0,0) scale(1)',opacity:1}
  ],{duration:2450,easing:'ease-in-out'});
}
function stopFlight(){flight?.cancel()}
window.addEventListener('resize',stopFlight);
window.addEventListener('scroll',stopFlight,{passive:true});
palette.addEventListener('pointerdown',stopFlight);
palette.addEventListener('focusin',stopFlight);
function launch(){
  stopFlight();
  if(opening||popup.open)return;
  clearTimeout(introTimer);
  opening=true;
  animateKeys();
  introTimer=setTimeout(()=>{
    opening=false;
    $('#dock').style.height=palette.offsetHeight+'px';
    popup.append(palette);
    popup.showModal();
    reveal();
    input.focus({preventScroll:true});
  },motion.matches?0:430);
}
for (const b of all('[data-launch]'))b.onclick=launch;
popup.addEventListener('close',()=>{
  $('#dock').append(palette);
  $('#dock').style.height='';
  reveal();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && opening){
    clearTimeout(introTimer);
    opening=false;
    reveal();
  }
  if(e.code==='Space' && e.ctrlKey && e.altKey && !e.repeat && !$('#viewer').open && !$('#download')?.open){
    e.preventDefault();
    if(popup.open)popup.close();
    else launch();
  }
});
if(!motion.matches){
  palette.setAttribute('aria-busy','true');
  introTimer=setTimeout(()=>{
    animateKeys();
    introTimer=setTimeout(introduce,450);
  },400);
}
