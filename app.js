const $=s=>document.querySelector(s);
const P={home:'M3 11l9-8 9 8M5 10v10h14V10',cart:'M3 4h2l3 12h10l3-8H6M9 20h.01M18 20h.01',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',list:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',plus:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M6 6l12 12M18 6L6 18',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',cam:'M3 8h4l2-3h6l2 3h4v11H3zM12 16a3 3 0 100-6 3 3 0 000 6',img:'M3 5h18v14H3zM3 17l5-5 4 4 3-3 6 6',down:'M12 3v12M7 10l5 5 5-5M4 21h16',up:'M12 15V3M7 8l5-5 5 5M4 21h16',check:'M4 12l5 5L20 6'};
const I=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const rp=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let db={items:[],sales:[],costs:[]},fs,root,old,tab='home',cat='Semua',cart={},q='',from=day().slice(0,8)+'01',to=day();
const CATS=['Makanan','Minuman','Sembako','Sabun & Sampo','Rokok','BBM','Rumah Tangga','Obat','Lainnya'];
const guess=n=>[['BBM',/pertal|pertamax|bensin|solar/],['Sabun & Sampo',/sabun|sh?ampo|odol|deterjen/],['Minuman',/mizone|proe|aqua|air|teh|kopi|susu|sirup/],['Makanan',/\bmie?\b|indomie|sarden|roti|biskuit|snack/],['Sembako',/beras|gula|minyak|telur|tepung|kecap|garam/],['Rokok',/rokok/]].find(([,r])=>r.test(n.toLowerCase()))?.[0]||'Lainnya';
const kat=i=>i.cat||guess(i.name);
const col=n=>root.collection(n);
const inc=n=>firebase.firestore.FieldValue.increment(n);
const fail=()=>toast('Gagal menyimpan ke server');
function write(fn){const b=fs.batch();fn(b);b.commit().catch(fail)}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',2500)}
const live=()=>db.sales.filter(x=>!x.void);
const data=i=>`data-n="${esc(i.name.toLowerCase())}" data-k="${esc(kat(i))}"`;
const chips=()=>`<div class="chips">${['Semua',...CATS].map(c=>`<button class="${c===cat?'':'soft'}" data-a="cat" data-id="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
const pic=i=>i.img?`<img class="pic" src="${esc(i.img)}" alt="">`:`<span class="pic">${I('box')}</span>`;
const btn=(a,ic,label,cls='soft',id='')=>`<button class="${cls}" data-a="${a}" data-id="${id}"${label?'':` aria-label="${a}"`}>${I(ic)}${label}</button>`;
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const profit=s=>sum(s.lines,l=>(l.price-l.cost)*l.qty);
const lines=s=>s.lines.map(l=>esc(l.name)+' '+l.qty).join(', ');
const range=a=>a.filter(x=>!x.void&&x.date>=from&&x.date<=to);
const saleRow=s=>`<div class="row"><div><b>Transaksi ${s.no}</b> ${rp(s.total)}<small>${lines(s)}</small><small>${s.date} ${s.time}</small></div>${btn('void','trash','','red ic',s.id)}</div>`;

const views={
home(){const all=live(),t=all.filter(s=>s.date===day()),mo=all.filter(s=>s.date.startsWith(day().slice(0,7))),it=db.items,low=it.filter(i=>i.stock<=i.min),modal=sum(it,i=>i.cost*i.stock),jual=sum(it,i=>i.price*i.stock);
const week=[6,5,4,3,2,1,0].map(n=>{const d=new Date();d.setDate(d.getDate()-n);return[d.toLocaleDateString('id-ID',{weekday:'short'}),sum(all.filter(s=>s.date===day(d)),s=>s.total)]}),max=Math.max(1,...week.map(w=>w[1]));
const top={};mo.forEach(s=>s.lines.forEach(l=>top[l.name]=(top[l.name]||0)+l.qty));
return `${old?`<button class="dark full" data-a="migrate">${I('up')}Unggah data lama HP ini (${old.items.length} barang)</button>`:''}<div class="hero">Penjualan hari ini<b>${rp(sum(t,s=>s.total))}</b>${t.length} transaksi, laba kotor ${rp(sum(t,profit))}</div>
<div class="two">${btn('go','cart','Jual barang','dark','sell')}${btn('item','plus','Tambah barang')}</div>
<div class="two">${[['Jenis barang',it.length],['Total unit stok',sum(it,i=>i.stock)],['Nilai stok (modal)',rp(modal)],['Nilai stok (jual)',rp(jual)],['Potensi laba',rp(jual-modal)],['Penjualan bulan ini',rp(sum(mo,s=>s.total))]].map(([a,b])=>`<div class="box">${a}<b>${b}</b></div>`).join('')}</div>
<h2>Penjualan 7 hari</h2><div class="box bars">${week.map(([d,v])=>`<div title="${rp(v)}"><i style="height:${v/max*80}px"></i><small>${d}</small></div>`).join('')}</div>
<h2>Terlaris bulan ini</h2>${Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,v])=>`<div class="row"><div>${esc(n)}</div><b>${v} terjual</b></div>`).join('')||'<small>Belum ada penjualan.</small>'}
<h2>Stok menipis</h2>${low.map(i=>`<div class="row">${pic(i)}<div><b>${esc(i.name)}</b><small class="low">Sisa ${i.stock}</small></div>${btn('stock','plus','Stok','soft',i.id)}</div>`).join('')||'<small>Semua stok aman.</small>'}
<h2>Daftar barang</h2><div class="grid mini">${it.map(i=>`<button data-a="item" data-id="${i.id}">${pic(i)}<span>${esc(i.name)}</span><small>${i.stock}</small></button>`).join('')}</div>`},
sell(){const c=Object.entries(cart).map(([id,n])=>[db.items.find(i=>i.id===id),n]).filter(x=>x[0]),tot=sum(c,([i,n])=>i.price*n);
return `<input id="q" placeholder="Cari barang" value="${esc(q)}">${chips()}<div class="grid kas">${db.items.map(i=>`<button data-a="add" data-id="${i.id}" ${data(i)}>${cart[i.id]?`<em>${cart[i.id]}</em>`:''}${pic(i)}<span>${esc(i.name)}</span><span>${rp(i.price)}</span><small>Stok ${i.stock}</small></button>`).join('')}</div>${db.items.length?'':'<small>Belum ada barang.</small>'}
<h2 id="cart">Keranjang</h2>${c.map(([i,n])=>`<div class="row"><div><b>${esc(i.name)}</b><small>${rp(i.price*n)}</small></div>${btn('less','minus','','soft ic',i.id)}<b>${n}</b>${btn('add','plus','','soft ic',i.id)}</div>`).join('')||'<small>Ketuk barang untuk menambahkan.</small>'}
${c.length?`<div class="box" style="margin-top:10px">Total<b>${rp(tot)}</b><label>Uang dibayar (kosongkan jika pas)<input id="pay" type="number" inputmode="numeric" min="0"></label><button class="full" data-a="pay">${I('check')}Simpan transaksi</button></div><button class="dark float" data-a="tocart">${I('cart')}${sum(c,x=>x[1])} barang, ${rp(tot)}</button>`:''}`},
stock(){return `<button class="full" data-a="item">${I('plus')}Tambah barang</button><input id="q" placeholder="Cari barang" value="${esc(q)}" style="margin-top:10px">${chips()}${db.items.map(i=>`<div class="row" ${data(i)}>${pic(i)}<div><b>${esc(i.name)}</b><small>${rp(i.price)}, ${esc(kat(i))}</small><small class="${i.stock<=i.min?'low':''}">Stok ${i.stock}</small></div>${btn('stock','plus','','ic',i.id)}${btn('item','edit','','soft ic',i.id)}${btn('del','trash','','red ic',i.id)}</div>`).join('')}`},
history(){return `<h2>Riwayat transaksi</h2>${live().reverse().map(saleRow).join('')||'<small>Belum ada transaksi.</small>'}`},
report(){const s=range(db.sales),c=range(db.costs),g=sum(s,profit),e=sum(c,x=>x.amount);
return `<div class="two"><label>Dari<input type="date" id="from" value="${from}"></label><label>Sampai<input type="date" id="to" value="${to}"></label></div>
<div class="two">${[['Pendapatan',sum(s,x=>x.total)],['Laba kotor',g],['Pengeluaran',e],['Laba bersih',g-e]].map(([a,b])=>`<div class="box">${a}<b>${rp(b)}</b></div>`).join('')}</div>
<h2>Unduh PDF</h2>${[['income','Laporan pendapatan'],['sold','Barang terjual'],['trx','Daftar transaksi'],['inv','Stok barang']].map(([k,n])=>`<button class="soft full" data-a="pdf" data-id="${k}">${I('down')}${n}</button>`).join('')}
<h2>Pengeluaran</h2>${btn('cost','plus','Catat pengeluaran')}${c.map(x=>`<div class="row"><div>${esc(x.note)}<small>${x.date}, ${rp(x.amount)}</small></div>${btn('delcost','trash','','red ic',x.id)}</div>`).join('')}
<h2>Cadangan data</h2><div class="two">${btn('backup','down','Simpan')}<label class="btn soft" style="margin:0;color:var(--k)">${I('up')}Pulihkan<input type="file" id="restore" accept=".json" hidden></label></div><button class="soft full" data-a="logout">${I('x')}Keluar akun</button>`}};

function render(){$('#view').innerHTML=views[tab]();$('#nav').innerHTML=[['home','home','Beranda'],['sell','cart','Kasir'],['stock','box','Stok'],['history','list','Riwayat'],['report','chart','Laporan']].map(([k,i,n])=>btn('go',i,n,k===tab?'on':'',k)).join('');filter()}
function filter(){document.querySelectorAll('[data-n]').forEach(e=>e.style.display=e.dataset.n.includes(q.toLowerCase())&&(cat==='Semua'||e.dataset.k===cat)?'':'none')}
const num=(n,l,v,req='required')=>`<label>${l}<input name="${n}" type="number" inputmode="numeric" min="0" value="${v??''}" ${req}></label>`;
function form(title,body,done){const d=$('#dlg');d.innerHTML=`<form><h2 style="margin-top:0">${title}</h2>${body}<div class="two"><button type="button" class="soft">${I('x')}Batal</button><button>${I('check')}Simpan</button></div></form>`;
d.querySelector('[type=button]').onclick=()=>d.close();d.querySelector('form').onsubmit=e=>{e.preventDefault();done(Object.fromEntries(new FormData(e.target)));d.close()};d.showModal()}
async function shrink(file){const im=await createImageBitmap(file),k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)}
function itemForm(id){const i=db.items.find(x=>x.id===id)||{};let img=i.img||'';
const f=(n,cam)=>`<label class="btn soft">${I(n)}${cam?'Kamera':'Galeri'}<input type="file" accept="image/*" ${cam?'capture="environment"':''} hidden></label>`;
form(id?'Ubah barang':'Barang baru',`<img id="prev" class="pic" style="width:100%;height:150px;object-fit:contain" src="${esc(img)}" alt="Foto barang"><div class="two">${f('cam',1)}${f('img')}</div><label>Nama barang<input name="name" required value="${esc(i.name)}"></label><label>Kategori<select name="cat">${CATS.map(c=>`<option ${c===(i.id?kat(i):cat)?'selected':''}>${esc(c)}</option>`).join('')}</select></label>${num('cost','Harga modal',i.cost)}${num('price','Harga jual',i.price)}${num('stock','Jumlah stok',i.stock)}${num('min','Batas stok menipis',i.min??3)}`,v=>{const o={id:i.id||uid(),img,cat:v.cat,name:v.name.trim(),cost:+v.cost,price:+v.price,stock:+v.stock,min:+v.min};col('items').doc(o.id).set(id?{...o,stock:inc(o.stock-i.stock)}:o,{merge:true}).catch(fail)});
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

const item=id=>db.items.find(x=>x.id===id);
function upload(d){d.items.forEach(i=>col('items').doc(i.id).set({...i,cat:kat(i)}).catch(fail));
d.sales.forEach(x=>col('sales').doc(x.id).set({...x,ts:x.ts||new Date(x.date+'T'+x.time).getTime()}).catch(fail));
d.costs.forEach(x=>col('costs').doc(x.id).set(x).catch(fail))}
const act={
go:id=>{tab=id;q='';cat='Semua';render();scrollTo(0,0)},
cat:c=>{cat=c;keep()},
tocart:()=>$('#cart').scrollIntoView({behavior:'smooth'}),
item:id=>itemForm(id),
stock:id=>{const i=item(id);form('Tambah stok '+esc(i.name),num('n','Jumlah masuk'),v=>col('items').doc(id).update({stock:inc(+v.n)}).catch(fail))},
del:id=>{if(confirm('Hapus barang ini?')){delete cart[id];col('items').doc(id).delete().catch(fail)}},
add:id=>{if((cart[id]||0)>=item(id).stock)return toast('Stok tidak cukup');cart[id]=(cart[id]||0)+1;keep()},
less:id=>{if(!--cart[id])delete cart[id];keep()},
pay:()=>{const ls=Object.entries(cart).filter(([id])=>item(id)).map(([id,qty])=>{const i=item(id);return{id,qty,name:i.name,price:i.price,cost:i.cost}}),total=sum(ls,l=>l.price*l.qty),paid=$('#pay').value===''?total:+$('#pay').value;
if(paid<total)return toast('Uang kurang '+rp(total-paid));
if(ls.some(l=>l.qty>item(l.id).stock))return toast('Stok berubah, kurangi jumlah di keranjang');
const id=uid();cart={};write(b=>{b.set(col('sales').doc(id),{id,ts:Date.now(),date:day(),time:new Date().toTimeString().slice(0,5),lines:ls,total});ls.forEach(l=>b.update(col('items').doc(l.id),{stock:inc(-l.qty)}))});keep();toast('Tersimpan. Kembalian '+rp(paid-total))},
void:id=>{if(!confirm('Batalkan transaksi ini? Stok akan dikembalikan.'))return;const x=db.sales.find(x=>x.id===id);write(b=>{b.update(col('sales').doc(id),{void:true});x.lines.forEach(l=>{if(item(l.id))b.update(col('items').doc(l.id),{stock:inc(l.qty)})})})},
cost:()=>form('Catat pengeluaran','<label>Keterangan<input name="note" required></label>'+num('amount','Jumlah (Rp)'),v=>{const id=uid();col('costs').doc(id).set({id,date:day(),note:v.note,amount:+v.amount}).catch(fail)}),
delcost:id=>{if(confirm('Hapus pengeluaran ini?'))col('costs').doc(id).delete().catch(fail)},
migrate:()=>{if(!confirm('Unggah data lama HP ini ke akun online? Lakukan hanya dari HP utama.'))return;upload(old);localStorage.setItem('migrated','1');old=null;render();toast('Data lama diunggah')},
logout:()=>{if(confirm('Keluar dari akun?'))firebase.auth().signOut().then(()=>location.reload())},
pdf,
backup:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='cadangan-alfath-'+day()+'.json';a.click()}};
function keep(){const y=scrollY,p=$('#pay')?.value,f=document.activeElement?.id;render();if(p&&$('#pay'))$('#pay').value=p;if(f)document.getElementById(f)?.focus();scrollTo(0,y)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b.dataset.id)});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;filter()}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='from'){from=t.value;render()}if(t.id==='to'){to=t.value;render()}
if(t.id==='restore'&&t.files[0]){try{const d=JSON.parse(await t.files[0].text());if(![d.items,d.sales,d.costs].every(Array.isArray))throw 0;d.items.forEach(i=>i.id=String(i.id).replace(/\W/g,''));if(confirm('Gabungkan cadangan ini ke data online? Data dengan barang yang sama akan ditimpa.'))upload(d)}catch{toast('File cadangan tidak valid')}}});
const oldData=()=>new Promise(ok=>{const r=indexedDB.open('alfath',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onerror=()=>ok();r.onsuccess=()=>{const g=r.result.transaction('s').objectStore('s').get('db');g.onsuccess=()=>ok(g.result);g.onerror=()=>ok()}});
function login(){$('#nav').innerHTML='';$('#view').innerHTML=`<form class="box" id="login"><h2>Masuk ke toko</h2><label>Email<input name="e" type="email" required></label><label>Kata sandi (min. 6)<input name="p" type="password" minlength="6" required></label><button class="full" value="in">${I('check')}Masuk</button><button class="soft full" value="new">${I('plus')}Daftar akun toko</button></form>`;
$('#login').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),a=firebase.auth();a[e.submitter?.value==='new'?'createUserWithEmailAndPassword':'signInWithEmailAndPassword'](f.get('e'),f.get('p')).catch(x=>toast(x.code==='auth/email-already-in-use'?'Email sudah terdaftar, pilih Masuk':x.code==='auth/network-request-failed'?'Tidak ada internet':'Gagal masuk, cek email dan kata sandi'))}}
async function start(u){root=fs.collection('users').doc(u.uid);
if(!localStorage.getItem('migrated')){const d=await oldData();if(d?.items?.length)old=d}
render();for(const n of ['items','sales','costs'])col(n).onSnapshot(sn=>{db[n]=sn.docs.map(d=>d.data());
if(n==='items')db.items.sort((a,b)=>a.name.localeCompare(b.name));
if(n==='sales'){db.sales.sort((a,b)=>a.ts-b.ts);db.sales.forEach((x,k)=>x.no=k+1)}keep()},()=>toast('Akses data ditolak. Cek Rules Firestore'))}
const net=()=>$('#net').textContent=navigator.onLine?'Online':'Offline, disinkronkan nanti';
addEventListener('online',net);addEventListener('offline',net);net();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
(async()=>{if(!window.firebase||firebaseConfig.apiKey.startsWith('ISI')){$('#view').textContent='Firebase belum siap. Isi config.js, lalu buka lagi dengan internet. Data lama Anda tetap aman di HP.';return}
firebase.initializeApp(firebaseConfig);fs=firebase.firestore();await fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
firebase.auth().onAuthStateChanged(u=>u?start(u):login())})();
