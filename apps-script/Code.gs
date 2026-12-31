// Press Run: START_HERE creates the sheets, the admin and the starter questions.
function START_HERE(){typeof seed=='function'?seed():setup();console.log('Done. Now deploy a New version.')}
const T={Students:'id,name,email,age,country,salt,hash,status,candies,progress,points,created,lastDay,streak,parent',Settings:'id,key,value',Questions:'id,subject,chapter,level,question,a,b,c,d,answer,explanation,author,status',Content:'id,type,level,title,body,author,status',Results:'id,studentId,subject,level,right,total,stars,date',Admins:'id,email,role,salt,hash,perms',Levels:'id,map,level,name,group,status',Events:'id,title,message,multiplier,start,end,status',Reports:'id,studentId,questionId,note,date,status',Attempts:'id,studentId,questionId,chosen,correct,mode,date',Logs:'id,admin,action,detail,date'};
T.Candy='id,studentId,type,item,amount,balance,date';
T.Topics='id,subject,title,summary,author,order,status';T.TopicParts='id,topicId,part,data';
const PRICES={"pink": 8, "blue": 8, "purple": 10, "green": 10, "royal": 20, "fest": 18, "round": 3, "pinkg": 5, "purpg": 5, "big": 9, "sneak": 4, "pinks": 4, "blues": 6, "gold": 15, "tiny": 6, "grad": 12, "party": 7, "pack": 7, "bow": 4, "badge": 5, "gown": 22, "wiz": 15, "beret": 5, "wizh": 9};
const candy_=(u,type,item,amount)=>add('Candy',{id:uid(),studentId:u.id,type:type,item:item,amount:amount,balance:+u.candies,date:now()});
const ROLES={super:['Students','Questions','Content','Results','Admins','Logs','Settings','Levels','Events','Reports','Candy','Topics','mail'],question:['Questions','Content','Topics','Levels','Reports'],student:['Students','Results','Candy'],email:['mail']};
const ss=()=>SpreadsheetApp.getActive(), now=()=>new Date().toISOString(), uid=()=>Utilities.getUuid();
function setup(){for(const n in T){const s=ss().getSheetByName(n)||ss().insertSheet(n);const h=T[n].split(',');s.getRange(1,1,1,h.length).setValues([h])}
 try{if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()=='archive'))ScriptApp.newTrigger('archive').timeBased().everyWeeks(1).create();}catch(e){console.log(e.message)}
 const p=PropertiesService.getScriptProperties(),e=p.getProperty('ADMIN_EMAIL')||'admin@ijsocandy.local',w=p.getProperty('ADMIN_PASSWORD')||'Ijso-dcb8c9f685';
 if(!e||!w)throw Error('Set ADMIN_EMAIL and ADMIN_PASSWORD first');
 if(!rows('Admins').length){const salt=uid();add('Admins',{id:uid(),email:e.toLowerCase(),role:'super',salt:salt,hash:hash(w,salt)})}}
function archive(){const L=LockService.getScriptLock();L.waitLock(30000);try{const s=ss().getSheetByName('Attempts'),all=rows('Attempts'),keep={};
 all.forEach(x=>{keep[x.studentId+x.questionId]=x._r;if(+x.correct)keep['c'+x.studentId+x.questionId]=x._r});
 const need=new Set(Object.values(keep)),old=all.filter(x=>!need.has(x._r)&&Date.now()-new Date(x.date)>30*864e5);if(!old.length)return;
 const t=ss().getSheetByName('AttemptsArchive')||ss().insertSheet('AttemptsArchive');if(!t.getLastRow())t.appendRow(T.Attempts.split(','));
 t.getRange(t.getLastRow()+1,1,old.length,T.Attempts.split(',').length).setValues(old.map(x=>line('Attempts',x)));
 const gone=new Set(old.map(x=>x._r)),rest=all.filter(x=>!gone.has(x._r)).map(x=>line('Attempts',x)),w=T.Attempts.split(',').length;
 s.getRange(2,1,s.getLastRow()-1,w).clearContent();if(rest.length)s.getRange(2,1,rest.length,w).setValues(rest)}finally{L.releaseLock()}}
function rows(n){const v=ss().getSheetByName(n).getDataRange().getValues(),h=v.shift();return v.map((r,i)=>{const o={_r:i+2};h.forEach((k,j)=>o[k]=r[j]);return o})}
const safe=v=>typeof v=='string'&&/^[=+\-@]/.test(v)?"'"+v:v;
const line=(n,o)=>T[n].split(',').map(k=>safe(o[k]===undefined?'':o[k]));
function add(n,o){ss().getSheetByName(n).appendRow(line(n,o))}
function put(n,o){ss().getSheetByName(n).getRange(o._r,1,1,T[n].split(',').length).setValues([line(n,o)])}
function hash(p,s){let h=p+s;for(let i=0;i<1000;i++)h=Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,h+s));return h}
function secret(){const p=PropertiesService.getScriptProperties();let s=p.getProperty('SECRET');if(!s){s=uid()+uid();p.setProperty('SECRET',s)}return s}
const sign=b=>Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(b,secret()));
function session(o){const b=Utilities.base64EncodeWebSafe(JSON.stringify(Object.assign({exp:Date.now()+(o.kind=='a'?1:30)*864e5},o)));return b+'.'+sign(b)}
function who(t,kind){const p=String(t).split('.');if(p[1]&&p[1]===sign(p[0])){const s=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString());if(s.kind==kind&&s.exp>Date.now())return s}throw Error('Please sign in again')}
function limit(k){const c=CacheService.getScriptCache(),n=+c.get('l'+k)||0;if(n>5)throw Error('Too many attempts. Wait 10 minutes.');c.put('l'+k,String(n+1),600)}
const pub=u=>{const o=Object.assign({},u);delete o.salt;delete o.hash;return o};
const relays=()=>rows('Settings').filter(x=>x.key=='relay').map(x=>String(x.value).split('|'));
const relayCall=(r,o)=>JSON.parse(UrlFetchApp.fetch(r[0],{method:'post',contentType:'text/plain',payload:JSON.stringify(Object.assign({secret:r[1]},o)),muteHttpExceptions:true}).getContentText());
function mail(to,sub,body){const text=body+'\n\nThank You from IJSO Candy World\nPowered by Agrodut';
 if(MailApp.getRemainingDailyQuota()>0)return MailApp.sendEmail({to:to,subject:sub,name:'IJSO Candy World',body:text});
 const html=text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>');
 for(const r of relays()){try{if(relayCall(r,{action:'send',to:to,subject:sub,html:html,name:'IJSO Candy World'}).ok)return}catch(e){}}
 throw Error('Daily email limit reached on all accounts')}
const READS=['public','topic','list','stats','quota','board','me','daily','review'];
function doPost(e){const L=LockService.getScriptLock();try{const q=JSON.parse(e.postData.contents);if(!READS.includes(q.action))L.waitLock(20000);return out({ok:true,data:run(q)})}catch(x){return out({ok:false,error:x.message})}finally{L.releaseLock()}}
const out=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function run(q){const a=q.action;
 if(a=='public'){const pubd=n=>rows(n).filter(x=>x.status=='published');return{topics:pubd('Topics'),levels:pubd('Levels'),events:pubd('Events').filter(e=>new Date(e.end)>=new Date()),settings:rows('Settings').filter(x=>x.key!='relay'),questions:pubd('Questions').map(x=>({id:x.id,subject:x.subject,level:x.level,answer:x.answer,explanation:x.explanation,question:x.question,a:x.a,b:x.b,c:x.c,d:x.d,author:x.author})),content:pubd('Content')}}
 const enter=u=>({token:session({kind:'s',id:u.id}),user:pub(u)});
 const fresh=(email,name,pw)=>{const salt=uid(),u={id:uid(),name:name,email:email,salt:salt,hash:hash(pw,salt),status:'active',candies:0,parent:'',progress:'{}',points:0,created:now(),streak:0};add('Students',u);return u};
 const sendCode=u=>{limit('v'+u.email);const code=String(parseInt(uid().slice(0,8),16)%900000+100000);CacheService.getScriptCache().put('v'+u.email,code,600);mail(u.parent||u.email,u.parent?'Parental consent for IJSO Candy World':'Verify your email',(u.parent?'Your child '+u.name+' wants to join. Share this code only if you agree: ':'Your code: ')+code);return{verify:true,parent:!!u.parent}};
 if(a=='verify'){const email=String(q.email).trim().toLowerCase();limit('t'+email);const u=rows('Students').find(x=>x.email==email);if(!u||u.status!='unverified'||CacheService.getScriptCache().get('v'+email)!==String(q.code).trim())throw Error('Wrong or expired code');u.status='active';put('Students',u);mail(email,'Welcome to IJSO Candy World','Professor Bones welcomes you, '+u.name+'!');return enter(u)}
 if(a=='google'){const t=JSON.parse(UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(q.credential)).getContentText());
  if(t.aud!==PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID')||String(t.email_verified)!='true')throw Error('Google sign in failed');
  const email=t.email.toLowerCase(),u=rows('Students').find(x=>x.email==email);if(!u)throw Error('Please sign up with the form first');if(u.status!='active')throw Error('Account suspended');return enter(u)}
 if(a=='forgot'){const email=String(q.email).trim().toLowerCase();limit('f'+email);
  if(rows('Students').some(u=>u.email==email)){const code=String(parseInt(uid().slice(0,8),16)%900000+100000);CacheService.getScriptCache().put('c'+email,code,600);mail(email,'Your password reset code','Code: '+code+' (valid for 10 minutes)')}return 1}
 if(a=='reset'){const email=String(q.email).trim().toLowerCase();limit('r'+email);const c=CacheService.getScriptCache(),u=rows('Students').find(x=>x.email==email);
  if(!u||!q.code||c.get('c'+email)!==String(q.code).trim()||String(q.password).length<8)throw Error('Wrong code or password too short');
  if(u.status=='unverified')throw Error('Verify your account first');u.salt=uid();u.hash=hash(q.password,u.salt);put('Students',u);c.remove('c'+email);return enter(u)}
 if(a=='board'){if(!rows('Settings').some(x=>x.key=='leaderboard'&&x.value=='published'))throw Error('The leaderboard is not published yet');
  return rows('Students').filter(u=>u.status=='active').sort((x,y)=>y.points-x.points).slice(0,20).map(u=>({name:u.name,country:u.country,points:u.points}))}
 if(a=='profile'){const id=who(q.token,'s').id,u=rows('Students').find(x=>x.id==id);if(!u||!String(q.name).trim())throw Error('Name is required');u.name=q.name;u.age=q.age;u.country=q.country;put('Students',u);return{user:pub(u)}}
 if(a=='topic'){if(!rows('Topics').some(x=>x.id==q.id&&x.status=='published'))throw Error('Topic not available');return rows('TopicParts').filter(x=>x.topicId==q.id).sort((x,y)=>x.part-y.part).map(x=>String(x.data).slice(1)).join('')}
 if(a=='signup'){const email=String(q.email).trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email)||!q.name||String(q.password).length<8)throw Error('Enter a name, valid email and 8+ character password');
  if(rows('Students').some(u=>u.email==email))throw Error('This email is already registered');
  const age=+q.age,parent=age<13?String(q.parent||'').trim().toLowerCase():'';if(!q.agree||!(age>3))throw Error('Please accept the Privacy Policy and enter your age');if(age<13&&(!/^\S+@\S+\.\S+$/.test(parent)||parent==email))throw Error('A parent email is required under 13');
  const salt=uid(),u={id:uid(),name:q.name,email:email,age:q.age,country:q.country,salt:salt,hash:hash(q.password,salt),status:'unverified',parent:parent,candies:0,progress:'{}',points:0,created:now()};
  add('Students',u);return sendCode(u)}
 if(a=='login'||a=='adminLogin'){const email=String(q.email).trim().toLowerCase();limit(email);const adm=a=='adminLogin';
  const u=rows(adm?'Admins':'Students').find(x=>x.email==email);
  if(!u)throw Error('No account found with this email');if(hash(q.password,u.salt)!=u.hash)throw Error('Wrong password. Use Forgot password if needed.');if(u.status=='suspended')throw Error('This account is suspended');
  CacheService.getScriptCache().remove('l'+email);if(u.status=='unverified')return sendCode(u);
  return{token:session({kind:adm?'a':'s',id:u.id}),user:pub(u),tabs:adm?(u.perms&&u.role!='super'?String(u.perms).split(',').map(x=>x.trim()):ROLES[u.role]):null}}
 const live=()=>rows('Questions').filter(x=>x.status=='published');
 const today=()=>now().slice(0,10),daily=()=>live().map(x=>[Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5,x.id+today())),x]).sort((x,y)=>x[0]<y[0]?-1:1).slice(0,5).map(x=>x[1]);
 const view=x=>({id:x.id,question:x.question,a:x.a,b:x.b,c:x.c,d:x.d,author:x.author,answer:'ABCD'.indexOf(x.answer),explanation:x.explanation});
 const set=k=>+(rows('Settings').find(x=>x.key==k)||{}).value;
 const boost=()=>Math.max(1,...rows('Events').filter(e=>e.status=='published'&&new Date(e.start)<=new Date()&&new Date(e.end)>=new Date()).map(e=>+e.multiplier||1));
 const student=()=>{const id=who(q.token,'s').id,u=rows('Students').find(x=>x.id==id);if(!u||u.status!='active')throw Error('Account unavailable');return u};
 if(a=='daily')return daily().map(view);
 if(a=='check'){const x=live().find(y=>y.id==q.qid),c=Math.floor(q.chosen);if(!x||!(c>=0&&c<4))throw Error('Question unavailable');
  if(q.token){const u=student(),mine=rows('Attempts').filter(y=>y.studentId==u.id),ok='ABCD'[c]==x.answer;
   if(ok&&!mine.some(y=>y.questionId==x.id))u.points=+u.points+10;
   if(ok&&!mine.some(y=>y.questionId==x.id&&+y.correct)){const n=(set('candy_per_correct')||1)*boost();u.candies=+u.candies+n;candy_(u,'earned','Correct answer',n)}
   add('Attempts',{id:uid(),studentId:u.id,questionId:x.id,chosen:c,correct:ok?1:0,mode:q.mode,date:now()});
   const d=daily().map(y=>y.id),done=new Set(mine.concat({questionId:x.id,mode:q.mode,date:now()}).filter(y=>y.mode=='daily'&&new Date(y.date).toISOString().slice(0,10)==today()).map(y=>y.questionId)),before=mine.some(y=>y.mode=='daily'&&y.questionId==x.id&&new Date(y.date).toISOString().slice(0,10)==today());
   if(q.mode=='daily'&&!before&&d.every(y=>done.has(y))){const n=(set('daily_bonus')||5)*boost();u.candies=+u.candies+n;candy_(u,'earned','Daily challenge',n)}
   put('Students',u)}
  return{answer:'ABCD'.indexOf(x.answer),explanation:x.explanation}}
 if(a=='buy'){const u=student(),price=PRICES[q.item];if(price===undefined||rows('Candy').some(x=>x.studentId==u.id&&x.type=='purchase'&&x.item==q.item))throw Error('Item unavailable');if(+u.candies<price)throw Error('Not enough candies');u.candies=+u.candies-price;put('Students',u);candy_(u,'purchase',q.item,-price);return{user:pub(u)}}
 if(a=='chest'){const u=student(),m=String(q.map),l=Math.floor(q.level),item=m+' level '+l;
  if(!/^problems-(physics|chemistry|biology)$/.test(m)||l<5||l%5||(JSON.parse(u.progress||'{}')[m]||0)<l)throw Error('Pass this level first');
  if(rows('Candy').some(x=>x.studentId==u.id&&x.type=='chest'&&x.item==item))throw Error('You already opened this box');
  const n=(set('chest_bonus')||10)*boost();u.candies=+u.candies+n;put('Students',u);candy_(u,'chest',item,n);return{user:pub(u),gain:n}}
 if(a=='report'){const u=student();limit('p'+u.id);add('Reports',{id:uid(),studentId:u.id,questionId:q.qid,note:String(q.note).slice(0,500),date:now(),status:'open'});return 1}
 if(a=='review'){const u=student(),last={};rows('Attempts').filter(x=>x.studentId==u.id).forEach(x=>last[x.questionId]=x);
  return live().filter(x=>last[x.id]&&!+last[x.id].correct&&Date.now()-new Date(last[x.id].date)>2*864e5).slice(0,10).map(view)}
 if(a=='me'||a=='finish'){const u=student(),id=u.id;
  if(a=='finish'){const set_=live().filter(x=>x.subject==q.subject&&+x.level==+q.level),last={};rows('Attempts').filter(x=>x.studentId==id).forEach(x=>last[x.questionId]=x);
   const n=set_.length;if(!n||!set_.every(x=>last[x.id]))throw Error('Answer every question first');
   const r=set_.filter(x=>+last[x.id].correct).length,p=r*100/n,st=p<10?0:p<33?1:p<60?2:3;
   add('Results',{id:uid(),studentId:id,subject:q.subject,level:q.level,right:r,total:n,stars:st,date:now()});
   const g=JSON.parse(u.progress||'{}');if(st){const k='problems-'+q.subject;g[k]=Math.max(g[k]||0,q.level)}u.progress=JSON.stringify(g);
   const day=d=>Utilities.formatDate(d,'UTC','yyyy-MM-dd'),last_=u.lastDay instanceof Date?Utilities.formatDate(u.lastDay,ss().getSpreadsheetTimeZone(),'yyyy-MM-dd'):u.lastDay;
   if(last_!=today()){u.streak=last_==day(new Date(Date.now()-864e5))?+u.streak+1:1;u.lastDay=today()}put('Students',u)}
  return{user:pub(u),solved:rows('Attempts').filter(x=>x.studentId==id&&+x.correct).map(x=>x.questionId),ledger:rows('Candy').filter(x=>x.studentId==id),history:rows('Results').filter(x=>x.studentId==id),rank:1+rows('Students').filter(x=>+x.points>+u.points).length}}
 const me=rows('Admins').find(x=>x.id==who(q.token,'a').id);if(!me)throw Error('Access revoked');
 const need=n=>{if(!(me.perms&&me.role!='super'?String(me.perms).split(',').map(x=>x.trim()):ROLES[me.role]||[]).includes(n)||(n=='Admins'&&me.role!='super'))throw Error('Permission denied')};
 const log=d=>add('Logs',{id:uid(),admin:me.email,action:a,detail:d,date:now()});
 if(a=='stats'){const s=rows('Students'),r=rows('Results'),acc=l=>{const n=l.reduce((t,x)=>t+ +x.total,0);return n?Math.round(l.reduce((t,x)=>t+ +x.right,0)*100/n)+'%':'-'};
  return{Students:s.length,Active:s.filter(x=>x.status=='active').length,Questions:rows('Questions').length,Examinations:r.length,'Average accuracy':acc(r),week:[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5).toISOString().slice(0,10);return[d.slice(5),s.filter(x=>x.created&&new Date(x.created).toISOString().slice(0,10)==d).length]}),'Biology accuracy':acc(r.filter(x=>x.subject=='biology')),'Chemistry accuracy':acc(r.filter(x=>x.subject=='chemistry'))}}
 const dropParts=id=>rows('TopicParts').filter(x=>x.topicId==id).reverse().forEach(x=>ss().getSheetByName('TopicParts').deleteRow(x._r));
 if(a=='topicSave'){need('Topics');const d=q.row,old=rows('Topics').find(x=>x.id==d.id),o=Object.assign({},old,d,{id:old?old.id:uid()});
  if(!/^(physics|chemistry|biology)$/.test(o.subject)||!String(o.title).trim())throw Error('Subject and title are required');
  old?put('Topics',o):add('Topics',o);if(q.html){dropParts(o.id);for(let i=0;i*40000<q.html.length;i++)add('TopicParts',{id:uid(),topicId:o.id,part:i,data:'~'+q.html.slice(i*40000,(i+1)*40000)})}log('Topic '+o.title);return 1}
 if(a=='list'){need(q.sheet);return rows(q.sheet).map(pub)}
 if(a=='save'){need(q.sheet);if(['Logs','Results','Attempts','Candy'].includes(q.sheet))throw Error('Read only');
  const d=q.row,old=rows(q.sheet).find(x=>x.id==d.id),o=Object.assign({},old,d,{id:old?old.id:uid(),salt:old&&old.salt,hash:old&&old.hash});
  
  if(q.sheet=='Admins'&&d.password){o.salt=uid();o.hash=hash(d.password,o.salt)}
  old?put(q.sheet,o):add(q.sheet,o);if(q.sheet=='Students'&&old&&+o.candies!=+old.candies)candy_(o,'admin','Changed by '+me.email,+o.candies-+old.candies);log(q.sheet+' '+o.id);return 1}
 if(a=='remove'){need(q.sheet);if(q.sheet=='Logs'||q.id==me.id)throw Error('Not allowed');const o=rows(q.sheet).find(x=>x.id==q.id);if(o)ss().getSheetByName(q.sheet).deleteRow(o._r);if(q.sheet=='Topics')rows('TopicParts').filter(x=>x.topicId==q.id).reverse().forEach(x=>ss().getSheetByName('TopicParts').deleteRow(x._r));log(q.sheet+' '+q.id);return 1}
 if(a=='bulk'){need('Questions');const norm=v=>String(v).toLowerCase().replace(/\s+/g,' ').trim(),key=x=>norm(x.question)+'|'+[x.a,x.b,x.c,x.d].map(norm).sort().join('|');
  const have=new Set(rows('Questions').map(key)),v=[],skipped=[];
  q.list.forEach((x,i)=>{if(!x.question||!x.a||!x.b||!x.c||!x.d||!/^[ABCD]$/.test(x.answer))throw Error('Invalid question number '+(i+1));const k=key(x);if(have.has(k))return skipped.push((i+1)+'. '+x.question);have.add(k);v.push(line('Questions',Object.assign(x,{id:uid(),status:'published'})))});
  if(v.length){const s=ss().getSheetByName('Questions');s.getRange(s.getLastRow()+1,1,v.length,v[0].length).setValues(v)}log(v.length+' added, '+skipped.length+' duplicates');return{added:v.length,skipped:skipped}}
 if(a=='mail'){need('mail');const list=q.to?q.to.split(',').map(s=>s.trim()):rows('Students').filter(u=>u.status=='active').map(u=>u.email);
  let n=0;for(const t of list){try{mail(t,q.subject,q.body);n++}catch(x){log('Failed '+t+': '+x.message)}}log(n+' of '+list.length+' emails: '+q.subject);return n}
 if(a=='quota'){need('mail');return[['Main account',MailApp.getRemainingDailyQuota()]].concat(relays().map((r,i)=>{try{return['Relay '+(i+1),relayCall(r,{action:'quota'}).remaining]}catch(e){return['Relay '+(i+1),'error']}}))}
 if(a=='author'){need('Questions');if(!String(q.author).trim())throw Error('Author is required');const l=rows('Questions').filter(x=>x.subject==q.subject&&+x.level==+q.level);l.forEach(x=>{x.author=q.author;put('Questions',x)});log(q.subject+' level '+q.level+': '+q.author);return l.length}
 throw Error('Unknown action')}
