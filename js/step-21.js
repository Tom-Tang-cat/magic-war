
// 握腕、踏步、刺出、穿透、冲散、抽剑。
const verdictSounds={
 1:[['uraume_step',.28,.88]], 69:[['uraume_rush',.19,1.18]],
 94:[['flash',.53,1.31]],100:[['uraume_wall',.54,.78],['uraume_fall',.27,.83]],
 133:[['uraume_rush',.39,.82]],162:[['uraume_rush',.16,1.43]],171:[]
};
const executionRushPose={hideGavel:true,armA:1.72,armB:-1.06,legA:.65,legB:-.89,lean:.34};
// 从实际命中点受力滑开；墙边由日车承担剩余后坐，不改变实战碰撞。
function executionContact(f,k){
 const d=f.side,a=d*f.ax,b=d*f.bx,need=Math.max(0,47-(b-a)-Math.min(10,Math.abs(f.ay-f.by)/3))*k;
 const front=Math.max(0,(d>0?W:0)-22-b),back=Math.max(0,a-(d>0?0:-W)-22);
 const shove=Math.min(front,Math.max(need*.8,need-back));
 return [a-Math.min(back,need-shove),b+shove];
}
function drawVerdict(f,{C:c,box,line,halo,actor,u,s,out}){
 const t=f.t,d=f.side,black='#090810',gold='#ffcd54',white='#fff5ca';
 const rnd=i=>{const v=Math.sin(i*74.11+3)*11413;return v-Math.floor(v)};
 const hit=t>=94&&t<100;
 const load=s(12,62)-s(86,8),push=s(86,8)-s(158,20),rest=s(168,39);
 const stop=out(0,10),catchArm=s(0,14)-s(88,6),fling=out(100,6)-s(109,35),sink=s(123,40);
 const shock=t<100?0:Math.exp(-(t-100)/6),tremor=Math.sin(t*1.7)*load;
 // 以命中时的世界坐标为锚点；推镜只改变整个地图的投影。
 const z=1+1.85*s(0,42),scale=1;
 const [ax,bx]=executionContact(f,out(0,15)),ay=f.ay,by=f.by;
 const px=bx+4*fling-3*sink,py=by-50*scale;
 const mid=d*(ax+bx)/2,eye=Math.max(0,Math.min(H,(ay+by)/2));
 c.save();box(0,0,W,H,black);
 const kick=shock*Math.cos((t-100)*1.16);
 c.save();
 c.translate(mid-17*d*kick,eye+5*kick);c.scale(z,z);c.translate(-mid,-eye);
 const clock=(court&&court.exec?court.t-court.intro:COURT_DUR)+t;
 courtInner({t:clock,dur:clock+60,filmTime:clock,tier:CRIME_MAX});
 box(0,0,W,H,black,.34*(s(34,55)-s(160,55)));
 c.restore();courtVignette(c,1);
 c.translate(mid-17*d*kick,eye+5*kick);c.scale(z,z);c.translate(-mid,-eye);
 c.scale(d,1);
 if(hit)box(-960,-540,2880,1620,'#fffbee');
 for(const [x,y,a] of [[ax,ay,1],[bx,by,1-s(157,34)]]){c.save();c.globalAlpha=.45*a;c.fillStyle=black;c.beginPath();c.ellipse(x,y,22*scale,3*scale,0,0,7);c.fill();c.restore()}
 const layer=drawVerdict.layer||(drawVerdict.layer=document.createElement('canvas'));
 if(!layer.width||layer.width!==720){layer.width=720;layer.height=810}
 const g=layer.getContext('2d');g.setTransform(3,0,0,3,360,705);g.clearRect(-120,-235,240,270);
 const dark=a=>{g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=black;g.fillRect(-120,-235,240,270);g.restore()};
 const paint=(x,y)=>c.drawImage(layer,x-120,y-235,240,270);
 let grip;
 const rush=1-s(2,23),pose={hideGavel:true,verdictGrip:m=>{grip=[ax+(m.e-360)/3,ay+(m.f-705)/3]},
   armA:1.43-.34*load+.39*push-1.22*rest+.009*tremor,armB:-.56+.99*load-.76*push+.4*rest,
   legA:.16+.13*push,legB:-.19-.12*load-.22*push,lean:.13-.21*load+.15*push-.13*rest+.006*tremor};
 for(const key of ['armA','armB','legA','legB','lean'])pose[key]+=(executionRushPose[key]-pose[key])*rush;
 if(rush){for(let i=1;i<=3;i++)box(ax-26*i-6,ay-(f.swordY||40)*1.6,12,(f.swordY||40)*1.2,gold,.22/i*rush);
   for(let i=0;i<18;i++){const x=ax-8-rnd(i)*95-t*2,y=ay-7-65*rnd(i+46);c.save();c.globalAlpha=rush*.62;line(x,y,x+8+28*rnd(i+23),y,white,.7);c.restore()}}
 actor(false,0,0,scale,1,pose,g);
 if(hit)dark(1);paint(ax,ay);
 const [gx,gy]=grip||[ax+27,ay-51],hx=gx+(ax+34-gx)*rush,hy=gy+(ay-(f.swordY||40)-gy)*rush;
 const angle=Math.atan2(py-hy,Math.max(8,px-hx))*(1-rush)+rest*1.12;
 const enter=px-9*scale,tip=enter-4*(1-stop)+72*(s(91,5)-s(157,16));
 const blade=1.12*rush+(1-rush)*Math.max(.34,Math.hypot(Math.max(0,tip-hx),py-hy)/118)*(1-s(173,27));
 function sword(){if(!blade)return;c.save();c.translate(hx,hy);c.rotate(angle);drawExecSword(0,0,1,blade,true);c.restore()}
 // 抵住的一刻仅收束剑锋，不让长剑在正式贯穿前从背后露出。
 c.save();c.beginPath();c.rect(enter,-540,t<91?1+Math.max(0,hx+150-enter)*(1-out(0,10)):1920,1620);c.clip();sword();c.restore();
 if(t<212){
   g.clearRect(-120,-235,240,270);
   actor(true,0,0,scale,-1,{lean:.05+.07*catchArm+.15*(s(89,5)-out(100,4))-.59*fling+.25*sink,legA:.19+.1*fling,legB:-.19,
     armD:.39+.49*catchArm*s(12,36)-1.56*(out(102,7)-s(115,30))+.16*sink,armA:.12+.54*catchArm-.99*(out(104,9)-s(122,24)),
     armB:-.35-.32*load-.87*fling,armC:-.53-1.03*s(41,40)+1.32*s(103,52)-.61*fling},g);
   dark(hit?1:s(117,36)*.94);
   const windAngle=Math.max(-.48,Math.min(.38,Math.atan2(by-ay-8,Math.max(38,bx-ax))));
   if(t>129&&t<169){
     // 剑压沿身体向上下扩散，后缘先被吹开。每缕缺口都从模型自身裁去。
     g.save();g.translate(px-bx,py-by);g.rotate(windAngle);
     const edge=new Path2D();edge.moveTo(145,-110);
     for(let i=-110;i<=110;i++){
       const age=t-130-Math.abs(i)*.38-3*rnd(i+303)-1.6*Math.sin(i*.38);
       const x=age<0?145:65-155*Math.min(1,age/9);
       edge.lineTo(x,i);
     }
     edge.lineTo(145,110);edge.closePath();
     g.globalCompositeOperation='source-atop';g.strokeStyle='#ffcd54';g.lineWidth=2.1;g.stroke(edge);
     g.globalCompositeOperation='destination-out';g.fill(edge);g.restore();
   }
   if(t<169){c.save();c.globalAlpha=1-s(155,14);paint(bx,by);c.restore()}
   if(t>=119&&t<207){
     c.save();c.translate(px,py);c.rotate(windAngle);
     halo(0,0,35*(s(119,14)-s(134,17)),'#ffdf83dc');
     for(let i=0;i<510;i++){
       const h=(rnd(i+53)-.55)*106,start=131+Math.abs(h)*.38+8*rnd(i+71),v=u(start,24+23*rnd(i+18));
       if(v<=0||v>=1)continue;
       const ink=i%4!==0,curve=(rnd(i+92)-.5)*48,
         x=(rnd(i+29)-.45)*(42-Math.abs(h)*.42)+v*(95+192*rnd(i+421)),
         y=h+v*(h*.73+curve)-v*v*34,
         size=(ink?1.6+4.1*rnd(i+37):.9+1.9*rnd(i+37))*(1-v*.86);
       c.globalAlpha=Math.min(1,v*9)*(1-v*v);c.fillStyle=ink?(i%5?black:'#43252a'):(i%8?gold:white);
       c.save();c.translate(x,y);c.rotate((rnd(i+11)-.5)*(.45+v*4)-windAngle);
       c.fillRect(-size*.5,-size*.5,size,size);c.restore();
     }
     c.restore();
   }
   c.save();c.beginPath();c.rect(-1100,-540,1100+enter+4*rush,1620);c.clip();sword();c.restore();
 }
 if(hit||t>=100&&t<113){
   c.save();c.translate(px,py);c.rotate(angle);c.globalAlpha=hit?1:1-u(100,13);
   line(-500,0,500,0,gold,hit?1.8:3);line(-160,0,240,0,'white',.8);
   for(let j=0;j<26;j++){
     const a=(rnd(j)-.5)*1.4,r=13+randDist(j),len=10+60*rnd(j+47);
     c.save();c.rotate(a);c.fillStyle=j%3?gold:(hit?black:white);c.beginPath();c.moveTo(r,-.65);c.lineTo(r+len,0);c.lineTo(r,.65);c.fill();c.restore();
   }
   function randDist(j){return rnd(j+8)*26+out(100,13)*95}
   c.restore();
 }
 if(t<175){halo(enter,py,6+9*push+22*shock,'#ffbd4488');
 for(let i=0;i<57;i++){
   const burst=t>=94,v=burst?u(100+i%11,24+i%41):((t+i*13)%41)/41;
   if(v>=1)continue;const a=i*2.4,r=burst?10+v*86:v*18;
   const X=enter+Math.cos(a)*r+(burst?20+v*64:0),y=py+Math.sin(a)*r*.69;
   c.save();c.globalAlpha=Math.sin(Math.PI*v)*(burst?1:.68);line(X,y,X+Math.cos(a)*(burst?16:4),y+Math.sin(a)*5,i%2?gold:white,1+i%2);c.restore();
 }}
 c.restore();
}

