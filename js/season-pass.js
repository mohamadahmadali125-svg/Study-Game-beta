(()=>{
'use strict';
const FAMILIES=[['برونزي',40,500],['فضي',40,350],['ذهبي',35,900],['بلاتيني',30,700],['ألماسي',25,1400],['التاج',20,1100],['المتفوق',15,2000],['المتفوق البارع',15,1600],['المتفوق المسيطر',15,120]];
const ROMANS=['V','IV','III','II','I'];
const SEASON_TIERS=[];
FAMILIES.forEach(([ar,mult,base],fi)=>ROMANS.forEach((r,ri)=>{const rw=fi===8?{uc:base+ri*30}:(fi%2===0?{bp:base+ri*100}:{silver:base+ri*75});SEASON_TIERS.push({name:`${ar} ${r}`,pts:(fi*5+ri)*100,mult,reward:rw})}));
SEASON_TIERS.push({name:'الغازي',pts:SEASON_TIERS.length*100,mult:15,reward:{uc:800,outfits:'بدلة الفرعون الذهبية'}});

const persist=()=>window.SGCore?.persistAll?.(true);
const getSeasonMultiplierForPoints=pts=>{let m=40;for(const t of SEASON_TIERS)if((pts||0)>=t.pts)m=t.mult;return m};
const rankInfo=()=>{const p=window.st?.points||0;let cur=SEASON_TIERS[0],next=null;for(const t of SEASON_TIERS){if(p>=t.pts)cur=t;else{next=t;break}}const pct=next?Math.min(100,Math.max(0,Math.round(((p-cur.pts)/Math.max(1,next.pts-cur.pts))*100))):100;return{name:cur.name,pct,cur}};
const expReq=lv=>lv<=1?0:lv>=100?250000:Math.round(250000*Math.pow((lv-1)/99,1.45));
function recalcLevelFromTotalXp(total){const c=Math.max(0,Number(total)||0);let lv=1;for(let i=2;i<=100;i++)if(c>=expReq(i))lv=i;else break;const f=expReq(lv),ceil=lv>=100?f+10000:expReq(lv+1);return{level:lv,inLvXp:Math.max(0,c-f),span:Math.max(1,ceil-f)}}
function addExpFromPages(pages,mins){const s=window.st;const lv=recalcLevelFromTotalXp(s.accountXpTotal||0).level;const g=Math.round(((pages*lv*70*2)/100)*Math.max(.5,mins||1));s.accountXpTotal=(s.accountXpTotal||0)+g;const aft=recalcLevelFromTotalXp(s.accountXpTotal);s.accountLevel=aft.level;s.accountXp=aft.inLvXp;return g}

window.SGSeasonPass={
  SEASON_TIERS,getSeasonMultiplierForPoints,rankInfo,recalcLevelFromTotalXp,addExpFromPages,
  renderSeason(){
    const s=window.st,rk=rankInfo();
    document.getElementById('modalBody').innerHTML=`<div class="season-banner"><b>${rk.name}</b> • ${s.points||0} نقطة<div class="season-anim-bar"><i class="season-anim-fill" style="width:${rk.pct}%"></i></div></div><div class="season-tiers">${SEASON_TIERS.map((t,i)=>{const ok=(s.points||0)>=t.pts,done=(s.claimedSeasonTiers||[]).includes(i);return`<div class="tier-card ${ok?'unlocked':''}"><b>${t.name}</b><small>${t.pts} نقطة</small><button class="btn ${done?'':(ok?'gold':'')} full" ${done||!ok?'disabled':''} onclick="window.SGSeasonPass.claimTier(${i})">${done?'مستلم':'استلام'}</button></div>`}).join('')}</div>`;
  },
  claimTier(i){const s=window.st,t=SEASON_TIERS[i];if(!t||(s.points||0)<t.pts||(s.claimedSeasonTiers||[]).includes(i))return;s.claimedSeasonTiers.push(i);if(t.reward.uc)s.uc+=t.reward.uc;if(t.reward.bp)s.bp+=t.reward.bp;if(t.reward.silver)s.silver+=t.reward.silver;window.SoundFX?.win?.();window.render?.();persist();this.renderSeason()},
  renderPass(){
    const s=window.st,lv=s.accountLevel||1;
    document.getElementById('modalBody').innerHTML=`<div class="card"><h3>🎖 الرويال باس</h3><div class="grid">${[1,5,10,15,20,25,30,40,50,75,100].map(r=>{const done=(s.claimedPass||[]).includes(r),ok=lv>=r;return`<div class="item"><b>Lv.${r}</b><button class="btn ${done?'':(ok?'gold':'')} full" ${done||!ok?'disabled':''} onclick="window.SGSeasonPass.claimPass(${r})">${done?'مستلم':'استلام'}</button></div>`}).join('')}</div></div>`;
  },
  claimPass(r){const s=window.st;if((s.claimedPass||[]).includes(r))return;s.claimedPass.push(r);s.bp+=r*120;s.silver+=r*50;window.SoundFX?.win?.();window.render?.();persist();this.renderPass()},
  renderTasks(){
    const s=window.st;
    document.getElementById('modalBody').innerHTML=`<div class="card"><h3>🏆 المهام</h3><div class="grid"><div class="item"><b>10 صفحات</b><button class="btn gold full" ${(s.kills||0)>=10?'':'disabled'} onclick="window.SGSeasonPass.claimTask(10,600,0)">+600 BP</button></div><div class="item"><b>30 صفحة</b><button class="btn gold full" ${(s.kills||0)>=30?'':'disabled'} onclick="window.SGSeasonPass.claimTask(30,1500,400)">+1500 BP</button></div></div></div>`;
  },
  claimTask(req,bp,sil){if((window.st.kills||0)<req)return;window.st.bp+=bp;window.st.silver+=sil;window.SoundFX?.win?.();window.render?.();persist();window.note?.('تم استلام مكافأة المهمة')}
};
})();
