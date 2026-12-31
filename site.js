(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
/* menu: close on outside tap or Escape */
var menu=$('.menu');
document.addEventListener('click',function(e){if(menu.open&&!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.open){menu.open=false;$('summary',menu).focus()}});
/* flashlight: comes on once by itself, then it is a switch */
var hero=$('#hero'),sw=$('#switch');
if(hero){
  var set=function(on){hero.classList.toggle('on',on);sw.setAttribute('aria-pressed',on)},touched=false;
  set(matchMedia('(prefers-reduced-motion:reduce)').matches);
  sw.addEventListener('click',function(){touched=true;set(!hero.classList.contains('on'))});
  var t=$('.torch'),go=function(){setTimeout(function(){if(!touched)set(true)},1700)};
  if(t.complete)go();else{t.addEventListener('load',go);t.addEventListener('error',go)}
}
/* what we look at: the light goes to the part you pick */
var parts=$$('#parts button');
if(parts.length){
  var spot=$('.house i'),aim=function(b){parts.forEach(function(x){x.setAttribute('aria-pressed',x===b)});spot.style.setProperty('--x',b.dataset.x/3+'%');spot.style.setProperty('--y',b.dataset.y/4.8+'%')};
  parts.forEach(function(b){b.addEventListener('click',function(){aim(b)});if(document.documentElement.classList.contains('fine'))b.addEventListener('pointerenter',function(){aim(b)})});
  aim(parts[0]);
}
/* which house: the number goes on the plate, the address goes along to the request page (never in the link) */
var w=$('#which'),keep=function(v){try{if(v===undefined){v=sessionStorage.getItem('house');sessionStorage.removeItem('house');return v||''}sessionStorage.setItem('house',v)}catch(e){return ''}};
if(w){
  var h=$('#house'),show=function(){var n=(h.value.match(/^\s*(\d{1,5})/)||[])[1];$('#plate').textContent=n||'?';$('#plate').classList.toggle('long',!!n&&n.length>4)};
  h.addEventListener('input',show);show();w.addEventListener('submit',function(){keep(h.value.trim())});
}
/* request form. Demo: nothing is sent, the address is held only until this page opens. */
var f=$('#req');if(!f)return;
var send=$('#send'),done=$('#done'),stop=$('#stop');send.disabled=false;
var val=function(n){var r=f.elements[n];return r?(r.value||'').trim():''};
var box=function(n){return $('[data-f="'+n+'"]',f)};
function err(n,m){var b=box(n),e=$('.err',b);b.classList.toggle('bad',!!m);e.hidden=!m;e.textContent=m||''}
function sync(){var s=val('side');$$('.jobs',f).forEach(function(j){j.hidden=j.dataset.side!==s});
  var no=s==='build'&&val('seen')==='Yes';stop.hidden=!no;send.disabled=no;send.hidden=no;$$('.f,[data-f=pay]',f).forEach(function(x){x.hidden=no})}
f.addEventListener('change',function(e){sync();var b=e.target.closest('[data-f]');if(b)err(b.dataset.f,'')});
f.addEventListener('input',function(e){var b=e.target.closest('[data-f]');if(b)err(b.dataset.f,'')});
var iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
$('#day').min=iso(new Date());
var pick=new URLSearchParams(location.search).get('job'),r=pick&&$$('[name=job]',f).filter(function(x){return x.value===pick})[0];
if(r){$('[name=side][value=inspect]',f).checked=true;r.checked=true}
if(pick==='build')$('[name=side][value=build]',f).checked=true;
sync();
var was=keep();if(was)$('#addr').value=was;
f.addEventListener('submit',function(e){e.preventDefault();var s=val('side'),bad=[];
  function need(n,ok,m){err(n,ok?'':m);if(!ok)bad.push(n)}
  need('side',s,'Pick one.');
  if(s==='inspect')need('job',val('job'),'Pick one.');
  if(s==='build'){need('job2',val('job2'),'Pick one.');need('seen',val('seen'),'Pick one.')}
  need('addr',val('addr').length>4,'Add the address of the house.');
  var d=val('day'),D=d?new Date(d+'T12:00'):null;
  need('day',D&&d>=iso(new Date())&&D.getDay()!==0,!D?'Pick a day.':D.getDay()===0?'Closed on Sunday. Pick another day.':'That day has passed. Pick another.');
  need('name',val('name'),'Add your name.');
  var p=val('phone').replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');
  need('phone',p.length===10,'Add a 10 digit phone number.');
  need('pay',val('pay'),'Pick one. Nothing is charged.');
  if(bad.length){var q=$('input',box(bad[0]));q.focus();return}
  var job=s==='build'?val('job2'):$('[name=job]:checked+span',f).textContent;
  var rows=[['Job',job],['House',val('addr')],['Day',D.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})],['Name',val('name')],['Phone','('+p.slice(0,3)+') '+p.slice(3,6)+'-'+p.slice(6)],['Wants to pay by',val('pay')]];
  if(s==='build')rows.splice(1,0,['Inspected by us in last 12 months',val('seen')]);
  var dl=$('#mail');dl.textContent='';rows.forEach(function(x){var w=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=x[0];b.textContent=x[1];w.append(a,b);dl.append(w)});
  f.hidden=true;done.hidden=false;done.focus({preventScroll:true});done.scrollIntoView({block:'start'});
});
$('#again').addEventListener('click',function(){f.reset();done.hidden=true;f.hidden=false;sync();f.scrollIntoView({block:'start'})});
})();
