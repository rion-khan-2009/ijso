(()=>{
window.alert=m=>{document.getElementById('toast')?.remove();document.body.insertAdjacentHTML('beforeend','<div id="toast" role="alert"><i></i><span></span></div>');const t=document.getElementById('toast');t.lastChild.textContent=m;t.onclick=()=>t.remove();setTimeout(()=>t.remove(),5000)};
document.head.insertAdjacentHTML('beforeend','<style>#toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:1000;display:flex;gap:12px;align-items:center;width:max-content;max-width:90vw;padding:14px 20px;border-radius:20px;background:#fff;color:#4b2f7a;font-weight:700;border:3px solid #ffb3d1;box-shadow:0 14px 36px #6b46c144;animation:tin .5s cubic-bezier(.3,1.6,.5,1)}#toast i{flex:none;width:18px;height:18px;border-radius:50%;background:conic-gradient(#ff8fbb,#ffe27a,#a9d8ff,#ff8fbb);animation:tsp 2s linear infinite}@keyframes tin{from{opacity:0;margin-bottom:-60px}}@keyframes tsp{to{transform:rotate(360deg)}}</style>');
let topics,tapped,tapAt=0,waits=0,timer;
addEventListener('click',e=>{const b=e.target.closest('button,a.btn');if(b){tapped=b;tapAt=Date.now()}},true);
const LINES=['Mixing the magic potion…','Professor Bones is checking his notes…','Counting your candies…','Waking up the atoms…'];
const loader=on=>{waits+=on?1:-1;clearTimeout(timer);let o=document.getElementById('cw');
 if(waits<=0){waits=0;o?.remove();return}
 if(!o)timer=setTimeout(()=>document.body.insertAdjacentHTML('beforeend',`<div id="cw" role="status"><div><span class="dots"><i></i><i></i><i></i></span><p>${LINES[Math.random()*LINES.length|0]}</p></div></div>`),250)};
const api=async(b,quiet)=>{const btn=!quiet&&Date.now()-tapAt<1500?tapped:null,big=!quiet&&!['check','buy','report'].includes(b.action);
 btn?.classList.add('loading');if(big)loader(true);
 try{const r=await(await fetch(window.API_URL,{method:'POST',body:JSON.stringify(b)})).json();if(!r.ok)throw Error(r.error);return r.data}
 finally{btn?.classList.remove('loading');if(big)loader(false)}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=k=>localStorage.getItem(k),token=()=>get('ijso-token');
let bonus=0,content=[],sheet={};
const _bal=balance;balance=()=>token()?bonus-spent():_bal();
const _buy=buy;buy=(id,by)=>{if(!_buy(id,by))return false;if(token()){const t=shop.log[shop.log.length-1];bonus-=t.price;t.price=0;stash();hud();write('ijso-bal',bonus);send({action:'buy',item:id})}return true};
const read=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch(e){return v}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let queue=read('ijso-q',[]),solved=new Set(read('ijso-solved',[])),rate=1,sending=false;bonus=read('ijso-bal',0);
const send=item=>{queue.push({...item,token:token()});write('ijso-q',queue);flush()};
async function flush(){if(sending||!queue.length)return;sending=true;
 while(queue.length){try{const d=await api(queue[0],1);queue.shift();write('ijso-q',queue);if(d.user&&!queue.length)sync(d)}
  catch(e){if(e instanceof TypeError||e instanceof SyntaxError||/lock|timed out|too many times/i.test(e.message)){sending=false;return setTimeout(flush,8000)}queue.shift();write('ijso-q',queue);alert(e.message)}}
 sending=false;if(token())api({action:'me',token:token()},1).then(d=>{if(!queue.length){sync(d);hud()}}).catch(()=>{})}
const earn=id=>{if(token()){if(solved.has(id))return alert('You already earned the candy for this question.');solved.add(id);bonus+=rate;write('ijso-solved',[...solved]);write('ijso-bal',bonus);hud()}fly()};
const sync=d=>{if(queue.length)return d;bonus=+d.user.candies||0;write('ijso-bal',bonus);if(d.solved){solved=new Set(d.solved);write('ijso-solved',d.solved)}if(d.ledger){shop.log=d.ledger.filter(x=>x.type=='purchase').map(x=>({id:x.item,price:0}));stash()}const g=JSON.parse(d.user.progress||'{}');for(const k in g)progress[k]=Math.max(progress[k]||0,g[k]);save();return d};
const auth=mode=>{shut();location.hash=mode=='in'?'signin':'signup'};
document.head.insertAdjacentHTML('beforeend',`<style>.auth{max-width:420px;margin:12px auto;background:#fff;border-radius:28px;padding:22px;box-shadow:0 12px 36px #6b46c122;text-align:left}.auth h2{text-align:center;margin:4px 0 14px}.tabs{display:flex;background:#f3ecfb;border-radius:99px;padding:5px;margin-bottom:16px}.tabs a{flex:1;text-align:center;padding:10px;border-radius:99px;text-decoration:none;color:inherit;font-weight:700}.tabs a.on{background:#ffb3d1}.auth label{display:block;font-weight:700;margin:12px 4px 4px}.auth input:not([type=checkbox]){width:100%;box-sizing:border-box;font:inherit;padding:13px 16px;border:2px solid #dfcdf3;border-radius:16px;background:#fdfbff;color:inherit}.auth input:focus{outline:3px solid #a9d8ff}.auth .main{display:block;width:100%;margin:20px 0 8px;font-size:1.15em}.links{text-align:center}.links a,.links button{display:inline-block;margin:8px;background:none;border:0;font:inherit;color:#6b46c1;text-decoration:underline;cursor:pointer}.modal .btn{margin:6px}#hud{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.spin{display:inline-block;width:1em;height:1em;border:3px solid #6b46c144;border-top-color:#6b46c1;border-radius:50%;animation:sp .7s linear infinite;vertical-align:-2px;margin-right:8px}@keyframes sp{to{transform:rotate(360deg)}}</style>`);
const busy=(b,t)=>{b.disabled=true;b.innerHTML=`<span class="spin"></span>${t}`};
function authPage(){
 const h=location.hash;if(h!='#signin'&&h!='#signup')return;
 const up=h=='#signup',f=(n,t,l,p,x='required')=>`<div id="w-${n}"><label for="i-${n}">${l}</label><input id="i-${n}" name="${n}" type="${t}" placeholder="${p}" ${x}></div>`;
 app.innerHTML=`<a class="btn" href="#home">‹ Home</a>${guide(up?'Hello, new scientist! Fill in the boxes, then press the big button.':'Welcome back! Type your email and password.')}<div class="auth"><nav class="tabs"><a href="#signin" class="${up?'':'on'}">Sign In</a><a href="#signup" class="${up?'on':''}">Sign Up</a></nav><h2>${up?'Create your account':'Sign in to play'}</h2><form id="af">${up?f('name','text','1. Your name','Full name')+f('age','number','2. Your age','Age','required min="4" max="100"')+f('country','text','3. Your country','Country')+f('email','email','4. Your email','you@example.com')+f('password','password','5. Make a password','At least 8 characters','required minlength="8"')+f('parent','email','Parent’s email','We will send your parent a code','')+'<p><label><input type="checkbox" name="agree" required> I agree to the <a href="privacy.html" target="_blank">Privacy Policy</a></label></p>':f('email','email','Your email','you@example.com')+f('password','password','Your password','Password')}<button class="btn main">${up?'Create my account':'Sign In'}</button><p id="er" role="alert"></p></form><div id="gb"></div><div class="links">${up?'':'<button id="fg">I forgot my password</button>'}<a href="#home">Play as a guest</a></div></div>`;
 if(up){const w=$('#w-parent'),p=$('#i-parent'),t=()=>{const y=+$('#i-age').value,c=y>0&&y<13;w.hidden=!c;p.required=c};$('#i-age').oninput=t;t()}else $('#fg').onclick=forgot;
 if(window.GOOGLE_CLIENT_ID&&window.google){google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:r=>api({action:'google',credential:r.credential}).then(enter).catch(x=>$('#er').textContent=x.message)});google.accounts.id.renderButton($('#gb'),{text:'continue_with'})}
 $('#af').onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target)),b=$('.main'),t=b.textContent;$('#er').textContent='';busy(b,up?'Creating your account…':'Signing you in…');
  try{const r=await api({action:up?'signup':'login',...v});if(!r.verify)return enter(r);ask(r.parent?'Ask your parent for the code I emailed them.':'Check your email for a code!',field('code','text','6-digit code'),'Verify',async w=>enter(await api({action:'verify',email:v.email,...w})))}catch(x){$('#er').textContent=x.message}b.disabled=false;b.textContent=t};
}
function enter(d){localStorage.setItem('ijso-token',d.token);sync(d);shut();location.hash='home'}
const field=(n,t,p,v='')=>`<p><input class="btn" name="${n}" type="${t}" placeholder="${p}" value="${esc(v)}" required></p>`;
function ask(title,html,label,run){modal(`${guide(title)}<form id="pf">${html}<p><button class="btn">${label}</button></p><p id="er" aria-live="polite"></p></form><button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut();
 $('#pf').onsubmit=async e=>{e.preventDefault();try{await run(Object.fromEntries(new FormData(e.target)))}catch(x){$('#er').textContent=x.message}}}
function forgot(){ask('Lost your key? I will email you a code.',field('email','email','Email'),'Send code',async v=>{await api({action:'forgot',...v});
 ask('Check your inbox!',field('code','text','6-digit code')+field('password','password','New password (8+ characters)'),'Reset password',async w=>enter(await api({action:'reset',email:v.email,...w})))})}
async function board(){let h;try{h=(await api({action:'board'})).map((u,i)=>`<div class="rowc" style="animation-delay:${i*.05}s"><span><b>#${i+1}</b> ${esc(u.name)}<br><small>${esc(u.country)}</small></span><b>${u.points}</b></div>`).join('')}catch(x){h=`<p>${esc(x.message)}</p>`}
 modal(`<h2>Global Leaderboard</h2>${h}<button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut()}
async function account(){
 if(!token())return auth('up');
 try{const d=sync(await api({action:'me',token:token()})),u=d.user,h=d.history,r=h.reduce((s,x)=>s+ +x.right,0),n=h.reduce((s,x)=>s+ +x.total,0);
 const badges=[h.length&&'First Experiment',h.some(x=>x.stars==3)&&'Star Scientist',h.length>=10&&'Explorer',u.streak>=7&&'Week Warrior'].filter(Boolean);
 modal(`<div class="ava">${esc(String(u.name)[0])}</div><h2>${esc(u.name)}</h2><p><small>${esc(u.email)}<br>${esc(u.country)} · Age ${esc(u.age)}</small></p>
 <div class="tiles">${[['Points',u.points],['Candies',balance()],['Global rank','#'+d.rank],['Accuracy',(n?Math.round(r*100/n):0)+'%'],['Exams',h.length],['Day streak',u.streak||0]].map(([t,v],i)=>`<div style="--c:${['#ffd6e7','#fff0b8','#d6ebff','#d5f6e6','#e8defc','#ffe0cc'][i]};animation-delay:${i*.08}s"><b>${v}</b><span>${t}</span></div>`).join('')}</div>
 <h3>Badges</h3><p>${badges.map(b=>`<span class="chip">${b}</span>`).join('')||'Finish a challenge to earn your first badge!'}</p>
 <h3>Recent exams</h3>${h.slice(-5).reverse().map(x=>`<div class="rowc"><span>${esc(x.subject)} · level ${x.level} · ${x.right}/${x.total}</span><b>${'★'.repeat(x.stars)+'☆'.repeat(3-x.stars)}</b></div>`).join('')||'<p>No exams yet</p>'}
 <h3>Candy history</h3>${d.ledger.slice(-8).reverse().map(x=>`<div class="rowc"><span>${esc(x.item)}<br><small>${esc(x.type)}</small></span><b style="color:${x.amount<0?'#d93a55':'#21855a'}">${x.amount>0?'+':''}${x.amount}</b></div>`).join('')||'<p>No transactions yet</p>'}
 <button class="btn" id="ed">Edit profile</button> <button class="btn" id="lb">Leaderboard</button> <button class="btn" id="so">Sign out</button>`);
 $('#lb').onclick=board;$('#ed').onclick=()=>ask('Update your lab card!',field('name','text','Full name',u.name)+field('age','number','Age',u.age)+field('country','text','Country',u.country),'Save',async v=>{await api({action:'profile',token:token(),...v});account()});
 $('#cl').onclick=()=>shut();$('#so').onclick=()=>{['ijso-token','ijso-progress','ijso-best','ijso-got','ijso-shop','ijso-bal','ijso-solved','ijso-q'].forEach(k=>localStorage.removeItem(k));location.reload()};
 }catch(x){if(/sign in again|unavailable/i.test(x.message)){localStorage.removeItem('ijso-token');auth('in')}else alert('Could not load your profile. Please try again.')}
}
const _hud=hud;hud=()=>{_hud();const b=document.createElement('button');b.className='btn';b.textContent=token()?'My account':'Sign in';b.onclick=account;$('#hud').prepend(b);[['Daily',()=>play('daily','daily')],['Review',()=>play('review','review')]].forEach(([t,f])=>{const x=document.createElement('button');x.className='btn';x.textContent=t;x.onclick=f;$('#hud').prepend(x)})};
const _exam=exam;let sent=false,lastKey='';
exam=function(l=lv){
 if(!token()&&get('ijso-used')){auth('up');return}
 if(l!==lv){let x;try{x=JSON.parse(get('ijso-bio'+l))}catch(e){}for(const q of BANK[l-1]){const k=x?.k?.[q[4]];if(k){q[2]=k[0];q[3]=k[1]}}}
 _exam(l);
 
 const sub=l>200?'physics':l>100?'chemistry':'biology',a=app.querySelector('a[href^="#problems-"]');if(a){a.href='#problems-'+sub;a.textContent=subjects[sub][0]+' level map'}
 const B=BANK[l-1],Q=ex.o?ex.o.map(k=>B[k]):B;
 const by=q=>`<p class="by"><small>Question prepared by: ${esc(q[5]&&q[5]!='Author not recorded'?q[5]:'Team Agrodut X Team QSCP')}</small></p>`,old_=app.querySelector('p.mid>small'),first=app.querySelector('.opt');
 if(ex.end){if(review)app.querySelectorAll('.q').forEach((e,n)=>{if(Q[n]&&(Q[n][4]||!old_))e.insertAdjacentHTML('beforeend',by(Q[n]))})}
 else if(first&&(Q[ex.i][4]||!old_)){old_?.parentNode.remove();(first.closest('.q')||first.parentNode).insertAdjacentHTML('beforeend',by(Q[ex.i]))}
 const big=app.querySelector('.stars.big');if(big&&!big.firstElementChild)[...big.textContent].forEach((c,n)=>{if(c=='★')setTimeout(()=>tune([784+n*196,1175+n*196],.07),n*450+600)});
 if(big&&!big.firstElementChild)big.innerHTML=[...big.textContent].map((c,n)=>`<span style="animation-delay:${n*.45}s">${c}</span>`).join('');
 const card=first?.closest('.q'),key=l+':'+ex.i;if(card&&!ex.end){card.style.animation='none';if(key!==lastKey&&card.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)card.animate([{opacity:0,transform:'translateX(80px) rotate(2deg)'},{opacity:1,transform:'none'}],{duration:400,easing:'cubic-bezier(.3,1.4,.5,1)'});lastKey=key}
 if(!ex.end){sent=false;const q=Q[ex.i],go=$('#go');if(!go||!q)return;
  if(token()&&q[4]){const r=document.createElement('button');r.className='btn';r.textContent='Report question';r.onclick=()=>ask('What looks wrong?',field('note','text','Describe the problem'),'Send report',async v=>{await api({action:'report',token:token(),qid:q[4],...v});shut()});app.append(r)}
  const old=go.onclick;
  if(ex.a[ex.i]===undefined)go.onclick=()=>{if(ex.sel===undefined)return;if(!q[4])return alert('Questions are still loading. Please wait a moment.');const sel=ex.sel;old();if(token())send({action:'check',qid:q[4],chosen:sel});if(sel==q[2]){navigator.vibrate?.([40,40,60]);earn(q[4])}else tune([330,262,196],.16)};
  return}
 if(sent)return;sent=true;localStorage.setItem('ijso-used','1');
 if(token())send({action:'finish',subject:sub,level:l%100});
};
async function play(action,mode){
 if(!token())return auth('up');
 let list;try{list=await api({action,token:token()})}catch(e){return alert(e.message)}
 let i=0;const next=()=>{const q=list[i];if(!q){modal(`${guide(list.length?'All done. Well played!':'Nothing to practise right now.')}<button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut();api({action:'me',token:token()}).then(d=>{sync(d);hud()});return}
  modal(`<h3>${esc(q.question)}</h3>${['a','b','c','d'].map((k,n)=>`<p><button class="btn pk" data-n="${n}">${esc(q[k])}</button></p>`).join('')}<div id="fb" aria-live="polite"></div><p class="by"><small>Question prepared by: ${esc(q.author||'Team Agrodut X Team QSCP')}</small></p><button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut();
  document.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{document.querySelectorAll('.pk').forEach(x=>x.disabled=true);const ok=+b.dataset.n==q.answer;$('#fb').innerHTML=`<p><b>${ok?'Correct!':'Not quite. Answer: '+esc(q['abcd'[q.answer]])}</b><br>${esc(q.explanation)}</p><button class="btn" id="nx">Next</button>`;$('#nx').onclick=()=>{i++;next()};send({action:'check',qid:q.id,chosen:+b.dataset.n,mode});if(ok){navigator.vibrate?.([40,40,60]);ding();earn(q.id)}else tune([330,262,196],.16)})};next();
}
const _level=level;level=(k,n)=>{_level(k,n);const c=content.find(x=>x.type==k&&+x.level==n),box=$('.empty');if(c&&box){const next=$('#next');box.innerHTML=`<h2>${esc(c.title)}</h2><p style="white-space:pre-line;text-align:left">${esc(c.body)}</p><p><small>Written by: ${esc(c.author)}</small></p>`;if(next)box.append(next)}};
const apply=d=>{content=d.content;topics=d.topics||[];if(location.hash.startsWith('#theory'))setTimeout(theory);rate=(+(d.settings.find(x=>x.key=='candy_per_correct')||{}).value||1)*Math.max(1,...d.events.filter(e=>new Date(e.start)<=new Date()).map(e=>+e.multiplier||1));
 d.settings.forEach(x=>{const k=String(x.key).replace('subject_','');if(k!=x.key&&subjects[k])subjects[k][0]=esc(x.value)});
 const maps={};d.levels.sort((a,b)=>a.level-b.level).forEach(x=>(maps[x.map]=maps[x.map]||[]).push(x));
 for(const m in maps){const s=m.split('-')[1];if(s)TOPICS[s]=maps[m].map(x=>[esc(x.group),[esc(x.name)]]);else if(rooms[m])rooms[m].count=maps[m].length}
 const ev=d.events.find(e=>new Date(e.start)<=new Date());if(ev)setTimeout(()=>{if(!$('.modal')){modal(`<h2>${esc(ev.title)}</h2><p>${esc(ev.message)}</p><button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut()}},2500);const g={};d.questions.forEach(x=>{const i=(x.subject=='physics'?200:x.subject=='chemistry'?100:0)+ +x.level;(g[i]=g[i]||[]).push([esc(x.question),[x.a,x.b,x.c,x.d].map(esc),'ABCD'.indexOf(x.answer),esc(x.explanation),x.id,x.author])});for(const i in g){BANK[i-1]=g[i];sheet[i]=1}if(!$('.opt'))render()};
const cached=read('ijso-data',null);if(cached)apply(cached);
const load=()=>api({action:'public'},!!cached||!location.hash.startsWith('#level')).then(d=>{write('ijso-data',d);apply(d)}).catch(()=>setTimeout(load,8000));load();
addEventListener('online',flush);setTimeout(flush,1000);
if(token())api({action:'me',token:token()},1).then(d=>{sync(d);hud()}).catch(()=>{});
else if(!get('ijso-seen')){localStorage.setItem('ijso-seen','1');setTimeout(()=>auth('up'),1200)}
const _r=render;render=()=>{const h=location.hash;if(h=='#signin'||h=='#signup'){if(!$('#af'))authPage()}else _r()};
addEventListener('hashchange',authPage);authPage();
document.head.insertAdjacentHTML('beforeend',`<style>
.modal #cl{display:none}
.ava{width:76px;height:76px;margin:auto;border-radius:50%;display:grid;place-items:center;font-size:36px;font-weight:800;background:linear-gradient(135deg,#ffb3d1,#cdb8ff,#a9d8ff);animation:bob 3s ease-in-out infinite}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tiles div{background:var(--c);border-radius:18px;padding:12px 4px;animation:pop .5s both}.tiles b{display:block;font-size:1.5em}.tiles span{font-size:.75em}
.chip{display:inline-block;margin:4px;padding:6px 14px;border-radius:99px;background:linear-gradient(135deg,#ffe27a,#ffcfae);font-weight:700;animation:pop .5s both}
.rowc{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;background:#fff;border-radius:16px;padding:10px 14px;margin:6px 0;box-shadow:0 4px 12px #6b46c118;animation:rise .4s both}
.by{margin:14px 0 0;padding-top:10px;border-top:2px dashed #cdb8ff;text-align:center;opacity:.8}
.loading{position:relative;pointer-events:none;opacity:.75}.loading::after{content:"";display:inline-block;width:.9em;height:.9em;margin-left:8px;border:3px solid #6b46c144;border-top-color:#6b46c1;border-radius:50%;animation:sp .7s linear infinite;vertical-align:-2px}
#cw{position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:#f6efffcc;backdrop-filter:blur(4px);text-align:center;font-weight:700;color:#4b2f7a;animation:fade .2s}
.dots i{display:inline-block;width:22px;height:22px;margin:6px;border-radius:50%;background:#ff8fbb;box-shadow:inset -4px -4px #0001;animation:hop .8s ease-in-out infinite}.dots i:nth-child(2){background:#a9d8ff;animation-delay:.15s}.dots i:nth-child(3){background:#b4efd4;animation-delay:.3s}
.btn{transition:transform .2s cubic-bezier(.3,1.8,.5,1),filter .2s}.btn:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.05)}.btn:active{transform:scale(.95)}
.modal>*{animation:pop .4s cubic-bezier(.3,1.5,.5,1)}
.auth,.q,.card{animation:rise .5s both}.card:nth-of-type(2){animation-delay:.1s}.card:nth-of-type(3){animation-delay:.2s}
.auth form>*,.opt,.stats b{animation:rise .45s both}.auth form>:nth-child(2),.opt:nth-of-type(2){animation-delay:.07s}.auth form>:nth-child(3),.opt:nth-of-type(3){animation-delay:.14s}.auth form>:nth-child(n+4),.opt:nth-of-type(n+4){animation-delay:.21s}
.auth{background:linear-gradient(160deg,#fff,#fdf0f8 55%,#eef7ff)}
.guide svg{animation:bob 3s ease-in-out infinite}
.conf{position:fixed;top:-20px;width:12px;height:16px;border-radius:5px;z-index:998;pointer-events:none;animation:drop 1.8s ease-in forwards}
@keyframes hop{50%{transform:translateY(-18px)}}@keyframes fade{from{opacity:0}}@keyframes pop{from{opacity:0;transform:scale(.8)}}@keyframes rise{from{opacity:0;transform:translateY(18px)}}@keyframes bob{50%{transform:translateY(-6px)}}@keyframes drop{to{transform:translateY(105vh) rotate(540deg)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.loading::after,.spin,.dots i{animation:sp 1s linear infinite!important}}</style>`);
const party=()=>{for(let i=0;i<36;i++){const c=document.createElement('i');c.className='conf';c.style.cssText=`left:${Math.random()*100}%;background:${['#ff8fbb','#a9d8ff','#b4efd4','#ffe27a','#cdb8ff'][i%5]};animation-delay:${Math.random()*.4}s`;document.body.append(c);setTimeout(()=>c.remove(),2400)}};
const _ding=ding;ding=()=>{_ding();party()};
const S=(b,c='art')=>`<svg class="${c}" viewBox="0 0 48 48" aria-hidden="true">${b}</svg>`,O='stroke="#4b2f7a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const ART={castle:S(`<g ${O}><path fill="#a9d8ff" d="M8 44V20h8v7h16v-7h8v24z"/><path fill="#ff8fbb" d="M6 20l6-12 6 12zM30 20l6-12 6 12z"/><path fill="#cdb8ff" d="M17 27V16h14v11z"/><path fill="#ffe27a" d="M16 16l8-12 8 12z"/><path fill="#8b5cf6" d="M20 44v-7a4 4 0 018 0v7z"/></g>`),
tulip:S(`<g ${O}><path fill="none" stroke="#35b37e" stroke-width="3" d="M24 26v19"/><path fill="#8be0b4" d="M24 42C12 42 9 34 9 30c9 0 15 5 15 12zM24 40c10 0 14-7 14-11-8 0-14 4-14 11z"/><path fill="#ff6fa8" d="M12 6l7 7 5-10 5 10 7-7v10c0 16-24 16-24 0z"/></g>`),
peak:S(`<g ${O}><circle cx="37" cy="11" r="6" fill="#ffd21f"/><path fill="#cdb8ff" d="M2 43L18 12l16 31z"/><path fill="#ffb3d1" d="M20 43l13-23 13 23z"/><path fill="#fff" d="M12 24l6-12 6 12-4-3-2 4-3-4z"/><path fill="none" d="M18 12V3"/><path fill="#ff5f7e" d="M18 3h9l-3 3 3 3h-9z"/></g>`),
book:S(`<g ${O}><path fill="#4ea8ee" d="M4 10q12-4 20 4 8-8 20-4v28q-12-4-20 4-8-8-20-4z"/><path fill="#fff" d="M8 13q9-1 14 4v20q-6-5-14-4zM40 13q-9-1-14 4v20q6-5 14-4z"/></g>`),
planet:S(`<g ${O}><circle cx="24" cy="24" r="13" fill="#ffb340"/><ellipse cx="24" cy="25" rx="22" ry="7" fill="none" stroke="#8b5cf6" stroke-width="3" transform="rotate(-18 24 24)"/></g>`),
flask:S(`<g ${O}><path fill="#fff" d="M19 5h10v13l11 21q2 5-4 5H12q-6 0-4-5l11-21z"/><path fill="#59e0b0" d="M14 29h20l5 11q1 2-3 2H12q-4 0-3-2z"/><circle cx="21" cy="35" r="3" fill="#fff"/></g>`),
star:S(`<path fill="#ffd21f" ${O} d="M24 4l6 13 14 2-10 10 3 15-13-7-13 7 3-15L4 19l14-2z"/>`),
cloud:S(`<path fill="#fff" stroke="#a9d8ff" stroke-width="2" d="M12 38a9 9 0 012-18 12 12 0 0122-2 10 10 0 01-1 20z"/>`),
lolly:S(`<g ${O}><path stroke-width="3" d="M24 28v18"/><circle cx="24" cy="18" r="15" fill="#ff8fbb"/><path fill="none" stroke="#fff" stroke-width="3" d="M24 18a3 3 0 016 0 7 7 0 01-13 0 10 10 0 0120-1"/></g>`)};
ART.sweet=CANDY.replace('class="candy"','class="art"');
rooms.theory.i=ART.castle;rooms.formula.i=ART.tulip;rooms.problems.i=ART.peak;
rooms.theory.deco=ART.book+ART.planet+ART.star;rooms.formula.deco=ART.flask+ART.tulip+ART.star;rooms.problems.deco=ART.lolly+ART.flask+ART.peak;
document.querySelectorAll('.fx').forEach((e,i)=>e.innerHTML=[ART.cloud,ART.star,ART.sweet,ART.cloud,ART.star,ART.lolly][i%6]);
const ic=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS={'My account':'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0','Sign in':'M10 4h9v16h-9M3 12h11m-4-4l4 4-4 4',Daily:'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 100 8 4 4 0 000-8z',Review:'M4 12a8 8 0 108-8H7m3-3L7 4l3 3',Leaderboard:'M4 20v-7h5v7M9 20V5h6v15M15 20v-10h5v10','Edit profile':'M4 20l4-1L20 7l-3-3L5 16z','Sign out':'M14 4H5v16h9M10 12h11m-4-4l4 4-4 4','Report question':'M5 21V4h13l-3 4 3 4H5'};
const dress_=()=>document.querySelectorAll('button.btn,a.btn').forEach(b=>{const d=ICONS[b.textContent.trim()];if(d&&!b.querySelector('.ic'))b.insertAdjacentHTML('afterbegin',ic(d))});
new MutationObserver(dress_).observe(document.body,{childList:true,subtree:true});
const Z={clap:'<i class="hand l"></i><i class="hand r"></i>',think:'<i class="bub"></i><i class="bub b2"></i><i class="bub b3"></i>',sleep:'<i class="zz">z</i><i class="zz z2">z</i><i class="zz z3">Z</i>'};
const _bones=bones;bones=m=>_bones(m).replace(/<\/div>$/,Z[m=='happy'?'clap':m?'':'think']+'</div>');
let nap;const wake_=()=>{clearTimeout(nap);document.querySelectorAll('.napz').forEach(e=>{e.classList.remove('napz');e.querySelectorAll('.zz').forEach(z=>z.remove())});nap=setTimeout(()=>{const g=document.querySelector('#app .guide>svg,.guide .bones,.guide>svg');if(!g)return;const w=g.closest('.guide');w.classList.add('napz');w.insertAdjacentHTML('afterbegin',Z.sleep)},40000)};
['pointerdown','keydown','scroll','hashchange'].forEach(e=>addEventListener(e,wake_,{passive:true}));wake_();
const fly=()=>{const t=document.querySelector('#hud b')?.getBoundingClientRect();if(!t||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<6;i++){const c=document.createElement('div');c.className='flyc';c.innerHTML=CANDY;document.body.append(c);const x=innerWidth/2+(Math.random()-.5)*160,y=innerHeight/2;
  c.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${x+(Math.random()-.5)*200}px,${y-120}px) scale(1.5) rotate(180deg)`,offset:.4},{transform:`translate(${t.left}px,${t.top}px) scale(.7) rotate(360deg)`}],{duration:1100,delay:i*80,easing:'ease-in-out',fill:'both'}).onfinish=()=>c.remove()}};
document.head.insertAdjacentHTML('beforeend',`<style>.art{width:1.25em;height:1.25em;vertical-align:-.25em;margin:0 3px;filter:drop-shadow(0 3px 3px #6b46c133)}.house i .art{width:1.4em;height:1.4em;animation:bob 3s ease-in-out infinite}.fx .art{width:2em;height:2em}.ic{width:1.1em;height:1.1em;margin-right:6px;vertical-align:-.2em}.btn:hover .ic{animation:wig .5s}
.flyc{position:fixed;left:0;top:0;z-index:1001;pointer-events:none}.flyc svg{width:40px;height:24px}
.bones,.guide{position:relative}.hand,.bub,.zz{position:absolute;pointer-events:none;font-style:normal}.hand{width:18px;height:22px;border-radius:50%;background:#fff4e8;border:2px solid #8a6fb5;bottom:30%;animation:clapl .35s ease-in-out infinite alternate}.hand.l{left:28%}.hand.r{right:28%;animation-name:clapr}
.bub{right:6px;top:30px;width:7px;height:7px;border-radius:50%;background:#cdb8ff;animation:tw 1.5s infinite}.b2{top:16px;right:-4px;width:11px;height:11px;animation-delay:.3s}.b3{top:-4px;right:-14px;width:17px;height:17px;animation-delay:.6s}
.zz{left:70px;top:10px;z-index:2;font-weight:800;color:#8b5cf6;animation:snore 2.4s infinite}.z2{animation-delay:.8s}.z3{animation-delay:1.6s}.napz svg{animation:doze 3s ease-in-out infinite!important}
.stars.big span{display:inline-block;animation:star .9s cubic-bezier(.3,1.5,.5,1) both}
@keyframes wig{30%{transform:rotate(-20deg)}70%{transform:rotate(20deg)}}@keyframes clapl{to{transform:translateX(12px) rotate(25deg)}}@keyframes clapr{to{transform:translateX(-12px) rotate(-25deg)}}@keyframes tw{50%{opacity:.25;transform:scale(.7)}}@keyframes snore{from{opacity:0}30%{opacity:1}to{opacity:0;transform:translate(34px,-40px) scale(1.6)}}@keyframes doze{50%{transform:rotate(7deg) translateY(4px)}}@keyframes star{from{opacity:0;transform:translate(0,-220px) scale(3) rotate(-300deg)}}</style>`);
const tune=(l,step=.12)=>{if(mute||!ac)return;l.forEach((f,i)=>tone(f,i*step,.4,.1))};
const BOX=`<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#4b2f7a" stroke-width="1.8" stroke-linejoin="round"><path fill="#b9783f" d="M5 22h38v21H5z"/><path class="lid" fill="#d99a55" d="M5 22q0-15 19-15t19 15z"/><path fill="#ffd21f" d="M20 7h8v36h-8z"/><circle cx="24" cy="27" r="4" fill="#fff0b8"/></g></svg>`;
const _levels=levels;levels=(key,room,sub)=>{_levels(key,room,sub);
 const map=app.querySelector('.map');if(!map)return;const rowsEl=[...map.querySelectorAll('.row')],done=progress[key]||0;
 const pt=i=>{const r=rowsEl[i],e=r.firstElementChild;return[e.offsetLeft+e.offsetWidth/2,r.offsetTop+r.offsetHeight/2]};
 if(key.startsWith('problems-'))rowsEl.forEach((r,i)=>{const l=i+1;if(l%5)return;
  const b=document.createElement('button'),opened=get('ijso-box-'+key+l);b.className='chest'+(done>=l&&!opened?' ready':'')+(opened?' open':'');b.innerHTML=BOX;b.setAttribute('aria-label','Treasure box, level '+l);r.style.position='relative';r.append(b);
  b.onclick=async()=>{if(!token())return auth('up');if(done<l)return alert('Pass level '+l+' to unlock this treasure box.');
   try{const d=await api({action:'chest',token:token(),map:key,level:l});localStorage.setItem('ijso-box-'+key+l,'1');b.className='chest open';sync(d);hud();tune([523,659,784,1047,1319],.1);fly();alert('Treasure! You won '+d.gain+' candies.')}
   catch(x){if(/already/.test(x.message)){localStorage.setItem('ijso-box-'+key+l,'1');b.className='chest open'}alert(x.message)}}});
 if(!rowsEl.length)return;
 const now_=Math.min(done,rowsEl.length-1),saved=get('ijso-at-'+key),from=saved===null?now_:Math.min(+saved,rowsEl.length-1),w=document.createElement('div');
 w.className='walker';w.innerHTML=dress();map.append(w);localStorage.setItem('ijso-at-'+key,now_);
 const at=([x,y])=>({left:Math.max(0,x-92)+'px',top:(y-48)+'px'});Object.assign(w.style,at(pt(now_)));
 if(from<now_&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const frames=[];
  for(let i=from;i<now_;i++){const a=pt(i),b=pt(i+1);for(let k=0;k<=8;k++){const t=k/8,u=1-t,c=(p,q,r,s)=>u*u*u*p+3*u*u*t*q+3*u*t*t*r+t*t*t*s;frames.push(at([c(a[0],a[0],b[0],b[0]),c(a[1],a[1]+60,b[1]-60,b[1])]))}}
  w.classList.add('walking');w.scrollIntoView({block:'center'});w.animate(frames,{duration:1600*(now_-from),easing:'ease-in-out'}).onfinish=()=>w.classList.remove('walking')}};
document.head.insertAdjacentHTML('beforeend',`<style>.map{position:relative}.walker{position:absolute;width:62px;pointer-events:none;z-index:3}.walker svg{width:100%;height:auto;animation:bob 2.5s ease-in-out infinite}.walking svg{animation:step .35s ease-in-out infinite alternate}
.chest{position:absolute!important;left:auto!important;right:6%;top:50%;transform:translateY(-50%);width:66px;padding:4px;border:0;background:none;cursor:pointer;z-index:2}.chest svg{width:100%;filter:grayscale(.7)}.chest.ready svg,.chest.open svg{filter:none}.chest.ready svg{animation:shake 1.4s ease-in-out infinite}.chest.open .lid{transform:translateY(-8px) rotate(-14deg);transform-origin:8px 20px}
@keyframes step{from{transform:rotate(-9deg)}to{transform:rotate(9deg) translateY(-7px)}}@keyframes shake{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(-10deg) scale(1.08)}80%{transform:rotate(10deg) scale(1.08)}}</style>`);
let installer;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;hud()});
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone,apple=/iphone|ipad/i.test(navigator.userAgent);
const _h2=hud;hud=()=>{_h2();if(standalone||!(installer||apple))return;const b=document.createElement('button');b.className='btn';b.textContent='Install';b.onclick=async()=>{if(!installer)return alert('In Safari, tap Share, then Add to Home Screen.');installer.prompt();await installer.userChoice;installer=null;hud()};$('#hud').prepend(b)};
ICONS.Install='M12 3v12m-5-5l5 5 5-5M5 20h14';
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
document.head.insertAdjacentHTML('beforeend',`<style>#hud{top:0;padding:calc(6px + env(safe-area-inset-top,0px)) 6px 8px;gap:6px;flex-wrap:nowrap;justify-content:safe center;align-items:center;overflow-x:auto;background:#fff5fbf5;backdrop-filter:blur(10px);border-bottom:3px solid #ffd0e3;border-radius:0 0 22px 22px;z-index:20}#hud .btn{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;margin:0;padding:5px 9px;min-width:50px;font-size:.68rem;line-height:1.1;white-space:nowrap;border-radius:16px;box-shadow:0 3px 0 #dc85b0}#hud .ic{margin:0;width:20px;height:20px}#hud b{flex:none;font-size:1rem;padding:2px 9px}</style>`);
try{if(!sessionStorage.getItem('splash')){sessionStorage.setItem('splash','1');
 document.head.insertAdjacentHTML('beforeend',`<style>#splash{position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:linear-gradient(165deg,#d4efff,#eee6ff 45%,#ffe3f1);transition:opacity .5s,transform .5s}#splash svg{width:170px;height:auto;animation:pop .7s cubic-bezier(.3,1.6,.5,1),bob 1.6s .7s ease-in-out infinite}#splash h1{animation:rise .6s .3s both;margin:12px}#splash.go{opacity:0;transform:scale(1.15);pointer-events:none}</style>`);
 document.body.insertAdjacentHTML('beforeend',`<div id="splash">${dress()}<h1>IJSO Candy World</h1><span class="dots"><i></i><i></i><i></i></span></div>`);
 const sp=document.getElementById('splash'),end=()=>{sp.classList.add('go');setTimeout(()=>sp.remove(),600)};sp.onclick=end;setTimeout(end,1700)}}catch(e){}
const SUB={physics:['Physics','#d6ebff','<circle cx="24" cy="24" r="5" fill="#ff8fbb"/><g fill="none" stroke="#4b2f7a" stroke-width="2.5"><ellipse cx="24" cy="24" rx="21" ry="8"/><ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(120 24 24)"/></g>'],
chemistry:['Chemistry','#ffe0ee','<path d="M19 6h10v12l11 20q2 6-4 6H12q-6 0-4-6l11-20z" fill="#fff" stroke="#4b2f7a" stroke-width="2.5"/><path d="M14 30h20l5 9q1 2-3 2H12q-4 0-2-3z" fill="#59e0b0"/><circle cx="22" cy="35" r="3" fill="#fff"/>'],
biology:['Biology','#dbf7e6','<path d="M8 40C6 18 20 6 42 6c0 24-12 38-34 34z" fill="#6fd99b" stroke="#4b2f7a" stroke-width="2.5"/><path d="M8 42L32 16M18 31l-1-9M25 23h9" fill="none" stroke="#4b2f7a" stroke-width="2.5" stroke-linecap="round"/>']};
const pic=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${SUB[k][2]}</svg>`;
async function theory(){const h=location.hash;if(!h.startsWith('#theory'))return;const[,key,...rest]=h.slice(1).split('-'),id=rest.join('-');
 const list=k=>(topics||[]).filter(t=>t.subject==k).sort((a,b)=>a.order-b.order);
 if(!SUB[key]){app.innerHTML=`<a class="btn" href="#home">‹ Home</a><h2 class="tk">Theory Kingdom</h2>${guide('Pick a science, explorer! Which world shall we open today?')}<div class="subs">${Object.keys(SUB).map((k,i)=>`<a href="#theory-${k}" style="--c:${SUB[k][1]};animation-delay:${i*.12}s">${pic(k)}<b>${SUB[k][0]}</b><small>${topics?list(k).length+' topic(s)':'Loading…'}</small></a>`).join('')}</div>`;return}
 const t=(topics||[]).find(x=>x.id==id);
 if(!t){const l=list(key);app.innerHTML=`<a class="btn" href="#theory">‹ Subjects</a><div class="subs one"><div style="--c:${SUB[key][1]}">${pic(key)}<b>${SUB[key][0]}</b></div></div>${!topics?'<p class="tk"><span class="spin"></span>Loading topics…</p>':l.length?l.map((x,i)=>`<a class="topic" href="#theory-${key}-${x.id}" style="animation-delay:${i*.08}s"><i>${i+1}</i><span><b>${esc(x.title)}</b><small>${esc(x.summary)}</small></span></a>`).join(''):guide('This shelf is still empty. New adventures are coming soon!')}`;return}
 app.innerHTML=`<a class="btn" href="#theory-${key}">‹ ${SUB[key][0]}</a> <button class="btn" id="full">Full screen</button><h2 class="tk">${esc(t.title)}</h2><div id="reader"><p class="tk"><span class="spin"></span>Opening your lesson…</p></div><p class="by"><small>Prepared by: ${esc(t.author||'Team Agrodut X Team QSCP')}</small></p>`;
 $('#full').onclick=()=>$('#reader').requestFullscreen?.();
 try{const k='ijso-topic-'+id;let html=read(k,null);try{html=await api({action:'topic',id},1);write(k,html)}catch(e){if(html===null)throw e}
  if(location.hash!==h)return;const box=$('#reader');if(!html){box.innerHTML='<p class="tk">This lesson has no pages yet.</p>';return}
  const f=document.createElement('iframe');f.sandbox='allow-scripts';f.title=t.title;f.srcdoc=/<\w+[\s>]/.test(html)?html:`<body style="font:18px/1.7 system-ui;padding:20px;white-space:pre-wrap;color:#35235a">${esc(html)}`;box.replaceChildren(f)}
 catch(e){const box=$('#reader');if(box)box.innerHTML=`<p class="tk">${esc(e.message)}</p>`}}
const _r3=render;render=()=>{if(location.hash.startsWith('#theory'))theory();else _r3()};addEventListener('hashchange',theory);
document.head.insertAdjacentHTML('beforeend',`<style>.tk{text-align:center}.subs{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin:16px 0}.subs>*{width:170px;padding:20px 12px;border-radius:32px;background:var(--c);border:4px solid #fff;box-shadow:0 10px 26px #6b46c133;text-align:center;text-decoration:none;color:#4b2f7a;animation:pop .5s both;transition:transform .25s}.subs a:hover{transform:translateY(-8px) rotate(-2deg)}.subs svg{width:82px;height:82px;display:block;margin:0 auto 8px;animation:bob 3s ease-in-out infinite}.subs b{display:block;font-size:1.3rem}
.topic{display:flex;gap:14px;align-items:center;max-width:560px;margin:12px auto;padding:14px 18px;border-radius:24px;background:#fff;box-shadow:0 6px 0 #e3d3f7;text-decoration:none;color:#4b2f7a;animation:rise .45s both}.topic i{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;background:linear-gradient(135deg,#ffb3d1,#cdb8ff)}.topic b,.topic small{display:block}
#reader{background:#fff;border-radius:24px;border:4px solid #e3d3f7;overflow:hidden;min-height:200px}#reader iframe{width:100%;height:82vh;border:0;display:block;background:#fff}</style>`);
render();
hud();
})();
