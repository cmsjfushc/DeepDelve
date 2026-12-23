/* Deepdelve: the stronger Forge upgrades wait until you have been deep enough (a player asked for this so nobody gets
   far too strong, too fast). Based on the deepest floor any hero has reached (save.cp). What you already own stays.
   Weapons level 4+ need floor 2 x (level - 2), so level 6 needs floor 8 and level 10 needs floor 16. Armour and the
   flask belt follow the same rule from their 4th step; the five shared upgrades need floor 2 x level from level 3. */
const forgeDeep=()=>Math.max(1,...Object.values((save&&save.cp)||{1:1}).map(Number));
const gateReq=n=>n>=4?2*(n-2):0;   // n = the step you are about to buy, counting the first as 1
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{
  const shop=document.querySelector('#ov .shop');if(!shop)return r;const wares=[...shop.querySelectorAll('.ware')],deep=forgeDeep(),c=save.cls[selCls];
  const reqs=[gateReq(c.wep+1),gateReq(save.armor+1),gateReq(save.belt+1)];
  for(const f of FORGE2)reqs.push(f.p.length>fLvl(f.id)?(fLvl(f.id)+1>=3?2*(fLvl(f.id)+1):0):0);
  wares.forEach((w,i)=>{const b=w.querySelector('button'),need=reqs[i]||0;if(!b||b.textContent==='Owned'||need<=deep)return;
    const pr=b.textContent;b.onclick=null;b.disabled=true;b.textContent='Reach floor '+need;b.title='Beat the boss of floor '+(need-1)+' to open it';/* the words are on the row too: a phone shows no titles */w.querySelector('span')?.append(' Opens when you beat the boss of floor '+(need-1)+', for '+pr+'.');w.classList.add('gated')})
 }catch(e){}return r}}
