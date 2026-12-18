(()=>{
'use strict';
let subjIdx=0,lecNum=1;
const esc=s=>window.SGCore?.esc?window.SGCore.esc(s):String(s??'');
const storage=window.SGCore?.storage;
const key=()=>`sg_lec_${window.st.collegeName}_${lecNum}`;

window.openLectureStudio=()=>{document.getElementById('modal').classList.add('open');document.getElementById('modalTitle').textContent='📖 استوديو شرح المحاضرات';render()};
function render(){
  const maps=window.SGMaps?.getMaps?window.SGMaps.getMaps():window.SGCollegesMaps.getMaps();
  const cur=maps[subjIdx]||maps[0];
  let saved=null;try{saved=JSON.parse(storage?.get(key())||'null')}catch(_e){}
  document.getElementById('modalBody').innerHTML=`<div class="card"><h3>المادة: ${esc(cur.name)} • محاضرة ${lecNum}</h3>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${[1,2,3,4,5,6].map(n=>`<button class="btn ${n===lecNum?'gold':''}" onclick="window.SGLecture.setNum(${n})">محاضرة ${n}</button>`).join('')}</div>
    <textarea id="lecManualText" rows="4" placeholder="الصق نص المحاضرة هنا (افصل الصفحات بـ ===)"></textarea>
    <button class="btn cyan full" onclick="window.SGLecture.saveLocal()">💾 حفظ وتجهيز الشرح</button>
    ${saved?.pages?.length?`<div class="lec-page-box">${saved.pages.map((p,i)=>`<div class="lec-sec"><div class="lec-sec-title">صفحة ${i+1}</div><div>${esc(p)}</div></div>`).join('')}</div>`:''}</div>`;
}
window.SGLecture={
  setNum(n){lecNum=n;render()},
  saveLocal(){const raw=document.getElementById('lecManualText').value.trim();if(!raw)return;const pages=raw.split(/\n={3,}\n/).map(s=>s.trim()).filter(Boolean);storage?.set(key(),JSON.stringify({pages}));window.note?.('تم الحفظ');render()}
};
})();
