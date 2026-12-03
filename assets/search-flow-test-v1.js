(()=>{
 'use strict';
 const form=document.getElementById('search');
 const scope=document.getElementById('sort-scope');
 const prefecture=document.getElementById('prefecture-filter');
 const query=document.getElementById('q');
 if(!form||!scope||!prefecture||!query)return;
 const section=document.createElement('div');
 section.id='primary-search-fields';
 section.setAttribute('aria-label','検索条件');
 function putSelect(select,labelText){
  const field=document.createElement('div');field.className='primary-search-field';
  const label=document.querySelector('label[for="'+select.id+'"]');
  if(label){label.textContent=labelText;field.appendChild(label)}
  else {const l=document.createElement('label');l.htmlFor=select.id;l.textContent=labelText;field.appendChild(l)}
  const resetWrap=select.closest('.filter-reset-field');
  field.appendChild(resetWrap&&resetWrap.contains(select)?resetWrap:select);
  section.appendChild(field);
 }
 // Reuse the live filter elements and their handlers; avoid cloning or changing filtering logic.
 putSelect(scope,'① 対象');
 putSelect(prefecture,'② 地域');
 form.insertBefore(section,form.firstChild);
 const queryLabel=form.querySelector('label[for="q"]');
 if(queryLabel)queryLabel.textContent='③ 自治体名・施設名（任意）';
 query.placeholder='例：姫路市、エコクリーンピアはりま';
 const hint=document.createElement('p');hint.id='simple-search-hint';
 hint.textContent='対象と地域を選ぶだけでも絞り込めます。名称の入力は任意です。';
 form.appendChild(hint);
 // Hide only the now-empty old primary filter container; keep all advanced controls intact.
 const old=document.getElementById('sort-controls');
 if(old){const hasControls=!!old.querySelector('select,input,button');if(!hasControls)old.style.display='none';}
 const box=document.querySelector('main > .box');
 if(box&&box.querySelector('#csv')){
  const details=document.createElement('details');details.id='data-import-details';
  const sum=document.createElement('summary');sum.textContent='確認済みデータを読み込む（必要な場合のみ）';
  while(box.firstChild)details.appendChild(box.firstChild);
  box.appendChild(sum);box.appendChild(details);
  // Put the label on the actual collapsible summary, preserving original upload controls.
  details.insertBefore(sum,details.firstChild);
  box.classList.add('data-import-collapsed');
 }
})();