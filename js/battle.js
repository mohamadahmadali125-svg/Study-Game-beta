(()=>{
'use strict';
let active=false,elapsed=0,target=4200,pages=0,hp=100,timer=null;
const fmt=s=>window.SGCore?.fmtSec?window.SGCore.fmtSec(s):String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const persist=()=>window.SGCore?.persistAll?.(true);

function updateHUD(){
  const maps=window.SGMaps?.getMaps?window.SGMaps.getMaps():window.SGCollegesMaps.getMaps();
  const m=maps[window.st.map]||maps[0];
  if(document.getElementById('battleMap'))document.getElementById('battleMap').textContent=m.name;
  if(document.getElementById('battleElapsed'))document.getElementById('battleElapsed').textContent=fmt(elapsed);
  if(document.getElementById('battleRemaining'))document.getElementById('battleRemaining').textContent=fmt(Math.max(0,target-elapsed));
  const bar=document.querySelector('#battleScreen .battle-progress i');
  if(bar)bar.style.width=Math.min(100,Math.round(elapsed/Math.max(1,target)*100))+'%';
  if(document.getElementById('hpFill'))document.getElementById('hpFill').style.width=hp+'%';
  if(document.getElementById('hpTxt'))document.getElementById('hpTxt').textContent=`${hp} / 100`;
  if(document.getElementById('battlePages'))document.getElementById('battlePages').textContent=pages;
  if(document.getElementById('clock'))document.getElementById('clock').textContent=fmt(elapsed);
}

window.addPage=mode=>{
  const s=window.st;s.kills=(s.kills||0)+1;s.bp=(s.bp||0)+15;
  if(active){pages++;hp=Math.min(100,hp+5);updateHUD()}
  window.SGSeasonPass?.addExpFromPages?.(1,Math.max(.5,elapsed/60));
  window.render?.();persist();window.note?.(`+1 صفحة ${mode==='review'?'مراجعة':'دراسة'}`);
};
window.startRound=()=>{
  const maps=window.SGMaps?.getMaps?window.SGMaps.getMaps():window.SGCollegesMaps.getMaps();
  const m=maps[window.st.map]||maps[0];
  active=true;elapsed=0;target=(m.mins||70)*60;pages=0;hp=100;window.st.rounds=(window.st.rounds||0)+1;
  clearInterval(timer);timer=setInterval(()=>{if(!active)return;elapsed++;if(elapsed%6===0)hp=Math.max(0,hp-2);updateHUD();if(hp<=0||elapsed>=target)window.finishRound()},1000);
  updateHUD();document.getElementById('battleScreen')?.classList.add('show');window.SoundFX?.battleStart?.();
};
window.returnToStudy=()=>document.getElementById('battleScreen')?.classList.remove('show');
window.finishRound=()=>{clearInterval(timer);active=false;const g=Math.max(5,Math.round(pages*8*(window.SGSeasonPass?.getSeasonMultiplierForPoints?.(window.st.points)||20)/Math.max(1,elapsed/60)));window.st.points+=g;document.getElementById('battleScreen')?.classList.remove('show');window.render?.();persist();window.note?.(`+${g} نقاط موسم`)};
window.requestExitRound=()=>active?document.getElementById('exitConfirmModal')?.classList.add('show'):window.note?.('لا توجد جولة');
window.cancelExitRound=()=>document.getElementById('exitConfirmModal')?.classList.remove('show');
window.confirmExitRound=()=>{document.getElementById('exitConfirmModal')?.classList.remove('show');clearInterval(timer);active=false;document.getElementById('battleScreen')?.classList.remove('show');window.render?.()};
window.SGBattle={isActive:()=>active,getElapsed:()=>elapsed};
})();
