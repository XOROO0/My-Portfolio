// Hokusai's original print is rendered as two overlapping stage planes.
// The sky, small boat and spray are drawn separately in print coordinates.
(() => {
  const screen=document.querySelector('#ship'), ctx=screen.getContext('2d');
  const print=document.querySelector('.ocean img'), control=document.querySelector('.motion');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const {PI,sin,cos}=Math, W=1200,H=807;
  let paused=reduce.matches, visible=false, loaded=false, last, frame, t=0;
  let sea,foreground,sky;
  function layer(paint){
    const c=document.createElement('canvas');
    c.width=2048;c.height=1377;
    const g=c.getContext('2d');
    g.scale(c.width/W,c.height/H);
    paint(g);
    return c;
  }
  const crest=new Path2D(`M0 274Q52 311 111 271Q148 218 199 188Q249 141 277 130Q335 96 358 81
    Q389 77 425 69Q495 66 499 89Q523 84 545 107L563 119Q594 122 596 147
    L577 138Q556 130 568 159Q548 146 535 147Q559 184 588 184Q604 206 624 191
    Q680 198 680 226Q652 206 654 229Q682 229 694 248Q718 256 710 278Q698 249 680 275
    Q694 279 697 288L692 294L670 281L663 289Q696 298 694 326Q677 302 664 333
    Q678 334 678 354Q663 339 655 355Q648 321 628 345Q646 329 621 323L627 305L609 308
    Q591 294 598 319L584 327Q581 306 552 316L561 302Q552 285 527 295L536 278L524 266
    Q475 291 475 382Q481 431 513 469Q544 552 603 566L626 591L648 587L695 570
    L664 559L663 555L698 567Q724 551 756 520L768 519Q788 544 831 578L855 580
    L882 560L897 563L973 526L953 507L980 486L1014 469L1035 457L1060 427L1067 437
    L1090 420L1094 432Q1158 337 1200 312V807H0Z`);
  const near=new Path2D(`M0 591C80 640 178 585 207 590Q255 577 294 546Q328 551 392 456
    Q408 443 427 459L463 471Q486 494 495 512Q530 540 578 551Q603 577 626 594
    Q678 616 753 619Q825 627 935 570Q1033 523 1098 425L1200 317V807H0Z`);
  function prepare(){
    if(!print.naturalWidth||!ctx||typeof Voyage==='undefined')return;
    // A blue stage light keeps the original woodgrain and detailed linework.
    const woodcut=layer(g=>{
      g.filter='grayscale(1) contrast(1.12)';
      g.drawImage(print,0,0,W,H);
      g.filter='none';
      g.globalCompositeOperation='overlay';
      g.fillStyle='#0648ff';g.fillRect(0,0,W,H);
    });
    sea=layer(g=>{g.clip(crest);g.drawImage(woodcut,0,0,W,H)});
    foreground=layer(g=>{g.clip(near);g.drawImage(woodcut,0,0,W,H)});
    sky=layer(g=>{
      const shade=g.createLinearGradient(0,130,0,630);
      shade.addColorStop(0,'#020204');shade.addColorStop(.58,'#050b20');shade.addColorStop(1,'#113577');
      g.fillStyle=shade;g.fillRect(0,0,W,H);
      let seed=747;
      const rand=()=>((seed=seed*16807%2147483647)/2147483647);
      g.fillStyle='#c8deff';
      for(let i=0;i<160;i++){
        g.globalAlpha=.1+.6*rand();g.fillRect(rand()*W,rand()*530,1.6,1.6);
      }
      g.globalAlpha=1;
      const disc=g.createLinearGradient(0,91,0,340);
      disc.addColorStop(0,'#205bff');disc.addColorStop(1,'#0530dc');
      g.beginPath();g.arc(906,212,118,0,2*PI);g.fillStyle=disc;g.fill();g.clip();
      for(let i=0;i<6400;i++){
        g.globalAlpha=rand()*.27;g.fillStyle=i%2?'#97cdff':'#001385';
        g.fillRect(785+rand()*242,90+rand()*244,rand()*2,rand()*2);
      }
    });
    // Release the intermediate print surface.
    woodcut.width=1;
    loaded=true;size();
    screen.hidden=false;print.hidden=true;control.hidden=false;sync();
  }
  function size(){
    if(!loaded)return;
    const root=screen.parentElement;
    const density=Math.min(2,devicePixelRatio);
    screen.width=Math.min(2048,Math.round(root.clientWidth*density));
    screen.height=Math.min(1377,Math.round(root.clientHeight*density));
    ctx.setTransform(screen.width/W,0,0,screen.height/H,0,0);
    draw();
  }
  // Long swells and shorter wind waves travel at different speeds. The
  // sharper peaks and flatter troughs come from the second harmonic.
  function swell(x){
    const phase=.012*x+1.68*t;
    return 12*sin(phase)+2.4*cos(2*phase)+4*sin(.025*x+2.45*t+.7)
      +1.8*sin(.049*x+3.34*t);
  }
  function breaker(x){
    // The curl advances and recoils. Leave Fuji and the horizon still.
    const weight=Math.max(0,Math.min(1,(732-x)/136));
    return weight*(8*sin(.008*x-1.15*t)+3*sin(.018*x-1.82*t));
  }
  function water(layer,nearby){
    // Work in backing pixels so adjacent strips share an exact boundary
    // at every pixel density. Overdraw below the frame for the low tide.
    const width=screen.width, height=screen.height;
    const stride=Math.max(1,Math.round(width/480));
    const top=nearby?275:0;
    const scale=nearby?1.055:1;
    ctx.save();
    ctx.resetTransform();
    for(let i=0;i<width;i+=stride){
      const w=Math.min(stride,width-i), x=(i+w*.5)*W/width;
      const dx=nearby?6*cos(.012*x+1.68*t):9*cos(1.15*t-.003*x)*Math.max(0,Math.min(1,(728-x)/180));
      const dy=nearby?swell(x):breaker(x);
      const sx=(i*W/width-dx*sin(PI*x/W))*layer.width/W;
      ctx.drawImage(layer,sx,top*layer.height/H,w*layer.width/width,(H-top)*layer.height/H,
        i,(top+dy+(top-430)*(scale-1))*height/H,w,(H-top)*scale*height/H);
    }
    ctx.restore();
  }
  // Each cluster leaves a lip of the breaking wave, rises in the wind
  // and falls under gravity. Stagger bursts so spray comes in gusts.
  const lips=[[542,280],[593,304],[642,324],[678,283],[696,251],[657,218],[573,146]];
  function mist(){
    ctx.save();
    ctx.fillStyle='#e6f1ff';
    for(let i=0;i<156;i++){
      const [x,y]=lips[i%lips.length];
      const period=2.3+.45*sin(i%7);
      const u=(i*.371+t/period+.14*sin(i*.58))%1;
      const age=u*period;
      const spindrift=sin(4.13*i);
      const px=x+14*sin(i*13)+(43+30*spindrift)*age;
      const py=y+breaker(x)+9*cos(4*i)+age*(112*age-76-49*cos(i*16));
      const r=.8+1.9*(.5+.5*sin(i*2.32));
      ctx.globalAlpha=sin(PI*u)*(.66+.32*cos(2*t-i%7));
      ctx.beginPath();ctx.ellipse(px,py,r,r*(1+u),-.25,0,PI*2);ctx.fill();
    }
    ctx.restore();
  }
  // Keel course in print coordinates. The channel passes BEHIND the
  // foreground peak on the left, then runs up the far shoulder on the right.
  // Each entry is [horizontal position, water level, local slope].
  const route=[
    [0,592,0],[180,577,-.27],[275,533,0],[327,551,.58],[427,640,0],
    [564,584,.08],[637,611,.36],[745,629,0],[855,611,-.28],
    [943,578,-.53],[1050,496,-.83],[1190,390,-.33],[1500,370,0]
  ];
  function channel(x){
    if(x<=0)return route[0][1];
    let i=1;
    while(i<route.length-1 && x>route[i][0])i++;
    const [a,y0,m0]=route[i-1], [b,y1,m1]=route[i];
    const f=(x-a)/(b-a);
    return y0+(y1-y0)*f*f*(3-2*f)+(b-a)*f*(1-f)*((1-f)*m0-f*m1);
  }
  function surface(x){
    return channel(x)+.84*swell(x-19)+3.5*sin(.034*x+2.66*t);
  }
  function sail(x){
    // Perspective brings the ship closer as it rounds the breaker.
    const k=.64+.29*Math.exp(-(((x-792)/292)**2));
    const stern=surface(x-52*k),bow=surface(x+52*k);
    const pitch=.63*Math.atan2(bow-stern,104*k)+.032*sin(2.1*t);
    const y=.68*surface(x)+.16*(stern+bow)+4;
    // Foam is left in the water along the course, even as the bow rises.
    ctx.save();
    ctx.lineCap='round';
    for(let i=0;i<42;i++){
      const u=(t*.77+i*.382)%1;
      const sx=x-k*(42+u*159);
      const sy=surface(sx)+(5+u*12)*sin(i*62.4)-1;
      const len=(12+23*u)*k;
      ctx.globalAlpha=.9*(1-u);
      ctx.strokeStyle=i%3?'#f4f7ff':'#559aff';ctx.lineWidth=1+2*(1-u);
      ctx.beginPath();ctx.moveTo(sx,sy);
      ctx.quadraticCurveTo(sx-len/2,sy-3,sx-len,sy+surface(sx-len)-surface(sx));ctx.stroke();
    }
    ctx.restore();
    Voyage.ship(ctx,x,y,k,pitch,t,.6*sin(.78*t));
    ctx.save();ctx.translate(x,y);ctx.rotate(pitch);
    // Short ribbons of wash break against the planking at the waterline.
    ctx.lineCap='round';
    for(let i=0;i<21;i++){
      const u=(t*.91+i*.618)%1, px=62-127*u;
      const py=-5+3*sin(.09*px+4*t)+3*sin(i*15)-.001*px*px;
      ctx.globalAlpha=.9*sin(PI*u);
      ctx.strokeStyle=i%3?'#edf6ff':'#2466fb';
      ctx.lineWidth=(1.6+i%3)*k;
      ctx.beginPath();ctx.moveTo(k*px,k*py);
      ctx.quadraticCurveTo(k*(px-6),k*(py-3),k*(px-13),k*(py+1));ctx.stroke();
    }
    ctx.globalAlpha=1;
    Voyage.splash(ctx,0,0,k,t,1+.32*cos(.012*x+1.68*t));
    ctx.restore();
  }
  function draw(){
    if(!loaded || !screen.width || !screen.height)return;
    ctx.drawImage(sky,0,0,W,H);
    water(sea,false);
    mist();
    // Start with sails in full view. Slow in the central trough and
    // accelerate out of frame, retaining the last wake across the wrap.
    const phase=(.68+t/18)%1;
    const x=1190*phase-52*sin(2*PI*(phase-.66))-29*sin(4*PI*(phase-.205));
    sail(x);
    if(x<180)sail(x+1190);
    water(foreground,true);
  }
  function animate(now){
    frame=requestAnimationFrame(animate);
    if(last && now-last<15)return;
    if(last)t+=Math.min(65,now-last)*.001;
    last=now;draw();
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(loaded && !paused && visible && !document.hidden)frame=requestAnimationFrame(animate);
    control.classList.toggle('paused',paused);
    control.title=paused?'Play animation':'Pause animation';
    control.setAttribute('aria-label',control.title);
  }
  new ResizeObserver(size).observe(screen.parentElement);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(screen.parentElement);
  control.addEventListener('click',()=>{paused=!paused;sync()});
  reduce.addEventListener('change',()=>{paused=reduce.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  if(print.complete)prepare();else print.addEventListener('load',prepare,{once:true});
})();
