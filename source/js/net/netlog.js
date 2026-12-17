/* Deepdelve: online play diary. While online, the last 40 network events and script errors are kept in NLOG
   (which route linked, drops and why, websocket closes, failures). When player 2 loses the host, a short report
   is sent as a bug note to public.suggestions (name "auto-report"), so /report can show what went wrong on
   networks we can't test from here. No personal details: only times, routes, reasons and error messages. */
const NLOG=[];let nlogSent=0;
function nlog(s){NLOG.push((performance.now()/1000).toFixed(1)+'s '+String(s).slice(0,140));if(NLOG.length>40)NLOG.shift()}
addEventListener('error',e=>{if(NET.role)nlog('ERR '+(e.message||'?')+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno)});
addEventListener('unhandledrejection',e=>{if(NET.role)nlog('REJ '+String(e.reason&&e.reason.message||e.reason))});
{const _a=netAddLink;netAddLink=function(L){nlog('link '+(L.relay?'backup':'direct')+' as '+NET.role);return _a.apply(this,arguments)}}
{const _d=netDropLink;netDropLink=function(L,why){if(NET.peers.has(L.id))nlog('drop '+why+' '+(L.relay?'backup':'direct')+' quiet '+Math.round(performance.now()-L.last)+'ms ping '+L.ping);return _d.apply(this,arguments)}}
{const _f=netFail;netFail=function(t){nlog('fail '+String(t).slice(0,50)+' as '+NET.role);return _f.apply(this,arguments)}}
/* a join that fails is reported too (the error screen is reached through NET.on.error) */
{const _e=netEmit;netEmit=function(ev,text,role){if(ev==='error'&&role==='client'){nlog('join failed');nlogReport('join failed: '+String(text).slice(0,40))}return _e.apply(this,arguments)}}
{const _s=rlyStartClient;rlyStartClient=function(){nlog('switching to backup');return _s.apply(this,arguments)}}
{const _o=rlyOpen;rlyOpen=function(){const R=_o.apply(this,arguments);if(R&&R.ws){nlog('ws open try'+(R.tries?' '+R.tries:''));R.ws.addEventListener('close',e=>nlog('ws closed '+e.code+(e.reason?' '+e.reason:'')+(R.ready?'':' before joining')));
  R.ws.addEventListener('message',ev=>{if(ev.data.length<400&&/phx_error|phx_close|"system"/.test(ev.data))nlog('server '+ev.data.slice(0,120))})}return R}}
function nlogReport(why){if(nlogSent>=2||window.TEST_NS||typeof csCall!=='function')return;nlogSent++;
  const ua=navigator.userAgent,dev=/CrOS/.test(ua)?'Chromebook':/iPhone|iPad/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac/.test(ua)?'Mac':'other';
  const head='[auto] co-op drop, player 2, '+why+', '+dev+', Chrome '+((ua.match(/Chrome\/(\d+)/)||[])[1]||'?')+'\n';
  let body=NLOG.join('\n');while(head.length+body.length>990)body=body.slice(body.indexOf('\n')+1||body.length);
  csCall('send_suggestion',{p_msg:head+body,p_kind:'bug',p_name:'auto-report',p_id:(typeof LB!=='undefined'&&LB.id)||null,p_site:typeof sgSite==='function'?sgSite():null,p_version:DD_VERSION}).catch(()=>{})}
