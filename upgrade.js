(() => {
'use strict';

const $ = id => document.getElementById(id);

const CONTACT = {
 phone: '',
 whatsapp: '',
 email: ''
};

function show(title,html){
 $('modalTitle').textContent=title;
 $('modalBody').innerHTML=html;
 if(!$('modal').open)$('modal').showModal();
}

const knowledge={
 dham:{
  title:'Himachali Dham',
  text:'Dham is a traditional Himachali feast prepared for festivals, weddings and community occasions. Menus vary by region and often include rice, lentils, Madra and sweet dishes.'
 },
 siddu:{
  title:'Siddu',
  text:'Siddu is a traditional steamed bread made with wheat flour. It may contain lentil or nut-based fillings and is commonly enjoyed with ghee or chutney.'
 },
 madra:{
  title:'Madra',
  text:'Madra is a traditional Himachali yoghurt-based preparation, often made with chickpeas or kidney beans and aromatic spices.'
 },
 babru:{
  title:'Babru',
  text:'Babru is a traditional fried bread from Himachal Pradesh, commonly prepared with a black gram filling.'
 },
 nati:{
  title:'Himachali Nati',
  text:'Nati is a traditional folk dance performed collectively during festivals, celebrations and social gatherings.'
 },
 craft:{
  title:'Local Handicrafts',
  text:'Himachal is known for traditional woollen shawls, caps, weaving and other handmade products. Buying directly from artisans supports their livelihoods.'
 },
 village:{
  title:'Village Experience',
  text:'Experience village surroundings, traditional architecture and local customs. Arrange a guided village walk with your host and respect residents privacy.'
 },
 farm:{
  title:'Local Agriculture',
  text:'Agriculture is an important part of Himachali rural life. Ask your host whether a seasonal farm visit can be arranged with the farmers permission.'
 }
};

document.querySelectorAll('[data-knowledge]').forEach(button=>{
 button.onclick=()=>{
  const item=knowledge[button.dataset.knowledge];
  if(!item)return;
  show(item.title,`<p>${item.text}</p>`);
 };
});

$('menuToggle').setAttribute('aria-expanded','false');

$('menuToggle').onclick=()=>{
 const open=$('nav').classList.toggle('open');
 $('menuToggle').setAttribute('aria-expanded',String(open));
 $('menuToggle').textContent=open?'✕':'☰';
};

function closeMenu(){
 $('nav').classList.remove('open');
 $('menuToggle').textContent='☰';
 $('menuToggle').setAttribute('aria-expanded','false');
}

document.querySelectorAll('nav a').forEach(a=>{
 a.onclick=closeMenu;
});

document.addEventListener('click',e=>{
 if(!$('nav').contains(e.target)&&!$('menuToggle').contains(e.target)){
  closeMenu();
 }
});

document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeMenu();
});

function readPosts(){
 try{
  const data=JSON.parse(localStorage.getItem('himstay-community')||'[]');
  return Array.isArray(data)?data:[];
 }catch{return []}
}

$('communityButton').onclick=()=>{

 show('Traveller Community',`
 <p>Share a travel tip or suggestion.</p>
 <small>Posts remain on this device. This is not a public online community.</small>
 <textarea id="communityText" maxlength="500" placeholder="Write your travel tip..."></textarea>
 <button id="publishPost">Save Travel Tip</button>
 <div id="communityList"></div>
 <button id="clearPosts">Clear My Local Tips</button>
 `);

 function render(){
  const list=$('communityList');
  list.replaceChildren();

  const posts=readPosts();

  posts.forEach(post=>{
   const div=document.createElement('div');
   div.className='community-post';
   div.textContent=String(post);
   list.append(div);
  });

  if(!posts.length){
   list.textContent='No travel tips saved yet.';
  }
 }

 $('publishPost').onclick=()=>{
  const text=$('communityText').value.trim();
  if(!text)return;

  const posts=readPosts();
  posts.unshift(text);

  try{
   localStorage.setItem('himstay-community',JSON.stringify(posts.slice(0,30)));
   $('communityText').value='';
   render();
  }catch{
   $('communityList').textContent='Storage unavailable.';
  }
 };

 $('clearPosts').onclick=()=>{
  if(confirm('Clear locally saved travel tips?')){
   try{localStorage.removeItem('himstay-community')}catch{}
   render();
  }
 };

 render();
};

let rating=0;

document.querySelectorAll('[data-rating]').forEach(button=>{
 button.onclick=()=>{
  rating=Number(button.dataset.rating);

  document.querySelectorAll('[data-rating]').forEach(b=>{
   b.classList.toggle('active',Number(b.dataset.rating)<=rating);
   b.setAttribute('aria-pressed',String(Number(b.dataset.rating)===rating));
  });

  const descriptions=['','Very Poor','Poor','Average','Good','Excellent'];

  $('ratingText').textContent=`${rating}/5 — ${descriptions[rating]}`;
 };
});

$('reviewForm').onsubmit=e=>{
 e.preventDefault();

 if(!rating){
  $('reviewStatus').textContent='Please select your rating.';
  return;
 }

 const data={
  rating,
  category:$('reviewCategory').value,
  positive:$('reviewPositive').value.trim(),
  improvement:$('reviewNegative').value.trim(),
  date:new Date().toISOString()
 };

 if(!data.positive&&!data.improvement){
  $('reviewStatus').textContent='Please write your experience.';
  return;
 }

 const blob=new Blob(
 [JSON.stringify(data,null,2)],
 {type:'application/json'}
 );

 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');

 a.href=url;
 a.download='HimStay-Honest-Feedback.json';
 document.body.append(a);
 a.click();
 a.remove();

 setTimeout(()=>URL.revokeObjectURL(url),1000);

 $('reviewStatus').textContent=
 'Your feedback file is ready. Thank you for your honest opinion.';
};

document.querySelectorAll('[data-open="phone"]').forEach(b=>{
 b.onclick=()=>{
  if(CONTACT.phone)location.href='tel:'+CONTACT.phone;
  else show('Contact Number','<p>Host phone number is not configured yet.</p>');
 };
});

document.querySelectorAll('[data-open="whatsapp"]').forEach(b=>{
 b.onclick=()=>{
  if(CONTACT.whatsapp){
   window.open(
    'https://wa.me/'+CONTACT.whatsapp+'?text='+encodeURIComponent('Hello HimStay, I would like to enquire about a room.'),
    '_blank','noopener'
   );
  }else show('WhatsApp','<p>Host WhatsApp number is not configured yet.</p>');
 };
});

$('emailContact').onclick=()=>{
 if(CONTACT.email){
  location.href='mailto:'+CONTACT.email+'?subject=HimStay%20Enquiry';
 }else show('Email Contact','<p>Host email address is not configured yet.</p>');
};

function answer(question){

 const q=question.toLowerCase().trim();

 if(/emergency|police|hospital|आपातकाल|अस्पताल/.test(q)){
  return 'Open Emergency Help to search for nearby hospitals and police stations or call 112 in an emergency.';
 }

 if(/dham|धाम/.test(q))return knowledge.dham.text;
 if(/siddu|sidu|सिड्डू/.test(q))return knowledge.siddu.text;
 if(/madra|मदरा/.test(q))return knowledge.madra.text;
 if(/babru|बबरू/.test(q))return knowledge.babru.text;
 if(/nati|नाटी/.test(q))return knowledge.nati.text;

 if(/food|meal|dinner|lunch|khana|खाना|भोजन/.test(q)){
  return 'HimStay has an illustrative vegetarian menu: breakfast ₹100, lunch ₹180 and dinner ₹220. Traditional food experiences include Dham, Siddu and Madra.';
 }

 if(/room|price|rent|cost|किराया|कमरा/.test(q)){
  return 'Illustrative room tariffs: Standard ₹900, Deluxe ₹1400, Family ₹2000 per night. Use Compare Prices to calculate and compare total costs.';
 }

 if(/temple|mandir|chintpurni|मंदिर|चिंतपूर्णी/.test(q)){
  return 'Maa Chintpurni Temple is a prominent religious destination in District Una. Use Local Tours and Location Map to plan your visit.';
 }

 if(/bus|transport|taxi|बस/.test(q)){
  return 'Open Transportation to search for bus stations, taxis and official HRTC bus information.';
 }

 if(/book|reservation|बुकिंग/.test(q)){
  return 'Select your room, guest count and travel dates in the booking form. The request must be confirmed by the host.';
 }

 if(/family|host|परिवार/.test(q)){
  return 'HimStay is a family homestay concept designed around local hospitality near Chintpurni. Real host details are awaiting configuration.';
 }

 if(/culture|tradition|dance|संस्कृति/.test(q)){
  return 'Explore Himachali Nati, traditional meals, village customs, local handicrafts and community hospitality in our Culture section.';
 }

 if(/community|village|artisan|गांव/.test(q)){
  return 'Visit Local Community for village experiences, local agriculture and artisan information. You can also save your own travel suggestions.';
 }

 if(/review|feedback|complaint|सुझाव/.test(q)){
  return 'The Honest Feedback section lets you rate the experience, report problems and download private feedback.';
 }

 if(/location|address|where|map|स्थान/.test(q)){
  return 'HimStay focuses on the Chintpurni area, District Una, Himachal Pradesh. The exact property address has not been configured.';
 }

 if(/hello|hi$|namaste|नमस्ते/.test(q)){
  return 'Namaste! Welcome to HimStay. Ask me about Chintpurni, food, culture, accommodation or travel.';
 }

 return 'I do not have verified information about that question. Try asking about rooms, prices, booking, Chintpurni, Himachali food, transport or local culture.';
}

$('botButton').onclick=()=>{

 show('HimBot — Travel Assistant',`

 <small>Knowledge-based assistant • Works without an AI API</small>

 <div class="bot-chat" id="botChat" role="log">
 <div class="bot-message">
 Namaste! 🙏 Welcome to HimStay. How can I help you explore Himachal?
 </div>
 </div>

 <div class="bot-questions">
 <button data-question="Room prices">Room Prices</button>
 <button data-question="Himachali Dham">Local Food</button>
 <button data-question="Chintpurni Temple">Temple</button>
 <button data-question="Culture">Culture</button>
 <button data-question="Bus transport">Transport</button>
 <button data-question="Booking">Booking</button>
 </div>

 <form id="botForm">
 <input id="botInput" maxlength="300" placeholder="Ask HimBot..." required>
 <button type="submit">Send Message</button>
 </form>

 `);

 function message(text,user=false){
  const div=document.createElement('div');
  div.className='bot-message'+(user?' user':'');
  div.textContent=text;
  $('botChat').append(div);
  $('botChat').scrollTop=$('botChat').scrollHeight;
 }

 function ask(question){
  question=question.trim();
  if(!question)return;
  message(question,true);
  message(answer(question));
 }

 $('botForm').onsubmit=e=>{
  e.preventDefault();
  ask($('botInput').value);
  $('botInput').value='';
 };

 document.querySelectorAll('[data-question]').forEach(b=>{
  b.onclick=()=>ask(b.dataset.question);
 });

};

console.log('PATCH 4: Navigation, Culture, Community and HimBot loaded');
})();


// DEMO CONTACT PATCH
(() => {
 const details={
  Phone:'+91 00000 00000',
  WhatsApp:'+91 00000 00000',
  Email:'bookings@himstay.example'
 };

 function preview(type){
  document.getElementById('modalTitle').textContent=type+' Contact';
  document.getElementById('modalBody').innerHTML=
   '<div class="result">'+details[type]+'</div>'+
   '<p>Demo contact details for DISHA Expo 2026.</p>';
  const modal=document.getElementById('modal');
  if(!modal.open)modal.showModal();
 }

 document.querySelectorAll('[data-open="phone"]').forEach(b=>{
  b.onclick=()=>preview('Phone');
 });

 document.querySelectorAll('[data-open="whatsapp"]').forEach(b=>{
  b.onclick=()=>preview('WhatsApp');
 });

 document.getElementById('emailContact').onclick=()=>preview('Email');

 const info=document.createElement('div');
 info.className='result';
 info.innerHTML='📞 +91 00000 00000<br>'+
 '💬 WhatsApp: +91 00000 00000<br>'+
 '✉ bookings@himstay.example<br>'+
 '<small>Demo contact details</small>';

 document.querySelector('.contact-actions').after(info);
})();

// PATCH 5: LIVE HOTEL FINDER
(() => {
'use strict';

const $=id=>document.getElementById(id);

const CENTER={
 lat:31.808620,
 lng:76.102870
};

let searchId=0;
let controller=null;

function distance(lat1,lon1,lat2,lon2){
 const rad=x=>x*Math.PI/180;
 const a=Math.sin(rad(lat2-lat1)/2)**2+
 Math.cos(rad(lat1))*Math.cos(rad(lat2))*
 Math.sin(rad(lon2-lon1)/2)**2;

 return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(Math.max(0,1-a)));
}

function maps(query){
 return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
}

function link(url,label){
 const a=document.createElement('a');
 a.className='btn';
 a.href=url;
 a.target='_blank';
 a.rel='noopener';
 a.textContent=label;
 return a;
}

function displayHotel(hotel,container){

 const card=document.createElement('article');
 card.className='live-hotel-card';

 const title=document.createElement('h3');
 title.textContent=hotel.name;

 const info=document.createElement('p');
 info.textContent=hotel.type+' • '+hotel.distance.toFixed(2)+' km away (straight-line)';

 const actions=document.createElement('div');
 actions.className='hotel-actions';

 actions.append(
  link(maps(hotel.lat+','+hotel.lng),'📍 Google Maps'),
  link(
   'https://www.google.com/maps/dir/?api=1&destination='+
   encodeURIComponent(hotel.lat+','+hotel.lng),
   '🚗 Directions'
  )
 );

 card.append(title,info);

 if(hotel.phone){
  const contact=document.createElement('p');
  contact.textContent='Phone: '+hotel.phone;
  card.append(contact);

  const number=hotel.phone.trim();

  if(/^[+0-9 ()-]{7,25}$/.test(number)){
   const call=document.createElement('a');
   call.href='tel:'+number.replace(/[ ()-]/g,'');
   call.className='btn';
   call.textContent='📞 Call Hotel';
   actions.append(call);
  }
 }

 card.append(actions);
 container.append(card);
}

async function searchHotels(lat,lng,label,requestId){

 if(requestId!==searchId)return;

 const output=$('liveHotelResults');
 const status=$('hotelStatus');
 const radius=Number($('hotelRadius').value)*1000;

 if(controller)controller.abort();

 controller=new AbortController();
 const currentController=controller;
 const timer=setTimeout(()=>currentController.abort(),18000);

 output.replaceChildren();

 status.textContent='Searching real accommodation listings near '+label+'...';

 const query=`
 [out:json][timeout:14];
 nwr["tourism"~"^(hotel|guest_house|hostel|motel|apartment)$"]
 (around:${radius},${lat},${lng});
 out center;
 `;

 try{

  const response=await fetch(
   'https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query),
   {signal:currentController.signal}
  );

  if(!response.ok)throw new Error('Search service unavailable');

  const data=await response.json();

  if(requestId!==searchId||!$('modal').open||
     $('liveHotelResults')!==output)return;

  const seen=new Set();

  const hotels=(data.elements||[]).map(item=>{

   const tags=item.tags||{};
   const latitude=item.lat??item.center?.lat;
   const longitude=item.lon??item.center?.lon;

   return {
    name:tags.name||tags['name:en']||'',
    type:(tags.tourism||'Accommodation').replaceAll('_',' '),
    phone:tags['contact:phone']||tags.phone||'',
    lat:latitude,
    lng:longitude
   };

  }).filter(item=>
   item.name&&Number.isFinite(item.lat)&&Number.isFinite(item.lng)
  ).map(item=>({
   ...item,
   distance:distance(lat,lng,item.lat,item.lng)
  })).sort((a,b)=>a.distance-b.distance)
  .filter(item=>{
   const key=item.name.toLowerCase()+
   item.lat.toFixed(4)+item.lng.toFixed(4);

   if(seen.has(key))return false;
   seen.add(key);
   return true;
  });

  if(!hotels.length){
   status.textContent='No named accommodation listings found. Try a larger radius or Google Maps.';
  }else{
   status.textContent=
   `${hotels.length} accommodation listings found. Showing up to 25 nearest results.`;

   hotels.slice(0,25).forEach(hotel=>{
    displayHotel(hotel,output);
   });
  }

 }catch(error){

  if(requestId!==searchId||!$('modal').open||
     $('liveHotelResults')!==output)return;

  status.textContent=
  'Live directory is temporarily unavailable. Use Google Maps search below.';

 }finally{
  clearTimeout(timer);
 }

 if(requestId===searchId&&$('modal').open&&
    $('liveHotelResults')===output){

  output.append(
   link(
    maps('Hotels near '+lat+','+lng),
    '🔍 View More Hotels on Google Maps'
   )
  );
 }
}

function openFinder(){

 searchId++;
 if(controller)controller.abort();

 $('modalTitle').textContent='Live Nearby Hotel Finder';

 $('modalBody').innerHTML=`

 <p>Discover real hotels, guest houses and accommodation listings.</p>

 <label>Search Radius</label>

 <select id="hotelRadius">
 <option value="5">5 KM</option>
 <option value="10" selected>10 KM</option>
 <option value="25">25 KM</option>
 </select>

 <button id="nearChintpurni">
 🛕 Find Hotels Near Chintpurni
 </button>

 <button id="nearMe">
 📍 Find Hotels Near My Location
 </button>

 <p id="hotelStatus" role="status">
 Select a search option.
 </p>

 <div id="liveHotelResults"></div>

 <small>
 Hotel data: © OpenStreetMap contributors.
 Listings may be incomplete. Confirm prices,
 contact details and availability before booking.
 Your GPS coordinates are sent to the map search
 service only when you select location-based search.
 </small>

 <a href="https://www.openstreetmap.org/copyright"
 target="_blank" rel="noopener">Map Data Attribution</a>

 `;

 if(!$('modal').open)$('modal').showModal();

 $('nearChintpurni').onclick=()=>{
  const id=++searchId;
  searchHotels(CENTER.lat,CENTER.lng,'Chintpurni',id);
 };

 $('nearMe').onclick=()=>{

  const id=++searchId;
  if(controller)controller.abort();

  if(!navigator.geolocation){
   $('hotelStatus').textContent='GPS not supported.';
   return;
  }

  $('hotelStatus').textContent='Getting your location...';

  navigator.geolocation.getCurrentPosition(position=>{

   if(id!==searchId||!$('modal').open)return;

   searchHotels(
    position.coords.latitude,
    position.coords.longitude,
    'your location',
    id
   );

  },()=>{

   if(id!==searchId||!$('modal').open)return;

   $('hotelStatus').textContent=
   'Enable location permission or search near Chintpurni instead.';

  },{timeout:12000,maximumAge:60000});
 };
}

document.querySelectorAll('[data-open="hotels"]').forEach(button=>{
 button.onclick=openFinder;
});

$('modal').addEventListener('close',()=>{
 searchId++;
 if(controller)controller.abort();
});

console.log('PATCH 5: Live Nearby Hotel Finder Loaded');

})();
