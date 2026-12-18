(()=>{
'use strict';

function getMaps(){
  if (window.SGCollegesMaps && typeof window.SGCollegesMaps.getMaps === 'function') {
    return window.SGCollegesMaps.getMaps();
  }
  return [{ name: 'خريطة افتراضية', mins: 60, bonus: 15 }];
}

function getCurrentMap(){
  const list = getMaps();
  const idx = Number(window.st?.map || 0);
  return list[idx] || list[0];
}

function selectMap(index){
  window.st.map = index;
  if (window.SoundFX) window.SoundFX.equip();
  if (typeof window.render === 'function') window.render();
  if (window.SGCore?.persistAll) window.SGCore.persistAll(true);
  if (typeof window.closePanel === 'function') window.closePanel();
  if (typeof window.note === 'function') window.note('تم اختيار الخريطة: ' + getCurrentMap().name);
}

function renderMapsModal(){
  const esc = window.SGCore?.esc || (s=>String(s));
  const list = getMaps();
  const activeIdx = Number(window.st?.map || 0);
  const body = document.getElementById('modalBody');
  if (!body) return;

  body.innerHTML = `
    <div class="card">
      <h3>🗺️ الخرائط المتاحة</h3>
      <div class="grid">
        ${list.map((m, i) => `
          <div class="item ${activeIdx === i ? 'active-item' : ''}">
            <div class="art">🗺️</div>
            <b>${esc(m.name)}</b>
            <small>المدة: ${m.mins} دقيقة</small>
            <button class="btn gold full" onclick="window.SGMaps.select(${i})">اختيار الخريطة</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

window.selectMap = selectMap;
window.SGMaps = { getMaps, getCurrentMap, select: selectMap, render: renderMapsModal };
})();
