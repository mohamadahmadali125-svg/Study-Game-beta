(()=>{
'use strict';
const ADMIN_EMAIL='admin@study-gaming.local';
let auth=null,db=null,ready=false,user=null,hb=null;
const norm=u=>String(u||'').trim().toLowerCase().replace(/[^a-z0-9_.-]/g,'');
const setBadge=(t,ok)=>{const el=document.getElementById('cloudStatusBadge');if(el){el.textContent=t;el.style.color=ok?'#4ade80':'#cbd6e2'}};

async function init(){
  if(!window.firebase||!window.SG_FIREBASE_CONFIG)return setBadge('وضع محلي',false);
  try{
    if(!firebase.apps.length)firebase.initializeApp(window.SG_FIREBASE_CONFIG);
    auth=firebase.auth();db=firebase.firestore();ready=true;setBadge('Firebase ✓',true);
    auth.onAuthStateChanged(async u=>{
      user=u;
      const adminBtn=document.getElementById('adminPanelBtn');
      if(adminBtn)adminBtn.style.display=(u&&u.email===ADMIN_EMAIL)?'inline-block':'none';
      if(u){document.getElementById('loginScreen')?.classList.remove('show');await loadUser(u);hb=setInterval(()=>syncAccountToCloud(),30000)}
      else{clearInterval(hb);document.getElementById('loginScreen')?.classList.add('show')}
    });
  }catch(_e){setBadge('وضع محلي',false)}
}
async function loadUser(u){
  const doc=await db.collection('users').doc(u.uid).get();
  if(doc.exists){const d=doc.data();window.st=window.createFreshPlayerState(d.gameState||d)}
  window.syncCollegeMapsToGame?.();window.render?.();
}
async function syncAccountToCloud(){
  if(!ready||!db||!user||!window.st)return;
  const uname=(user.email||'').split('@')[0];
  await db.collection('users').doc(user.uid).set({username:uname,playerName:window.st.playerName,collegeName:window.st.collegeName,gameState:window.st,isOnline:true,lastSeen:Date.now()},{merge:true});
}
window.sgCloud={
  syncAccountToCloud,
  async cloudLogin(){const u=norm(document.getElementById('authUsername').value),p=document.getElementById('authPassword').value;await auth.signInWithEmailAndPassword(u+'@study-gaming.local',p)},
  async cloudRegister(){const u=norm(document.getElementById('authUsername').value),p=document.getElementById('authPassword').value;await auth.createUserWithEmailAndPassword(u+'@study-gaming.local',p);window.st=window.createFreshPlayerState({playerName:u,educationStage:document.getElementById('regStage').value,collegeDivision:document.getElementById('regDivision').value,collegeName:document.getElementById('regCollege').value,academicYear:document.getElementById('regYear').value});await syncAccountToCloud();window.syncCollegeMapsToGame?.();window.render?.()},
  async cloudLogout(){if(auth&&user)await auth.signOut();document.getElementById('loginScreen')?.classList.add('show')},
  async searchCloudUser(u){const s=await db.collection('users').where('username','==',norm(u)).limit(1).get();return s.empty?null:{uid:s.docs[0].id,...s.docs[0].data()}},
  async pushIncomingRequestToTarget(uid,scope){const uname=(user.email||'').split('@')[0];await db.collection('users').doc(uid).set({incomingFriendRequests:firebase.firestore.FieldValue.arrayUnion({uid:user.uid,username:uname,playerName:window.st.playerName,scope,isOnline:true,lastSeen:Date.now()})},{merge:true})},
  async refreshFriendsOnlineStatus(){},
  async openAdminDashboard(){const s=await db.collection('users').limit(40).get();document.getElementById('modal').classList.add('open');document.getElementById('modalBody').innerHTML=`<div class="grid">${s.docs.map(d=>`<div class="item"><b>${d.data().username||d.id}</b></div>`).join('')}</div>`}
};
init();
})();
