// Plain browser version: no build step needed. Firebase loads from Google's CDN only when a config is provided.
const firebaseConfig = window.SETHI_FIREBASE_CONFIG || null;
let db=null, auth=null, FB={}, adminUser=null, fbApp=null;
const USE_STORAGE=!!window.SETHI_USE_STORAGE;
if(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.includes("YOUR_")){
  try{
    const V='https://www.gstatic.com/firebasejs/11.0.2/';
    const [A,Au,F]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-firestore.js')]);
    const app=A.initializeApp(firebaseConfig); auth=Au.getAuth(app); db=F.getFirestore(app); fbApp=app;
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
  videoUrl:'',
  media:{}
};
const MEDIA_DEFAULT={hero:'public/assets/hero.jpg',catBridal:'public/assets/cat-bridal.jpg',catEveryday:'public/assets/cat-everyday.jpg',catDiamond:'public/assets/cat-diamond.jpg',banner:'public/assets/banner.jpg',bridalSec:'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=90',emblem:'public/assets/sethi-emblem.png',logo:'public/assets/sethi-logo.png'};
const mediaSrc=k=>(SITE.media&&SITE.media[k])||MEDIA_DEFAULT[k];
const setFavicon=()=>{try{const l=document.querySelector('link[rel=icon]');if(l)l.href=mediaSrc('emblem')}catch(e){}};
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
const CI={call:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.6 3.6a1 1 0 0 1-.25 1z"/></svg>',wa:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.800 14.200c-.25.700-1.400 1.300-1.900 1.350-.5.050-1.100.2-3.600-.8a12.300 12.300 0 0 1-5.100-4.500c-.4-.6-1.300-1.700-1.300-3.200s.8-2.200 1.100-2.500c.3-.3.600-.35.800-.35h.6c.2 0 .45-.1.7.5l.9 2.200c.1.200.1.400 0 .6l-.4.600c-.2.200-.4.400-.2.800.2.400.9 1.500 2 2.400 1.400 1.200 2.500 1.600 2.900 1.800.4.200.6.150.8-.1l.9-1.100c.2-.3.4-.2.700-.1l2.100 1c.3.150.5.200.6.300.1.150.1.800-.2 1.500z"/></svg>',mail:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'};
const connectHtml=()=>{const ph=(SITE.phones[0]||'').replace(/[^\d+]/g,'');const L=[];
 if(ph)L.push(['tel:'+ph,'Call us',CI.call,'']);
 if(SITE.whatsapp)L.push(['https://wa.me/'+SITE.whatsapp,'WhatsApp',CI.wa,'_blank']);
 if(SITE.email)L.push(['mailto:'+SITE.email,'Email',CI.mail,'']);
 L.push([SITE.social.facebook||'#','Facebook',ICON.fb,SITE.social.facebook?'_blank':'soon']);
 L.push([SITE.social.instagram||'#','Instagram',ICON.ig,SITE.social.instagram?'_blank':'soon']);
 if(SITE.social.youtube)L.push([SITE.social.youtube,'YouTube',ICON.yt,'_blank']);
 return '<div class="connect">'+L.map(l=>`<a href="${esc(l[0])}" ${l[3]==='_blank'?'target="_blank" rel="noopener"':l[3]==='soon'?'class="soon" onclick="alert(\'Our page is coming soon. Please call or WhatsApp us.\');return false"':''} aria-label="${l[1]}" title="${l[1]}"><i>${l[2]}</i><span>${l[1]}</span></a>`).join('')+'</div>'};
const header=()=>`<div class="v2-top"><div class="v2-top-l"><a href="tel:${SITE.phones[0].replace(/\s/g,'')}">&#9742; ${SITE.phones.map(esc).join(' | ')}</a><span>&#9906; ${esc(SITE.location)}</span></div><div class="v2-top-m">${esc(SITE.tagline)}</div><div class="v2-top-r">${socialHtml()}</div></div><header class="v2-head"><a class="brand v2-brand" href="#home"><img src="${esc(mediaSrc('emblem'))}" alt="Sethi"/><span><b>SETHI</b><small>GOLD & DIAMONDS</small></span></a><button class="menu-btn v2-burger" id="menuBtn" aria-label="Menu">&#9776;</button><div class="v2-nav" id="v2Nav"><a href="#home" class="active">Home</a><div class="v2-drop"><a href="#collections" id="colBtn">Collections &#9662;</a><div class="v2-menu">${['Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants'].map(c=>`<a href="#collections" data-cat="${c}">${c}</a>`).join('')}<a href="#collections" data-cat="All">View all</a></div></div><a href="#studio" id="navTry">Virtual Try-On</a><a href="#calculator">Gold Calculator</a><a href="#about">Our Story</a><a href="#contact">Contact</a></div>${auth?'<button class="v2-acct" id="acctBtn">Login / Sign up</button>':''}<a class="v2-visit" href="#contact">&#128197; Visit Showroom &rarr;</a></header>`;
function render(){setFavicon();
app.innerHTML=header()+`
<section class="v2-hero" id="home"><div class="v2-hero-img" style="background-image:url('${esc(mediaSrc('hero'))}')"></div><div class="v2-hero-copy"><h1>${esc(SITE.heroLine1)}<br>${esc(SITE.heroLine2)} <em>${esc(SITE.heroEm)}</em></h1><p>${esc(SITE.heroSub)}</p><div class="v2-hero-btns"><a class="v2-gold" href="#collections">Explore Collections &rarr;</a><button class="v2-ghost" id="watchBtn">&#9654; Watch Video</button></div></div></section>
<section class="v2-strip"><button data-go="rates"><i>&#9670;</i>Today's Gold &amp; Silver Rates</button><button data-go="calculator"><i>&#9638;</i>Gold Price Calculator</button><button data-go="view360"><i>&#8635;</i>360&deg; Jewellery View</button><button data-go="about"><i>&#9926;</i>Secure &amp; Trusted</button><button data-go="contact"><i>&#9990;</i>Expert Support</button></section>
<section class="v2-cats"><h2><span>Find the piece that feels like you.</span></h2><div class="v2-cat-row">${[['Bridal Heritage','For your grandest moments','Bridal','catBridal'],['Everyday Gold','Elegance for everyday you','Bracelets','catEveryday'],['Diamond Expressions','Sparkle in every detail','Rings','catDiamond']].map(c=>`<div class="v2-cat"><img src="${esc(mediaSrc(c[3]))}" alt="${c[0]}"/><div><h3>${c[0]}</h3><p>${c[1]}</p><a href="#collections" data-cat="${c[2]}">Explore &rarr;</a></div></div>`).join('')}</div></section>
<section class="section products-section" id="collections"><div class="section-head"><div><p class="eyebrow">THE SETHI EDIT</p><h2>Pieces to <em>treasure.</em></h2></div><a class="textlink" href="#contact">Visit our showroom ↗</a></div><div class="filters">${['All','Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants'].map(x=>`<button class="filter ${activeFilter===x?'active':''}" data-filter="${x}">${x}</button>`).join('')}</div><div class="product-grid" id="productGrid"></div></section>
<section class="bridal" id="bridal"><div class="bridal-img" style="background-image:url('${esc(mediaSrc('bridalSec'))}')"></div><div class="bridal-copy"><p class="eyebrow">A CELEBRATION OF YOU</p><h2>For the day<br/>you'll <em>remember forever.</em></h2><p>Explore bridal jewellery that honours tradition while reflecting your own unmistakable style.</p><a class="btn light" href="#collections" data-bridal>Discover bridal edit</a></div></section>
<section class="v2-banner" id="studio"><img src="${esc(mediaSrc('banner'))}" alt=""/><div class="v2-banner-copy"><h2>See how it looks.<br><em>Before you choose.</em></h2><ul><li>&#10003; Upload your photo</li><li>&#10003; Try jewellery designs with AI</li><li>&#10003; Find your perfect look</li></ul></div><button class="v2-gold" id="openStudio">Try Virtual Try-On &rarr;</button><small>AI-assisted preview. Actual size and shine may differ.</small></section>
<section class="calculator-section" id="calculator"><div class="calc-intro"><p class="eyebrow">TRANSPARENT BY DESIGN</p><h2>Know your <em>estimate.</em></h2><p>Build an indicative jewellery estimate using rates and charges configured by the showroom. Final billing is confirmed in-store.</p><div class="rate-status" id="rateStatus">Rates not configured — demo calculator only</div></div><div class="calc-card"><div class="form-grid"><label>Metal<select id="metal"><option>Gold</option><option>Silver</option></select></label><label>Purity<select id="purity"><option>22K</option><option>24K</option><option>18K</option><option>14K</option></select></label><label>Jewellery category<select id="category">${Object.keys(settings.making).map(x=>`<option>${x}</option>`).join('')}</select></label><label>Weight (grams)<input id="weight" type="number" min="0.01" step="0.01" value="10"/></label><label>Wastage (%)<input id="wastage" type="number" min="0" step=".1" value="${settings.wastage}"/></label><label>Making charge (%)<input id="making" type="number" min="0" step=".1" value="${settings.making.Necklaces}"/></label><label>Diamond / stone value (₹)<input id="stone" type="number" min="0" value="0"/></label></div><div class="breakdown"><div><span>Metal value</span><b id="metalValue">—</b></div><div><span>Wastage</span><b id="wasteValue">—</b></div><div><span>Making charges</span><b id="makingValue">—</b></div><div><span>Diamond / stone</span><b id="stoneValue">—</b></div><div><span>Estimated tax (${settings.tax}%)</span><b id="taxValue">—</b></div><div class="total"><span>Estimated total</span><b id="totalValue">Enter a verified rate</b></div></div><p class="disclaimer">Illustrative estimate only. Configure verified per-gram rates in Admin before publishing. Final price may vary with purity, hallmarking, product construction, stone grading and store billing rules.</p><button class="btn dark full" id="calcEnquire">Enquire with this estimate</button></div></section>
<section class="story" id="about"><p class="eyebrow">THE SETHI PROMISE</p><h2>More than an ornament.<br/><em>A part of your story.</em></h2><p>${esc(SITE.about)}</p><div class="promise-grid"><div><b>01</b><h3>Thoughtful selection</h3><p>Designs for milestones and everyday memories.</p></div><div><b>02</b><h3>Clear conversations</h3><p>Transparent estimates and personal guidance.</p></div><div><b>03</b><h3>Personal service</h3><p>In-store support at our two showroom locations.</p></div></div></section>
<section class="contact-section" id="contact"><div><p class="eyebrow">COME SAY HELLO</p><h2>We'd love to<br/><em>meet you.</em></h2><p>Book a visit or send an enquiry. Our team will help you find the piece that feels like you.</p>${connectHtml()}<div class="branch-grid">${SITE.branches.map(b=>`<div><b>${esc(b.name)}</b><p>${esc(b.addr).replace(/\n/g,'<br>')}</p></div>`).join('')}</div><form id="enquiryForm" class="contact-form"><h3>Make an enquiry</h3><label>Your name<input required name="name" placeholder="Full name"/></label><label>Phone number<input required name="phone" inputmode="tel" placeholder="+91"/></label><label>I'm interested in<select name="interest"><option>Gold jewellery</option><option>Diamond jewellery</option><option>Bridal jewellery</option><option>Price enquiry</option><option>Virtual Studio</option><option>Other</option></select></label><label>Preferred showroom<select name="branch">${SITE.branches.map(b=>`<option>${esc(b.name.replace(/ showroom/i,''))}</option>`).join('')}</select></label><label>Message<textarea name="message" rows="3" placeholder="Tell us what you're looking for"></textarea></label><button class="btn gold full">Send enquiry</button><small id="formMsg"></small></form></section>
<footer><div class="footer-brand"><img src="${esc(mediaSrc('logo'))}"/><p>WEAR YOUR WORTH</p>${connectHtml()}</div><div><b>EXPLORE</b><a href="#collections">Collections</a><a href="#studio">Virtual Studio</a><a href="#calculator">Price Calculator</a></div><div><b>VISIT</b><a href="#contact">Samba</a><a href="#contact">Vijaypur</a><a href="#contact">Book an appointment</a></div><div><b>INFORMATION</b><a href="privacy-policy.html">Privacy Policy</a><a href="terms-and-conditions.html">Terms &amp; Conditions</a><a href="refund-exchange-cancellation.html">Refund, Exchange &amp; Cancellation</a><a href="delete-account-data.html">Delete account &amp; data</a></div><div class="copyright">© ${new Date().getFullYear()} Sethi Gold & Diamonds. All rights reserved. <button id="adminOpen">Admin</button></div></footer>
<div class="modal hidden" id="studioModal"><div class="modal-box wide"><button class="close" data-close>×</button><p class="eyebrow">VIRTUAL JEWELLERY STUDIO</p><h2>Style your <em>moment.</em></h2><div class="studio-work"><div><label>Upload your portrait<input id="portrait" type="file" accept="image/*"/></label><label>Select jewellery<select id="studioProduct">${products.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label><p class="muted">AI finds your face to place earrings and necklaces. Your photo stays on your device. Size and look are approximate.</p></div><div class="try-preview" id="tryPreview"><span>YOUR PREVIEW APPEARS HERE</span></div></div><button class="btn gold" id="savePreview">Download preview</button></div></div>
<div class="modal hidden" id="adminModal"><div class="modal-box admin-box"><button class="close" data-close>×</button><p class="eyebrow">OWNER WORKSPACE</p><h2>Admin <em>panel.</em></h2><div id="adminLogin"><p class="muted">Sign in with your Firebase owner account. If Firebase is not configured, use the local preview mode below for demonstration only.</p><label>Email<input id="adminEmail" type="email" placeholder="Owner email"/></label><label>Password<input id="adminPass" type="password" placeholder="Password"/></label><button class="btn dark full" id="loginBtn">Sign in</button>${auth?'':'<button class="textlink" id="demoAdmin">Open local demo admin</button><p class="muted tiny">Local demo mode is not secure and must not be used for a live website.</p>'}</div><div id="adminPanel" class="hidden"><div class="admin-tabs"><button data-tab="site">Website</button><button data-tab="rates">Rates & calculator</button><button data-tab="products">Products</button><button data-tab="leads">Enquiries</button><button data-tab="customers">Customers</button></div><div id="adminContent"></div><button class="btn dark" id="logoutBtn">Sign out</button></div></div></div>
<div class="modal hidden" id="ratesModal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">TODAY'S RATES</p><h2>Gold &amp; <em>Silver.</em></h2><div id="ratesBody"></div></div></div>
<div class="modal hidden" id="videoModal"><div class="modal-box wide"><button class="close" data-close>&times;</button><p class="eyebrow">SETHI GOLD &amp; DIAMONDS</p><div id="videoBody"></div></div></div>
<div class="modal hidden" id="view360Modal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">360&deg; JEWELLERY VIEW</p><label>Choose a piece<select id="v360Product"></select></label><div id="v360Stage" class="v360-stage"></div><input id="v360Range" type="range" min="0" max="0" value="0" class="hidden"/></div></div>
<a class="v2-wa" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a>
<div class="modal hidden" id="otpModal"><div class="modal-box"><button class="close" data-close>&times;</button><p class="eyebrow">LOGIN OR CREATE YOUR ACCOUNT</p><h2>Verify your <em>mobile.</em></h2><p class="muted">New here? Your account is created automatically when you verify. We send a one-time password (OTP) to your mobile number.</p><label>Your name<input id="otpName" placeholder="Full name"/></label><label>Mobile number<input id="otpPhone" inputmode="numeric" maxlength="10" placeholder="10-digit number"/></label><label class="chk"><input type="checkbox" id="otpConsent"/> I agree that Sethi Gold &amp; Diamonds may contact me on this number about my enquiry, and that my number is stored for this purpose.</label><button class="btn dark full" id="otpSend">Send OTP</button><label>OTP<input id="otpCode" inputmode="numeric" maxlength="6" placeholder="6-digit OTP"/></label><button class="btn gold full" id="otpVerify">Verify</button><p class="muted tiny" id="otpMsg"></p></div></div>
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
 document.querySelector('#openStudio').onclick=()=>needOtp(()=>show('studioModal'));
 document.querySelector('#otpSend').onclick=sendOtp;const ab=document.querySelector('#acctBtn');if(ab){ab.onclick=acctClick;updateAcct();}document.querySelector('#otpVerify').onclick=checkOtp;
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
 sel.innerHTML=products.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}${(p.frames360&&(p.frames360.length||p.frames360>0))||(p.media360&&p.media360.length>1)?'':' (no 360 photos yet)'}</option>`).join('');
 sel.onchange=draw360; show('view360Modal'); draw360();
}
const frameCache={};
async function getFrames(p){
 if(Array.isArray(p.frames360)&&p.frames360.length)return p.frames360;
 if(typeof p.frames360==='number'&&p.frames360>0&&db){
  if(frameCache[p.id])return frameCache[p.id];
  try{const s=await FB.getDocs(FB.collection(db,'products',p.id,'frames'));const a=[];s.forEach(x=>a.push(x.data()));a.sort((x,y)=>x.order-y.order);return frameCache[p.id]=a.map(x=>x.data);}catch(e){return [];}
 }
 if(Array.isArray(p.media360)&&p.media360.length>1)return p.media360;
 return [];
}
async function draw360(){
 const p=products.find(x=>x.id===document.querySelector('#v360Product').value)||products[0];
 const st=document.querySelector('#v360Stage'), rg=document.querySelector('#v360Range'); st.innerHTML='<p class="muted tiny">Loading...</p>'; const fr=await getFrames(p);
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
const verifiedPhone=()=>auth&&auth.currentUser&&auth.currentUser.phoneNumber?auth.currentUser.phoneNumber:null;
const otpMsg=t=>{document.querySelector('#otpMsg').textContent=t;};
function updateAcct(){const b=document.querySelector('#acctBtn');if(!b)return;const p=verifiedPhone();b.textContent=p?('\u2713 '+p.slice(0,3)+' ******'+p.slice(-4)+' \u00b7 Log out'):'Login / Sign up';}
function acctClick(){if(verifiedPhone()){if(confirm('Log out of your account?')){FB.signOut(auth).then(()=>{updateAcct();toast('Logged out.');});}}else needOtp(()=>{},'');}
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
  try{rv&&rv.clear();}catch(x){}
  const slot=document.createElement('div');document.querySelector('#recaptcha').replaceChildren(slot);
  rv=new FB.RecaptchaVerifier(auth,slot,{size:'invisible'});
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
let portraitURL=null;
function previewPortrait(e){const f=e.target.files[0];if(!f)return;portraitURL=URL.createObjectURL(f);renderTryProduct();}
const TRY={face:null,cut:{},items:[],photo:null,job:0,size:1,turn:0,drag:null,at:null};
const loadSrc=src=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src;});
async function faceModel(){if(TRY.face)return TRY.face;const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';const V=await import(/* @vite-ignore */base+'/vision_bundle.mjs');const files=await V.FilesetResolver.forVisionTasks(base+'/wasm');return TRY.face=await V.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'IMAGE',numFaces:1});}
/* removes a plain background, starting from the edges */
function cutout(img){const c=document.createElement('canvas'),k=Math.min(1,700/Math.max(img.width,img.height));const w=c.width=Math.round(img.width*k),h=c.height=Math.round(img.height*k),g=c.getContext('2d');g.drawImage(img,0,0,w,h);const d=g.getImageData(0,0,w,h),a=d.data;if(a[3]<250)return c;const bg=[a[0],a[1],a[2]],seen=new Uint8Array(w*h),st=[];for(let x=0;x<w;x++)st.push(x,(h-1)*w+x);for(let y=0;y<h;y++)st.push(y*w,y*w+w-1);while(st.length){const p=st.pop();if(seen[p])continue;seen[p]=1;const i=p*4;if(Math.abs(a[i]-bg[0])+Math.abs(a[i+1]-bg[1])+Math.abs(a[i+2]-bg[2])>60)continue;a[i+3]=0;const x=p%w;if(x)st.push(p-1);if(x<w-1)st.push(p+1);if(p>=w)st.push(p-w);if(p<w*(h-1))st.push(p+w);}g.putImageData(d,0,0);return c;}
function drawTry(){const c=document.querySelector('#tryCanvas');if(!c)return;const g=c.getContext('2d');g.drawImage(TRY.photo,0,0,c.width,c.height);for(const it of TRY.items){const w=it.w*TRY.size,h=w*it.sh/it.sw;g.save();g.translate(it.x,it.y);g.rotate(it.a+TRY.turn);g.shadowColor='#0006';g.shadowBlur=6;g.shadowOffsetY=3;g.drawImage(it.img,it.sx,0,it.sw,it.sh,-w/2,it.top?0:-h/2,w,h);g.restore();}}
async function renderTryProduct(){const el=document.querySelector('#tryPreview');if(!portraitURL){el.innerHTML='<span>UPLOAD A PORTRAIT TO BEGIN</span>';return;}
 const job=++TRY.job;el.innerHTML='<span>FINDING YOUR FACE...</span>';const p=products.find(x=>x.id===document.querySelector('#studioProduct').value);
 let photo,jewel;try{photo=await loadSrc(portraitURL);jewel=TRY.cut[p.img]||(TRY.cut[p.img]=cutout(await loadSrc(p.img)));}catch(e){if(job===TRY.job)el.innerHTML='<span>THIS PICTURE COULD NOT BE LOADED</span>';return;}
 let lm=null,failed=false;try{lm=(await faceModel()).detect(photo).faceLandmarks[0];}catch(e){failed=true;}
 if(job!==TRY.job)return;
 const k=Math.min(1,1200/Math.max(photo.width,photo.height)),W=Math.round(photo.width*k),H=Math.round(photo.height*k);
 el.innerHTML=`<canvas id="tryCanvas" width="${W}" height="${H}" style="max-width:100%;max-height:100%;touch-action:none;cursor:move"></canvas>`;
 TRY.photo=photo;TRY.size=1;TRY.turn=0;const J={img:jewel,sx:0,sw:jewel.width,sh:jewel.height,a:0};
 let items=[{...J,x:W/2,y:H*.6,w:W*.35}];
 if(lm){const P=i=>({x:lm[i].x*W,y:lm[i].y*H}),L=P(234),R=P(454),nose=P(4),chin=P(152),top=P(10);const fw=Math.hypot(R.x-L.x,R.y-L.y),a=Math.atan2(R.y-L.y,R.x-L.x);
  if(p.category==='Earrings'){const pair=jewel.width>jewel.height*1.1,sw=pair?jewel.width/2:jewel.width;items=[177,401].map((n,i)=>{const q=P(n);return {...J,a,top:true,sx:pair?i*sw:0,sw,x:q.x+(q.x-nose.x)*.1,y:q.y+(q.y-nose.y)*.1,w:fw*.18};});}
  else if(['Necklaces','Bridal','Pendants','Chains'].includes(p.category)){const fh=Math.hypot(chin.x-top.x,chin.y-top.y),d=fh*(p.category==='Pendants'||p.category==='Chains'?.55:.38);items=[{...J,a,x:chin.x-Math.sin(a)*d,y:chin.y+Math.cos(a)*d,w:fw*(p.category==='Pendants'?.4:1)}];}}
 TRY.items=items;drawTry();
 const c=document.querySelector('#tryCanvas'),pos=e=>{const r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};};
 c.onpointerdown=e=>{const q=pos(e);TRY.drag=TRY.items.reduce((m,i)=>Math.hypot(i.x-q.x,i.y-q.y)<Math.hypot(m.x-q.x,m.y-q.y)?i:m);TRY.at=q;c.setPointerCapture(e.pointerId);};
 c.onpointermove=e=>{if(!TRY.drag)return;const q=pos(e);TRY.drag.x+=q.x-TRY.at.x;TRY.drag.y+=q.y-TRY.at.y;TRY.at=q;drawTry();};
 c.onpointerup=c.onpointercancel=()=>TRY.drag=null;
 let t=document.querySelector('#tryTools');if(!t){el.insertAdjacentHTML('afterend','<div id="tryTools" style="grid-column:1/-1"><p class="muted" id="tryMsg"></p><label>Size<input type="range" id="trySize" min="0.4" max="2.5" step="0.05"/></label><label>Rotate<input type="range" id="tryTurn" min="-1" max="1" step="0.02"/></label></div>');}
 const size=document.querySelector('#trySize'),turn=document.querySelector('#tryTurn');size.value=1;turn.value=0;size.oninput=()=>{TRY.size=+size.value;drawTry();};turn.oninput=()=>{TRY.turn=+turn.value;drawTry();};
 document.querySelector('#tryMsg').textContent=failed?'Auto placement could not load. Drag the jewellery into place.':!lm?'No face found. Drag the jewellery into place, or use a clear front-facing photo.':['Rings','Bracelets','Other'].includes(p.category)?'Drag this piece into place.':'Placed using AI face detection. Drag to adjust.';}
function downloadPreview(){const c=document.querySelector('#tryCanvas');if(!c){toast('Upload a portrait first.');return;}try{const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='sethi-try-on.png';a.click();}catch(e){toast('This product picture cannot be downloaded.');}}
async function login(){
 if(!auth){toast('Firebase is not configured. Use local demo admin.');return;}
 try{
  const r=await FB.signInWithEmailAndPassword(auth,document.querySelector('#adminEmail').value.trim(),document.querySelector('#adminPass').value);
  const ad=await FB.getDoc(FB.doc(db,'admins',r.user.uid));
  if(!ad.exists()){await FB.signOut(auth);toast('This account is not an admin.');return;}
  adminUser=r.user;openAdmin(false);
 }catch(e){toast('Login failed. Check owner credentials.');}
}
function openAdmin(demo){document.querySelector('#adminModal').classList.add('hidden');openWorkspace(demo);}
const val=(box,id)=>box.querySelector('#'+id).value.trim();
const fmtDate=t=>t?new Date(t).toLocaleString('en-IN'):'';
const slug=s=>String(s).replace(/[^\w-]/g,'-');

// ===== data loading =====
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
 try{const ms=await FB.getDocs(FB.collection(db,'media'));ms.forEach(x=>{const d=x.data();const v=d.url||d.data;if(v)SITE.media[x.id]=v;});}catch(e){console.warn('Could not load photos',e);}
 await loadProducts(false);
}

// ===== uploads =====
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);res(i);};i.onerror=()=>rej(new Error('Not a photo'));i.src=u;});}
async function compress(file,max,q,png){
 const img=await loadImg(file);const s=Math.min(1,max/Math.max(img.width,img.height));
 const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 const blob=await new Promise(r=>c.toBlob(r,png?'image/png':'image/jpeg',q));
 return {blob,dataUrl:c.toDataURL(png?'image/png':'image/jpeg',q)};
}
let SF=null,storageRef=null;
async function putFile(file,path,onProg){
 if(!SF){SF=await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-storage.js');storageRef=SF.getStorage(fbApp);}
 const r=SF.ref(storageRef,path);
 await new Promise((res,rej)=>{const t=SF.uploadBytesResumable(r,file,{contentType:file.type||'application/octet-stream'});t.on('state_changed',s=>onProg&&onProg(Math.round(100*s.bytesTransferred/s.totalBytes)),rej,res);});
 return SF.getDownloadURL(r);
}
async function saveMedia(key,file,max){
 const png=key==='emblem'||key==='logo';const {blob,dataUrl}=await compress(file,max,png?1:.8,png);
 let value=dataUrl;
 if(cloud()){
  if(USE_STORAGE){value=await putFile(blob,'media/'+key+'-'+Date.now()+(png?'.png':'.jpg'));await FB.setDoc(FB.doc(db,'media',key),{url:value,updatedAt:Date.now()});}
  else{if(dataUrl.length>900000)throw new Error('This photo is too big. Choose a smaller one.');await FB.setDoc(FB.doc(db,'media',key),{data:dataUrl,updatedAt:Date.now()});}
 }
 SITE.media[key]=value;render();
}
async function saveSiteFields(patch){
 Object.assign(SITE,patch);
 if(cloud())await FB.setDoc(FB.doc(db,'site','config'),patch,{merge:true});
 else localStorage.setItem('sgd_site',JSON.stringify(SITE));
 render();
}
function downloadCsv(name,rows){
 const csv=rows.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=name;a.click();
}

// ===== admin workspace =====
let admTab='dashboard',admDemo=false;
const NAV=[['dashboard','\u{1F4CA}','Dashboard'],['website','\u{1F310}','Website details'],['media','\u{1F5BC}\uFE0F','Photos & video'],['rates','\u{1F4B0}','Gold & silver rates'],['products','\u{1F48E}','Products'],['view360','\u{1F504}','360\u00B0 studio'],['leads','\u{1F4E9}','Enquiries'],['customers','\u{1F465}','Customers']];
function ensureAdminApp(){let a=document.querySelector('#adminApp');if(!a){a=document.createElement('div');a.id='adminApp';a.className='adm hidden';document.body.appendChild(a);}return a;}
function openWorkspace(demo){
 admDemo=demo;const a=ensureAdminApp();a.classList.remove('hidden');document.body.classList.add('adm-open');
 a.innerHTML=`<aside class="adm-side"><div class="adm-brand"><img src="${esc(mediaSrc('emblem'))}" alt=""/><div><b>SETHI</b><small>Admin workspace</small></div></div><nav>${NAV.map(n=>`<button data-nav="${n[0]}"><i>${n[1]}</i>${n[2]}</button>`).join('')}</nav><div class="adm-side-foot"><a href="./" target="_blank">\u2197 View website</a><button id="admOut">Log out</button></div></aside><div class="adm-shade"></div><main class="adm-main"><header class="adm-top"><button class="adm-burger" id="admBurger">\u2630</button><h1 id="admTitle"></h1><span class="adm-badge ${cloud()?'live':'demo'}">${cloud()?'\u25CF Live':'\u25CF Demo - this browser only'}</span><button class="adm-x" id="admClose" title="Close">\u00D7</button></header><section id="admBody" class="adm-body"></section></main>`;
 a.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{a.classList.remove('side-open');admGo(b.dataset.nav);});
 a.querySelector('#admBurger').onclick=()=>a.classList.toggle('side-open');
 a.querySelector('.adm-shade').onclick=()=>a.classList.remove('side-open');
 a.querySelector('#admClose').onclick=closeWorkspace;
 a.querySelector('#admOut').onclick=async()=>{if(adminUser&&auth){try{await FB.signOut(auth);}catch(e){}adminUser=null;}closeWorkspace();toast('Logged out.');};
 admGo('dashboard');
}
function closeWorkspace(){const a=document.querySelector('#adminApp');if(a)a.classList.add('hidden');document.body.classList.remove('adm-open');}
const REND={dashboard:admDash,website:admWebsite,media:admMedia,rates:admRates,products:admProducts,view360:admStudio,leads:admLeads,customers:admCustomers};
async function admGo(tab){
 admTab=tab;const a=document.querySelector('#adminApp');
 a.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('on',b.dataset.nav===tab));
 a.querySelector('#admTitle').textContent=NAV.find(n=>n[0]===tab)[2];
 const body=a.querySelector('#admBody');body.innerHTML='<p class="adm-muted">Loading...</p>';body.scrollTop=0;
 try{await REND[tab](body);}catch(e){body.innerHTML='<div class="adm-card"><h3>Something went wrong</h3><p class="adm-muted">'+esc(e.code||e.message)+'</p></div>';}
}
const card=(title,inner,sub)=>`<div class="adm-card">${title?`<h3>${title}</h3>`:''}${sub?`<p class="adm-muted">${sub}</p>`:''}${inner}</div>`;
const fld=(id,label,v,type='text',ph='')=>`<label class="adm-f">${label}<input id="${id}" type="${type}" value="${esc(v)}" placeholder="${esc(ph)}"/></label>`;
const demoNote=()=>cloud()?'':'<div class="adm-warn">Demo mode: Firebase is not connected, so changes stay only in this browser. Follow SETUP-ADMIN-AND-OTP.txt to go live.</div>';

async function fetchLeads(){const l=[];if(cloud()){const s=await FB.getDocs(FB.query(FB.collection(db,'enquiries'),FB.orderBy('createdAt','desc'),FB.limit(300)));s.forEach(x=>l.push({...x.data(),_id:x.id}));}else{JSON.parse(localStorage.getItem('sgd_leads')||'[]').forEach((x,i)=>l.push({...x,_id:'l'+i}));}return l;}
async function fetchCustomers(){const l=[];if(cloud()){const s=await FB.getDocs(FB.collection(db,'customers'));s.forEach(x=>l.push({...x.data(),_id:x.id}));}l.sort((a,b)=>(b.lastVerifiedAt||0)-(a.lastVerifiedAt||0));return l;}

// --- Dashboard
async function admDash(box){
 let leads=[],custs=[];try{leads=await fetchLeads();custs=await fetchCustomers();}catch(e){}
 const newL=leads.filter(l=>(l.status||'New')==='New').length;
 const real=products.filter(p=>!demoProducts.some(d=>d.id===p.id)).length;
 const ratesOk=Number(settings.rates['22K'])>0;
 const todo=[[ratesOk,'Set today\u2019s gold & silver rates','rates'],[!!SITE.media.hero,'Upload your own homepage photo','media'],[real>0,'Add your first real product','products'],[!!SITE.videoUrl,'Add your showroom video','media'],[!!(SITE.social.facebook||SITE.social.instagram||SITE.social.youtube),'Add your social media links','website'],[products.some(p=>p.frames360),'Create a 360\u00B0 view for a best-seller','view360']];
 box.innerHTML=demoNote()+`<div class="adm-stats"><div class="adm-stat"><i>\u{1F4E9}</i><b>${newL}</b><span>New enquiries</span></div><div class="adm-stat"><i>\u{1F465}</i><b>${custs.length}</b><span>Verified customers</span></div><div class="adm-stat"><i>\u{1F48E}</i><b>${real}</b><span>Your products</span></div><div class="adm-stat"><i>\u{1F4B0}</i><b>${ratesOk?'\u20B9'+Number(settings.rates['22K']).toLocaleString('en-IN'):'-'}</b><span>22K gold / gram</span></div></div><div class="adm-grid2">${card('Get your website ready','<ul class="adm-todo">'+todo.map(t=>`<li class="${t[0]?'done':''}"><span>${t[0]?'\u2713':'\u25CB'}</span><a href="#" data-go="${t[2]}">${t[1]}</a></li>`).join('')+'</ul>')}${card('Latest enquiries',leads.length?leads.slice(0,5).map(l=>`<div class="adm-row"><div><b>${esc(l.name)}</b><small>${esc(l.interest||'')} \u00B7 ${esc(fmtDate(l.createdAt))}</small></div><span class="adm-pill ${(l.status||'New')==='New'?'new':''}">${esc(l.status||'New')}</span></div>`).join('')+'<p><a href="#" data-go="leads">See all enquiries \u2192</a></p>':'<p class="adm-muted">No enquiries yet.</p>')}</div>`;
 box.querySelectorAll('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();admGo(a.dataset.go);});
}

// --- Website details
async function admWebsite(box){
 const S=SITE,b1=S.branches[0]||{name:'',addr:''},b2=S.branches[1]||{name:'',addr:''};
 box.innerHTML=demoNote()+card('Contact & links',`<div class="adm-form">${fld('f_phones','Phone numbers (comma separated)',S.phones.join(', '))}${fld('f_wa','WhatsApp number with 91',S.whatsapp)}${fld('f_email','Email',S.email)}${fld('f_location','Location (top bar)',S.location)}${fld('f_fb','Facebook link',S.social.facebook,'url','https://')}${fld('f_ig','Instagram link',S.social.instagram,'url','https://')}${fld('f_yt','YouTube link',S.social.youtube,'url','https://')}</div>`)
 +card('Homepage text',`<div class="adm-form">${fld('f_tagline','Top line',S.tagline)}${fld('f_h1','Heading line 1',S.heroLine1)}${fld('f_h2','Heading line 2',S.heroLine2)}${fld('f_hem','Gold word',S.heroEm)}${fld('f_hsub','Sub-heading',S.heroSub)}</div><label class="adm-f">Our Story text<textarea id="f_about" rows="4">${esc(S.about)}</textarea></label>`)
 +card('Showrooms',`<div class="adm-form">${fld('b1n','Showroom 1 name',b1.name)}<label class="adm-f">Showroom 1 address<textarea id="b1a" rows="2">${esc(b1.addr)}</textarea></label>${fld('b2n','Showroom 2 name',b2.name)}<label class="adm-f">Showroom 2 address<textarea id="b2a" rows="2">${esc(b2.addr)}</textarea></label></div>`)
 +'<div class="adm-save"><button class="adm-btn gold" id="saveSite">Save changes</button></div>';
 box.querySelector('#saveSite').onclick=async()=>{
  const s={tagline:val(box,'f_tagline'),location:val(box,'f_location'),phones:val(box,'f_phones').split(',').map(x=>x.trim()).filter(Boolean),whatsapp:val(box,'f_wa').replace(/\D/g,''),email:val(box,'f_email'),social:{facebook:val(box,'f_fb'),instagram:val(box,'f_ig'),youtube:val(box,'f_yt')},heroLine1:val(box,'f_h1'),heroLine2:val(box,'f_h2'),heroEm:val(box,'f_hem'),heroSub:val(box,'f_hsub'),about:val(box,'f_about'),branches:[{name:val(box,'b1n'),addr:val(box,'b1a')},{name:val(box,'b2n'),addr:val(box,'b2a')}].filter(x=>x.name||x.addr)};
  if(!s.phones.length)return toast('Enter at least one phone number.');
  try{await saveSiteFields(s);toast(cloud()?'Saved. Your website is updated.':'Saved in this browser (demo).');}catch(e){toast('Could not save: '+(e.code||e.message));}
 };
}

// --- Photos & video
const SLOTS=[['hero','Homepage banner photo','Wide photo behind the main heading. Best size 1600 x 700.',1600],['catBridal','Bridal Heritage card','Square or wide photo of bridal jewellery.',700],['catEveryday','Everyday Gold card','Photo of daily-wear gold.',700],['catDiamond','Diamond Expressions card','Photo of diamond jewellery.',700],['banner','Virtual Try-On banner','Wide photo next to \u201CSee how it looks\u201D.',1200],['bridalSec','Bridal section photo','Large photo in the bridal / story section further down the page.',1200],['emblem','Small emblem (header, browser tab)','Square logo mark. Best size 300 x 300, PNG.',300],['logo','Footer logo','Your full logo shown at the bottom of the page.',600]];
async function admMedia(box){
 box.innerHTML=demoNote()+card('Website photos',`<p class="adm-muted">Choose a photo from your phone or computer. It is resized automatically and goes live on the website at once.${USE_STORAGE?'':' Photos are kept in your database (free plan).'}</p><div class="adm-media">${SLOTS.map(s=>`<div class="adm-tile"><img src="${esc(mediaSrc(s[0]))}" alt=""/><b>${s[1]}</b><small>${s[2]}</small><label class="adm-btn dark">Choose photo<input type="file" accept="image/*" data-slot="${s[0]}" hidden/></label>${SITE.media[s[0]]?`<button class="adm-btn ghost" data-reset="${s[0]}">Use original</button>`:''}<small class="st" id="st_${s[0]}"></small></div>`).join('')}</div>`)
 +card('Showroom video',`<div class="adm-form">${fld('vidUrl','Video link (YouTube or .mp4)',SITE.videoUrl,'url','https://youtu.be/...')}</div><div class="adm-save"><button class="adm-btn gold" id="saveVid">Save video link</button></div><hr/><p class="adm-muted">Or upload a video file (up to 100 MB, MP4 recommended).</p><label class="adm-btn dark">Upload video file<input type="file" accept="video/*" id="vidFile" hidden/></label><p class="adm-muted" id="vidSt"></p><div id="vidPrev">${SITE.videoUrl&&!/youtu/.test(SITE.videoUrl)?`<video src="${esc(SITE.videoUrl)}" controls preload="metadata" style="max-width:100%;max-height:240px"></video>`:''}</div>`,'Visitors see this when they tap Watch Video.');
 box.querySelectorAll('[data-slot]').forEach(inp=>inp.onchange=async()=>{
  const f=inp.files[0];if(!f)return;const key=inp.dataset.slot,st=box.querySelector('#st_'+key),max=SLOTS.find(s=>s[0]===key)[3];
  st.textContent='Uploading...';
  try{await saveMedia(key,f,max);admMedia(box);toast('Photo is live on your website.');}catch(e){st.textContent='Could not upload: '+(e.code||e.message);}
 });
 box.querySelectorAll('[data-reset]').forEach(b=>b.onclick=async()=>{try{if(cloud())await FB.deleteDoc(FB.doc(db,'media',b.dataset.reset));delete SITE.media[b.dataset.reset];render();admMedia(box);}catch(e){toast('Could not reset.');}});
 box.querySelector('#saveVid').onclick=async()=>{try{await saveSiteFields({videoUrl:val(box,'vidUrl')});toast('Video link saved.');admMedia(box);}catch(e){toast('Could not save: '+(e.code||e.message));}};
 box.querySelector('#vidFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;const st=box.querySelector('#vidSt');
  if(!cloud())return st.textContent='Log in to a connected (Firebase) admin to upload video.';
  if(!USE_STORAGE)return st.textContent='Video upload needs Firebase Storage, which needs the Blaze plan. For now, upload the video to YouTube (set to Unlisted) and paste the link above. See SETUP-ADMIN-AND-OTP.txt, step 8.';
  if(f.size>100*1024*1024)return st.textContent='This video is over 100 MB. Compress it, or use a YouTube link.';
  try{const url=await putFile(f,'media/showroom-video-'+Date.now()+(f.name.match(/\.\w+$/)||['.mp4'])[0],p=>st.textContent='Uploading... '+p+'%');await saveSiteFields({videoUrl:url});toast('Video is live.');admMedia(box);}catch(err){st.textContent='Could not upload: '+(err.code||err.message);}
 };
}

// --- Rates
async function admRates(box){
 box.innerHTML=demoNote()+card('Today\u2019s metal rates',`<p class="adm-muted">Enter your verified per-gram rates. They show on the website and in the calculator.</p><div class="adm-form">${Object.keys(settings.rates).map(k=>`<label class="adm-f">${esc(k)} \u20B9 / gram<input type="number" id="rate_${esc(k)}" value="${Number(settings.rates[k])||0}"/></label>`).join('')}${fld('rateSource','Rate source',settings.rateSource)}</div>`)
 +card('Making charges & tax',`<div class="adm-form">${Object.keys(settings.making).map(k=>`<label class="adm-f">${esc(k)} making %<input type="number" id="make_${esc(k)}" value="${Number(settings.making[k])||0}"/></label>`).join('')}<label class="adm-f">Default wastage %<input id="adminWaste" type="number" value="${Number(settings.wastage)||0}"/></label><label class="adm-f">Tax %<input id="adminTax" type="number" value="${Number(settings.tax)||0}"/></label></div>`)
 +'<div class="adm-save"><button class="adm-btn gold" id="saveRates">Save rates</button></div>';
 box.querySelector('#saveRates').onclick=async()=>{
  Object.keys(settings.rates).forEach(k=>settings.rates[k]=Number(box.querySelector('#rate_'+k).value));Object.keys(settings.making).forEach(k=>settings.making[k]=Number(box.querySelector('#make_'+k).value));
  settings.rateSource=val(box,'rateSource');settings.wastage=Number(box.querySelector('#adminWaste').value);settings.tax=Number(box.querySelector('#adminTax').value);settings.updatedAt=new Date().toLocaleString('en-IN');
  if(cloud()){try{await FB.setDoc(FB.doc(db,'site','config'),{rates:settings.rates,making:settings.making,wastage:settings.wastage,tax:settings.tax,rateSource:settings.rateSource,ratesUpdatedAt:settings.updatedAt},{merge:true});toast('Saved. New rates are live.');}catch(e){toast('Could not save: '+(e.code||e.message));return;}}
  else{save();toast('Saved in this browser (demo).');}
  updateRateStatus();updateCalc();
 };
}

// --- Products
let editId=null;
async function admProducts(box){
 const ed=editId?products.find(p=>p.id===editId):null;const P=ed||{name:'',id:'',category:'Necklaces',purity:'22K',weight:5,desc:'',img:''};
 box.innerHTML=demoNote()+card('Your products ('+products.length+')',`<div class="adm-plist">${products.map(p=>`<div class="adm-prod"><img src="${esc(p.img)}" alt=""/><div><b>${esc(p.name)}</b><small>${esc(p.id)} \u00B7 ${esc(p.category)} \u00B7 ${esc(p.purity)} \u00B7 ${esc(p.weight)} g</small>${(p.frames360&&(p.frames360.length||p.frames360>0))?'<span class="adm-pill">360\u00B0</span>':''}</div><button class="adm-btn ghost" data-edit="${esc(p.id)}">Edit</button><button class="adm-btn ghost" data-spin="${esc(p.id)}">360\u00B0</button><button class="adm-btn danger" data-del="${esc(p.id)}">Remove</button></div>`).join('')||'<p class="adm-muted">No products yet.</p>'}</div>`)
 +card(ed?'Edit product':'Add a product',`<div class="adm-form">${fld('newName','Product name',P.name)}${fld('newCode','Product code'+(ed?' (cannot change)':''),P.id)}<label class="adm-f">Category<select id="newCat">${['Necklaces','Rings','Earrings','Bracelets','Bridal','Pendants','Chains','Other'].map(c=>`<option ${c===P.category?'selected':''}>${c}</option>`).join('')}</select></label>${fld('newPurity','Purity',P.purity)}${fld('newWeight','Weight (grams)',P.weight,'number')}${fld('newDesc','Short description',P.desc)}</div><div class="adm-photo"><img id="newPrev" src="${esc(P.img||'')}" alt="" ${P.img?'':'hidden'}/><div><label class="adm-btn dark">${ed?'Change photo':'Choose photo'}<input type="file" accept="image/*" id="newFile" hidden/></label><p class="adm-muted">Or paste a photo link:</p>${fld('newImg','Photo link','','url','https://')}</div></div><div class="adm-save"><button class="adm-btn gold" id="addProduct">${ed?'Save changes':'Add product'}</button>${ed?'<button class="adm-btn ghost" id="cancelEdit">Cancel</button>':''}</div>`);
 if(ed)box.querySelector('#newCode').disabled=true;
 box.querySelector('#newFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const c=await compress(f,640,.72);box.querySelector('#newPrev').src=c.dataUrl;box.querySelector('#newPrev').hidden=false;box.querySelector('#newPrev').dataset.url=c.dataUrl;box.querySelector('#newPrev').dataset.blob='1';box._blob=c.blob;}catch(x){toast('Could not read that photo.');}};
 box.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editId=b.dataset.edit;admProducts(box);box.scrollTop=9999;});
 box.querySelectorAll('[data-spin]').forEach(b=>b.onclick=()=>{studioPick=b.dataset.spin;admGo('view360');});
 const ce=box.querySelector('#cancelEdit');if(ce)ce.onclick=()=>{editId=null;admProducts(box);};
 box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
  if(!confirm('Remove this product from the website?'))return;
  if(cloud()){try{const id=b.dataset.del;const fs=await FB.getDocs(FB.collection(db,'products',id,'frames'));for(const d of fs.docs||[]){await FB.deleteDoc(d.ref);}await FB.deleteDoc(FB.doc(db,'products',id));await loadProducts(true);}catch(e){return toast('Could not remove: '+(e.code||e.message));}}
  else{products=products.filter(p=>p.id!==b.dataset.del);save();}
  renderProducts();admProducts(box);
 });
 box.querySelector('#addProduct').onclick=async()=>{
  const name=val(box,'newName');if(!name)return toast('Enter a product name.');
  let img=ed?ed.img:'';const prev=box.querySelector('#newPrev');
  if(prev.dataset.blob&&prev.dataset.url){img=prev.dataset.url;if(cloud()&&USE_STORAGE&&box._blob){try{img=await putFile(box._blob,'products/'+Date.now()+'.jpg');}catch(e){return toast('Could not upload photo: '+(e.code||e.message));}}}
  else if(val(box,'newImg'))img=val(box,'newImg');
  if(!img)return toast('Add a photo or a photo link.');
  const id=ed?ed.id:slug(val(box,'newCode')||'SGD-'+Date.now());
  const p={...(ed||{}),id,name,category:val(box,'newCat'),purity:val(box,'newPurity'),weight:Number(val(box,'newWeight'))||0,type:(ed&&ed.type)||'Gold',tag:(ed&&ed.tag)||'New',desc:val(box,'newDesc')||'Ask us for details.',img,createdAt:(ed&&ed.createdAt)||Date.now()};
  if(cloud()){try{await FB.setDoc(FB.doc(db,'products',id),p,{merge:true});await loadProducts(true);}catch(e){return toast('Could not save: '+(e.code||e.message)+' (the photo may be too large)');}}
  else{const i=products.findIndex(x=>x.id===id);if(i>=0)products[i]=p;else products.unshift(p);try{save();}catch(x){}}
  editId=null;renderProducts();admProducts(box);toast(cloud()?'Saved and live on your website.':'Saved in this browser (demo).');
 };
}

// --- 360 studio
let studioPick=null,draft=[];
async function admStudio(box){
 if(!studioPick||!products.find(p=>p.id===studioPick))studioPick=products[0]&&products[0].id;
 const P=products.find(p=>p.id===studioPick);
 if(!P){box.innerHTML=card('','<p class="adm-muted">Add a product first.</p>');return;}
 draft=[];
 const have=await getFrames(P);
 box.innerHTML=demoNote()+card('Make a 360\u00B0 view',`<label class="adm-f">Product<select id="spPick">${products.map(p=>`<option value="${esc(p.id)}" ${p.id===studioPick?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><div class="adm-steps"><div><b>1</b>Put the piece on a plain surface or turntable with good light.</div><div><b>2</b>Take 24 to 36 photos, turning it a little each time, always from the same distance.</div><div><b>3</b>Choose all the photos here, in the order you took them.</div></div><label class="adm-btn dark">Choose photos (many at once)<input type="file" accept="image/*" multiple id="spFiles" hidden/></label><p class="adm-muted" id="spSt">${have.length?'This product already has a 360\u00B0 view with '+have.length+' photos. Choosing new photos will replace it.':'No 360\u00B0 view yet.'}</p><div id="spGrid" class="adm-frames"></div><div id="spPrev" class="adm-spin" hidden><img alt=""/><input type="range" min="0" max="0" value="0"/><small class="adm-muted">Drag the slider to test the spin.</small></div><div class="adm-save"><button class="adm-btn gold" id="spSave" hidden>Save 360\u00B0 view</button>${have.length?'<button class="adm-btn danger" id="spDel">Remove current 360\u00B0 view</button>':''}</div>`);
 box.querySelector('#spPick').onchange=e=>{studioPick=e.target.value;admStudio(box);};
 const grid=box.querySelector('#spGrid'),st=box.querySelector('#spSt'),sv=box.querySelector('#spSave'),prev=box.querySelector('#spPrev');
 const paint=()=>{
  grid.innerHTML=draft.map((f,i)=>`<div class="adm-frame"><img src="${f.dataUrl}" alt=""/><span>${i+1}</span><div><button data-l="${i}">\u25C0</button><button data-r="${i}">\u25B6</button><button data-x="${i}">\u2715</button></div></div>`).join('');
  grid.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const i=+b.dataset.l;if(i>0){[draft[i-1],draft[i]]=[draft[i],draft[i-1]];paint();}});
  grid.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const i=+b.dataset.r;if(i<draft.length-1){[draft[i+1],draft[i]]=[draft[i],draft[i+1]];paint();}});
  grid.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{draft.splice(+b.dataset.x,1);paint();});
  sv.hidden=draft.length<1;prev.hidden=draft.length<2;
  if(draft.length>1){const r=prev.querySelector('input'),im=prev.querySelector('img');r.max=draft.length-1;r.value=0;im.src=draft[0].dataUrl;r.oninput=()=>{im.src=draft[+r.value].dataUrl;};}
  st.textContent=draft.length?draft.length+' photos ready. '+(draft.length<12?'Tip: 24 or more photos make a smoother spin.':'Check the order, then save.'):st.textContent;
 };
 box.querySelector('#spFiles').onchange=async e=>{
  const files=[...e.target.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));draft=[];
  for(let i=0;i<files.length;i++){st.textContent='Preparing photo '+(i+1)+' of '+files.length+'...';try{draft.push(await compress(files[i],USE_STORAGE?1000:720,.72));}catch(x){}}
  paint();
 };
 sv.onclick=async()=>{
  if(draft.length<6)return toast('Choose at least 6 photos (24 to 36 is best).');
  sv.disabled=true;
  try{
   if(cloud()){
    if(USE_STORAGE){const urls=[];for(let i=0;i<draft.length;i++){st.textContent='Uploading '+(i+1)+' of '+draft.length+'...';urls.push(await putFile(draft[i].blob,'frames/'+P.id+'/'+String(i).padStart(2,'0')+'.jpg'));}await FB.setDoc(FB.doc(db,'products',P.id),{frames360:urls},{merge:true});P.frames360=urls;}
    else{
     const old=await FB.getDocs(FB.collection(db,'products',P.id,'frames'));for(const d of old.docs||[]){await FB.deleteDoc(d.ref);}
     for(let i=0;i<draft.length;i++){st.textContent='Saving '+(i+1)+' of '+draft.length+'...';await FB.setDoc(FB.doc(db,'products',P.id,'frames',String(i).padStart(3,'0')),{order:i,data:draft[i].dataUrl});}
     await FB.setDoc(FB.doc(db,'products',P.id),{frames360:draft.length},{merge:true});P.frames360=draft.length;
    }
    delete frameCache[P.id];
   }else{P.frames360=draft.map(f=>f.dataUrl);}
   toast('360\u00B0 view is live on your website.');admStudio(box);
  }catch(e){sv.disabled=false;st.textContent='Could not save: '+(e.code||e.message);}
 };
 const dl=box.querySelector('#spDel');if(dl)dl.onclick=async()=>{
  if(!confirm('Remove the 360\u00B0 view of this product?'))return;
  try{if(cloud()){const old=await FB.getDocs(FB.collection(db,'products',P.id,'frames'));for(const d of old.docs||[]){await FB.deleteDoc(d.ref);}await FB.setDoc(FB.doc(db,'products',P.id),{frames360:0},{merge:true});}P.frames360=0;delete frameCache[P.id];admStudio(box);}catch(e){toast('Could not remove.');}
 };
}

// --- Enquiries
let leadFilter='All',leadQ='';
async function admLeads(box){
 const all=await fetchLeads();
 const list=all.filter(l=>(leadFilter==='All'||(l.status||'New')===leadFilter)&&(!leadQ||(l.name+l.phone+(l.message||'')).toLowerCase().includes(leadQ.toLowerCase())));
 box.innerHTML=demoNote()+card('',`<div class="adm-bar"><div class="adm-seg">${['All','New','Done'].map(f=>`<button class="${f===leadFilter?'on':''}" data-f="${f}">${f}${f==='All'?' ('+all.length+')':''}</button>`).join('')}</div><input id="lq" placeholder="Search name or number" value="${esc(leadQ)}"/><button class="adm-btn ghost" id="csv">Download list (CSV)</button></div>`)
 +(list.length?list.map(l=>{const ph=String(l.phone||'').replace(/\D/g,'').slice(-10);return card('',`<div class="adm-row top"><div><b>${esc(l.name)}</b> ${l.verifiedPhone?'<span class="adm-pill ok">OTP verified</span>':''}<small>${esc(l.interest||'')} \u00B7 ${esc(l.branch||'')} \u00B7 ${esc(fmtDate(l.createdAt))}</small><p>${esc(l.message||'')}</p></div><span class="adm-pill ${(l.status||'New')==='New'?'new':''}">${esc(l.status||'New')}</span></div><div class="adm-acts"><a class="adm-btn dark" href="tel:+91${ph}">Call</a><a class="adm-btn ghost" target="_blank" href="https://wa.me/91${ph}">WhatsApp</a>${cloud()?`<button class="adm-btn ghost" data-st="${esc(l._id)}" data-v="${l.status==='Done'?'New':'Done'}">${l.status==='Done'?'Reopen':'Mark done'}</button><button class="adm-btn danger" data-rm="${esc(l._id)}">Delete</button>`:''}</div>`);}).join(''):card('','<p class="adm-muted">No enquiries to show.</p>'));
 box.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{leadFilter=b.dataset.f;admLeads(box);});
 box.querySelector('#lq').onchange=e=>{leadQ=e.target.value;admLeads(box);};
 box.querySelector('#csv').onclick=()=>downloadCsv('enquiries.csv',[['Name','Phone','Verified phone','Interest','Branch','Message','Status','Date']].concat(all.map(l=>[l.name,l.phone,l.verifiedPhone,l.interest,l.branch,l.message,l.status||'New',fmtDate(l.createdAt)])));
 box.querySelectorAll('[data-st]').forEach(b=>b.onclick=async()=>{try{await FB.updateDoc(FB.doc(db,'enquiries',b.dataset.st),{status:b.dataset.v});admLeads(box);}catch(e){toast('Could not update.');}});
 box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this enquiry?'))return;try{await FB.deleteDoc(FB.doc(db,'enquiries',b.dataset.rm));admLeads(box);}catch(e){toast('Could not delete.');}});
}

// --- Customers
async function admCustomers(box){
 const l=await fetchCustomers();
 box.innerHTML=demoNote()+card('OTP-verified customers ('+l.length+')',cloud()?(l.length?`<div class="adm-bar"><button class="adm-btn ghost" id="csv">Download list (CSV)</button></div>`+l.map(c=>`<div class="adm-row"><div><b>${esc(c.name||'')}</b> ${esc(c.phone)}<small>Last verified ${esc(fmtDate(c.lastVerifiedAt))} \u00B7 consent given ${esc(fmtDate(c.consentAt))}</small></div><a class="adm-btn ghost" target="_blank" href="https://wa.me/${esc(String(c.phone||'').replace(/\D/g,''))}">WhatsApp</a></div>`).join(''):'<p class="adm-muted">No verified customers yet.</p>'):'<p class="adm-muted">Available once Firebase is connected.</p>');
 const c=box.querySelector('#csv');if(c)c.onclick=()=>downloadCsv('customers.csv',[['Name','Phone','Last verified','Consent given']].concat(l.map(x=>[x.name,x.phone,fmtDate(x.lastVerifiedAt),fmtDate(x.consentAt)])));
}

if(auth&&auth.authStateReady)await auth.authStateReady();
await loadRemote();
render();
if(location.hash==='#admin')show('adminModal');
