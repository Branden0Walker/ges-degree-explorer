/* Public theme loader. No credentials, storage, or network beyond same-origin site-config.json. */
(()=>{'use strict';
const properties={primary:'--ges-primary',secondary:'--ges-secondary',accent:'--ges-accent',background:'--ges-bg',card:'--ges-card',text:'--ges-text',muted:'--ges-muted',border:'--ges-border'};
const defaults={primary:'#55008C',secondary:'#3B6B59',accent:'#E4B645',background:'#F6F4F9',card:'#FFFFFF',text:'#24313C',muted:'#52606D',border:'#D8D2DF'};
const valid=v=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);
function apply(config){const t=config?.theme||{};for(const [key,cssVar] of Object.entries(properties)){const v=valid(t[key])?t[key]:defaults[key];document.documentElement.style.setProperty(cssVar,v)}
const title=document.querySelector('header h1');const subtitle=document.querySelector('header .subtitle');
if(title&&typeof config.siteTitle==='string'&&config.siteTitle.trim())title.textContent=config.siteTitle.slice(0,120);
if(subtitle&&typeof config.subtitle==='string')subtitle.textContent=config.subtitle.slice(0,240);
}
window.GESTheme={apply,defaults,properties};
fetch('data/site-config.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Config HTTP '+r.status);return r.json()}).then(apply).catch(err=>{console.warn('Theme config unavailable; using default Laurier purple.',err);apply({theme:defaults})});
})();
