// Service Timer: countdown to club events
const when=e=>new Date(`${e.date}T${e.time}`).getTime();
let events=read('events',null),editEvent=null,nextId=null;
if(!Array.isArray(events))events=[
 {id:'e1',name:'Project presentation',date:day(3),time:'10:00',desc:'Demo Order Up'},
 {id:'e2',name:'Club meet-up',date:day(7),time:'17:00',desc:''}];
const upcoming=()=>events.filter(e=>when(e)>Date.now()).sort((a,b)=>when(a)-when(b))[0];
function drawEvents(){
 const next=upcoming();nextId=next?.id;
 $('#next').innerHTML=next?`<h3>${esc(next.name)}</h3><p class="clock" id="clock"></p><p>Days : Hours : Minutes : Seconds</p>`
 :`<p>${events.length?'All services have started. Add the next one.':'No events yet. Add your first service.'}</p>`;
 $('#events').innerHTML=[...events].sort((a,b)=>when(a)-when(b)).map(e=>`<li data-id="${e.id}"><b>${esc(e.name)}</b> ${e.date} ${e.time} ${when(e)<=Date.now()?'(started)':''}<br>${esc(e.desc)} <button data-a="edit">Edit</button> <button data-a="del">Delete</button></li>`).join('');
 tick();
}
function tick(){
 if(upcoming()?.id!==nextId){drawEvents();return} // the current event just started
 const e=upcoming();if(!e)return;
 const s=Math.floor((when(e)-Date.now())/1000);
 $('#clock').textContent=[s/86400,s/3600%24,s/60%60,s%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(' : ');
}
const ef=$('#eventForm');
function openEvent(e){editEvent=e?.id??null;ef.reset();$('#eventErr').textContent='';for(const k of ['name','date','time','desc'])ef.elements[k].value=e?.[k]??'';$('#eventDlg').showModal()}
$('#newEvent').onclick=()=>openEvent();
$('#eventCancel').onclick=()=>$('#eventDlg').close();
ef.onsubmit=ev=>{
 ev.preventDefault();
 const v=Object.fromEntries(new FormData(ef));v.name=v.name.trim();v.desc=v.desc.trim();
 const bad=!v.name?'Name the event.':!v.date||!v.time?'Pick a date and time.':!editEvent&&when(v)<=Date.now()?'Choose a future time.':'';
 if(bad){$('#eventErr').textContent=bad;return}
 const old=events.find(e=>e.id===editEvent);
 old?Object.assign(old,v):events.push({...v,id:'e'+Date.now()});
 write('events',events);$('#eventDlg').close();drawEvents();
};
$('#events').onclick=ev=>{
 const a=ev.target.dataset.a;if(!a)return;
 const e=events.find(x=>x.id===ev.target.closest('li').dataset.id);
 if(a==='edit')return openEvent(e);
 if(confirm('Delete this event?')){events=events.filter(x=>x!==e);write('events',events);drawEvents()}
};
drawEvents();setInterval(tick,1000);
