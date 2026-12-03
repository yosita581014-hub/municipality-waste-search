(()=>{
 'use strict';
 const result=document.getElementById('result');
 const originalNav=document.getElementById('nav-actions');
 if(!result)return;
 const node=(tag,cls,content)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el};
 function groupName(el){return (el.querySelector('h2')?.textContent||'').replace(/[【】]/g,'').trim()}
 function removeLegacyFacilityGroups(){
   if(!result.querySelector(':scope > .municipality-detail-layout'))return;
   // The original renderer may append its large facility sections after the
   // compact detail UI was mounted; remove any such direct siblings every time.
   for(const group of result.querySelectorAll(':scope > section.group')){
     const name=groupName(group);
     if(group.classList.contains('facility-section')||
        /処理先の焼却施設|自治体が設置する施設|市町村内に所在する施設/.test(name)){
       group.remove();
     }
   }
 }
 function syncDetailOnlyWidgets(){
   const visible=!!result.querySelector(':scope > .municipality-detail-layout');
   document.body.classList.toggle('municipality-detail-active',visible);
   const csv=document.getElementById('csv'),importSection=csv?.closest('.box')||csv?.closest('section');
   const targets=[document.getElementById('search'),document.getElementById('advanced-search'),document.getElementById('active-filter-chips'),document.getElementById('sort-controls'),document.getElementById('search-candidates'),document.getElementById('search-feedback'),document.getElementById('facility-choice'),document.getElementById('related'),importSection,document.getElementById('data-import-details'),...document.querySelectorAll('main > small')];
   for(const el of new Set(targets)){
      if(!el)continue;
      if(visible){if(el.dataset.municipalityHidden!=='1'){el.dataset.municipalityOriginalDisplay=el.style.getPropertyValue('display');el.dataset.municipalityOriginalPriority=el.style.getPropertyPriority('display')}el.style.setProperty('display','none','important');el.dataset.municipalityHidden='1'}
      else if(el.dataset.municipalityHidden==='1'){const value=el.dataset.municipalityOriginalDisplay,priority=el.dataset.municipalityOriginalPriority;if(value)el.style.setProperty('display',value,priority);else el.style.removeProperty('display');delete el.dataset.municipalityHidden;delete el.dataset.municipalityOriginalDisplay;delete el.dataset.municipalityOriginalPriority}
   }
 }
 function enhance(){
   if(result.querySelector(':scope > .municipality-detail-layout')){removeLegacyFacilityGroups();syncDetailOnlyWidgets();return;}
   const groups=[...result.querySelectorAll(':scope > section.group')];
   const overview=groups.find(g=>g.classList.contains('overview-section')&&groupName(g).includes('自治体概要'));
   if(!overview){
     syncDetailOnlyWidgets();
     return;
   }
   // Existing municipality renderer has finished; all original source sections stay as DOM nodes.
   const headings=[...result.querySelectorAll(':scope > .title')];
   const title=headings.find(x=>/自治体コード/.test(x.textContent||''))||headings[0];
   const layout=node('section','municipality-detail-layout');
   const top=node('div','municipality-detail-top');
   const eyebrow=node('span','detail-eyebrow','自治体詳細');
   const cityName=node('h2','detail-city-title',(title?.textContent||'自治体情報').replace(/（自治体コード：/,'（コード：'));
   top.append(eyebrow,cityName);
   const nav=node('div','detail-local-nav');
   for(const [id,label] of [['back-button','← 戻る'],['home-button','⌂ トップ']]){
     const original=document.getElementById(id);
     if(!original)continue;
     const button=node('button','detail-nav-btn',label);button.type='button';
     button.addEventListener('click',()=>original.click());
     const sync=()=>{button.disabled=original.disabled;button.setAttribute('aria-disabled',String(original.disabled))};
     sync();nav.append(button);
   }
   top.append(nav);
   const tabs=node('div','municipal-detail-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','自治体詳細の表示切替');
   const panels={facilities:node('div','detail-tab-panel'),data:node('div','detail-tab-panel'),sources:node('div','detail-tab-panel')};
   const labels={facilities:'焼却施設',data:'自治体データ',sources:'出典'};
   const buttons={};
   function selectTab(key){
      for(const k of Object.keys(panels)){panels[k].hidden=k!==key;buttons[k].setAttribute('aria-selected',String(k===key))}
   }
   for(const key of Object.keys(panels)){
     const b=node('button','detail-tab',labels[key]);b.type='button';b.setAttribute('role','tab');buttons[key]=b;
     b.addEventListener('click',()=>selectTab(key));tabs.append(b);
     panels[key].setAttribute('role','tabpanel');
   }
   const unique=node('div','detail-facility-list');
   const roles=new Map();
   const originals=new Map();
   const facilityGroups=groups.filter(g=>/処理先の焼却施設|自治体が設置する施設|市町村内に所在する施設/.test(groupName(g)));
   const roleLabels={'処理先の焼却施設':'処理先確認済み','自治体が設置する施設':'自治体が設置','市町村内に所在する施設':'市内所在'};
   for(const g of facilityGroups){
     const name=groupName(g);
     const role=Object.entries(roleLabels).find(([key])=>name.includes(key))?.[1]||name;
     for(const card of g.querySelectorAll('.facility-card')){
       const key=card.querySelector('.facility-card-heading span')?.textContent?.replace(/[↗→]/g,'').trim();
       if(!key)continue;
       if(!originals.has(key))originals.set(key,card);
       if(!roles.has(key))roles.set(key,[]);
       if(!roles.get(key).includes(role))roles.get(key).push(role);
     }
     // Preserve original card event handlers for the compact summary links,
     // but detach the old full-size duplicate group from the visible page.
     g.remove();
   }
   const facilityTitle=node('h3','detail-panel-title','焼却施設');
   panels.facilities.append(facilityTitle);
   if(originals.size){
     for(const [name,original] of originals){
       const row=node('button','detail-facility-item');
       row.type='button';
       const nameEl=node('strong','detail-facility-name',name);
       const rel=node('div','detail-facility-roles');
       for(const role of roles.get(name)||[]){const chip=node('span','detail-relation-chip',role);rel.append(chip)}
       const highlights=node('div','detail-facility-stats');
       const fields=[...original.querySelectorAll('.metric')].slice(0,4);
       for(const field of fields){
         const label=field.querySelector('.metric-label')?.textContent;
         const value=field.querySelector('.metric-value')?.textContent;
         if(label&&value)highlights.append(node('span',null,label+'：'+value));
       }
       const arrow=node('span','detail-facility-arrow','詳細を見る ›');
       row.append(nameEl,rel,highlights,arrow);
       row.addEventListener('click',()=>{original.click()});
       unique.append(row);
     }
     panels.facilities.append(unique);
   }else{
     panels.facilities.append(node('p','detail-empty','この自治体に紐づく焼却施設は未確認です。'));
   }
   const note=node('p','detail-relation-note','「処理先」「設置主体」「所在地」は別の関係です。実際の搬入先が未確認の施設は、処理先と断定しません。');
   panels.facilities.append(note);
   // No duplicate "facility relationships" expandable section.
   // The badges on each facility already communicate its confirmed roles.
   // Keep all municipal data and original expanders, but only expose them on demand.
   panels.data.append(node('h3','detail-panel-title','人口・ごみ・年齢などの詳細'));
   const dataGroups=groups.filter(g=>!/自治体概要|処理先の焼却施設|自治体が設置する施設|市町村内に所在する施設|出典/.test(groupName(g)));
   const details=[...result.querySelectorAll(':scope > details.result-details')];
   for(const el of [...dataGroups,...details])panels.data.append(el);
   const src=groups.find(g=>groupName(g).includes('出典'));
   panels.sources.append(node('h3','detail-panel-title','出典・調査年度'));
   if(src)panels.sources.append(src);
   else panels.sources.append(node('p','detail-empty','出典情報は未登録です。'));
   if(title)title.remove();
   const extraHeadings=headings.filter(x=>x!==title);
   for(const x of extraHeadings)panels.data.append(x);
   const overviewWrap=node('div','detail-overview');overviewWrap.append(overview);
   layout.append(top,overviewWrap,tabs,panels.facilities,panels.data,panels.sources);
   result.prepend(layout);
   document.body.classList.add('municipality-detail-active');
   selectTab('facilities');
   removeLegacyFacilityGroups();
   syncDetailOnlyWidgets();
 }
 let pending=false;
 const watcher=new MutationObserver(()=>{
   if(pending)return;
   pending=true;
   queueMicrotask(()=>{pending=false;enhance()});
 });
 watcher.observe(result,{childList:true,subtree:false});
 enhance();
})();