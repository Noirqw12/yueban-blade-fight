// mod.js — 联机：透明转发原版服务器（修改器锁定）；createBot：本地人机模拟（修改器生效）
'use strict';
(function () {
  const UPSTREAM = (location.protocol === 'https:' ? 'wss://' : 'ws://') + '43.248.3.158:20102/';
  const OrigWS = window.WebSocket;
  if (!OrigWS) return;

  /* ===== 常量（对齐原版 game.js） ===== */
  const GROUND_Y = 935, MOVE_SPEED = 490, JUMP_VY = -860, GRAVITY = 2240;
  const ARENA_MIN = 240, ARENA_MAX = 4040;
  const HERO_HP = { blade: 105, tea: 110, heavy: 130, ninja: 88, brawler: 112 };

  /* ===== 修改器状态（仅本地人机） ===== */
  const mod = { god:false, dmg:1, spd:1, noCd:false, ultRage:false, infJump:false, autoRage:false, freeze:false, oneShot:false };

  /* ===== 本地模拟状态 ===== */
  const sim = {
    active:false, phase:'lobby', phaseT:0, time:0, winner:null,
    myHero:'blade', myName:'月半刀客', botHero:'blade',
    blue:null, red:null, keys:{left:false,right:false,jump:false},
    winBlue:0, winRed:0, events:[], timer:null, shim:null,
  };

  function makeFighter(side, x, hero) {
    const hp = HERO_HP[hero] || 105;
    return { side, x, y:GROUND_Y, vx:0, vy:0, f:side==='blue'?1:-1,
      hp, mh:hp, hr:hero, sp:100, rg:0, wp:'knife', bl:0,
      st:'idle', ak:null, cs:0, ci:0, ct:0, ar:0, db:0, sb:0, sl:0, sn:0, tt:0, cb:0, wn:0, sq:0,
      _t:0, _hit:false, _ai:0, _plan:'approach' };
  }
  function resetRound() {
    sim.blue = makeFighter('blue', 2160, sim.myHero);
    sim.red = makeFighter('red', 2660, sim.botHero);
    sim.blue.wn = sim.winBlue; sim.red.wn = sim.winRed;
    sim.phase='lobby'; sim.phaseT=0; sim.time=0; sim.winner=null; sim.events=[];
  }
  function pack(f) {
    return { x:Math.round(f.x), y:Math.round(f.y), vx:Math.round(f.vx), vy:Math.round(f.vy), f:f.f,
      hp:Math.ceil(f.hp), mh:f.mh, hr:f.hr, sp:f.sp, rg:Math.round(f.rg), wp:f.wp, bl:f.bl,
      st:f.st, ak:f.ak, cs:f.cs, ci:+f.ci.toFixed(2), ct:+f.ct.toFixed(2), ar:f.ar, db:f.db,
      sb:f.sb, sl:f.sl, sn:f.sn, tt:f.tt, cb:f.cb, wn:f.wn, sq:f.sq };
  }
  const emit = ev => sim.events.push(ev);

  function hit(att, vic, kind) {
    const base = {light:8, heavy:20, iaido:22, tea:12, ult:39}[kind] || 8;
    let dmg = base;
    if (att.side==='blue') { dmg *= mod.dmg; if (mod.oneShot) dmg = 9999; }
    if (vic.side==='blue' && mod.god) return;
    if (vic.hp<=0) return;
    if (vic.st==='parry') {
      att.st='hitstun'; att._t=.55; att.vx=-att.f*400;
      emit({kind:'parry',perfect:true,x:vic.x,y:vic.y-90,side:vic.side}); return;
    }
    vic.hp = Math.max(0, vic.hp-dmg); vic.bl=Math.min(5,vic.bl+1);
    vic.st='hitstun'; vic._t=(kind==='heavy'||kind==='ult')?.45:.28;
    vic.vx=att.f*(kind==='heavy'?480:200); vic.vy=-160;
    att.rg=Math.min(100,att.rg+(kind==='heavy'?18:8));
    emit({kind:'hit',victim:vic.side,x:vic.x,y:vic.y-90,dir:att.f,dmg:Math.round(dmg),
      heavy:kind==='heavy',crit:kind==='iaido',skill:kind==='iaido'?'iaido':undefined,
      comboStep:att.cs,armored:vic.ar});
    if (vic.hp<=0) ko(att,vic);
  }
  function ko(winner, loser) {
    loser.st='dead'; loser.vy=-420; loser.vx=winner.f*300;
    sim.phase='ko'; sim.winner=winner.side;
    if (winner.side==='blue') sim.winBlue++; else sim.winRed++;
    emit({kind:'ko',winner:winner.side,loser:loser.side,x:loser.x,y:loser.y-90,
      winnerName:winner.side==='blue'?sim.myName:'AI',loserName:loser.side==='blue'?sim.myName:'AI',weaponName:'小刀'});
  }
  function startAttack(f, action) {
    if (f.st==='hitstun'||f.st==='dead') return;
    if (action==='parry') { f.st='parry'; f._t=.28; return; }
    if (action==='iaido') {
      if (f.ci>0 && !(f.side==='blue'&&mod.noCd)) return;
      f.st='iaidoWindup'; f.ak='iaido'; f._t=0; f.ci=5;
      emit({kind:'iaidoCharge',x:f.x,y:f.y-90,side:f.side}); return;
    }
    if (action==='tea') {
      if (f.ct>0 && !(f.side==='blue'&&mod.noCd)) return;
      f.st='teaHeal'; f.ak='tea'; f._t=0; f.ct=7;
      f.hp=Math.min(f.mh,f.hp+22); f.rg=Math.min(100,f.rg+15);
      emit({kind:'teaSelfHeal',x:f.x,y:f.y-90,heal:22,side:f.side}); return;
    }
    if (action==='ult') {
      if (f.rg<100 && !(f.side==='blue'&&mod.ultRage)) return;
      f.st='ultCharge'; f.ak='ult'; f._t=0; f.rg=0;
      emit({kind:'ultStart',hero:f.hr,side:f.side,x:f.x,y:f.y-90,name:f.side==='blue'?sim.myName:'AI'}); return;
    }
    if (action==='light') { f.cs=(f.cs%3)+1; f.st='windup'; f.ak='light'; f._t=0; f._hit=false; return; }
    if (action==='heavy') { f.cs=0; f.st='windup'; f.ak='heavy'; f._t=0; f._hit=false; }
  }

  function tickFighter(f, foe, dt, isPlayer) {
    if (isPlayer && mod.noCd) { f.ci=0; f.ct=0; } else { f.ci=Math.max(0,f.ci-dt); f.ct=Math.max(0,f.ct-dt); }
    if (isPlayer && mod.autoRage) f.rg=100;
    if (f.st==='hitstun') { f._t-=dt; if(f._t<=0)f.st='idle'; }
    else if (f.st==='parry') { f._t-=dt; if(f._t<=0)f.st='idle'; }

    if (['windup','active','iaidoWindup','iaidoDash','teaHeal','ultCharge','ultActive'].includes(f.st)) {
      f._t+=dt;
      if (f.st==='windup') {
        if (f._t>=(f.ak==='heavy'?.25:.12)) { f.st='active'; f._t=0;
          emit({kind:'slash',side:f.side,x:f.x+f.f*80,y:f.y-90,facing:f.f,attackKind:f.ak,comboStep:f.cs,weapon:f.wp}); }
      } else if (f.st==='active') {
        const range=f.ak==='heavy'?150:120;
        if (!f._hit && Math.abs(foe.x-f.x)<range && Math.sign(foe.x-f.x)===f.f) { f._hit=true; hit(f,foe,f.ak); }
        if (f._t>=.14) { f.st='idle'; f.ak=null; }
      } else if (f.st==='iaidoWindup') {
        if (f._t>=.1) { f.st='iaidoDash'; f._t=0; f.vx=f.f*900;
          emit({kind:'iaidoDash',side:f.side,x1:f.x,x2:f.x+f.f*400,y:f.y-90,facing:f.f}); }
      } else if (f.st==='iaidoDash') {
        if (Math.abs(foe.x-f.x)<220 && Math.sign(foe.x-f.x)===f.f && !f._hit) { f._hit=true; hit(f,foe,'iaido'); }
        if (f._t>=.25) { f.st='idle'; f.ak=null; f.vx=0; }
      } else if (f.st==='teaHeal') {
        if (f._t>=.5 && Math.abs(foe.x-f.x)<200) { foe.vx=f.f*420; foe.vy=-200; foe.st='hitstun'; foe._t=.3; }
        if (f._t>=.6) { f.st='idle'; f.ak=null; }
      } else if (f.st==='ultCharge') { if (f._t>=.5) { f.st='ultActive'; f._t=0; } }
      else if (f.st==='ultActive') {
        if (!f._hit && Math.abs(foe.x-f.x)<420) { f._hit=true; hit(f,foe,'ult'); }
        if (f._t>=.4) emit({kind:'ultSlash',hero:f.hr,side:f.side,x:foe.x,y:foe.y-90,facing:f.f,final:f._t>=1.0});
        if (f._t>=1.4) { f.st='idle'; f.ak=null; }
      }
    }

    const free=['idle','move','jump'].includes(f.st);
    if (free) {
      let mv=0;
      if (isPlayer) {
        const spd=MOVE_SPEED*(mod.spd||1);
        if (sim.keys.left)mv-=1; if(sim.keys.right)mv+=1;
        f.vx=mv*spd; f.f=mv!==0?mv:f.f;
        if (sim.keys.jump && (f.y>=GROUND_Y-1||mod.infJump)) { f.vy=JUMP_VY; sim.keys.jump=false; }
      } else if (!mod.freeze) {
        const d=foe.x-f.x; const dist=Math.abs(d);
        f.f=Math.sign(d)||f.f;
        if (f._plan==='approach') {
          if (dist>100) { f.vx=Math.sign(d)*MOVE_SPEED*.85; }
          else { f.vx=0; f._ai-=dt;
            if (f._ai<=0) { f._ai=.3+Math.random()*.35; const r=Math.random();
              f._plan = r<.62?'light' : r<.84?'heavy' : r<.95?'parry' : 'retreat'; } }
        }
        if (f._plan==='light'){startAttack(f,'light'); f._plan='approach';}
        else if (f._plan==='heavy'){startAttack(f,'heavy'); f._plan='approach';}
        else if (f._plan==='parry'){startAttack(f,'parry'); f._plan='approach';}
        else if (f._plan==='retreat'){f.vx=-Math.sign(d)*240; f._plan='approach';}
      } else f.vx=0;
      if (f.y<GROUND_Y) f.st='jump';
      else if (!['windup','active','iaidoWindup','iaidoDash','teaHeal','ultCharge','ultActive','parry','hitstun'].includes(f.st)) f.st = Math.abs(f.vx)>10 ? 'move' : 'idle';
    }

    f.vy+=GRAVITY*dt; f.y+=f.vy*dt; f.x+=f.vx*dt;
    if (f.y>=GROUND_Y) { if(f.vy>300)emit({kind:'land',x:f.x,y:GROUND_Y}); f.y=GROUND_Y; f.vy=0; }
    f.x=Math.max(ARENA_MIN,Math.min(ARENA_MAX,f.x));
  }

  function simTick() {
    if (!sim.active) return;
    const dt=.04;
    if (sim.phase==='countdown') { sim.phaseT-=dt; if(sim.phaseT<=0){sim.phase='fight';emit({kind:'fightBegin'});} }
    else if (sim.phase==='fight') {
      sim.time+=dt;
      tickFighter(sim.blue,sim.red,dt,true);
      tickFighter(sim.red,sim.blue,dt,false);
      const d=sim.red.x-sim.blue.x;
      if (Math.abs(d)<70&&Math.abs(d)>0){const p=(70-Math.abs(d))/2;sim.blue.x-=Math.sign(d)*p;sim.red.x+=Math.sign(d)*p;}
    }
    sim.shim.deliver({type:'s',ph:sim.phase,pt:Math.max(0,sim.phaseT),mt:sim.time,w:sim.winner,bf:1,
      st:[1265,935,0,0],b:pack(sim.blue),r:pack(sim.red),pr:[],pks:[],ev:sim.events.splice(0)});
  }

  /* ===== 人机房生命周期 ===== */
  function enterBotRoom(name, hero) {
    sim.active=true; sim.mode='bot'; sim.myName=name||'月半刀客'; sim.myHero=hero||'blade';
    sim.botHero=['blade','tea','heavy','ninja','brawler'][Math.floor(Math.random()*5)];
    resetRound();
    const code=String(Math.floor(1000+Math.random()*9000));
    sim.shim.deliver({type:'joined',code,side:'blue',isBot:true});
    sim.shim.deliver({type:'roomState',code,isBot:true,phase:'lobby',round:1,
      chat:[{color:'#ffb84d',text:'[系统] 本地人机房：修改器已启用，仅影响本局。'}],
      slots:{blue:{name:sim.myName,hero:sim.myHero,ready:false,isBot:false,wins:sim.winBlue},
             red:{name:'AI·'+sim.botHero,hero:sim.botHero,ready:true,isBot:true,wins:sim.winRed}}});
    sim.timer=setInterval(simTick,40);
    setPanelMode('bot');
  }
  function botReady() {
    if (sim.phase==='lobby') {
      sim.phase='countdown'; sim.phaseT=3;
      sim.shim.deliver({type:'roomState',phase:'countdown',slots:{
        blue:{name:sim.myName,hero:sim.myHero,ready:true,isBot:false,wins:sim.winBlue},
        red:{name:'AI',hero:sim.botHero,ready:true,isBot:true,wins:sim.winRed}}});
    } else if (sim.phase==='ko') {
      resetRound(); sim.phase='countdown'; sim.phaseT=3;
      sim.shim.deliver({type:'roomState',phase:'countdown',slots:{
        blue:{name:sim.myName,hero:sim.myHero,ready:true,isBot:false,wins:sim.winBlue},
        red:{name:'AI',hero:sim.botHero,ready:true,isBot:true,wins:sim.winRed}}});
    }
  }
  function exitBotRoom() {
    sim.active=false; sim.mode='online'; clearInterval(sim.timer);
    if (sim.shim) sim.shim.mode='online';
    sim.shim.deliver({type:'left',rooms:[],online:1});
    setPanelMode('online');
  }
  function botOnSend(raw) {
    let m; try{m=JSON.parse(raw);}catch{return;}
    switch(m.type){
      case 'ping': sim.shim.deliver({type:'pong',ts:m.ts}); break;
      case 'selectHero': sim.myHero=m.hero||sim.myHero; break;
      case 'ready': botReady(); break;
      case 'leaveRoom': exitBotRoom(); break;
      case 'chat': break;
      case 'input':
        if(m.keys){sim.keys.left=!!m.keys.left;sim.keys.right=!!m.keys.right;sim.keys.jump=!!m.keys.jump;}
        if(m.action){
          if(m.action==='weapon'&&m.weapon){sim.blue.wp=m.weapon;emit({kind:'weaponSwap',side:'blue',x:sim.blue.x,y:sim.blue.y-90,name:m.weapon});}
          else startAttack(sim.blue,m.action);
        }
        break;
    }
  }

  /* ===== Shim WebSocket：online 转发上游 / bot 本地合成 ===== */
  function ShimWS() {
    this.onopen=null; this.onmessage=null; this.onclose=null; this.onerror=null;
    this.readyState=1; this.mode='online'; this.real=null;
  }
  ShimWS.prototype.connectReal=function(){
    if (this.real) return;
    const s=this;
    this.real=new OrigWS(UPSTREAM);
    this.real.onopen=()=>{s.readyState=1;s.onopen&&s.onopen();};
    this.real.onmessage=ev=>{ if(s.mode==='online') s.onmessage&&s.onmessage(ev); };
    this.real.onclose=()=>{s.readyState=3;s.onclose&&s.onclose();};
    this.real.onerror=e=>{s.onerror&&s.onerror(e);};
  };
  let inbound=null;
  ShimWS.prototype.deliver=function(obj){ const ev={data:JSON.stringify(obj)}; if(this.onmessage) this.onmessage(ev); else if(inbound) inbound(ev); };
  ShimWS.prototype.send=function(raw){
    let m; try{m=JSON.parse(raw);}catch{ if(this.real&&this.real.readyState===1)this.real.send(raw); return; }
    if (this.mode==='bot'){ botOnSend(raw); return; }
    if (m.type==='createBot'){
      this.mode='bot'; this.readyState=1; sim.shim=this;
      if (this.onopen) this.onopen();
      enterBotRoom(m.name,m.hero); return;
    }
    this.connectReal();
    if (this.real.readyState===1) this.real.send(raw);
  };
  ShimWS.prototype.close=function(){ this.real&&this.real.close(); };

  try {
    window.WebSocket=function(url,protocols){ const s=new ShimWS(); return s; };
    window.WebSocket.prototype=OrigWS.prototype;
  } catch(e) { /* 内核禁止替换 WebSocket 时，由 game.js 钩子接管人机 */ }

  /* ===== 修改器面板 ===== */
  function injectPanel(){
    if(document.getElementById('mod-panel'))return;
    const css=document.createElement('style');
    css.textContent=`
#mod-panel{font-size:14px}
@media (orientation: landscape){
  #mod-panel{width:min(300px,46vw)!important;max-height:94vh!important;top:10px!important;right:10px!important;padding:10px 12px!important}
  #mod-panel h3{font-size:14px!important;margin-bottom:2px!important}
  #mod-panel>div{margin:5px 0!important}
  #mod-panel button{padding:7px 6px!important;font-size:12px!important}
  #mod-toggle{top:8px!important;right:10px!important;padding:7px 12px!important;font-size:13px!important}
}`;
    document.head.appendChild(css);
    const wrap=document.createElement('div');
    wrap.innerHTML=`
    <div id="mod-panel" style="position:fixed;top:74px;right:14px;width:min(268px,74vw);max-height:78vh;overflow-y:auto;z-index:9999;background:rgba(15,19,27,.94);border:2px solid #ff8c2b;border-radius:16px;padding:14px;backdrop-filter:blur(6px);font-family:sans-serif;display:none;">
      <h3 style="font-size:16px;color:#ffb347;margin:0 0 2px;display:flex;justify-content:space-between;align-items:center;">🛠 修改器 <span style="font-size:11px;color:#8fa3b8">仅人机本地</span><span id="mod-close" style="cursor:pointer;color:#ff8c2b;font-size:18px;line-height:1;padding:0 4px;">✖</span></h3>
      <div id="mod-lock" style="font-size:11px;color:#8fa3b8;margin-bottom:10px;">联机模式修改器已锁定。</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>无敌免伤</label><input type="checkbox" id="m-god"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>伤害倍率</label>
        <select id="m-dmg" style="background:#243144;color:#fff;border:1px solid #334155;border-radius:8px;padding:3px 6px;">
          <option value="1" selected>x1</option><option value="2">x2</option><option value="5">x5</option><option value="10">x10</option><option value="9999">秒杀</option></select></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>移速倍率 <span id="m-spdv">1.0</span></label><input type="range" id="m-spd" min="1" max="3" step="0.1" value="1" style="width:96px;accent-color:#ff8c2b;"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>技能无CD</label><input type="checkbox" id="m-nocd"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>大招免怒气</label><input type="checkbox" id="m-ultrage"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>无限跳跃</label><input type="checkbox" id="m-infjump"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>自动满怒</label><input type="checkbox" id="m-autorage"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>冻结敌人</label><input type="checkbox" id="m-freeze"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:7px 0;font-size:14px;color:#e8eef5;"><label>敌人一击死</label><input type="checkbox" id="m-oneshot"></div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
        <button id="b-heal" style="flex:1 1 45%;padding:9px 6px;font-size:13px;border-radius:10px;border:1px solid #3a4a5e;background:#243144;color:#fff;cursor:pointer;">💚 回满生命</button>
        <button id="b-rage" style="flex:1 1 45%;padding:9px 6px;font-size:13px;border-radius:10px;border:1px solid #3a4a5e;background:#243144;color:#fff;cursor:pointer;">🔥 立即满怒</button>
        <button id="b-ko" style="flex:1 1 45%;padding:9px 6px;font-size:13px;border-radius:10px;border:1px solid #3a4a5e;background:#243144;color:#fff;cursor:pointer;">💥 直接 KO</button>
        <button id="b-reset" style="flex:1 1 45%;padding:9px 6px;font-size:13px;border-radius:10px;border:1px solid #3a4a5e;background:#243144;color:#fff;cursor:pointer;">↺ 重置</button>
      </div>
    </div>
    <button id="mod-toggle" style="position:fixed;top:14px;right:14px;z-index:10000;padding:9px 16px;font-size:14px;font-weight:700;background:#243144;color:#ffb347;border:2px solid #ff8c2b;border-radius:12px;cursor:pointer;">⚙ 修改器</button>`;
    document.body.appendChild(wrap);
    const $=id=>document.getElementById(id);
    $('m-god').onchange=e=>mod.god=e.target.checked;
    $('m-dmg').onchange=e=>mod.dmg=parseFloat(e.target.value);
    $('m-spd').oninput=e=>{mod.spd=parseFloat(e.target.value);$('m-spdv').textContent=mod.spd.toFixed(1);};
    $('m-nocd').onchange=e=>mod.noCd=e.target.checked;
    $('m-ultrage').onchange=e=>mod.ultRage=e.target.checked;
    $('m-infjump').onchange=e=>mod.infJump=e.target.checked;
    $('m-autorage').onchange=e=>mod.autoRage=e.target.checked;
    $('m-freeze').onchange=e=>mod.freeze=e.target.checked;
    $('m-oneshot').onchange=e=>mod.oneShot=e.target.checked;
    $('b-heal').onclick=()=>{if(sim.blue)sim.blue.hp=sim.blue.mh;};
    $('b-rage').onclick=()=>{if(sim.blue)sim.blue.rg=100;};
    $('b-ko').onclick=()=>{if(sim.blue&&sim.red&&sim.red.hp>0){sim.red.hp=0;ko(sim.blue,sim.red);}};
    $('b-reset').onclick=()=>{
      Object.assign(mod,{god:false,dmg:1,spd:1,noCd:false,ultRage:false,infJump:false,autoRage:false,freeze:false,oneShot:false});
      $('m-god').checked=false;$('m-dmg').value='1';$('m-spd').value=1;$('m-spdv').textContent='1.0';
      $('m-nocd').checked=false;$('m-ultrage').checked=false;$('m-infjump').checked=false;
      $('m-autorage').checked=false;$('m-freeze').checked=false;$('m-oneshot').checked=false;};
    $('mod-toggle').onclick=()=>{const p=$('mod-panel');p.style.display=p.style.display==='none'?'block':'none';};
    $('mod-close').onclick=()=>{$('mod-panel').style.display='none';};
  }
  function setPanelMode(mode){
    const p=document.getElementById('mod-panel'),lock=document.getElementById('mod-lock');
    if(!p)return;
    if(mode==='bot'){p.style.display='block';lock.textContent='本地人机房：改动只影响本局 AI。';lock.style.color='#79f2a0';}
    else{p.style.display='none';lock.textContent='联机模式修改器已锁定（服务端权威，无法修改）。';lock.style.color='#8fa3b8';}
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',injectPanel); else injectPanel();
  window.__mod={mod,sim,
    bindInbound:h=>{inbound=h;},
    isBot:()=>sim.mode==='bot',
    route:obj=>botOnSend(typeof obj==='string'?obj:JSON.stringify(obj)),
    startBot:(name,hero)=>{
      if(!sim.shim){sim.shim=new ShimWS();}
      sim.shim.mode='bot';
      enterBotRoom(name,hero);
    }
  };
})();
