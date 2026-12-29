(() => {
'use strict';

const $=id=>document.getElementById(id);

function show(title,html){
 $('modalTitle').textContent=title;
 $('modalBody').innerHTML=html;
 if(!$('modal').open)$('modal').showModal();
}

function weatherName(code){

 if(code===0)return '☀️ Clear Sky';
 if(code===1)return '🌤️ Mainly Clear';
 if(code===2)return '⛅ Partly Cloudy';
 if(code===3)return '☁️ Overcast';
 if([45,48].includes(code))return '🌫️ Fog';
 if(code>=51&&code<=67)return '🌧️ Rain or Drizzle';
 if(code>=71&&code<=77)return '❄️ Snow';
 if(code>=80&&code<=86)return '🌦️ Showers';
 if(code>=95)return '⛈️ Thunderstorm';

 return 'Weather Conditions';
}

$('liveWeather').onclick=async()=>{

 show('Chintpurni Live Weather',`
 <div id="weatherOutput">Loading latest weather data...</div>
 <small>Weather data provided by Open-Meteo.</small>
 `);

 const output=$('weatherOutput');

 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);

 const url=
 'https://api.open-meteo.com/v1/forecast'+
 '?latitude=31.808620&longitude=76.102870'+
 '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m'+
 '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code'+
 '&timezone=Asia%2FKolkata&forecast_days=3';

 try{

 const response=await fetch(url,{signal:controller.signal});

 if(!response.ok)throw Error('Weather unavailable');

 const data=await response.json();

 if(!output.isConnected)return;

 const c=data.current;
 const d=data.daily;

 output.innerHTML=`

 <div class="result">

 <h2>${c.temperature_2m}°C</h2>

 <strong>${weatherName(c.weather_code)}</strong>

 <p>
 Humidity: ${c.relative_humidity_2m}%<br>
 Wind: ${c.wind_speed_10m} km/h
 </p>

 <small>Weather estimate: ${c.time.replace('T',' ')} IST</small>

 </div>

 <h3>3-Day Forecast</h3>

 ${d.time.map((day,i)=>`
 <div class="result">
 <strong>${day}</strong><br>
 ${weatherName(d.weather_code[i])}<br>
 Maximum: ${d.temperature_2m_max[i]}°C<br>
 Minimum: ${d.temperature_2m_min[i]}°C<br>
 Precipitation chance: ${d.precipitation_probability_max[i]}%
 </div>
 `).join('')}
 `;

 }catch{

 if(output.isConnected){
  output.textContent='Weather service unavailable. Please try again later.';
 }

 }finally{
 clearTimeout(timeout);
 }
};

$('liveRoute').onclick=()=>{

 const destination=encodeURIComponent('Maa Chintpurni Temple, Una, Himachal Pradesh');

 show('How to Reach Chintpurni',`

 <p>Choose your travel mode to open Google Maps directions to the Chintpurni area.</p>

 <a class="btn"
 href="https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving"
 target="_blank" rel="noopener">
 🚗 Driving Directions
 </a>

 <a class="btn"
 href="https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=walking"
 target="_blank" rel="noopener">
 🚶 Walking Directions
 </a>

 <a class="btn"
 href="https://www.hrtchp.com/"
 target="_blank" rel="noopener">
 🚌 HRTC Bus Information
 </a>

 <p>Confirm the exact homestay address with the host before travelling.</p>

 `);
};

$('stayPlanner').onclick=()=>{

 show('Smart Stay Planner',`

 <label>Room Type</label>

 <select id="planRoom">
 <option value="900">Standard Room — ₹900</option>
 <option value="1400">Deluxe Room — ₹1400</option>
 <option value="2000">Family Room — ₹2000</option>
 </select>

 <label>Number of Nights</label>
 <input id="planNights" type="number" min="1" max="365" value="2">

 <label>Number of Travellers</label>
 <input id="planGuests" type="number" min="1" max="4" value="2">

 <label>Daily Meals Per Person</label>

 <select id="planFood">
 <option value="0">Room Only — ₹0</option>
 <option value="100">Breakfast — ₹100</option>
 <option value="320">Breakfast + Dinner — ₹320</option>
 <option value="500">Full Meal Plan — ₹500</option>
 </select>

 <label>Total Transportation Budget (₹)</label>
 <input id="planTransport" type="number" min="0" value="1000">

 <button id="planCalculate">Calculate Total Expenses</button>

 <div id="planResult" class="result"></div>

 <small>Illustrative tariff. Actual prices require host confirmation.</small>

 `);

 $('planCalculate').onclick=()=>{

 const ids=['planNights','planGuests','planTransport'];

 if(ids.some(id=>!$(id).checkValidity()||$(id).value==='')){
  $('planResult').textContent='Enter valid values.';
  return;
 }

 const nights=Number($('planNights').value);
 const guests=Number($('planGuests').value);
 const rate=Number($('planRoom').value);
 const food=Number($('planFood').value);
 const transport=Number($('planTransport').value);

 const capacity=rate===2000?4:2;

 if(guests>capacity){
  $('planResult').textContent='Please select a room with sufficient guest capacity.';
  return;
 }

 const accommodation=rate*nights;
 const meals=food*guests*(nights+1);
 const total=accommodation+meals+transport;

 $('planResult').innerHTML=`

 Accommodation: ₹${accommodation}<br>
 Meals: ₹${meals}<br>
 Transport: ₹${transport}<hr>

 <h2>₹${total.toLocaleString('en-IN')}</h2>

 Per Traveller: ₹${Math.round(total/guests).toLocaleString('en-IN')}

 `;

 };

 $('planCalculate').click();
};

$('tripChecklist').onclick=()=>{

 const items=[
 'Identity Card',
 'Room Booking Confirmation',
 'Cash and Payment Options',
 'Warm Clothes',
 'Personal Medicines',
 'Phone Charger',
 'Water Bottle',
 'Weather Check',
 'Host Contact Details',
 'Temple Visit Information'
 ];

 let saved=[];

 try{
  const data=JSON.parse(localStorage.getItem('himstay-travel-list')||'[]');
  if(Array.isArray(data))saved=data;
 }catch{}

 show('Personal Travel Checklist',`
 <div id="travelProgress" class="result"></div>
 <div id="travelItems"></div>
 <button id="resetTravel">Reset Checklist</button>
 `);

 function update(){

 $('travelProgress').textContent=
 items.filter(item=>saved.includes(item)).length+
 '/'+items.length+' essentials ready';

 try{
  localStorage.setItem('himstay-travel-list',JSON.stringify(saved));
 }catch{}

 }

 items.forEach(item=>{

 const label=document.createElement('label');
 label.className='check';

 const checkbox=document.createElement('input');
 checkbox.type='checkbox';
 checkbox.checked=saved.includes(item);

 checkbox.onchange=()=>{

 saved=checkbox.checked?
 [...saved,item]:
 saved.filter(x=>x!==item);

 update();
 };

 label.append(checkbox,document.createTextNode(item));
 $('travelItems').append(label);

 });

 $('resetTravel').onclick=()=>{
 saved=[];
 document.querySelectorAll('#travelItems input').forEach(c=>c.checked=false);
 update();
 };

 update();

};

console.log('PATCH 8: Smart Travel Tools Loaded');

})();
