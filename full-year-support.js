'use strict';
// Load after app.js and term-rules.js. Uses data/course-extras.json.
(function(){
 let extras={courses:{}};
 const originalRenderDetail=renderDetail, originalRenderPlan=renderPlan, originalGenerate=generateExample;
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
 const update=()=>{const i=Number(sel.value);button.disabled=Boolean(fullValid(code,i));note.textContent='Full-year course: Fall + Winter. '+c.credits+' total credits ('+(c.credits/2).toFixed(2)+' each term). '+(fullValid(code,i)||'Both semesters available.')};sel.addEventListener('change',update);button.addEventListener('click',e=>{e.stopImmediatePropagation();const i=Number(sel.value),err=fullValid(code,i);if(err){alert(err);return}plan[i].push(code);plan[i+1].push(code);renderPlan();renderDetail()},true);update();
 };
 generateExample=function(){originalGenerate(); // The existing generator schedules single-semester courses first.
 const program=programs.find(p=>p.id===document.getElementById('degree').value);if(!program)return;
 const name=(program.name||'').toLowerCase();const candidates=Object.keys(extras.courses||{}).filter(code=>isFull(code)&&by[code]&&extra(code).suggestedPrograms?.some(s=>s==='BA Geography'?(/geography/.test(name)&&/ba|arts/.test(name)):name.includes(s.toLowerCase())));
 for(const code of candidates){if(plan.flat().includes(code)){plan.forEach((arr,j)=>plan[j]=arr.filter(k=>k!==code));}const c=by[code];for(const i of [6,4,2,0]){if(pair(i)<0||!termAllowed(code,i)||!termAllowed(code,i+1))continue;const rule=c.prerequisiteStatus==='verified'?c.prerequisites:null;const earlierInPlan=x=>plan.some((arr,j)=>j<i&&arr.includes(x));const ok=x=>!x||(typeof x==='string'?earlierInPlan(x):Array.isArray(x)?x.every(ok):(!x.all||x.all.every(ok))&&(!x.any||x.any.some(ok)));if(rule&&!ok(rule))continue;if([i,i+1].some(t=>plan[t].reduce((n,k)=>n+partCredits(k),0)+partCredits(code)>2.5))continue;plan[i].push(code);plan[i+1].push(code);break;}}
 renderPlan();renderDetail();
 };
 // Avoid stale functions captured by initSelectors: handlers resolve global functions at click time.
 fetch('data/course-extras.json').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(x=>{extras=x;renderDetail();renderPlan()}).catch(e=>console.warn('Course extras unavailable:',e.message));
})();
