(()=>{
'use strict';
const {esc,persistAll}=window.SGCore;
const STAGE_LABELS={university:'جامعي',primary:'ابتدائي',preparatory:'إعدادي',secondary:'ثانوي'};
const COLLEGE_PROFILES={
  'الصيدلة':{div:'general',years:['الفرقة الأولى','الفرقة الثانية','الفرقة الثالثة','الفرقة الرابعة','الفرقة الخامسة'],subjectsByYear:{'الفرقة الأولى':[{subj:'Pharmaceutical Organic Chemistry (نظري)',mins:75,bonus:22},{subj:'Pharmaceutical Analytical Chemistry (نظري)',mins:70,bonus:20},{subj:'Medical Terminology',mins:50,bonus:15}]}},
  'الطب البشري':{div:'general',years:['الفرقة الأولى','الفرقة الثانية','الفرقة الثالثة','الفرقة الرابعة','الفرقة الخامسة','الفرقة السادسة'],subjectsByYear:{'الفرقة الأولى':[{subj:'Human Anatomy (نظري)',mins:85,bonus:26},{subj:'Medical Physiology I',mins:75,bonus:22}]}},
  'الهندسة':{div:'general',years:['الفرقة الإعدادية','الفرقة الأولى','الفرقة الثانية','الفرقة الثالثة','الفرقة الرابعة'],subjectsByYear:{'الفرقة الإعدادية':[{subj:'Engineering Mathematics I',mins:80,bonus:24},{subj:'Engineering Physics',mins:75,bonus:22}]}},
  'صيدلة الأزهر':{div:'azhar',years:['الفرقة الأولى','الفرقة الثانية','الفرقة الثالثة','الفرقة الرابعة','الفرقة الخامسة'],subjectsByYear:{'الفرقة الأولى':[{subj:'Pharmaceutical Organic Chemistry (نظري)',mins:75,bonus:22}]}}
};
const SCHOOL_PROFILES={
  primary:{years:['الصف الأول الابتدائي','الصف الثاني الابتدائي','الصف الثالث الابتدائي','الصف الرابع الابتدائي','الصف الخامس الابتدائي','الصف السادس الابتدائي'],subjectsByDiv:{general:[{subj:'اللغة العربية',mins:50,bonus:15},{subj:'الرياضيات',mins:55,bonus:17}],azhar:[{subj:'القرآن الكريم',mins:50,bonus:16}]}},
  preparatory:{years:['الصف الأول الإعدادي','الصف الثاني الإعدادي','الصف الثالث الإعدادي'],subjectsByDiv:{general:[{subj:'الجبر والإحصاء',mins:65,bonus:20}],azhar:[{subj:'النحو والصرف',mins:65,bonus:20}]}},
  secondary:{years:['الصف الأول الثانوي','الصف الثاني الثانوي','الصف الثالث الثانوي'],subjectsByDiv:{general:[{subj:'الفيزياء',mins:75,bonus:22}],azhar:[{subj:'التفسير والحديث',mins:80,bonus:24}]}}
};
let maps=[];
const getCollegesByDivision=div=>Object.entries(COLLEGE_PROFILES).filter(([,c])=>c.div===div).map(([k])=>k);
const getYearsForSelection=(stage,div,col)=>stage==='university'?(COLLEGE_PROFILES[col]||COLLEGE_PROFILES['الصيدلة']).years.slice():(SCHOOL_PROFILES[stage]||SCHOOL_PROFILES.primary).years.slice();
function buildMaps(stage,div,col,yr){
  if(stage==='university'){const p=COLLEGE_PROFILES[col]||COLLEGE_PROFILES['الصيدلة'];const y=p.years.includes(yr)?yr:p.years[0];return(p.subjectsByYear[y]||Object.values(p.subjectsByYear)[0]).map(x=>({name:`${x.subj} (${y})`,...x}))}
  const p=SCHOOL_PROFILES[stage]||SCHOOL_PROFILES.primary;const y=p.years.includes(yr)?yr:p.years[0];const list=p.subjectsByDiv[div==='azhar'?'azhar':'general'];return list.map(x=>({name:`${x.subj} (${y})`,...x}));
}
window.syncCollegeMapsToGame=()=>{
  const s=window.st;
  maps=buildMaps(s.educationStage,s.collegeDivision,s.collegeName,s.academicYear);
  if((s.map||0)>=maps.length)s.map=0;
  if(typeof window.render==='function')window.render();
};
window.onStageChanged=(prefix,presetCol,presetYear)=>{
  const stEl=document.getElementById(prefix+'Stage'),divEl=document.getElementById(prefix+'Division'),wrap=document.getElementById(prefix+'CollegeWrap');
  if(!stEl||!divEl)return;
  divEl.innerHTML='<option value="general">عام</option><option value="azhar">أزهر</option>';
  if(wrap)wrap.style.display=stEl.value==='university'?'block':'none';
  const colEl=document.getElementById(prefix+'College');
  if(colEl&&stEl.value==='university'){const cols=getCollegesByDivision('general');const ch=presetCol&&cols.includes(presetCol)?presetCol:cols[0];colEl.innerHTML=cols.map(c=>`<option value="${c}" ${c===ch?'selected':''}>${c}</option>`).join('')}
  window.onDivisionChanged(prefix,presetYear);
};
window.onDivisionChanged=(prefix,presetYear)=>{
  const stEl=document.getElementById(prefix+'Stage'),divEl=document.getElementById(prefix+'Division'),colEl=document.getElementById(prefix+'College'),yrEl=document.getElementById(prefix+'Year');
  if(!stEl||!divEl||!yrEl)return;
  if(stEl.value==='university'&&colEl){const cols=getCollegesByDivision(divEl.value);if(!cols.includes(colEl.value))colEl.innerHTML=cols.map(c=>`<option value="${c}">${c}</option>`).join('')}
  const yrs=getYearsForSelection(stEl.value,divEl.value,colEl?.value);
  const ch=presetYear&&yrs.includes(presetYear)?presetYear:yrs[0];
  yrEl.innerHTML=yrs.map(y=>`<option value="${y}" ${y===ch?'selected':''}>${y}</option>`).join('');
};
window.onCollegeChanged=(p,y)=>window.onDivisionChanged(p,y);
window.SGCollegesMaps={
  STAGE_LABELS,getCollegesByDivision,getYearsForSelection,getMaps:()=>maps.length?maps:(maps=buildMaps(window.st.educationStage,window.st.collegeDivision,window.st.collegeName,window.st.academicYear)),
  renderProfile(){
    const s=window.st;
    document.getElementById('modalBody').innerHTML=`<div class="card"><h3>👤 الملف الشخصي</h3>
      <input id="profPlayerName" value="${esc(s.playerName)}">
      <select id="profStage" onchange="onStageChanged('prof')"><option value="university" ${s.educationStage==='university'?'selected':''}>جامعي</option><option value="primary" ${s.educationStage==='primary'?'selected':''}>ابتدائي</option><option value="preparatory" ${s.educationStage==='preparatory'?'selected':''}>إعدادي</option><option value="secondary" ${s.educationStage==='secondary'?'selected':''}>ثانوي</option></select>
      <select id="profDivision" onchange="onDivisionChanged('prof')"></select>
      <div id="profCollegeWrap"><select id="profCollege" onchange="onCollegeChanged('prof')"></select></div>
      <select id="profYear"></select>
      <button class="btn gold full" onclick="window.SGCollegesMaps.saveProfile()">💾 حفظ</button></div>`;
    window.onStageChanged('prof',s.collegeName,s.academicYear);
  },
  saveProfile(){
    const s=window.st;
    s.playerName=document.getElementById('profPlayerName').value.trim()||s.playerName;
    s.educationStage=document.getElementById('profStage').value;
    s.collegeDivision=document.getElementById('profDivision').value;
    s.collegeName=s.educationStage==='university'?document.getElementById('profCollege').value:(s.collegeDivision==='azhar'?'أزهر':'عام');
    s.academicYear=document.getElementById('profYear').value;
    window.syncCollegeMapsToGame();persistAll(true);window.note('تم الحفظ');this.renderProfile();
  }
};
})();
