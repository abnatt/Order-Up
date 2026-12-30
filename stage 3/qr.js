// Order Pass: QR codes made in the browser with the qrcode-generator library
let passText='';
function showPass(text,title){
 if(!window.qrcode){toast('QR library did not load. Check your internet and refresh.');return}
 qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
 const code=qrcode(0,'M');code.addData(text);
 try{code.make()}catch{toast('That text is too long for a QR code.');return}
 const n=code.getModuleCount(),size=8,quiet=4,canvas=$('#qrCanvas'),ctx=canvas.getContext('2d');
 canvas.width=canvas.height=(n+quiet*2)*size;
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(code.isDark(r,c))ctx.fillRect((c+quiet)*size,(r+quiet)*size,size,size);
 passText=text;$('#passTitle').textContent=title;$('#passText').textContent=text;$('#passMsg').textContent='';
 $('#pass').showModal();
}
// A snapshot: later edits to the order do not change a saved code
const orderText=o=>`ORDER UP #${o.num}\n${o.title}\nChef: ${o.chef}\nDue: ${o.due}\nPriority: ${o.priority}\nStatus: ${COLS[o.status]}`;
$('#download').onclick=()=>{
 const a=document.createElement('a');a.href=$('#qrCanvas').toDataURL('image/png');a.download='order-pass.png';a.click();
 $('#passMsg').textContent='Download started.';
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(passText);$('#passMsg').textContent='Copied.'}
 catch{$('#passMsg').textContent='Could not copy. Select the text instead.'}
};
$('#makeQr').onclick=()=>{
 const link=$('#link').value.trim();
 if(!/^https?:\/\/\S+\.\S+/.test(link)){toast('Enter a full link starting with https://');return}
 showPass(link,'Event registration');
};
