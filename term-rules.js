'use strict';
// Load AFTER app.js. Works with the existing global functions and data.
(function(){
  const originalDetail=renderDetail, originalAudit=audit;
  function termAt(i){return i%2?'Winter':'Fall'}
  function yearAt(i){return 2026+Math.floor(i/2)+(i%2)}
  function rule(code,i){
    const term=termAt(i),year=yearAt(i);
    const status=(window.GESAvailability&&window.GESAvailability.check)?window.GESAvailability.check(code,year,term):null;
    if(status===false || status?.allowed===false)return {allowed:false,reason:'Not currently offered'};
    const records=(offerings.records||[]).filter(r=>r.code===code&&r.year===year&&r.term===term);
    if(records.some(r=>r.status==='not_offered'))return {allowed:false,reason:'Not offered in '+term+' '+year};
    const patterns=offerings.termPatterns||{};
    if(Object.prototype.hasOwnProperty.call(patterns,code)){
      const allowed=patterns[code]||[];
      return {allowed:allowed.includes(term),reason:allowed.includes(term)?'Permitted term pattern':'Listed terms: '+(allowed.join(', ')||'None')};
    }
    return {allowed:true,unknown:true,reason:'Term availability not reviewed'};
  }
  window.GESTermRules={check:rule};
  availability=function(code,i){const r=rule(code,i);if(!r.allowed)return 'not_offered';const rec=(offerings.records||[]).find(x=>x.code===code&&x.year===yearAt(i)&&x.term===termAt(i));return rec?.status||'unknown'};
  offeringOverview=function(code){const terms=offerings.termPatterns?.[code];const text=terms?('Planning terms: '+(terms.length?terms.join(', '):'None')+(offerings.onlineAnyTerm?.includes(code)?' (online: any term)':'')+'. '):'Planning terms: unverified. ';const records=(offerings.records||[]).filter(x=>x.code===code);return text+(records.length?records.map(r=>`${r.term} ${r.year}: ${r.status}`).join(' | '):'No year-specific timetable confirmation.');};
  availBadge=function(code,i){const r=rule(code,i);return pill(!r.allowed?'Not offered in selected term':r.unknown?'Term unverified':'Term permitted',!r.allowed?'bad':r.unknown?'unknown':'ok')};
  renderDetail=function(){originalDetail();const host=document.getElementById('detail');if(!host||!selected)return;const select=[...host.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.textContent.includes('Year 1 Fall')));if(!select)return;const button=[...host.querySelectorAll('button')].find(x=>x.textContent.trim()==='Add course');if(!button)return;
    const warning=document.createElement('p');warning.setAttribute('role','status');warning.style.fontWeight='bold';select.parentElement.insertAdjacentElement('afterend',warning);
    const update=()=>{const r=rule(selected,Number(select.value));warning.textContent=r.allowed?(r.unknown?'Availability unverified; placement is provisional.':''):selected+' is not offered during the selected term ('+termName(Number(select.value))+'). '+r.reason+'.';button.disabled=!r.allowed;};
    select.addEventListener('change',update);button.addEventListener('click',e=>{const i=Number(select.value),c=by[selected],load=plan[i].reduce((s,k)=>s+by[k].credits,0);if(!rule(selected,i).allowed||load+c.credits>2.5||prereq(c,i)==='bad'){e.stopImmediatePropagation();alert(!rule(selected,i).allowed?selected+' is not offered during the selected term ('+termName(i)+').':load+c.credits>2.5?'This semester would exceed 2.5 credits.':'Verified prerequisites are not satisfied for this semester.');}},true);update();
  };
  generateExample=function(){if(plan.flat().length&&!confirm('Replace your current plan with a suggested four-year example?'))return;
    const prog=programs.find(p=>p.id===document.getElementById('degree').value);const base=templates.coreByProgram?.[prog.id]||[];const suggestions=paths[document.getElementById('path').value]||[];const unique=[...new Set([...base,...suggestions])].filter(code=>by[code]);const next=Array.from({length:8},()=>[]),unplaced=[];
    const priority=code=>{if(['ES110','GG101','GG102','GL101','GL102','MA100','MA101','CP102','CP104','DATA100','BI111','CH110','CH111','ENVX120'].includes(code))return 0;if(['GESC251','GESC254','GESC258','GESC290','GG260','GG270','GG281','GG282','ES296','ES297','ENVX240'].includes(code))return 2;if(['GG369','GESC399','ES392','ENVX340'].includes(code))return 4;return Number((code.match(/\d/)||['3'])[0])>=4?6:4};
    const ruleOK=(x,i)=>!x||(typeof x==='string'?next.some((arr,j)=>j<i&&arr.includes(x)):Array.isArray(x)?x.every(y=>ruleOK(y,i)):typeof x==='object'&&(!x.all||x.all.every(y=>ruleOK(y,i)))&&(!x.any||x.any.some(y=>ruleOK(y,i))));
    for(const code of unique.sort((a,b)=>priority(a)-priority(b))){const c=by[code];let placed=false;for(let i=priority(code);i<8;i++){if(!rule(code,i).allowed)continue;if(next[i].reduce((s,k)=>s+by[k].credits,0)+c.credits>2.5)continue;if(c.prerequisiteStatus==='verified'&&!ruleOK(c.prerequisites,i))continue;next[i].push(code);placed=true;break;}if(!placed)unplaced.push(code);}
    plan=next;renderPlan();renderDetail();document.getElementById('totals').append(el('p','Example only. Unverified offerings require confirmation. '+(unplaced.length?'Could not place: '+unplaced.join(', '):'All suggested courses placed.'),'hint'));
  };
  audit=function(){originalAudit();const invalid=[];plan.forEach((arr,i)=>arr.forEach(code=>{if(!rule(code,i).allowed)invalid.push(code+' in '+termName(i))}));if(invalid.length){const box=el('div',undefined,'auditItem');box.append(el('strong','Term restrictions: '+invalid.length+' conflict(s)'),el('p',invalid.join('; '),'bad'));document.getElementById('audit').prepend(box)}};
})();
