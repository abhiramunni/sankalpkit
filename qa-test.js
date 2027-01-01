// SankalpKit QA — jsdom. Hand-checked: 2027 not leap (365 days); sprint start
// 2027-01-01 + 89 days = 31 Mar 2027 (31+28+31=90 days inclusive).
// Day-of-year for 1 Jan = 1, pct 1/365 = 0.3%, days left 364, Q1.
const fs=require('fs');const{JSDOM}=require('../sundown/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const errors=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://abhiramunni.github.io/sankalpkit/',pretendToBeVisual:true,
  beforeParse(w){w.addEventListener('error',e=>errors.push(e.message));
    w.HTMLElement.prototype.scrollIntoView=function(){};}});
const d=dom.window.document,$=id=>d.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const state=()=>JSON.parse(dom.window.localStorage.getItem('sankalpkit_v1')||'{}');
const fire=(el,type)=>el.dispatchEvent(new dom.window.Event(type,{bubbles:true}));

(async()=>{await sleep(150);
// intro + coach
ok($('introTitle').querySelectorAll('span').length===10,'intro title 10 letters');
$('intro').click();ok($('intro').classList.contains('done'),'intro tap-skip');
await sleep(600);
ok($('coach').classList.contains('show'),'coach opens first visit');
ok($('coachStep').textContent==='Step 1 of 3','coach step1');
$('coachBtn').click();ok($('coachStep').textContent==='Step 2 of 3','coach step2');
$('coachBtn').click();ok($('coachBtn').textContent==='Start my year','coach final label');
$('coachBtn').click();ok(!$('coach').classList.contains('show'),'coach closes');
ok(state().seen===true,'seen persisted');

// hero math (relative to today, plus fixed helpers)
const H=dom.window.__sankalp;
ok(H.daysInYear(2027)===365,'2027 has 365 days');
ok(H.daysInYear(2028)===366,'2028 leap 366');
ok(H.dayOfYear(new Date(2027,0,1))===1,'Jan1 day 1');
ok(H.dayOfYear(new Date(2027,11,31))===365,'Dec31 day 365');
ok(H.sprintEnd('2027-01-01').getTime()===new Date(2027,2,31).getTime(),'sprint Jan1 -> Mar31');
ok(+$('heroDay').textContent>=1&&+$('heroDay').textContent<=366,'hero day sane');
ok(+$('heroDay').textContent+ +$('heroLeft').textContent===H.daysInYear(new Date().getFullYear()),'day+left = year length');
ok(/^Q[1-4]$/.test($('heroQuarter').textContent),'quarter label');

// compass
ok(d.querySelectorAll('.qbtn').length===4,'4 quarter buttons');
d.querySelector('[data-q="2"]').click();
ok($('quarterTitle').textContent==='Survive the middle','Q3 card shows');
ok($('quarterList').querySelectorAll('li').length===4,'quarter list 4');
ok(d.querySelector('[data-q="2"]').classList.contains('on'),'Q3 button active');

// seeded goals + max 3
ok(d.querySelectorAll('.goal').length===3,'3 sample goals');
ok($('goalCount').textContent==='(3 of 3)','goal count label');
$('fTitle').value='Fourth promise';$('fTarget').value='x';$('fDaily').value='y';
$('addBtn').click();
ok($('formMsg').textContent.includes('Three is the limit'),'4th goal blocked');
ok(state().goals.length===3,'still 3 goals in storage');

// progress slider
const r=d.querySelector('.progRange');r.value='40';fire(r,'input');
ok(state().goals[0].progress===40,'progress saved 40');
ok(d.getElementById('pv-'+state().goals[0].id).textContent==='40%','progress label');

// edit flow
d.querySelector('[data-edit]').click();
ok($('formTitle').textContent==='Edit this sankalp','edit mode');
$('fTitle').value='Walk 9,000 steps a day';$('addBtn').click();
ok(state().goals[0].title==='Walk 9,000 steps a day','edit saved');
ok(state().goals[0].sample===false,'edited sample unmarked');

// validation
d.querySelector('[data-del]').click(); // frees a slot (removes edited goal)
ok(state().goals.length===2,'delete works');
$('fTitle').value='';$('fTarget').value='';$('fDaily').value='';
$('addBtn').click();
ok($('formMsg').textContent.includes('Please fill'),'validation blocks empty');

// template fills form, then add
d.querySelector('[data-tpl="3"]').click();
ok($('fTitle').value==='Learn conversational Kannada','template fills form');
$('addBtn').click();
ok(state().goals.length===3,'template goal added');
ok(state().goals.some(g=>g.title==='Learn conversational Kannada'),'kannada goal stored');

// sprint
$('sprintStart').value='2027-01-01';fire($('sprintStart'),'change');
ok($('sprintEnd').textContent.includes('31 Mar 2027'),'sprint end label: '+$('sprintEnd').textContent);
ok(d.querySelectorAll('.week').length===12,'12 week cards');
d.querySelector('[data-week="1"]').click();
d.querySelector('[data-week="2"]').click();
ok($('sprintPct').textContent==='17%','2/12 weeks = 17% got '+$('sprintPct').textContent);
d.querySelector('[data-week="2"]').click();
ok($('sprintPct').textContent==='8%','untick week -> 8%');

// today check-in + streak + minutes
ok(d.querySelectorAll('[data-today]').length===3,'3 today items');
ok($('streakVal').textContent==='0','streak starts 0');
d.querySelector('[data-today]').click();
ok($('streakVal').textContent==='1','streak 1 after tick');
ok(d.querySelectorAll('.dot.on').length===1,'one dot lit');
ok($('missMsg').textContent.includes('Touched today'),'miss msg positive');
d.querySelector('[data-today]').click();
ok($('streakVal').textContent==='0','untick -> streak 0');
d.querySelector('[data-today]').click();
$('minPlus').click();$('minPlus').click();$('minMinus').click();
ok($('minutesVal').textContent==='5','minutes 5 after +5+5-5');

// review
$('saveReview').click();
ok($('reviewMsg').textContent.includes('Pick a score'),'review needs score');
d.querySelector('[data-score="4"]').click();
$('saveReview').click();
ok($('reviewMsg').textContent.includes('one win'),'review needs win');
$('revWin').value='Walked four days';$('revLesson').value='Late nights hurt';$('revAdjust').value='Shoes by door';
$('saveReview').click();
ok(state().reviews.length===1,'review saved');
ok($('avgScore').textContent==='4.0 / 5','avg score 4.0');
ok($('reviewList').textContent.includes('Walked four days'),'review listed');

// guides accordion
const g=d.querySelectorAll('.guide');
ok(g.length===6,'6 guides');
ok(g[0].classList.contains('open'),'first guide open');
d.querySelector('[data-guide="1"]').click();
ok(g[1].classList.contains('open'),'second guide opens');

// remove samples (2 samples remain: money + reading)
$('removeSamples').click();
ok(state().goals.length===1,'samples removed, own goal kept');
ok(state().goals[0].title==='Learn conversational Kannada','kept goal is own');

// copy summary (clipboard may be absent in jsdom -> fallback path)
$('copyBtn').click();await sleep(100);
ok($('copyMsg').textContent.length>0,'copy gives feedback');

// erase two-tap
$('eraseBtn').click();
ok($('eraseBtn').textContent.includes('Tap again'),'erase armed');
$('eraseBtn').click();
ok(state().goals.length===0,'erased goals');
ok(state().reviews.length===0,'erased reviews');
ok(d.querySelector('.empty')!==null,'empty state shows');

ok(errors.length===0,'zero uncaught JS errors: '+errors.join('; '));
console.log(`\nSankalpKit QA: ${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
})();
