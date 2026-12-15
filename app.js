const $=s=>document.querySelector(s);
const P={home:'M3 11l9-8 9 8M5 10v10h14V10',cart:'M3 4h2l3 12h10l3-8H6M9 20h.01M18 20h.01',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',list:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',plus:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M6 6l12 12M18 6L6 18',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',cam:'M3 8h4l2-3h6l2 3h4v11H3zM12 16a3 3 0 100-6 3 3 0 000 6',img:'M3 5h18v14H3zM3 17l5-5 4 4 3-3 6 6',down:'M12 3v12M7 10l5 5 5-5M4 21h16',up:'M12 15V3M7 8l5-5 5 5M4 21h16',check:'M4 12l5 5L20 6'};
const I=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const rp=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let db={items:[],sales:[],costs:[],no:0},idb,tab='home',cart={},q='',from=day().slice(0,8)+'01',to=day();
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('alfath',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=no});
const load=()=>new Promise((ok,no)=>{const r=idb.transaction('s').objectStore('s').get('db');r.onsuccess=()=>ok(r.result);r.onerror=no});
function save(){const t=idb.transaction('s','readwrite');t.objectStore('s').put(db,'db');t.onerror=t.onabort=()=>toast('Gagal menyimpan, cek ruang penyimpanan HP')}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',2500)}
const pic=i=>i.img?`<img class="pic" src="${esc(i.img)}" alt="">`:`<span class="pic">${I('box')}</span>`;
const btn=(a,ic,label,cls='soft',id='')=>`<button class="${cls}" data-a="${a}" data-id="${id}"${label?'':` aria-label="${a}"`}>${I(ic)}${label}</button>`;
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const profit=s=>sum(s.lines,l=>(l.price-l.cost)*l.qty);
const lines=s=>s.lines.map(l=>esc(l.name)+' '+l.qty).join(', ');
const range=a=>a.filter(x=>x.date>=from&&x.date<=to);
const saleRow=s=>`<div class="row"><div><b>Transaksi ${s.no}</b> ${rp(s.total)}<small>${lines(s)}</small><small>${s.date} ${s.time}</small></div>${btn('void','trash','','red ic',s.id)}</div>`;

const views={
home(){const t=db.sales.filter(s=>s.date===day()),low=db.items.filter(i=>i.stock<=i.min);
return `<div class="hero">Penjualan hari ini<b>${rp(sum(t,s=>s.total))}</b>${t.length} transaksi, laba kotor ${rp(sum(t,profit))}</div>
<div class="two">${btn('go','cart','Jual barang','dark','sell')}${btn('item','plus','Tambah barang')}</div>
<h2>Stok menipis</h2>${low.map(i=>`<div class="row">${pic(i)}<div><b>${esc(i.name)}</b><small class="low">Sisa ${i.stock}</small></div>${btn('stock','plus','Stok','soft',i.id)}</div>`).join('')||'<small>Semua stok aman.</small>'}`},
sell(){const c=Object.entries(cart).map(([id,n])=>[db.items.find(i=>i.id===id),n]),tot=sum(c,([i,n])=>i.price*n);
return `<input id="q" placeholder="Cari barang" value="${esc(q)}"><div class="grid">${db.items.map(i=>`<button data-a="add" data-id="${i.id}" data-n="${esc(i.name.toLowerCase())}">${pic(i)}<span>${esc(i.name)}</span><span>${rp(i.price)}</span><small>Stok ${i.stock}</small></button>`).join('')}</div>${db.items.length?'':'<small>Belum ada barang. Tambahkan dulu di menu Stok.</small>'}
<h2>Keranjang</h2>${c.map(([i,n])=>`<div class="row"><div><b>${esc(i.name)}</b><small>${rp(i.price*n)}</small></div>${btn('less','minus','','soft ic',i.id)}<b>${n}</b>${btn('add','plus','','soft ic',i.id)}</div>`).join('')||'<small>Ketuk barang untuk menambahkan.</small>'}
${c.length?`<div class="box" style="margin-top:10px">Total<b>${rp(tot)}</b><label>Uang dibayar (kosongkan jika pas)<input id="pay" type="number" inputmode="numeric" min="0"></label><button class="full" data-a="pay">${I('check')}Simpan transaksi</button></div>`:''}`},
stock(){return `<button class="full" data-a="item">${I('plus')}Tambah barang</button><input id="q" placeholder="Cari barang" value="${esc(q)}" style="margin-top:10px">${db.items.map(i=>`<div class="row" data-n="${esc(i.name.toLowerCase())}">${pic(i)}<div><b>${esc(i.name)}</b><small>${rp(i.price)}</small><small class="${i.stock<=i.min?'low':''}">Stok ${i.stock}</small></div>${btn('stock','plus','','ic',i.id)}${btn('item','edit','','soft ic',i.id)}${btn('del','trash','','red ic',i.id)}</div>`).join('')}`},
history(){return `<h2>Riwayat transaksi</h2>${[...db.sales].reverse().map(saleRow).join('')||'<small>Belum ada transaksi.</small>'}`},
report(){const s=range(db.sales),c=range(db.costs),g=sum(s,profit),e=sum(c,x=>x.amount);
return `<div class="two"><label>Dari<input type="date" id="from" value="${from}"></label><label>Sampai<input type="date" id="to" value="${to}"></label></div>
<div class="two">${[['Pendapatan',sum(s,x=>x.total)],['Laba kotor',g],['Pengeluaran',e],['Laba bersih',g-e]].map(([a,b])=>`<div class="box">${a}<b>${rp(b)}</b></div>`).join('')}</div>
<h2>Unduh PDF</h2>${[['income','Laporan pendapatan'],['sold','Barang terjual'],['trx','Daftar transaksi'],['inv','Stok barang']].map(([k,n])=>`<button class="soft full" data-a="pdf" data-id="${k}">${I('down')}${n}</button>`).join('')}
<h2>Pengeluaran</h2>${btn('cost','plus','Catat pengeluaran')}${c.map(x=>`<div class="row"><div>${esc(x.note)}<small>${x.date}, ${rp(x.amount)}</small></div>${btn('delcost','trash','','red ic',x.id)}</div>`).join('')}
<h2>Cadangan data</h2><div class="two">${btn('backup','down','Simpan')}<label class="btn soft" style="margin:0;color:var(--k)">${I('up')}Pulihkan<input type="file" id="restore" accept=".json" hidden></label></div>`}};

function render(){$('#view').innerHTML=views[tab]();$('#nav').innerHTML=[['home','home','Beranda'],['sell','cart','Kasir'],['stock','box','Stok'],['history','list','Riwayat'],['report','chart','Laporan']].map(([k,i,n])=>btn('go',i,n,k===tab?'on':'',k)).join('');filter()}
function filter(){document.querySelectorAll('[data-n]').forEach(e=>e.style.display=e.dataset.n.includes(q.toLowerCase())?'':'none')}
const num=(n,l,v,req='required')=>`<label>${l}<input name="${n}" type="number" inputmode="numeric" min="0" value="${v??''}" ${req}></label>`;
function form(title,body,done){const d=$('#dlg');d.innerHTML=`<form><h2 style="margin-top:0">${title}</h2>${body}<div class="two"><button type="button" class="soft">${I('x')}Batal</button><button>${I('check')}Simpan</button></div></form>`;
d.querySelector('[type=button]').onclick=()=>d.close();d.querySelector('form').onsubmit=e=>{e.preventDefault();done(Object.fromEntries(new FormData(e.target)));d.close();save();render()};d.showModal()}
async function shrink(file){const im=await createImageBitmap(file),k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)}
function itemForm(id){const i=db.items.find(x=>x.id===id)||{};let img=i.img||'';
const f=(n,cam)=>`<label class="btn soft">${I(n)}${cam?'Kamera':'Galeri'}<input type="file" accept="image/*" ${cam?'capture="environment"':''} hidden></label>`;
form(id?'Ubah barang':'Barang baru',`<img id="prev" class="pic" style="width:100%;height:150px;object-fit:contain" src="${esc(img)}" alt="Foto barang"><div class="two">${f('cam',1)}${f('img')}</div><label>Nama barang<input name="name" required value="${esc(i.name)}"></label>${num('cost','Harga modal',i.cost)}${num('price','Harga jual',i.price)}${num('stock','Jumlah stok',i.stock)}${num('min','Batas stok menipis',i.min??3)}`,v=>{const o={id:i.id||uid(),img,name:v.name.trim(),cost:+v.cost,price:+v.price,stock:+v.stock,min:+v.min};id?Object.assign(i,o):db.items.push(o)});
$('#dlg').querySelectorAll('[type=file]').forEach(el=>el.onchange=async()=>{if(!el.files[0])return;try{img=await shrink(el.files[0]);$('#prev').src=img}catch{toast('Foto tidak bisa dibaca')}})}

function pdf(k){const s=range(db.sales),c=range(db.costs);let head,body,foot=[],title;
if(k==='income'){title='Laporan Pendapatan';head=['Tanggal','Transaksi','Pendapatan','Laba kotor','Pengeluaran','Laba bersih'];
const days=[...new Set([...s,...c].map(x=>x.date))].sort(),row=(n,a,b)=>[n,a.length,rp(sum(a,x=>x.total)),rp(sum(a,profit)),rp(sum(b,x=>x.amount)),rp(sum(a,profit)-sum(b,x=>x.amount))];
body=days.map(d=>row(d,s.filter(x=>x.date===d),c.filter(x=>x.date===d)));foot=[row('Total',s,c)]}
if(k==='sold'){title='Laporan Barang Terjual';head=['Barang','Jumlah','Penjualan','Laba kotor'];const m={};s.forEach(x=>x.lines.forEach(l=>{const r=m[l.id]??={n:l.name,q:0,t:0,p:0};r.q+=l.qty;r.t+=l.qty*l.price;r.p+=l.qty*(l.price-l.cost)}));body=Object.values(m).sort((a,b)=>b.q-a.q).map(r=>[r.n,r.q,rp(r.t),rp(r.p)])}
if(k==='trx'){title='Daftar Transaksi';head=['No','Waktu','Barang','Total'];body=s.map(x=>[x.no,x.date+' '+x.time,x.lines.map(l=>l.name+' '+l.qty).join(', '),rp(x.total)]);foot=[['','','Total',rp(sum(s,x=>x.total))]]}
if(k==='inv'){title='Laporan Stok Barang';head=['Barang','Stok','Harga modal','Harga jual','Nilai modal'];body=db.items.map(i=>[i.name,i.stock,rp(i.cost),rp(i.price),rp(i.cost*i.stock)]);foot=[['Total','','','',rp(sum(db.items,i=>i.cost*i.stock))]]}
const d=new jspdf.jsPDF();d.setFontSize(16);d.text('Toko Alfath',14,16);d.setFontSize(11);d.text(title,14,23);d.text(k==='inv'?'Per '+day():'Periode '+from+' sampai '+to,14,29);
d.autoTable({startY:34,head:[head],body,foot,showFoot:'lastPage',headStyles:{fillColor:[247,148,29],textColor:20},footStyles:{fillColor:[29,23,18]}});d.save(title.replace(/ /g,'-')+'-'+day()+'.pdf')}

const act={
go:id=>{tab=id;q='';render();scrollTo(0,0)},
item:id=>itemForm(id),
stock:id=>{const i=db.items.find(x=>x.id===id);form('Tambah stok '+esc(i.name),num('n','Jumlah masuk'),v=>i.stock+=+v.n)},
del:id=>{if(confirm('Hapus barang ini?')){db.items=db.items.filter(i=>i.id!==id);delete cart[id];save();render()}},
add:id=>{const i=db.items.find(x=>x.id===id);if((cart[id]||0)>=i.stock)return toast('Stok tidak cukup');cart[id]=(cart[id]||0)+1;keep()},
less:id=>{if(!--cart[id])delete cart[id];keep()},
pay:()=>{const ls=Object.entries(cart).map(([id,qty])=>{const i=db.items.find(x=>x.id===id);return{id,qty,name:i.name,price:i.price,cost:i.cost}}),total=sum(ls,l=>l.price*l.qty),paid=$('#pay').value===''?total:+$('#pay').value;
if(paid<total)return toast('Uang kurang '+rp(total-paid));
ls.forEach(l=>db.items.find(i=>i.id===l.id).stock-=l.qty);db.sales.push({id:uid(),no:++db.no,date:day(),time:new Date().toTimeString().slice(0,5),lines:ls,total});cart={};save();render();toast('Tersimpan. Kembalian '+rp(paid-total))},
void:id=>{if(!confirm('Batalkan transaksi ini? Stok akan dikembalikan.'))return;const s=db.sales.find(x=>x.id===id);s.lines.forEach(l=>{const i=db.items.find(x=>x.id===l.id);if(i)i.stock+=l.qty});db.sales=db.sales.filter(x=>x!==s);cart={};save();render()},
cost:()=>form('Catat pengeluaran','<label>Keterangan<input name="note" required></label>'+num('amount','Jumlah (Rp)'),v=>db.costs.push({id:uid(),date:day(),note:v.note,amount:+v.amount})),
delcost:id=>{if(confirm('Hapus pengeluaran ini?')){db.costs=db.costs.filter(x=>x.id!==id);save();render()}},
pdf,
backup:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='cadangan-alfath-'+day()+'.json';a.click()}};
function keep(){const y=scrollY,p=$('#pay')?.value;render();if(p&&$('#pay'))$('#pay').value=p;scrollTo(0,y)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b.dataset.id)});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;filter()}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='from'){from=t.value;render()}if(t.id==='to'){to=t.value;render()}
if(t.id==='restore'&&t.files[0]){try{const d=JSON.parse(await t.files[0].text());if(![d.items,d.sales,d.costs].every(Array.isArray))throw 0;d.items.forEach(i=>i.id=String(i.id).replace(/\W/g,''));if(confirm('Ganti semua data dengan cadangan ini?')){db=d;cart={};save();render()}}catch{toast('File cadangan tidak valid')}}});
(async()=>{try{idb=await open();db=await load()||db;render()}catch{$('#view').textContent='Penyimpanan tidak bisa dibuka. Coba buka di Chrome, bukan mode samaran.'}navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js')})();
