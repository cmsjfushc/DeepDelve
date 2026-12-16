/* Deepdelve test helper: ?ns=<name> in the address gives this window its own saved data, so several
   game windows on one computer can act as different players while testing multiplayer.
   Without ?ns nothing changes. Loaded before everything else. */
{const ns=new URLSearchParams(location.search).get('ns');
 if(ns&&/^[a-z0-9]{1,8}$/i.test(ns)){const P='ns:'+ns+':',S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;
  S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)};
  window.TEST_NS=ns}}
const DEVBUILD=/(^|[#&])dbg/.test(location.hash)||/[?&]ns=/.test(location.search);
