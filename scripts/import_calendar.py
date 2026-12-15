#!/usr/bin/env python3
"""Generate REVIEW-ONLY calendar proposals from existing course URLs.
No production files are modified. Run from GitHub Actions.
"""
import json, re, html, datetime, urllib.request, urllib.parse
from pathlib import Path
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parent.parent
courses=json.loads((ROOT/'data/courses.json').read_text(encoding='utf-8'))
output={'calendarYear':'2026/27','generatedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'proposals':{},'errors':{}}

def extract(page, code):
 soup=BeautifulSoup(page,'html.parser')
 # Use heading/section boundaries; avoid guessing from arbitrary paragraph positions.
 heading=next((x for x in soup.find_all(['h1','h2']) if re.search(r'\b'+re.escape(code)+r'\b',x.get_text(' ',strip=True))),None)
 if heading is None: raise ValueError('course heading missing')
 scope=[]
 for node in heading.next_elements:
  if getattr(node,'name',None) in ('h1','h2','h3') and 'Additional Course Information' in node.get_text(' ',strip=True):break
  if getattr(node,'name',None)=='p':
   t=node.get_text(' ',strip=True)
   if t and len(t)>35 and not t.lower().startswith(('hours per week','lecture/discussion')):scope.append(t)
  if len(scope)>8:break
 description='\n\n'.join(dict.fromkeys(scope)).strip()
 if len(description)<40 or len(description)>6000:raise ValueError('description extraction uncertain')
 text=soup.get_text(' ',strip=True)
 hours={}
 for field,pattern in [('lecture',r'Lecture/Discussion:\s*(\d+(?:\.\d+)?)'),('lab',r'Lab:\s*(\d+(?:\.\d+)?)'),('tutorial',r'Tutorial:\s*(\d+(?:\.\d+)?)')]:
  match=re.search(pattern,text,re.I);hours[field]=float(match.group(1)) if match else None
 # Preserve full prerequisite wording. Automatic structured interpretation is deliberately deferred to review.
 additional=soup.find(string=re.compile(r'Additional Course Information',re.I))
 tail=additional.parent.get_text(' ',strip=True) if additional and additional.parent else ''
 # Extract from section text between labels if possible.
 raw=soup.get_text('\n',strip=True)
 prereq=re.search(r'\bPrerequisites?\b\s*\n(.+?)(?=\n(?:Exclusions|Notes|Corequisites|Restrictions|Contact WLU|©)|\Z)',raw,re.I|re.S)
 prereqText=re.sub(r'\s+',' ',prereq.group(1)).strip()[:700] if prereq else ''
 return description,hours,prereqText

for c in courses:
 code=c.get('code','');url=c.get('calendarUrl','')
 if not url.startswith('https://academic-calendar.wlu.ca/course.php?'):
  output['errors'][code]='Missing verified course calendar URL';continue
 try:
  req=urllib.request.Request(url,headers={'User-Agent':'GES-Department-Calendar-Review/1.0'})
  with urllib.request.urlopen(req,timeout=20) as response:page=response.read().decode('utf-8','replace')
  desc,hours,pre=extract(page,code)
  output['proposals'][code]={'officialDescription':desc,'prerequisiteText':pre,'contactHours':hours,'calendarUrl':url,'sourceCalendarYear':'2026/27','reviewRequired':True}
  print('PROPOSED',code)
 except Exception as e:
  output['errors'][code]=str(e);print('REVIEW FAILED',code,e)
path=ROOT/'calendar-proposals.json';path.write_text(json.dumps(output,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print('Proposals:',len(output['proposals']),'Errors:',len(output['errors']))
