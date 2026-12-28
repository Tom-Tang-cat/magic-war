
// 月榜只保存战斗指令，不保存屏幕、昵称、物理键位或账号资料。两端共用格式校验。
(function(){
'use strict';
const keys='gojo yuji higuruma kashimo toji hakari yuta ryomen jogo mahito megumi megumi_maho geto naoya miwa todo uraume yuki choso'.split(' ');
const groups=[[],['gojo'],['yuji','megumi','yuta','miwa','todo','hakari','megumi_maho'],['higuruma','kashimo','naoya','yuki','choso'],['ryomen','toji','geto','uraume'],['jogo','mahito']];
const types='kd ku td tu ks ax hold tap yrtap emote'.split(' '),actions=[null,'left','right','jump','blink','atk','q','e','f','r','tdswap','A','B'];
const int=Number.isSafeInteger;
function check(ok){if(!ok)throw Error('film')}
function unpack(x,board,raw){
 check(x&&x.version===1&&int(board)&&board>=1&&board<=5&&int(raw)&&raw>=0&&raw<=16776199&&x.board===board&&x.raw===raw);
 const hi=1001*600*27,key=raw>=hi?groups[board][(raw-hi)%7]:keys[raw%27];
 check(key&&groups[board].includes(key));
 const {seed,frames,hp,inputs,diff,skin,manual,simple,bgm}=x;
 check(int(seed)&&(seed|0)===seed&&int(frames)&&frames>0&&frames<36000);
 check(['megumi','miwa','uraume','yorozu','abyss'].includes(diff)&&['','summer','gojoCat','youth','yukata','maoniang','naoko'].includes(skin));
 check(typeof manual==='boolean'&&typeof simple==='boolean'&&int(bgm)&&bgm>=-1&&bgm<=512);
 check(Array.isArray(hp)&&hp.length===Math.floor(frames/300)*3&&hp.every((n,i)=>int(n)&&(i%3?Math.abs(n)<10000000:n===(i/3+1)*300)));
 check(Array.isArray(inputs)&&inputs.length%4===0&&inputs.length<=48000);
 let last=0,count=0;const ev=[];
 for(let i=0;i<inputs.length;i+=4){
  const f=inputs[i],j=inputs[i+1],k=inputs[i+2],v=inputs[i+3];
  check(int(f)&&f>=last&&f>=1&&f<=frames+1&&int(j)&&j>=0&&j<types.length&&int(k)&&int(v));
  count=f===last?count+1:1;check(count<=96);last=f;
  if(j<5)check(k>=1&&k<=(j===2||j===3?10:9)&&(v===0||j===4&&v===1));
  else if(j===9)check((k===11||k===12)&&v>=0&&v<4096);
  else check(k===0&&(v===0||j===5&&Math.abs(v)===1||j===6&&v===1));
  ev.push({f,t:types[j],a:actions[k],v});
 }
 return {seed,frames,hp,ev,capped:false,cfg:{charKey:key==='megumi_maho'?'megumi':key,diff,storySkin:skin,simpleClash:simple,aimMode:manual?'manual':'auto',bgm,bgmCaptured:true}};
}
function pack(rec,board,raw){
 check(rec&&!rec.capped);const c=rec.cfg,inputs=[];
 for(const e of rec.ev){
  if(e.t==='cfg'){check(!e.v);continue}
  if(e.a==='trainReset'||e.a==='restart'||/^emote/.test(e.a))continue;
  inputs.push(e.f,types.indexOf(e.t),actions.indexOf(e.a),e.v);
 }
 const x={version:1,board,raw,seed:rec.seed,frames:rec.frames,hp:rec.hp,inputs,diff:c.diff,skin:c.storySkin||'',manual:c.aimMode==='manual',simple:!!c.simpleClash,bgm:c.bgm|0};
 check(unpack(x,board,raw).cfg.charKey===c.charKey);return x;
}
if(typeof window==='undefined')module.exports={pack,unpack};else window.MonthFilm={pack,unpack};
})();

