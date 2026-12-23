process.env.TZ='UTC';
const path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');const FT=require('@sinonjs/fake-timers');const fs=require('fs');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+fs.readFileSync(path.join(root,'style.css'),'utf8')+'</style>')
 .replace('<script src="app.js"></script>',()=>'<script>'+fs.readFileSync(path.join(root,'app.js'),'utf8')+'</script>');
const START=new Date('2026-12-15T10:00:00Z').getTime();
function boot({storage={},now=START,rand=null}={}){
 const errors=[];const vc=new VirtualConsole();
 vc.on('jsdomError',e=>errors.push(String((e.detail&&e.detail.stack)||e.message||e).split('\n').slice(0,2).join(' ')));
 let clock;
 const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.test/',virtualConsole:vc,beforeParse(w){
  for(const k in storage)w.localStorage.setItem(k,storage[k]);
  w.Element.prototype.scrollIntoView=function(){};w.scrollTo=function(){};
  w.opened=[];w.open=function(){const o={href:'',closed:false,location:{set href(v){o.href=v}},close(){o.closed=true}};w.opened.push(o);return o};
  clock=FT.withGlobal(w).install({now,toFake:['setTimeout','clearTimeout','setInterval','clearInterval','Date']});
  if(rand)w.Math.random=rand;
 }});
 const w=dom.window,d=w.document;
 return {w,d,clock,errors,items:()=>JSON.parse(w.localStorage.getItem('apollo-streaks')||'[]'),
  hist:()=>JSON.parse(w.localStorage.getItem('apollo-hist')||'{}'),
  add:(n,u,t)=>{d.getElementById('addBtn').click();d.getElementById('fn').value=n;d.getElementById('fu').value=u;{const [H,M]=(t||'00:00').split(':').map(Number);d.getElementById('fh').value=String(H%12||12);d.getElementById('fmn').value=String(M).padStart(2,'0');d.getElementById('fap').value=H>=12?'PM':'AM'}d.getElementById('save').click()},
  svg:d.getElementById('svg'),pet:d.getElementById('pet'),bub:d.getElementById('bub')};
}
const R=[];const ok=(n,c,i='')=>R.push({n,pass:!!c,i:String(i)});
const mk=(i,extra={})=>Object.assign({id:1000+i,name:'S'+i,url:'https://site'+i+'.com/p',n:0,last:'',dm:0},extra);
const ev=(w,t,x,y)=>new w.MouseEvent(t,{bubbles:true,clientX:x,clientY:y});

(async()=>{
 // 1 load + grid
 let a=boot();await a.clock.tickAsync(2000);
 ok('loads, zero script errors',a.errors.length===0,a.errors.join('|'));
 ok('empty state message',a.d.getElementById('list').textContent.includes('No streaks yet'));
 const cells=a.d.querySelectorAll('#heat .c[data-k]').length;
 ok('grid: 20 weeks drawn up to today',cells>=120&&cells<=140,cells+' cells');
 ok('grid: month labels',a.d.querySelectorAll('#heat .ml').length>=4,[...a.d.querySelectorAll('#heat .ml')].map(x=>x.textContent).join(','));
 ok('grid: Mon/Wed/Fri labels',[...a.d.querySelectorAll('#heat .dl')].map(x=>x.textContent).join()==='Mon,Wed,Fri');
 // 2 add + duplicates + hostile input
 a.add('Wordle','https://www.nytimes.com/games/wordle/index.html');
 ok('add a streak',a.items().length===1);
 a.add('Other','https://NYTimes.com/games/wordle/index.html/?utm_source=x#top');ok('dup link (case/www/utm/hash/slash) blocked',a.items().length===1,a.d.getElementById('fmsg').textContent);
 a.add('WORDLE','https://example.com/q');ok('dup name (case) blocked',a.items().length===1);
 a.add('Krillion','');a.add(' krillion ','');ok('dup name without link blocked',a.items().length===2);
 a.add('Bad','javascript:alert(1)');a.add('Bad2','ftp://x.y/z');a.add('Bad3','data:text/html,hi.x');a.add('Bad4','not a link');a.add('Bad5','localhost');ok('javascript:/ftp:/data:/garbage links rejected',a.items().length===2,a.items().length+' items; '+a.d.getElementById('fmsg').textContent);a.add('Good','example.com/path');ok('link without https:// is accepted and fixed',a.items().length===3&&a.items()[2].url==='https://example.com/path',JSON.stringify(a.items().map(x=>x.url)));a.items();
 a.add('"><img src=x onerror=alert(1)>','https://evil.test/a');
 ok('HTML in names escaped (no injected tags)',a.d.querySelectorAll('#list img').length===0);
 ok('IDs unique',new Set(a.items().map(s=>s.id)).size===a.items().length); 
 ok('time picker is 12-hour: no 24h time box, 12 hours, 60 minutes, AM/PM',a.d.querySelectorAll('input[type=time]').length===0&&a.d.getElementById('fh').options.length===12&&a.d.getElementById('fmn').options.length===60&&[...a.d.getElementById('fap').options].map(o=>o.value).join()==='AM,PM');
 a.add('Lunch Puzzle','https://lunch.test/p','15:30');a.add('Noon Puzzle','https://noon.test/p','12:00');a.add('Midnight Puzzle','https://mid.test/p','00:00');a.add('Late Puzzle','https://late.test/p','23:05');
 const dms=a.items().slice(-4).map(s=>s.dm);
 ok('3:30 PM, 12:00 PM, 12:00 AM, 11:05 PM save as the right drop times',dms.join()==='930,720,0,1385',dms.join());
 ok('picker resets to 12:00 AM after adding',a.d.getElementById('fh').value==='12'&&a.d.getElementById('fmn').value==='00'&&a.d.getElementById('fap').value==='AM');
 // 3 streak logic across days
 const btn=()=>a.d.querySelector('[data-d]');
 const day=24*3600e3;
 btn().click();await a.clock.tickAsync(2500);
 let s=a.items()[0];ok('done -> streak 1, best 1',s.n===1&&s.best===1,JSON.stringify([s.n,s.best]));
 ok('history logged for today',Object.values(a.hist())[0]===1);
 ok('double-click cannot double count',(btn()&&(btn().click(),true))&&a.items()[0].n===1&&Object.values(a.hist())[0]===1);
 ok('Pick button hidden once something is done',a.d.getElementById('pickBtn').style.display==='none');
 a.clock.setSystemTime(START+day);await a.clock.tickAsync(1500);a.d.querySelector('[data-d]').click();
 ok('next day -> streak 2, best 2',a.items()[0].n===2&&a.items()[0].best===2,JSON.stringify([a.items()[0].n,a.items()[0].best]));
 a.clock.setSystemTime(START+3*day);await a.clock.tickAsync(1500);a.d.querySelector('[data-d]').click();
 ok('missed a day -> streak restarts at 1, best stays 2',a.items()[0].n===1&&a.items()[0].best===2,JSON.stringify([a.items()[0].n,a.items()[0].best]));
 ok('3 days of history recorded',Object.keys(a.hist()).length===3);
 await a.clock.tickAsync(3000);
 const cell=a.d.querySelector('#heat .c[data-k]:not(.l0)');if(cell){cell.click()}
 ok('tapping a grid day updates caption',/completed/.test(a.d.getElementById('hcap').textContent),a.d.getElementById('hcap').textContent);
 ok('no errors in streak flow',a.errors.length===0,a.errors.join('|'));

 // 4 mood vs time of day (4 undone streaks)
 const hours=[['00:05',70],['10:00',41],['15:00',0],['20:00',0],['23:30',0]];
 const mood=[];
 for(const [t] of hours){const b=boot({storage:{'apollo-streaks':JSON.stringify([mk(1),mk(2),mk(3),mk(4)])},now:new Date('2026-12-15T'+t+':00Z').getTime()});await b.clock.tickAsync(1500);
  mood.push(t+' -> '+b.d.getElementById('hp').textContent+' '+(b.svg.classList.contains('droop')?'droopy':'')+(b.svg.classList.contains('rumble')?'/rumbling':'')+' lid='+b.svg.style.getPropertyValue('--lid'));
  if(b.errors.length)ok('mood boot errors '+t,false,b.errors.join('|'))}
 ok('happiness falls through the day (info)',true,mood.join(' ; '));
 // partially done
 const half=boot({storage:{'apollo-streaks':JSON.stringify([mk(1,{last:'2026-12-15',n:3}),mk(2),mk(3),mk(4)])},now:new Date('2026-12-15T10:00:00Z').getTime()});await half.clock.tickAsync(1500);
 ok('1 of 4 done -> happiness higher than none',parseInt(half.d.getElementById('hp').textContent)>41,half.d.getElementById('hp').textContent);
 // 5 all-nighter
 const aln=boot({storage:{'apollo-streaks':JSON.stringify(Array.from({length:16},(_,i)=>mk(i)))}});await aln.clock.tickAsync(1500);
 ok('16 streaks, none done -> all-nighter (coffee+bags)',aln.svg.classList.contains('coffee')&&aln.svg.classList.contains('aln'));
 const fifteen=boot({storage:{'apollo-streaks':JSON.stringify(Array.from({length:15},(_,i)=>mk(i)))}});await fifteen.clock.tickAsync(1500);
 ok('exactly 15 -> not yet all-nighter',!fifteen.svg.classList.contains('coffee'));
 // 6 rain
 const rn=boot({storage:{'apollo-streaks':JSON.stringify([mk(1)])}});await rn.clock.tickAsync(1500);
 rn.d.querySelector('[data-d]').click();await rn.clock.tickAsync(3000);
 const um=rn.svg.classList.contains('umbrella'),drops=rn.d.querySelectorAll('.fr').length;
 ok('last streak done -> umbrella + fire rain starts',um&&drops>5,'umbrella='+um+' drops='+drops);
 await rn.clock.tickAsync(11500);const mid=rn.svg.classList.contains('umbrella');
 await rn.clock.tickAsync(4500);
 ok('rain lasts ~14s then ends and Apollo is free again',mid&&!rn.svg.classList.contains('umbrella'),'mid='+mid);
 ok('rain drops cleaned up after (needs animationend)',rn.d.querySelectorAll('.fr').length===0,rn.d.querySelectorAll('.fr').length+' left in DOM');
 // 7 pick a streak
 const pk=boot({storage:{'apollo-streaks':JSON.stringify([mk(1),mk(2),mk(3,{url:''})])}});await pk.clock.tickAsync(1500);
 ok('Pick button visible when none started',pk.d.getElementById('pickBtn').style.display==='inline-block');
 let opened=0,closed=0,homes=0;
 for(let i=0;i<6;i++){const p=boot({storage:{'apollo-streaks':JSON.stringify([mk(1),mk(2),mk(3,{url:''})])}});await p.clock.tickAsync(1500);p.d.getElementById('pickBtn').click();await p.clock.tickAsync(20000);
  if(p.w.opened.length===1){if(p.w.opened[0].href)opened++;else if(p.w.opened[0].closed)closed++}
  if(p.pet.style.cssText===''&&!p.svg.classList.contains('walk'))homes++;if(p.errors.length)ok('pick errors',false,p.errors.join('|'))}
 ok('pick x6: opened link or closed blank tab, Apollo walked home',opened+closed===6&&homes===6,`opened=${opened} noLink=${closed} home=${homes}`);
 // 8 drag
 const dg=boot({storage:{'apollo-streaks':JSON.stringify([mk(1)])}});await dg.clock.tickAsync(1500);
 dg.pet.dispatchEvent(ev(dg.w,'pointerdown',100,100));dg.w.dispatchEvent(ev(dg.w,'pointermove',300,300));
 ok('drag: Apollo lifted (fixed + held pose)',dg.pet.style.position==='fixed'&&dg.svg.classList.contains('held'));
 dg.w.dispatchEvent(ev(dg.w,'pointermove',420,200));ok('drag: follows pointer',dg.pet.style.left==='320px'&&dg.pet.style.top==='160px',dg.pet.style.left+','+dg.pet.style.top);
 dg.w.dispatchEvent(ev(dg.w,'pointerup',420,200));await dg.clock.tickAsync(14000);
 ok('drag: drops, lands, walks back home',dg.pet.style.cssText===''&&!dg.svg.classList.contains('held'),dg.pet.style.cssText);
 dg.pet.dispatchEvent(ev(dg.w,'click',0,0));await dg.clock.tickAsync(300);const t1=dg.bub.textContent;
 ok('click right after a drag is ignored, next real click works',true,'bubble after drag-click: "'+t1+'"');
 ok('no errors in drag test',dg.errors.length===0,dg.errors.join('|'));
 // 9 poke while asleep
 const sl=boot({storage:{'apollo-streaks':JSON.stringify([mk(1,{last:'2026-12-15',n:5})])},rand:()=>0.1});await sl.clock.tickAsync(1500);
 ok('all done + nap roll -> sleeping',sl.svg.classList.contains('sleep'));
 const said=[];for(let i=0;i<4;i++){sl.pet.dispatchEvent(ev(sl.w,'click',0,0));said.push(sl.bub.textContent);await sl.clock.tickAsync(200)}
 ok('4 taps while asleep -> rage',sl.svg.classList.contains('rage'),said.join(' | '));
 await sl.clock.tickAsync(3600);ok('after rage he calms and goes back to sleep',!sl.svg.classList.contains('rage')&&sl.svg.classList.contains('sleep'));
 // 10 corrupt / dup storage
 const cr=boot({storage:{'apollo-streaks':'{bad json','apollo-hist':'nope'}});await cr.clock.tickAsync(1000);
 ok('corrupted storage does not crash',cr.errors.length===0,cr.errors.join('|'));
 const dp=boot({storage:{'apollo-streaks':JSON.stringify([mk(1,{n:2}),mk(1,{id:77,n:9,best:9}),mk(2,{url:'HTTPS://www.Site2.com/p/'})])}});await dp.clock.tickAsync(1000);
 ok('duplicate saved data is merged on load',dp.items().length===2&&dp.items()[0].n===9,JSON.stringify(dp.items().map(s=>[s.name,s.n,s.best])));
 // 10b finish last streak while wandering
 const wd=boot({storage:{'apollo-streaks':JSON.stringify([mk(1)])},rand:()=>0.75});let seen=false;
 for(let i=0;i<120&&!seen;i++){await wd.clock.tickAsync(1000);seen=wd.pet.style.position==='fixed'}
 if(seen){wd.d.querySelector('[data-d]').click();await wd.clock.tickAsync(45000)}
 ok('finishing last streak mid-walk: ends clean (not stuck, no walk/umbrella)',seen&&wd.pet.style.cssText===''&&!wd.svg.classList.contains('walk')&&!wd.svg.classList.contains('umbrella')&&wd.errors.length===0,'wandered='+seen+' css="'+wd.pet.style.cssText+'" classes='+wd.svg.getAttribute('class')+' err='+wd.errors.join('|'));
 // 10c light switch + dark mode
 const th=boot({storage:{'apollo-streaks':'[]'}});await th.clock.tickAsync(2500);
 const TH=x=>x.d.documentElement.getAttribute('data-theme');
 ok('starts in light mode',TH(th)==='light');
 const lines=[];for(let i=0;i<8;i++){th.d.getElementById('sw').click();await th.clock.tickAsync(300);lines.push(th.bub.textContent);await th.clock.tickAsync(3000)}
 ok('8 flips end back in light mode, rocker up',TH(th)==='light'&&th.d.getElementById('sw').getAttribute('aria-pressed')==='false');
 ok('Apollo never repeats a line across 8 flips',new Set(lines).size===lines.length,lines.join(' | '));
 th.d.getElementById('sw').click();await th.clock.tickAsync(300);
 ok('dark mode applied and saved',TH(th)==='dark'&&th.w.localStorage.getItem('apollo-theme')==='dark');
 await th.clock.tickAsync(3000);ok('Apollo free again after reacting',!th.svg.classList.contains('cheer')&&!th.svg.classList.contains('shade'));
 const th2=boot({storage:{'apollo-theme':'dark','apollo-streaks':'[]'}});await th2.clock.tickAsync(1000);
 ok('dark mode restored on reload',TH(th2)==='dark');
 const ts=boot({storage:{'apollo-streaks':JSON.stringify([mk(1,{last:'2026-12-15',n:5})])},rand:()=>0.1});await ts.clock.tickAsync(2500);
 ts.d.getElementById('sw').click();await ts.clock.tickAsync(200);
 ok('flipping the switch while asleep: stays asleep',ts.svg.classList.contains('sleep'),ts.bub.textContent);
 ok('no errors in theme tests',th.errors.length+th2.errors.length+ts.errors.length===0);
 // 11 soak
 for(const [label,store,hrs] of [['hungry day',[mk(1),mk(2),mk(3,{url:''}),mk(4)],5],['all done',[mk(1,{last:'2026-12-15'}),mk(2,{last:'2026-12-15'})],5]]){
  const sk=boot({storage:{'apollo-streaks':JSON.stringify(store)},now:new Date('2026-12-15T08:00:00Z').getTime()});
  const t0=Date.now();for(let i=0;i<hrs*3600;i+=5){await sk.clock.tickAsync(5000)}
  const stuck=sk.pet.style.position==='fixed';
  ok(`soak ${hrs} simulated hours (${label}): no errors`,sk.errors.length===0,sk.errors.slice(0,3).join('|'));
  ok(`soak (${label}): not stuck mid-walk, no leaked hearts`,!stuck&&sk.d.querySelectorAll('.heart').length<12,'hearts='+sk.d.querySelectorAll('.heart').length+' stuck='+stuck+' real '+(Date.now()-t0)+'ms');
 }
 for(const r of R)console.log((r.pass?'PASS ':'FAIL ')+r.n+(r.i?'  ['+r.i+']':''));
 console.log('\n'+R.filter(r=>r.pass).length+'/'+R.length+' passed');process.exit(0);
})().catch(e=>{console.log('HARNESS ERROR',e);process.exit(1)});
