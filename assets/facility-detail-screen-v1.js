(()=>{
'use strict';
const result=document.getElementById('result');
if(!result)return;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e};
const formatter=new Intl.NumberFormat('ja-JP',{maximumFractionDigits:2});
const val=(x,unit='')=>x!==undefined&&x!==null&&String(x).trim()!==''?(Number.isFinite(Number(x))?formatter.format(Number(x)):String(x))+(unit?' '+unit:''):'未確認';
function groupTitle(el){return el.querySelector('h2')?.textContent?.replace(/[【】]/g,'').trim()||''}
function addItem(parent,label,value){
 const item=make('div','fd-field');item.append(make('span','fd-field-label',label),make('strong','fd-field-value',value||'未確認'));parent.append(item);
}
function addMetrics(parent,facility){
 const m=make('div','fd-metrics');
 for(const [label,value] of [
  ['処理能力',val(facility.capacity_tpd,'t/日')],
  ['炉数',val(facility.furnace_count,'炉')],
  ['稼働開始',facility.operation_start||'未確認'],
  ['発電出力',val(facility.power_kw,'kW')]
 ])addItem(m,label,value);
 parent.append(m);
}
function accordion(panel,group,caption){
 if(!group)return;
 const wrapper=make('details','fd-accordion');
 wrapper.append(make('summary',null,caption),group);
 group.classList.add('fd-original-group');
 panel.append(wrapper);
}
function cleanState(){
 document.body.classList.toggle('facility-detail-active',!!result.querySelector(':scope > .facility-detail-screen'));
}
window.renderDedicatedFacility=({facility,parent,onParent,onBack,onTop})=>{
 const original=[...result.querySelectorAll('.group')];
 const sections={};
 for(const g of original){const name=groupTitle(g);
  if(name.includes('施設の基本情報'))sections.basic=g;
  else if(name.includes('処理対象'))sections.specs=g;
  else if(name.includes('沿革・工事履歴'))sections.history=g;
  else if(name.includes('新設・更新・改修工事'))sections.renovations=g;
  else if(name.includes('出典'))sections.sources=g;
 }
 // Keep existing original details intact in collapsible panels, never duplicate the old full summary.
 const screen=make('section','facility-detail-screen');
 const top=make('header','fd-header');
 const breadcrumb=make('div','fd-breadcrumb');
 const parentLabel=parent?(parent.prefecture+parent.municipality):'施設検索';
 const parentButton=make('button','fd-breadcrumb-link',parentLabel);
 parentButton.type='button';parentButton.addEventListener('click',parent?onParent:onBack);
 breadcrumb.append(parentButton,make('span',null,'›'),make('span',null,'施設詳細'));
 top.append(breadcrumb,make('div','fd-eyebrow','焼却施設詳細'),make('h2','fd-title',facility.name));
 if(facility.address)top.append(make('p','fd-address',facility.address));
 const buttons=make('div','fd-header-actions');
 const back=make('button','fd-back',parent?'← '+parent.municipality+'へ戻る':'← 検索結果へ戻る');back.type='button';back.addEventListener('click',parent?onParent:onBack);
 const home=make('button','fd-home','⌂ トップ');home.type='button';home.addEventListener('click',onTop);
 buttons.append(back,home);top.append(buttons);screen.append(top);
 const metricPanel=make('section','fd-overview');
 metricPanel.append(make('h3',null,'施設概要'));
 addMetrics(metricPanel,facility);
 const mini=make('div','fd-summary-lines');
 for(const [key,value] of [
  ['処理方式',facility.process||'未確認'],
  ['炉形式',facility.furnace_type||'未確認'],
  ['施工・プラント納入',facility.builder||(facility.builder_candidate?facility.builder_candidate+'（要確認）':'未確認')],
  ['運営・維持管理',facility.operator||'未確認']
 ])addItem(mini,key,value);
 metricPanel.append(mini);
 if(facility.status)metricPanel.append(make('p','fd-status','現況：'+facility.status));
 screen.append(metricPanel);
 const tabNav=make('div','fd-tabs');tabNav.setAttribute('role','tablist');tabNav.setAttribute('aria-label','施設詳細情報');
 const keys=[['facility','設備・運営'],['history','沿革・工事'],['sources','出典']];
 const panelNodes={};const buttonsMap={};
 const panels=make('div','fd-panels');
 function choose(key){
  for(const [k] of keys){
   const active=k===key;buttonsMap[k].setAttribute('aria-selected',String(active));panelNodes[k].hidden=!active;
  }
 }
 for(const [key,label] of keys){
  const b=make('button','fd-tab',label);b.type='button';b.setAttribute('role','tab');b.addEventListener('click',()=>choose(key));
  tabNav.append(b);buttonsMap[key]=b;
  const panel=make('section','fd-panel');panel.setAttribute('role','tabpanel');panelNodes[key]=panel;panels.append(panel);
 }
 screen.append(tabNav,panels);
 // The previous detail page showed these same values in both a full-size card
 // and its raw information groups. Raw records are now collapsed by default.
 accordion(panelNodes.facility,sections.basic,'所在地・設置主体・運営情報');
 accordion(panelNodes.facility,sections.specs,'処理対象・設備仕様');
 if(!panelNodes.facility.childElementCount)panelNodes.facility.append(make('p','fd-empty','詳細設備情報は未登録です。'));
 accordion(panelNodes.history,sections.history,'沿革・工事履歴');
 accordion(panelNodes.history,sections.renovations,'新設・更新・改修工事の履歴');
 if(facility.originalConstruction){
  const oc=facility.originalConstruction;
  const list=make('div','fd-extra-history');
  list.append(make('h4',null,'当初建設'));
  for(const [label,v] of [['担当',oc.role],['会社',oc.builder||oc.contractor],['備考',oc.note]])if(v)addItem(list,label,v);
  panelNodes.history.prepend(list);
 }
 if(facility.v6_history_note){
   const note=make('div','fd-extra-history');
   note.append(make('h4',null,'沿革・工事履歴'),make('p','fd-history-note',facility.v6_history_note));
   panelNodes.history.append(note);
 }
 if(Array.isArray(facility.renovations)&&facility.renovations.length){
   const details=make('details','fd-accordion');
   details.append(make('summary',null,'改修工事・更新の記録（'+facility.renovations.length+'件）'));
   for(const [index,renovation] of facility.renovations.entries()){
      const entry=make('div','fd-extra-history');
      entry.append(make('h4',null,(index+1)+'．'+(renovation.title||'工事履歴')));
      for(const [label,value] of [['公表・受注',renovation.year],['受注者',renovation.contractor],['工期・納期',renovation.due],['工事内容',renovation.work],['出典',renovation.source]]){
         if(value)addItem(entry,label,value);
      }
      details.append(entry);
   }
   panelNodes.history.append(details);
 }
 if(!panelNodes.history.childElementCount)panelNodes.history.append(make('p','fd-empty','沿革・工事履歴は確認されていません。'));
 accordion(panelNodes.sources,sections.sources,'出典資料・確認内容');
 if(!panelNodes.sources.childElementCount)panelNodes.sources.append(make('p','fd-empty','出典情報は未登録です。'));
 choose('facility');
 result.replaceChildren(screen);
 document.body.classList.add('facility-detail-active');
 // Restores readable breadcrumb on return, rather than leaving the user inside the search form.
 screen.scrollIntoView({block:'start',behavior:'instant'});
};
new MutationObserver(cleanState).observe(result,{childList:true});
cleanState();
})();