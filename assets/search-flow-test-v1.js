(()=>{
 'use strict';
 const form=document.getElementById('search'),scope=document.getElementById('sort-scope'),
  prefecture=document.getElementById('prefecture-filter'),query=document.getElementById('q'),
  sort=document.getElementById('sort-controls');
 if(!form||!scope||!prefecture||!query)return;
 const originalLabel=form.querySelector('label[for="q"]');
 const searchRow=document.getElementById('search-row');
 const emit=(el)=>el.dispatchEvent(new Event('change',{bubbles:true}));
 const make=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el};
 const shell=make('section','guided-search');shell.id='guided-search';
 const intro=make('div','guided-intro');
 const heading=make('h2',null,'何から探しますか？');
 const introTop=make('div','guided-intro-top');
 const restart=make('button','guided-restart','↶ リセット');restart.type='button';
 introTop.append(heading,restart);
 intro.appendChild(introTop);
 const choice=make('div','guided-choices');
 const areaButton=make('button','guided-choice');
 const nameButton=make('button','guided-choice');
 const iconMap='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/></svg>';
 const iconSearch='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>';
 const renderChoice=(button,icon,title,desc)=>{
  const pict=make('span','guided-choice-icon');pict.innerHTML=icon;
  const copy=make('span','guided-choice-copy');
  copy.append(make('strong',null,title),make('small',null,desc));
  const arrow=make('span','guided-choice-arrow','›');arrow.setAttribute('aria-hidden','true');
  button.append(pict,copy,arrow);
 };
 renderChoice(areaButton,iconMap,'対象・地域から探す','例：兵庫県の焼却施設を一覧表示');
 renderChoice(nameButton,iconSearch,'名前から探す','自治体名・施設名を直接入力');
 for(const b of [areaButton,nameButton])b.type='button';
 choice.append(areaButton,nameButton);intro.appendChild(choice);
 const modeBar=make('div','guided-mode-bar');
 const back=make('button','guided-back','← 検索方法を変更');back.type='button';
 const modeTitle=make('strong','guided-mode-title');modeBar.append(back,modeTitle);
 const fields=make('div','guided-fields');
 const putSelect=(select,labelText)=>{
  const field=make('div','guided-field');
  const label=document.querySelector('label[for="'+select.id+'"]');
  if(label){label.textContent=labelText;field.appendChild(label)}
  const reset=select.closest('.filter-reset-field');
  field.appendChild(reset||select);
  fields.appendChild(field);
 };
 putSelect(scope,'対象');putSelect(prefecture,'地域');
 const nameField=make('div','guided-name');
 if(originalLabel){originalLabel.textContent='自治体名・施設名';nameField.appendChild(originalLabel)}
 nameField.appendChild(searchRow);
 query.placeholder='例：姫路市、エコクリーンピアはりま';
 const extraToggle=make('button','guided-extra-toggle');extraToggle.type='button';
 const extra=make('div','guided-extra');
 const submit=make('button','guided-submit-main','検索する');submit.type='submit';
 const submitBar=make('div','guided-submit');
 submitBar.appendChild(submit);
 const resetAll=make('button','guided-reset','条件をクリア');resetAll.type='button';
 submitBar.appendChild(resetAll);
 const status=make('p','guided-status');
 shell.append(intro,modeBar,fields,nameField,extraToggle,extra,submitBar,status);
 form.prepend(shell);
 const hint=document.getElementById('simple-search-hint');if(hint)hint.remove();
 const old=document.getElementById('primary-search-fields');if(old)old.remove();
 let mode=null,advanced=false,hasSearched=false;
 const clearScope=()=>{scope.value='search';prefecture.value='';emit(scope);emit(prefecture)};
 const clearName=()=>{query.value='';query.dispatchEvent(new Event('input',{bubbles:true}))};
 function show(){
  const active=mode!==null;
  document.body.classList.toggle('guided-pick-mode',!active);
  document.body.classList.toggle('guided-before-search',!hasSearched);
  intro.hidden=active;modeBar.hidden=!active;submitBar.hidden=!active;status.hidden=!active;
  fields.hidden=mode!=='area'&&!advanced;
  nameField.hidden=mode!=='name'&&!advanced;
  extraToggle.hidden=!active;
  extra.hidden=!advanced;
  if(!active){return}
  modeTitle.textContent=mode==='area'?'対象・地域から探す':'名前から探す';
  if(submit)submit.textContent=mode==='area'?'一覧を表示':'名前で検索';
  extraToggle.textContent=advanced?'− 追加条件を閉じる':(mode==='area'?'＋ 名称でも絞り込む（任意）':'＋ 対象・地域でも絞り込む（任意）');
  if(mode==='name'){
    fields.hidden=!advanced;
    nameField.hidden=false;
    if(submit)submit.disabled=!query.value.trim();
    status.textContent=advanced?'名称に加えて対象・地域でも絞り込めます。':'名前だけで全国から検索します。';
  }else{
    fields.hidden=false;
    nameField.hidden=!advanced;
    if(submit)submit.disabled=false;
    status.textContent=advanced?'対象・地域・名称を組み合わせて検索できます。':'対象と地域を選んで検索できます。';
  }
 }
 function setMode(next){
  mode=next;advanced=false;hasSearched=false;clearScope();clearName();show();
 }
 areaButton.addEventListener('click',()=>setMode('area'));
 nameButton.addEventListener('click',()=>setMode('name'));
 back.addEventListener('click',()=>{mode=null;advanced=false;hasSearched=false;clearScope();clearName();show()});
 extraToggle.addEventListener('click',()=>{advanced=!advanced;if(!advanced){if(mode==='area')clearName();else clearScope()}show()});
 query.addEventListener('input',show);
 resetAll.addEventListener('click',()=>{clearScope();clearName();advanced=false;hasSearched=false;show()});
 restart.addEventListener('click',()=>{mode=null;advanced=false;hasSearched=false;clearScope();clearName();show()});
 // Existing global reset remains functional and returns to the choice screen.
 document.getElementById('home-button')?.addEventListener('click',()=>{mode=null;advanced=false;hasSearched=false;requestAnimationFrame(show)});
 // Extra filtering is left untouched; existing sorting and filter code still runs on original elements.
 const advance=document.getElementById('advanced-search');
 if(advance)advance.classList.add('guided-advanced');
 // Preserve original form submit handler; block only an invalid name-only submission.
 form.addEventListener('submit',e=>{
  if(mode===null||(mode==='name'&&!query.value.trim())){e.preventDefault();e.stopImmediatePropagation();show();return}
  hasSearched=true;show();
 },true);
 show();
 const box=document.querySelector('main > .box');
 if(box&&box.querySelector('#csv')&&!document.getElementById('data-import-details')){
  const details=make('details','');details.id='data-import-details';
  const sum=make('summary',null,'確認済みデータを読み込む（必要な場合のみ）');
  details.appendChild(sum);
  while(box.firstChild)details.appendChild(box.firstChild);
  box.appendChild(details);box.classList.add('data-import-collapsed');
 }
})();