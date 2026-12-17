(function(){
function $(i){return document.getElementById(i)}
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
var svg=$('svg'),pet=$('pet'),slot=$('slot'),bub=$('bub'),mouth=$('mouth'),say=$('say'),list=$('list'),flip=$('flip'),
lids=svg.querySelectorAll('.lid'),iris=svg.querySelectorAll('.iris'),bL=$('bL'),bR=$('bR');
var E={
happy:{m:'M86 118 Q100 140 114 118Z',f:'#b03a26',l:0,b:0,o:0},
content:{m:'M88 120 Q100 131 112 120',f:'none',l:0,b:0,o:0},
hungry:{m:'M92 126 Q100 121 108 126',f:'none',l:.45,b:-10,o:1},
sad:{m:'M90 129 Q100 118 110 129',f:'none',l:.4,b:-16,o:1},
angry:{m:'M90 128 Q100 120 110 128',f:'none',l:.15,b:18,o:1},
yawn:{m:'M92 114 Q100 110 108 114 Q112 136 100 138 Q88 136 92 114Z',f:'#b03a26',l:.9,b:-8,o:1},
oh:{m:'M96 119 Q100 115 104 119 Q105 129 100 129 Q95 129 96 119Z',f:'#b03a26',l:0,b:-8,o:1},
sleep:{m:'M92 122 Q100 128 108 122',f:'none',l:1,b:0,o:0},
aln:{m:'M92 126 Q100 123 108 126',f:'none',l:.7,b:-12,o:1},
squint:{m:'M90 124 Q100 129 110 124',f:'none',l:.8,b:0,o:0}};
var curEx='',talking=false;
var V={happy:[{m:'M82 116 Q100 144 118 116Z',f:'#b03a26'},{m:'M88 118 Q100 136 112 118Z',f:'#b03a26'},{m:'M88 121 Q102 131 114 117'}],
content:[{m:'M90 123 Q104 130 113 119'},{m:'M93 122 Q100 128 107 122'},{m:'M91 124 Q100 127 109 124'},{m:'M84 119 Q100 134 116 119'}],
hungry:[{m:'M94 127 Q100 124 106 127'},{m:'M90 126 Q95 122 100 126 Q105 130 110 126'},{m:'M97 124 Q100 121 103 124 Q103 130 100 130 Q97 130 97 124Z',f:'#b03a26'}],
sad:[{m:'M92 128 Q100 121 108 128'},{m:'M90 128 Q95 123 100 128 Q105 123 110 128'}],
angry:[{m:'M89 122 L111 122 L111 130 L89 130Z',f:'#fff'},{m:'M91 129 Q100 121 109 129'}],
aln:[{m:'M94 127 L106 127'},{m:'M90 126 Q95 123 100 126 Q105 129 110 126'}],
sleep:[{m:'M96 121 Q100 118 104 121 Q104 126 100 126 Q96 126 96 121Z',f:'#b03a26'},{m:'M94 123 Q100 127 106 123'}]};
function ex(n){var e=E[n];curEx=n;var v=(V[n]&&Math.random()<.55)?pick(V[n]):e;mouth.setAttribute('d',v.m);mouth.setAttribute('fill',v===e?e.f:(v.f||'none'));svg.style.setProperty('--lid',e.l);
lids.forEach(function(l){l.style.opacity=e.l>.02?1:0});
bL.style.transform='rotate('+e.b+'deg)';bR.style.transform='rotate('+(-e.b)+'deg)';bL.style.opacity=bR.style.opacity=e.o}
function look(x,y){iris.forEach(function(i){i.style.transform='translate('+x+'px,'+y+'px)'})}
var items=[];
try{items=JSON.parse(localStorage.getItem('apollo-streaks')||'[]')||[]}catch(e){items=[]}
function save(){try{localStorage.setItem('apollo-streaks',JSON.stringify(items))}catch(e){}}
function normUrl(u){try{var x=new URL(u),p=[];x.searchParams.forEach(function(v,k){if(!/^(utm_|fbclid|gclid|ref$)/i.test(k))p.push(k+'='+v)});p.sort();return x.hostname.toLowerCase().replace(/^www\./,'')+x.pathname.replace(/\/+$/,'').toLowerCase()+(p.length?'?'+p.join('&'):'')}catch(e){return String(u).trim().toLowerCase().replace(/\/+$/,'')}}
function uid(){var i;do{i=Date.now()*1000+Math.floor(Math.random()*1000)}while(items.some(function(s){return s.id===i}));return i}
function formMsg(t){var m=$('fmsg');if(m)m.textContent=t}
(function(){var seen={},out=[];items.forEach(function(s){if(!s||!s.name)return;var k=s.url?normUrl(s.url):'',k2='n:'+String(s.name).trim().toLowerCase(),o=(k&&seen[k])||seen[k2];
if(o){if((s.n||0)>(o.n||0)){o.n=s.n;o.last=s.last}o.best=Math.max(o.best||0,s.best||0,s.n||0);return}if(k)seen[k]=s;seen[k2]=s;out.push(s)});if(out.length!==items.length){items=out;save()}})();
var hist={};try{hist=JSON.parse(localStorage.getItem('apollo-hist')||'{}')||{}}catch(e){hist={}}
function logDay(){var k=key(new Date());hist[k]=(hist[k]||0)+1;try{localStorage.setItem('apollo-hist',JSON.stringify(hist))}catch(e){}}
function talk(t){if(lvl==='sleep')return;var n=Math.min(3600,String(t).length*75),i=0;talking=true;clearInterval(talk.iv);clearTimeout(talk.t);
talk.iv=setInterval(function(){i++;mouth.setAttribute('d',i%2?'M93 117 Q100 128 107 117Z':'M95 121 Q100 124 105 121');mouth.setAttribute('fill',i%2?'#b03a26':'none')},150);
talk.t=setTimeout(function(){clearInterval(talk.iv);talking=false;if(curEx)ex(curEx)},n)}
function fid(){if(!talking&&!busy&&curEx&&V[curEx]){var v=pick([E[curEx]].concat(V[curEx]));mouth.setAttribute('d',v.m);mouth.setAttribute('fill',v===E[curEx]?E[curEx].f:(v.f||'none'))}setTimeout(fid,rnd(2200,5500))}
function heat(sel){var el=$('heat'),W=20,M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],D=['','Mon','','Wed','','Fri',''],t=new Date();t.setHours(12,0,0,0);
var tk=key(t),start=new Date(t);start.setDate(t.getDate()-t.getDay()-(W-1)*7);var h='',total=0,labs=[],w,r,d;
for(r=0;r<7;r++)if(D[r])h+='<span class="dl" style="grid-area:'+(r+2)+'/1">'+D[r]+'</span>';
for(w=0;w<W;w++)for(r=0;r<7;r++){d=new Date(start);d.setDate(start.getDate()+w*7+r);if(d.getDate()===1)labs.push([w,d.getMonth()])}
if(!labs.length||labs[0][0]>=3)labs.unshift([0,start.getMonth()]);
labs.forEach(function(l){h+='<span class="ml" style="grid-area:1/'+(l[0]+2)+'">'+M[l[1]]+'</span>'});
for(w=0;w<W;w++)for(r=0;r<7;r++){d=new Date(start);d.setDate(start.getDate()+w*7+r);if(d>t)continue;var k=key(d),n=hist[k]||0,l=n===0?0:n===1?1:n===2?2:n<5?3:4;total+=n;
h+='<i class="c l'+l+(k===sel?' sel':'')+(k===tk?' tdy':'')+'" data-k="'+k+'" style="grid-area:'+(r+2)+'/'+(w+2)+'" title="'+d.toDateString()+': '+n+'"></i>'}
el.innerHTML=h;var cp=$('hcap');cp.dataset.sel=sel||'';
if(sel){var p=sel.split('-'),c=hist[sel]||0;cp.textContent=new Date(p[0],p[1]-1,p[2]).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'})+': '+c+' streak'+(c===1?'':'s')+' completed'}else cp.textContent=total+' streaks completed in the last 20 weeks. Tap a day.'}
function heatOld(sel){var el=$('heat'),W=20,t=new Date();t.setHours(12,0,0,0);var start=new Date(t);start.setDate(t.getDate()-t.getDay()-(W-1)*7);var h='',total=0;
for(var i=0;i<W*7;i++){var d=new Date(start);d.setDate(start.getDate()+i);if(d>t){h+='<i class="c f"></i>';continue}var k=key(d),n=hist[k]||0,l=n===0?0:n===1?1:n===2?2:n<5?3:4;total+=n;h+='<i class="c l'+l+(k===sel?' sel':'')+'" data-k="'+k+'" title="'+d.toDateString()+': '+n+'"></i>'}
el.innerHTML=h;var cp=$('hcap');cp.dataset.sel=sel||'';
if(sel){var p=sel.split('-'),c=hist[sel]||0;cp.textContent=new Date(p[0],p[1]-1,p[2]).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+': '+c+' streak'+(c===1?'':'s')+' completed'}else cp.textContent=total+' streaks completed in the last 20 weeks. Tap a day.'}
function pad(n){return String(n).padStart(2,'0')}
function key(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pk(dm){return key(new Date(Date.now()-dm*60000))}
function pky(dm){return key(new Date(Date.now()-dm*60000-864e5))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function secs(dm){var n=new Date(),x=new Date(n);x.setHours(0,0,0,0);x.setMinutes(dm);if(x<=n)x.setDate(x.getDate()+1);return Math.floor((x-n)/1000)}
function fmt(t){return pad(Math.floor(t/3600))+':'+pad(Math.floor(t%3600/60))+':'+pad(t%60)}
function isDone(s){return s.last===pk(s.dm||0)}
function live(s){return s.last===pk(s.dm||0)||s.last===pky(s.dm||0)?s.n:0}
function pending(){return items.filter(function(s){return !isDone(s)})}
/* mood */
var lvl='',busy=false,over=false,nap=Math.random()<.55;
function happiness(){var t=items.length;if(!t)return 70;var p=pending();if(!p.length)return 100;
var u=1-Math.min.apply(null,p.map(function(s){return secs(s.dm||0)}))/86400;return Math.max(0,Math.round(100-(p.length/t)*(30+70*u)))}
function levelOf(h){if(!items.length)return'content';if(!pending().length)return nap?'sleep':'happy';if(items.length>15&&pending().length===items.length)return'aln';return h>=85?'happy':h>=60?'content':h>=40?'hungry':h>=20?'sad':'angry'}
function base(){ex(lvl);var c=svg.classList,d=lvl==='hungry'||lvl==='sad';c.toggle('sleep',lvl==='sleep');c.toggle('droop',d||lvl==='aln');c.toggle('coffee',lvl==='aln');c.toggle('aln',lvl==='aln');c.toggle('rumble',d||lvl==='angry');$('zs').hidden=lvl!=='sleep'}
function update(force){var h=happiness(),l=levelOf(h),n=items.length,d=n-pending().length;
$('hp').textContent=h+'%';$('hf').style.width=h+'%';$('hf').style.background='hsl('+Math.round(h*1.1)+',85%,58%)';
say.textContent=!n?'Add a streak and I’ll get hungry!':l==='sleep'?'All fed. Sleeping now… zZz':(n&&d===n)?'All fed and happy!':d+' of '+n+' fed';$('pickBtn').style.display=(n&&d===0)?'inline-block':'none';
if(l!==lvl||force){lvl=l;if(!over)base()}}
function emote(n,ms){over=true;ex(n);setTimeout(function(){over=false;base()},ms)}
/* speech */
var POOL={happy:['Streak power! 🔥','You’re on fire! (So am I.)','Best human ever.','Feeling toasty!'],
content:['Just vibing.','Hi there!','Warm and cozy in here.','Nice day for a puzzle.'],
hungry:['My tummy’s rumbling…','Could I get a streak snack?','Hungry flame is hungry.','Psst… puzzles are tasty.'],
sad:['I’m so hungry… 🥺','My flame is getting low…','Please feed me soon.'],
angry:['FEED ME!!','I’m HANGRY!','Puzzles. Now. Please.'],
sleep:['zzz…','mmm… streaks…'],aln:['Haven’t slept. Only streaks.','Coffee number seven…','I can see sounds. Is that normal?','So… many… streaks…'],none:['Add a streak to feed me!','I’m a pet that eats puzzles.']};
function speak(t,dr){bub.textContent=t;bub.classList.toggle('dream',!!dr);bub.classList.add('show');if(!dr)talk(t);clearTimeout(speak.t);speak.t=setTimeout(function(){bub.classList.remove('show')},dr?5200:3800)}
function joke(n){var k=n.toLowerCase(),J={krillion:'My mom said I’m one in a krillion; you should type me in.',wordle:'My first Wordle guess was “FIRES”. Hot start.',connections:'I’m connected to you by a thin flame. Feed it.',strands:'I feel stranded without my daily Strands.',mini:'I’m mini-mally hungry. Do the Mini!',sudoku:'Sudoku? Everything adds up when I’m fed.',bee:'Spelling Bee? B-E-E-fed me!'};for(var a in J)if(k.indexOf(a)>-1)return J[a];return pick(['Knock knock. Who’s there? A hungry fire. '+n+' who? '+n+', please!','I’d tell you a joke about '+n+', but you haven’t finished it yet.','Why was '+n+' skipped? Not sure. Please fix.'])}
function line(){var p=pending();if(p.length&&Math.random()<.3)return joke(pick(p).name);if(p.length&&lvl!=='happy'&&Math.random()<.4)return'Is '+pick(p).name+' done yet?';return pick(!items.length?POOL.none:POOL[lvl]||POOL.content)}
function hearts(){for(var i=0;i<6;i++){var h=document.createElement('div');h.className='heart';h.textContent=['🧡','✨','🔥'][i%3];
h.style.left=(30+Math.random()*40)+'%';h.style.top=(15+Math.random()*25)+'%';h.style.animationDelay=(i*.08)+'s';pet.appendChild(h);setTimeout(function(x){x.remove()},1600,h)}}
/* feeding */
function feed(){busy=true;over=true;ex('happy');svg.classList.add('cheer');hearts();speak(pick(['Nom nom!','Yum!!','Tasty streak!']));
setTimeout(function(){svg.classList.remove('cheer');over=false;busy=false;nap=Math.random()<.5;lvl='';update(true);if(items.length&&!pending().length)rain()},1700)}
function render(){
list.innerHTML='';
if(!items.length)list.innerHTML='<div class="empty">No streaks yet. Add your first one!</div>';
items.forEach(function(s){
var dm=s.dm||0,done=isDone(s),c=document.createElement('div');c.className='card';
c.innerHTML='<div class="row"><div class="nm"><b>'+esc(s.name)+'</b><small>'+(done?'Done for this puzzle':'Not done yet')+' · 🏆 Best '+Math.max(s.best||0,s.n)+'</small></div>'+
'<div class="fire">🔥 '+live(s)+'</div>'+(s.url?'<a class="ic" href="'+esc(s.url)+'" target="_blank" rel="noopener" title="Open puzzle">↗</a>':'')+
'<button class="ic'+(done?' done':'')+'" data-d="'+s.id+'" title="Mark done">✓</button><button class="x" data-x="'+s.id+'" title="Remove">×</button></div>'+
'<div class="cd">Next puzzle drops in <span class="t" data-dm="'+dm+'"></span></div><div class="bar"><i data-dm="'+dm+'"></i></div>';
list.appendChild(c)});
tick();update(true);heat($('hcap').dataset.sel||'')}
$('heat').addEventListener('click',function(e){var c=e.target.closest('[data-k]');if(c)heat(c.dataset.k)});
function tick(){document.querySelectorAll('.t').forEach(function(e){e.textContent=fmt(secs(+e.dataset.dm))});
document.querySelectorAll('.bar i').forEach(function(e){e.style.width=(100-secs(+e.dataset.dm)/864)+'%'})}
list.addEventListener('click',function(e){
var d=e.target.closest('[data-d]'),x=e.target.closest('[data-x]');
if(d){var s=items.filter(function(i){return i.id==d.dataset.d})[0];
if(s&&!isDone(s)){var dm=s.dm||0,ob=s.best||0;s.n=(s.last===pky(dm)?s.n:0)+1;s.best=Math.max(ob,s.n);s.last=pk(dm);logDay();save();render();feed();if(s.n>ob&&s.n>1)setTimeout(function(){speak('New record on '+s.name+': '+s.n+' days! 🏆')},2600)}}
if(x){items=items.filter(function(i){return i.id!=x.dataset.x});save();render()}});
/* form */
var fm=$('form'),fn=$('fn'),fu=$('fu'),fh=$('fh'),fmn=$('fmn'),fap=$('fap');
for(var hi=1;hi<=12;hi++)fh.add(new Option(hi,hi));for(var mi=0;mi<60;mi++)fmn.add(new Option(pad(mi),pad(mi)));fh.value='12';
$('addBtn').onclick=function(){fm.classList.toggle('open');fn.focus()};
[['Wordle','https://www.nytimes.com/games/wordle/index.html'],['Connections','https://www.nytimes.com/games/connections'],['Strands','https://www.nytimes.com/games/strands'],['Krillion','']].forEach(function(p){
var b=document.createElement('button');b.textContent=p[0];b.onclick=function(){fn.value=p[0];fu.value=p[1];(p[1]?fn:fu).focus()};$('chips').appendChild(b)});
[fn,fu].forEach(function(i){i.addEventListener('input',function(){formMsg('')})});
$('save').onclick=function(){
var n=fn.value.trim(),u=fu.value.trim(),dmv=((+fh.value)%12+(fap.value==='PM'?12:0))*60+(+fmn.value);if(!n)return fn.focus();
if(/^(javascript|data|vbscript|file|ftp|mailto|blob|about):/i.test(u)){formMsg('Please use a normal web link (https://…).');return fu.focus()}
if(u&&!/^https?:\/\//i.test(u))u='https://'+u;
var okU=false;try{var pu=new URL(u);okU=/^https?:$/.test(pu.protocol)&&pu.hostname.indexOf('.')>0&&!/\s/.test(u)}catch(e){}
if(u&&!okU){formMsg('That link doesn’t look right. Try https://…');return fu.focus()}
var nu=u?normUrl(u):'',nl=n.toLowerCase(),dup=items.filter(function(s){return(nu&&s.url&&normUrl(s.url)===nu)||String(s.name).trim().toLowerCase()===nl})[0];
if(dup){formMsg('You already have \u201c'+dup.name+'\u201d. Each streak and link can only be added once.');speak('I already have that one! \ud83d\ude0b');return}
items.push({id:uid(),name:n,url:u,n:0,last:'',dm:dmv});save();fn.value='';fu.value='';fh.value='12';fmn.value='00';fap.value='AM';fm.classList.remove('open');formMsg('');render();speak('A new snack! 😋')};
/* interactions */
var taps=[];pet.addEventListener('click',function(){if(dragMoved){dragMoved=false;return}var now=Date.now();taps=taps.filter(function(t){return now-t<4000});taps.push(now);
if(lvl==='sleep'){if(busy)return;if(taps.length>=4){busy=true;over=true;taps=[];svg.classList.remove('sleep');ex('angry');svg.classList.add('rage');speak('I WAS SLEEPING!! 😤');setTimeout(function(){svg.classList.remove('rage');over=false;busy=false;base()},3200)}else speak(['zzz…','mm… five more minutes…','hrrm… stop poking…'][Math.min(taps.length,3)-1]);return}
if(busy)return;emote('oh',900);hearts();speak(pick(['Hehe!','Boop!','Hey!']))});
$('petBtn').onclick=function(){if(busy)return;busy=true;over=true;ex('happy');svg.classList.add('wig');hearts();speak(pick(['Mmm, so warm and happy!','Pets are the best!']));
setTimeout(function(){svg.classList.remove('wig');over=false;busy=false;base()},1600)};
/* idle life, calm and occasional */
function blink(){if(lvl!=='sleep')lids.forEach(function(l){l.classList.remove('blink');void l.offsetWidth;l.classList.add('blink')});setTimeout(blink,rnd(2600,5600))}
function scratch(){busy=true;svg.classList.add('scratch');setTimeout(function(){svg.classList.remove('scratch');busy=false},1700)}
function around(){busy=true;look(-5,0);setTimeout(function(){look(5,1)},800);setTimeout(function(){look(0,0);busy=false},1700)}
function yawn(){busy=true;emote('yawn',1900);setTimeout(function(){busy=false},1900)}
async function roam(){
busy=true;var r=slot.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,cx=r.left,cy=r.top;
pet.style.cssText='position:fixed;inset:auto;left:'+cx+'px;top:'+cy+'px;width:200px;height:240px;z-index:30';
await sleep(60);svg.classList.add('walk');
async function go(x,y){var T=Math.max(.8,Math.hypot(x-cx,y-cy)/110);flip.style.transform='scaleX('+(x<cx?-1:1)+')';
pet.style.transition='left '+T+'s linear,top '+T+'s linear';pet.style.left=x+'px';pet.style.top=y+'px';cx=x;cy=y;await sleep(T*1000)}
for(var i=0,n=2+Math.floor(Math.random()*2);i<n;i++){
await go(rnd(8,Math.max(10,vw-208)),rnd(64,Math.max(70,vh-250)));
svg.classList.remove('walk');look(rnd(-5,5),0);if(Math.random()<.5)speak(line());await sleep(rnd(1200,2400));look(0,0);svg.classList.add('walk')}
var b=slot.getBoundingClientRect();await go(b.left,b.top);
svg.classList.remove('walk');flip.style.transform='scaleX(1)';pet.style.cssText='';busy=false}
var lastRoam=Date.now();
function wave(){busy=true;svg.classList.add('wave');speak(pick(['Hi!','Hello, friend!','Hey you! 👋']));setTimeout(function(){svg.classList.remove('wave');busy=false},2200)}
function jump(){busy=true;svg.classList.add('cheer');setTimeout(function(){svg.classList.remove('cheer');busy=false},1700)}
function dance(){busy=true;over=true;ex('happy');svg.classList.add('dance');setTimeout(function(){svg.classList.remove('dance');over=false;busy=false;base()},3200)}
function usePhone(){busy=true;svg.classList.add('phone');look(0,5);setTimeout(function(){speak(pick(['Scrolling… 📱','Ooh, a cat video.','No new messages. Rude.','Checking my streak. Still hungry.']))},900);setTimeout(function(){svg.classList.remove('phone');look(0,0);busy=false},rnd(5500,9000))}
function sip(){busy=true;svg.classList.add('sip');setTimeout(function(){svg.classList.remove('sip');busy=false},2200)}
function plate(){busy=true;over=true;svg.classList.add('plate');speak('Wait, where did this plate come from?! 😋');var n=0,iv=setInterval(function(){ex(n++%2?'happy':'content')},260);setTimeout(function(){clearInterval(iv);svg.classList.remove('plate');over=false;busy=false;base();speak('Delicious. Don’t tell anyone.')},6000)}
function dream(){speak('💭 '+pick(['a mountain of marshmallows 🍡','flying through a giant Wordle','a warm bubble bath 🛁','pizza the size of the moon 🍕','a flock of tiny ducks 🦆','being a campfire in the mountains 🏕️','one in a krillion 🦐','a snail wearing a crown 🐌']),1)}
function rain(){busy=true;over=true;svg.classList.remove('sleep','droop','rumble');$('zs').hidden=true;ex('oh');svg.classList.add('umbrella');look(0,-3);speak('It’s raining fire! Umbrella time ☂️🔥');setTimeout(function(){ex('content')},1500);
var iv=setInterval(function(){var d=document.createElement('div');d.className='fr';d.textContent='🔥';d.style.cssText='left:'+rnd(0,100)+'vw;font-size:'+rnd(14,26)+'px;animation-duration:'+rnd(1.2,2.2)+'s';d.onanimationend=function(){d.remove()};setTimeout(function(){d.remove()},2600);document.body.appendChild(d)},110);
setTimeout(function(){clearInterval(iv);svg.classList.remove('umbrella');look(0,0);over=false;busy=false;base();speak('Phew. All dry! (Mostly.)')},14000)}
var dragMoved=false,dragging=false,sx=0,sy=0;
pet.addEventListener('pointerdown',function(e){if(busy)return;sx=e.clientX;sy=e.clientY;dragging='pending'});
window.addEventListener('pointermove',function(e){if(!dragging)return;
if(dragging==='pending'){if(Math.hypot(e.clientX-sx,e.clientY-sy)<8)return;dragging=true;dragMoved=true;busy=true;over=true;fixedStart();pet.style.transition='none';svg.classList.remove('sleep');svg.classList.add('held');ex('oh');speak(pick(['Whoa!','Wheee!','Where are we going?!']))}
cx0=e.clientX-100;cy0=e.clientY-40;pet.style.left=cx0+'px';pet.style.top=cy0+'px'});
function release(){if(dragging===true){dragging=false;land()}else dragging=false}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
async function land(){var gy=Math.max(64,innerHeight-250);svg.classList.remove('held');
pet.style.transition='top .55s cubic-bezier(.5,0,1,.6)';pet.style.top=gy+'px';cy0=gy;await sleep(570);
svg.classList.add('land');ex('happy');speak(pick(['Ow! …I’m fine!','Nailed it!','Soft landing. Sort of.']));await sleep(1100);svg.classList.remove('land');await sleep(2400);
window.scrollTo({top:0,behavior:'smooth'});await sleep(700);var b=slot.getBoundingClientRect();await goTo(b.left,b.top);fixedEnd();over=false;busy=false;base()}
var swEl=$('sw'),bags={};
var LINES={
off:['Ooh, dramatic! \ud83c\udf19','Don\u2019t worry, I come with built-in lighting.','Lights out! Time to glow.','Spooky mode on. I\u2019m the nightlight now.','Finally, a stage for my sparkle. \u2728','Whoa, who turned off the sun?','Cozy. Very cozy.','Campfire vibes. I\u2019m the campfire. \ud83d\udd25'],
on:['Ahh, my eyes! \ud83d\ude35','Too bright\u2026 still cute though.','Good morning, sunshine! (That\u2019s me.)','Squinting\u2026 squinting\u2026 okay, I\u2019m back.','Oh hello, daytime.','Let there be light. And snacks.','Back in the spotlight!','The sun called. It wants its job back.'],
offH:['Lights out? Good, now nobody can see my empty tummy.','Dark and hungry. Classic me.','In the dark, every puzzle looks like a snack.'],
onH:['Brighter! Now I can see my empty plate. \ud83c\udf7d\ufe0f','Light! Now where are my streaks?','I can finally read the streak list. Hint: feed me.'],
sOff:['\u2026mm, cozy dark\u2026 zzz','*snuggles deeper into the dark*','zzz\u2026 perfect\u2026 nobody wake me\u2026'],
sOn:['mmf\u2026 five more minutes\u2026 (lights?)','*pulls flame over eyes*','too bright\u2026 grr\u2026 zzz\u2026']};
function nextLine(k){if(!bags[k]||!bags[k].length)bags[k]=LINES[k].slice().sort(function(){return Math.random()-.5});return bags[k].pop()}
function lights(dark,init){
document.documentElement.setAttribute('data-theme',dark?'dark':'light');swEl.setAttribute('aria-pressed',dark?'true':'false');
try{localStorage.setItem('apollo-theme',dark?'dark':'light')}catch(e){}
if(init)return;
var hungry=lvl==='hungry'||lvl==='sad'||lvl==='angry',k=lvl==='sleep'?(dark?'sOff':'sOn'):((hungry&&Math.random()<.35)?(dark?'offH':'onH'):(dark?'off':'on'));
if(lvl==='sleep'||busy){speak(nextLine(k));return}
busy=true;over=true;
if(dark){ex('oh');svg.classList.add('cheer');setTimeout(function(){svg.classList.remove('cheer');ex('happy')},1300)}
else{ex('squint');svg.classList.add('shade');setTimeout(function(){svg.classList.remove('shade')},1600)}
speak(nextLine(k));
setTimeout(function(){over=false;busy=false;base()},2500)}
swEl.onclick=function(){lights(document.documentElement.getAttribute('data-theme')!=='dark')};
function initTheme(){var v=null;try{v=localStorage.getItem('apollo-theme')}catch(e){}lights(v==='dark',true)}
function grumpy(){busy=true;emote('angry',1900);speak(pick(['Why are there SO MANY streaks?!','I need MORE coffee!','Don’t. Talk. To. Me. Yet.']));setTimeout(function(){busy=false},1900)}
var cx0=0,cy0=0;
function fixedStart(){var r=slot.getBoundingClientRect();cx0=r.left;cy0=r.top;pet.style.cssText='position:fixed;inset:auto;left:'+cx0+'px;top:'+cy0+'px;width:200px;height:240px;z-index:30'}
async function goTo(x,y){var T=Math.max(.8,Math.hypot(x-cx0,y-cy0)/110);flip.style.transform='scaleX('+(x<cx0?-1:1)+')';pet.style.transition='left '+T+'s linear,top '+T+'s linear';pet.style.left=x+'px';pet.style.top=y+'px';cx0=x;cy0=y;svg.classList.add('walk');await sleep(T*1000);svg.classList.remove('walk')}
function fixedEnd(){flip.style.transform='scaleX(1)';pet.style.cssText=''}
async function pickStreak(){
if(busy)return;var p=pending();if(!p.length)return;busy=true;over=true;ex('happy');
var w=null;try{w=window.open('about:blank','_blank')}catch(e){}
var s=pick(p);
for(var i=0;i<9;i++){speak('🎲 '+(i<8?pick(p).name+'…':s.name+'!'));await sleep(190)}
svg.classList.add('cheer');speak('Let’s do '+s.name+'! 🔥');await sleep(1300);svg.classList.remove('cheer');
var card=list.children[items.indexOf(s)];fixedStart();await sleep(60);
if(card){card.scrollIntoView({behavior:'smooth',block:'center'});await sleep(800);var r=card.getBoundingClientRect();await goTo(Math.min(Math.max(0,r.left+r.width/2-100),innerWidth-200),Math.max(64,r.top-218))}
flip.style.transform='scaleX(1)';
if(s.url&&w){w.location.href=s.url;speak('Opening '+s.name+'! ↗')}
else if(s.url){speak('Popup blocked. Tap ↗ on '+s.name+'!')}
else{if(w)w.close();speak('No link saved for '+s.name+'. You know where to find it!')}
await sleep(2200);window.scrollTo({top:0,behavior:'smooth'});await sleep(900);
var b=slot.getBoundingClientRect();await goTo(b.left,b.top);fixedEnd();over=false;busy=false;base();speak('Good luck! I’ll be right here. 🔥')}
$('pickBtn').onclick=pickStreak;
function act(){if(busy)return;var r=Math.random(),a=lvl;
if(Math.random()<.0001)return plate();
if(a==='sleep'){if(r<.5)dream();else if(r<.58){nap=false;update(true)}return}
if(a==='aln'){if(r<.3)sip();else if(r<.5)yawn();else if(r<.7)grumpy();else if(r<.85)speak(line());else around();return}
var down=a==='hungry'||a==='sad',allDone=items.length&&!pending().length;
if(r<.2)speak(line());else if(r<.3)scratch();else if(r<.4)around();else if(r<.48)wave();else if(r<.55&&down)yawn();else if(r<.62&&!down)usePhone();else if(r<.67)jump();else if(r<.72&&!down)dance();
else if(r<.8&&Date.now()-lastRoam>40000){lastRoam=Date.now();roam()}else if(r<.86&&allDone){nap=true;update(true)}else around()}
function sched(){setTimeout(function(){act();sched()},Math.min(70000,5000-Math.log(Math.random())*14000))}
function oldSched(){setTimeout(function(){
if(!busy&&lvl!=='sleep'){var r=Math.random(),down=lvl==='hungry'||lvl==='sad';
if(r<.3)speak(line());else if(r<.5)scratch();else if(r<.7)around();else if(r<.8&&down)yawn();
else if(r>.88&&Date.now()-lastRoam>90000){lastRoam=Date.now();roam()}else around()}
sched()},rnd(15000,30000))}
setInterval(function(){tick();update();if(items.some(function(s){return secs(s.dm||0)>=86399}))setTimeout(render,1200)},1000);
render();setTimeout(blink,3000);sched();fid();initTheme();if(location.hash==='#plate')setTimeout(plate,2500);
setTimeout(function(){if(!busy)speak(line())},1800);
})();
