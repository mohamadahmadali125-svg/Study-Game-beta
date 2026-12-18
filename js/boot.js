(()=>{
'use strict';

window.SG_FIREBASE_CONFIG = {
  apiKey: "AIzaSyA9CA6D2mf2vO67a4tC3Mjv4drveULzo6c",
  authDomain: "study-gaming.firebaseapp.com",
  projectId: "study-gaming",
  storageBucket: "study-gaming.firebasestorage.app",
  messagingSenderId: "343300127817",
  appId: "1:343300127817:web:c02280b293b97318d15398",
  measurementId: "G-CG8CTLXL79"
};

const MODULES = [
  './js/character-3d.js',
  './js/colleges.js',
  './js/maps.js',
  './js/season-pass.js',
  './js/core.js',
  './js/inventory-upgrades.js',
  './js/shop-crates.js',
  './js/friends.js',
  './js/battle.js',
  './js/lecture-studio.js',
  './js/cloud.js'
];

function loadScript(src){
  return new Promise((resolve, reject)=>{
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = resolve;
    s.onerror = ()=>reject(new Error('تعذر تحميل الملف: ' + src));
    document.body.appendChild(s);
  });
}

(async function boot(){
  for (const src of MODULES) {
    await loadScript(src);
  }
  if (typeof window.syncCollegeMapsToGame === 'function') window.syncCollegeMapsToGame();
  if (typeof window.render === 'function') window.render();
})().catch(err=>{
  console.error(err);
  if (typeof window.note === 'function') window.note('حدث خطأ أثناء تحميل وحدات التطبيق');
});
})();
