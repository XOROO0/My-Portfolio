// Rooftop Run. All state lives in this document. No storage or network calls.
(() => {
  const $ = id => document.getElementById(id);
  const canvas = document.querySelector('#jump canvas');
  const ctx = canvas.getContext('2d');
  const ink = '#f2f4ff', blue = '#366aff', paper = '#020204';
  const ground = 210, x = 102;
  const scoreText = n => String(n).padStart(2, '0');
  let mode = 'ready', score = 0, best = 0, distance = 0, height = 0;
  let speed = 390, air = -1, queued = 0, last = 0, frame;
  let hurdles = [], sparks = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function rect(a,b,w,h,c=ink) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(a),Math.round(b),w,h);
  }
  function sprite(pattern,left,top,size,colors) {
    pattern.forEach((row,j) => {
      for(let i=0;i<row.length;i++) if(colors[row[i]]) rect(left+i*size,top+j*size,size,size,colors[row[i]]);
    });
  }
  const head = [
    '      bbb     ',
    '      bbb     ',
    '       x      ',
    '   xxxxxxxxx  ',
    '  xxxxxxxxxxx ',
    '  xxxxxxxxxxx ',
    ' bbxxxxwwxxwwx',
    ' bbxxxxwwxxwwx',
    ' bbxxxxwwxxwwx',
    '  xxxxxxxxxxx ',
    '   xxxxxxxxx  ',
    '   bbbbbbbbb  ',
    '    xxxxxx    ',
    '   xxxxxxxx   ',
    '  xxx xxxx xx ',
    '  xx  xxxx    '];
  function robot() {
    const top = ground-height-76;
    const foot = Math.floor(distance/42)%2;
    const colors = {b:blue,x:ink,w:paper};
    rect(x-43,top+44,38,8,blue);
    rect(x-56,top+40+(foot?8:0),20,8,blue);
    rect(x-68,top+40+(foot?8:0),8,5,blue);
    sprite(head,x-28,top,4,colors);
    if(height>0) {
      rect(x-14,top+63,14,8);rect(x-22,top+59,8,12);
      rect(x+5,top+62,15,8);rect(x+15,top+59,8,10);
    } else if(!foot) {
      rect(x-12,top+63,10,13);rect(x-12,top+71,15,5);
      rect(x+5,top+63,9,12);rect(x+7,top+71,13,5);
    } else {
      rect(x-15,top+61,19,8);rect(x-19,top+58,8,10);
      rect(x+5,top+61,10,12);rect(x+13,top+69,10,7);
    }
    if(mode==='ready'){
      ctx.fillStyle=blue;ctx.font='bold 15px Consolas, monospace';ctx.textAlign='center';
      ctx.fillText('P1',x,top-24);
      for(let j=0;j<4;j++)rect(x-7+j*2,top-18+j*2,14-j*4,2,blue);
    }
  }
  function cloud(left,y,s) {
    const c='#354880';
    [[0,4,1,3],[1,3,3,1],[3,2,1,1],[4,1,1,1],[5,0,5,1],[10,1,1,1],[11,2,1,2],[12,3,3,1],[15,4,1,1],[16,5,1,2],[1,7,15,1]].forEach(([a,b,w,h])=>rect(left+s*a,y+s*b,w*s,h*s,c));
  }
  function city(){
    // A repeating two-depth skyline keeps the track legible while moving.
    for(let i=0;i<26;i++){const y=(i-13)*3; const w=Math.round(Math.sqrt(1600-y*y));rect(411-w,63+y,w*2,3,'#154bff')}
    for(const [scale,color,offset] of [[.1,'#0d193c',0],[.21,'#182c63',20]]){
      for(let i=0;i<18;i++){
        const k=(i*7+offset)%19;
        const left=(i*44 + 792 - distance*scale%792 + offset)%792-80;
        const h=16+Math.round((k*k%77)*(scale===.1?1.1:.68));
        rect(left,ground-h,32,h,color);
        if(k%2)rect(left+6,ground-h-9,21,9,color);
        if(k%3===0)rect(left+12,ground-h-21,3,21,color);
        for(let j=1;j<h/12-1;j++)for(let col=0;col<3;col++){
          if((col+j+k)%4!==0)rect(left+5+col*9,ground-h+j*11,4,5,paper);
        }
      }
    }
    for(const [pos,y,s] of [[47,44,3],[198,15,4],[477,61,4],[605,14,3]])cloud((pos+820-distance*.08%820)%820-32,y,s);
    rect(0,ground,600,4);
    for(let i=0;i<36;i++){
      const a=(i*23+828-distance%828)%828-32;
      rect(a,ground+9+(i*13%11),i*5%19+3,2,i%3?'#3254a9':ink);
    }
  }
  const gem=['   b   ','  bbb  ',' bwwbb ','bbwbbbb','bbbbbbb',' bbbbb ','  bbb  ','   b   '];
  function addHurdle(at) {
    const gems = [-1,0,1].map(side=>({at:at+side*65,h:side?122:153,taken:false}));
    hurdles.push({at,gems});
  }
  function draw(){
    ctx.clearRect(0,0,600,244);
    city();
    for(const hurdle of hurdles) {
      const left=hurdle.at-distance;
      for(const side of [-1,1])for(let j=0;j<8;j++)rect(left+side*16-2-j*2,ground-32+j*4,4+4*j,4);
      for(const item of hurdle.gems)if(!item.taken)sprite(gem,item.at-distance-11,ground-item.h-12,3,{b:blue,w:paper});
    }
    for(const s of sparks)rect(s.x,s.y,4,4,blue);
    robot();
  }
  function state(next){
    mode=next;
    cancelAnimationFrame(frame);
    const message={ready:'',playing:'',paused:'Paused',lost:'Game over'}[mode];
    $('message').textContent=message;
    $('verb').textContent=mode==='paused'?'to resume':mode==='lost'?'to retry':'to jump';
    $('jump').setAttribute('aria-label',mode==='playing'?'Jump':mode==='ready'?'Start Rooftop Run and jump':message+' — '+$('verb').textContent);
    $('pause').hidden=mode!=='playing';
    $('game-status').textContent=message?message+'. Score '+score:mode==='playing'?'Jump over spikes and collect gems.':'';
    if(mode==='playing'){
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  function reset(){
    height=distance=queued=score=0;
    air=-1;speed=390;hurdles=[];sparks=[];
    addHurdle(323);addHurdle(850);
    $('points').textContent='00';
  }
  function step(dt){
    distance+=speed*dt;
    queued-=dt;
    if(air<0 && queued>0){air=0;queued=0}
    if(air>=0){
      air+=dt;
      // Constant gravity, with a 112px apex and 1.12 second flight.
      height=400*air-357.14*air*air;
      if(height<=0){height=0;air=-1}
    }
    for(const hurdle of hurdles){
      const delta=hurdle.at-distance-x;
      if(Math.abs(delta)<38 && height<26){
        state('lost');return;
      }
      for(const g of hurdle.gems){
        if(g.taken || Math.abs(g.at-distance-x)>28 || g.h<height-4 || g.h>height+68)continue;
        g.taken=true;score++;
        best=Math.max(best,score);
        $('points').textContent=scoreText(score);$('best').textContent=scoreText(best);
        if(!reduce.matches)for(let j=0;j<6;j++)sparks.push({x:g.at-distance,y:ground-g.h,dx:110*Math.cos(j*1.05),dy:110*Math.sin(j*1.05),life:.2});
      }
    }
    if(hurdles[0].at<distance-92){
      hurdles.shift();speed=Math.min(speed+7,490);
      addHurdle(hurdles[0].at+speed*(1.34+Math.random()*.34));
    }
    sparks=sparks.filter(s=>{s.x+=dt*s.dx;s.y+=dt*s.dy;s.life-=dt;return s.life>0});
  }
  function tick(now){
    let t=Math.min(.06,(now-last)/1000);last=now;
    while(t>0 && mode==='playing'){const dt=Math.min(t,1/120);step(dt);t-=dt}
    draw();
    if(mode==='playing')frame=requestAnimationFrame(tick);
  }
  function jump(){
    if(mode==='paused'){state('playing');return}
    if(mode!=='playing'){reset();state('playing')}
    queued=.13;
  }
  function pause(){if(mode==='playing')state('paused')}
  function visible(){
    const box=canvas.getBoundingClientRect();
    return box.top>=document.querySelector('header').offsetHeight-4 && box.bottom<=innerHeight+4;
  }
  $('jump').addEventListener('click',jump);
  $('pause').addEventListener('click',()=>{pause();$('jump').focus({preventScroll:true})});
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||document.querySelector('nav.open'))return;
    if(e.target!==document.body && e.target!==$('jump') && e.target.id!=='arcade')return;
    if(!visible() && e.target!==$('jump'))return;
    if(e.code==='Space'||e.code==='ArrowUp'){
      e.preventDefault();if(!e.repeat)jump();
    } else if(e.code==='KeyP'&&!e.repeat){
      if(mode==='paused')state('playing');else pause();
    } else if(e.code==='Escape')pause();
  });
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.arcade'))pause()});
  new IntersectionObserver(([entry])=>{if(entry.intersectionRatio<.8)pause()},{threshold:.8}).observe(canvas);
  reset();draw();
})();
