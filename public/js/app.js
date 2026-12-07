
/* ===== js/app.js — منطق الموقع (صفحة واحدة تتنقل بروابط #) ===== */

/* [إعدادات] رقم واتساب بصيغة دولية بدون + (افتراضياً العراق 964)، العملة، وكلمة سر لوحة التحكم */
const CFG={WA:'9647815712136',PHONE:'07815712136',CUR:'د.ع',PASS:'rawaq2026'};
const CATS={perfume:'عطور',bags:'حقائب نسائية',shoes:'أحذية طبية'};
const ICON={perfume:'🧴',bags:'👜',shoes:'👟'};
const THANKS='شكراً لتسوقك من معرض الرواق! تم تسجيل طلبك بنجاح. يرجى أخذ لقطة شاشة (Screenshot) لهذه الصفحة ومراسلتنا عبر الواتساب لتأكيد الطلب وترتيب التوصيل.';

/* [منتجات تجريبية] استبدلها من لوحة التحكم (#admin).
   الصور: ضع الملفات في public/images واكتب مساراً مثل /images/prod.jpg */
const SEED=[
{id:1,name:'عطر الرواق الملكي',cat:'perfume',price:45000,sale:38000,colors:['ذهبي','فضي'],sizes:['50 مل','100 مل'],img:'',desc:'عطر شرقي فاخر بنفحات العود والمسك.'},
{id:2,name:'عطر الياسمين',cat:'perfume',price:35000,sale:0,colors:['وردي','أبيض'],sizes:['50 مل','100 مل'],img:'',desc:'رائحة زهرية ناعمة للاستخدام اليومي.'},
{id:3,name:'حقيبة كتف أنيقة',cat:'bags',price:60000,sale:52000,colors:['أسود','بيج','بنفسجي'],sizes:['وسط','كبير'],img:'',desc:'حقيبة كتف عملية بتصميم كلاسيكي.'},
{id:4,name:'حقيبة يد صغيرة',cat:'bags',price:40000,sale:0,colors:['أحمر','أسود'],sizes:['صغير'],img:'',desc:'حقيبة يد صغيرة للمناسبات والخروج.'},
{id:5,name:'حذاء طبي مريح',cat:'shoes',price:48000,sale:42000,colors:['أبيض','أسود'],sizes:['38','39','40','41','42'],img:'',desc:'نعل مرن مريح للمشي والوقوف الطويل.'},
{id:6,name:'صندل طبي نسائي',cat:'shoes',price:38000,sale:0,colors:['بيج','بني'],sizes:['36','37','38','39','40'],img:'',desc:'صندل خفيف بنعل طبي مريح.'}];
/* آراء توضيحية: استبدلها بآراء عملائك الحقيقية */
const REV=[['أم سارة','العطر ثباته ممتاز والتوصيل كان سريعاً.'],['نور','الحذاء مريح جداً للمشي الطويل.'],['هدى','الحقيبة مطابقة للصور وجودتها رائعة.']];

/* --- التخزين المؤقت في المتصفح (للمنتجات المعدّلة والسلة) --- */
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let P=store.get('rawaq_products',SEED),C=store.get('rawaq_cart',[]),sel={},done=null,editId=null,adminOK=false;
if(!Array.isArray(P))P=SEED;if(!Array.isArray(C))C=[];
try{adminOK=sessionStorage.getItem('rawaq_admin')==='1'}catch(e){}
const save=()=>store.set('rawaq_products',P),saveC=()=>store.set('rawaq_cart',C);

/* --- أدوات مساعدة --- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>Number(n).toLocaleString('en-US')+' '+CFG.CUR;
const cur=p=>p.sale&&p.sale<p.price?p.sale:p.price;
const total=()=>C.reduce((s,l)=>s+l.pr*l.q,0);
const dig=s=>s.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632);
const list=s=>s.split(/[,،\n]/).map(x=>x.trim()).filter(Boolean);
const PHN=/^\+?\d{10,14}$/;
/* يقبل المسارات المحلية مثل /images/prod.jpg أو روابط كاملة، ويقبل الحقل فارغاً */
const okImg=s=>!s||/^(\/|\.\/|images\/|https?:\/\/)[^\s"'<>]+\.(jpe?g|png|webp|gif|svg|avif)$/i.test(s);
const wa=t=>'https://wa.me/'+CFG.WA+(t?'?text='+encodeURIComponent(t):'');
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2600)};
const badge=()=>{$('#bd').textContent=C.reduce((s,l)=>s+l.q,0)};

/* --- الصور: صورة المنتج أو بديل ملوّن بحسب القسم إن لم تتوفر الصورة --- */
const PH={};
const ph=c=>PH[c]||(PH[c]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#22e8dc"/><stop offset="1" stop-color="#bd1ef0"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><text x="200" y="255" font-size="150" text-anchor="middle">'+(ICON[c]||'🛍')+'</text></svg>'));
const img=p=>`<img loading="lazy" alt="${esc(p.name)}" src="${esc(p.img||ph(p.cat))}" data-c="${p.cat}">`;
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&t.dataset.c&&!t.dataset.f){t.dataset.f=1;t.src=ph(t.dataset.c)}},true);

/* --- قطع الواجهة --- */
const priceH=p=>p.sale&&p.sale<p.price?`<b>${fmt(p.sale)}</b> <s>${fmt(p.price)}</s>`:`<b>${fmt(p.price)}</b>`;
const card=p=>`<a class="card" href="#p-${p.id}">${img(p)}<div class="cb"><span class="tag">${CATS[p.cat]||''}</span><h3>${esc(p.name)}</h3><div class="pr">${priceH(p)}</div></div></a>`;
const grp=(k,a)=>`<div class="chips" data-g="${k}">${a.map(v=>`<button type="button" class="chip" data-a="pick" data-k="${k}" data-v="${esc(v)}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>`;
const lines=(L,rm)=>L.map((l,i)=>`<div class="row"><div><b>${esc(l.n)}</b><small>اللون: ${esc(l.color)}</small><small>القياس: ${esc(l.size)}</small></div><div>${l.q} × ${fmt(l.pr)}</div>${rm?`<button class="btn line sm" data-a="rm" data-i="${i}">🗑 حذف</button>`:''}</div>`).join('');
const empty=t=>`<section class="wrap"><h1>${t}</h1><p>السلة فارغة. أضف منتجاً من المتجر لتبدأ.</p><a class="btn" href="#shop">تصفّح المتجر</a></section>`;

/* --- الصفحات --- */
const V={
home(){const f=P.filter(p=>p.sale&&p.sale<p.price);return `<section class="hero"><div class="wrap"><h1>أهلاً بكم في معرض الرواق</h1><p>عطور فاخرة وحقائب نسائية أنيقة وأحذية طبية مريحة. اختاروا ما يناسبكم وأكّدوا طلبكم عبر واتساب.</p><a class="btn alt" href="#shop">🛍️ تسوّق الآن</a></div></section>
<section class="wrap"><h2>أقسام المتجر</h2><div class="cats">${Object.keys(CATS).map(c=>`<a class="cat" href="#shop-${c}"><span>${ICON[c]}</span>${CATS[c]}</a>`).join('')}</div>
<h2>منتجات مميزة</h2><div class="grid">${(f.length?f:P).slice(0,4).map(card).join('')}</div>
<h2>آراء العملاء</h2><div class="revs">${REV.map(r=>`<blockquote>⭐⭐⭐⭐⭐<p>${r[1]}</p><b>${r[0]}</b></blockquote>`).join('')}</div></section>`},

shop:cat=>`<section class="wrap"><h1>المتجر</h1><div class="chips">${['',...Object.keys(CATS)].map(c=>`<a class="chip${c===cat?' on':''}" href="#${c?'shop-'+c:'shop'}">${c?CATS[c]:'الكل'}</a>`).join('')}</div><input id="q" class="in" type="search" placeholder="ابحث عن منتج…" aria-label="بحث عن منتج"><div id="grid" class="grid"></div></section>`,

product(id){const p=P.find(x=>x.id==id);if(!p)return V.nf();sel={};document.title=p.name+' | معرض الرواق';
return `<section class="wrap pd"><div>${img(p)}</div><div><span class="tag">${CATS[p.cat]||''}</span><h1>${esc(p.name)}</h1><div class="pr lg">${priceH(p)}</div><p>${esc(p.desc||'')}</p>
<h3>اللون (إلزامي)</h3>${grp('color',p.colors)}<h3>القياس (إلزامي)</h3>${grp('size',p.sizes)}
<p id="msg" class="err" role="alert" hidden></p><button class="btn" data-a="add" data-id="${p.id}">🛒 إضافة إلى السلة</button> <a class="btn line" href="#shop">متابعة التسوق</a></div></section>`},

cart(){if(!C.length)return empty('سلة التسوق');
return `<section class="wrap"><h1>سلة التسوق</h1>${lines(C,1)}<div class="tot">الإجمالي: <b>${fmt(total())}</b></div><a class="btn" href="#checkout">إتمام الطلب</a></section>`},

checkout(){if(done)return confirmBox(done);if(!C.length)return empty('إتمام الطلب');
return `<section class="wrap narrow"><h1>إتمام الطلب</h1>${lines(C)}<div class="tot">الإجمالي: <b>${fmt(total())}</b></div>
<form id="ck" novalidate><label>الاسم الكامل<input class="in" name="n" autocomplete="name"></label><label>رقم الهاتف<input class="in" name="t" type="tel" inputmode="tel" autocomplete="tel" dir="ltr"></label><label>العنوان (المحافظة والمنطقة)<input class="in" name="a" autocomplete="street-address"></label><p class="err" role="alert" hidden></p><button class="btn" type="submit">✅ إتمام الطلب</button></form></section>`},

about:()=>`<section class="wrap narrow"><h1>من نحن</h1><div class="logoBox"><img src="__LOGO__" alt="شعار معرض الرواق" width="200"></div><p>معرض الرواق متجر متخصص بالعطور والحقائب النسائية والأحذية الطبية. نختار منتجاتنا بعناية لنقدّم لكم الجودة والراحة والأناقة بأسعار مناسبة.</p><h2>كيف تطلب؟</h2><p>اختر المنتج واللون والقياس، أضفه إلى السلة، أتمّ الطلب ثم راسلنا عبر واتساب لتأكيده وترتيب التوصيل.</p><a class="btn" href="#contact">تواصل معنا</a></section>`,

contact:()=>`<section class="wrap narrow"><h1>تواصل معنا</h1><p>📲 واتساب: <a href="${wa()}" target="_blank" rel="noopener" dir="ltr">${CFG.PHONE}</a></p>
<form id="ct" novalidate><label>الاسم<input class="in" name="n" autocomplete="name"></label><label>رقم الهاتف<input class="in" name="t" type="tel" inputmode="tel" dir="ltr"></label><label>رسالتك<textarea class="in" name="m" rows="4"></textarea></label><p class="err" role="alert" hidden></p><button class="btn" type="submit">إرسال</button></form><div id="wa"></div></section>`,

admin(){
if(!adminOK)return `<section class="wrap narrow"><h1>لوحة التحكم</h1><form id="lg" novalidate><label>كلمة المرور<input class="in" name="p" type="password" autocomplete="current-password"></label><p class="err" role="alert" hidden></p><button class="btn" type="submit">دخول</button></form></section>`;
const e=P.find(p=>p.id===editId)||{};
return `<section class="wrap narrow"><h1>لوحة التحكم</h1><p class="note">⚠️ التعديلات تُحفظ في هذا المتصفح فقط. لنشرها لكل الزبائن يلزم ربط الموقع بقاعدة بيانات.</p>
<form id="ad" novalidate><h2>${e.id?'تعديل المنتج':'إضافة منتج'}</h2>
<label>اسم المنتج<input class="in" name="n" value="${esc(e.name||'')}"></label>
<label>القسم<select class="in" name="c">${Object.keys(CATS).map(c=>`<option value="${c}"${e.cat===c?' selected':''}>${CATS[c]}</option>`).join('')}</select></label>
<div class="two"><label>السعر<input class="in" name="p" type="number" min="0" value="${e.price||''}"></label><label>السعر بعد التخفيض (اختياري)<input class="in" name="s" type="number" min="0" value="${e.sale||''}"></label></div>
<label>الألوان (افصل بينها بفاصلة)<input class="in" name="co" value="${esc((e.colors||[]).join('، '))}"></label>
<label>القياسات (افصل بينها بفاصلة)<input class="in" name="sz" value="${esc((e.sizes||[]).join('، '))}"></label>
<label>مسار الصورة، مثل /images/prod.jpg<input class="in" name="i" dir="ltr" value="${esc(e.img||'')}"></label>
<label>الوصف<textarea class="in" name="d" rows="3">${esc(e.desc||'')}</textarea></label>
<p class="err" role="alert" hidden></p><button class="btn" type="submit">💾 حفظ المنتج</button>${e.id?' <button class="btn line" type="button" data-a="cancel">إلغاء التعديل</button>':''}</form>
<h2>المنتجات (${P.length})</h2>${P.map(p=>`<div class="row"><div><b>${esc(p.name)}</b><small>${CATS[p.cat]||''}</small><small>${fmt(cur(p))}</small></div><div><button class="btn line sm" data-a="edit" data-id="${p.id}">✏️ تعديل</button> <button class="btn line sm" data-a="del" data-id="${p.id}">🗑 حذف</button></div></div>`).join('')}
<p><button class="btn line sm" data-a="out">تسجيل الخروج</button></p></section>`},

nf:()=>`<section class="wrap"><h1>الصفحة غير موجودة</h1><a class="btn" href="#home">العودة للرئيسية</a></section>`
};

/* صفحة تأكيد الطلب: تفاصيل المنتجات والألوان والقياسات + رسالة الشكر + زر واتساب */
function confirmBox(o){
const msg='طلب جديد '+o.id+'\nالاسم: '+o.n+'\nالهاتف: '+o.t+'\nالعنوان: '+o.a+'\n'+o.L.map(l=>'- '+l.n+' | اللون: '+l.color+' | القياس: '+l.size+' | '+l.q+' × '+fmt(l.pr)).join('\n')+'\nالإجمالي: '+fmt(o.total);
return `<section class="wrap narrow"><div class="ok"><h1>✅ تم تسجيل طلبك</h1><p><b>رقم الطلب:</b> ${o.id}<br><b>الاسم:</b> ${esc(o.n)}<br><b>الهاتف:</b> <span dir="ltr">${esc(o.t)}</span><br><b>العنوان:</b> ${esc(o.a)}</p>${lines(o.L)}<div class="tot">الإجمالي: <b>${fmt(o.total)}</b></div>
<p class="thx">${THANKS}</p><a class="btn wa" target="_blank" rel="noopener" href="${wa(msg)}">📲 مراسلتنا عبر واتساب</a></div></section>`}

/* --- الموجّه: يعرض الصفحة بحسب الرابط (#home / #shop-bags / #p-3 ...) --- */
function fill(cat){const q=$('#q').value.trim().toLowerCase(),l=P.filter(p=>(!cat||p.cat===cat)&&p.name.toLowerCase().includes(q));$('#grid').innerHTML=l.length?l.map(card).join(''):'<p>لا توجد منتجات مطابقة.</p>'}
function render(){
const h=(location.hash||'#home').slice(1),m=h.match(/^(shop|p)-(.+)$/),k=m?m[1]:h,a=m?m[2]:'';
if(k!=='checkout')done=null;
const T={home:'الرئيسية',shop:'المتجر',p:'المنتج',cart:'سلة التسوق',checkout:'إتمام الطلب',about:'من نحن',contact:'تواصل معنا',admin:'لوحة التحكم'},key=k==='p'?'product':k;
document.title=(T.hasOwnProperty(k)?T[k]:'غير موجود')+' | معرض الرواق';
$('#app').innerHTML=(V.hasOwnProperty(key)?V[key]:V.nf)(a);
document.querySelectorAll('.links a').forEach(x=>x.classList.toggle('on',x.getAttribute('href')==='#'+(k==='p'?'shop':k)));
if(k==='shop'){fill(a);$('#q').oninput=()=>fill(a)}
badge();
}

/* --- إضافة للسلة: اللون والقياس إلزاميان --- */
function add(id){
const p=P.find(x=>x.id===id);if(!p)return;
const miss=[!sel.color&&'اللون',!sel.size&&'القياس'].filter(Boolean);
document.querySelectorAll('[data-g]').forEach(g=>g.classList.toggle('need',!sel[g.dataset.g]));
if(miss.length){const m=$('#msg');m.textContent='⚠️ يرجى اختيار '+miss.join(' و')+' قبل إضافة المنتج إلى السلة.';m.hidden=false;return}
const l=C.find(x=>x.id===id&&x.color===sel.color&&x.size===sel.size);
if(l)l.q++;else C.push({id,n:p.name,pr:cur(p),color:sel.color,size:sel.size,q:1});
saveC();badge();toast('✓ تمت الإضافة إلى السلة');
}

/* --- النقرات: اختيار الخيارات، إضافة، حذف من السلة، أدوات لوحة التحكم --- */
document.addEventListener('click',e=>{
const b=e.target.closest('[data-a]');if(!b)return;
const a=b.dataset.a,id=+b.dataset.id;
if(a==='pick'){const g=b.parentNode;g.querySelectorAll('.chip').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');g.classList.remove('need');sel[b.dataset.k]=b.dataset.v;$('#msg').hidden=true}
else if(a==='add')add(id);
else if(a==='rm'){C.splice(+b.dataset.i,1);saveC();render()} /* يحذف السطر ويعيد حساب الإجمالي فوراً */
else if(a==='edit'){editId=id;render();scrollTo(0,0)}
else if(a==='cancel'){editId=null;render()}
else if(a==='out'){adminOK=false;try{sessionStorage.removeItem('rawaq_admin')}catch(_){}render()}
else if(a==='del'){if(b.dataset.arm){P=P.filter(p=>p.id!==id);if(editId===id)editId=null;save();render()}else{b.dataset.arm=1;b.textContent='⚠️ تأكيد الحذف؟'}}
});

/* --- النماذج والتحقق من الحقول --- */
document.addEventListener('submit',e=>{
e.preventDefault();
const f=e.target,x=f.elements,v=k=>x[k].value.trim();
const say=m=>{const p=f.querySelector('.err');p.textContent=m;p.hidden=!m;return!!m};
if(f.id==='lg'){
 if(v('p')===CFG.PASS){adminOK=true;try{sessionStorage.setItem('rawaq_admin','1')}catch(_){}render()}else say('كلمة المرور غير صحيحة');
}else if(f.id==='ck'){
 const n=v('n'),t=dig(v('t')).replace(/[\s-]/g,''),a=v('a');
 if(say(n.length<3?'أدخل اسمك الكامل':!PHN.test(t)?'أدخل رقم هاتف صحيحاً':a.length<5?'أدخل عنوان التوصيل':''))return;
 done={id:'RW'+String(Date.now()).slice(-6),n,t,a,L:C.map(l=>({...l})),total:total()};
 C=[];saveC();render();scrollTo(0,0);
}else if(f.id==='ct'){
 const n=v('n'),t=dig(v('t')).replace(/[\s-]/g,''),m=v('m');
 if(say(n.length<2?'أدخل اسمك':!PHN.test(t)?'أدخل رقم هاتف صحيحاً':m.length<5?'اكتب رسالتك':''))return;
 $('#wa').innerHTML=`<a class="btn wa" target="_blank" rel="noopener" href="${wa('الاسم: '+n+'\nالهاتف: '+t+'\n'+m)}">📲 أرسل رسالتك عبر واتساب</a>`;f.reset();
}else if(f.id==='ad'){
 const price=+v('p'),sale=+v('s')||0,colors=list(v('co')),sizes=list(v('sz')),im=v('i'),n=v('n');
 if(say(!n?'أدخل اسم المنتج':!(price>0)?'أدخل سعراً صحيحاً':sale&&sale>=price?'سعر التخفيض يجب أن يكون أقل من السعر':!colors.length?'أدخل لوناً واحداً على الأقل':!sizes.length?'أدخل قياساً واحداً على الأقل':!okImg(im)?'مسار الصورة غير صالح، مثال: /images/prod.jpg':''))return;
 const o={id:editId||Math.max(0,...P.map(p=>p.id))+1,name:n,cat:v('c'),price,sale,colors,sizes,img:im,desc:v('d')};
 P=editId?P.map(p=>p.id===editId?o:p):[...P,o];editId=null;save();render();toast('✓ تم حفظ المنتج');
}
});

/* --- التشغيل --- */
$('#ft').innerHTML=`<p>© 2026 معرض الرواق. جميع الحقوق محفوظة.</p><p>📲 <a href="${wa()}" target="_blank" rel="noopener" dir="ltr">${CFG.PHONE}</a> | <a href="#admin">لوحة التحكم</a></p>`;
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
render();
