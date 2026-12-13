'use strict';
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const cfg=window.patch;
for(const key of ['name','nick'])all('[data-'+key+']').forEach(el=>el.textContent=cfg[key]);
for(const id of ['wish','message','from'])$('#'+id).textContent=cfg[id];
const months=cfg.months;
$('#period').textContent=months+' '+new Intl.PluralRules('ru').select(months).replace('one','месяц').replace('few','месяца').replace('many','месяцев')+' подписки';
$('#bonus').innerText='+'+months*30+' дней обучения · +100 к пониманию игры\n−50% к автопилоту';
const stats=[['♥','Счастье','+200%'],['✚','Здоровье','+9999 HP'],['ϟ','Энергия','+100%'],['◷','Свободное время','+50%'],['♣','Удача в игре и вне игры','×3'],['⛨','Сопротивление стрессу','+100%'],['✦','Харизма','Максимум']];
$('#stats').innerHTML=stats.map(([icon,k,v])=>'<div class="row"><i>'+icon+'</i>'+k+'<strong>'+v+'</strong></div>').join('');
const skins=all('.skins button');
let current=0;
function selectSkin(n){
 current=n;
 skins.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 $('#skin').src=n?'art/pink.webp?v=3':'art/pool.webp';
 $('#skin').alt=skins[n].ariaLabel||skins[n].getAttribute('aria-label');
 $('#swap').textContent=$('#skin').alt+' ⇄';
}
skins.forEach((b,i)=>b.onclick=()=>selectSkin(i));
$('#swap').onclick=()=>selectSkin(1-current);
let round=0;
$('#scan').onclick=()=>$('#result').textContent=['Обнаружено 3 агента. Ботлейн чист.','Лесник прошёл проверку. Мимо дракона.','Проверка прервана. Агент запустил голосование за сдачу.'][round++%3];
const dialog=$('dialog'),stage=$('.stage'),reward=$('.reward'),claim=$('#claim');
if(/^https:\/\//i.test(cfg.share))claim.href=cfg.share;
else{
 claim.href='#';
 claim.onclick=e=>{e.preventDefault();$('#notice').hidden=false;$('#notice').scrollIntoView({block:'nearest'})};
}
let enabled=true,ctx,bus,timer;
function soundUI(){
 all('.sound').forEach(b=>{
 b.setAttribute('aria-pressed',String(enabled));
 b.title=enabled?'Выключить звук':'Включить звук';
 b.innerHTML='<svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 26 26"><path d="M3 10H7L13 5V21L7 16H3Z"/><path d="'+(enabled?'M16 9Q20 13 16 17M19 5Q27 13 19 21':'M16 10L23 17M23 10L16 17')+'"/></svg>';
 });
}
soundUI();
all('.sound').forEach(b=>b.onclick=()=>{enabled=!enabled;if(bus)bus.gain.setTargetAtTime(enabled?.65:0,ctx.currentTime,.02);soundUI()});
function music(short){
 try{
 if(bus)bus.disconnect();
 if(!enabled)return;
 ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
 ctx.resume().catch(()=>{});
 bus=ctx.createGain();bus.gain.value=.65;bus.connect(ctx.destination);
 function tone(f,start,duration,volume,end=f,attack=.025){
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+start;
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+duration);
 }
 if(!short){
 tone(55,0,2.4,.15,110,1.7);tone(220,0,2.3,.06,880,1.95);
 for(let i=0;i<13;i++)tone(440*2**(i/8),1.96*(1-(1-i/13)**1.55),.55,.045);
 tone(158,2,1.45,.38,35);tone(2250,2,.19,.09,610);
 }
 [293.66,440,587.33,739.99,880,1174.66].forEach((f,i)=>{
 const at=(short?.1:2.26)+i*.115;
 tone(f,at,3.8,.115);tone(f*1.003,at+.08,3.6,.045);tone(2*f,at+.25,2,.022);
 });
 }catch{}
}
function play(){
 clearTimeout(timer);
 const short=matchMedia('(prefers-reduced-motion: reduce)').matches;
 music(short);
 reward.hidden=true;$('#notice').hidden=true;
 if(!dialog.open)dialog.showModal();
 stage.classList.remove("play");void stage.offsetWidth;stage.classList.add("play");
 $('#close').focus();
 stage.replaceChildren();
 if(!short){
 const rays=document.createElement('div');rays.className='rays';
 stage.append(rays,$('.chest').cloneNode(true));
 for(let i=0;i<65;i++){
 const dot=document.createElement('span');dot.className='spark';
 dot.style.cssText='--a:'+Math.random()*360+'deg;--delay:'+(i<40?2+Math.random()*.4:Math.random()*2)+'s';
 stage.append(dot);
 }
 }
 timer=setTimeout(()=>{reward.hidden=false;reward.scrollTop=0;claim.focus({preventScroll:true});reward.scrollTop=0},short?0:3060);
}
$('#open').onclick=$('#again').onclick=play;
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>{clearTimeout(timer);stage.replaceChildren();if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.025);$('#open').focus({preventScroll:true})};

const danceModal=$('#dance-modal'),danceVideo=$('#dance-video'),danceToggle=$('#dance-toggle');
function resumeDance(){
 danceVideo.muted=true;
 danceVideo.play().catch(()=>{
  if(danceModal.open && danceVideo.paused) danceToggle.textContent='▶　Воспроизвести';
 });
}
function showDance(){
 if(dialog.open || danceModal.open)return;
 danceModal.showModal();
 danceVideo.currentTime=0;
 resumeDance();
}
$('#dance').onclick=showDance;
$('#dance-close').onclick=()=>danceModal.close();
danceModal.onclick=e=>{if(e.target===danceModal)danceModal.close()};
danceModal.onclose=()=>danceVideo.pause();
danceVideo.onplay=()=>danceToggle.textContent='Ⅱ　Пауза';
danceVideo.onpause=()=>danceToggle.textContent='▶　Продолжить';
danceToggle.onclick=()=>danceVideo.paused?resumeDance():danceVideo.pause();
document.addEventListener('keydown',e=>{
 if(e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey && (e.code==='Digit3'||e.key==='3') && !dialog.open){
  e.preventDefault();
  if(!e.repeat)showDance();
 }
});
