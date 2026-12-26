'use strict';
// No network or storage APIs. Inputs are one query table per period.
function scan(raw, sep) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i=0; i<raw.length; i++) {
    const c=raw[i];
    if (quoted) {
      if (c !== '"') field+=c;
      else if (raw[i+1]==='"') { field+='"'; i++; }
      else quoted=false;
    } else if (c==='"' && field==='') quoted=true;
    else if (c===sep) { row.push(field); field=''; }
    else if (c==='\n' || c==='\r') {
      row.push(field);
      if (row.some(s=>s.trim())) rows.push(row);
      if (rows.length>10001) throw Error('Maksimal 10.000 kueri per file.');
      row=[]; field='';
    } else field+=c;
    if (row.length>100) throw Error('Terlalu banyak kolom. Pilih tabel Kueri.');
  }
  if (quoted) throw Error('Tanda kutip CSV tidak berpasangan.');
  return rows;
}
function parseQueries(raw) {
  raw=raw.replace(/^\uFEFF/,'').trim();
  const first=raw.split(/[\r\n]/,1)[0];
  const sep=[';', '\t', ','].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
  const [headers,...rows]=scan(raw+'\n',sep);
  const h=(headers||[]).map(v=>v.trim().toLowerCase());
  const cols=[/^(top queries|query|queries|kueri( teratas| terpopuler| teratas penelusuran)?|kata kunci)$/,
    /^(clicks|klik|jumlah klik|total klik)$/, /^(impressions|tayangan|tampilan|impresi|total tayangan|jumlah tayangan)$/,
    /^(position|average position|posisi|posisi rata-rata)$/].map(re=>h.findIndex(x=>re.test(x)));
  if (cols.includes(-1) || !rows.length) throw Error('Pilih CSV kueri satu periode dengan kolom Kueri, Klik, Tayangan, dan Posisi.');
  const map=new Map();
  rows.forEach((r,i)=>{
    const [q,c,t,p]=cols.map(j=>(r[j]||'').trim());
    const pos=Number(p.replace(',','.'));
    if (r.length!==h.length || !q || !/^\d+$/.test(c) || !/^\d+$/.test(t) ||
        !Number.isSafeInteger(+t) || +t<1 || +c>+t || !/^\d+([.,]\d+)?$/.test(p) || !Number.isFinite(pos) || pos<1)
      throw Error('Periksa baris '+(i+2)+'. Gunakan angka tanpa pemisah ribuan dan posisi minimal 1.');
    const key=q.toLowerCase();
    if (map.has(key)) throw Error('Kueri ganda pada baris '+(i+2)+'. Gunakan satu baris per kueri.');
    map.set(key,{q,c:+c,t:+t,p:pos});
  });
  return map;
}
function compare(a,b) {
  return [...new Set([...a.keys(),...b.keys()])].map(k=>{
    const x=a.get(k),y=b.get(k);
    return {q:(y||x).q,x,y,delta:x&&y?y.c-x.c:null,
      gain:x&&y?Math.round((x.p-y.p)*100)/100:null,
      near:!!y && y.p>10 && y.p<=20};
  });
}
function exportRows(rows) {
  const quote=s=>'"'+String(s??'').replaceAll('"','""')+'"';
  const header=['Kueri','Klik awal','Klik akhir','Selisih klik','Tayangan awal','Tayangan akhir','Posisi awal','Posisi akhir','Perbaikan posisi','CTR awal (%)','CTR akhir (%)'];
  const ctr=r=>r?(100*r.c/r.t).toFixed(2):'';
  return '\uFEFF'+[header,...rows.map(({q,x,y,delta,gain})=>[
    /^[\s\u0000-\u001f]*[=+@＝＋－＠-]/.test(q)?"'"+q:q,x?.c,y?.c,delta,x?.t,y?.t,x?.p,y?.p,gain,ctr(x),ctr(y)
  ])].map(r=>r.map(quote).join(',')).join('\r\n');
}
if(typeof module!=='undefined') module.exports={parseQueries,compare,exportRows};
