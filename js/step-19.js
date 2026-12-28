
// 坐杀博徒：只读演出帧，所有装饰由编号计算，不使用战斗随机流。
const Sevens=(()=>{
 let music,muted,failed,playing;
 function prepare(){if(!music&&typeof Audio!=='undefined'){music=new Audio('bgm/hakari-777.mp3');music.preload='auto'}}
 function stop(){if(music&&!music.paused)music.pause();playing=null;if(muted){muted.muted=false;muted=null}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 function sync(previewRate){
  if(!music&&!muted)return;
  const f=duelFilm;
  if(!f||f.id!=='sevens'||failed===f||state!=='play'||document.hidden||paused||(!previewRate&&!settings.bgm)||replayOn&&replayPaused||replaySeekTarget!==null){if(playing||muted)stop();return}
  try{
   const rate=previewRate||(replayOn?replaySpeed:cheatSlow)||1;
   music.volume=(previewRate?1:settings.bgm)*BGM_VOLUME;
   if(rate!==music.playbackRate)music.playbackRate=rate;
   if(playing!==f||Math.abs(music.currentTime-f.t/60)>.14)music.currentTime=f.t/60;
   if(playing!==f){playing=f;const promise=music.play();if(promise)promise.catch(()=>{if(playing===f&&music.paused){failed=f;stop()}})}
   if(muted&&muted!==bgmAudio){muted.muted=false;muted=null}
   if(music.readyState>=2&&!music.paused&&bgmAudio&&!bgmAudio.muted){muted=bgmAudio;muted.muted=true}
  }catch(e){failed=f;stop()}
 }
 // 领域残像：以开奖时的三枚转轮为中心，扇形展开后逐拍锁七。
 function jackpot(c,t,b,k,hit,palm,smooth){
  const digit=slot.final[0],label=slot.final.join(' ');
  const {PI,sin,cos,floor}=Math,show=smooth(76,23)*(1-smooth(410,30));if(!show)return;
  const gold='#ffdf88',mint='#64ffb6',lock=smooth(342,42),open=smooth(78,30);
  c.save();c.globalAlpha=show*.52;c.fillStyle='#001917';c.fillRect(0,0,960,540);
  c.translate(480,276);
  c.save();c.scale(open+.001,open+.001);c.rotate(.09*b);
  for(let i=0;i<48;i++){
   c.rotate(PI/24);c.globalAlpha=show*(i%4===0?.2+.12*hit:.05);c.fillStyle=i%3?mint:gold;
   c.beginPath();c.moveTo(0,-174);c.lineTo(-16,-620);c.lineTo(49,-620);c.closePath();c.fill();
  }c.restore();
  c.save();c.scale(open+.001,open+.001);c.rotate(-.16*b*(1-lock));
  for(const radius of [212,218,259,264]){c.globalAlpha=show*.65;c.strokeStyle=radius%2?mint:gold;c.lineWidth=radius===259?3:1;c.beginPath();c.arc(0,0,radius,0,2*PI);c.stroke()}
  for(let i=0;i<64;i++){
   c.rotate(PI/32);const lit=(i+floor(b*4))%8<3;c.globalAlpha=show*(lit?.9:.35);c.fillStyle=i%4?mint:gold;
   if(i%4)c.fillRect(-1,-255,2,lit?28:13);
   else{c.save();c.translate(0,-238);c.rotate(PI/4);c.fillRect(-8,-8,16,16);c.restore()}
  }c.restore();
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  for(const d of [-1,1]){
   c.save();c.translate(d*(522-202*open+45*palm),-7);c.rotate(d*.155);c.transform(1,-d*.18,0,1,0,0);
   c.globalAlpha=.84*show;c.fillStyle='#031d1b';c.fillRect(-72,-350,144,700);
   for(const s of [-1,1]){c.fillStyle=gold;c.fillRect(s*69,-350,2,700);c.fillStyle=mint;c.fillRect(s*63,-350,1,700)}
   const stop=d<0?276:304,travel=Math.max(0,stop-t)/22;
   const roll=travel<1?travel*travel:travel*2-1;
   for(let j=-3;j<=3;j++){
    const index=j+floor(roll),y=(index-roll)*148;
    c.globalAlpha=show*(j===0?.95:.36);c.fillStyle=j===0?gold:mint;c.font='italic 1000 134px Arial';
    c.fillText(String((index+10+digit)%10),0,y+8);c.fillRect(-49,y+72,98,1);
   }c.restore();
  }
  if(lock){
   c.save();c.translate(0,-135-130*(1-lock));c.rotate(-.07);c.globalAlpha=show*lock;c.font='italic 1000 228px Arial';
   c.lineWidth=13;c.strokeStyle='#09201f';c.strokeText(label,0,0);c.fillStyle=gold;c.fillText(label,0,0);c.restore();
  }
  for(let i=0;i<26;i++){
   const d=i%2?1:-1,q=(t*.009+i*.618)%1,r=6+i%8;
   c.save();c.translate(d*(165+310*q),220-(340+i%6*50)*sin(q*2.52));c.rotate(i+q*7);c.scale(.18+.82*Math.abs(cos(11*q+i)),1);
   c.globalAlpha=show*sin(PI*q);c.fillStyle=i%3?'#125542':'#854226';c.strokeStyle=i%3?mint:gold;c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill();c.stroke();c.fillStyle=c.strokeStyle;c.fillRect(-r*.35,-r*.35,r*.7,r*.7);c.restore();
  }
  c.restore();
 }
 const moves=[
  [2.52,-2.45,0,.55,-.55,0],[2.9,-1.72,.29,.26,-.77,29],
  [1.69,-2.94,-.31,.78,-.25,-29],[2.72,-1.05,.35,.35,-.88,40],
  [.68,-2.31,-.38,1.14,-.21,-56],[2.19,-.4,.4,.22,-1.14,56],
  [1.95,-1.91,-.12,.67,-.66,-12],[2.65,-.72,.32,.31,-.74,23],
  [.9,-2.66,-.32,.74,-.31,-23],[1.93,-1.92,0,.63,-.63,0],
  [2.95,-1.32,.29,.25,-.88,35],[1.22,-2.91,-.3,.9,-.29,-35],
  [2.45,-2.45,0,.61,-.61,0]
 ];
 function groove(b){
  const i=Math.max(0,Math.min(11,Math.floor(b))),f=Math.max(0,Math.min(1,b-i));
  const a=moves[i],z=moves[i+1],v=[];
  for(let j=0;j<6;j++){
   const delay=j<2?.21:j===2?.13:.035;
   const q=Math.min(1,Math.max(0,(f-delay)/.74)),u=q*q*(3-2*q);
   v[j]=a[j]+(z[j]-a[j])*u;
  }
  const pull=Math.sin(Math.PI*f)**4*(i===5||i===8?1.99:.43);
  v[0]-=pull;v[1]+=pull;return v;
 }
 function surge(c,b,k,dx,dy,power,level){
  if(!level)return;
  const {sin,cos,PI}=Math,beat=Math.floor(b),d=beat%2?-1:1,fade=(1-k)**2;
  c.save();c.translate(dx,dy);c.globalCompositeOperation='lighter';
  c.save();c.scale(1,.16);
  const pool=c.createRadialGradient(0,0,0,0,0,255);
  pool.addColorStop(0,'rgba(157,255,206,.74)');pool.addColorStop(.43,'rgba(33,227,157,.46)');pool.addColorStop(1,'rgba(0,120,87,0)');
  c.globalAlpha=level*(.42+.48*fade);c.fillStyle=pool;c.fillRect(-256,-256,512,512);c.restore();
  for(const s of [-1,1]){
   c.save();c.scale(s,1);const active=s===d?1:.55;
   for(let j=0;j<4;j++){
    const q=((b*.87+j*.247+s*.07)%1+1)%1,wave=sin(PI*q),x=68+37*j+58*q;
    const h=(82+31*j+38*sin(b*2+s+j))*q+22,y=15-24*q+8*sin(j*3+b);
    const flow=c.createLinearGradient(0,y,0,-h);
    flow.addColorStop(0,'rgba(0,180,123,0)');flow.addColorStop(.18,'rgba(71,255,177,.52)');
    flow.addColorStop(.48,j===1?'rgba(255,215,116,.68)':'rgba(98,255,202,.64)');flow.addColorStop(1,'rgba(32,222,177,0)');
    c.globalAlpha=level*wave*(.34+.53*fade*active);c.fillStyle=flow;
    c.beginPath();c.moveTo(-38,y);c.bezierCurveTo(x*.74,y+7,x+65,-h*.32,x-8,-h);
    c.bezierCurveTo(x+42,-h*.26,x*.56,y-13,-38,y);c.fill();
   }
   for(let i=0;i<13;i++){
    const a=.17+1.23*(i/22),dist=(65+(1-(1-k)**3)*(110+i*53%257))*power;
    c.save();c.translate(36+cos(a)*dist,-sin(a)*dist+60*k*k);c.rotate(-a);c.globalAlpha=level*(1-k)*active;c.fillStyle=i%3?'#77ffcd':'#ffd361';c.beginPath();c.ellipse(0,0,2+fade*(i%5)*3,1,0,0,2*PI);c.fill();c.restore();
   }c.restore();
  }
  c.translate(0,-198);c.rotate(.23*sin(b*PI));c.scale(1,.59);
  for(let j=0;j<3;j++){
   const a=b*2.9+j*2.09,r=178+55*k+j*12;
   c.globalAlpha=level*(.44+.38*fade);c.fillStyle=j===1?'#ffb62c':'#0cd990';
   c.beginPath();c.arc(0,0,r,a,a+1.82);c.arc(0,0,r+5+9*fade,a+1.82,a,true);c.fill();
   c.strokeStyle='#9effe0';c.lineWidth=2.4;c.beginPath();c.arc(0,0,r+17,a+.42,a+1.93);c.stroke();
  }c.restore();
 }
 /* 已停用的分镜存档
 const cuts=[163,219,247,276,289,303,310];
 function sound(t){
  if(!(settings.sfx>0)||replaySeekTarget!==null)return;
  if(t===41)sfx.bloodHeart();
  if(t===79||t===417)sfx.bloodBreak();
  if(cuts.indexOf(t)>=0)sfx.bloodStrike();
  if(t===170||t===253||t===317)sfx.bloodAir();
 }
 function suspense(c){
  if(!slot||!slot.afterLuck||!B||!B.abyss||A.key!=='hakari'||hyDuelOn||NETG.on||p2On()||!(mode==='story'||train()))return;
  const q=Math.min(1,(slot.t-slot.stopAt[2]+55)/48);
  if(q<=0||slot.t>=slot.stopAt[2])return;
  c.save();const g=c.createRadialGradient(480,235,68,480,235,370);
  g.addColorStop(0,'rgba(10,4,12,0)');g.addColorStop(.63,'rgba(12,3,13,.76)');g.addColorStop(1,'#06040b');
  c.globalAlpha=q*q*(.86+.08*Math.cos(q*14));c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
 }
 // 伤痕跟随胸部局部坐标，不改变战斗状态。
 function mend(c,t){
  cuts.forEach((at,i)=>{
   const n=t-at;if(n<0||n>21)return;
   const q=Math.min(1,n/14),r=n/21;
   c.save();c.translate(624+(i%3-1)*23,604+i%3*46);c.rotate(i%2?.44:-.43);
   c.fillStyle='#711b30';c.beginPath();c.moveTo(-105+200*q,0);c.lineTo(80*q,8*(1-q));c.lineTo(106,0);c.lineTo(62*q,-7*(1-q));c.fill();
   c.translate(-105+210*q,0);c.globalCompositeOperation='lighter';
   const g=c.createRadialGradient(0,0,1,0,0,68);g.addColorStop(0,'#cafff9');g.addColorStop(.35,'#16c88c');g.addColorStop(1,'rgba(0,160,111,0)');
   c.globalAlpha=1-r;c.fillStyle=g;c.fillRect(-70,-70,140,140);
   for(let j=0;j<7;j++){c.globalAlpha=.74*(1-r);c.fillStyle='#adffe1';c.beginPath();c.ellipse(-q*j*25+19*Math.sin(j+t*.25),-r*(43+j*14),4+10*r,5+r*25,.48,0,7);c.fill()}
   c.restore();
  });
 }
 function counter(c,t,s,dx,dy,size){
  const side=B.x<A.x?-1:1;
  const show=s(112,17)-s(166,12)+s(305,12)-s(362,16);
  if(show){
   const wind=s(124,30)-s(155,8),strike=s(155,8),stop=s(322,30);
   const key=B.phase===2?'sukunaTrue':'sukuna',scale=4.65*(RIG.CHARS[key].gameScale||RIG_SCALE);
   c.save();c.translate(480+side*(480+420*(1-show)),0);c.scale(side,1);
   c.beginPath();c.moveTo(-222,0);c.lineTo(-418,540);c.lineTo(0,540);c.lineTo(0,0);c.closePath();c.clip();
   const g=c.createLinearGradient(-330,0,0,190);g.addColorStop(0,'#090810');g.addColorStop(.72,'#66142b');g.addColorStop(1,'#1e0916');c.fillStyle=g;c.fillRect(-430,0,440,540);
   for(let j=0;j<35;j++){c.fillStyle=j%4?'#901833':'#e45061';c.globalAlpha=.28;c.fillRect(-430,(j*73+wind*46)%540,120+j*37%315,1+j%3)}
   c.globalAlpha=1;c.save();c.translate(-148+15*stop,477);c.scale(-scale,scale);
   RIG.draw(c,key,null,Object.assign(RIG.blank(),{noShadow:true,armA:.29+2.21*wind+1.27*strike-1.43*stop,armB:-.38-.59*wind+.22*stop,armC:.55-.39*stop,armD:-.66+.42*stop,lean:-.13*wind+.13*strike-.19*stop}));c.restore();
   c.strokeStyle='#ffdbb8';c.lineWidth=6;c.beginPath();c.moveTo(-222,0);c.lineTo(-418,540);c.stroke();c.restore();
  }
  cuts.forEach((at,i)=>{
   const n=t-at;if(n< -5||n>8)return;
   c.save();c.translate(dx,dy-size*(39-i%3*3));c.rotate((i%2?.44:-.43)*(A.facing||1));c.scale(side,1);
   const head=Math.max(-880,-n*128);c.globalAlpha=n<0?.85:(1-n/9)**2;
   for(const [color,w] of [['#20051c',16],['#ff3054',7],['#fff4ed',2.6]]){
    c.fillStyle=color;c.beginPath();c.moveTo(head-70,0);c.lineTo(head+196,-w);c.lineTo(head+1060,0);c.lineTo(head+154,w*.45);c.fill();
   }c.restore();
  });
 }
 function burstRing(c,x,y,q){
  if(q<=0||q>=1)return;
  c.save();c.translate(x,y);c.globalCompositeOperation='lighter';const r=1-(1-q)**3;
  for(let i=0;i<50;i++){
   const d=i%2?1:-1,h=80+i*97%510;
   c.save();c.translate(d*r*(36+i*47%342),0);c.rotate(d*(.06+.27*r));c.globalAlpha=(1-q)**2;
   const g=c.createLinearGradient(0,0,0,-h*r);g.addColorStop(0,'#beffcd');g.addColorStop(.32,'#11d98c');g.addColorStop(1,'rgba(2,122,101,0)');c.fillStyle=g;
   c.beginPath();c.moveTo(-15,0);c.lineTo(0,-h*r);c.lineTo(12,0);c.fill();c.restore();
  }
  c.globalAlpha=1-q;c.strokeStyle='#aeffe4';c.lineWidth=9*(1-q);c.beginPath();c.ellipse(0,0,670*r,76*r,0,0,Math.PI*2);c.stroke();c.restore();
 }
 */
 function draw(c,t,alreadyBare){
  const {PI,sin,cos,floor}=Math;
  // 128 BPM，主拍 1.32、1.79、2.26 … 7.88 秒。
  const b=(t-79)/28.125,k=b-floor(b),hit=(1-k)**4;
  const smooth=(a,n)=>{const u=Math.min(1,Math.max(0,(t-a)/n));return u*u*(3-2*u)};
  const focus=smooth(0,57)*(1-smooth(414,65));
  const palm=smooth(253,25)-smooth(327,24);
  const base=RIG.CHARS.hakari.gameScale||RIG_SCALE;
  const zoom=1+focus*(4.65/base-1)+4.05*palm/base,x=A.x,y=A.y;
  const px=480+(x-480)*(1-focus),py=270+(y-270)*(1-focus)+focus*192+212*palm;
  c.save();
  c.save();c.translate(px,py);c.scale(zoom,zoom);c.translate(-x,-y);renderBattleScene();c.restore();
  if(focus){
   // 末拍轮盘还在前景时，用贴身咒光掩住赌场与地图的交接。
   const veil=smooth(402,13)*(1-smooth(416,24));
   if(veil){
    c.save();c.globalAlpha=veil;const g=c.createRadialGradient(px,py-185,10,px,py-185,545);
    g.addColorStop(0,'#48e49e');g.addColorStop(.52,'#085644');g.addColorStop(1,'#021418');
    c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
   }
   const power=[1.45,.82,1,.78,1.35,1.12,1.4,.9,1.05,1.18,1.25,1.24,1.55][floor(b)]||1;
   const pulse=smooth(79,8)*(1-smooth(420,19)),kick=pulse*power*hit;
   c.save();c.translate(480,270);c.scale(1+.047*kick,1+.047*kick);c.rotate(.025*pulse*sin(b*PI));c.translate(-480,-270);
   jackpot(c,t,b,k,hit,palm,smooth);c.restore();
   const charge=smooth(62,17)*(1-smooth(418,39)),flare=smooth(69,10)-smooth(79,16);
   c.save();c.translate(px,py-212*palm);c.globalCompositeOperation='lighter';
   const glow=c.createRadialGradient(0,-196,10,0,-196,341);
   glow.addColorStop(0,'#56ffa5');glow.addColorStop(.53,'#087954');glow.addColorStop(1,'rgba(0,55,39,0)');
   c.globalAlpha=focus*(.17+.29*charge+.15*hit+flare*.15);c.fillStyle=glow;c.fillRect(-350,-540,700,700);
   for(let i=0;i<60;i++){
    const q=(i*.618+t*(.003+i%5*.001))%1,dx=(i%2?1:-1)*(77+i*53%163+q*76+sin(i+q*6)*27);
    c.globalAlpha=charge*sin(PI*q)*(.28+.28*hit);c.fillStyle=i%4?'#55ffaf':'#d4ffeb';
    c.save();c.translate(dx,-q*490);c.rotate(dx*.00081);c.fillRect(-2,0,2+i%5,5+i%6*5+flare*42);c.restore();
   }c.restore();
   const dance=smooth(79,10)*(1-smooth(402,17)),rise=smooth(75,13),rest=smooth(417,30);
   const step=smooth(151,18)-smooth(242,16),finish=smooth(340,19)-smooth(404,14);
   const m=groove(b),bounce=sin(PI*k)**2;
   const lift=.22-.19*smooth(65,10)+rise*2.45-.91*smooth(399,17);
   const pose=Object.assign({},rigPose(A)),u=smooth(38,23)*(1-rest);
   const target={lean:dance*(m[2]-.1*sin(2*PI*k)),armA:lift+dance*(m[0]-2.48),armB:-lift+dance*(m[1]+2.48),
    legA:.42+dance*(m[3]-.42),legB:-.42+dance*(m[4]+.42)};
   for(const key in target)pose[key]=(pose[key]||0)*(1-u)+target[key]*u;
   pose.sevenBare=alreadyBare||t>=79;
   pose.sevenDance=true;
   const size=base*zoom+.25*kick;
   const dx=px+(A.facing||1)*dance*m[5],dy=py+7*kick-(14+24*finish+9*step)*dance*bounce;
   surge(c,b,k,dx,py,power,pulse);
   c.save();c.translate(dx,dy);c.scale((A.facing||1)*size,size);
   if(step+finish>.01){for(const lag of [.32,.16]){const past=groove(b-lag);c.save();c.translate((past[5]-m[5])/size,0);c.globalAlpha=(.34-lag*.8)*(step+finish);c.globalCompositeOperation='lighter';RIG.draw(c,'hakari',null,Object.assign({},pose,{noShadow:true,lean:past[2],armA:past[0],armB:past[1]}));c.restore()}}
   RIG.draw(c,'hakari',null,pose);c.restore();
   if(!alreadyBare&&t>=79&&t<114){
    const q=(t-79)/35,spread=1-(1-q)**3,ch=RIG.CHARS.hakari;
    c.save();c.translate(px,py-173);
    for(let i=0;i<42;i++){
     const d=i%2?1:-1,a=sin(i*47)*1.1,dist=spread*(205+i*83%319),r=6+i*13%21;
     c.save();c.globalAlpha=1-smooth(92,21);
     c.translate(d*(i%3===0?55:12+i%31)+d*cos(a)*dist,(i*41%126)-63+sin(a)*dist+q*q*180);
     c.rotate(i+d*q*(5+i%8));c.fillStyle=i%3?ch.cloth:ch.clothDark;
     c.beginPath();c.moveTo(-r,-r*.53);c.lineTo(r*.2,-r*.8);c.lineTo(r*1.25,r*.33);c.lineTo(r*.32,r*.15);c.lineTo(-r*.46,r*.74);c.closePath();c.fill();
     c.strokeStyle='#64dcaa';c.lineWidth=1.2;c.beginPath();c.moveTo(-r,-r*.53);c.lineTo(r*.2,-r*.8);c.stroke();c.restore();
    }
    c.globalAlpha=1-smooth(79,13);c.strokeStyle='#aaffdb';c.lineWidth=8*(1-q);c.beginPath();c.ellipse(0,0,57+spread*409,72+spread*167,-.13,0,PI*2);c.stroke();c.restore();
   }
   c.globalAlpha=focus;c.fillStyle='#070911';c.fillRect(0,0,W,26);c.fillRect(0,H-26,W,26);
  }
  c.restore();
 }
 return {draw,prepare,sync,stop};
})();

