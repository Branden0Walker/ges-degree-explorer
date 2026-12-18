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
   const label=((prog.name||'')+' '+(prog.id||'')).toLowerCase();
   const matches=tag=>tag==='BSc'?(/bsc|bachelor of science/.test(label)):tag==='BA Geography'?(/geography/.test(label)&&/\bba\b|arts/.test(label)):label.includes(tag.toLowerCase());
   const preferred=Object.keys(extras.courses||{}).filter(code=>isFull(code)&&by[code]&&extra(code).suggestedPrograms?.some(matches));
   const base=templates.coreByProgram?.[prog.id]||[],suggestions=paths[document.getElementById('path').value]||[];
   // Keep each course in its nominal academic year or later, never earlier.
   // Administrators can explicitly override a course's earliest year in course-extras.json.
   const earliest=code=>{
     const override=Number(extra(code).earliestYear);
     if(Number.isInteger(override)&&override>=1&&override<=4)return (override-1)*2;
     const digits=String(code).match(/\d{3,4}/);
     if(!digits)return 0;
     const level=Number(digits[0][0]);
     return level>=1&&level<=4?(level-1)*2:0;
   };
   const next=Array.from({length:8},()=>[]),failures=[],autoAdded=new Set();
   const load=i=>next[i].reduce((n,k)=>n+partCredits(k),0);
   const placed=code=>next.some(arr=>arr.includes(code));
   const firstTerm=code=>next.findIndex(arr=>arr.includes(code));
   const canPlace=(code,i)=>{if(!by[code]||!termAllowed(code,i)||load(i)+partCredits(code)>2.5+1e-8)return false;if(isFull(code)&&(i%2||i+1>=8||!termAllowed(code,i+1)||load(i+1)+partCredits(code)>2.5+1e-8))return false;return true};
   const put=(code,i)=>{next[i].push(code);if(isFull(code))next[i+1].push(code)};
   // All mutations made while placing a target are rolled back together on failure.
   function schedule(code,latest,stack,dependency){
     if(placed(code))return firstTerm(code)<latest;
     if(!by[code])return false;
     if(stack.includes(code))return false; // circular prerequisite
     const c=by[code],branch=[...stack,code];
     // Missing/unverified prerequisite rules cannot safely be inferred.
     const rule=c.prerequisiteStatus==='verified'?c.prerequisites:null;
     const ruleFor=(r,before)=>{
       if(!r)return true;
       if(typeof r==='string')return schedule(r,before,branch,true);
       if(Array.isArray(r))return r.every(x=>ruleFor(x,before));
       if(typeof r!=='object')return false;
       if(Object.keys(r).some(k=>!['all','any'].includes(k)))return false;
       if(r.all&&!r.all.every(x=>ruleFor(x,before)))return false;
       if(r.any?.length){
         let success=false;
         for(const alternative of r.any){
           const snap=next.map(a=>a.slice()),old=new Set(autoAdded);
           if(ruleFor(alternative,before)){success=true;break}
           snap.forEach((a,j)=>next[j]=a);autoAdded.clear();old.forEach(x=>autoAdded.add(x));
         }
         if(!success)return false;
       }
       return true;
     };
     const candidates=[];
     for(let i=latest-1;i>=earliest(code);i--)if(canPlace(code,i))candidates.push(i);
     // For normal courses, prefer early eligible semesters; thesis prefers Year 4.
     if(!isFull(code))candidates.reverse();
     for(const i of candidates){
       const snap=next.map(a=>a.slice()),old=new Set(autoAdded);
       if(ruleFor(rule,i)&&canPlace(code,i)){
         put(code,i);if(dependency)autoAdded.add(code);return true;
       }
       snap.forEach((a,j)=>next[j]=a);autoAdded.clear();old.forEach(x=>autoAdded.add(x));
     }
     return false;
   }
   // Preferred thesis/research courses first, so dependencies get reserved before electives.
   const targets=[...new Set([...preferred,...base,...suggestions])].filter(code=>by[code]);
   for(const code of targets){if(placed(code))continue;if(!schedule(code,8,[],false))failures.push(code)}
   plan=next;renderPlan();renderDetail();
   const summary='Preferred full-year suggestions: '+(preferred.join(', ')||'none')+'. Auto-added prerequisites: '+([...autoAdded].join(', ')||'none')+'. '+(failures.length?'Could not schedule: '+failures.join(', ')+'. ':'')+'Unverified prerequisites and actual future offerings still require review.';
   document.getElementById('totals').append(el('p',summary,'hint'));
 };
 // Avoid stale functions captured by initSelectors: handlers resolve global functions at click time.
 fetch('data/course-extras.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(x=>{extras=x;renderDetail();renderPlan()}).catch(e=>console.warn('Course extras unavailable:',e.message));
})();
