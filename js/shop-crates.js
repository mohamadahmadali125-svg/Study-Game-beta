(()=>{
'use strict';
let shopTab='bp',crateType='normal',spinning=false;
const CRATES=[{id:'normal',title:'الكلاسيكي',icon:'🎁',uc:120,ticket:'normal'},{id:'premium',title:'المميز',icon:'💎',uc:240,ticket:'premium'},{id:'royal',title:'الملكي',icon:'👑',uc:300}];
const persist=()=>window.SGCore?.persistAll?.(true);
const getThumb=x=>window.SGChar3D?.getThumb?.(x)||'';
const drawCurrencyThumb=(c,a)=>window.SGChar3D?.drawCurrencyThumb?.(c,a)||'';

function pool(){
  const s=window.st;
  return[
    ...(s.sgWeapons||[]).slice(0,3).map(w=>({title:w.name,rarity:w.rarity,thumb:getThumb(w),item:w})),
    ...(s.sgWardrobe||[]).filter(x=>x.kind==='outfits').slice(0,3).map(o=>({title:o.name,rarity:o.rarity,thumb:getThumb(o),item:o})),
    {title:'BP +600',rarity:'rare',thumb:drawCurrencyThumb('bp',600),currency:'bp',amount:600},
    {title:'Silver +400',rarity:'uncommon',thumb:drawCurrencyThumb('silver',400),currency:'silver',amount:400},
    {title:'UC +100',rarity:'legendary',thumb:drawCurrencyThumb('uc',100),currency:'uc',amount:100}
  ];
}

window.SGShopCrates={
  renderShop(){
    const s=window.st;
    const items=(s.sgWardrobe||[]).filter(x=>x.source===shopTab);
    document.getElementById('modalBody').innerHTML=`<div class="shop-tabs"><button class="shop-tab ${shopTab==='bp'?'active':''}" onclick="window.SGShopCrates.setTab('bp')">BP</button><button class="shop-tab ${shopTab==='silver'?'active':''}" onclick="window.SGShopCrates.setTab('silver')">Silver</button><button class="shop-tab ${shopTab==='uc'?'active':''}" onclick="window.SGShopCrates.setTab('uc')">UC</button></div><div class="shop-grid">${items.map(it=>`<div class="shop-card rar-${it.rarity}"><img src="${getThumb(it)}"><b>${it.name}</b><small>${it.price} ${shopTab.toUpperCase()}</small><button class="btn gold full" ${it.owned?'disabled':''} onclick="window.SGShopCrates.buy('${it.id}')">${it.owned?'مملوك':'شراء'}</button></div>`).join('')}</div>`;
  },
  setTab(t){shopTab=t;this.renderShop()},
  buy(id){const s=window.st,it=(s.sgWardrobe||[]).find(x=>x.id===id);if(!it||it.owned)return;if(s[it.source]<it.price)return window.note?.('رصيد غير كافٍ');s[it.source]-=it.price;it.owned=true;s.sgEquipped[it.kind]=it.id;window.SoundFX?.win?.();window.render?.();persist();this.renderShop()},
  renderCrates(){
    const p=pool(crateType);
    document.getElementById('modalBody').innerHTML=`<div class="crate-grid">${CRATES.map(c=>`<div class="crate-card ${c.id===crateType?'active-item':''}" onclick="window.SGShopCrates.setCrate('${c.id}')"><div>${c.icon}</div><b>${c.title}</b></div>`).join('')}</div><div class="crate-stage" style="margin-top:10px"><div class="crate-3d-box"><canvas id="sgCrateCanvas"></canvas><button class="btn gold full" ${spinning?'disabled':''} onclick="window.SGShopCrates.spin()">🎁 فتح الصندوق</button></div><div class="vertical-3col-board">${p.map(x=>`<div class="vcol-slot rar-${x.rarity}"><img src="${x.thumb}"><b>${x.title}</b></div>`).join('')}</div></div>`;
  },
  setCrate(t){crateType=t;this.renderCrates()},
  spin(){
    if(spinning)return;const s=window.st,meta=CRATES.find(c=>c.id===crateType)||CRATES[0];
    if(meta.ticket&&(s[meta.ticket]||0)>0)s[meta.ticket]-=1;else if((s.uc||0)>=meta.uc)s.uc-=meta.uc;else return window.note?.('تحتاج قسيمة أو UC');
    spinning=true;const p=pool(crateType),win=p[Math.floor(Math.random()*p.length)];
    if(win.currency)s[win.currency]=(s[win.currency]||0)+win.amount;else if(win.item){win.item.owned=true;if(win.item.kind==='outfits')s.sgEquipped.outfits=win.item.id}
    spinning=false;window.SoundFX?.win?.();window.render?.();persist();window.note?.('🎁 ربحت: '+win.title);this.renderCrates();
  }
};
})();
