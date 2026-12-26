'use strict';
const el=id=>document.getElementById(id);
const num=n=>n.toLocaleString('id-ID',{maximumFractionDigits:2});
const signed=n=>n===null?'—':(n>0?'+':'')+num(n);
let data=[], visible=[], page=0;
function cell(tag,value){const node=document.createElement(tag);node.textContent=value;return node;}
function loadTables(files,sample) {
  const tables=files.map((v,i)=>{
    try{return parseQueries(v);}
    catch(e){throw Error((i?'Periode akhir. ':'Periode awal. ')+e.message);}
  });
  data=compare(...tables);
  const same=data.filter(d=>d.x&&d.y);
  const clicks=same.reduce((n,d)=>n+d.delta,0);
  el('mode').textContent=sample?'Contoh fiktif':'Hasil perbandingan';
  el('cards').replaceChildren();
  for(const [label,v] of [['Kueri yang sama',num(same.length)],['Selisih klik',same.length?signed(clicks):'—'],['Klik turun',num(same.filter(d=>d.delta<0).length)],['Posisi >10–20',num(data.filter(d=>d.near).length)]]){
    const card=document.createElement('div');
    card.append(cell('small',label),cell('b',v));el('cards').append(card);
  }
  el('note').textContent='Ringkasan seluruh file. '+tables[0].size+' kueri awal dan '+tables[1].size+' kueri akhir. Selisih klik hanya untuk kueri yang sama. Unduhan mengikuti filter.';
  el('search').value='';el('filter').value='all';el('sort').value='t';el('error').textContent='';
  filter();
}
function filter(){
  const s=el('search').value.trim().toLowerCase();
  const test={all:()=>true,lost:d=>d.delta<0,near:d=>d.near,down:d=>d.gain<0,new:d=>!d.x,old:d=>!d.y}[el('filter').value];
  const score={t:d=>d.y?.t??-1,loss:d=>d.delta===null?-Infinity:-d.delta,gain:d=>d.gain??-Infinity}[el('sort').value];
  visible=data.filter(d=>test(d)&&d.q.toLowerCase().includes(s)).sort((a,b)=>score(b)-score(a)||a.q.localeCompare(b.q,'id'));
  page=0;draw();
}
function draw(){
  const start=page*25;
  el('rows').replaceChildren();
  for(const d of visible.slice(start,start+25)){
    const pair=fn=>[d.x,d.y].map(r=>r?fn(r):'—').join(' → ');
    const tr=document.createElement('tr');
    [d.q,pair(r=>num(r.c)),signed(d.delta),pair(r=>num(r.t)),pair(r=>num(r.p)),pair(r=>num(100*r.c/r.t)+'%')].forEach((v,i)=>{
      const td=cell('td',v);
      if(i===2&&d.delta)td.className=d.delta>0?'up':'down';
      tr.append(td);
    });
    el('rows').append(tr);
  }
  el('prev').disabled=!page;el('next').disabled=start+25>=visible.length;
  el('count').textContent=visible.length?(start+1)+'–'+Math.min(visible.length,start+25)+' dari '+visible.length:'Tidak ada hasil';
  el('save').disabled=!visible.length;
}
el('run').onclick=async()=>{
  const files=[el('early').files[0],el('late').files[0]];
  try{
    if(files.some(f=>!f))throw Error('Pilih kedua file CSV terlebih dahulu.');
    if(files.some(f=>f.size>5*1024*1024))throw Error('Batas ukuran 5 MB per file.');
    el('run').disabled=true;el('reset').disabled=true;
    loadTables(await Promise.all(files.map(f=>f.text())),false);
  }catch(e){el('error').textContent=e.message+' Tabel sebelumnya tetap ditampilkan.';}
  finally{el('run').disabled=false;el('reset').disabled=false;}
};
el('reset').onclick=()=>{el('early').value='';el('late').value='';loadTables(demo,true);};
el('search').oninput=filter;el('filter').onchange=filter;el('sort').onchange=filter;
el('prev').onclick=()=>{page--;draw();};el('next').onclick=()=>{page++;draw();};
el('save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([exportRows(visible)],{type:'text/csv;charset=utf-8'}));
  link.download='perbandingan-kueri.csv';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
loadTables(demo,true);
