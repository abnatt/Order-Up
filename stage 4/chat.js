// Order Inbox: turns messages into proposals using simple rules (no AI, this device only)
let chat=read('chat',[]);if(!Array.isArray(chat))chat=[];
const DAYS=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const MONTH='(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);

function findDate(t){
 if(/\btoday\b/i.test(t))return day();
 if(/\btomorrow\b/i.test(t))return day(1);
 const exact=t.match(/\d{4}-\d{2}-\d{2}/);if(exact)return exact[0];
 const w=DAYS.findIndex(d=>new RegExp(`\\b${d}\\b`,'i').test(t));
 if(w>=0)return day((w-new Date().getDay()+7)%7||7); // the next such weekday
 const a=t.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${MONTH}\\b`,'i'));
 const b=t.match(new RegExp(`\\b${MONTH}\\s+(\\d{1,2})\\b`,'i'));
 if(!a&&!b)return ''; // unclear: the user fills it in
 const num=+(a?a[1]:b[2]),month=MONTHS.indexOf((a?a[2]:b[1]).toLowerCase());
 const d=new Date(new Date().getFullYear(),month,num);
 if(iso(d)<day())d.setFullYear(d.getFullYear()+1);
 return d.getDate()===num?iso(d):''; // rejects dates like 31 February
}

function parse(line){
 const m=line.match(/^([^:]{1,20}):\s*(.+)$/),sender=m?.[1].trim()||'';
 let text=(m?m[2]:line).replace(/’/g,"'").trim();
 let chef=text.match(/\bassigned to (\w+)/i)?.[1]||text.match(/\bassign\b.+?\bto (\w+)/i)?.[1]||text.match(/@(\w+)/)?.[1]
  ||text.match(/^(?!please|hey|ok|also|urgent|hi)([a-z]+),/i)?.[1]||text.match(/^(\w+) (?:needs to|has to|should|will)\b/i)?.[1]||'';
 if(!chef&&/\bi('ll| will)\b/i.test(text))chef=sender;
 if(/^i$/i.test(chef))chef=sender;
 const isTask=chef||/\b(create|assign|finish|test|book|design|print|send|update|prepare|submit|make|need)\b/i.test(text);
 if(!isTask)return null;
 const priority=/\b(high priority|urgent|asap)\b/i.test(text)?'High':/\blow priority\b/i.test(text)?'Low':'Medium';
 const due=findDate(text);
 let title=text
  .replace(/\b(high|medium|low) priority\b|\burgent\b|\basap\b/gi,'')
  .replace(/\bassigned to \w+/i,'').replace(/^assign (.+?) to \w+/i,'$1').replace(/@\w+/g,'')
  .replace(/^(?!please)[a-z]+,\s*/i,m=>chef&&m.toLowerCase().startsWith(chef.toLowerCase())?'':m)
  .replace(/^(\w+ (needs to|has to|should|will)|i'll|please)\s+/i,'')
  .replace(/^create an?\s+order (for|to)\s+/i,'')
  .replace(new RegExp(`\\b(due|by|before|on)?\\s*(today|tomorrow|\\d{4}-\\d{2}-\\d{2}|(next )?(${DAYS.join('|')})|\\d{1,2}(st|nd|rd|th)?\\s+${MONTH}|${MONTH}\\s+\\d{1,2})\\b`,'gi'),'')
  .replace(/\s+/g,' ').replace(/^[\s,.]*(the )?|[\s,.!]+$/gi,'').replace(/\s+([,.])/g,'$1');
 title=(title.charAt(0).toUpperCase()+title.slice(1)).slice(0,80);
 return {title,chef:chef&&chef[0].toUpperCase()+chef.slice(1),due,priority,status:0};
}

function drawChat(){
 $('#messages').innerHTML=chat.map((c,i)=>{
  const p=c.proposal;
  return `<div class="bubble">${esc(c.text)}<small>${esc(c.time)}</small></div>`+(!p?'':`<div class="proposal"><b>${esc(p.title||'Untitled')}</b><br>Chef: ${esc(p.chef||'missing')} · Due: ${p.due||'missing'} · ${p.priority}<br>
  ${c.state?`<em>${c.state}</em>`:`<button data-i="${i}" data-a="ok">Review and approve</button> <button data-i="${i}" data-a="no">Cancel</button>`}</div>`);
 }).join('')||'<p>Try: “Rohan needs to test the mobile layout by 15 January.”</p>';
 $('#messages').scrollTop=$('#messages').scrollHeight;
}
const keep=()=>{chat=chat.slice(-30);write('chat',chat);drawChat()};
$('#send').onclick=()=>{
 const time=new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
 for(const text of $('#chat').value.split('\n').map(s=>s.trim()).filter(Boolean))chat.push({text,time,proposal:parse(text),state:''});
 $('#chat').value='';keep();
};
$('#messages').onclick=e=>{
 const {i,a}=e.target.dataset;if(!a)return;
 const c=chat[i];
 if(a==='no'){c.state='Cancelled';keep();return}
 draft={done:()=>{c.state='Added to the board';keep()}};
 openForm(c.proposal);
};
drawChat();
