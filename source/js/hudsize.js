/* Deepdelve: the HUD (portrait, health, skills) scales with the game window. It was a fixed size and covered half the
   screen in a small window (itch.io page, Chromebook). Settings > HUD size picks Small, Medium or Large. */
{const st=document.createElement('style');st.textContent='body:not(.mplay) #hud{transform:scale(var(--hs,1));transform-origin:0 0}';document.head.appendChild(st)}
function hudFit(){const c=document.querySelector('canvas'),h=document.getElementById('hud');if(!c||!h)return;
  const w=c.getBoundingClientRect().width||0;if(!w)return;
  const k={s:.82,m:1,l:1.2}[SET.hud]||1,s=Math.max(.62,Math.min(.92,w/1250))*k;
  const v=Math.max(.5,Math.min(1.1,s)).toFixed(2);if(h.style.getPropertyValue('--hs')!==v)h.style.setProperty('--hs',v)}
setInterval(hudFit,400);addEventListener('resize',hudFit);
