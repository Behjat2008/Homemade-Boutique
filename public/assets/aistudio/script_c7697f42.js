// ══════════════════════════════════════
//  CONFIG
// ══════════════════════════════════════
const WA_NO = '923452667310';
const OWNER_EMAIL = 'muhammadbehjat369@gmail.com';

// ══════════════════════════════════════
//  PRODUCTS DATA – Summer baby clothes
// ══════════════════════════════════════
const CATEGORIES = [
  {id:'all',   name:'Sab Kapre',     icon:'🌸', count:0},
  {id:'frock', name:'Frocks',         icon:'👗', count:0},
  {id:'jhabla',name:'Jhablay',        icon:'👶', count:0},
  {id:'shalwar',name:'Shalwar Kameez',icon:'🌿', count:0},
  {id:'sharara',name:'Sharara Set',   icon:'✨', count:0},
  {id:'ghaghra',name:'Ghaghra Choli', icon:'🎀', count:0},
  {id:'kurta', name:'Kurta Shalwar',  icon:'🌼', count:0},
];

const PRODUCTS = [
  {id:1, name:'Gulabi Party Frock',  cat:'frock',   price:1400, old:1800, img:'👗', bg:'bg-rose',  sizes:['1Y','2Y','3Y','4Y','5Y'], colors:['#FFB6C1','#FFFFFF','#FF69B4'], rating:4.9, reviews:38, isNew:true,  badge:'Best Seller', stock:6,
   desc:'Khubsoorat gulabi frock jis mein gota kinari aur bow lagI hai. 100% cotton, garmi mein bhi aaraam deh. Eid aur parties ke liye perfect.'},
  {id:2, name:'Cotton Jhabla Set',   cat:'jhabla',  price:850,  old:null, img:'🌼', bg:'bg-mint',  sizes:['1Y','2Y','3Y'],           colors:['#A8D8C8','#FFFFFF','#FFD700'], rating:4.8, reviews:22, isNew:false, badge:'',           stock:15,
   desc:'Halka phulka cotton jhabla — roz pahnne ke liye best. Soft fabric, easy buttons. Garmi mein baby ko thanda rakhe.'},
  {id:3, name:'Eid Sharara Set',     cat:'sharara', price:2200, old:2800, img:'✨', bg:'bg-lav',   sizes:['2Y','3Y','4Y','5Y'],       colors:['#D8D0FF','#FFB6C1','#FFFFFF'], rating:5.0, reviews:45, isNew:true,  badge:'Eid Special', stock:4,
   desc:'Eid ke liye complete sharara set — kurta, sharara aur dupatta. Gota kinari se sajaya hua. Apni bachi ko princess banao!'},
  {id:4, name:'Ferozi Shalwar Kameez',cat:'shalwar',price:1100, old:null, img:'🌿', bg:'bg-mint',  sizes:['1Y','2Y','3Y','4Y','5Y'], colors:['#A8D8C8','#FFFFFF','#4FC3B0'], rating:4.7, reviews:17, isNew:false, badge:'',           stock:10,
   desc:'Sooth aur aaram deh ferozi shalwar kameez. Embroidery neckline ke saath. Roz pehno ya mehfil mein — dono jagah perfect.'},
  {id:5, name:'Lemon Yellow Frock',  cat:'frock',   price:1250, old:1600, img:'🌻', bg:'bg-peach', sizes:['1Y','2Y','3Y','4Y','5Y'], colors:['#FFD700','#FFFFFF','#FFA500'], rating:4.8, reviews:29, isNew:false, badge:'Sale',        stock:8,
   desc:'Roshan pagoda frock — summer ke liye perfect. Lemon yellow color photos mein khoob nikalta hai. Light cotton fabric.'},
  {id:6, name:'Ghaghra Choli Set',   cat:'ghaghra', price:1800, old:null, img:'🎀', bg:'bg-rose',  sizes:['2Y','3Y','4Y','5Y'],       colors:['#FFB6C1','#FF1493','#FFFFFF'], rating:4.9, reviews:31, isNew:true,  badge:'New',         stock:5,
   desc:'Rajasthani style ghaghra choli — Pakistani culture ka khubsoorat mix. Party aur eid dono ke liye. Gota aur mirror work included.'},
  {id:7, name:'White Lawn Jhabla',   cat:'jhabla',  price:700,  old:900,  img:'🤍', bg:'bg-sky',   sizes:['1Y','2Y'],                 colors:['#FFFFFF','#ADD8E6','#F0F0F0'], rating:4.6, reviews:14, isNew:false, badge:'Sale',        stock:18,
   desc:'Pure white lawn jhabla — safed rang ki purity. Eid ka chand ho ya roz ka pahnna, yeh jhabla kabhi bhi fit baitha.'},
  {id:8, name:'Mint Kurta Shalwar',  cat:'kurta',   price:1300, old:null, img:'🌱', bg:'bg-mint',  sizes:['1Y','2Y','3Y','4Y','5Y'], colors:['#A8D8C8','#FFFFFF','#2E8B6E'], rating:4.8, reviews:19, isNew:false, badge:'',           stock:9,
   desc:'Mint green kurta shalwar — Pakistani tradition mein modern touch. Collar pe embroidery aur sleeves pe lace. Family functions ke liye.'},
  {id:9, name:'Rani Pink Party Frock',cat:'frock',  price:1600, old:2000, img:'💗', bg:'bg-rose',  sizes:['2Y','3Y','4Y','5Y'],       colors:['#FF007F','#FFB6C1','#FFFFFF'], rating:5.0, reviews:52, isNew:true,  badge:'Premium',     stock:3,
   desc:'Deep rani pink lehenga-style frock — birthday parties ke liye perfect. Hand embroidery aur net dupatta included. Limited stock!'},
  {id:10,name:'Peach Shalwar Kameez',cat:'shalwar', price:950,  old:null, img:'🍑', bg:'bg-peach', sizes:['1Y','2Y','3Y','4Y','5Y'], colors:['#FFCBA4','#FF8C69','#FFFFFF'], rating:4.7, reviews:11, isNew:false, badge:'',           stock:12,
   desc:'Aaram deh peach colored shalwar kameez. School ke baad ya family outing ke liye. Machli waali sleeves — Karachi style!'},
  {id:11,name:'Purple Ghaghra Set',  cat:'ghaghra', price:2000, old:2500, img:'💜', bg:'bg-lav',   sizes:['2Y','3Y','4Y','5Y'],       colors:['#9B59B6','#D8D0FF','#FFFFFF'], rating:4.9, reviews:26, isNew:false, badge:'Sale',        stock:6,
   desc:'Shahi purple ghaghra choli — zara zyada roshan rang. Shadion aur eid mein sabki nazar apni bachi pe. Full flare ghaghra.'},
  {id:12,name:'Sky Blue Jhabla Suit',cat:'jhabla',  price:800,  old:null, img:'💙', bg:'bg-sky',   sizes:['1Y','2Y','3Y'],            colors:['#87CEEB','#FFFFFF','#4169E1'], rating:4.6, reviews:8,  isNew:true,  badge:'New',         stock:16,
   desc:'Halka neela jhabla 2-piece suit — everyday ke liye. Soft cotton. Ghar ya outing — dono ke liye aram deh.'},
];

// Count categories
PRODUCTS.forEach(p=>{
  const c=CATEGORIES.find(x=>x.id===p.cat);if(c)c.count++;
  CATEGORIES[0].count++;
});

// ══════════════════════════════════════
//  STATE
// ══════════════════════════════════════
let cart=JSON.parse(localStorage.getItem('gd_cart')||'[]');
let wishlist=JSON.parse(localStorage.getItem('gd_wish')||'[]');
let orders=JSON.parse(localStorage.getItem('gd_orders')||'[]');
let subs=JSON.parse(localStorage.getItem('gd_subs')||'[]');
let activeFilter='all';
let selSizes={};

function save(){localStorage.setItem('gd_cart',JSON.stringify(cart));updateBadge()}
function saveW(){localStorage.setItem('gd_wish',JSON.stringify(wishlist))}
function saveO(){localStorage.setItem('gd_orders',JSON.stringify(orders))}
function saveS(){localStorage.setItem('gd_subs',JSON.stringify(subs))}

// ══════════════════════════════════════
//  TOAST
// ══════════════════════════════════════
function toast(msg,type='info'){
  const c=document.getElementById('toast-container');
  const t=document.createElement('div');
  t.className=`toast${type==='success'?' success':type==='wa'?' wa':''}`;
  const icon=type==='success'?'✅':type==='wa'?'💬':'🔔';
  t.innerHTML=`<span>${icon}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(()=>{t.style.animation='slideOut .3s ease forwards';setTimeout(()=>t.remove(),320)},3200);
}

// ══════════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════════
function goTo(id){
  document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.remove('active'));
  document.querySelectorAll(`[data-nav="${id}"]`).forEach(a=>a.classList.add('active'));
}
function toggleMobile(){
  const nav=document.getElementById('main-nav');
  const hbg=document.getElementById('hbg');
  nav.classList.toggle('open');hbg.classList.toggle('open');
}
function closeMobile(){
  document.getElementById('main-nav').classList.remove('open');
  document.getElementById('hbg').classList.remove('open');
}
window.addEventListener('scroll',()=>{
  document.getElementById('scroll-top').classList.toggle('visible',scrollY>400);
});

// ══════════════════════════════════════
//  WHATSAPP FUNCTIONS
// ══════════════════════════════════════
function directWhatsApp(){
  const msg=encodeURIComponent('Assalam o Alaikum! GulabiDupatta se baby clothes ke baare mein jaanna chahta/chahti hoon. 🌸');
  window.open(`https://wa.me/${WA_NO}?text=${msg}`,'_blank');
}

function cartWhatsApp(){
  if(cart.length===0){toast('Cart khali hai! Pehle kuch add karein.');return}
  const subtotal=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const shipping=subtotal>=2000?0:200;
  const total=subtotal+shipping;
  let msg=`🌸 *GulabiDupatta – Cart Order*\n\n`;
  cart.forEach(i=>{msg+=`▪️ ${i.name} (Size: ${i.size}) × ${i.qty} = Rs ${(i.price*i.qty).toLocaleString()}\n`});
  msg+=`\n💰 Subtotal: Rs ${subtotal.toLocaleString()}`;
  msg+=`\n🚚 Shipping: ${shipping===0?'FREE ✓':'Rs '+shipping}`;
  msg+=`\n✅ *Total: Rs ${total.toLocaleString()}*`;
  msg+=`\n\nMujhe yeh order karna hai. Delivery address batao.`;
  window.open(`https://wa.me/${WA_NO}?text=${encodeURIComponent(msg)}`,'_blank');
  toast('WhatsApp khul raha hai!','wa');
}

function buyNowWhatsApp(pid){
  const p=PRODUCTS.find(x=>x.id===pid);if(!p)return;
  const size=selSizes[pid]||p.sizes[0];
  let msg=`🌸 *GulabiDupatta – Direct Buy*\n\n`;
  msg+=`▪️ *${p.name}*\n`;
  msg+=`📐 Size: ${size}\n`;
  msg+=`💰 Price: Rs ${p.price.toLocaleString()}\n\n`;
  msg+=`Mujhe yeh order karna hai. Apna address batayein.`;
  window.open(`https://wa.me/${WA_NO}?text=${encodeURIComponent(msg)}`,'_blank');
  toast('WhatsApp pe direct order ja raha hai!','wa');
}

function orderWhatsApp(order){
  let msg=`🌸 *GulabiDupatta – Naya Order*\n`;
  msg+=`Order ID: *${order.id}*\n\n`;
  msg+=`👤 Naam: ${order.name}\n`;
  msg+=`📱 Phone: ${order.phone}\n`;
  msg+=`🏙️ City: ${order.city}\n`;
  msg+=`📍 Address: ${order.address}\n\n`;
  msg+=`🛍️ *Items:*\n`;
  order.items.forEach(i=>{msg+=`  • ${i.name} (${i.size}) × ${i.qty} = Rs ${(i.price*i.qty).toLocaleString()}\n`});
  msg+=`\n💰 Subtotal: Rs ${order.subtotal.toLocaleString()}`;
  if(order.discount>0) msg+=`\n🎟️ Discount: -Rs ${order.discount.toLocaleString()}`;
  msg+=`\n🚚 Shipping: ${order.shipping===0?'FREE':'Rs '+order.shipping}`;
  msg+=`\n✅ *Total: Rs ${order.total.toLocaleString()}*`;
  msg+=`\n💳 Payment: ${order.payment}`;
  msg+=`\n\nPlease confirm this order. Shukriya! 🌸`;
  window.open(`https://wa.me/${WA_NO}?text=${encodeURIComponent(msg)}`,'_blank');
}

function customWhatsApp(){
  const name=document.getElementById('c-name').value||'Customer';
  const type=document.getElementById('c-type').value||'Dress';
  const size=document.getElementById('c-size').value||'—';
  const color=document.getElementById('c-color').value||'—';
  const desc=document.getElementById('c-desc').value||'—';
  let msg=`🌸 *GulabiDupatta – Custom Order*\n\n`;
  msg+=`👤 Naam: ${name}\n`;
  msg+=`👗 Dress Type: ${type}\n`;
  msg+=`📐 Size (Umar): ${size}\n`;
  msg+=`🎨 Color: ${color}\n`;
  msg+=`📝 Design: ${desc}\n\n`;
  msg+=`Yeh custom order karna chahta/chahti hoon.`;
  window.open(`https://wa.me/${WA_NO}?text=${encodeURIComponent(msg)}`,'_blank');
}

// ══════════════════════════════════════
//  EMAILJS SIMULATION (mailto fallback)
// ══════════════════════════════════════
function sendEmailNotification(subject,body){
  // Simulate sending email via mailto (in production use EmailJS/formspree)
  const mailtoLink=`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const a=document.createElement('a');a.href=mailtoLink;a.target='_blank';
  document.body.appendChild(a);a.click();document.body.removeChild(a);
}

function sendOrderEmail(order){
  const subject=`🌸 GulabiDupatta – Naya Order ${order.id}`;
  let body=`GULABIDUPATTA – ORDER NOTIFICATION\n`;
  body+=`${'='.repeat(40)}\n\n`;
  body+=`Order ID: ${order.id}\n`;
  body+=`Date: ${order.date}\n\n`;
  body+=`CUSTOMER DETAILS:\n`;
  body+=`Name: ${order.name}\n`;
  body+=`Phone: ${order.phone}\n`;
  body+=`City: ${order.city}\n`;
  body+=`Address: ${order.address}\n`;
  body+=`Payment: ${order.payment}\n\n`;
  body+=`ORDER ITEMS:\n`;
  order.items.forEach(i=>{body+=`• ${i.name} (Size: ${i.size}) x${i.qty} = Rs ${(i.price*i.qty).toLocaleString()}\n`});
  body+=`\nSubtotal: Rs ${order.subtotal.toLocaleString()}\n`;
  if(order.discount>0) body+=`Discount: -Rs ${order.discount.toLocaleString()}\n`;
  body+=`Shipping: ${order.shipping===0?'FREE':'Rs '+order.shipping}\n`;
  body+=`TOTAL: Rs ${order.total.toLocaleString()}\n\n`;
  body+=`Please process this order and confirm via WhatsApp: ${order.phone}`;
  sendEmailNotification(subject,body);
}

function sendCustomEmail(data){
  const subject=`🎨 GulabiDupatta – Custom Order Request`;
  let body=`GULABIDUPATTA – CUSTOM ORDER\n`;
  body+=`${'='.repeat(40)}\n\n`;
  body+=`Name: ${data.name}\n`;
  body+=`Phone: ${data.phone}\n`;
  body+=`Email: ${data.email||'—'}\n`;
  body+=`City: ${data.city}\n\n`;
  body+=`DRESS DETAILS:\n`;
  body+=`Type: ${data.type}\n`;
  body+=`Age/Size: ${data.size}\n`;
  body+=`Colors: ${data.color}\n`;
  body+=`Budget: ${data.budget}\n\n`;
  body+=`DESIGN DESCRIPTION:\n${data.desc}\n\n`;
  if(data.imgurl) body+=`Reference Image: ${data.imgurl}\n`;
  body+=`\nPlease contact customer within 24 hours.`;
  sendEmailNotification(subject,body);
}

// ══════════════════════════════════════
//  CATEGORIES
// ══════════════════════════════════════
function renderCats(){
  document.getElementById('cats-grid').innerHTML=CATEGORIES.map(c=>`
    <div class="cat-card${activeFilter===c.id?' active-cat':''}" onclick="applyFilter('${c.id}')">
      <span class="cat-icon">${c.icon}</span>
      <div class="cat-name">${c.name}</div>
      <div class="cat-count">${c.count} piece${c.count!==1?'s':''}</div>
    </div>`).join('');
  const fc=document.getElementById('footer-cats');
  if(fc)fc.innerHTML=CATEGORIES.filter(c=>c.id!=='all').map(c=>`<li><a onclick="applyFilter('${c.id}');goTo('shop')">${c.icon} ${c.name}</a></li>`).join('');
}

// ══════════════════════════════════════
//  FILTER BAR
// ══════════════════════════════════════
function renderFilters(){
  const filters=[
    {id:'all',l:'Sab ✨'},{id:'frock',l:'Frocks 👗'},{id:'jhabla',l:'Jhablay 👶'},
    {id:'shalwar',l:'Shalwar Kameez'},{id:'sharara',l:'Sharara ✨'},
    {id:'ghaghra',l:'Ghaghra 🎀'},{id:'kurta',l:'Kurta 🌼'},
    {id:'new',l:'Naye 🆕'},{id:'sale',l:'Sale 🏷️'},
  ];
  document.getElementById('filter-bar').innerHTML=filters.map(f=>`
    <button class="filter-chip${activeFilter===f.id?' active':''}" onclick="applyFilter('${f.id}')">${f.l}</button>`).join('');
}

function applyFilter(id){
  activeFilter=id;renderFilters();renderCats();renderProducts();
  if(id!=='all')goTo('shop');
}

// ══════════════════════════════════════
//  PRODUCTS
// ══════════════════════════════════════
function getProds(){
  let p=[...PRODUCTS];
  if(activeFilter==='new') p=p.filter(x=>x.isNew);
  else if(activeFilter==='sale') p=p.filter(x=>x.old);
  else if(activeFilter!=='all') p=p.filter(x=>x.cat===activeFilter);
  const q=(document.getElementById('search-input')?.value||'').toLowerCase();
  if(q) p=p.filter(x=>x.name.toLowerCase().includes(q)||x.desc.toLowerCase().includes(q)||x.cat.toLowerCase().includes(q));
  const s=document.getElementById('sort-select')?.value||'default';
  if(s==='low') p.sort((a,b)=>a.price-b.price);
  else if(s==='high') p.sort((a,b)=>b.price-a.price);
  else if(s==='rating') p.sort((a,b)=>b.rating-a.rating);
  else if(s==='newest') p.sort((a,b)=>b.id-a.id);
  return p;
}

function filterProducts(){renderProducts()}

function renderProducts(){
  const prods=getProds();
  const g=document.getElementById('products-grid');
  document.getElementById('products-count').textContent=`${prods.length} product${prods.length!==1?'s':''} mile`;
  if(!prods.length){g.innerHTML=`<div class="no-results"><div style="font-size:48px">🔍</div><h3>Koi product nahi mila</h3><p>Doosra filter try karein.</p></div>`;return}
  g.innerHTML=prods.map((p,i)=>pCard(p,i)).join('');
}

function pCard(p,i){
  const iw=wishlist.includes(p.id);
  const ss=selSizes[p.id]||p.sizes[0];
  const stars='★'.repeat(Math.round(p.rating))+'☆'.repeat(5-Math.round(p.rating));
  return `<div class="product-card" style="animation-delay:${i*0.06}s">
    <div class="product-img ${p.bg}">
      ${p.badge?`<div class="p-badge"><span class="badge ${p.badge==='Sale'?'badge-peach':'badge-rose'}">${p.badge}</span></div>`:''}
      <button class="wishlist-btn${iw?' wishlisted':''}" onclick="toggleWish(${p.id},this)">${iw?'❤️':'🤍'}</button>
      <span class="p-emoji">${p.img}</span>
    </div>
    <div class="product-body">
      <div class="stars">${stars} <span style="font-size:11px;color:var(--muted)">${p.rating} (${p.reviews})</span></div>
      <div class="product-name">${p.name}</div>
      <div class="product-meta">${CATEGORIES.find(c=>c.id===p.cat)?.name||p.cat} • ${p.stock} baqi</div>
      <div class="size-chips" id="sc-${p.id}">${p.sizes.map(s=>`<span class="size-chip${ss===s?' selected':''}" onclick="selSize(${p.id},'${s}',this)">${s}</span>`).join('')}</div>
      <div class="product-footer">
        <div><span class="price">Rs ${p.price.toLocaleString()}</span>${p.old?`<span class="old-price">Rs ${p.old.toLocaleString()}</span>`:''}</div>
        <div class="p-actions">
          <button class="add-cart-btn" onclick="addCart(${p.id})">🛒</button>
          <button class="buy-now-btn" onclick="buyNowWhatsApp(${p.id})" title="WhatsApp pe seedha order">💬</button>
        </div>
      </div>
      <button class="view-btn" onclick="openProdModal(${p.id})">👁️ Tamam Details</button>
    </div>
  </div>`;
}

function selSize(pid,size,el){
  selSizes[pid]=size;
  document.getElementById(`sc-${pid}`).querySelectorAll('.size-chip').forEach(c=>c.classList.remove('selected'));
  el.classList.add('selected');
}

// ══════════════════════════════════════
//  WISHLIST
// ══════════════════════════════════════
function toggleWish(id,btn){
  if(wishlist.includes(id)){
    wishlist=wishlist.filter(x=>x!==id);btn.textContent='🤍';btn.classList.remove('wishlisted');
    toast('Wishlist se hata diya');
  }else{
    wishlist.push(id);btn.textContent='❤️';btn.classList.add('wishlisted');
    toast('Wishlist mein add ho gaya! ❤️','success');
  }
  saveW();
}
function toggleWishlist(){
  if(!wishlist.length){toast('Wishlist khali hai! Products pe ❤️ dabao.');return}
  toast(`Aapki wishlist mein ${wishlist.length} item(s) hain 💕`);
}

// ══════════════════════════════════════
//  CART
// ══════════════════════════════════════
function addCart(pid,size,qty=1){
  const p=PRODUCTS.find(x=>x.id===pid);if(!p)return;
  size=size||selSizes[pid]||p.sizes[0];
  const key=`${pid}_${size}`;
  const ex=cart.find(x=>x.key===key);
  if(ex)ex.qty+=qty;
  else cart.push({key,pid,size,qty,name:p.name,price:p.price,img:p.img,bg:p.bg});
  save();renderCart();
  // Shake cart icon
  const btn=document.getElementById('cart-icon-btn');
  btn.classList.add('cart-shake');
  setTimeout(()=>btn.classList.remove('cart-shake'),420);
  toast(`${p.name} cart mein add ho gai! 🛒`,'success');
}

function removeCart(key){
  cart=cart.filter(x=>x.key!==key);save();renderCart();
}
function changeQty(key,d){
  const it=cart.find(x=>x.key===key);if(!it)return;
  it.qty+=d;if(it.qty<=0)removeCart(key);else{save();renderCart();}
}

function updateBadge(){
  document.getElementById('cart-count').textContent=cart.reduce((s,i)=>s+i.qty,0);
}

function renderCart(){
  const el=document.getElementById('cart-items-el');
  const ft=document.getElementById('cart-footer-el');
  if(!cart.length){
    el.innerHTML=`<div class="cart-empty"><div class="empty-icon">🛒</div><p style="font-size:14px">Cart khali hai!<br>Kuch sundar dresses dekho.</p><button class="btn btn-primary btn-sm" style="margin-top:14px" onclick="closeCart();goTo('shop')">Shop Karein 🛍️</button></div>`;
    ft.innerHTML='';return;
  }
  el.innerHTML=cart.map(i=>`
    <div class="cart-item">
      <div class="cart-item-img ${i.bg}">${i.img}</div>
      <div class="cart-item-details">
        <div class="cart-item-name">${i.name}</div>
        <div class="cart-item-meta">Size: ${i.size}</div>
        <div class="qty-row">
          <button class="qty-btn" onclick="changeQty('${i.key}',-1)">−</button>
          <span class="qty-val">${i.qty}</span>
          <button class="qty-btn" onclick="changeQty('${i.key}',1)">+</button>
          <button class="cart-del" onclick="removeCart('${i.key}')" title="Hatao">🗑️</button>
        </div>
      </div>
      <div class="cart-item-price">Rs ${(i.price*i.qty).toLocaleString()}</div>
    </div>`).join('');

  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const ship=sub>=2000?0:200;
  const tot=sub+ship;
  const pct=Math.min(100,Math.round(sub/2000*100));

  ft.innerHTML=`
    <div class="shipping-bar-wrap">
      <div class="shipping-bar-label">${ship===0?'🎉 Free delivery mil gayi!':'Rs '+(2000-sub).toLocaleString()+' aur add karein — free delivery!'}</div>
      <div class="shipping-bar"><div class="shipping-bar-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="sum-row"><span>Subtotal</span><span>Rs ${sub.toLocaleString()}</span></div>
    <div class="sum-row"><span>Shipping</span><span>${ship===0?'<span style="color:var(--mint-deep)">FREE ✓</span>':'Rs '+ship}</span></div>
    <div class="sum-row total"><span>Total</span><span>Rs ${tot.toLocaleString()}</span></div>
    <div class="cart-btns">
      <button class="cart-checkout-btn" onclick="openCheckout()">🎀 Checkout / Place Order</button>
      <button class="cart-wa-btn" onclick="cartWhatsApp()">💬 WhatsApp pe Direct Order</button>
      <button class="cart-continue" onclick="closeCart()">← Shopping Continue Karein</button>
    </div>`;
}

function openCart(){
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-sidebar').classList.add('open');
  renderCart();
}
function closeCart(){
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-sidebar').classList.remove('open');
}

// ══════════════════════════════════════
//  PRODUCT MODAL
// ══════════════════════════════════════
function openProdModal(pid){
  const p=PRODUCTS.find(x=>x.id===pid);if(!p)return;
  const iw=wishlist.includes(pid);
  const ss=selSizes[pid]||p.sizes[0];
  const stars='★'.repeat(Math.round(p.rating))+'☆'.repeat(5-Math.round(p.rating));
  document.getElementById('product-modal').innerHTML=`
    <button class="modal-close" onclick="closeModal(null,true)">✕</button>
    <div class="modal-inner">
      <div class="modal-grid">
        <div>
          <div class="modal-img-big ${p.bg}">${p.img}</div>
          <div style="margin-top:18px">
            <div style="font-weight:700;font-size:13px;margin-bottom:10px">Customer Reviews</div>
            <div class="review-card"><div class="stars" style="font-size:13px">${stars}</div><div class="review-author">Fatima A. · Karachi</div><div class="review-text">"Bilkul wahi mila jo socha tha! Quality aur stitching perfect hai."</div></div>
            <div class="review-card" style="animation-delay:.1s"><div class="stars" style="font-size:13px">${stars}</div><div class="review-author">Sara K. · Lahore</div><div class="review-text">"Meri beti ne pehna to sab ne tarif ki. Bohot sundar!"</div></div>
          </div>
        </div>
        <div>
          ${p.badge?`<span class="badge badge-rose" style="margin-bottom:10px;display:inline-flex">${p.badge}</span>`:''}
          <div class="modal-title">${p.name}</div>
          <div class="stars" style="font-size:15px;margin-bottom:8px">${stars} <span style="font-size:13px;color:var(--muted)">${p.rating} (${p.reviews} reviews)</span></div>
          <div class="modal-price">Rs ${p.price.toLocaleString()}${p.old?`<span style="text-decoration:line-through;color:var(--muted);font-size:17px;margin-left:8px">Rs ${p.old.toLocaleString()}</span>`:''}</div>
          <p class="modal-desc">${p.desc}</p>
          <div class="field-label">Size Select Karein</div>
          <div class="size-chips" style="margin-bottom:16px" id="msc-${pid}">${p.sizes.map(s=>`<span class="size-chip${ss===s?' selected':''}" onclick="selSize(${pid},'${s}',this);document.getElementById('msc-${pid}').querySelectorAll('.size-chip').forEach(c=>c.classList.remove('selected'));this.classList.add('selected')">${s}</span>`).join('')}</div>
          <div class="field-label">Color</div>
          <div class="color-dots" style="margin-bottom:16px">${p.colors.map((c,i)=>`<div class="color-dot${i===0?' selected':''}" style="background:${c}" onclick="this.parentElement.querySelectorAll('.color-dot').forEach(d=>d.classList.remove('selected'));this.classList.add('selected')"></div>`).join('')}</div>
          <div class="field-label">Quantity</div>
          <div class="qty-big">
            <button class="qty-big-btn" onclick="let v=document.getElementById('mq${pid}');v.textContent=Math.max(1,+v.textContent-1)">−</button>
            <span class="qty-big-val" id="mq${pid}">1</span>
            <button class="qty-big-btn" onclick="let v=document.getElementById('mq${pid}');v.textContent=+v.textContent+1">+</button>
            <span style="font-size:12px;color:var(--muted)">${p.stock} baqi</span>
          </div>
          <button class="modal-add-btn" onclick="addCart(${pid},selSizes[${pid}]||'${p.sizes[0]}',+document.getElementById('mq${pid}').textContent);closeModal(null,true)">🛒 Cart Mein Add Karein</button>
          <button class="modal-wa-btn" onclick="buyNowWhatsApp(${pid});closeModal(null,true)">💬 WhatsApp pe Seedha Order</button>
          <button class="modal-wish-btn" onclick="toggleWish(${pid},this)" id="mwb${pid}">${iw?'❤️ Wishlist Mein Hai':'🤍 Wishlist Mein Add Karein'}</button>
          <div class="delivery-box">
            <div class="db-title">📦 Delivery & Returns</div>
            <p>• Karachi mein 1-3 din mein delivery<br>• Pakistan-wide: 5-7 din<br>• Rs 2000+ pe free shipping (Karachi)<br>• Cash on Delivery available<br>• 7 din mein return – koi sawaal nahi</p>
          </div>
        </div>
      </div>
    </div>`;
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal(e,force=false){
  if(force||!e||e.target===document.getElementById('modal-overlay'))
    document.getElementById('modal-overlay').classList.remove('open');
}

// ══════════════════════════════════════
//  CHECKOUT
// ══════════════════════════════════════
let promoDiscount=0;
let selPayment='💵 Cash on Delivery';

function openCheckout(){
  closeCart();
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const ship=sub>=2000?0:200;
  const tot=sub+ship;
  const om=document.getElementById('order-modal');
  om.innerHTML=`
    <button class="modal-close" onclick="closeOrderModal(null,true)">✕</button>
    <div style="padding:16px 26px 28px;margin-top:-44px">
      <div class="step-hd"><div class="step-dot">1</div><div class="step-title">Delivery Details</div></div>
      <div class="form-grid">
        <div class="fg"><label>Naam *</label><input type="text" id="o-name" required placeholder="Aapka poora naam"></div>
        <div class="fg"><label>Phone/WhatsApp *</label><input type="tel" id="o-phone" required placeholder="03XXXXXXXXX"></div>
        <div class="fg"><label>Email</label><input type="email" id="o-email" placeholder="Optional"></div>
        <div class="fg"><label>City *</label><input type="text" id="o-city" required placeholder="Karachi, Lahore…"></div>
        <div class="fg full"><label>Poora Address *</label><textarea id="o-addr" required placeholder="Ghar number, gali, mohalla…" style="min-height:70px"></textarea></div>
      </div>
      <div class="step-hd"><div class="step-dot">2</div><div class="step-title">Payment Method</div></div>
      <div class="pay-grid" id="pay-grid">
        ${['💵 Cash on Delivery','🏦 Bank Transfer','📱 EasyPaisa','📱 JazzCash'].map((m,i)=>`
          <div class="pay-opt${i===0?' selected':''}" onclick="document.querySelectorAll('.pay-opt').forEach(x=>x.classList.remove('selected'));this.classList.add('selected');selPayment='${m}'">${m}</div>`).join('')}
      </div>
      <div class="step-hd"><div class="step-dot">3</div><div class="step-title">Promo Code</div></div>
      <div class="promo-row">
        <input type="text" id="promo-inp" placeholder="Code likhein (try: GULABI10)">
        <button class="promo-apply" onclick="applyPromo()">Apply</button>
      </div>
      <div id="promo-msg" style="font-size:12px;margin-bottom:10px;min-height:18px"></div>
      <div class="step-hd"><div class="step-dot">4</div><div class="step-title">Order Summary</div></div>
      <div class="order-summary-box">
        ${cart.map(i=>`<div class="os-row"><span>${i.img} ${i.name} (${i.size}) ×${i.qty}</span><span>Rs ${(i.price*i.qty).toLocaleString()}</span></div>`).join('')}
        <div class="os-row"><span>Shipping</span><span id="sum-ship">${ship===0?'FREE ✓':'Rs '+ship}</span></div>
        <div class="os-row"><span>Total</span><span id="sum-tot">Rs ${tot.toLocaleString()}</span></div>
      </div>
      <button class="place-order-btn" onclick="placeOrder(${sub},${ship})">🎀 Order Place Karein</button>
      <button class="order-wa-alt" onclick="cartWhatsApp();closeOrderModal(null,true)">💬 WhatsApp pe Direct Order</button>
      <p style="font-size:11px;color:var(--muted);text-align:center;margin-top:10px">Order place karne ke baad hum phone/WhatsApp pe confirm karenge.</p>
    </div>`;
  document.getElementById('order-modal-overlay').classList.add('open');
}

function applyPromo(){
  const code=document.getElementById('promo-inp').value.trim().toUpperCase();
  const codes={GULABI10:10,BABY15:15,KARACHI20:20,EID25:25};
  const msg=document.getElementById('promo-msg');
  if(codes[code]){
    promoDiscount=codes[code];
    msg.innerHTML=`<span style="color:var(--mint-deep)">✅ "${code}" — ${promoDiscount}% discount lag gaya!</span>`;
    toast(`${promoDiscount}% discount apply ho gaya! 🎉`,'success');
  }else{
    promoDiscount=0;
    msg.innerHTML=`<span style="color:#e04a6f">❌ Invalid code. Try: GULABI10, BABY15, KARACHI20, EID25</span>`;
  }
}

function placeOrder(sub,ship){
  const name=document.getElementById('o-name').value.trim();
  const phone=document.getElementById('o-phone').value.trim();
  const city=document.getElementById('o-city').value.trim();
  const addr=document.getElementById('o-addr').value.trim();
  const email=document.getElementById('o-email')?.value.trim()||'';
  if(!name||!phone||!city||!addr){toast('Sab required fields bharein ⚠️');return}
  const disc=Math.round(sub*promoDiscount/100);
  const tot=sub+ship-disc;
  const order={
    id:'GD-'+Date.now().toString().slice(-6),
    date:new Date().toLocaleDateString('en-PK',{day:'2-digit',month:'short',year:'numeric'}),
    name,phone,email,city,address:addr,
    payment:selPayment,
    items:[...cart],subtotal:sub,shipping:ship,discount:disc,total:tot,
    status:'Processing'
  };
  orders.unshift(order);saveO();
  cart=[];save();renderCart();promoDiscount=0;

  // Send WhatsApp notification
  setTimeout(()=>orderWhatsApp(order),800);
  // Send Email notification
  setTimeout(()=>sendOrderEmail(order),1200);

  document.getElementById('order-modal').innerHTML=`
    <div class="order-success">
      <div class="big-check">🎉</div>
      <h2>Order Place Ho Gaya!</h2>
      <p><strong>Order ID: ${order.id}</strong></p>
      <p>Shukriya ${name}! Aapki pyari dresses Ammi ke haathon se tayyar ho rahi hain.</p>
      <p style="font-size:13px">Ham aapko <strong>${phone}</strong> pe WhatsApp/call se confirm karenge.</p>
      <div class="next-steps">
        <strong style="color:var(--mint-deep)">📦 Aage kya hoga?</strong><br>
        1. Ammi order tayyar karengi 🧵<br>
        2. Ham 24 ghante mein call/WhatsApp karenge<br>
        3. ${city} mein ${city.toLowerCase().includes('karachi')?'1-3':'5-7'} din mein delivery
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-primary" onclick="closeOrderModal(null,true)">Shopping Jari Rakho 🛍️</button>
        <button class="btn btn-wa" onclick="directWhatsApp()">WhatsApp Track 💬</button>
      </div>
    </div>`;
  toast(`Order ${order.id} place ho gaya! 🎀`,'success');
}

function closeOrderModal(e,force=false){
  if(force||!e||e.target===document.getElementById('order-modal-overlay'))
    document.getElementById('order-modal-overlay').classList.remove('open');
}

// ══════════════════════════════════════
//  MY ORDERS
// ══════════════════════════════════════
function openOrders(){
  const list=document.getElementById('orders-list');
  if(!orders.length){
    list.innerHTML=`<div style="text-align:center;padding:44px;color:var(--muted)">
      <div style="font-size:52px;margin-bottom:14px;animation:float 3s ease-in-out infinite">📦</div>
      <p style="font-size:15px">Abhi tak koi order nahi. Chalo shopping karein!</p>
      <button class="btn btn-primary" style="margin-top:16px" onclick="closeOrders(null,true);goTo('shop')">Shop Karein 🛍️</button>
    </div>`;
  }else{
    const sc={'Processing':'s-proc','Shipped':'s-ship','Delivered':'s-del'};
    list.innerHTML=orders.map((o,i)=>`
      <div class="order-card" style="animation-delay:${i*.07}s">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px">
          <div><div style="font-weight:700;font-size:15px">Order #${o.id}</div><div style="font-size:12px;color:var(--muted)">${o.date}</div></div>
          <span class="o-status ${sc[o.status]||'s-proc'}">● ${o.status}</span>
        </div>
        <div style="font-size:13px;color:var(--muted);margin-bottom:10px;line-height:1.6">${o.items.map(i=>`${i.img} ${i.name} (${i.size}) ×${i.qty}`).join(' • ')}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div style="font-size:13px"><strong>Rs ${o.total.toLocaleString()}</strong> · ${o.payment}</div>
          <div style="font-size:12px;color:var(--muted)">📍 ${o.city}</div>
        </div>
        <button onclick="orderWhatsApp(${JSON.stringify(o).replace(/"/g,'&quot;')})" style="margin-top:10px;padding:8px 16px;border-radius:999px;background:#25D366;color:#fff;border:none;font-size:12px;font-weight:600;cursor:pointer">💬 WhatsApp pe Track Karein</button>
      </div>`).join('');
  }
  document.getElementById('orders-modal').classList.add('open');
  return false;
}
function closeOrders(e,force=false){
  if(force||!e||e.target===document.getElementById('orders-modal'))
    document.getElementById('orders-modal').classList.remove('open');
}

// ══════════════════════════════════════
//  CUSTOM ORDER SUBMIT
// ══════════════════════════════════════
function submitCustomOrder(e){
  e.preventDefault();
  const data={
    name:document.getElementById('c-name').value.trim(),
    phone:document.getElementById('c-phone').value.trim(),
    email:document.getElementById('c-email').value.trim(),
    size:document.getElementById('c-size').value,
    type:document.getElementById('c-type').value,
    color:document.getElementById('c-color').value.trim(),
    desc:document.getElementById('c-desc').value.trim(),
    city:document.getElementById('c-city').value.trim(),
    budget:document.getElementById('c-budget').value,
    imgurl:document.getElementById('c-imgurl').value.trim(),
  };
  // Send WhatsApp
  customWhatsApp();
  // Send Email
  setTimeout(()=>sendCustomEmail(data),600);
  toast(`${data.name} ki custom order WhatsApp aur email pe bhej di!`,'success');
  setTimeout(()=>toast('Ammi 24 ghante mein aapse baat karengi! 🧵','success'),1800);
  e.target.reset();
}

// ══════════════════════════════════════
//  NEWSLETTER
// ══════════════════════════════════════
function subNewsletter(e){
  e.preventDefault();
  const em=document.getElementById('nl-email').value.trim();
  if(subs.includes(em)){toast('Aap pehle se subscribe hain! 💕');return}
  subs.push(em);saveS();
  toast(`Welcome! ${em.split('@')[0]} ko updates milenge 🌸`,'success');
  document.getElementById('nl-email').value='';
}

// ══════════════════════════════════════
//  INIT
// ══════════════════════════════════════
document.addEventListener('DOMContentLoaded',()=>{
  renderCats();renderFilters();renderProducts();updateBadge();
  // Intersection observer for scroll animations
  const obs=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0)';obs.unobserve(e.target)}});
  },{threshold:.1});
  document.querySelectorAll('.product-card,.test-card,.cat-card').forEach(el=>{
    el.style.opacity='0';el.style.transition='opacity .5s ease, transform .5s ease';obs.observe(el);
  });
});