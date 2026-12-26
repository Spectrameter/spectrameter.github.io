// The sheet of the invoice: a number, today's date, and the fields that the visitor types into. Nothing leaves the page.
const $=id=>document.getElementById(id),now=new Date(),two=n=>String(n).padStart(2,'0');
const letters='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 of them, without 0 O 1 I
const number=`SP-${now.getFullYear()}${two(now.getMonth()+1)}${two(now.getDate())}-${[...crypto.getRandomValues(new Uint8Array(4))].map(b=>letters[b%32]).join('')}`;
$('number').textContent=number;$('date').textContent=now.toLocaleDateString('en-US',{dateStyle:'long'});
for(const f of document.querySelectorAll('.type')){
 if(!f.isContentEditable)f.contentEditable=true; // a browser that does not know plaintext-only
 f.addEventListener('input',()=>{if(!f.textContent.trim())f.replaceChildren()}); // so that the hint comes back
 if(f.ariaMultiLine!=='true')f.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()});
}
$('print').onclick=()=>{const was=document.title;document.title=`Spectra invoice ${number}`;print();document.title=was}; // the title becomes the name of the PDF
