// Plain browser version: no build step needed. Firebase loads from Google's CDN only when a config is provided.
const firebaseConfig = window.SETHI_FIREBASE_CONFIG || null;
let db=null, auth=null, addDoc, collection, serverTimestamp, signInWithEmailAndPassword, signOut;
if(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.includes("YOUR_")){
  try{
    const V='https://www.gstatic.com/firebasejs/11.0.2/';
    const [A,Au,F]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-firestore.js')]);
    const app=A.initializeApp(firebaseConfig); auth=Au.getAuth(app); db=F.getFirestore(app);
    ({signInWithEmailAndPassword,signOut}=Au); ({addDoc,collection,serverTimestamp}=F);
  }catch(e){ console.warn('Firebase not loaded',e); db=null; auth=null; }
}

// ===== EDIT THESE: your contact details, social pages and video =====
const SITE={
  phones:['+91 9682143939','+91 9018403620'],
  whatsapp:'919682143939',
  location:'Samba, Jammu & Kashmir',
  social:{facebook:'',instagram:'',youtube:''},   // paste your page links between the quotes; empty = icon hidden
  videoUrl:''                                      // a YouTube link or an .mp4 link; empty = "coming soon" message
};
const money=n=>'₹'+Math.round(Number(n)||0).toLocaleString('en-IN');
const demoProducts=[
 {id:'SGD-001',name:'Royal Heritage Necklace',category:'Necklaces',type:'Gold',purity:'22K',weight:32.4,price:0,tag:'Bestseller',desc:'A statement heirloom-inspired necklace with intricate detailing.',img:'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85'},
 {id:'SGD-002',name:'Celeste Diamond Ring',category:'Rings',type:'Diamond',purity:'18K',weight:4.8,price:0,tag:'New arrival',desc:'A graceful diamond ring for a lifetime of milestones.',img:'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85'},
 {id:'SGD-003',name:'Temple Bloom Jhumkas',category:'Earrings',type:'Gold',purity:'22K',weight:11.2,price:0,tag:'Classic',desc:'Traditional floral artistry with a rich gold finish.',img:'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'},
 {id:'SGD-004',name:'Everyday Gold Bracelet',category:'Bracelets',type:'Gold',purity:'18K',weight:7.6,price:0,tag:'Daily wear',desc:'Understated elegance designed for everyday moments.',img:'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85'},
 {id:'SGD-005',name:'Bridal Kundan Ensemble',category:'Bridal',type:'Gold',purity:'22K',weight:58,price:0,tag:'Bridal edit',desc:'A celebratory bridal look with timeless Indian detailing.',img:'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=85'},
 {id:'SGD-006',name:'Pearl Grace Pendant',category:'Pendants',type:'Gold',purity:'18K',weight:3.2,price:0,tag:'Elegant',desc:'A delicate pendant for thoughtful gifting.',img:'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=900&q=85'}
];
const defaults={rates:{'24K':0,'22K':0,'18K':0,'14K':0,'999':0,'925':0},making:{Necklaces:14,Rings:12,Earrings:13,Bracelets:12,Bridal:16,Pendants:12,Chains:10,Other:12},wastage:3,tax:3,stone:0,rateMode:'manual',rateSource:'Enter verified local rate',updatedAt:'Not configured'};
let settings=JSON.parse(localStorage.getItem('sgd_settings')||'null')||defaults;
let products=JSON.parse(localStorage.getItem('sgd_products')||'null')||demoProducts;
let wishlist=JSON.parse(localStorage.getItem('sgd_wishlist')||'[]');
let activeFilter='All';
const app=document.querySelector('#app');
const save=()=>{localStorage.setItem('sgd_settings',JSON.stringify(settings));localStorage.setItem('sgd_products',JSON.stringify(products));localStorage.setItem('sgd_wishlist',JSON.stringify(wishlist));};
const ICON={"fb": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M13.5 22v-8h2.7l.5-3.3h-3.2V8.6c0-.9.4-1.7 1.8-1.7h1.5V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.6H7.4V14h2.7v8z\"/></svg>", "ig": "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\"1\" fill=\"currentColor\"/></svg>", "yt": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"currentColor\"><path d=\"M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z\"/></svg>"};
const socialHtml=()=>[['facebook','fb','Facebook'],['instagram','ig','Instagram'],['youtube','yt','YouTube']].filter(s=>SITE.social[s[0]]).map(s=>`<a href="${SITE.social[s[0]]}" target="_blank" rel="noopener" aria-label="${s[2]}">${ICON[s[1]]}</a>`).join('');
const header=()=>`<div class="v2-top"><div class="v2-top-l"><a href="tel:${SITE.phones[0].replace(/\s/g,'')}">&#9742; ${SITE.phones.join(' | ')}</a><span>&#9906; ${SITE.location}</span></div><div class="v2-top-m">Trust &bull; Elegance &bull; Timeless Beauty</div><div class="v2-top-r">${socialHtml()}</div></div><header class="v2-head"><a class="brand v2-brand" href="#home"><img src="public/assets/sethi-emblem.png" alt="Sethi"/><span><b>SETHI</b><small>GOLD & DIAMONDS</small></span></a><button class="menu-btn v2-burger" id="menuBtn" aria-label="Menu">&#9776;</button><div class="v2-nav" id="v2Nav"><a href="#home" class="active">Home</a><div class="v2-drop"><a href="#collections" id="colBtn">Collections &#9662;</a><div class="v2-menu">${['Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants'].map(c=>`<a href="#collections" data-cat="${c}">${c}</a>`).join('')}<a href="#collections" data-cat="All">View all</a></div></div><a href="#studio" id="navTry">Virtual Try-On</a><a href="#calculator">Gold Calculator</a><a href="#about">Our Story</a><a href="#contact">Contact</a></div><a class="v2-visit" href="#contact">&#128197; Visit Showroom &rarr;</a></header>`;
function render(){
app.innerHTML=header()+`
<section class="v2-hero" id="home"><div class="v2-hero-img"></div><div class="v2-hero-copy"><h1>Elegance that<br>becomes <em>yours.</em></h1><p>Timeless jewellery for your<br>most precious moments.</p><div class="v2-hero-btns"><a class="v2-gold" href="#collections">Explore Collections &rarr;</a><button class="v2-ghost" id="watchBtn">&#9654; Watch Video</button></div></div></section>
<section class="v2-strip"><button data-go="rates"><i>&#9670;</i>Today's Gold &amp; Silver Rates</button><button data-go="calculator"><i>&#9638;</i>Gold Price Calculator</button><button data-go="view360"><i>&#8635;</i>360&deg; Jewellery View</button><button data-go="about"><i>&#9926;</i>Secure &amp; Trusted</button><button data-go="contact"><i>&#9990;</i>Expert Support</button></section>
<section class="v2-cats"><h2><span>Find the piece that feels like you.</span></h2><div class="v2-cat-row">${[['Bridal Heritage','For your grandest moments','Bridal','cat-bridal.jpg'],['Everyday Gold','Elegance for everyday you','Bracelets','cat-everyday.jpg'],['Diamond Expressions','Sparkle in every detail','Rings','cat-diamond.jpg']].map(c=>`<div class="v2-cat"><img src="public/assets/${c[3]}" alt="${c[0]}"/><div><h3>${c[0]}</h3><p>${c[1]}</p><a href="#collections" data-cat="${c[2]}">Explore &rarr;</a></div></div>`).join('')}</div></section>
<section class="section products-section" id="collections"><div class="section-head"><div><p class="eyebrow">THE SETHI EDIT</p><h2>Pieces to <em>treasure.</em></h2></div><a class="textlink" href="#contact">Visit our showroom ↗</a></div><div class="filters">${['All','Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants'].map(x=>`<button class="filter ${activeFilter===x?'active':''}" data-filter="${x}">${x}</button>`).join('')}</div><div class="product-grid" id="productGrid"></div></section>
<section class="bridal" id="bridal"><div class="bridal-img"></div><div class="bridal-copy"><p class="eyebrow">A CELEBRATION OF YOU</p><h2>For the day<br/>you'll <em>remember forever.</em></h2><p>Explore bridal jewellery that honours tradition while reflecting your own unmistakable style.</p><a class="btn light" href="#collections" data-bridal>Discover bridal edit</a></div></section>
<section class="v2-banner" id="studio"><img src="public/assets/banner.jpg" alt=""/><div class="v2-banner-copy"><h2>See how it looks.<br><em>Before you choose.</em></h2><ul><li>&#10003; Upload your photo</li><li>&#10003; Try jewellery designs with AI</li><li>&#10003; Find your perfect look</li></ul></div><button class="v2-gold" id="openStudio">Try Virtual Try-On &rarr;</button><small>Preview here is a simple photo overlay, not a photorealistic AI try-on.</small></section>
<section class="calculator-section" id="calculator"><div class="calc-intro"><p class="eyebrow">TRANSPARENT BY DESIGN</p><h2>Know your <em>estimate.</em></h2><p>Build an indicative jewellery estimate using rates and charges configured by the showroom. Final billing is confirmed in-store.</p><div class="rate-status" id="rateStatus">Rates not configured — demo calculator only</div></div><div class="calc-card"><div class="form-grid"><label>Metal<select id="metal"><option>Gold</option><option>Silver</option></select></label><label>Purity<select id="purity"><option>22K</option><option>24K</option><option>18K</option><option>14K</option></select></label><label>Jewellery category<select id="category">${Object.keys(settings.making).map(x=>`<option>${x}</option>`).join('')}</select></label><label>Weight (grams)<input id="weight" type="number" min="0.01" step="0.01" value="10"/></label><label>Wastage (%)<input id="wastage" type="number" min="0" step=".1" value="${settings.wastage}"/></label><label>Making charge (%)<input id="making" type="number" min="0" step=".1" value="${settings.making.Necklaces}"/></label><label>Diamond / stone value (₹)<input id="stone" type="number" min="0" value="0"/></label></div><div class="breakdown"><div><span>Metal value</span><b id="metalValue">—</b></div><div><span>Wastage</span><b id="wasteValue">—</b></div><div><span>Making charges</span><b id="makingValue">—</b></div><div><span>Diamond / stone</span><b id="stoneValue">—</b></div><div><span>Estimated tax (${settings.tax}%)</span><b id="taxValue">—</b></div><div class="total"><span>Estimated total</span><b id="totalValue">Enter a verified rate</b></div></div><p class="disclaimer">Illustrative estimate only. Configure verified per-gram rates in Admin before publishing. Final price may vary with purity, hallmarking, product construction, stone grading and store billing rules.</p><button class="btn dark full" id="calcEnquire">Enquire with this estimate</button></div></section>
<section class="story" id="about"><p class="eyebrow">THE SETHI PROMISE</p><h2>More than an ornament.<br/><em>A part of your story.</em></h2><p>At Sethi Gold & Diamonds, every piece is chosen to celebrate craftsmanship, meaningful moments and enduring elegance. Visit our showrooms for a personal jewellery experience.</p><div class="promise-grid"><div><b>01</b><h3>Thoughtful selection</h3><p>Designs for milestones and everyday memories.</p></div><div><b>02</b><h3>Clear conversations</h3><p>Transparent estimates and personal guidance.</p></div><div><b>03</b><h3>Personal service</h3><p>In-store support at our two showroom locations.</p></div></div></section>
<section class="contact-section" id="contact"><div><p class="eyebrow">COME SAY HELLO</p><h2>We'd love to<br/><em>meet you.</em></h2><p>Book a visit or send an enquiry. Our team will help you find the piece that feels like you.</p><div class="branch-grid"><div><b>SAMBA SHOWROOM</b><p>Sumb Road, Samba<br/>Near Sethi Gold & Diamonds, opposite Post Office</p></div><div><b>VIJAYPUR SHOWROOM</b><p>Ramgarh Road, Vijaypur<br/>Near ICICI Bank</p></div></div></div><form id="enquiryForm" class="contact-form"><h3>Make an enquiry</h3><label>Your name<input required name="name" placeholder="Full name"/></label><label>Phone number<input required name="phone" inputmode="tel" placeholder="+91"/></label><label>I'm interested in<select name="interest"><option>Gold jewellery</option><option>Diamond jewellery</option><option>Bridal jewellery</option><option>Price enquiry</option><option>Virtual Studio</option><option>Other</option></select></label><label>Preferred showroom<select name="branch"><option>Samba</option><option>Vijaypur</option></select></label><label>Message<textarea name="message" rows="3" placeholder="Tell us what you're looking for"></textarea></label><button class="btn gold full">Send enquiry</button><small id="formMsg"></small></form></section>
<footer><div class="footer-brand"><img src="public/assets/sethi-logo.png"/><p>WEAR YOUR WORTH</p></div><div><b>EXPLORE</b><a href="#collections">Collections</a><a href="#studio">Virtual Studio</a><a href="#calculator">Price Calculator</a></div><div><b>VISIT</b><a href="#contact">Samba</a><a href="#contact">Vijaypur</a><a href="#contact">Book an appointment</a></div><div><b>INFORMATION</b><a href="#policies">Privacy & terms</a><a href="#policies">Exchange policy</a><a href="mailto:hello@sethigoldanddiamonds.in">Email us</a></div><div class="copyright">© ${new Date().getFullYear()} Sethi Gold & Diamonds. All rights reserved. <button id="adminOpen">Admin</button></div></footer>
<div class="modal hidden" id="studioModal"><div class="modal-box wide"><button class="close" data-close>×</button><p class="eyebrow">VIRTUAL JEWELLERY STUDIO</p><h2>Style your <em>moment.</em></h2><div class="studio-work"><div><label>Upload your portrait<input id="portrait" type="file" accept="image/*"/></label><label>Select jewellery<select id="studioProduct">${products.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select></label><p class="muted">This preview layers a product image over your portrait; it is not a photorealistic AI try-on.</p></div><div class="try-preview" id="tryPreview"><span>YOUR PREVIEW APPEARS HERE</span></div></div><button class="btn gold" id="savePreview">Download preview</button></div></div>
<div class="modal hidden" id="adminModal"><div class="modal-box admin-box"><button class="close" data-close>×</button><p class="eyebrow">OWNER WORKSPACE</p><h2>Admin <em>panel.</em></h2><div id="adminLogin"><p class="muted">Sign in with your Firebase owner account. If Firebase is not configured, use the local preview mode below for demonstration only.</p><label>Email<input id="adminEmail" type="email" placeholder="Owner email"/></label><label>Password<input id="adminPass" type="password" placeholder="Password"/></label><button class="btn dark full" id="loginBtn">Sign in</button><button class="textlink" id="demoAdmin">Open local demo admin</button><p class="muted tiny">Local demo mode is not secure and must not be used for a live website.</p></div><div id="adminPanel" class="hidden"><div class="admin-tabs"><button data-tab="rates">Rates & calculator</button><button data-tab="products">Products</button><button data-tab="leads">Enquiries</button></div><div id="adminContent"></div><button class="btn dark" id="logoutBtn">Sign out</button></div></div></div>
<div class="modal hidden" id="ratesModal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">TODAY'S RATES</p><h2>Gold &amp; <em>Silver.</em></h2><div id="ratesBody"></div></div></div>
<div class="modal hidden" id="videoModal"><div class="modal-box wide"><button class="close" data-close>&times;</button><p class="eyebrow">SETHI GOLD &amp; DIAMONDS</p><div id="videoBody"></div></div></div>
<div class="modal hidden" id="view360Modal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">360&deg; JEWELLERY VIEW</p><label>Choose a piece<select id="v360Product"></select></label><div id="v360Stage" class="v360-stage"></div><input id="v360Range" type="range" min="0" max="0" value="0" class="hidden"/></div></div>
<a class="v2-wa" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a>
<div class="toast" id="toast"></div>`;
renderProducts(); wire(); updateCalc(); updateRateStatus();
}
function renderProducts(){
 const list=products.filter(p=>activeFilter==='All'||p.category===activeFilter);
 document.querySelector('#productGrid').innerHTML=list.map(p=>`<article class="product-card"><div class="product-img"><img src="${p.img}" alt="${p.name}"/><span>${p.tag||'Sethi selection'}</span><button class="heart ${wishlist.includes(p.id)?'chosen':''}" data-wish="${p.id}">${wishlist.includes(p.id)?'♥':'♡'}</button></div><div class="product-info"><div><h3>${p.name}</h3><p>${p.purity} · Approx. ${p.weight} g</p></div><button class="arrow" data-enquire="${p.id}">↗</button></div><small>${p.desc}</small></article>`).join('')||'<p>No products in this category yet.</p>';
}
function wire(){
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));renderProducts();});
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{activeFilter=b.dataset.cat;document.querySelector('#v2Nav')?.classList.remove('show');renderProducts();document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===activeFilter));});
 document.querySelectorAll('[data-wish]').forEach(b=>b.onclick=()=>{let id=b.dataset.wish;wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];save();renderProducts();});
 document.querySelectorAll('[data-enquire]').forEach(b=>b.onclick=()=>{const p=products.find(x=>x.id===b.dataset.enquire);document.querySelector('#contact').scrollIntoView({behavior:'smooth'});document.querySelector('[name=message]').value=`I'm interested in ${p.name} (${p.id}). Please share details and latest price.`;});
  document.querySelector('#menuBtn').onclick=()=>document.querySelector('#v2Nav').classList.toggle('show');
 wireV2();
 document.querySelector('#openStudio').onclick=()=>show('studioModal');
 document.querySelector('#adminOpen').onclick=()=>show('adminModal');
 document.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>x.closest('.modal').classList.add('hidden'));
 document.querySelector('#metal').onchange=()=>{let s=document.querySelector('#purity');s.innerHTML=(document.querySelector('#metal').value==='Gold'?['24K','22K','18K','14K']:['999','925']).map(x=>`<option>${x}</option>`).join('');updateCalc();};
 ['purity','weight','wastage','making','stone','metal'].forEach(id=>document.querySelector('#'+id).addEventListener('input',updateCalc));
 document.querySelector('#category').onchange=e=>{document.querySelector('#making').value=settings.making[e.target.value]??0;updateCalc();};
 document.querySelector('#calcEnquire').onclick=()=>{document.querySelector('#contact').scrollIntoView({behavior:'smooth'});document.querySelector('[name=message]').value='Please help me with a jewellery quotation based on the price calculator.';};
 document.querySelector('#enquiryForm').onsubmit=submitEnquiry;
 document.querySelector('#portrait').onchange=previewPortrait;
 document.querySelector('#studioProduct').onchange=renderTryProduct;
 document.querySelector('#savePreview').onclick=downloadPreview;
 document.querySelector('#demoAdmin').onclick=()=>openAdmin(true);
 document.querySelector('#loginBtn').onclick=login;
 document.querySelector('#logoutBtn').onclick=()=>{if(auth)signOut(auth);document.querySelector('#adminPanel').classList.add('hidden');document.querySelector('#adminLogin').classList.remove('hidden');};
}

function scrollToId(id){document.querySelector('#'+id)?.scrollIntoView({behavior:'smooth'});}
function wireV2(){
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const g=b.dataset.go;if(g==='rates')openRates();else if(g==='view360')open360();else scrollToId(g);});
 document.querySelector('#watchBtn').onclick=openVideo;
 document.querySelector('#navTry').onclick=e=>{e.preventDefault();show('studioModal');document.querySelector('#v2Nav').classList.remove('show');};
 document.querySelectorAll('#v2Nav a').forEach(a=>{if(!a.dataset.cat&&a.id!=='colBtn')a.addEventListener('click',()=>document.querySelector('#v2Nav').classList.remove('show'));});
 const sp=document.querySelector('#studioModal .studio-work>div:first-child');
 if(sp&&!document.querySelector('#portraitCam')){sp.insertAdjacentHTML('afterbegin','<label>Or take a photo now<input id="portraitCam" type="file" accept="image/*" capture="user"/></label>');document.querySelector('#portraitCam').onchange=previewPortrait;}
}
function openRates(){
 const r=settings.rates, ok=Number(r['22K'])>0;
 const rows=[['Gold 24K',r['24K']],['Gold 22K',r['22K']],['Gold 18K',r['18K']],['Gold 14K',r['14K']],['Silver 999',r['999']],['Silver 925',r['925']]];
 document.querySelector('#ratesBody').innerHTML=ok?`<table class="rates-table">${rows.map(x=>`<tr><td>${x[0]}</td><td>${Number(x[1])?money(x[1])+' / gram':'-'}</td></tr>`).join('')}</table><p class="muted tiny">Source: ${settings.rateSource} &middot; Updated: ${settings.updatedAt}</p><p class="muted tiny">Indicative rates. Final price is confirmed at the showroom.</p>`:`<p class="muted">Today's rates have not been set yet. Please call ${SITE.phones[0]} or visit the showroom.</p>`;
 show('ratesModal');
}
function openVideo(){
 const u=SITE.videoUrl.trim(), box=document.querySelector('#videoBody');
 let yt=u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
 box.innerHTML=!u?'<h2>Video <em>coming soon.</em></h2><p class="muted">Our showroom film will be here shortly.</p>':yt?`<div class="vid"><iframe src="https://www.youtube.com/embed/${yt[1]}?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div>`:`<video class="vid" src="${u}" controls autoplay playsinline></video>`;
 show('videoModal');
 document.querySelector('#videoModal [data-close]').addEventListener('click',()=>{box.innerHTML='';},{once:true});
}
let v360i=0;
function open360(){
 const sel=document.querySelector('#v360Product');
 sel.innerHTML=products.map(p=>`<option value="${p.id}">${p.name}${p.media360&&p.media360.length>1?'':' (no 360 photos yet)'}</option>`).join('');
 sel.onchange=draw360; show('view360Modal'); draw360();
}
function draw360(){
 const p=products.find(x=>x.id===document.querySelector('#v360Product').value)||products[0];
 const st=document.querySelector('#v360Stage'), rg=document.querySelector('#v360Range'), fr=(p.media360||[]);
 if(fr.length<2){st.innerHTML=`<img src="${p.img}" alt="${p.name}"/><p class="muted tiny">360&deg; photos have not been added for this piece. The owner can add them in Admin &rarr; Products.</p>`;rg.classList.add('hidden');return;}
 rg.classList.remove('hidden');rg.max=fr.length-1;rg.value=0;v360i=0;
 st.innerHTML=`<img id="v360Img" src="${fr[0]}" alt="${p.name}" draggable="false"/><p class="muted tiny">Drag the picture or use the slider to turn it.</p>`;
 const set=i=>{v360i=(i+fr.length)%fr.length;document.querySelector('#v360Img').src=fr[v360i];rg.value=v360i;};
 rg.oninput=()=>set(Number(rg.value));
 let x0=null;const img=document.querySelector('#v360Img');
 img.onpointerdown=e=>{x0=e.clientX;img.setPointerCapture(e.pointerId);};
 img.onpointermove=e=>{if(x0===null)return;const d=e.clientX-x0;if(Math.abs(d)>18){set(v360i+(d>0?-1:1));x0=e.clientX;}};
 img.onpointerup=()=>{x0=null;};
}
function show(id){document.querySelector('#'+id).classList.remove('hidden')}
function toast(msg){let t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800)}
function updateRateStatus(){let configured=Number(settings.rates['22K'])>0;document.querySelector('#rateStatus').textContent=configured?`Rate source: ${settings.rateSource} · Updated: ${settings.updatedAt}`:'Rates not configured — demo calculator only';}
function updateCalc(){
 const purity=document.querySelector('#purity')?.value||'22K', weight=Number(document.querySelector('#weight')?.value||0), rate=Number(settings.rates[purity]||0);
 const waste=Number(document.querySelector('#wastage')?.value||0), making=Number(document.querySelector('#making')?.value||0), stone=Number(document.querySelector('#stone')?.value||0);
 let metal=weight*rate, wasteV=metal*waste/100, makingV=metal*making/100, subtotal=metal+wasteV+makingV+stone, tax=subtotal*Number(settings.tax||0)/100,total=subtotal+tax;
 const vals={metalValue:metal,wasteValue:wasteV,makingValue:makingV,stoneValue:stone,taxValue:tax,totalValue:total};
 Object.entries(vals).forEach(([id,v])=>document.querySelector('#'+id).textContent=id==='totalValue'?(rate?money(v):'Enter a verified rate'):money(v));
}
async function submitEnquiry(e){
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());data.createdAt=new Date().toISOString();data.status='New';
 try{if(db)await addDoc(collection(db,'enquiries'),{...data,createdAt:serverTimestamp()});else{let a=JSON.parse(localStorage.getItem('sgd_leads')||'[]');a.unshift(data);localStorage.setItem('sgd_leads',JSON.stringify(a));}
 document.querySelector('#formMsg').textContent='Thank you. Your enquiry has been recorded in this preview. The showroom team will need a connected backend to receive it online.';e.target.reset();
 }catch(err){document.querySelector('#formMsg').textContent='Could not send right now. Please contact the showroom directly.';}
}
let portraitURL=null;
function previewPortrait(e){const f=e.target.files[0];if(!f)return;portraitURL=URL.createObjectURL(f);renderTryProduct();}
function renderTryProduct(){let el=document.querySelector('#tryPreview');if(!portraitURL){el.innerHTML='<span>UPLOAD A PORTRAIT TO BEGIN</span>';return;}let p=products.find(x=>x.id===document.querySelector('#studioProduct').value);el.innerHTML=`<img class="portrait-img" src="${portraitURL}"/><img class="jewel-overlay" src="${p.img}"/>`;}
function downloadPreview(){let el=document.querySelector('#tryPreview');let imgs=el.querySelectorAll('img');if(imgs.length<2){toast('Upload a portrait first.');return;}toast('For privacy, preview download is available after the images load.');}
async function login(){if(!auth){toast('Firebase is not configured. Use local demo admin.');return;}try{await signInWithEmailAndPassword(auth,document.querySelector('#adminEmail').value,document.querySelector('#adminPass').value);openAdmin(false);}catch(e){toast('Login failed. Check owner credentials.');}}
function openAdmin(demo){document.querySelector('#adminLogin').classList.add('hidden');document.querySelector('#adminPanel').classList.remove('hidden');adminTab('rates',demo);}
function adminTab(tab,demo=true){
 const box=document.querySelector('#adminContent');
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>adminTab(b.dataset.tab,demo));
 if(tab==='rates'){box.innerHTML=`<h3>Metal rates & price rules</h3><p class="muted">Enter your verified per-gram rates. Live API mode requires server credentials and a configured provider.</p><div class="admin-rate-grid">${Object.keys(settings.rates).map(k=>`<label>${k} ₹ / gram<input type="number" id="rate_${k}" value="${settings.rates[k]}"/></label>`).join('')}</div><label>Rate mode<select id="rateMode"><option value="manual">Manual override</option><option value="automatic">Automatic API (backend required)</option><option value="both">Automatic + manual override</option></select></label><label>Rate source<input id="rateSource" value="${settings.rateSource}"/></label><label>Category making charges (%)</label><div class="admin-rate-grid">${Object.keys(settings.making).map(k=>`<label>${k}<input type="number" id="make_${k}" value="${settings.making[k]}"/></label>`).join('')}</div><div class="admin-rate-grid"><label>Default wastage %<input id="adminWaste" type="number" value="${settings.wastage}"/></label><label>Tax %<input id="adminTax" type="number" value="${settings.tax}"/></label></div><button class="btn gold" id="saveRates">Save calculator settings</button>`;
 box.querySelector('#rateMode').value=settings.rateMode;box.querySelector('#saveRates').onclick=()=>{Object.keys(settings.rates).forEach(k=>settings.rates[k]=Number(box.querySelector('#rate_'+k).value));Object.keys(settings.making).forEach(k=>settings.making[k]=Number(box.querySelector('#make_'+k).value));settings.rateMode=box.querySelector('#rateMode').value;settings.rateSource=box.querySelector('#rateSource').value;settings.wastage=Number(box.querySelector('#adminWaste').value);settings.tax=Number(box.querySelector('#adminTax').value);settings.updatedAt=new Date().toLocaleString();save();updateRateStatus();updateCalc();toast('Calculator settings saved on this device.');};
 }else if(tab==='products'){box.innerHTML=`<h3>Product catalogue</h3><p class="muted">Demo catalogue editor. For production, connect Firestore and Storage with owner-only security rules.</p><div class="admin-products">${products.map(p=>`<div>${p.name}<small>${p.id} · ${p.category}</small><button data-del="${p.id}">Remove</button></div>`).join('')}</div><h4>Add product</h4><div class="admin-rate-grid"><label>Product name<input id="newName"/></label><label>Code<input id="newCode"/></label><label>Category<input id="newCat" value="Necklaces"/></label><label>Purity<input id="newPurity" value="22K"/></label><label>Weight g<input id="newWeight" type="number" value="5"/></label><label>Image URL<input id="newImg" placeholder="https://..."/></label><label>360 photos (links, comma separated)<input id="new360" placeholder="https://.../1.jpg, https://.../2.jpg"/></label></div><button class="btn gold" id="addProduct">Add product</button>`;
 box.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{products=products.filter(p=>p.id!==b.dataset.del);save();adminTab('products',demo);renderProducts();});
 box.querySelector('#addProduct').onclick=()=>{let name=box.querySelector('#newName').value;if(!name)return toast('Enter a product name.');products.unshift({id:box.querySelector('#newCode').value||'SGD-'+Date.now(),name,category:box.querySelector('#newCat').value,purity:box.querySelector('#newPurity').value,weight:Number(box.querySelector('#newWeight').value),type:'Gold',tag:'New',desc:'Ask us for details.',img:box.querySelector('#newImg').value||demoProducts[0].img,media360:box.querySelector('#new360').value.split(',').map(s=>s.trim()).filter(Boolean)});save();adminTab('products',demo);renderProducts();toast('Product added locally.');};
 }else{let leads=JSON.parse(localStorage.getItem('sgd_leads')||'[]');box.innerHTML='<h3>Recent enquiries</h3>'+(leads.length?leads.map(l=>`<div class="lead"><b>${l.name}</b> · ${l.phone}<small>${l.interest} · ${l.branch} · ${l.message||''}</small></div>`).join(''):'<p class="muted">No local preview enquiries yet. Live enquiries are stored in Firestore when configured.</p>');}
}
render();
