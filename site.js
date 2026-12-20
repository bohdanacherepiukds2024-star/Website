'use strict';
const $=selector=>document.querySelector(selector);
if($('#catalog')){
 const catalog=JSON.parse($('#catalog').textContent);
 const viewer=$('#viewer'),ticket=$('#ticket'),form=$('form'),summary=$('#summary');
 let mode,index,items;
 function show(step=0){
  index=(index+step+items.length)%items.length;
  const [title,paths]=items[index];
  $('#caption').textContent=title;
  $('.images').replaceChildren(...paths.map(path=>{const img=new Image();img.alt=title;img.src=path;return img}));
  $('.controls').hidden=items.length===1;
  $('#counter').textContent=(index+1)+' / '+items.length;
  $('#viewer a').hidden=mode!=='product';
  if(!viewer.open)viewer.showModal();
 }
 function edit(){summary.hidden=true;form.hidden=false}
 for(const el of document.querySelectorAll('button.hit')){
  el.onclick=()=>{
   const d=el.dataset;
   if('read' in d){$('#reading').showModal();return}
   if('field' in d||d.city||d.act){
    edit();
    if(d.city)form.elements.city.value=d.city;
    if(d.act)form.elements.act.value=d.act;
    ticket.showModal();
    form.elements[Number(d.field??(d.city?1:0))].focus({preventScroll:true});
    return;
   }
   mode='product' in d?'product':'photo' in d?'photo':'qr';
   items=mode==='product'?catalog.products:mode==='photo'?catalog.photos.map(path=>['Архів фестивалів',[path]]):[['QR-код',[catalog.qr]]];
   index=Number(d[mode]||0);show();
  }
 }
 $('#prev').onclick=()=>show(-1);$('#next').onclick=()=>show(1);
 viewer.onkeydown=e=>{if(e.key==='ArrowLeft')show(-1);if(e.key==='ArrowRight')show(1)};
 for(const modal of document.querySelectorAll('dialog')){
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.onclick=e=>{
   const b=modal.getBoundingClientRect();
   if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close()};
 }
 form.onsubmit=e=>{
  e.preventDefault();
  const v=Object.fromEntries(new FormData(form));
  $('textarea').value=['Хочу замовити білет на Атанор 2026',v.city+' · Акт '+v.act,v.person,v.email,v.phone].join('\n');
  form.hidden=true;summary.hidden=false;$('#copy').textContent='Скопіювати';$('#copy').focus();
 };
 $('#copy').onclick=async()=>{
  const field=$('textarea');field.select();
  try{await navigator.clipboard.writeText(field.value);$('#copy').textContent='Скопійовано'}
  catch{field.focus();field.select();$('#copy').textContent='Скопіюйте виділений текст'}
 };
 $('#edit').onclick=edit;
}
