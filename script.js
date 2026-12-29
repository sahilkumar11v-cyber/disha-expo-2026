'use strict';

const HOST_PHONE = '';
const WHATSAPP_NUMBER = '';

const $ = id=>document.getElementById(id);
const modal=$('modal');

const rooms={
 standard:{name:'Standard Room',price:900,capacity:2},
 deluxe:{name:'Deluxe Room',price:1400,capacity:2},
 family:{name:'Family Room',price:2000,capacity:4}
};

function mapLink(q){
 return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
}

function external(q,label){
 return `<a class="btn" href="${mapLink(q)}" target="_blank" rel="noopener">${label}</a>`;
}

function show(title,html){
 $('modalTitle').textContent=title;
 $('modalBody').innerHTML=html;
 if(!modal.open)modal.showModal();
}

$('menuToggle').onclick=()=>{
 $('nav').classList.toggle('open');
};

document.querySelectorAll('nav a').forEach(a=>{
 a.onclick=()=>$('nav').classList.remove('open');
});

document.addEventListener('click',e=>{
 if(!$('nav').contains(e.target)&&!$('menuToggle').contains(e.target)){
  $('nav').classList.remove('open');
 }
});

$('closeModal').onclick=()=>modal.close();

modal.addEventListener('click',e=>{
 if(e.target===modal){
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
 }
});

function booking(type='standard'){
 modal.close();
 $('roomType').value=type;
 $('guests').max=rooms[type].capacity;
 $('guests').value=Math.min(Number($('guests').value)||1,rooms[type].capacity);
 $('contact').scrollIntoView({behavior:'smooth'});
}

document.querySelectorAll('[data-book]').forEach(b=>{
 b.onclick=()=>booking(b.dataset.book);
});

$('roomType').onchange=()=>{
 const cap=rooms[$('roomType').value].capacity;
 $('guests').max=cap;
 if(Number($('guests').value)>cap)$('guests').value=cap;
};

function localToday(){
 const d=new Date();
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

$('checkin').min=localToday();
$('checkout').min=localToday();

$('checkin').onchange=()=>{
 const d=new Date($('checkin').value+'T00:00:00Z');
 d.setUTCDate(d.getUTCDate()+1);
 if(!isNaN(d))$('checkout').min=d.toISOString().slice(0,10);
};

$('bookingForm').onsubmit=e=>{
 e.preventDefault();

 const room=rooms[$('roomType').value];
 const guests=Number($('guests').value);
 const nights=(new Date($('checkout').value)-new Date($('checkin').value))/86400000;

 if(!Number.isFinite(nights)||nights<1||guests>room.capacity){
  $('bookingStatus').textContent='Please check your dates and room capacity.';
  return;
 }

 const request={
  name:$('guestName').value,
  phone:$('guestPhone').value,
  room:room.name,
  guests,
  checkin:$('checkin').value,
  checkout:$('checkout').value,
  nights,
  estimatedCost:nights*room.price
 };

 const message=
 `HimStay Booking Request\nGuest: ${request.name}\nRoom: ${request.room}\nGuests: ${guests}\nCheck-in: ${request.checkin}\nCheck-out: ${request.checkout}\nEstimated room cost: ₹${request.estimatedCost}`;

 $('bookingStatus').textContent=
 `Estimated cost ₹${request.estimatedCost}. Request prepared, not confirmed.`;

 show('Booking Request',`
  <div class="result">
  ${request.room}<br>
  ${nights} night(s) • ${guests} guest(s)<hr>
  Estimated total: ₹${request.estimatedCost}
  </div>
  <button id="downloadBooking">Download Booking Request</button>
  <p>Host confirmation is required before travel.</p>
 `);

 $('downloadBooking').onclick=()=>{
  const blob=new Blob([message+'\nPhone: '+request.phone],{type:'text/plain'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download='HimStay-Booking.txt';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 };

 if(WHATSAPP_NUMBER){
  const a=document.createElement('a');
  a.className='btn';
  a.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(message);
  a.target='_blank';
  a.rel='noopener';
  a.textContent='Send Booking on WhatsApp';
  $('modalBody').append(a);
 }
};

const features={

 booking:()=>booking(),

 food:()=>show('Homemade Himachali Food',`
 <div class="result">Breakfast — ₹100/person</div>
 <div class="result">Vegetarian Lunch — ₹180/person</div>
 <div class="result">Traditional Dinner — ₹220/person</div>
 <p>Illustrative menu prices. Confirm food arrangements with the host.</p>
 `),

 tours:()=>show('Local Experiences',`
 <h3>Maa Chintpurni Temple</h3>
 <p>Plan a spiritual visit near the homestay area.</p>
 ${external('Maa Chintpurni Temple Una','View Temple')}
 <h3>Village Experience</h3>
 <p>Explore local traditions, village walks and Himachali hospitality with host guidance.</p>
 `),

 map:()=>show('Explore Our Area',`
 <iframe
 title="Chintpurni area map"
 loading="lazy"
 src="https://maps.google.com/maps?q=Chintpurni%2C%20Una%2C%20Himachal%20Pradesh&t=&z=14&ie=UTF8&iwloc=&output=embed">
 </iframe>
 ${external('Chintpurni Una Himachal Pradesh','Open Full Map')}
 <p>Area map. Exact homestay address is not configured.</p>
 `),

 hotels:()=>show('Nearby Hotels & Homestays',`
 ${external('Hotels near Chintpurni Una','Find Local Hotels')}
 ${external('Homestays near Chintpurni Una','Find Local Homestays')}
 ${external('Restaurants near Chintpurni Una','Find Local Restaurants')}
 <p>Google Maps results provide listings. Confirm current rates and availability.</p>
 `),

 transport:()=>show('Transportation',`
 ${external('Bus stand Chintpurni Himachal Pradesh','Nearby Bus Stations')}
 <a class="btn" href="https://www.hrtchp.com/"
 target="_blank" rel="noopener">HRTC Bus Information</a>
 ${external('Taxi service Chintpurni Una','Find Local Taxis')}
 `),

 emergency:()=>show('Emergency Services',`
 <a class="btn sos" href="tel:112">📞 112 Emergency Assistance</a>
 ${external('Hospitals near Chintpurni Una','Nearby Hospitals')}
 ${external('Police station near Chintpurni Una','Nearby Police Stations')}
 `),

 phone:()=>{
  if(HOST_PHONE){
   window.location.href='tel:'+HOST_PHONE;
  }else{
   show('Contact Host','<p>Host phone number has not been configured.</p>');
  }
 },

 whatsapp:()=>{
  if(WHATSAPP_NUMBER){
   window.open('https://wa.me/'+WHATSAPP_NUMBER,'_blank','noopener');
  }else{
   show('WhatsApp Booking','<p>Host WhatsApp number has not been configured.</p>');
  }
 },

 compare:()=>{
  show('Room & Food Price Comparison',`
  <label>HimStay Room</label>
  <select id="compareRoom">
  <option value="900">Standard — ₹900</option>
  <option value="1400">Deluxe — ₹1400</option>
  <option value="2000">Family — ₹2000</option>
  </select>

  <label>Other hotel's room price per night</label>
  <input id="otherRoom" type="number" min="0" placeholder="Enter quoted price">

  <label>HimStay daily food cost per person</label>
  <input id="ownFood" type="number" min="0" value="500">

  <label>Other hotel's food cost per person</label>
  <input id="otherFood" type="number" min="0" placeholder="Enter quoted food cost">

  <label>Nights</label>
  <input id="compareNights" type="number" min="1" max="365" value="2">

  <label>Guests</label>
  <input id="compareGuests" type="number" min="1" max="4" value="2">

  <button id="compareNow">Compare Total Cost</button>
  <div id="compareResult"></div>
  <small>Comparison uses entered prices, not automatically retrieved hotel tariffs.</small>
  `);

  $('compareNow').onclick=()=>{
   const ids=['otherRoom','ownFood','otherFood','compareNights','compareGuests'];

   if(ids.some(i=>$(i).value===''||!$(i).checkValidity())){
    $('compareResult').textContent='Enter valid room and food prices.';
    return;
   }

   const [r,f,g,n,p]=ids.map(i=>Number($(i).value));

   const own=Number($('compareRoom').value)*n+f*p*(n+1);
   const other=r*n+g*p*(n+1);

   $('compareResult').innerHTML=`
   <div class="comparison">
   <div>HimStay<h3>₹${own}</h3></div>
   <div>Other Hotel<h3>₹${other}</h3></div>
   </div>
   <div class="result">
   ${own===other?'Both cost the same.':own<other?'HimStay is cheaper by ₹'+(other-own):'Other Hotel is cheaper by ₹'+(own-other)}
   </div>`;
  };
 },

 bot:()=>{
  show('HimStay Travel Assistant',`
  <p>Hello! Ask me about rooms, food, booking, transport or temple visits.</p>
  <small>Rule-based travel assistant</small>
  <input id="botQuestion" placeholder="Ask your question">
  <button id="askBot">Ask</button>
  <div id="botAnswer" class="chat-answer" role="status">How can I help?</div>
  `);

  $('askBot').onclick=()=>{
   const q=$('botQuestion').value.toLowerCase().trim();
   let answer;

   if(/emergency|hospital|police|आपातकाल/.test(q)){
    answer='Use Emergency Help for nearby hospitals, police stations and 112.';
   }else if(/food|meal|khana|भोजन/.test(q)){
    answer='Sample prices: Breakfast ₹100, lunch ₹180 and dinner ₹220 per person.';
   }else if(/room|price|rent|cost|किराया/.test(q)){
    answer='Sample room prices: Standard ₹900, Deluxe ₹1400, Family ₹2000 per night.';
   }else if(/temple|mandir|chintpurni|मंदिर/.test(q)){
    answer='Open Local Tours for Maa Chintpurni Temple and nearby experiences.';
   }else if(/bus|taxi|transport|बस/.test(q)){
    answer='Open Transportation for bus information and nearby taxi searches.';
   }else if(/book|booking|बुकिंग/.test(q)){
    answer='Use the booking form to prepare your request and estimated room cost.';
   }else{
    answer='Please ask about rooms, food, transport, booking, emergency help or temple visits.';
   }

   $('botAnswer').textContent=answer;
  };
 }
};

document.querySelectorAll('[data-open]').forEach(button=>{
 button.onclick=()=>{
  const fn=features[button.dataset.open];
  if(fn)fn();
 };
});

let hindi=false;

const translations=[...document.querySelectorAll('[data-hi]')].map(el=>({
 el,
 original:el.innerHTML,
 hindi:el.dataset.hi
}));

$('language').onclick=()=>{
 hindi=!hindi;
 document.documentElement.lang=hindi?'hi':'en';
 translations.forEach(item=>{
  if(hindi)item.el.textContent=item.hindi;
  else item.el.innerHTML=item.original;
 });
 $('language').textContent=hindi?'English':'हिंदी';
};

console.log('HimStay Theme Patch Loaded');
