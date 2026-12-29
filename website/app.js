(()=>{
let tapped,tapAt=0,waits=0,timer;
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
const _buy=buy;buy=(id,by)=>{if(!_buy(id,by))return false;if(token()){const t=shop.log[shop.log.length-1];bonus-=t.price;t.price=0;stash();hud();api({action:'buy',token:token(),item:id}).then(sync).catch(async e=>{alert(e.message);sync(await api({action:'me',token:token()}));render()})}return true};
const sync=d=>{bonus=+d.user.candies||0;if(d.ledger){shop.log=d.ledger.filter(x=>x.type=='purchase').map(x=>({id:x.item,price:0}));stash()}const g=JSON.parse(d.user.progress||'{}');for(const k in g)progress[k]=Math.max(progress[k]||0,g[k]);save();return d};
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
async function board(){let h;try{h=(await api({action:'board'})).map((u,i)=>`<p>#${i+1} <b>${esc(u.name)}</b> · ${esc(u.country)} · ${u.points}</p>`).join('')}catch(x){h=`<p>${esc(x.message)}</p>`}
 modal(`<h2>Global Leaderboard</h2>${h}<button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut()}
async function account(){
 if(!token())return auth('up');
 try{const d=sync(await api({action:'me',token:token()})),u=d.user,h=d.history,r=h.reduce((s,x)=>s+ +x.right,0),n=h.reduce((s,x)=>s+ +x.total,0);
 modal(`<h2>${esc(u.name)}</h2><p>${esc(u.email)} · ${esc(u.country)} · Age ${esc(u.age)}</p><p><b>Points:</b> ${u.points} · <b>Candies:</b> ${balance()} · <b>Global rank:</b> #${d.rank}</p><p><b>Accuracy:</b> ${n?Math.round(r*100/n):0}% · <b>Exams:</b> ${h.length}</p>${h.slice(-5).reverse().map(x=>`<p><small>${esc(x.subject)} level ${x.level}: ${x.right}/${x.total}, ${'★'.repeat(x.stars)}</small></p>`).join('')}<p><b>Streak:</b> ${u.streak||0} days · <b>Badges:</b> ${[h.length&&'First Experiment',h.some(x=>x.stars==3)&&'Star Scientist',h.length>=10&&'Explorer',u.streak>=7&&'Week Warrior'].filter(Boolean).join(', ')||'None yet'}</p><h3>Candy history</h3>${d.ledger.slice(-10).reverse().map(x=>`<p><small>${esc(x.type)}: ${esc(x.item)} (${x.amount})</small></p>`).join('')||'<p>No transactions yet</p>'}<button class="btn" id="ed">Edit profile</button> <button class="btn" id="lb">Leaderboard</button> <button class="btn" id="so">Sign out</button> <button class="btn" id="cl">Close</button>`);
 $('#lb').onclick=board;$('#ed').onclick=()=>ask('Update your lab card!',field('name','text','Full name',u.name)+field('age','number','Age',u.age)+field('country','text','Country',u.country),'Save',async v=>{await api({action:'profile',token:token(),...v});account()});
 $('#cl').onclick=()=>shut();$('#so').onclick=()=>{['ijso-token','ijso-progress','ijso-best','ijso-got','ijso-shop'].forEach(k=>localStorage.removeItem(k));location.reload()};
 }catch(x){localStorage.removeItem('ijso-token');auth('in')}
}
const _hud=hud;hud=()=>{_hud();const b=document.createElement('button');b.className='btn';b.textContent=token()?'My account':'Sign in';b.onclick=account;$('#hud').prepend(b);[['Daily',()=>play('daily','daily')],['Review',()=>play('review','review')]].forEach(([t,f])=>{const x=document.createElement('button');x.className='btn';x.textContent=t;x.onclick=f;$('#hud').prepend(x)})};
const _exam=exam;let sent=false;
exam=function(l=lv){
 if(!token()&&get('ijso-used')){auth('up');return}
 if(l!==lv){let x;try{x=JSON.parse(get('ijso-bio'+l))}catch(e){}for(const q of BANK[l-1]){const k=x?.k?.[q[4]];if(k){q[2]=k[0];q[3]=k[1]}}}
 _exam(l);
 
 const sub=l>200?'physics':l>100?'chemistry':'biology',a=app.querySelector('a[href^="#problems-"]');if(a){a.href='#problems-'+sub;a.textContent=subjects[sub][0]+' level map'}
 const B=BANK[l-1],Q=ex.o?ex.o.map(k=>B[k]):B;
 const by=q=>`<p class="by"><small>Question prepared by: ${esc(q[5]&&q[5]!='Author not recorded'?q[5]:'Team Agrodut X Team QSCP')}</small></p>`,old_=app.querySelector('p.mid>small'),first=app.querySelector('.opt');
 if(ex.end){if(review)app.querySelectorAll('.q').forEach((e,n)=>{if(Q[n]&&(Q[n][4]||!old_))e.insertAdjacentHTML('beforeend',by(Q[n]))})}
 else if(first&&(Q[ex.i][4]||!old_)){old_?.parentNode.remove();(first.closest('.q')||first.parentNode).insertAdjacentHTML('beforeend',by(Q[ex.i]))}
 if(!ex.end){sent=false;const q=Q[ex.i],go=$('#go');if(!go||!q)return;
  if(token()&&q[4]){const r=document.createElement('button');r.className='btn';r.textContent='Report question';r.onclick=()=>ask('What looks wrong?',field('note','text','Describe the problem'),'Send report',async v=>{await api({action:'report',token:token(),qid:q[4],...v});shut()});app.append(r)}
  const old=go.onclick;
  if(ex.a[ex.i]===undefined)go.onclick=async()=>{if(ex.sel===undefined)return;if(!q[4])return alert('Questions are still loading. Please wait a moment and try again.');const label=go.innerHTML;busy(go,'Submitting…');app.querySelectorAll('.opt').forEach(o=>o.disabled=true);try{const d=await api({action:'check',token:token(),qid:q[4],chosen:ex.sel});q[2]=d.answer;q[3]=esc(d.explanation);(ex.k=ex.k||{})[q[4]]=[q[2],q[3]];const ok=ex.sel==q[2];old();if(ok)ding()}catch(e){go.disabled=false;go.innerHTML=label;app.querySelectorAll('.opt').forEach(o=>o.disabled=false);alert(e.message)}};
  return}
 if(sent)return;sent=true;localStorage.setItem('ijso-used','1');
 if(token())api({action:'finish',token:token(),subject:sub,level:l%100}).then(sync).catch(e=>alert(e.message));
};
async function play(action,mode){
 if(!token())return auth('up');
 let list;try{list=await api({action,token:token()})}catch(e){return alert(e.message)}
 let i=0;const next=()=>{const q=list[i];if(!q){modal(`${guide(list.length?'All done. Well played!':'Nothing to practise right now.')}<button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut();api({action:'me',token:token()}).then(d=>{sync(d);hud()});return}
  modal(`<h3>${esc(q.question)}</h3>${['a','b','c','d'].map((k,n)=>`<p><button class="btn pk" data-n="${n}">${esc(q[k])}</button></p>`).join('')}<div id="fb" aria-live="polite"></div><p class="by"><small>Question prepared by: ${esc(q.author||'Team Agrodut X Team QSCP')}</small></p><button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut();
  document.querySelectorAll('.pk').forEach(b=>b.onclick=async()=>{document.querySelectorAll('.pk').forEach(x=>x.disabled=true);$('#fb').innerHTML='<p><span class="spin"></span>Submitting…</p>';const d=await api({action:'check',token:token(),qid:q.id,chosen:+b.dataset.n,mode});$('#fb').innerHTML=`<p><b>${d.answer==b.dataset.n?'Correct!':'Not quite. Answer: '+esc(q['abcd'[d.answer]])}</b><br>${esc(d.explanation)}</p><button class="btn" id="nx">Next</button>`;$('#nx').onclick=()=>{i++;next()}})};next();
}
const _level=level;level=(k,n)=>{_level(k,n);const c=content.find(x=>x.type==k&&+x.level==n),box=$('.empty');if(c&&box){const next=$('#next');box.innerHTML=`<h2>${esc(c.title)}</h2><p style="white-space:pre-line;text-align:left">${esc(c.body)}</p><p><small>Written by: ${esc(c.author)}</small></p>`;if(next)box.append(next)}};
api({action:'public'},1).then(d=>{content=d.content;
 d.settings.forEach(x=>{const k=String(x.key).replace('subject_','');if(k!=x.key&&subjects[k])subjects[k][0]=esc(x.value)});
 const maps={};d.levels.sort((a,b)=>a.level-b.level).forEach(x=>(maps[x.map]=maps[x.map]||[]).push(x));
 for(const m in maps){const s=m.split('-')[1];if(s)TOPICS[s]=maps[m].map(x=>[esc(x.group),[esc(x.name)]]);else if(rooms[m])rooms[m].count=maps[m].length}
 const ev=d.events.find(e=>new Date(e.start)<=new Date());if(ev)setTimeout(()=>{if(!$('.modal')){modal(`<h2>${esc(ev.title)}</h2><p>${esc(ev.message)}</p><button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut()}},2500);const g={};d.questions.forEach(x=>{const i=(x.subject=='physics'?200:x.subject=='chemistry'?100:0)+ +x.level;(g[i]=g[i]||[]).push([esc(x.question),[x.a,x.b,x.c,x.d].map(esc),-1,'',x.id,x.author])});for(const i in g){BANK[i-1]=g[i];sheet[i]=1}render()}).catch(()=>{});
if(token())api({action:'me',token:token()},1).then(d=>{sync(d);hud()}).catch(()=>{});
else if(!get('ijso-seen')){localStorage.setItem('ijso-seen','1');setTimeout(()=>auth('up'),1200)}
const _r=render;render=()=>{const h=location.hash;if(h=='#signin'||h=='#signup'){if(!$('#af'))authPage()}else _r()};
addEventListener('hashchange',authPage);authPage();
document.head.insertAdjacentHTML('beforeend',`<style>
.modal #cl{display:none}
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
hud();
})();
