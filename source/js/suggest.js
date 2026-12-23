/* Deepdelve: suggestions. Players send an idea, a bug or anything else from camp (Suggest). It goes to the
   leaderboard's Supabase project (tools/suggestions.sql), where only the developer can read it (/report).
   It is two-way: the developer can reply (a row in suggestion_msgs), the player reads the reply under 'Your messages'
   and can answer. A thread is the player's through a random key kept on their device (only its hash is stored).
   Off in test windows (?ns=), like the leaderboard. */
const SG={kind:'idea',text:'',name:'',busy:false,msg:'',sent:0};
const sgSite=()=>/itch\.(io|zone)$/.test(location.hostname)?'itch':/github\.io$/.test(location.hostname)?'website':'other';
const sgKey=()=>{try{let k=localStorage.getItem('deepdelve-sgkey');if(!k||!/^[A-Za-z0-9_-]{16,64}$/.test(k)){k=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');localStorage.setItem('deepdelve-sgkey',k)}return k}catch(e){return null}};
const sgSeen=()=>{try{return +localStorage.getItem('deepdelve-sgseen')||0}catch(e){return 0}};
const sgLabel=()=>'Suggest'+(SG.unseen?' ('+SG.unseen+')':'');
const sgRelabel=()=>{for(const b of document.querySelectorAll('.sgbtn,.lsg'))b.textContent=sgLabel()};
/* ask for the player's threads and count the developer's replies they haven't read */
async function sgLoad(){if(!glOn())return;let k=null;try{k=localStorage.getItem('deepdelve-sgsent')&&localStorage.getItem('deepdelve-sgkey')}catch(e){}if(!k)return;
  let a;try{a=await csCall('my_threads',{p_key:k})}catch(e){return}if(!Array.isArray(a))return;SG.th=a;
  const seen=sgSeen();let n=0;for(const t of a)for(const m of t.msgs||[])if(m.d&&Date.parse(m.at)>seen)n++;
  const was=SG.unseen;SG.unseen=n;if(n&&n!==was&&!SG.told){SG.told=1;toast('The developer replied','Open Suggest to read it')}
  sgRelabel();if(SG.viewing&&achOpen&&$('achs').querySelector('.sgbox'))openThreads()}
async function sgSend(){if(SG.busy)return;const t=SG.text.trim();
  if(t.length<3){SG.msg='Write a little more first.';return openSuggest()}
  SG.busy=true;SG.msg='';openSuggest();let r;
  try{r=await csCall('send_suggestion',{p_msg:t,p_kind:SG.kind,p_name:SG.name.trim()||null,p_id:LB.id||null,p_site:sgSite(),p_version:DD_VERSION,p_key:sgKey()})}catch(e){r=null}
  SG.busy=false;
  if(r==='ok'){try{localStorage.setItem('deepdelve-sgsent','1')}catch(e){}SG.text='';SG.sent++;setTimeout(sgLoad,1500);SG.msg='';toast('Thanks!','Your suggestion was sent.');sfx('pickup');openSuggest(true);return}
  SG.msg=r==='busy'?'You\'ve sent a lot just now. Try again in a while.':r==='too_long'?'That\'s too long. Keep it under 1000 letters.':'Couldn\'t send it. Check your internet and try again.';openSuggest()}
function openSuggest(done){SG.viewing=false;achOpen=true;const box=cEl('div','abox sgbox'),h=cEl('div','thead');
  const cl=live(mkBtn('','go',closeAch),()=>'Close'+kx(backKey()));h.append(cEl('h2','','Suggestions'),cl);box.append(h);
  const p=t=>box.append(cEl('p','sgp',t));
  if(!glOn()){p(window.TEST_NS?'Suggestions are off in test windows.':'Suggestions aren\'t available in this copy of the game.');}
  else if(done&&SG.sent){p('Thanks! Your suggestion was sent to the developer. If they reply, you will see it under Your messages.');box.append(mkBtn('Send another','go alt',()=>openSuggest()));if(SG.th&&SG.th.length)box.append(mkBtn('Your messages','go alt',()=>openThreads()))}
  else{p('Got an idea, found a bug, or want something changed? Tell the developer here.');
    if(SG.th&&SG.th.length)box.append(mkBtn('Your messages'+(SG.unseen?' ('+SG.unseen+' new)':''),'go alt',()=>openThreads()));
    const kinds=cEl('div','sbtns sgkinds');for(const[k,t]of[['idea','Idea'],['bug','Bug'],['other','Other']])kinds.append(mkBtn(t,'go alt'+(SG.kind===k?' sel':''),()=>{SG.kind=k;SG.msg='';openSuggest()}));box.append(kinds);
    const ta=document.createElement('textarea');ta.className='cfield sgtext';ta.maxLength=1000;ta.rows=5;ta.value=SG.text;ta.setAttribute('aria-label','Your suggestion');
    ta.placeholder=SG.kind==='bug'?'What happened, and what were you doing?':'Your idea…';noTypeThrough(ta);
    const cnt=cEl('small','sgcount',SG.text.length+' / 1000');ta.addEventListener('input',()=>{SG.text=ta.value;if(SG.msg){SG.msg='';box.querySelector('.cerr')?.remove()}cnt.textContent=ta.value.length+' / 1000'});
    const nm=document.createElement('input');nm.className='cfield';nm.maxLength=24;nm.placeholder='Your name (optional)';nm.value=SG.name;nm.setAttribute('aria-label','Your name (optional)');noTypeThrough(nm);nm.addEventListener('input',()=>{SG.name=nm.value});
    for(const f of [ta,nm])f.addEventListener('keydown',e=>{if(e.key==='Escape')closeAch()});/* what you wrote stays until you send it */
    box.append(ta,cnt,nm);if(SG.msg)box.append(cEl('p','cerr',SG.msg));
    const row=cEl('div','sbtns');row.append(mkBtn(SG.busy?'Sending…':'Send','go',sgSend));box.append(row);
    p('Please don\'t write passwords or personal details.');
    if(!onTouch())setTimeout(()=>ta.focus(),0)}
  $('achs').replaceChildren(box);$('achs').hidden=false;if(onPad()||!glOn()||done)cl.focus()}
/* the player's threads: what they sent, the developer's replies, and a way to answer */
{const st=document.createElement('style');st.textContent='.sgthread{border:1px solid var(--ln);background:var(--p2);border-radius:3px;padding:10px 12px;margin:0 0 10px;text-align:left}.sgthread .sgq{display:block;font-weight:500;margin-bottom:6px}.sgmsg{margin:4px 0;line-height:1.35}.sgmsg.dev{color:var(--acc)}.sgwait{color:var(--mute)}.sgreply{display:flex;gap:8px;margin-top:8px}.sgreply input{flex:1;min-width:0}';document.head.append(st)}
function openThreads(){SG.viewing=true;achOpen=true;const box=cEl('div','abox sgbox'),h=cEl('div','thead');
  const cl=mkBtn('Back','go',()=>openSuggest());h.append(cEl('h2','','Your messages'),cl);box.append(h);
  let mx=sgSeen();for(const t of SG.th||[])for(const m of t.msgs||[])if(m.d)mx=Math.max(mx,Date.parse(m.at));
  try{localStorage.setItem('deepdelve-sgseen',String(mx))}catch(e){}SG.unseen=0;sgRelabel();
  if(!(SG.th&&SG.th.length))box.append(cEl('p','sgp','You haven\'t sent anything yet.'));
  for(const t of SG.th||[]){const c=cEl('div','sgthread');
    c.append(cEl('b','sgq',({idea:'Idea',bug:'Bug',other:'Note'})[t.kind]+': '+t.msg.slice(0,160)+(t.msg.length>160?'…':'')));
    if(!(t.msgs||[]).length)c.append(cEl('small','sgwait','No reply yet.'));
    for(const m of t.msgs||[]){const r=cEl('p','sgmsg'+(m.d?' dev':''));r.append(cEl('b','',m.d?'Developer: ':'You: '),document.createTextNode(m.m));c.append(r)}
    if((t.msgs||[]).some(m=>m.d)){const row=cEl('div','sgreply'),inp=document.createElement('input');inp.className='cfield';inp.maxLength=500;inp.placeholder='Reply…';inp.setAttribute('aria-label','Your reply');noTypeThrough(inp);
      const go=async()=>{const v=inp.value.trim();if(!v)return;inp.disabled=true;let r;try{r=await csCall('add_followup',{p_key:sgKey(),p_sid:t.id,p_msg:v})}catch(e){r=null}
        if(r==='ok'){sfx('pickup');await sgLoad();openThreads()}else{inp.disabled=false;toast(r==='busy'?'Slow down a little':'Couldn\'t send it','Try again in a while.')}};
      inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});row.append(inp,mkBtn('Send','go alt',go));c.append(row)}
    box.append(c)}
  $('achs').replaceChildren(box);$('achs').hidden=false;if(onPad())cl.focus()}
setTimeout(sgLoad,4000);setInterval(()=>{if(!document.hidden)sgLoad()},600000);
/* a Suggest link next to Settings in camp */
{const _bh=buildHub;buildHub=function(){_bh();const l=$('hub')&&$('hub').querySelector('.clinks');if(!l||l.querySelector('.lsg'))return;
  const b=mkBtn(sgLabel(),'lnk lsg',()=>openSuggest());const s=[...l.children].find(x=>/^Save$/.test(x.textContent));l.insertBefore(b,s?s.nextSibling:null)}}
/* and on the title screen, right after Settings */
{const _bt=buildTitle;buildTitle=function(){_bt();if(titleSub)return;const box=$('title').querySelector('.tmenu');if(!box||box.querySelector('.sgbtn'))return;
  const s=[...box.querySelectorAll('button')].find(x=>x.textContent==='Settings');const b=mkBtn(sgLabel(),(s?s.className:'tbtn')+' sgbtn',()=>openSuggest());if(s)s.after(b);else box.append(b)}}
if(typeof titleOn!=='undefined'&&titleOn&&!titleSub)buildTitle();
/* the pause menu during a run has Suggest too, so an idea can be sent without leaving the run */
{const _bp=buildPause;buildPause=function(){_bp();const pm=$('pause'),s=[...pm.querySelectorAll('button')].find(x=>x.textContent==='Settings');if(!s||pm.querySelector('.sgbtn'))return;
  const b=mkBtn(sgLabel(),s.className+' sgbtn',()=>openSuggest());s.after(b)}}
