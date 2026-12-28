
const bloodPortraits=[0,1].map(i=>{const im=new Image();im.src='fx/choso-memory'+i+'.webp';return im});
function drawBloodMemory(f,{C,box,line,halo,caption,actor}){
  // 分镜分别重排时间，发射至后坐保留原速，避免跳过黑白定格。
  const F=f.t,unit=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
  const real=(a,n)=>ease(unit((F-a)/n));
  const t=F-Math.min(36,Math.max(0,F-265))-Math.min(6,Math.max(0,F-332));
  const u=(a,n)=>unit((t-a)/n),s=(a,n)=>ease(u(a,n)),out=(a,n)=>1-(1-u(a,n))**3;
  const close=real(233,50)-real(301,20);
  const {sin,cos,PI}=Math,d=f.side,ink='#08050e',scarlet='#e41a39';
  const mix=(a,b,p)=>a+(b-a)*p, pulse=(a,n)=>t<a?0:(1-u(a,n))**2;
  const intro=s(0,68),memory=s(39,63)-s(179,39),rise=s(171,34),pull=s(185,83);
  const reveal=s(259,29),veil=s(248,20)-s(291,18),snap=t>=270?1:0;
  const fade=s(368,30),fall=u(327,32)**2;
  const beat=[47,121,198,244].reduce((a,b)=>a+pulse(b,16),0);
  const kick=F<338?0:(1-real(338,13))*cos((F-338)*.81);
  const quake=2*(1-real(265,8))*(F>=265?1:0)+pulse(288,4)*4+pulse(359,12)*6;
  // 全程共用实际地图坐标。先拉到能看清射程，再沿射线推近受击者。
  const gap=Math.abs(f.bx-f.ax),wide=Math.max(1,Math.min(3.12,668/(gap+42))),focus=s(288,17);
  const z=mix(mix(mix(1+2.76*intro+.2*s(68,110)+1.07*pull,wide,reveal),3.32,focus),10.8,close);
  const anchor=f.ax,center=mix(28+99*pull,gap*wide*.5,reveal)+focus*(gap*3.32-54-gap*wide*.5);
  const ax=mix(mix(f.ax,480-d*center,intro),480-d*253,close),bx=ax+(f.bx-f.ax)*z;
  const ground=mix(mix(mix(mix(GROUND,438,intro)+30*pull,302+37*wide,reveal),431,focus),736,close);
  const ay=ground+(f.ay-GROUND)*(1-intro),by=ground+(f.by-GROUND)*(1-intro);
  const tired=s(12,43)-rise,brace=s(184,45)-s(256,10),release=out(282,6),spent=s(309,79);
  const aim=1-s(15,45)+s(205,60)-spent,tx=ax+d*z*(34-7*brace-5*tired),ty=ay-z*(44-14*tired-5*brace+2.7*close);
  function oval(x,y,w,h,col,rot=0){C.beginPath();C.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),rot,0,2*PI);C.fillStyle=col;C.fill()}
  function alpha(v,fn){if(v<=0)return;C.save();C.globalAlpha*=Math.min(1,v);fn();C.restore()}
  box(0,0,W,H,ink);C.save();C.translate(quake*sin(t*2)-d*18*kick,quake*cos(t*2.7)*.65+5*kick);
  if(kick){const punch=1+.11*(1-real(338,11));C.translate(bx,ty);C.scale(punch,punch);C.translate(-bx,-ty)}
  C.save();C.translate(ax,ground);C.scale(z,z);C.translate(-anchor,-GROUND);
  // 靠墙推近时用镜像延展画外的地图，避免为了填边移动脚下地面。
  const left=ax-anchor*z,right=left+W*z;
  if(left>0||right<W){
    C.save();C.translate(left>0?0:2*W,0);C.scale(-1,1);drawBackground();C.restore();
  }
  drawBackground();C.restore();
  box(-25,-25,1010,590,ink,.46*intro+.49*memory+.19*pull-.2*snap);
  if(veil)box(-24,-24,1010,590,ink,veil);
  if(close)box(-24,-24,1010,590,'#060409',close*.9);
  alpha(memory,()=>{halo(470,253,540,'#823631');halo(455,330,308,'#ffbb86')});
  alpha(.37*intro,()=>{const g=C.createRadialGradient(480,263,165,480,263,541);g.addColorStop(0,'transparent');g.addColorStop(1,'#080209');box(0,0,W,H,g)});
  // 三人围在兄长身后，脚底固定，搭肩时只转动重心。
  const offsets=[-176,226,87],depth=[17,31,9];
  function brothers(){
    for(let i=0;i<3;i++){
      const start=[65,77,91][i],enter=s(start,55),leave=s(157+i*10,32);
      const x=480+d*offsets[i],h=[365,308,292][i],yy=432-depth[i];
      alpha(.36*s(start-21,43)*(1-leave),()=>halo(x,yy-h*.55,h*.68,'#ffbb88'));
      alpha(enter*(1-leave)*.96,()=>{
        C.translate(x,yy);C.rotate(d*[.035,-.046,-.038][i]*s(start+8,64));C.translate(-x,-yy);
        if(i===2){actorYuji(x,yy,h);return}
        const im=bloodPortraits[i];if(!im.naturalWidth)return;
        const w=h*im.naturalWidth/im.naturalHeight;
        if(leave>0){
          C.beginPath();
          for(let j=0;j<54;j++){
            const px=x-w/2+w*j/54,edge=yy-leave*(h+38)+leave*32*sin(j*23);
            C.rect(px,yy-h,w/54+.6,Math.max(0,edge-yy+h));
          }
          C.clip();
        }
        C.drawImage(im,x-w/2,yy-h,w,h);
      });
    }
  }
  function actorYuji(x,y,h){
    const size=h/75*(RIG.CHARS.yuji.gameScale||RIG_SCALE);
    // 先合成整个人再渐显，避免半透明时头发、袖口、身体互相透出。
    let layer=drawBloodMemory.echo;
    if(!layer){layer=drawBloodMemory.echo=document.createElement('canvas');layer.width=640;layer.height=720;}
    const g=layer.getContext('2d');g.clearRect(0,0,640,720);g.save();g.translate(320,680);g.scale(-d*size*2,size*2);
    RIG.draw(g,'yuji',null,Object.assign(RIG.blank(),{armA:.2+1.24*s(115,34)-.12*s(149,12),armB:-.15,legA:.09,legB:-.09}));g.restore();
    C.drawImage(layer,x-160,y-340,320,360);
  }
  if(t>=47&&t<209)brothers();
  if(memory>0)for(let i=0;i<132;i++){
    const j=i%3,k=s(157+j*10+i%16,35),x=mix(480+d*offsets[j]+sin(i*46)*(95+23*cos(i)),tx,k),y=mix(430-(i*71+t*.65)%310,ty,k)-sin(PI*k)*58;
    alpha(memory*s(46+j*17,29)*(1-k)*(.2+.8*s(151,24))*(.54+.45*sin(t*.05+i)),()=>oval(x,y,1+j*.5+3*k,2+j*.5,k>.2?scarlet:'#ffaf8a'));
  }
  function spray(x,y,n,k,col){
    if(k<=0||k>=1)return;
    alpha(1-k,()=>{for(let i=1;i<=n;i++){
      const dx=sin(i*37)*k*(45+i%8*15),dy=-(45+i%6*15)*4*k*(1-k);
      oval(x+dx,y+dy,1+i%4,1+i%2,col,i+k*5);
    }});
  }
  const gather=s(184,26)*(1-s(250,17));
  alpha(gather,()=>{
    halo(tx,ty,145,'#9f062a');
    for(let i=0;i<7;i++){
      const side=i%2?1:-1,phase=t*.058+2.3*i;
      const point=(p)=>[tx+d*(side*(340+65*i)*p+sin(phase+p*5)*115*p),ty+(i%3===1?-1:1)*p*(235+80*cos(phase+p*4))+sin(phase+p*6)*92*sin(p*PI)];
      for(let j=0;j<35;j++){
        const p=j/35,a=point(p),b=point(p+1/35),w=(1.5+8*sin(phase+p*8)**4)*(1-.72*p);
        line(...a,...b,'#720b24',w);line(a[0],a[1]-w*.33,b[0],b[1]-w*.33,'#ff6467',w*.17);
      }
      for(let j=0;j<9;j++){
        const p=(10+j*.137+i*.11-t*.023)%1,a=point(p),b=point(p+.01),r=1+j%4;
        oval(a[0]+17*sin(j*9),a[1]+22*cos(i*j),r*2,r,j%3?scarlet:'#ffac88',Math.atan2(b[1]-a[1],b[0]-a[0]));
      }
    }
  });
  const hit=out(296,4)-s(302,19),bounce=sin(PI*u(359,12)),fallDir=gap<127?-1:1;
  const tilt=-.085*(s(292,3)-out(296,3))+.43*hit-.17*(s(305,17)-s(326,21))-fallDir*(1.57*fall-.06*bounce);
  const wound=bx+d*z*44*Math.tan(tilt*(1-fall)),entry=wound-d*8*z,exit=wound+d*10*z;
  function jet(x,X,w){
    for(const [width,col] of [[7,'rgba(232,0,52,.16)'],[3,'#88021d'],[1.6,scarlet],[.52,'#fff5e9']])line(x,ty,X,ty,col,w*width);
  }
  // 后段先画，躯干遮住中间一截；前段止于胸前。
  if(t>=296&&t<320)alpha(1-s(303,17),()=>{
    jet(wound,exit+d*1100*out(295,3),2+5*pulse(296,10));
    // 出口的破风扇面只持续一瞬，轮廓由身体遮住。
    const burst=u(296,12);
    alpha((1-burst)**2,()=>{
      for(let i=0;i<27;i++){
        const slope=sin(41*i)*(.08+.055*(i%7)),len=(52+i*9)*(1+burst*2.6),w=2+i%6;
        C.beginPath();C.moveTo(exit,ty-w);C.lineTo(exit+d*len,ty+slope*len);C.lineTo(exit,ty+w);
        C.fillStyle=i%5?'#ca062f':'#fff1cd';C.fill();
      }
    });
    for(let i=0;i<44;i++){
      const k=u(296+i%6,14+i%11),x=exit+d*(12*z+k*(100+i*8)),y=ty+sin(i*23)*k*116;
      if(k>0)alpha(1-k,()=>line(x,y,x+d*(12+i%8*6),y+sin(i*23)*12,i%4?'#d31336':'#ffb598',1+i%4));
    }
  });
  alpha((1-fade)*(snap?s(272,15):1-s(32,28)),()=>{
    const lag=out(299,6)-s(307,24);
    oval(bx-d*fallDir*42*z*fall,by,(24+19*fall)*z,2*z,'#110913');
    C.save();C.translate(bx,by-z*(19*fall+3*bounce));C.rotate(d*tilt);
    actor(true,0,0,z,-d,{armA:.2-.28*fall+.92*lag+.17*bounce,armB:-.32+.48*fall-.74*lag,armC:.35-.24*fall+.67*hit,armD:-.45+.36*fall-.85*hit,legA:.18+.32*hit,legB:-.16});C.restore();
    spray(bx-42*z*d*fallDir,by,38,u(359,23),'#ac9097');
  });
  if(fade&&fade<1)for(let i=0;i<122;i++){
    const k=u(365+i%17,27);alpha(s(365,8)*(1-k),()=>box(bx-d*fallDir*z*(i*31%79)+k*85,by-25-i%65-k*(97+i%128),2+i%5,2+i%3,i%4?'#96818a':'#ff7356'));
  }
  oval(ax,ay,25*z,2.3*z,'#100817');
  C.save();C.beginPath();C.rect(-32,-30,1030,ay+31);C.clip();
  const recoil=1.45*(out(287,4)-s(292,15)),breath=sin(t*.14)*.025;
  const tremor=.028*sin(F*1.79)*(real(205,32)-real(265,16));
  C.translate(ax,ay);C.rotate(d*(.095*tired-.08*recoil));
  actor(false,0,0,z,d,{bloodHands:t<60||(t>=193&&t<372),armA:1.29*aim+.13+.64*brace+.13*recoil+.06*beat+tremor,armB:1.83*(1-s(23,48)+s(192,68)-s(323,56))-.13+.24*brace-.24*recoil-tremor,legA:.17+.13*brace,legB:-.23-.12*brace,lean:.09*tired-.09*brace+.12*(release-spent)+breath});C.restore();
  // 两股血流从各自的残影出发，先绕上手臂，再收进同一点。
  for(const side of [-1,1])alpha(s(157,22)*(1-s(226,26)),()=>{
    const p=s(161+side*4,53),start=offsets[side<0?0:1];
    const pos=j=>{
      const k=mix(s(192,46),p,j),a=k*10+side*2+t*.11;
      const curl=sin(k*PI),coil=s(190,32)*(1-s(227,13));
      return [mix(480+d*start,tx,k)+d*side*56*curl*cos(a)-d*coil*(1-j)*91,mix(252,ty,k)+(66+side*27+22*sin(a))*curl+coil*21*sin(j*13+t*.26+side*1.57)];
    };
    for(let j=0;j<36;j++){
      const a=pos(j/36),b=pos((j+1)/36),w=1+9*sin(j*PI/36);
      line(...a,...b,side<0?'#a30931':'#e52c40',w);line(a[0],a[1]-w*.3,b[0],b[1]-w*.3,'#ffb599',1.3);
    }
  });
  if(t>=201&&t<288){
    const r=4+4*close+39*s(201,33)*(1-real(245,38)),seal=real(251,32),flare=(real(261,9)-real(273,10))+s(279,9);
    halo(tx,ty,1.9*r+22*flare+23*close,'#dc072a');
    const g=C.createRadialGradient(tx-r*.38,ty-r*.5,0,tx,ty,r);
    g.addColorStop(0,'#ffb1a0');g.addColorStop(.23,'#ea173c');g.addColorStop(.81,'#55021b');g.addColorStop(1,'#ff3753');oval(tx,ty,r,r,g);
    for(let i=0;i<3;i++)alpha((1-seal)*s(202,20),()=>{
      C.beginPath();C.ellipse(tx,ty,r*(1.36+i*.28),r*.61,i*1.16+t*.025,t*.13+i,t*.13+i+4.4);C.strokeStyle=i?'#f75460':'#ffdaca';C.lineWidth=1.65;C.stroke();
    });
    alpha(flare,()=>{oval(tx,ty,116*flare,1.2,'#ffd9ce');oval(tx,ty,5,5,'white')});
  }
  if(t<43||t>=288&&t<326){
    const a=t<43?1-s(1,32):1-s(303,16),w=t<43?6*a:1.7+4*pulse(294,10);
    alpha(a,()=>{
      const tip=snap?mix(tx,entry,u(287,5)):tx+d*1600;
      if((tip-tx)*d>0)jet(tx,tip,w);
      halo(tx,ty,36*a,'#ff3056');
      if(t>=292){
        halo(entry,ty,z*(9+16*pulse(292,9)),'#ff173e');
        if(t>=296)halo(exit+d*9*z,ty,z*(12+20*pulse(296,10)),'#ff5435');
      }
    });
    if(t>=292)alpha(1-s(315,11),()=>{
      oval(entry,ty,3*z,4*z,'#460a19');oval(entry,ty,1.6*z,2.7*z,scarlet);
      alpha(1-s(298,14),()=>oval(entry,ty,z,1.6*z,'#fff3cd'));
    });
  }
  if(t>=296&&t<330)for(let i=0;i<2;i++){
    const k=out(296+i*4,27);alpha(1-k,()=>{if(k){C.beginPath();C.ellipse(exit+d*(i*34+65*k),ty,5+39*k,10+180*k,d<0?PI:0,-1.42,1.42);C.strokeStyle='#ffdada';C.lineWidth=4*(1-k);C.stroke()}});
  }
  if(t>=302&&t<360)for(let i=0;i<84;i++){
    const k=u(302+i%15,39),x=bx+d*(i*57%417+110*k),y=ty+sin(i*8)*245*k+158*k*k;
    if(k)alpha(1-k,()=>line(x,y,x-d*(7+i%34),y-15*sin(i*8),i%3?'#270f21':'#ff6745',2+i%7));
  }
  if(F>=332&&F<338){
    const white=F<334;
    box(-30,-30,1020,600,white?'#fff9ec':'#07050b');
    C.save();C.filter=white?'brightness(0)':'brightness(0) invert(1)';
    C.translate(bx,by);C.rotate(d*tilt);actor(true,0,0,z,-d,{armA:.2,armB:-.32,armC:.35,armD:-.45,legA:.18,legB:-.16});C.restore();
    for(let i=0;i<64;i++){
      const a=i*2.4,r=110+(i*83)%213;
      line(wound+cos(a)*r,ty+sin(a)*r,wound+cos(a)*1150,ty+sin(a)*1150,white?ink:'#ede6df',.4+i%3);
    }
    if(!white){line(wound-d*1100,ty,F<336?wound:wound+d*1100,ty,'#ef002d',F<336?4:8);oval(wound,ty,27,6,'#ff2346');}
  }
  C.restore();const bars=34*intro;box(0,0,W,bars,ink);box(0,H-bars,W,bars,ink);
  caption(74,208,'弟弟们啊……再借给我一点力量吧。','#fff0df');
}

