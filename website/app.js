(()=>{
const api=async b=>{const r=await(await fetch(window.API_URL,{method:'POST',body:JSON.stringify(b)})).json();if(!r.ok)throw Error(r.error);return r.data};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=k=>localStorage.getItem(k),token=()=>get('ijso-token');
let bonus=0,content=[],sheet={};
const _bal=balance;balance=()=>token()?bonus-spent():_bal();
const _buy=buy;buy=(id,by)=>{if(!_buy(id,by))return false;if(token()){const t=shop.log[shop.log.length-1];bonus-=t.price;t.price=0;stash();hud();api({action:'buy',token:token(),item:id}).then(sync).catch(async e=>{alert(e.message);sync(await api({action:'me',token:token()}));render()})}return true};
const sync=d=>{bonus=+d.user.candies||0;if(d.ledger){shop.log=d.ledger.filter(x=>x.type=='purchase').map(x=>({id:x.item,price:0}));stash()}const g=JSON.parse(d.user.progress||'{}');for(const k in g)progress[k]=Math.max(progress[k]||0,g[k]);save();return d};
function auth(mode){
 const up=mode!='in',f=(n,t,p)=>`<p><input class="btn" name="${n}" type="${t}" placeholder="${p}" required></p>`;
 modal(`${guide(up?'Well, well, a new scientist! Welcome to IJSO Candy World! Tell me a little about yourself!':'Welcome back, scientist! My bones missed you.')}<form id="af">${up?f('name','text','Full name')+f('age','number','Age')+f('country','text','Country')+'<p><input class="btn" name="parent" type="email" placeholder="Parent email (if under 13)"></p><p><label><input type="checkbox" name="agree" required> I agree to the <a href="privacy.html" target="_blank">Privacy Policy</a></label></p>':''}${f('email','email','Email')}${f('password','password','Password (8+ characters)')}<p><button class="btn">${up?'Create my account':'Sign in'}</button></p><p id="er" aria-live="polite"></p></form><div id="gb"></div>${up?'':'<button class="btn" id="fg">Forgot password</button> '}<button class="btn" id="sw">${up?'I have an account':'New here? Sign up'}</button> <button class="btn" id="sk">Skip for now</button>`);
 $('#sk').onclick=()=>shut();if(!up)$('#fg').onclick=forgot;
 if(window.GOOGLE_CLIENT_ID&&window.google){google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:r=>api({action:'google',credential:r.credential}).then(enter).catch(x=>$('#er').textContent=x.message)});google.accounts.id.renderButton($('#gb'),{text:'continue_with'})}$('#sw').onclick=()=>auth(up?'in':'up');
 $('#af').onsubmit=async e=>{e.preventDefault();$('#er').textContent='Mixing the magic…';try{const v=Object.fromEntries(new FormData(e.target)),r=await api({action:up?'signup':'login',...v});if(!r.verify)return enter(r);ask(r.parent?'Ask your parent for the code I emailed them.':'Check your email for a code!',field('code','text','6-digit code'),'Verify',async w=>enter(await api({action:'verify',email:v.email,...w})))}catch(x){$('#er').textContent=x.message}};
}
function enter(d){localStorage.setItem('ijso-token',d.token);sync(d);shut();render()}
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
 if(!token()&&get('ijso-used')){auth('up');if(!$('.q'))location.hash='home';return}
 if(l!==lv){let x;try{x=JSON.parse(get('ijso-bio'+l))}catch(e){}for(const q of BANK[l-1]){const k=x?.k?.[q[4]];if(k){q[2]=k[0];q[3]=k[1]}}}
 _exam(l);
 app.querySelectorAll('p.mid>small').forEach(e=>e.parentNode.remove());
 const sub=l>200?'physics':l>100?'chemistry':'biology',a=app.querySelector('a[href^="#problems-"]');if(a){a.href='#problems-'+sub;a.textContent=subjects[sub][0]+' level map'}
 const B=BANK[l-1],Q=ex.o?ex.o.map(k=>B[k]):B;
 if(!ex.end){sent=false;const q=Q[ex.i],go=$('#go');if(!go||!q)return;
  if(token()&&q[4]){const r=document.createElement('button');r.className='btn';r.textContent='Report question';r.onclick=()=>ask('What looks wrong?',field('note','text','Describe the problem'),'Send report',async v=>{await api({action:'report',token:token(),qid:q[4],...v});shut()});app.append(r)}
  const old=go.onclick;
  if(ex.a[ex.i]===undefined)go.onclick=async()=>{if(ex.sel===undefined||!q[4])return;go.disabled=true;try{const d=await api({action:'check',token:token(),qid:q[4],chosen:ex.sel});q[2]=d.answer;q[3]=esc(d.explanation);(ex.k=ex.k||{})[q[4]]=[q[2],q[3]];const ok=ex.sel==q[2];old();if(ok)ding()}catch(e){go.disabled=false;alert(e.message)}};
  return}
 if(sent)return;sent=true;localStorage.setItem('ijso-used','1');
 if(token())api({action:'finish',token:token(),subject:sub,level:l%100}).then(sync).catch(e=>alert(e.message));
};
async function play(action,mode){
 if(!token())return auth('up');
 let list;try{list=await api({action,token:token()})}catch(e){return alert(e.message)}
 let i=0;const next=()=>{const q=list[i];if(!q){modal(`${guide(list.length?'All done. Well played!':'Nothing to practise right now.')}<button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut();api({action:'me',token:token()}).then(d=>{sync(d);hud()});return}
  modal(`<h3>${esc(q.question)}</h3><p><small>Question prepared by: ${esc(q.author)}</small></p>${['a','b','c','d'].map((k,n)=>`<p><button class="btn pk" data-n="${n}">${esc(q[k])}</button></p>`).join('')}<div id="fb" aria-live="polite"></div><button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut();
  document.querySelectorAll('.pk').forEach(b=>b.onclick=async()=>{document.querySelectorAll('.pk').forEach(x=>x.disabled=true);const d=await api({action:'check',token:token(),qid:q.id,chosen:+b.dataset.n,mode});$('#fb').innerHTML=`<p><b>${d.answer==b.dataset.n?'Correct!':'Not quite. Answer: '+esc(q['abcd'[d.answer]])}</b><br>${esc(d.explanation)}</p><button class="btn" id="nx">Next</button>`;$('#nx').onclick=()=>{i++;next()}})};next();
}
const _level=level;level=(k,n)=>{_level(k,n);const c=content.find(x=>x.type==k&&+x.level==n),box=$('.empty');if(c&&box){const next=$('#next');box.innerHTML=`<h2>${esc(c.title)}</h2><p style="white-space:pre-line;text-align:left">${esc(c.body)}</p><p><small>Written by: ${esc(c.author)}</small></p>`;if(next)box.append(next)}};
api({action:'public'}).then(d=>{content=d.content;
 d.settings.forEach(x=>{const k=String(x.key).replace('subject_','');if(k!=x.key&&subjects[k])subjects[k][0]=esc(x.value)});
 const maps={};d.levels.sort((a,b)=>a.level-b.level).forEach(x=>(maps[x.map]=maps[x.map]||[]).push(x));
 for(const m in maps){const s=m.split('-')[1];if(s)TOPICS[s]=maps[m].map(x=>[esc(x.group),[esc(x.name)]]);else if(rooms[m])rooms[m].count=maps[m].length}
 const ev=d.events.find(e=>new Date(e.start)<=new Date());if(ev)setTimeout(()=>{if(!$('.modal')){modal(`<h2>${esc(ev.title)}</h2><p>${esc(ev.message)}</p><button class="btn" id="cl">Close</button>`);$('#cl').onclick=()=>shut()}},2500);const g={};d.questions.forEach(x=>{const i=(x.subject=='physics'?200:x.subject=='chemistry'?100:0)+ +x.level;(g[i]=g[i]||[]).push([`${esc(x.question)}<br><small>Question prepared by: ${esc(x.author)}</small>`,[x.a,x.b,x.c,x.d].map(esc),-1,'',x.id])});for(const i in g){BANK[i-1]=g[i];sheet[i]=1}render()}).catch(()=>{});
if(token())api({action:'me',token:token()}).then(d=>{sync(d);hud()}).catch(()=>{});
else if(!get('ijso-seen')){localStorage.setItem('ijso-seen','1');setTimeout(()=>auth('up'),1200)}
hud();
})();
