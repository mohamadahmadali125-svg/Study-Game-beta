(() => {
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

  function loadScript(src) {
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve({ src, ok: true });
      s.onerror = () => {
        console.error('تعذر تحميل الملف:', src);
        resolve({ src, ok: false });
      };
      document.body.appendChild(s);
    });
  }

  (async function boot() {
    const results = [];
    for (const src of MODULES) {
      results.push(await loadScript(src));
    }

    const failed = results.filter(r => !r.ok).map(r => r.src);
    if (failed.length) {
      console.warn('ملفات لم تُحمّل:', failed);
      if (typeof window.note === 'function') {
        window.note('تعذر تحميل بعض وحدات التطبيق');
      }
    }

    if (typeof window.syncCollegeMapsToGame === 'function') {
      window.syncCollegeMapsToGame();
    }
    if (typeof window.render === 'function') {
      window.render();
    }
  })();
})();
