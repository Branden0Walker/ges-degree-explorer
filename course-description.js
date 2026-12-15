/* Additive course inspector enhancement: source + editable departmental description. */
(()=>{'use strict';
let descriptions={};const byId=id=>document.getElementById(id);
async function load(){try{const r=await fetch('data/course-descriptions.json',{cache:'no-cache'});if(r.ok){const d=await r.json();descriptions=d.courses||{}}}catch(e){console.warn('Course descriptions unavailable',e)}}
function show(){const detail=byId('detail');if(!detail)return;const heading=detail.querySelector('h3');const code=heading?.textContent.match(/\b(?:GG|GESC|ES|CLIM|GL|BI|CH|MA|CP|DATA)\d{2,4}\b/)?.[0];if(!code)return;detail.querySelector('#officialCourseDescription')?.remove();const record=descriptions[code];if(!record)return;
const box=document.createElement('section');box.id='officialCourseDescription';box.style.cssText='border:1px solid #d8d2df;border-radius:8px;padding:12px;margin:12px 0;background:rgba(255,255,255,.93)';const title=document.createElement('h4');title.textContent=record.override?.trim()?'Departmental course description':'Official calendar course description';box.append(title);
const p=document.createElement('p');p.style.whiteSpace='pre-line';p.textContent=record.override?.trim()||record.officialDescription||'Description not yet imported';box.append(p);
const source=document.createElement('p');source.className='hint';source.textContent=(record.override?.trim()?'Department-authored text; official calendar remains authoritative. ':'')+'Calendar: '+(record.calendarYear||'not recorded')+(record.verifiedOn?' · Imported '+record.verifiedOn:'');box.append(source);
if(record.calendarUrl){const a=document.createElement('a');a.href=record.calendarUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Read official calendar entry ↗';box.append(a)}
// Hide the old short description paragraph only if its content exactly matches a known catalogue summary.
const old=heading.nextElementSibling; // preserve credit, prerequisites, other inspector sections
const anchor=detail.querySelector('.course-hours')||detail.querySelector('h4');if(anchor)anchor.before(box);else detail.append(box);
}
function install(){const detail=byId('detail');if(!detail)return;const observer=new MutationObserver(()=>{if(!detail.querySelector('#officialCourseDescription'))show()});observer.observe(detail,{childList:true,subtree:false});show()}
load().then(install);
})();
