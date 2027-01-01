// VaultKit QA — jsdom. Hand-checked: 64 words = 6 bits/word; 6 words+digit = 36+3=39 bits.
// Seed score: accounts 2+1+0+3=6/12, audit 0/8, recovery 0/6 => 6/26 = 23%.
const fs=require('fs');const{JSDOM}=require('../sundown/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const errors=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://abhiramunni.github.io/vaultkit/',pretendToBeVisual:true,
 beforeParse(w){w.addEventListener('error',e=>errors.push(e.message));w.HTMLElement.prototype.scrollIntoView=function(){};}});
const d=dom.window.document,$=id=>d.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const state=()=>JSON.parse(dom.window.localStorage.getItem('vaultkit_v1')||'{}');
const fire=(el,t)=>el.dispatchEvent(new dom.window.Event(t,{bubbles:true}));
(async()=>{await sleep(150);
ok($('introTitle').querySelectorAll('span').length===8,'intro 8 letters');
$('intro').click();ok($('intro').classList.contains('done'),'intro skip');
await sleep(100);ok($('coach').classList.contains('show'),'coach opens');
ok($('coachStep').textContent==='Step 1 of 3','coach1');
$('coachBtn').click();$('coachBtn').click();
ok($('coachBtn').textContent==='Start locking','coach final');
$('coachBtn').click();ok(!$('coach').classList.contains('show'),'coach closes');
ok(state().seen===true,'seen persisted');
const V=dom.window.__vault;
ok(V.WORDS.length===64,'64 words');
ok(new Set(V.WORDS).size===64,'words unique');
ok(V.entropyBits(6,true)===39,'6 words+digit 39 bits');
ok(V.entropyBits(4,false)===24,'4 words 24 bits');
ok(V.entropyBits(8,true)===51,'8 words+digit 51 bits');
// generator default 6 words + digit, hyphen
let parts=$('phrase').textContent.split('-');
ok(parts.length===7,'phrase 6 words + digit = 7 parts, got '+parts.length);
ok(/^\d$/.test(parts[6]),'last part digit');
ok(parts.slice(0,6).every(w=>V.WORDS.includes(w)),'words from list');
ok($('entropyText').textContent.includes('39 bits'),'entropy text 39');
const before=$('phrase').textContent;
$('regen').click();ok(state().made===1,'made count 1');
ok($('statMade').textContent==='1','stat made');
$('wordCount').value='4';fire($('wordCount'),'input');
ok($('phrase').textContent.split('-').length===5,'4 words + digit');
ok($('wordCountLabel').textContent==='4','label 4');
$('addNumber').checked=false;fire($('addNumber'),'input');
ok($('phrase').textContent.split('-').length===4,'no digit 4 parts');
ok($('entropyText').textContent.includes('24 bits'),'24 bits text');
$('sep').value='.';fire($('sep'),'input');
ok($('phrase').textContent.split('.').length===4,'dot sep');
$('capitalise').checked=true;fire($('capitalise'),'input');
ok(/^[A-Z]/.test($('phrase').textContent),'capitalised');
// strength
ok(V.analyse('').score===0,'empty 0');
ok(V.analyse('password123').score<40,'common weak: '+V.analyse('password123').score);
ok(V.analyse('amber-lantern-monsoon-quartz-cedar-7').score>=60,'passphrase decent+: '+V.analyse('amber-lantern-monsoon-quartz-cedar-7').score);
ok(V.analyse('Xk9#mQ2$vL8!pR4&').score>=80,'random strong');
ok(V.analyse('aaaaaa').tips.some(t=>t.includes('Repeated')),'repeat tip');
ok(V.analyse('abc123xyz').tips.some(t=>t.includes('sequence')),'sequence tip');
ok(V.analyse('Rahul1998').tips.some(t=>t.includes('year')),'year tip');
$('pw').value='password123';fire($('pw'),'input');
ok($('pwVerdict').textContent.includes('weak'),'verdict weak shown');
$('showPw').click();ok($('pw').type==='text','show pw');
$('clearPw').click();ok($('pw').value===''&&$('pwVerdict').textContent.includes('Waiting'),'clear pw');
ok(!JSON.stringify(state()).includes('password123'),'password never stored');
// accounts seed + score
ok(d.querySelectorAll('.acct').length===4,'4 seed accounts');
ok($('statAccounts').textContent==='4','stat accounts');
ok($('statProtected').textContent==='1','1 fully protected (GitHub)');
ok(V.vaultScore()===23,'seed score 23%, got '+V.vaultScore());
ok($('scoreNum').textContent==='23%','score ring 23');
// tick Instagram unique
const insta=[...d.querySelectorAll('.acct')].find(a=>a.textContent.includes('Instagram'));
const cb=insta.querySelector('[data-k=unique]');cb.checked=true;fire(cb,'change');
ok(state().accounts.find(a=>a.name==='Instagram').unique===true,'tick persisted');
ok(V.vaultScore()===27,'score 7/26=27%, got '+V.vaultScore());
// add account (XSS-safe name)
$('newName').value='<img src=x onerror=alert(1)>';$('addAccount').click();
ok(d.querySelectorAll('.acct').length===5,'account added');
ok(!d.querySelector('.acct img'),'no injected img');
ok(state().accounts.length===5,'5 in state');
// empty add rejected
$('newName').value='  ';$('addAccount').click();
ok(state().accounts.length===5,'empty rejected');
// audit + recovery
ok(d.querySelectorAll('#auditList input').length===8,'8 audit');
ok(d.querySelectorAll('#recoveryList input').length===6,'6 recovery');
const a0=d.querySelector('#auditList input');a0.checked=true;fire(a0,'change');
ok(state().audit[0]===true,'audit persisted');
ok(d.querySelectorAll('#guideList details').length===6,'6 guides');
// remove samples keeps user account
$('removeSamples').click();
ok(state().accounts.length===1,'samples removed, user kept');
ok(!state().accounts[0].sample,'kept is user account');
// delete account
d.querySelector('[data-del]').click();
ok(state().accounts.length===0,'delete works');
ok(d.body.textContent.includes('No accounts yet'),'empty state');
// erase two-tap
$('erase').click();ok($('erase').textContent.includes('again'),'erase armed');
$('erase').click();
ok(state().accounts.length===4,'erase reseeds');
ok(Object.keys(state().audit).length===0,'audit cleared');
ok(errors.length===0,'zero uncaught errors: '+errors.join(';'));
console.log(pass+'/'+(pass+fail)+' passed');
process.exit(fail?1:0);
})();
