import {wireTryon} from './tryon.js';
// Plain browser version: no build step needed. Firebase loads from Google's CDN only when a config is provided.
const firebaseConfig = window.SETHI_FIREBASE_CONFIG || null;
let db=null, auth=null, FB={}, adminUser=null;
if(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.includes("YOUR_")){
  try{
    const V='https://www.gstatic.com/firebasejs/11.0.2/';
    const [A,Au,F]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-firestore.js')]);
    const app=A.initializeApp(firebaseConfig); auth=Au.getAuth(app); db=F.getFirestore(app);
    FB={...Au,...F};
  }catch(e){ console.warn('Firebase not loaded',e); db=null; auth=null; }
}
// ===== Default website details. After Firebase is connected, change them from Admin > Website instead. =====
const SITE={
  phones:['+91 9682143939','+91 9018403620'],
  whatsapp:'919682143939',
  email:'hello@sethigoldanddiamonds.in',
  location:'Samba, Jammu & Kashmir',
  tagline:'Trust \u2022 Elegance \u2022 Timeless Beauty',
  heroLine1:'Elegance that', heroLine2:'becomes', heroEm:'yours.',
  heroSub:'Timeless jewellery for your most precious moments.',
  about:'At Sethi Gold & Diamonds, every piece is chosen to celebrate craftsmanship, meaningful moments and enduring elegance. Visit our showrooms for a personal jewellery experience.',
  branches:[{name:'SAMBA SHOWROOM',addr:'Sumb Road, Samba\nNear Sethi Gold & Diamonds, opposite Post Office'},{name:'VIJAYPUR SHOWROOM',addr:'Ramgarh Road, Vijaypur\nNear ICICI Bank'}],
  social:{facebook:'',instagram:'',youtube:''},
  videoUrl:''
};
try{Object.assign(SITE,JSON.parse(localStorage.getItem('sgd_site')||'{}'));}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cloud=()=>!!(db&&adminUser);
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
const header=()=>`<div class="v2-top"><div class="v2-top-l"><a href="tel:${SITE.phones[0].replace(/\s/g,'')}">&#9742; ${SITE.phones.map(esc).join(' | ')}</a><span>&#9906; ${esc(SITE.location)}</span></div><div class="v2-top-m">${esc(SITE.tagline)}</div><div class="v2-top-r">${socialHtml()}</div></div><header class="v2-head"><a class="brand v2-brand" href="#home"><img src="public/assets/sethi-emblem.png" alt="Sethi"/><span><b>SETHI</b><small>GOLD & DIAMONDS</small></span></a><button class="menu-btn v2-burger" id="menuBtn" aria-label="Menu">&#9776;</button><div class="v2-nav" id="v2Nav"><a href="#home" class="active">Home</a><div class="v2-drop"><a href="#collections" id="colBtn">Collections &#9662;</a><div class="v2-menu">${['Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants'].map(c=>`<a href="#collections" data-cat="${c}">${c}</a>`).join('')}<a href="#collections" data-cat="All">View all</a></div></div><a href="#studio" id="navTry">Virtual Try-On</a><a href="#calculator">Gold Calculator</a><a href="#about">Our Story</a><a href="#contact">Contact</a></div><button class="v2-acct" id="acctBtn">Login / Sign up</button><button class="v2-acct" id="adminTop">Admin login</button><a class="v2-visit" href="#contact">&#128197; Visit Showroom &rarr;</a></header>`;
function render(){
app.innerHTML=header()+`
<section class="v2-hero" id="home"><div class="v2-hero-img"></div><div class="v2-hero-copy"><h1>${esc(SITE.heroLine1)}<br>${esc(SITE.heroLine2)} <em>${esc(SITE.heroEm)}</em></h1><p>${esc(SITE.heroSub)}</p><div class="v2-hero-btns"><a class="v2-gold" href="#collections">Explore Collections &rarr;</a><button class="v2-ghost" id="watchBtn">&#9654; Watch Video</button></div></div></section>
<section class="v2-strip"><button data-go="rates"><i>&#9670;</i>Today's Gold &amp; Silver Rates</button><button data-go="calculator"><i>&#9638;</i>Gold Price Calculator</button><button data-go="view360"><i>&#8635;</i>360&deg; Jewellery View</button><button data-go="about"><i>&#9926;</i>Secure &amp; Trusted</button><button data-go="contact"><i>&#9990;</i>Expert Support</button></section>
<section class="v2-cats"><h2><span>Find the piece that feels like you.</span></h2><div class="v2-cat-row">${[['Bridal Heritage','For your grandest moments','Bridal','cat-bridal.jpg'],['Everyday Gold','Elegance for everyday you','Bracelets','cat-everyday.jpg'],['Diamond Expressions','Sparkle in every detail','Rings','cat-diamond.jpg']].map(c=>`<div class="v2-cat"><img src="public/assets/${c[3]}" alt="${c[0]}"/><div><h3>${c[0]}</h3><p>${c[1]}</p><a href="#collections" data-cat="${c[2]}">Explore &rarr;</a></div></div>`).join('')}</div></section>
<section class="section products-section" id="collections"><div class="section-head"><div><p class="eyebrow">THE SETHI EDIT</p><h2>Pieces to <em>treasure.</em></h2></div><a class="textlink" href="#contact">Visit our showroom ↗</a></div><div class="filters">${['All','Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants'].map(x=>`<button class="filter ${activeFilter===x?'active':''}" data-filter="${x}">${x}</button>`).join('')}</div><div class="product-grid" id="productGrid"></div></section>
<section class="bridal" id="bridal"><div class="bridal-img"></div><div class="bridal-copy"><p class="eyebrow">A CELEBRATION OF YOU</p><h2>For the day<br/>you'll <em>remember forever.</em></h2><p>Explore bridal jewellery that honours tradition while reflecting your own unmistakable style.</p><a class="btn light" href="#collections" data-bridal>Discover bridal edit</a></div></section>
<section class="v2-banner" id="studio"><img src="public/assets/banner.jpg" alt=""/><div class="v2-banner-copy"><h2>See how it looks.<br><em>Before you choose.</em></h2><ul><li>&#10003; Upload your photo</li><li>&#10003; Try jewellery designs with AI</li><li>&#10003; Find your perfect look</li></ul></div><button class="v2-gold" id="openStudio">Try Virtual Try-On &rarr;</button><small>Preview here is a simple photo overlay, not a photorealistic AI try-on.</small></section>
<section class="calculator-section" id="calculator"><div class="calc-intro"><p class="eyebrow">TRANSPARENT BY DESIGN</p><h2>Know your <em>estimate.</em></h2><p>Build an indicative jewellery estimate using rates and charges configured by the showroom. Final billing is confirmed in-store.</p><div class="rate-status" id="rateStatus">Rates not configured — demo calculator only</div></div><div class="calc-card"><div class="form-grid"><label>Metal<select id="metal"><option>Gold</option><option>Silver</option></select></label><label>Purity<select id="purity"><option>22K</option><option>24K</option><option>18K</option><option>14K</option></select></label><label>Jewellery category<select id="category">${Object.keys(settings.making).map(x=>`<option>${x}</option>`).join('')}</select></label><label>Weight (grams)<input id="weight" type="number" min="0.01" step="0.01" value="10"/></label><label>Wastage (%)<input id="wastage" type="number" min="0" step=".1" value="${settings.wastage}"/></label><label>Making charge (%)<input id="making" type="number" min="0" step=".1" value="${settings.making.Necklaces}"/></label><label>Diamond / stone value (₹)<input id="stone" type="number" min="0" value="0"/></label></div><div class="breakdown"><div><span>Metal value</span><b id="metalValue">—</b></div><div><span>Wastage</span><b id="wasteValue">—</b></div><div><span>Making charges</span><b id="makingValue">—</b></div><div><span>Diamond / stone</span><b id="stoneValue">—</b></div><div><span>Estimated tax (${settings.tax}%)</span><b id="taxValue">—</b></div><div class="total"><span>Estimated total</span><b id="totalValue">Enter a verified rate</b></div></div><p class="disclaimer">Illustrative estimate only. Configure verified per-gram rates in Admin before publishing. Final price may vary with purity, hallmarking, product construction, stone grading and store billing rules.</p><button class="btn dark full" id="calcEnquire">Enquire with this estimate</button></div></section>
<section class="story" id="about"><p class="eyebrow">THE SETHI PROMISE</p><h2>More than an ornament.<br/><em>A part of your story.</em></h2><p>${esc(SITE.about)}</p><div class="promise-grid"><div><b>01</b><h3>Thoughtful selection</h3><p>Designs for milestones and everyday memories.</p></div><div><b>02</b><h3>Clear conversations</h3><p>Transparent estimates and personal guidance.</p></div><div><b>03</b><h3>Personal service</h3><p>In-store support at our two showroom locations.</p></div></div></section>
<section class="contact-section" id="contact"><div><p class="eyebrow">COME SAY HELLO</p><h2>We'd love to<br/><em>meet you.</em></h2><p>Book a visit or send an enquiry. Our team will help you find the piece that feels like you.</p><div class="branch-grid">${SITE.branches.map(b=>`<div><b>${esc(b.name)}</b><p>${esc(b.addr).replace(/\n/g,'<br>')}</p></div>`).join('')}</div><form id="enquiryForm" class="contact-form"><h3>Make an enquiry</h3><label>Your name<input required name="name" placeholder="Full name"/></label><label>Phone number<input required name="phone" inputmode="tel" placeholder="+91"/></label><label>I'm interested in<select name="interest"><option>Gold jewellery</option><option>Diamond jewellery</option><option>Bridal jewellery</option><option>Price enquiry</option><option>Virtual Studio</option><option>Other</option></select></label><label>Preferred showroom<select name="branch">${SITE.branches.map(b=>`<option>${esc(b.name.replace(/ showroom/i,''))}</option>`).join('')}</select></label><label>Message<textarea name="message" rows="3" placeholder="Tell us what you're looking for"></textarea></label><button class="btn gold full">Send enquiry</button><small id="formMsg"></small></form></section>
<footer><div class="footer-brand"><img src="public/assets/sethi-logo.png"/><p>WEAR YOUR WORTH</p></div><div><b>EXPLORE</b><a href="#collections">Collections</a><a href="#studio">Virtual Studio</a><a href="#calculator">Price Calculator</a></div><div><b>VISIT</b><a href="#contact">Samba</a><a href="#contact">Vijaypur</a><a href="#contact">Book an appointment</a></div><div><b>INFORMATION</b><a href="#policies">Privacy & terms</a><a href="#policies">Exchange policy</a><a href="mailto:${esc(SITE.email)}">Email us</a></div><div class="copyright">© ${new Date().getFullYear()} Sethi Gold & Diamonds. All rights reserved. <button id="adminOpen">Admin</button></div></footer>
<div class="modal hidden" id="studioModal"><div class="modal-box wide"><button class="close" data-close>×</button><p class="eyebrow">VIRTUAL JEWELLERY STUDIO</p><h2>Style your <em>moment.</em></h2><div class="studio-work"><div><label>Upload your portrait<input id="portrait" type="file" accept="image/*"/></label><label>Select jewellery<select id="studioProduct">${products.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label><p class="muted">Use a front-facing photo with your ears and neck visible. Your photo stays on your device.</p></div><div class="try-preview" id="tryPreview"><canvas id="tryCanvas" hidden></canvas></div></div><p id="tryNote" class="muted">Upload a photo to begin.</p><label>Size<input id="trySize" type="range" min="50" max="180" value="100"/></label><label>Move up or down<input id="tryDrop" type="range" min="-20" max="30" value="0"/></label><button class="btn gold" id="savePreview">Download preview</button></div></div>
<div class="modal hidden" id="adminModal"><div class="modal-box admin-box"><button class="close" data-close>×</button><p class="eyebrow">OWNER WORKSPACE</p><h2>Admin <em>panel.</em></h2><div id="adminLogin"><p class="muted">Sign in with your Firebase owner account. If Firebase is not configured, use the local preview mode below for demonstration only.</p><label>Email<input id="adminEmail" type="email" placeholder="Owner email"/></label><label>Password<input id="adminPass" type="password" placeholder="Password"/></label><button class="btn dark full" id="loginBtn">Sign in</button>${auth?'':'<button class="textlink" id="demoAdmin">Open local demo admin</button><p class="muted tiny">Local demo mode is not secure and must not be used for a live website.</p>'}</div><div id="adminPanel" class="hidden"><div class="admin-tabs"><button data-tab="site">Website</button><button data-tab="rates">Rates & calculator</button><button data-tab="products">Products</button><button data-tab="leads">Enquiries</button><button data-tab="customers">Customers</button></div><div id="adminContent"></div><button class="btn dark" id="logoutBtn">Sign out</button></div></div></div>
<div class="modal hidden" id="ratesModal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">TODAY'S RATES</p><h2>Gold &amp; <em>Silver.</em></h2><div id="ratesBody"></div></div></div>
<div class="modal hidden" id="videoModal"><div class="modal-box wide"><button class="close" data-close>&times;</button><p class="eyebrow">SETHI GOLD &amp; DIAMONDS</p><div id="videoBody"></div></div></div>
<div class="modal hidden" id="view360Modal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">360&deg; JEWELLERY VIEW</p><label>Choose a piece<select id="v360Product"></select></label><div id="v360Stage" class="v360-stage"></div><input id="v360Range" type="range" min="0" max="0" value="0" class="hidden"/></div></div>
<a class="v2-wa" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a>
<div class="modal hidden" id="otpModal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">LOGIN OR CREATE YOUR ACCOUNT</p><h2>Your <em>account.</em></h2><label>Email<input id="custEmail" type="email" autocomplete="email"/></label><label>Password (6 characters or more)<input id="custPass" type="password"/></label><button class="btn dark full" id="emailIn">Log in</button><button class="btn gold full" id="emailUp">Create account</button><button class="textlink" id="emailReset">Forgot password?</button><h3>Or use a mobile OTP</h3><p class="muted">New here? Your account is created automatically when you verify. We send a one-time password (OTP) to your mobile number.</p><label>Your name<input id="otpName" placeholder="Full name"/></label><label>Mobile number<input id="otpPhone" inputmode="numeric" maxlength="10" placeholder="10-digit number"/></label><label class="chk"><input type="checkbox" id="otpConsent"/> I agree that Sethi Gold &amp; Diamonds may contact me on this number about my enquiry, and that my number is stored for this purpose.</label><button class="btn dark full" id="otpSend">Send OTP</button><label>OTP<input id="otpCode" inputmode="numeric" maxlength="6" placeholder="6-digit OTP"/></label><button class="btn gold full" id="otpVerify">Verify</button><p class="muted tiny" id="otpMsg"></p></div></div>
<div id="recaptcha"></div>
<div class="toast" id="toast"></div>`;
renderProducts(); wire(); updateCalc(); updateRateStatus();
}
function renderProducts(){
 const list=products.filter(p=>activeFilter==='All'||p.category===activeFilter);
 document.querySelector('#productGrid').innerHTML=list.map(p=>`<article class="product-card"><div class="product-img"><img src="${esc(p.img)}" alt="${esc(p.name)}"/><span>${esc(p.tag||'Sethi selection')}</span><button class="heart ${wishlist.includes(p.id)?'chosen':''}" data-wish="${esc(p.id)}">${wishlist.includes(p.id)?'♥':'♡'}</button></div><div class="product-info"><div><h3>${esc(p.name)}</h3><p>${esc(p.purity)} · Approx. ${esc(p.weight)} g</p></div><button class="arrow" data-enquire="${esc(p.id)}">↗</button></div><small>${esc(p.desc)}</small></article>`).join('')||'<p>No products in this category yet.</p>';
}
function wire(){
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));renderProducts();});
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{activeFilter=b.dataset.cat;document.querySelector('#v2Nav')?.classList.remove('show');renderProducts();document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===activeFilter));});
 document.querySelectorAll('[data-wish]').forEach(b=>b.onclick=()=>{let id=b.dataset.wish;wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];save();renderProducts();});
 document.querySelectorAll('[data-enquire]').forEach(b=>b.onclick=()=>{const p=products.find(x=>x.id===b.dataset.enquire);document.querySelector('#contact').scrollIntoView({behavior:'smooth'});document.querySelector('[name=message]').value=`I'm interested in ${p.name} (${p.id}). Please share details and latest price.`;});
  document.querySelector('#menuBtn').onclick=()=>document.querySelector('#v2Nav').classList.toggle('show');
 wireV2();
 wireTryon();
 document.querySelector('#openStudio').onclick=()=>needOtp(()=>show('studioModal'));
 document.querySelector('#otpSend').onclick=sendOtp;const ab=document.querySelector('#acctBtn');if(ab){ab.onclick=acctClick;updateAcct();}document.querySelector('#otpVerify').onclick=checkOtp;
 document.querySelector('#adminOpen').onclick=document.querySelector('#adminTop').onclick=()=>show('adminModal');
 document.querySelector('#emailIn').onclick=()=>emailAuth(false);document.querySelector('#emailUp').onclick=()=>emailAuth(true);document.querySelector('#emailReset').onclick=resetPass;
 document.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>x.closest('.modal').classList.add('hidden'));
 document.querySelector('#metal').onchange=()=>{let s=document.querySelector('#purity');s.innerHTML=(document.querySelector('#metal').value==='Gold'?['24K','22K','18K','14K']:['999','925']).map(x=>`<option>${x}</option>`).join('');updateCalc();};
 ['purity','weight','wastage','making','stone','metal'].forEach(id=>document.querySelector('#'+id).addEventListener('input',updateCalc));
 document.querySelector('#category').onchange=e=>{document.querySelector('#making').value=settings.making[e.target.value]??0;updateCalc();};
 document.querySelector('#calcEnquire').onclick=()=>{document.querySelector('#contact').scrollIntoView({behavior:'smooth'});document.querySelector('[name=message]').value='Please help me with a jewellery quotation based on the price calculator.';};
 document.querySelector('#enquiryForm').onsubmit=submitEnquiry;
 const da=document.querySelector('#demoAdmin');if(da)da.onclick=()=>openAdmin(true);
 document.querySelector('#loginBtn').onclick=login;
 document.querySelector('#logoutBtn').onclick=()=>{if(adminUser&&auth){FB.signOut(auth);adminUser=null;}document.querySelector('#adminPanel').classList.add('hidden');document.querySelector('#adminLogin').classList.remove('hidden');};
}

function scrollToId(id){document.querySelector('#'+id)?.scrollIntoView({behavior:'smooth'});}
function wireV2(){
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const g=b.dataset.go;if(g==='rates')openRates();else if(g==='view360')open360();else scrollToId(g);});
 document.querySelector('#watchBtn').onclick=openVideo;
 document.querySelector('#navTry').onclick=e=>{e.preventDefault();needOtp(()=>show('studioModal'));document.querySelector('#v2Nav').classList.remove('show');};
 document.querySelectorAll('#v2Nav a').forEach(a=>{if(!a.dataset.cat&&a.id!=='colBtn')a.addEventListener('click',()=>document.querySelector('#v2Nav').classList.remove('show'));});
 const sp=document.querySelector('#studioModal .studio-work>div:first-child');
 if(sp&&!document.querySelector('#portraitCam')){sp.insertAdjacentHTML('afterbegin','<label>Or take a photo now<input id="portraitCam" type="file" accept="image/*" capture="user"/></label>');document.querySelector('#portraitCam').onchange=e=>document.querySelector('#portrait').onchange(e);}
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
 sel.innerHTML=products.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}${p.media360&&p.media360.length>1?'':' (no 360 photos yet)'}</option>`).join('');
 sel.onchange=draw360; show('view360Modal'); draw360();
}
function draw360(){
 const p=products.find(x=>x.id===document.querySelector('#v360Product').value)||products[0];
 const st=document.querySelector('#v360Stage'), rg=document.querySelector('#v360Range'), fr=(p.media360||[]);
 if(fr.length<2){st.innerHTML=`<img src="${esc(p.img)}" alt="${esc(p.name)}"/><p class="muted tiny">360&deg; photos have not been added for this piece. The owner can add them in Admin &rarr; Products.</p>`;rg.classList.add('hidden');return;}
 rg.classList.remove('hidden');rg.max=fr.length-1;rg.value=0;v360i=0;
 st.innerHTML=`<img id="v360Img" src="${esc(fr[0])}" alt="${esc(p.name)}" draggable="false"/><p class="muted tiny">Drag the picture or use the slider to turn it.</p>`;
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
 e.preventDefault();const form=e.target;const data=Object.fromEntries(new FormData(form).entries());
 const send=async()=>{
  const msg=document.querySelector('#formMsg');
  const rec={name:data.name,phone:data.phone,interest:data.interest,branch:data.branch,message:data.message||'',status:'New',createdAt:Date.now()};
  try{
   if(db){rec.verifiedPhone=verifiedPhone()||'';await FB.addDoc(FB.collection(db,'enquiries'),rec);msg.textContent='Thank you. Your enquiry has reached the showroom team. We will contact you soon.';}
   else{let a=JSON.parse(localStorage.getItem('sgd_leads')||'[]');a.unshift(rec);localStorage.setItem('sgd_leads',JSON.stringify(a));msg.textContent='Thank you. Your enquiry has been recorded in this preview. The showroom team will need a connected backend to receive it online.';}
   form.reset();
  }catch(err){msg.textContent='Could not send right now. Please call the showroom: '+SITE.phones[0];}
 };
 if(auth)needOtp(send,data.phone);else send();
}
// ---- customer mobile OTP (Firebase phone sign-in) ----
let otpAfter=null,confirmation=null,rv=null;
const verifiedPhone=()=>auth?.currentUser?.phoneNumber||auth?.currentUser?.email||null;
const otpMsg=t=>{document.querySelector('#otpMsg').textContent=t;};
function updateAcct(){const b=document.querySelector('#acctBtn');if(!b)return;const p=verifiedPhone();b.textContent=p?'Log out':'Login / Sign up';b.title=p||'';}
function acctClick(){if(!auth){toast('Login is not set up yet: add the API key in firebase-config.js.');return;}if(verifiedPhone()){if(confirm('Log out of your account?')){FB.signOut(auth).then(()=>{updateAcct();toast('Logged out.');});}}else needOtp(()=>{},'');}
function needOtp(after,prefill){
 if(!auth){after();return;}
 if(verifiedPhone()){after();return;}
 otpAfter=after;confirmation=null;otpMsg('');
 document.querySelector('#otpPhone').value=(prefill||'').replace(/\D/g,'').slice(-10);
 show('otpModal');
}
async function sendOtp(){
 const n=document.querySelector('#otpPhone').value.replace(/\D/g,'');
 if(!/^[6-9]\d{9}$/.test(n))return otpMsg('Enter a valid 10-digit mobile number.');
 if(document.querySelector('#otpName').value.trim().length<2)return otpMsg('Enter your name.');
 if(!document.querySelector('#otpConsent').checked)return otpMsg('Please tick the consent box.');
 otpMsg('Sending OTP...');
 try{
  if(!rv)rv=new FB.RecaptchaVerifier(auth,'recaptcha',{size:'invisible'});
  confirmation=await FB.signInWithPhoneNumber(auth,'+91'+n,rv);
  otpMsg('OTP sent to +91 '+n+'. Enter it below.');
 }catch(err){otpMsg('Could not send OTP ('+(err.code||err.message)+'). Please try again.');try{rv&&rv.clear();}catch(x){}rv=null;}
}
async function checkOtp(){
 const code=document.querySelector('#otpCode').value.trim();
 if(!confirmation)return otpMsg('Tap Send OTP first.');
 if(code.length<6)return otpMsg('Enter the 6-digit OTP.');
 try{
  const r=await confirmation.confirm(code);
  try{await FB.setDoc(FB.doc(db,'customers',r.user.uid),{name:document.querySelector('#otpName').value.trim(),phone:r.user.phoneNumber,consentAt:Date.now(),consentText:'Agreed to be contacted on this number about enquiries; number stored for this purpose.',lastVerifiedAt:Date.now()},{merge:true});}catch(x){}
  document.querySelector('#otpModal').classList.add('hidden');updateAcct();toast('Mobile verified. Welcome!');
  const f=otpAfter;otpAfter=null;if(f)f();
 }catch(err){otpMsg('Wrong or expired OTP. Please try again.');}
}
async function emailAuth(isNew){
 const e=document.querySelector('#custEmail').value.trim(),p=document.querySelector('#custPass').value;
 if(!e||p.length<6)return otpMsg('Enter your email and a password of 6 or more characters.');
 try{
  await (isNew?FB.createUserWithEmailAndPassword:FB.signInWithEmailAndPassword)(auth,e,p);
  document.querySelector('#otpModal').classList.add('hidden');updateAcct();toast('Logged in. Welcome!');
  const f=otpAfter;otpAfter=null;if(f)f();
 }catch(err){otpMsg(err.code==='auth/email-already-in-use'?'This email already has an account. Tap Log in.':isNew?'Could not create the account ('+err.code+').':'Wrong email or password.');}
}
async function resetPass(){
 const e=document.querySelector('#custEmail').value.trim();if(!e)return otpMsg('Enter your email first.');
 try{await FB.sendPasswordResetEmail(auth,e);otpMsg('If this email has an account, a reset link has been sent.');}catch(err){otpMsg('Could not send the link ('+err.code+').');}
}
async function login(){
 if(!auth){toast('Firebase is not configured. Use local demo admin.');return;}
 try{
  const r=await FB.signInWithEmailAndPassword(auth,document.querySelector('#adminEmail').value.trim(),document.querySelector('#adminPass').value);
  const ad=await FB.getDoc(FB.doc(db,'admins',r.user.uid));
  if(!ad.exists()){await FB.signOut(auth);toast('This account is not an admin.');return;}
  adminUser=r.user;openAdmin(false);
 }catch(e){console.warn(e);alert('Login failed: '+(e.code||e.message));}
}
function openAdmin(demo){document.querySelector('#adminLogin').classList.add('hidden');document.querySelector('#adminPanel').classList.remove('hidden');adminTab('site',demo);}
function reopenAdmin(tab){render();show('adminModal');openAdmin(!cloud());adminTab(tab,!cloud());}
const val=(box,id)=>box.querySelector('#'+id).value.trim();
function fileToDataUrl(file,max=900,q=.8){return new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',q));};img.onerror=rej;img.src=u;});}
async function loadProducts(force){
 if(!db)return;
 try{
  const ps=await FB.getDocs(FB.collection(db,'products'));const list=[];ps.forEach(x=>list.push({...x.data(),id:x.id}));
  list.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  if(list.length)products=list;else if(force)products=demoProducts;
 }catch(e){console.warn('Could not load products',e);}
}
async function loadRemote(){
 if(!db)return;
 try{
  const c=await FB.getDoc(FB.doc(db,'site','config'));
  if(c.exists()){const d=c.data();
   for(const k of ['phones','whatsapp','email','location','tagline','heroLine1','heroLine2','heroEm','heroSub','about','branches','videoUrl'])if(d[k]!==undefined&&d[k]!==null&&d[k]!=='')SITE[k]=d[k];
   if(d.social)SITE.social={...SITE.social,...d.social};
   if(d.rates)settings.rates={...settings.rates,...d.rates};
   if(d.making)settings.making={...settings.making,...d.making};
   for(const k of ['wastage','tax','rateMode','rateSource'])if(d[k]!==undefined)settings[k]=d[k];
   if(d.ratesUpdatedAt)settings.updatedAt=d.ratesUpdatedAt;
  }
 }catch(e){console.warn('Could not load site settings',e);}
 await loadProducts(false);
}
const fmtDate=t=>t?new Date(t).toLocaleString('en-IN'):'';
async function adminTab(tab,demo=true){
 const box=document.querySelector('#adminContent');
 document.querySelectorAll('[data-tab]').forEach(b=>{b.onclick=()=>adminTab(b.dataset.tab,demo);b.classList.toggle('on',b.dataset.tab===tab);});
 const banner=cloud()?'<p class="muted tiny">Connected: changes are live on your website for every visitor.</p>':'<p class="muted tiny">Demo mode: changes stay in this browser only.</p>';
 if(tab==='site'){
  const S=SITE,b1=S.branches[0]||{name:'',addr:''},b2=S.branches[1]||{name:'',addr:''};
  box.innerHTML=banner+`<h3>Website details</h3><div class="admin-rate-grid"><label>Top line (tagline)<input id="f_tagline" value="${esc(S.tagline)}"/></label><label>Location<input id="f_location" value="${esc(S.location)}"/></label><label>Phone numbers (comma separated)<input id="f_phones" value="${esc(S.phones.join(', '))}"/></label><label>WhatsApp number with 91<input id="f_wa" value="${esc(S.whatsapp)}"/></label><label>Email<input id="f_email" value="${esc(S.email)}"/></label><label>Video link (YouTube or .mp4)<input id="f_video" value="${esc(S.videoUrl)}"/></label><label>Facebook link<input id="f_fb" value="${esc(S.social.facebook)}"/></label><label>Instagram link<input id="f_ig" value="${esc(S.social.instagram)}"/></label><label>YouTube link<input id="f_yt" value="${esc(S.social.youtube)}"/></label></div><h4>Homepage heading</h4><div class="admin-rate-grid"><label>Line 1<input id="f_h1" value="${esc(S.heroLine1)}"/></label><label>Line 2<input id="f_h2" value="${esc(S.heroLine2)}"/></label><label>Gold word<input id="f_hem" value="${esc(S.heroEm)}"/></label><label>Sub-heading<input id="f_hsub" value="${esc(S.heroSub)}"/></label></div><label>Our Story text<textarea id="f_about" rows="4">${esc(S.about)}</textarea></label><h4>Showrooms</h4><div class="admin-rate-grid"><label>Showroom 1 name<input id="b1n" value="${esc(b1.name)}"/></label><label>Showroom 1 address<textarea id="b1a" rows="2">${esc(b1.addr)}</textarea></label><label>Showroom 2 name<input id="b2n" value="${esc(b2.name)}"/></label><label>Showroom 2 address<textarea id="b2a" rows="2">${esc(b2.addr)}</textarea></label></div><button class="btn gold" id="saveSite">Save website details</button>`;
  box.querySelector('#saveSite').onclick=async()=>{
   const s={tagline:val(box,'f_tagline'),location:val(box,'f_location'),phones:val(box,'f_phones').split(',').map(x=>x.trim()).filter(Boolean),whatsapp:val(box,'f_wa').replace(/\D/g,''),email:val(box,'f_email'),videoUrl:val(box,'f_video'),social:{facebook:val(box,'f_fb'),instagram:val(box,'f_ig'),youtube:val(box,'f_yt')},heroLine1:val(box,'f_h1'),heroLine2:val(box,'f_h2'),heroEm:val(box,'f_hem'),heroSub:val(box,'f_hsub'),about:val(box,'f_about'),branches:[{name:val(box,'b1n'),addr:val(box,'b1a')},{name:val(box,'b2n'),addr:val(box,'b2a')}].filter(x=>x.name||x.addr)};
   if(!s.phones.length)return toast('Enter at least one phone number.');
   Object.assign(SITE,s);
   if(cloud()){try{await FB.setDoc(FB.doc(db,'site','config'),s,{merge:true});toast('Saved. Your website is updated.');}catch(e){toast('Could not save: '+(e.code||e.message));return;}}
   else{localStorage.setItem('sgd_site',JSON.stringify(SITE));toast('Saved on this device (demo mode).');}
   reopenAdmin('site');
  };
 }else if(tab==='rates'){
  box.innerHTML=banner+`<h3>Metal rates & price rules</h3><p class="muted">Enter your verified per-gram rates. Automatic rates need a paid rate provider and server setup.</p><div class="admin-rate-grid">${Object.keys(settings.rates).map(k=>`<label>${esc(k)} ₹ / gram<input type="number" id="rate_${esc(k)}" value="${Number(settings.rates[k])||0}"/></label>`).join('')}</div><label>Rate source<input id="rateSource" value="${esc(settings.rateSource)}"/></label><label>Category making charges (%)</label><div class="admin-rate-grid">${Object.keys(settings.making).map(k=>`<label>${esc(k)}<input type="number" id="make_${esc(k)}" value="${Number(settings.making[k])||0}"/></label>`).join('')}</div><div class="admin-rate-grid"><label>Default wastage %<input id="adminWaste" type="number" value="${Number(settings.wastage)||0}"/></label><label>Tax %<input id="adminTax" type="number" value="${Number(settings.tax)||0}"/></label></div><button class="btn gold" id="saveRates">Save rates and charges</button>`;
  box.querySelector('#saveRates').onclick=async()=>{
   Object.keys(settings.rates).forEach(k=>settings.rates[k]=Number(box.querySelector('#rate_'+k).value));Object.keys(settings.making).forEach(k=>settings.making[k]=Number(box.querySelector('#make_'+k).value));
   settings.rateSource=box.querySelector('#rateSource').value;settings.wastage=Number(box.querySelector('#adminWaste').value);settings.tax=Number(box.querySelector('#adminTax').value);settings.updatedAt=new Date().toLocaleString('en-IN');
   if(cloud()){try{await FB.setDoc(FB.doc(db,'site','config'),{rates:settings.rates,making:settings.making,wastage:settings.wastage,tax:settings.tax,rateSource:settings.rateSource,ratesUpdatedAt:settings.updatedAt},{merge:true});toast('Saved. New rates are live.');}catch(e){toast('Could not save: '+(e.code||e.message));return;}}
   else{save();toast('Settings saved on this device (demo mode).');}
   updateRateStatus();updateCalc();
  };
 }else if(tab==='products'){
  box.innerHTML=banner+`<h3>Product catalogue</h3><div class="admin-products">${products.map(p=>`<div>${esc(p.name)}<small>${esc(p.id)} · ${esc(p.category)}</small><button data-del="${esc(p.id)}">Remove</button></div>`).join('')}</div><h4>Add product</h4><div class="admin-rate-grid"><label>Product name<input id="newName"/></label><label>Code<input id="newCode"/></label><label>Category<select id="newCat">${['Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants','Chains','Other'].map(c=>`<option>${c}</option>`).join('')}</select></label><label>Purity<input id="newPurity" value="22K"/></label><label>Weight g<input id="newWeight" type="number" value="5"/></label><label>Short description<input id="newDesc"/></label><label>Photo (choose from phone or computer)<input id="newFile" type="file" accept="image/*"/></label><label>Or photo link<input id="newImg" placeholder="https://..."/></label><label>360 photos (links, comma separated)<input id="new360" placeholder="https://.../1.jpg, https://.../2.jpg"/></label></div><button class="btn gold" id="addProduct">Add product</button>`;
  box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
   if(cloud()){try{await FB.deleteDoc(FB.doc(db,'products',b.dataset.del));await loadProducts(true);}catch(e){return toast('Could not remove: '+(e.code||e.message));}}
   else{products=products.filter(p=>p.id!==b.dataset.del);save();}
   adminTab('products',demo);renderProducts();
  });
  box.querySelector('#addProduct').onclick=async()=>{
   const name=val(box,'newName');if(!name)return toast('Enter a product name.');
   let img=val(box,'newImg');const f=box.querySelector('#newFile').files[0];
   try{if(f)img=await fileToDataUrl(f);}catch(e){return toast('Could not read that photo.');}
   if(!img)return toast('Add a photo or a photo link.');
   const id=(val(box,'newCode')||'SGD-'+Date.now()).replace(/[^\w-]/g,'-');
   const p={id,name,category:val(box,'newCat'),purity:val(box,'newPurity'),weight:Number(val(box,'newWeight'))||0,type:'Gold',tag:'New',desc:val(box,'newDesc')||'Ask us for details.',img,media360:val(box,'new360').split(',').map(s=>s.trim()).filter(Boolean),createdAt:Date.now()};
   if(cloud()){try{await FB.setDoc(FB.doc(db,'products',id),p);await loadProducts(true);}catch(e){return toast('Could not save: '+(e.code||e.message)+' (photo may be too large)');}}
   else{products.unshift(p);save();}
   adminTab('products',demo);renderProducts();toast(cloud()?'Product added and live.':'Product added locally.');
  };
 }else if(tab==='leads'){
  let leads=[];
  if(cloud()){try{const q=FB.query(FB.collection(db,'enquiries'),FB.orderBy('createdAt','desc'),FB.limit(200));const s=await FB.getDocs(q);s.forEach(x=>leads.push({...x.data(),_id:x.id}));}catch(e){box.innerHTML=banner+'<p class="muted">Could not load: '+esc(e.code||e.message)+'</p>';return;}}
  else leads=JSON.parse(localStorage.getItem('sgd_leads')||'[]');
  box.innerHTML=banner+'<h3>Enquiries ('+leads.length+')</h3>'+(leads.length?leads.map(l=>`<div class="lead"><b>${esc(l.name)}</b> · <a href="tel:${esc(l.phone)}">${esc(l.phone)}</a>${l.verifiedPhone?' <small>(OTP verified)</small>':''}<small>${esc(l.interest)} · ${esc(l.branch)} · ${esc(fmtDate(l.createdAt))}<br>${esc(l.message||'')}</small>${cloud()?`<button data-st="${esc(l._id)}" data-v="${l.status==='Done'?'New':'Done'}">${l.status==='Done'?'Reopen':'Mark done'}</button><button data-rm="${esc(l._id)}">Delete</button>`:''}<small>Status: ${esc(l.status||'New')}</small></div>`).join(''):'<p class="muted">No enquiries yet.</p>');
  box.querySelectorAll('[data-st]').forEach(b=>b.onclick=async()=>{try{await FB.updateDoc(FB.doc(db,'enquiries',b.dataset.st),{status:b.dataset.v});adminTab('leads',demo);}catch(e){toast('Could not update.');}});
  box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this enquiry?'))return;try{await FB.deleteDoc(FB.doc(db,'enquiries',b.dataset.rm));adminTab('leads',demo);}catch(e){toast('Could not delete.');}});
 }else{
  let list=[];
  if(cloud()){try{const s=await FB.getDocs(FB.collection(db,'customers'));s.forEach(x=>list.push(x.data()));}catch(e){box.innerHTML=banner+'<p class="muted">Could not load: '+esc(e.code||e.message)+'</p>';return;}}
  list.sort((a,b)=>(b.lastVerifiedAt||0)-(a.lastVerifiedAt||0));
  box.innerHTML=banner+'<h3>OTP-verified visitors ('+list.length+')</h3>'+(cloud()?(list.length?list.map(c=>`<div class="lead"><b>${esc(c.name||'')} ${esc(c.phone)}</b><small>Last verified ${esc(fmtDate(c.lastVerifiedAt))} · consent given ${esc(fmtDate(c.consentAt))}</small></div>`).join(''):'<p class="muted">No verified visitors yet.</p>'):'<p class="muted">Available once Firebase is connected.</p>');
 }
}
if(auth&&auth.authStateReady)await auth.authStateReady();
await loadRemote();
render();
if(location.hash==='#admin')show('adminModal');
