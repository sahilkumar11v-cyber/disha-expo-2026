(() => {
'use strict';

const $=id=>document.getElementById(id);

const temples=[
 {
  name:'Maa Chintpurni Temple',
  location:'Chintpurni, Una',
  info:'A revered Shakti Peeth and major pilgrimage destination.',
  query:'Maa Chintpurni Temple Una Himachal Pradesh'
 },
 {
  name:'Sheetla Mata Mandir',
  location:'Baret, Shitla',
  info:'A Devi temple in the Chintpurni region.',
  query:'Sheetla Mata Mandir Baret Himachal Pradesh'
 },
 {
  name:'Guga Zahar Peer Temple',
  location:'Thaneek Pura',
  info:'A traditional religious destination near Chintpurni.',
  query:'Guga Zahar Peer Temple Thaneek Pura Una'
 },
 {
  name:'Radha Krishna Temple',
  location:'Thaneek Pura',
  info:'A local temple dedicated to Radha and Krishna.',
  query:'Radha Krishna Temple Thaneek Pura Himachal Pradesh'
 },
 {
  name:'Mahiya Sidh Temple',
  location:'Thaneek Pura',
  info:'A local religious destination in the Chintpurni area.',
  query:'Mahiya Sidh Temple Thaneek Pura'
 },
 {
  name:'Shiv Bari Temple',
  location:'Ambota, Gagret',
  info:'A historic Shiva temple in District Una.',
  query:'Shiv Bari Temple Ambota Gagret Una'
 },
 {
  name:'Bhadar Kali Temple',
  location:'Near Daulatpur',
  info:'A traditional Devi temple in District Una.',
  query:'Bhadar Kali Temple Daulatpur Una Himachal Pradesh'
 }
];

function searchMap(query){
 return 'https://www.google.com/maps/search/?api=1&query='+
 encodeURIComponent(query);
}

function directions(query){
 return 'https://www.google.com/maps/dir/?api=1&destination='+
 encodeURIComponent(query);
}

function openTemples(){

 $('modalTitle').textContent='🛕 Nearby Temples';

 $('modalBody').innerHTML=`

 <p>Discover pilgrimage destinations in Chintpurni and the surrounding Una district.</p>

 <input id="templeSearch" placeholder="Search temple by name...">

 <div id="templeList"></div>

 <a class="btn"
 href="${searchMap('Hindu temples near Chintpurni Una Himachal Pradesh')}"
 target="_blank" rel="noopener">
 📍 Explore More Temples on Google Maps
 </a>

 <small>
 Check exact locations, temple timings and road conditions before visiting.
 </small>

 `;

 if(!$('modal').open)$('modal').showModal();

 function render(query=''){

 const list=$('templeList');
 const keyword=query.trim().toLowerCase();

 const results=temples.filter(t=>
  (t.name+' '+t.location).toLowerCase().includes(keyword)
 );

 list.innerHTML=results.map(t=>`

 <article class="temple-card">

 <span class="temple-icon">🛕</span>

 <h3>${t.name}</h3>

 <strong>📍 ${t.location}</strong>

 <p>${t.info}</p>

 <div class="temple-actions">

 <a class="btn"
 href="${searchMap(t.query)}"
 target="_blank" rel="noopener">
 View Map
 </a>

 <a class="btn secondary-map"
 href="${directions(t.query)}"
 target="_blank" rel="noopener">
 Get Directions
 </a>

 </div>
 </article>

 `).join('');

 if(!results.length){
  list.textContent='No matching temple found.';
 }

 }

 $('templeSearch').oninput=e=>render(e.target.value);

 render();

}

$('nearbyTemples').onclick=openTemples;

console.log('PATCH 9: Temple Guide Loaded');

})();
