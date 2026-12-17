// Treasure Tide. Coordinates and collision tests use the same three swells.
(() => {
  const $=id=>document.getElementById(id);
  const canvas=$('course'),g=canvas.getContext('2d');
  const start=$('start'),up=$('up'),down=$('down-course');
  const {sin,cos,PI}=Math, tau=PI*2;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const shipX=115;
  let mode='ready', score=0, best=0, lives=3, lane=1, track=1;
  let t=0,travel=0,speed=124,frame,last,course=[],effects=[],leg=0;
  const two=x=>String(x).padStart(2,'0');
  function hud(){
    $('points').textContent=two(score);$('best').textContent=two(best);
    $('hearts').textContent='♥ '.repeat(lives)+'♡ '.repeat(3-lives);
    $('hearts').setAttribute('aria-label',lives+' lives remaining');
  }
  function announce(message){$('game-status').textContent=message}
  function setMode(next){
    cancelAnimationFrame(frame);mode=next;
    start.textContent={ready:'Set sail',playing:'Pause',paused:'Resume',lost:'Sail again'}[mode];
    up.disabled=down.disabled=mode!=='playing';
    if(mode==='playing'){
      last=performance.now();frame=requestAnimationFrame(tick);
      announce('Sailing. Steer with the up and down arrows or tap a wave.');
    }else {
      if(mode==='lost')announce('Voyage over. Treasure collected '+score+'. Choose Sail again to restart.');
      if(mode==='paused')announce('Paused. Choose Resume to continue.');
      draw();
    }
  }
  function reset(){
    score=t=travel=leg=0;lives=3;track=lane=1;speed=124;effects=[];
    course=[{x:338,loot:1,rocks:[0,2]},{x:616,loot:0,rocks:[1]}];
    hud();
  }
  function extend(){
    const prev=course[course.length-1];
    // Always leave time to cross to the next safe course, even at full speed.
    const next=prev.loot===1?(Math.random()>.5?0:2):1;
    const rocks=[prev.loot];
    if(leg>2&&Math.random()<.68)rocks.push(3-next-prev.loot);
    course.push({x:prev.x+266+Math.random()*54,loot:next,rocks});
  }
  const surface=(x,n)=>171+99*n+sin(.021*x+2.8*t+2.3*n)*6+sin(.049*x+3.6*t+n)*2;
  function update(dt){
    t+=dt;
    speed=Math.min(248,124+leg*6);
    travel+=speed*dt;
    track+=Math.sign(lane-track)*Math.min(Math.abs(lane-track),dt*5.6);
    for(const gate of course){
      gate.x-=speed*dt;
      const dx=Math.abs(gate.x-shipX);
      if(gate.done||dx>43)continue;
      const y=surface(shipX,track);
      const hit=gate.rocks.find(n=>Math.abs(surface(gate.x,n)-y)<34);
      const prize=Math.abs(surface(gate.x,gate.loot)-y)<37;
      if(hit!==undefined||prize){
        gate.done=true;
        gate.collected=hit===undefined;
        if(gate.collected){
          score++;best=Math.max(best,score);announce('Treasure collected. Loot '+score);
        }else{
          lives--;announce('Hit a reef. '+lives+' hearts left.');
        }
        effects.push({x:shipX+26,y:y-76,age:0,good:gate.collected});
        hud();
        if(lives===0){setMode('lost');return}
      }
    }
    if(course[0].x<-64){course.shift();leg++}
    if(course[course.length-1].x<735)extend();
    for(const e of effects)e.age+=dt;
    effects=effects.filter(e=>e.age<.75);
  }

  // Cache the indigo sky, moon, Fuji and the distant shoreline.
  const sky=document.createElement('canvas');
  sky.width=1440;sky.height=840;
  const bg=sky.getContext('2d');
  bg.scale(2,2);
  function ink(c,d,color,outline=null,width=2){
    const p=new Path2D(d);
    if(color){c.fillStyle=color;c.fill(p)}
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke(p)}
  }
  const shade=bg.createLinearGradient(0,0,0,119);
  shade.addColorStop(0,'#030718');shade.addColorStop(1,'#143fa0');
  bg.fillStyle=shade;bg.fillRect(0,0,720,126);
  for(let i=0;i<95;i++){
    bg.fillStyle=i%4?'#5974c3':'#daeaff';bg.fillRect(i*107%717,i*i*7%98,i%4?1:2,1.6);
  }
  bg.fillStyle='#3267ff';bg.beginPath();bg.arc(537,63,48,0,tau);bg.fill();
  ink(bg,'M0 113L74 90L125 99L166 80L230 106L320 74L389 102L442 76L522 111L596 88L670 103L720 72V122H0Z','#0c2961');
  ink(bg,'M136 115Q240 105 342 34L361 34Q451 98 580 117Z','#051639','#2c59bc',1.5);
  ink(bg,'M279 74L342 34H361L426 76L374 55L394 71L367 58L359 65L350 49L343 56L329 53L321 64L319 55Z','#bfdfff');
  ink(bg,'M0 91L55 99L74 95L110 113L270 119L0 120Z M461 113L563 96L580 100L602 87L674 90L720 63V126H461Z','#030b22');
  ink(bg,'M597 45Q633 52 669 45L665 51H600ZM603 57H664V61H603ZM613 52H618L615 93H610ZM648 52H653L656 93H651Z','#04081a');
  ink(bg,'M0 54L95 47L154 48L118 54L223 56L81 59Z M425 34L480 29L537 32L502 36L590 37L464 40Z','#2352b9');
  function wave(n,yOffset){
    g.beginPath();
    for(let x=-8;x<=732;x+=5)g.lineTo(x,surface(x,n)+yOffset);
  }
  function water(n){
    const grad=g.createLinearGradient(0,122+n*99,0,227+n*99);
    grad.addColorStop(0,'#103587');grad.addColorStop(1,'#04143b');
    wave(n,-48);g.lineTo(730,430);g.lineTo(-8,430);g.closePath();g.fillStyle=grad;g.fill();
    wave(n,-48);g.strokeStyle='#3a74fc';g.lineWidth=2.2;g.stroke();
    wave(n,-44);g.strokeStyle='#07265f';g.lineWidth=1.5;g.stroke();
    for(let i=0;i<52;i++){
      const x=((i*173-travel*(.43+n*.14))%800+800)%800-51;
      const y=surface(x,n)+i*11%88-39;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+13,y+4,x+22+i%26,y-2);
      g.strokeStyle=i%7?'#1848ac':'#5d94f9';g.lineWidth=i%2+1;g.stroke();
    }
  }
  function rock(x,y){
    g.save();g.translate(x,y);
    ink(g,'M-41 3L-26 -17L-19 -15L-5 -46L8 -53L17 -23L24 -31L38 1Q10 8 -41 3Z','#070e20','#8faeed',2);
    ink(g,'M-25 -16L-18 -14L-8 -39L7 -51L1 -21L-7 -23L-12 -3L-16 -7L-29 -2ZM24 -29L20 -8L14 -4Z','#465b87');
    ink(g,'M-44 1Q-31 -8 -18 1Q8 6 36 -3L44 0Q14 10 -44 5Z','#d7f0ff');
    g.restore();
  }
  function chest(x,y){
    g.save();g.translate(x,y);g.rotate(.074*sin(x*.03+3*t));
    ink(g,'M-27 -21Q-27 -39 -16 -39H16Q27 -39 27 -21V1H-27Z','#ab4c12','#100f22',4);
    ink(g,'M-26 -23Q-26 -37 -16 -37H17Q26 -37 26 -23ZM-27 -20H27V-15H-27ZM-26 -16H-21V0H-26ZM21 -16H26V0H21ZM-27 -3H27V1H-27Z','#ffbe3b');
    ink(g,'M-19 -35L-14 -35V-24H-19ZM14 -35H19V-24H14Z','#ffe894');
    ink(g,'M-7 -22H7V-9H-7Z','#fff2a6','#633613',2);
    g.fillStyle='#241536';g.fillRect(-2,-18,4,6);
    g.translate(16,-51);const size=.72+.25*sin(t*4+x*.015);g.scale(size,size);
    ink(g,'M0 -12Q1 0 10 0Q0 1 0 12Q-1 0 -10 0Q0 -1 0 -12Z','#fff7aa');
    g.restore();
  }
  function draw(){
    g.setTransform(2,0,0,2,0,0);g.drawImage(sky,0,0,720,420);
    for(let n=0;n<3;n++)water(n);
    for(const gate of course){
      if(gate.x>770)continue;
      for(const n of gate.rocks)rock(gate.x,surface(gate.x,n));
      if(!gate.collected)chest(gate.x,surface(gate.x,gate.loot));
    }
    const y=surface(shipX,track);
    const tilt=(surface(shipX+26,track)-surface(shipX-26,track))/60+(lane-track)*.09;
    Voyage.wake(g,shipX,y,.55,t,1.35);
    if(!reduce.matches&&effects.some(e=>!e.good&&e.age<.45))g.globalAlpha=.62;
    Voyage.ship(g,shipX,y,.57,tilt,t);
    g.globalAlpha=1;
    Voyage.splash(g,shipX,y,.57,t,1.08);
    g.textAlign='center';g.textBaseline='middle';
    for(const e of effects){
      g.globalAlpha=1-e.age/.75;g.fillStyle=e.good?'#ffe58f':'#ffb29c';g.font='bold 29px DM, sans-serif';
      g.fillText(e.good?'+1':'−1 ♥',e.x,e.y-42*e.age);
    }
    g.globalAlpha=1;
    if(mode==='paused'||mode==='lost'){
      g.fillStyle='rgba(0,3,17,.76)';g.fillRect(0,0,720,420);
      g.fillStyle='white';g.font='bold 44px Space, sans-serif';
      g.fillText(mode==='paused'?'Paused':'Voyage over',360,183);
      g.font='600 25px DM, sans-serif';g.fillStyle='#c2d3ff';g.fillText('Loot '+score+'   ·   Best '+best,360,238);
    }
  }
  function tick(now){
    let dt=Math.min(.09,(now-last)*.001);last=now;
    while(dt>0 && mode==='playing'){
      const step=Math.min(dt,1/100);update(step);dt-=step;
    }
    if(mode==='playing'){draw();frame=requestAnimationFrame(tick)}
  }
  function toggle(){
    if(mode==='ready'||mode==='lost')reset();
    setMode(mode==='playing'?'paused':'playing');
  }
  function steer(direction){if(mode==='playing')lane=Math.min(2,Math.max(0,lane+direction))}
  function pause(){if(mode==='playing')setMode('paused')}
  start.addEventListener('click',toggle);
  up.addEventListener('click',()=>steer(-1));down.addEventListener('click',()=>steer(1));
  canvas.addEventListener('click',event=>{
    if(mode!=='playing'){toggle();return}
    const box=canvas.getBoundingClientRect();
    const py=420*(event.clientY-box.top)/box.height;
    lane=Math.max(0,Math.min(2,Math.floor((py-118)/99)));
  });
  window.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.altKey||event.metaKey||document.querySelector('dialog[open],nav.open'))return;
    const bounds=canvas.getBoundingClientRect();
    if(bounds.top<0||bounds.bottom>innerHeight+4)return;
    if(!event.target.closest('#arcade')&&event.target!==document.body)return;
    const key=event.code;
    if((key==='Space'||key==='Enter')&&event.target.tagName==='BUTTON')return;
    if(!['Space','Enter','KeyP','Escape','KeyW','KeyS','ArrowUp','ArrowDown'].includes(key))return;
    if(key==='Escape'){pause();return}
    if(mode!=='playing'&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(key))return;
    event.preventDefault();if(event.repeat)return;
    if(key==='Space'||key==='Enter')toggle();
    else if(key==='KeyP'){if(mode==='playing'||mode==='paused')toggle()}
    else steer(key==='ArrowUp'||key==='KeyW'?-1:1);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  document.addEventListener('focusin',e=>{if(!e.target.closest('#arcade'))pause()});
  window.addEventListener('blur',pause);
  new IntersectionObserver(([entry])=>{if(entry.intersectionRatio<.55)pause()},{threshold:.55}).observe(canvas);
  reset();setMode('ready');
  document.fonts.ready.then(()=>{if(mode!=='playing')draw()});
})();
