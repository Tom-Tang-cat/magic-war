
// 仅在本机采样，绝不使用网络到帧率判定设备性能。
(function(){
  'use strict';
  const key='xxjz.net.bench.v1', day=()=>Math.floor((Date.now()+28800000)/86400000);
  let mark=null, busy=false;
  try { mark=JSON.parse(localStorage.getItem(key)); } catch(_){}
  function ready(){return !busy && !!mark && mark.day===day() && Number.isFinite(mark.fps) && mark.fps>=55 && ['low','mid','high'].includes(mark.q);}
  function limit(q){return mark && QUALITY_CAPS[mark.q]<QUALITY_CAPS[q]?mark.q:q;}
  function save(value){mark=value;try{localStorage.setItem(key,JSON.stringify(value));}catch(_){}}
  // 独立画布与状态，不切换游戏模式、不读对手数据、不消耗战斗随机数。
  function scene(canvas,q){
    const w=battleCanvasWidth(cv.clientWidth||960,Math.min(window.devicePixelRatio||1,2),QUALITY_CAPS[q]);
    canvas.width=w;canvas.height=Math.round(w*9/16);
    const c=canvas.getContext('2d'), light=q==='low';
    const sparks=Array.from({length:light?48:104},(_,i)=>({x:480,y:330,vx:Math.cos(i*2.4)*(3+i%7),vy:-2-i%12,age:i%34}));
    return function(t){
      c.setTransform(w/960,0,0,w/960,0,0);
      if(!drawBrawlHyMapTo(c,'kyoto-3',t/1000,true)){c.fillStyle='#15152b';c.fillRect(0,0,960,540);}
      const d=70+Math.abs(Math.sin(t*.003))*145;
      for(let i=0;i<2;i++){
        const sign=i?-1:1,k=i?'yuji':'gojo',s=(RIG.CHARS[k].gameScale||RIG_SCALE)*1.45;
        c.save();c.translate(480-sign*d,440);c.scale(s*sign,s);RIG.draw(c,k,null,RIG.walkOf(k,t*.009));c.restore();
      }
      c.save();c.globalCompositeOperation='lighter';
      if(!light){c.shadowBlur=8;c.shadowColor='#7ceaff';}
      for(const p of sparks){
        p.x+=p.vx;p.y+=p.vy;p.vy+=.55;
        if(++p.age>=34||p.y>445||(Math.abs(Math.abs(p.x-480)-d)<7 && p.y>310)){p.x=480;p.y=345;p.vy=-4-Math.abs(p.vx);p.age=0;}
        c.fillStyle=p.vx<0?'#51baff':'#ff916c';c.fillRect(p.x,p.y,p.vx*1.8,3);
      }
      c.restore();
    };
  }
  function check(done){
    if(busy||ROOM.channel||ROOM.busy||NETG.on)return;
    busy=true;
    const root=document.createElement('div');root.id='netPerfDialog';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;background:#090917fa;z-index:2147483645;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;font:15px/1.55 sans-serif;touch-action:none';
    root.innerHTML='<b style="color:#ffdc82;font-size:18px">联机性能检测 · 最低 55 FPS</b><canvas style="width:auto;height:42%;max-width:86%;margin:8px;box-shadow:none"></canvas><p style="max-width:90%"></p><div><button type="button">重新检测</button><button type="button">返回主菜单</button></div>';
    const canvas=root.querySelector('canvas'),text=root.querySelector('p'),buttons=root.querySelectorAll('button');
    for(const b of buttons)b.style.cssText='margin:6px;padding:7px 16px;border:1px solid #ac90ea;background:#30274c;color:white;font-size:14px;cursor:pointer';
    document.body.appendChild(root);
    let raf=0, running=false, closed=false;
    function stop(){running=false;cancelAnimationFrame(raf);canvas.width=canvas.height=1;canvas.style.display='none';buttons[0].style.display='';}
    function close(){closed=true;stop();root.remove();busy=false;document.removeEventListener('visibilitychange',interrupt);window.removeEventListener('resize',interrupt);document.removeEventListener('keydown',keyDown,true);}
    function exit(){close();if(!roomScreen.hidden)backFromFriendRoom();}
    function keyDown(e){if(e.key==='Escape')exit();if(e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ')e.preventDefault();e.stopImmediatePropagation();}
    function interrupt(){if(running){stop();text.textContent='检测中断，请保持游戏在前台、屏幕方向不变，重新检测。';}}
    function fail(e){stop();console.error('net benchmark',e);text.textContent='检测未完成，请重新检测或重新打开游戏。';}
    function run(q,retry){
      running=true;canvas.style.display='block';buttons[0].style.display='none';
      let draw,start=null,n=0,last=-1,first=null;
      try{draw=scene(canvas,q);}catch(e){fail(e);return;}
      function tick(t){
        if(closed||!running)return;
        if(document.hidden){interrupt();return;}
        try{
          if(first===null)first=t;
          draw(t);
          if(t-first>=800){if(start===null)start=t;else n++;}
          const elapsed=start===null?0:t-start, sec=Math.ceil((4200-elapsed)/1000);
          if(last!==sec){last=sec;text.textContent=(retry?'低画质复测':'正在模拟对战')+' · 请保持前台 · '+Math.max(0,sec)+' 秒';}
          if(elapsed<4200){raf=requestAnimationFrame(tick);return;}
          const fps=n*1000/elapsed;
          if(fps<55&&!retry){run('low',true);return;}
          if(fps<55){save(null);stop();text.textContent='低画质实测 '+(Math.floor(fps*10)/10)+' FPS，暂不能联机。请关闭省电模式、清理后台后重试。单机不受影响。';return;}
          save({day:day(),q,fps});close();done();
          sysToast('联机检测通过 · '+Math.floor(fps)+' FPS'+(retry?' · 联机使用低画质':''),2200);
        }catch(e){if(closed)throw e;fail(e);}
      }
      raf=requestAnimationFrame(tick);
    }
    buttons[0].onclick=()=>run(qualityNow(),false);buttons[1].onclick=exit;
    document.addEventListener('keydown',keyDown,true);document.addEventListener('visibilitychange',interrupt);window.addEventListener('resize',interrupt);
    run(qualityNow(),false);
  }
  window.NetGate={ready,check,limit};
  const button=document.getElementById('netRetest');
  button.style.cssText='background:#342953;color:#ffdc82;border:1px solid #856aa9;border-radius:4px;font:inherit;cursor:pointer';
  button.onclick=()=>check(openFriendRoom);
})();

