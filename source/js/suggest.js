/* Deepdelve: suggestions. Players send an idea, a bug or anything else from camp (Suggest). It goes to the
   leaderboard's Supabase project (tools/suggestions.sql), where only the developer can read it (/report).
   Off in test windows (?ns=), like the leaderboard. */
const SG={kind:'idea',text:'',name:'',busy:false,msg:'',sent:0};
const sgSite=()=>/itch\.(io|zone)$/.test(location.hostname)?'itch':/github\.io$/.test(location.hostname)?'website':'other';
async function sgSend(){if(SG.busy)return;const t=SG.text.trim();
  if(t.length<3){SG.msg='Write a little more first.';return openSuggest()}
  SG.busy=true;SG.msg='';openSuggest();let r;
  try{r=await csCall('send_suggestion',{p_msg:t,p_kind:SG.kind,p_name:SG.name.trim()||null,p_id:LB.id||null,p_site:sgSite(),p_version:DD_VERSION})}catch(e){r=null}
  SG.busy=false;
  if(r==='ok'){SG.text='';SG.sent++;SG.msg='';toast('Thanks!','Your suggestion was sent.');sfx('pickup');openSuggest(true);return}
  SG.msg=r==='busy'?'You\'ve sent a lot just now. Try again in a while.':r==='too_long'?'That\'s too long. Keep it under 1000 letters.':'Couldn\'t send it. Check your internet and try again.';openSuggest()}
function openSuggest(done){achOpen=true;const box=cEl('div','abox sgbox'),h=cEl('div','thead');
  const cl=live(mkBtn('','go',closeAch),()=>'Close'+kx(onPad()?backKey():kp('P')));h.append(cEl('h2','','Suggestions'),cl);box.append(h);
  const p=t=>box.append(cEl('p','sgp',t));
  if(!glOn()){p(window.TEST_NS?'Suggestions are off in test windows.':'Suggestions aren\'t available in this copy of the game.');}
  else if(done&&SG.sent){p('Thanks! Your suggestion was sent to the developer.');box.append(mkBtn('Send another','go alt',()=>openSuggest()))}
  else{p('Got an idea, found a bug, or want something changed? Tell the developer here.');
    const kinds=cEl('div','sbtns sgkinds');for(const[k,t]of[['idea','Idea'],['bug','Bug'],['other','Other']])kinds.append(mkBtn(t,'go alt'+(SG.kind===k?' sel':''),()=>{SG.kind=k;SG.msg='';openSuggest()}));box.append(kinds);
    const ta=document.createElement('textarea');ta.className='cfield sgtext';ta.maxLength=1000;ta.rows=5;ta.value=SG.text;ta.setAttribute('aria-label','Your suggestion');
    ta.placeholder=SG.kind==='bug'?'What happened, and what were you doing?':'Your idea…';noTypeThrough(ta);
    const cnt=cEl('small','sgcount',SG.text.length+' / 1000');ta.addEventListener('input',()=>{SG.text=ta.value;if(SG.msg){SG.msg='';box.querySelector('.cerr')?.remove()}cnt.textContent=ta.value.length+' / 1000'});
    const nm=document.createElement('input');nm.className='cfield';nm.maxLength=24;nm.placeholder='Your name (optional)';nm.value=SG.name;nm.setAttribute('aria-label','Your name (optional)');noTypeThrough(nm);nm.addEventListener('input',()=>{SG.name=nm.value});
    box.append(ta,cnt,nm);if(SG.msg)box.append(cEl('p','cerr',SG.msg));
    const row=cEl('div','sbtns');row.append(mkBtn(SG.busy?'Sending…':'Send','go',sgSend));box.append(row);
    p('Please don\'t write passwords or personal details.');
    if(!onTouch())setTimeout(()=>ta.focus(),0)}
  $('achs').replaceChildren(box);$('achs').hidden=false;if(onPad()||!glOn()||done)cl.focus()}
/* a Suggest link next to Settings in camp */
{const _bh=buildHub;buildHub=function(){_bh();const l=$('hub')&&$('hub').querySelector('.clinks');if(!l||l.querySelector('.lsg'))return;
  const b=mkBtn('Suggest','lnk lsg',()=>openSuggest());const s=[...l.children].find(x=>/^Save$/.test(x.textContent));l.insertBefore(b,s?s.nextSibling:null)}}
/* and on the title screen, right after Settings */
{const _bt=buildTitle;buildTitle=function(){_bt();if(titleSub)return;const box=$('title').querySelector('.tmenu');if(!box||box.querySelector('.sgbtn'))return;
  const s=[...box.querySelectorAll('button')].find(x=>x.textContent==='Settings');const b=mkBtn('Suggest',(s?s.className:'tbtn')+' sgbtn',()=>openSuggest());if(s)s.after(b);else box.append(b)}}
if(typeof titleOn!=='undefined'&&titleOn&&!titleSub)buildTitle();
/* the pause menu during a run has Suggest too, so an idea can be sent without leaving the run */
{const _bp=buildPause;buildPause=function(){_bp();const pm=$('pause'),s=[...pm.querySelectorAll('button')].find(x=>x.textContent==='Settings');if(!s||pm.querySelector('.sgbtn'))return;
  const b=mkBtn('Suggest',s.className+' sgbtn',()=>openSuggest());s.after(b)}}
