
/* Protocol 11. The wire buffer contains real input exclusively, including
   while predicting. Never publish speculative hashes, scores or input logs. */
'use strict';
function rbCreate() {
  const stats = {predicted:0,corrections:0,depth:0,peak:0,stops:0};
  NETG.perf.rollback = stats;
  return {confirmed:0, limit:6, queue:[], active:null, barrier:0, stats,
    remote:ROOM.side === 'A' ? 'B' : 'A'};
}

// Undo fields in place: delayed callbacks close over the original actors and
// projectiles. Replacing them with JSON clones breaks both identity and cycles.
function rbSnapshot() {
  const vars = [battleFrame,frame,RNG_S,FX_S,A,B,CAST,particles,projectiles,floaters,slashes,domains,
    jogoVents,jogoMeteors,jogoFires,announcements,mahitoHumans,mahitoCharas,mahitoKikons,mahitoShatters,
    mgUnits,fxRings,bfBurst,pillars,shake,flashAlpha,flashColor,tojiSpearT,slowmo,mahoCine,duelFilm,
    camZoom,camZX,camZY,mahoraga,pending,BEAM_CLASH,_clashWas,kashiTrails,kashiGhosts,kashiLinks,kashiBlasts,
    lastRctMsg,clashHoldBeats,clash,playerDomWas,playerDomWho,court,slot,slotIntro,slotPending,slotLast,
    yutaSwords,yutaSwordTimer,yutaSwordGap,yutaWords,yutaPress,yutaOrbFx,yutaHalo,rikaShow,yutaWave,
    fugaFires,fugaBoss,fugaBeam,ryoGrabs,ryoDim,spaceWarns,naoyaCamera,shrineTick,gtUnits,gtSeq,
    _bwLaneA,_bwLaneOn,_mhHumanWorldFrame,NETG.inA,NETG.inB,NETG.prevA,NETG.prevB];
  const seen = new Set(), rows = [];
  function visit(o) {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (o instanceof Map || o instanceof Set) {
      const items = Array.from(o);
      rows.push([o,null,items]);
      for (const item of items) visit(item);
      return;
    }
    const array = Array.isArray(o), proto = Object.getPrototypeOf(o);
    if (!array && proto !== Object.prototype && proto !== null) return;
    const keys = Object.keys(o), values = [];
    if (!Object.isFrozen(o)) rows.push([o,keys,values,array ? o.length : -1]);
    for (const k of keys) { const v=o[k]; values.push(v); visit(v); }
  }
  for (const root of vars) visit(root);
  if(window.ActivityProgress)visit(window.ActivityProgress.round);
  for (const root of [BRAWL,BATTLE,BEAMS,BW_LANE,YR,rikaAnim,rikaAnimB]) visit(root);
  return function restore() {
    for (const [o,keys,values,len] of rows) {
      if (!keys) {
        o.clear();
        for (const item of values) { if (o instanceof Map) o.set(item[0],item[1]); else o.add(item); }
        continue;
      }
      if (len >= 0) o.length=len;
      const now=Object.keys(o);
      if (now.length!==keys.length || now.some((k,i)=>keys[i]!==k)) {
        const keep=new Set(keys);
        for (const k of now) if (!keep.has(k)) delete o[k];
      }
      for (let i=0;i<keys.length;i++) {
        const k=keys[i];
        if (!Object.is(o[k],values[i]) || !Object.prototype.hasOwnProperty.call(o,k)) o[k]=values[i];
      }
    }
    [battleFrame,frame,RNG_S,FX_S,A,B,CAST,particles,projectiles,floaters,slashes,domains,
      jogoVents,jogoMeteors,jogoFires,announcements,mahitoHumans,mahitoCharas,mahitoKikons,mahitoShatters,
      mgUnits,fxRings,bfBurst,pillars,shake,flashAlpha,flashColor,tojiSpearT,slowmo,mahoCine,duelFilm,
      camZoom,camZX,camZY,mahoraga,pending,BEAM_CLASH,_clashWas,kashiTrails,kashiGhosts,kashiLinks,kashiBlasts,
      lastRctMsg,clashHoldBeats,clash,playerDomWas,playerDomWho,court,slot,slotIntro,slotPending,slotLast,
      yutaSwords,yutaSwordTimer,yutaSwordGap,yutaWords,yutaPress,yutaOrbFx,yutaHalo,rikaShow,yutaWave,
      fugaFires,fugaBoss,fugaBeam,ryoGrabs,ryoDim,spaceWarns,naoyaCamera,shrineTick,gtUnits,gtSeq,
      _bwLaneA,_bwLaneOn,_mhHumanWorldFrame,NETG.inA,NETG.inB,NETG.prevA,NETG.prevB]=vars;
  };
}

function rbPrepare(f,slot) {
  const r=NETG.rb;
  if (NETG.peerPaused || !slot || !slot[ROOM.side]) return false;
  if (!r.queue.length && slot[r.remote]) {
    r.barrier=0;
    delete NETG.arrive[f];
    return true;
  }
  // Never predict across a round boundary, disconnection or a terminal hit.
  if (r.queue.length>=r.limit || r.barrier || (ROOM.peerLost && !NETG.clock) || ROOM.reconnect || NETG.desync ||
      BRAWL.phase!=='fight' || state!=='play' || !A || !B || (BRAWL.secs>0 && BRAWL.timerFrames<=1)) {
    if (r.stoppedAt!==f) { r.stats.stops++; r.stoppedAt=f; }
    return false;
  }
  const inputs={A:slot.A,B:slot.B};
  // Hold last input, never invent a fresh press. Edge detection still runs in netApplyFrame.
  if (!slot[r.remote]) inputs[r.remote]=r.remote==='A'?NETG.prevA:NETG.prevB;
  r.active={f,inputs,undo:rbSnapshot(),sounds:[],digest:null};
  r.stats.predicted++;
  return true;
}

function rbAbortPrediction() {
  const r=NETG.rb,first=r.queue[0] || r.active;
  r.active=null; r.queue.length=0; r.limit=0;
  first.undo();
  setNetNotice('预测异常，本局已切回等待真实输入',4500);
}

function rbFinish() {
  const r=NETG.rb,entry=r.active;
  if (BRAWL.phase!=='fight' || A.hp<=0 || B.hp<=0) {
    entry.undo();
    r.active=null;
    r.barrier=entry.f;
    return false;
  }
  if (entry.f%SYNC_EVERY===0) entry.digest=netSyncDigest();
  r.active=null;
  r.queue.push(entry);
  return true;
}

function rbReconcile() {
  const r=NETG.rb;
  while (r.queue.length) {
    const e=r.queue[0],slot=NETG.buf[e.f];
    if (!slot[r.remote]) return;
    if (netEncodeInput(slot[r.remote])!==netEncodeInput(e.inputs[r.remote]) ||
        (NETG.clock && netEncodeInput(slot[ROOM.side])!==netEncodeInput(e.inputs[ROOM.side]))) {
      const start=performance.now(),target=battleFrame;
      r.stats.corrections++;
      r.stats.depth=Math.max(r.stats.depth,r.queue.length);
      e.undo();
      r.queue.length=0; r.barrier=0;
      // No netCanStep inside this loop: don't sample live controls or send inputs twice.
      while (battleFrame<target) {
        const f=battleFrame+1;
        if (!rbPrepare(f,NETG.buf[f])) break;
        update();
        if (battleFrame!==f || netAfterFrame()===false || BRAWL.phase!=='fight') break;
      }
      r.stats.peak=Math.max(r.stats.peak,performance.now()-start);
      return;
    }
    r.queue.shift(); r.confirmed=e.f;
    netLogInput(e.f,slot.A,slot.B);
    delete NETG.buf[e.f]; delete NETG.arrive[e.f];
    for (const [k,args] of e.sounds) sfx[k].apply(sfx,args);
    if (e.digest) {
      netSyncCompare(e.f,e.digest,true);
      netSend({t:'hash',match:ROOM.match,frame:e.f,value:e.digest.value});
    }
  }
}

