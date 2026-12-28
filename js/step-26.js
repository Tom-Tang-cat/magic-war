
(function(){
'use strict';
const epoch=Date.UTC(2026,0,1),day=now=>Math.floor((now+28800000-epoch)/86400000);
const rewards=[2,3,5],shopIds=[32,33,36,30,49,50,51];
if(typeof window!=='undefined')window.activityShopIds=Object.freeze(shopIds);
// 每十天各组独立洗牌。日期决定任务，不消耗战斗随机数，云档仍只需三组位。
const pools=[[
 ['初次出战','剧情完成一战，胜负均可',s=>s.story],
 ['迎战强敌','实战单局命中 5 次',s=>s.hits>=5],
 ['先声夺人','实战前 20 秒内命中一次',s=>s.early>0],
 ['贴身问候','实战近身命中一次（距离≤100）',s=>s.near>0],
 ['试探距离','实战相距 150 以上命中一次',s=>s.far>0],
 ['咒力起势','实战单局造成 200 伤害',s=>s.damage>=200],
 ['三拍连携','实战打出 3 连击',s=>s.best>=3],
 ['稳住阵脚','剧情坚持 30 秒或提前获胜',s=>s.story&&(s.secs>=30||s.win)],
 ['破开防线','实战单次伤害达到 50',s=>s.peak>=50],
 ['左右开弓','实战从对手左右两侧各命中一次',s=>s.left&&s.right]
],[
 ['连击练习','实战打出 10 连击',s=>s.best>=10],
 ['重拳出击','实战单次伤害达到 120',s=>s.peak>=120],
 ['疾风骤雨','实战前 20 秒内命中 6 次',s=>s.early>=6],
 ['近身压制','实战单局近身命中 8 次（距离≤100）',s=>s.near>=8],
 ['隔空斗法','实战单局相距 150 以上命中 4 次',s=>s.far>=4],
 ['收放自如','实战单局近身≤100、远距≥150 各命中 2 次',s=>s.near>=2&&s.far>=2],
 ['二次攻势','实战单局打出两段独立的 4 连击',s=>s.chains>=2],
 ['攻势不减','实战单局命中 18 次',s=>s.hits>=18],
 ['咒力倾注','实战单局造成 900 伤害',s=>s.damage>=900],
 ['穿插打击','实战单局从对手左右两侧各命中 4 次',s=>s.left>=4&&s.right>=4]
],[
 ['讨伐宿傩','剧情任意难度击败宿傩',s=>s.win],
 ['速战速决','剧情 180 秒内获胜',s=>s.win&&s.secs<=180],
 ['游刃有余','剧情获胜时剩余至少 30% 生命',s=>s.win&&s.hp>=.3],
 ['百战磨砺','剧情获胜且评分达到 500',s=>s.win&&s.score>=500],
 ['越级挑战','剧情三轮霞或更高难度获胜',s=>s.win&&s.advanced],
 ['一鼓作气','剧情打出 6 连击并获胜',s=>s.win&&s.best>=6],
 ['重击制胜','剧情单次伤害达到 100 并获胜',s=>s.win&&s.peak>=100],
 ['围猎之势','剧情从对手左右两侧各命中一次并获胜',s=>s.win&&s.left&&s.right],
 ['迎面决战','剧情近身命中 5 次并获胜（距离≤100）',s=>s.win&&s.near>=5],
 ['抢占先机','剧情前 20 秒造成 200 伤害并获胜',s=>s.win&&s.burst>=200]
]];
function daily(d){return pools.map((pool,i)=>{
  const deck=pool.slice();let seed=Math.imul(Math.floor(d/10)+1973,0x9e3779b1)^Math.imul(i+1,0x85ebca6b);
  for(let n=9;n>0;n--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=Math.floor(seed/4294967296*(n+1));[deck[n],deck[j]]=[deck[j],deck[n]];}
  return deck[((d%10)+10)%10];
})}
function shelf(paid,d){
  const list=shopIds.filter(id=>!paid.includes(id));let seed=d+20454;
    for(let i=list.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=Math.floor(seed/4294967296*(i+1));[list[i],list[j]]=[list[j],list[i]];}
  return list.slice(0,8);
}
if(typeof window==='undefined')module.exports={day,daily,rewards,shopIds,shelf};
else window.activityDone=function(d,stats){return daily(d).reduce((mask,q,i)=>q[2](stats)?mask|(1<<i):mask,0)};
})();

