'use strict';
// Load after app.js and term-rules.js. Uses data/course-extras.json.
(function(){
 let extras={courses:{}};
 const originalRenderDetail=renderDetail, originalRenderPlan=renderPlan, originalAudit=audit, originalPrereq=prereq;
 const extra=code=>extras.courses?.[code]||{};
 const isFull=code=>extra(code).duration==='full-year';
 const partCredits=code=>{const c=by[code];return isFull(code)?Number(c.credits)/2:Number(c.credits)};
 const pair=i=>i%2===0&&i+1<8?i+1:-1;
 const termAllowed=(code,i)=>!window.GESTermRules||window.GESTermRules.check(code,i).allowed;
 function withSplit(fn){const saved=[];for(const c of courses){if(isFull(c.code)){saved.push([c,c.credits]);c.credits=Number(c.credits)/2}}try{return fn()}finally{saved.forEach(([c,n])=>c.credits=n)}}
 function fullValid(code,i){if(pair(i)<0)return 'Full-year courses must start in Fall.';if(!termAllowed(code,i)||!termAllowed(code,i+1))return 'Course is not offered during the selected Fall/Winter sequence.';if(plan.flat().includes(code))return 'Course is already in your plan.';const c=by[code];if(prereq(c,i)==='bad')return 'Prerequisites are not met before Fall.';for(const t of [i,i+1])if(plan[t].reduce((n,k)=>n+partCredits(k),0)+partCredits(code)>2.5)return 'Fall or Winter would exceed 2.5 credits.';return null}
 renderPlan=function(){withSplit(()=>originalRenderPlan());const cells=document.querySelectorAll('#terms .term');cells.forEach((cell,i)=>{if(!cell)return;for(const code of plan[i])if(isFull(code)){const lines=[...cell.querySelectorAll('.courseLine')];const index=plan[i].indexOf(code);const line=lines[index];if(!line)continue;const label=document.createElement('strong');label.textContent=i%2?'Full-year course · Winter (Part 2 of 2)':'Full-year course · Fall (Part 1 of 2)';line.append(label);const remove=[...line.querySelectorAll('button')].find(b=>b.textContent==='Remove');if(remove)remove.addEventListener('click',e=>{e.stopImmediatePropagation();plan.forEach((a,j)=>plan[j]=a.filter(k=>k!==code));renderPlan();renderDetail()},true)}})};
 renderDetail=function(){originalRenderDetail();const code=selected,c=by[code],host=document.getElementById('detail');if(!c||!host)return;const info=extra(code);if(info.image){const img=document.createElement('img');img.src='images/courses/'+encodeURIComponent(info.image);img.alt=info.imageAlt||('Course image for '+code);img.loading='lazy';img.style.cssText='display:block;max-width:100%;max-height:260px;object-fit:contain;border-radius:8px;margin:12px 0';img.onerror=()=>img.remove();host.insertBefore(img,host.children[2]||null)}
 if(!isFull(code))return;
 const note=document.createElement('p');note.textContent='Full-year course: Fall and Winter together. '+c.credits+' total credits, split equally between semesters.';note.className='hint';host.prepend(note);
 const sel=[...host.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.textContent.includes('Year 1 Fall'))),button=[...host.querySelectorAll('button')].find(b=>b.textContent.trim()==='Add course');if(!sel||!button)return;
 const clean=button.cloneNode(true);button.replaceWith(clean);
 const update=()=>{const i=Number(sel.value);clean.disabled=Boolean(fullValid(code,i));note.textContent='Full-year course: Fall + Winter. '+c.credits+' total credits ('+(c.credits/2).toFixed(2)+' each term). '+(fullValid(code,i)||'Both semesters available.')};sel.addEventListener('change',update);clean.addEventListener('click',e=>{e.stopImmediatePropagation();const i=Number(sel.value),err=fullValid(code,i);if(err){alert(err);return}plan[i].push(code);plan[i+1].push(code);renderPlan();renderDetail()},true);update();
 };
 // A full-year continuation does not independently re-check entry prerequisites.
 prereq=function(c,i){if(isFull(c.code)&&i%2===1&&plan[i-1]?.includes(c.code)&&plan[i]?.includes(c.code))return originalPrereq(c,i-1);return originalPrereq(c,i)};
 function pairIssues(){const issues=[];for(const code of Object.keys(extras.courses||{})){const occurrences=[];plan.forEach((arr,i)=>{if(arr.includes(code))occurrences.push(i)});if(!occurrences.length)continue;if(isFull(code)){if(occurrences.length!==2||occurrences[0]%2!==0||occurrences[1]!==occurrences[0]+1)issues.push(code+' has an incomplete or invalid Fall/Winter pair');}else if(occurrences.length>1)issues.push(code+' is duplicated after a duration change');}return issues}
 audit=function(){originalAudit();const issues=pairIssues();if(issues.length){const box=el('div',undefined,'auditItem');box.append(el('strong','Full-year scheduling conflicts'),el('p',issues.join('; '),'bad'));document.getElementById('audit').prepend(box)}};
 generateExample=function(){
   if(plan.flat().length&&!confirm('Replace your current plan with a suggested four-year example?'))return;
   const prog=programs.find(p=>p.id===document.getElementById('degree').value);if(!prog)return;
   const name=(prog.name||'').toLowerCase(),id=(prog.id||'').toLowerCase();
   const matches=tag=>tag==='BSc'?(/bsc|bachelor of science/.test(name+' '+id)):tag==='BA Geography'?(/geography/.test(name+' '+id)&&/\bba\b|arts/.test(name+' '+id)):name.includes(tag.toLowerCase());
   const base=templates.coreByProgram?.[prog.id]||[];
   const suggestions=paths[document.getElementById('path').value]||[];
   const preferred=Object.keys(extras.courses||{}).filter(code=>isFull(code)&&by[code]&&extra(code).suggestedPrograms?.some(matches));
   const next=Array.from({length:8},()=>[]),unplaced=[];
   const load=i=>next[i].reduce((n,k)=>n+partCredits(k),0);
   const earlier=x=>next.some((arr,j)=>j<current&&arr.includes(x));let current=0;
   const ruleOK=x=>!x||(typeof x==='string'?earlier(x):Array.isArray(x)?x.every(ruleOK):typeof x==='object'&&(!x.all||x.all.every(ruleOK))&&(!x.any||x.any.some(ruleOK)));
   const fits=(code,i)=>{const c=by[code];current=i;return termAllowed(code,i)&&load(i)+partCredits(code)<=2.5&&(c.prerequisiteStatus!=='verified'||ruleOK(c.prerequisites))};
   // Reserve recommended full-year courses before optional electives.
   for(const code of preferred){let done=false;for(const i of [6,4,2,0]){if(fits(code,i)&&termAllowed(code,i+1)&&load(i+1)+partCredits(code)<=2.5){next[i].push(code);next[i+1].push(code);done=true;break}}if(!done)unplaced.push(code+' (preferred full-year course)')}
   const unique=[...new Set([...base,...suggestions])].filter(code=>by[code]&&!preferred.includes(code));
   const priority=code=>{if(['ES110','GG101','GG102','GL101','GL102','MA100','MA101','CP102','CP104','DATA100','BI111','CH110','CH111','ENVX120'].includes(code))return 0;if(['GESC251','GESC254','GESC258','GESC290','GG260','GG270','GG281','GG282','ES296','ES297','ENVX240'].includes(code))return 2;if(['GG369','GESC399','ES392','ENVX340'].includes(code))return 4;return Number((code.match(/\d/)||['3'])[0])>=4?6:4};
   for(const code of unique.sort((a,b)=>priority(a)-priority(b))){let done=false;for(let i=priority(code);i<8;i++){if(isFull(code)){if(i%2||i+1>=8||!fits(code,i)||!termAllowed(code,i+1)||load(i+1)+partCredits(code)>2.5)continue;next[i].push(code);next[i+1].push(code);done=true;break}if(fits(code,i)){next[i].push(code);done=true;break}}if(!done)unplaced.push(code)}
   plan=next;renderPlan();renderDetail();const msg=preferred.length?'Preferred full-year suggestions considered: '+preferred.join(', ')+'. ':'No preferred full-year courses configured for this program. ';document.getElementById('totals').append(el('p',msg+(unplaced.length?'Not placed: '+unplaced.join(', '):'All selected suggestions placed.')+' Verify official offerings and unreviewed prerequisites.','hint'));
 };
 // Avoid stale functions captured by initSelectors: handlers resolve global functions at click time.
 fetch('data/course-extras.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(x=>{extras=x;renderDetail();renderPlan()}).catch(e=>console.warn('Course extras unavailable:',e.message));
})();
