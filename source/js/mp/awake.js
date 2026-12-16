/* Deepdelve: keep an online game running when its window is hidden. Browsers stop drawing (requestAnimationFrame)
   in a background tab, which froze the whole world for every friend when the host switched tabs or minimised.
   A small worker keeps time instead; it isn't slowed down like page timers are. Single-player still stops as before. */
{let w=null,url=null,hAcc=0,hLast=0;
 const want=()=>document.hidden&&online()&&!!LOBBY&&!!LOBBY.inRun;
 const beat=()=>{if(!want())return;const now=performance.now();hAcc+=Math.min(250,now-hLast);hLast=now;while(hAcc>=STEP){tick();hAcc-=STEP}
   last=now;acc=0};// the normal loop picks up from here without a jump
 const stopBeat=()=>{if(w){w.terminate();w=null}if(url){URL.revokeObjectURL(url);url=null}};
 const sync=()=>{if(!want()){stopBeat();return}if(w)return;hAcc=0;hLast=performance.now();
   try{url=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'}));w=new Worker(url);w.onmessage=beat;w.onerror=()=>{stopBeat();w={t:setInterval(beat,50),terminate(){clearInterval(this.t)}}}}
   catch(e){w={t:setInterval(beat,50),terminate(){clearInterval(this.t)}}}};
 document.addEventListener('visibilitychange',sync);setInterval(sync,1000)}
