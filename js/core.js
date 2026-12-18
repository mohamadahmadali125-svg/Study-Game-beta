(()=>{
'use strict';
if('serviceWorker' in navigator){
  navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister())).catch(()=>{});
}
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const storage=(()=>{
  const mem=Object.create(null);let native=null;
  try{native=window.localStorage;native.setItem('__sg','1');native.removeItem('__sg')}catch(_e){native=null}
  return{
    get(k){try{if(native){const v=native.getItem(k);if(v!==null)return v}}catch(_e){}return mem[k]??null},
    set(k,v){v=String(v);try{if(native){native.setItem(k,v);return}}catch(_e){}mem[k]=v},
    remove(k){try{if(native)native.removeItem(k)}catch(_e){}delete mem[k]}
  };
})();

const SoundFX=(()=>{
  let ctx=null;
  const ensure=()=>{if(!window.st||!window.st.soundOn)return null;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx};
  const tone=(f,d=.07,t='sine',gv=.06,stFreq=null)=>{const c=ensure();if(!c)return;const now=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=t;o.frequency.setValueAtTime(f,now);if(stFreq)o.frequency.exponentialRampToValueAtTime(stFreq,now+d);g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(gv,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(g);g.connect(c.destination);o.start(now);o.stop(now+d+.02)};
  const speak=(p,r=1.02,pi=1.05)=>{try{if(!window.st||!window.st.soundOn||!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(p);u.lang='ar-SA';u.rate=r;u.pitch=pi;window.speechSynthesis.speak(u)}catch(_e){}};
  return{
    click(){tone(560,.045,'triangle',.045,740)},
    move(){tone(150,.055,'sine',.04,95)},
    equip(){tone(440,.08,'triangle',.06,660)},
    crateTick(){tone(780,.035,'square',.03,520)},
    win(){tone(523,.09,'triangle',.07,659);setTimeout(()=>tone(784,.14,'triangle',.07,1046),90)},
    speak,
    welcomeGame(){tone(440,.09,'triangle',.06,660);setTimeout(()=>speak('مرحباً بك في النظام الدراسي'),180)},
    battleStart(){tone(220,.12,'sawtooth',.05,440);setTimeout(()=>speak('فلتبدأ المعركة الدراسية الآن'),220)}
  };
})();
window.SoundFX=SoundFX;

const RARITY_DEF={common:{label:'عادي',color:'#94a3b8'},uncommon:{label:'غير شائع',color:'#22c55e'},rare:{label:'نادر',color:'#3b82f6'},epic:{label:'ملحمي',color:'#a855f7'},legendary:{label:'أسطوري',color:'#ec4899'},mythic:{label:'ميثيك',color:'#ef4444'}};
const RARITY_RANK={mythic:6,legendary:5,epic:4,rare:3,uncommon:2,common:1};
const MAX_UPGRADE_LV=5;
const getUpgradeCost=lv=>(lv||1)*900;
const rarLabel=r=>(RARITY_DEF[r]||RARITY_DEF.common).label;
const fmtSec=s=>{const n=Math.max(0,Math.floor(s));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const isPeerCurrentlyOnline=p=>Boolean(p&&p.isOnline===true&&Number(p.lastSeen||0)>0&&(Date.now()-Number(p.lastSeen))<90000);

function createFreshPlayerState(overrides={}){
  const C3=window.SGCharacterData||{outfits:[],heads:[],pants:[],shoes:[],accs:[],weapons:[],attachments:[],gears:[]};
  const CM=window.SGCollegesMaps||{getYearsForSelection:()=>['الفرقة الأولى']};
  const stage=overrides.educationStage||'university';
  const div=overrides.collegeDivision||'general';
  const col=overrides.collegeName||(stage==='university'?'الصيدلة':(div==='azhar'?'أزهر':'عام'));
  const yr=overrides.academicYear||CM.getYearsForSelection(stage,div,col)[0]||'الفرقة الأولى';
  return{
    playerName:'لاعب جديد',educationStage:stage,collegeDivision:div,collegeName:col,academicYear:yr,
    bp:1200,silver:800,uc:0,points:0,kills:0,rounds:0,
    accountLevel:1,accountXp:0,accountXpTotal:0,normal:2,premium:1,map:0,
    claimedPass:[],claimedLevels:[],claimedSeasonTiers:[],claimedOffers:[],
    sgAppearance:{skin:'#e8b288',hair:'#1e1b18'},
    sgWardrobe:[...C3.outfits,...C3.heads,...C3.pants,...C3.shoes,...C3.accs].map(x=>({...x,owned:Boolean(x.owned),lv:1})),
    sgEquipped:{outfits:'o1',head:'h0',pants:'p0',shoes:'s0',accessories:'a0'},
    sgWeapons:C3.weapons.map(w=>({...w,owned:Boolean(w.owned),lv:1})),
    sgAttachments:C3.attachments.map(a=>({...a,owned:Boolean(a.owned)})),
    sgGear:C3.gears.map(g=>({...g,owned:Boolean(g.owned)})),
    sgHeals:{h_bandage:2,h_firstaid:1,h_medkit:0,h_painkiller:1,h_energy:1},
    sgEquippedWeapon:'w1',
    sgEquippedAttachments:{muzzle:'',magazine:'',grip:'',scope:'',stock:''},
    sgEquippedGear:{helmet:'',vest:'',bag:'g_bag1'},
    soundOn:true,bgBrightness:.06,
    collegeFriends:[],generalFriends:[],incomingFriendRequests:[],outgoingFriendRequests:[],
    companionFriend:null,
    aiMode:'ensemble',aiDialect:'فصحى مبسطة واضحة',geminiKey:'',openaiKey:'',deepseekKey:'',
    ...overrides
  };
}

let st=createFreshPlayerState();
try{const raw=storage.get('studyGamingFull');if(raw)st=createFreshPlayerState(JSON.parse(raw))}catch(_e){}
window.st=st;
window.createFreshPlayerState=createFreshPlayerState;

const saveLocal=()=>{try{storage.set('studyGamingFull',JSON.stringify(st))}catch(_e){}};
const persistAll=(sync=true)=>{saveLocal();if(sync&&window.sgCloud&&window.sgCloud.syncAccountToCloud)window.sgCloud.syncAccountToCloud()};

const PANELS={
  inventory:{title:'الاستوديو والمخزون',render:()=>window.SGInventory.render()},
  upgrades:{title:'تطوير الأسلحة والبدلات المطورة',render:()=>window.SGInventory.renderUpgrades()},
  crates:{title:'الصناديق',render:()=>window.SGShopCrates.renderCrates()},
  shop:{title:'المتجر',render:()=>window.SGShopCrates.renderShop()},
  tasks:{title:'المهام',render:()=>window.SGSeasonPass.renderTasks()},
  pass:{title:'الرويال باس',render:()=>window.SGSeasonPass.renderPass()},
  season:{title:'الموسم',render:()=>window.SGSeasonPass.renderSeason()},
  profile:{title:'ملف الحساب',render:()=>window.SGCollegesMaps.renderProfile()},
  settings:{title:'الإعدادات',render:()=>window.SGCore.renderSettings()},
  maps:{title:'الخرائط',render:()=>(window.SGMaps?.render?window.SGMaps.render():window.SGCollegesMaps.renderMaps())}
};

window.openPanel=tab=>{SoundFX.click();$('modal').classList.add('open');const p=PANELS[tab];if(!p)return;$('modalTitle').textContent=p.title;p.render()};
window.closePanel=()=>{SoundFX.move();$('modal').classList.remove('open');if(window.charEngine)window.charEngine.rebuild()};
window.note=msg=>{const t=$('toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(window.note._t);window.note._t=setTimeout(()=>t.classList.remove('show'),2700)};

window.render=()=>{
  const s=window.st;
  const lvl=window.SGSeasonPass.recalcLevelFromTotalXp(s.accountXpTotal||0);
  s.accountLevel=lvl.level;s.accountXp=lvl.inLvXp;
  if($('bp'))$('bp').textContent=(s.bp??0).toLocaleString();
  if($('silver'))$('silver').textContent=(s.silver??0).toLocaleString();
  if($('uc'))$('uc').textContent=(s.uc??0).toLocaleString();
  if($('tickets'))$('tickets').textContent=((s.normal||0)+(s.premium||0)).toLocaleString();
  if($('kills'))$('kills').textContent=s.kills??0;
  const rk=window.SGSeasonPass.rankInfo();
  if($('seasonPct'))$('seasonPct').textContent=rk.pct+'%';
  if($('seasonRing'))$('seasonRing').style.setProperty('--progress',rk.pct+'%');
  if($('seasonRankShort'))$('seasonRankShort').textContent=`${rk.name} • Lv.${s.accountLevel}`;
  const maps=window.SGMaps?.getMaps?window.SGMaps.getMaps():window.SGCollegesMaps.getMaps();
  if($('mapName'))$('mapName').textContent=(maps[s.map]||maps[0]).name;
  if($('status'))$('status').textContent=window.SGBattle?.isActive?.()?'الجولة جارية الآن':'اختر الخريطة ثم ابدأ';
  if($('clock'))$('clock').textContent=fmtSec(window.SGBattle?.getElapsed?.()||0);
  if($('soundToggle'))$('soundToggle').textContent=s.soundOn?'🔊':'🔇';
  if($('app'))$('app').style.setProperty('--bg-dim',String(Math.max(0,Math.min(.85,Number(s.bgBrightness??.06)))));
  if(window.charEngine)window.charEngine.rebuild();
};

function renderSettings(){
  const s=window.st,dim=Math.round((1-(s.bgBrightness??.06))*100);
  $('modalBody').innerHTML=`<div class="card"><h3>⚙️ الإعدادات</h3>
    <label>سطوع خلفية اللوبي: <b id="bgDimVal">${dim}%</b></label>
    <input type="range" min="0" max=".85" step=".01" value="${s.bgBrightness??.06}" oninput="window.SGCore.setBg(this.value)">
    <div style="display:flex;gap:8px;margin-top:8px"><button class="btn gold" onclick="toggleSound()">${s.soundOn?'🔊 الصوت مفعّل':'🔇 مكتوم'}</button>
    <button class="btn red" onclick="window.SGCore.resetLocal()">🗑️ تصفير البيانات</button></div></div>`;
}

window.toggleSound=()=>{window.st.soundOn=!window.st.soundOn;SoundFX.click();window.render();persistAll(true)};
window.SGCore={$,esc,storage,RARITY_DEF,RARITY_RANK,MAX_UPGRADE_LV,getUpgradeCost,rarLabel,fmtSec,isPeerCurrentlyOnline,saveLocal,persistAll,renderSettings,
  setBg(v){window.st.bgBrightness=Number(v);if($('app'))$('app').style.setProperty('--bg-dim',String(window.st.bgBrightness));if($('bgDimVal'))$('bgDimVal').textContent=Math.round((1-window.st.bgBrightness)*100)+'%';persistAll(true)},
  resetLocal(){if(!confirm('تصفير البيانات المحلية؟'))return;storage.remove('studyGamingFull');window.st=createFreshPlayerState();window.syncCollegeMapsToGame?.();window.render();renderSettings()}
};
setTimeout(()=>$('intro')?.classList.add('hide'),900);
})();
