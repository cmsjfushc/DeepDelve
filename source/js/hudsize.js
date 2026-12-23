/* Deepdelve: the HUD (portrait, health, skills) scales with the game window. It was a fixed size and covered half the
   screen in a small window (itch.io page, Chromebook). Settings > HUD size picks Small, Medium or Large.
   On a big picture (fullscreen, a TV, 4K) the menus and messages grow with it too, so they can be read from the sofa. */
{const st=document.createElement('style');st.textContent='body:not(.mplay) #hud{transform:scale(var(--hs,1));transform-origin:0 0}body:not(.mplay) .frame :is(.over,#tree,#toast,#bossbar,#achpop,#rushT,.introskip){zoom:var(--mz,1)}';document.head.appendChild(st)}
function hudFit(){const c=document.querySelector('canvas'),h=document.getElementById('hud');if(!c||!h)return;
  const w=c.getBoundingClientRect().width||0;if(!w)return;
  const k={s:.82,m:1,l:1.2}[SET.hud]||1,s=Math.max(.62,Math.min(.92,w/1250))*k,big=w>1400?w/1240:1;
  const v=Math.max(.5,Math.min(1.1,s)*big).toFixed(2),fr=document.getElementById('frame'),z=big.toFixed(2);if(fr&&fr.style.getPropertyValue('--mz')!==z)fr.style.setProperty('--mz',z);if(h.style.getPropertyValue('--hs')!==v)h.style.setProperty('--hs',v)}
setInterval(hudFit,400);addEventListener('resize',hudFit);
