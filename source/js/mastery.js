/* Deepdelve: hero mastery. Each hero earns mastery points from its runs (one per floor reached, ten more for a
   win; not the training yard or duels), kept in save.mast. Ten ranks, each with a title shown in camp; ranks 3, 5,
   7 and 9 add a cape and rank 10 a weapon glow to the Wardrobe. Older saves start with points from hero level. */
const MRANK=[[0,'Recruit'],[12,'Blooded'],[35,'Seasoned'],[70,'Veteran'],[120,'Champion'],[190,'Hero'],[280,'Legend'],[400,'Mythic'],[560,'Deathless'],[760,'Master of the Deep']];
const MREW={3:'cape Seasoned leather',5:'cape Champion\'s crimson',7:'cape Legend\'s azure',9:'cape Deathless black',10:'weapon glow Master\'s light'};
if(!save.mast||typeof save.mast!=='object'){save.mast={};for(const c in CLS){const l=save.cls&&save.cls[c]&&save.cls[c].lvl||1;if(l>1)save.mast[c]=Math.min(120,(l-1)*4)}}
const mastPts=c=>save.mast&&save.mast[c]||0;
function mastRank(c){const p=mastPts(c);let r=1;for(let i=0;i<MRANK.length;i++)if(p>=MRANK[i][0])r=i+1;return r}
const mastTitle=c=>MRANK[mastRank(c)-1][1];
CAPES.push({id:'m3',n:'Seasoned leather',c:['#7a5434','#3a2614'],req:'Reach mastery rank 3 with this hero.',ok:c=>mastRank(c)>=3},
  {id:'m5',n:'Champion\'s crimson',c:['#a01828','#4a0810'],req:'Reach mastery rank 5 with this hero.',ok:c=>mastRank(c)>=5},
  {id:'m7',n:'Legend\'s azure',c:['#2a5aa8','#0e2450'],req:'Reach mastery rank 7 with this hero.',ok:c=>mastRank(c)>=7},
  {id:'m9',n:'Deathless black',c:['#1a1a1e','#b8902a'],req:'Reach mastery rank 9 with this hero.',ok:c=>mastRank(c)>=9});
GLOWS.push({id:'m10',n:'Master\'s light',c:'255,220,150',req:'Reach mastery rank 10 with this hero.',ok:c=>mastRank(c)>=10});
{const _er=endRun;endRun=function(won){let cls=null,gain=0;
  try{if(pl&&!training&&!(typeof duelOn==='function'&&duelOn())&&(mode==='play'||mode==='trans')){cls=pl.cls;gain=Math.max(1,depth-((RS&&RS.start)||1)+1)+(won?10:0)}}catch(e){}
  const r=_er.apply(this,arguments);
  if(cls&&gain){const before=mastRank(cls);(save.mast||(save.mast={}))[cls]=mastPts(cls)+gain;saveGame();const after=mastRank(cls);
    setTimeout(()=>{const p=$('ovp');if(p&&!p.querySelector('.mgain'))p.append(cEl('span','mgain',` ${CLS[cls].name} mastery +${gain}.`))},50);
    if(after>before)setTimeout(()=>{sfx('rankup');const rw=[];for(let i=before+1;i<=after;i++)if(MREW[i])rw.push(MREW[i]);
      toast(CLS[cls].name+' mastery rank '+after+': '+mastTitle(cls),rw.length?'New in the Wardrobe: '+rw.join(', ')+'.':'')},1200)}
  return r}}
function openMastery(){achOpen=true;const c=selCls,p=mastPts(c),r=mastRank(c),box=cEl('div','abox mbox');
  const h=cEl('div','thead'),cl=cEl('button','go');live(cl,()=>'Close'+kx(onPad()?backKey():kp('P')));cl.onclick=closeAch;
  h.append(cEl('h2','',CLS[c].name+' mastery'),cEl('span','',`Rank ${r} of ${MRANK.length}: ${mastTitle(c)}`),cl);
  const nx=MRANK[r],bar=cEl('div','abar'),f=cEl('i');f.style.width=(nx?100*(p-MRANK[r-1][0])/(nx[0]-MRANK[r-1][0]):100)+'%';bar.append(f);
  const lead=cEl('p','thint',nx?`${p} ${p===1?'point':'points'}. ${nx[0]-p} more for rank ${r+1}, ${nx[1]}. Each run gives one point per floor reached, and ten more for a win.`:`${p} points. This hero has every rank.`);
  const g=cEl('div','mlist');MRANK.forEach(([need,n],i)=>{const on=r>=i+1,row=cEl('div','arow'+(on?' on':''));
    const tx=cEl('div');tx.append(cEl('b','',`Rank ${i+1}: ${n}`),cEl('small','',(need?need+' points':'From the start')+(MREW[i+1]?'. Unlocks the '+MREW[i+1]+'.':'')));
    row.append(cEl('span','ai',on?String(i+1):'?'),tx);g.append(row)});
  box.append(h,bar,lead,g);$('achs').replaceChildren(box);$('achs').hidden=false;cl.focus()}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const ov=$('ov'),id=ov.querySelector('.cid');
  if(id&&!id.querySelector('.cmast'))id.append(cEl('p','cmast',`${mastTitle(selCls)}, mastery rank ${mastRank(selCls)}`));
  const rl=ov.querySelector('.cpage[data-p=records] .rlist');
  if(rl&&!rl.querySelector('.mastb')){const b=cEl('button','rrow mastb');b.dataset.k='Mastery';b.append(cEl('b','','Mastery'),cEl('span','','Ranks, titles and rewards for this hero'),cEl('em','',mastRank(selCls)+'/'+MRANK.length));b.onclick=openMastery;rl.prepend(b)}}catch(e){}return r}}
