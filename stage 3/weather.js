// Kitchen Conditions: live weather from Open-Meteo (free, no key)
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
// WMO weather codes grouped into an icon and a label
const sky=c=>c===0?['☀︎','Clear']:c<4?['⛅︎','Cloudy']:c<50?['≋','Fog']:(c>=71&&c<=77)||c===85||c===86?['❄︎','Snow']:c>=95?['⚡︎','Thunderstorm']:['☂︎','Rain'];
async function getJSON(url){const r=await fetch(url,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();return r.json()}
async function weather(){
 const out=$('#weather'),city=$('#city').value.trim(),date=$('#wdate').value;
 if(!city){out.textContent='Enter a city.';return}
 out.innerHTML='<div class="skeleton">Checking the sky…</div>';$('#check').disabled=true;
 try{
  const key=city.toLowerCase();let c=read('weather',null);
  if(!c||c.key!==key||Date.now()-c.time>6e5){ // reuse results for 10 minutes
   const p=(await getJSON('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(city))).results?.[0];
   if(!p){out.textContent='City not found. Check the spelling.';return}
   const data=await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code&daily=weather_code,temperature_2m_max,precipitation_probability_max&timezone=auto&forecast_days=16`);
   c={key,time:Date.now(),name:p.name,data};write('weather',c);
  }
  write('city',city);
  const {current:n,daily:d}=c.data,[icon,label]=sky(n.weather_code);
  const i=date?d.time.indexOf(date):-1,rain=d.precipitation_probability_max[i];
  out.innerHTML=`<h3>${esc(c.name)}</h3><p class="temp">${icon} ${Math.round(n.temperature_2m)}°C</p>
  <p>${label} · feels ${Math.round(n.apparent_temperature)}°C · humidity ${n.relative_humidity_2m}%</p>
  <div class="days">${d.time.slice(0,3).map((t,j)=>`<span>${t.slice(5)}<br>${sky(d.weather_code[j])[0]} ${Math.round(d.temperature_2m_max[j])}°</span>`).join('')}</div>
  <p><strong>${!date?'':i<0?'Pick a date within the next 16 days.':rain==null?'No rain forecast for that date yet.':`${rain}% chance of rain on ${date}. ${rain>=50?'Book a backup hall.':'Outdoor plans look fine.'}`}</strong></p>`;
 }catch{
  out.innerHTML='<p>Could not load the weather. The order board still works.</p><button>Retry</button>';
  out.querySelector('button').onclick=weather;
 }finally{$('#check').disabled=false}
}
$('#check').onclick=weather;
$('#city').value=read('city','Vellore');
weather();
