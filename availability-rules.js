/* Shared availability policy. Loaded before app.js. */
window.GESAvailability = (()=>{
 let db={records:[]};
 const ready=fetch('data/course-status.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(x=>{db=x;return db}).catch(e=>{console.warn('Course status unavailable',e);return db});
 function reason(code,academicYear){const r=(db.records||[]).find(x=>x.code===code);if(!r)return null;if(r.status==='inactive')return r.reason||'Course is not currently offered';if(r.status==='not_offered_year'&&r.academicYear===academicYear)return r.reason||'Not offered this academic year';return null}
 function academicYearForTerm(year,term){const start=term==='Fall'?year:year-1;return `${start}-${start+1}`}
 function blocked(code,year,term){return reason(code,academicYearForTerm(year,term))}
 return {ready,reason,blocked,academicYearForTerm};
})();
