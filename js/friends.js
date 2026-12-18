(()=>{
'use strict';
const esc=s=>window.SGCore?.esc?window.SGCore.esc(s):String(s??'');
const isOnline=p=>window.SGCore?.isPeerCurrentlyOnline?window.SGCore.isPeerCurrentlyOnline(p):Boolean(p?.isOnline);
const persist=()=>window.SGCore?.persistAll?.(true);

window.openFriendsModal=async scope=>{
  const modal=document.getElementById('modal');modal.classList.add('open');
  document.getElementById('modalTitle').textContent=scope==='college'?'🎓 أصدقاء نفس الكلية':'🌐 أصدقاء عامة';
  if(window.sgCloud?.refreshFriendsOnlineStatus)await window.sgCloud.refreshFriendsOnlineStatus();
  const list=scope==='college'?(window.st.collegeFriends||[]):(window.st.generalFriends||[]);
  document.getElementById('modalBody').innerHTML=`<div class="card"><h3>🔍 بحث</h3><div style="display:flex;gap:8px"><input id="friendSearchInput" placeholder="username"><button class="btn gold" onclick="window.SGFriends.send('${scope}')">إرسال</button></div></div><div class="card"><h3>👥 القائمة</h3><div class="grid">${list.map(f=>{const on=isOnline(f);return`<div class="item"><b>${esc(f.playerName||f.username)}</b><small>${on?'🟢 متصل':'⚫ غير متصل'}</small><button class="btn cyan full" ${on?'':'disabled'} onclick="window.SGFriends.summon('${esc(f.username)}','${scope}')">دعوة للوبي</button></div>`}).join('')}</div></div>`;
};

window.SGFriends={
  async send(scope){
    const q=document.getElementById('friendSearchInput').value.trim().toLowerCase();
    const f=await window.sgCloud?.searchCloudUser?.(q);
    if(!f||!isOnline(f))return window.note?.('غير موجود أو غير متصل');
    window.st.outgoingFriendRequests.push({...f,scope});
    await window.sgCloud?.pushIncomingRequestToTarget?.(f.uid,scope);
    persist();window.note?.('تم الإرسال');
  },
  summon(u,scope){
    const arr=scope==='college'?(window.st.collegeFriends||[]):(window.st.generalFriends||[]);
    const f=arr.find(x=>x.username===u);
    if(!f||!isOnline(f))return;
    window.st.companionFriend={...f,isOnline:true,lastSeen:Date.now()};
    window.syncCompanionInLobby?.();persist();window.closePanel?.();
  }
};
})();
