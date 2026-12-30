const $=s=>document.querySelector(s);
const COLS=['To Do','In Progress','Served'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
let orders=[],editing=null;
const sample=()=>[
 ['Design homepage wireframes','Aarav',2,'High',0],['Prepare presentation slides','Meera',4,'Medium',0],['Finalize database schema','Kabir',6,'Low',0],
 ['Test mobile layout','Diya',-1,'High',1],['Implement authentication UI','Aarav',3,'Medium',1],['Review project documentation','Meera',1,'Low',1],
 ['Update project README','Diya',0,'Low',2],['Submit weekly progress report','Kabir',-2,'Medium',2]
].map(([title,chef,n,priority,status],i)=>({id:'demo'+i,num:101+i,title,chef,due:day(n),priority,status,desc:''}));
const save=()=>{try{localStorage.setItem('orders',JSON.stringify(orders))}catch{}};
function load(){
 try{
  const s=JSON.parse(localStorage.getItem('orders'));
  if(Array.isArray(s))return s.filter(o=>o&&o.title&&o.chef&&o.due&&[0,1,2].includes(o.status));
 }catch{}
 return sample();
}
orders=load();
orders.forEach((o,i)=>{o.num??=101+i;o.desc??=''});
const nextNum=()=>Math.max(100,...orders.map(o=>o.num))+1;
const add=o=>orders.push({status:0,desc:'',...o,num:nextNum(),id:Date.now()+''+Math.random()});
save();

function ticket(o){
 const late=o.due<day()&&o.status<2;
 return `<article class="ticket ${o.priority} ${late?'late':''}" data-id="${o.id}">
 <div class="grip">⠿ drag · ${o.priority}</div><span class="no">ORDER #${o.num}</span><h3>${esc(o.title)}</h3>
 ${o.desc?`<p>${esc(o.desc)}</p>`:''}
 <div>Status: ${COLS[o.status]}</div>
 <div>Chef: ${esc(o.chef)}</div><div class="due">Due: ${o.due}${late?'<b class="badge">Overdue</b>':''}</div>
 ${o.status==2?'<span class="stamp">SERVED</span>':''}
 ${o.status>0?'<button data-a="back">Move back</button>':''}${o.status<2?`<button data-a="next">${o.status?'Serve':'Start cooking'}</button>`:''}
 <button data-a="qr">QR pass</button><button data-a="edit">Edit</button><button data-a="del">Delete</button></article>`;
}
function render(){
 const chefs=[...new Set(orders.map(o=>o.chef))].sort();
 const served=orders.filter(o=>o.status==2).length;
 $('#stats').innerHTML=[['Total',orders.length],['Pending',orders.length-served],['In progress',orders.filter(o=>o.status==1).length],['Served',served],['Overdue',orders.filter(o=>o.status<2&&o.due<day()).length]].map(([k,v])=>`<div><b>${v}</b>${k}</div>`).join('');
 const most=Math.max(1,...chefs.map(c=>orders.filter(o=>o.chef===c&&o.status<2).length));
 $('#chefs').innerHTML=chefs.map(c=>{
  const mine=orders.filter(o=>o.chef===c),active=mine.filter(o=>o.status<2).length;
  return `<div class="cook"><h3>Chef ${esc(c)}</h3><p>${active} active · ${mine.length-active} served · ${mine.length} total</p>
  <div class="bar" aria-hidden="true"><i style="width:${active/most*100}%"></i></div>
  <ul>${mine.map(o=>`<li>${esc(o.title)} (${COLS[o.status]})</li>`).join('')}</ul><button data-chef="${esc(c)}">Show on board</button></div>`;
 }).join('')||'<p>No chefs yet.</p>';
 $('#chefList').innerHTML=chefs.map(c=>`<option value="${esc(c)}">`).join('');
 const chosen=$('#fChef').value;
 $('#fChef').innerHTML='<option value="">All chefs</option>'+chefs.map(c=>`<option ${c===chosen?'selected':''}>${esc(c)}</option>`).join('');
 const fc=$('#fChef').value,fp=$('#fPri').value,fs=$('#fStatus').value,q=$('#q').value.trim().toLowerCase();
 const shown=orders.filter(o=>(!fc||o.chef===fc)&&(!fp||o.priority===fp)&&(fs===''||o.status==fs)&&`${o.title} #${o.num} ${o.chef}`.toLowerCase().includes(q));
 const filtered=fc||fp||fs!==''||q;
 $('#showing').textContent=filtered?(shown.length?`Showing ${shown.length} of ${orders.length} orders`:'No orders match these filters.'):'';
 $('#board').innerHTML=COLS.map((name,i)=>`<section class="col" data-col="${i}"><h2>${name}<span>${orders.filter(o=>o.status==i).length}</span></h2>${shown.filter(o=>o.status==i).sort((a,b)=>a.due.localeCompare(b.due)).map(ticket).join('')||`<div class="empty">${filtered?'No matching orders.':['No orders waiting.','Nothing on the stove.','Nothing served yet.'][i]}</div>`}</section>`).join('');
}
let toastTimer;
function toast(text){
 $('#toast').textContent=text;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('#toast').textContent='',2500);
}
// Remember each status so we can tell what just changed
let seen=new Map(orders.map(o=>[o.id,o.status]));
function update(){
 save();render();
 for(const o of orders){
  const before=seen.get(o.id),card=document.querySelector(`.ticket[data-id="${o.id}"]`);
  if(before===undefined){card?.classList.add('new');toast(`Order #${o.num} sent to the kitchen`)}
  else if(before!==2&&o.status===2){card?.classList.add('served-now');toast(`Order up! #${o.num} is served`)}
 }
 seen=new Map(orders.map(o=>[o.id,o.status]));
}

const form=$('#form'),dlg=$('#dlg');
let draft=null;
function openForm(o,id=null){
 form.reset();editing=id;$('#err').textContent='';
 const values={priority:'Medium',status:0,...o};
 for(const k of ['title','chef','due','priority','status','desc'])form[k].value=values[k]??'';
 $('#formTitle').textContent=id?'Edit order':'New order';
 dlg.showModal();
}
$('#newBtn').onclick=()=>{draft=null;openForm({})};
$('#cancel').onclick=()=>dlg.close();
form.onsubmit=e=>{
 e.preventDefault();
 const o=Object.fromEntries(new FormData(form));
 for(const k of ['title','chef','desc'])o[k]=o[k].trim();
 o.status=+o.status;
 const old=orders.find(x=>x.id===editing);
 const bad=!o.title?'Add a title.':!o.chef?'Assign a chef.':!o.due?'Pick a deadline.':o.due<day()&&o.due!==old?.due?'The deadline is in the past.':'';
 if(bad){$('#err').textContent=bad;return}
 old?Object.assign(old,o):add(o);
 if(draft){draft.done();draft=null}
 dlg.close();update();
};
$('#demo').onclick=()=>{if(confirm('Replace all orders with the demo data?')){orders=sample();update()}};
$('#board').onclick=e=>{
 const a=e.target.dataset.a;if(!a)return;
 const o=orders.find(x=>x.id===e.target.closest('.ticket').dataset.id);
 if(a==='qr'){showPass(orderText(o),`Order #${o.num}`);return}
 if(a==='next')o.status++;
 if(a==='back')o.status--;
 if(a==='del'){if(!confirm('Delete this order?'))return;orders=orders.filter(x=>x!==o)}
 if(a==='edit'){draft=null;openForm(o,o.id);return}
 update();
};
$('#fChef').onchange=$('#fPri').onchange=$('#fStatus').onchange=$('#q').oninput=render;
$('#clear').onclick=()=>{for(const id of ['q','fStatus','fChef','fPri'])$('#'+id).value='';render()};
$('#chefs').onclick=e=>{const c=e.target.dataset.chef;if(c){$('#fChef').value=c;render();$('#board').scrollIntoView()}};

// Pointer events cover both mouse and touch
$('#board').onpointerdown=e=>{
 const grip=e.target.closest('.grip');if(!grip||e.button)return;
 const card=grip.parentElement,ghost=card.cloneNode(true);
 ghost.classList.add('ghost');ghost.style.width=card.offsetWidth+'px';document.body.append(ghost);
 const at=ev=>document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.col');
 const move=ev=>{ghost.style.left=ev.clientX-30+'px';ghost.style.top=ev.clientY-15+'px';
  document.querySelectorAll('.col').forEach(c=>c.classList.toggle('over',c===at(ev)));
  if(ev.clientY>innerHeight-60)scrollBy(0,12);if(ev.clientY<60)scrollBy(0,-12)};
 const end=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
  ghost.remove();const col=ev.type==='pointerup'&&at(ev);
  if(col)orders.find(x=>x.id===card.dataset.id).status=+col.dataset.col;update()};
 addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end);move(e);
};


$('#today').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
render();
