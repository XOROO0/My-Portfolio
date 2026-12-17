// Shared vector artwork for the introduction and the playable ship.
// Coordinates are relative to the keel. The bow faces right.
const Voyage = (() => {
  const {sin,cos,PI}=Math;
  const ink='#030e2b', sky='#559aff', white='#f4f7ff', blue='#194dff';
  const paths = new Map();
  function shape(g,d,fill,stroke=ink,width=2){
    if(!paths.has(d)) paths.set(d,new Path2D(d));
    const p=paths.get(d);
    if(fill){g.fillStyle=fill; g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  }
  function pennant(g,x,y,size,t,phase,wind){
    g.save();g.translate(x,y);g.scale(size,size);
    const top=[],bottom=[];
    let a=0,b=0;
    for(let i=0;i<=25;i++){
      const u=i/25,angle=.43*sin(10*u-t*5.6+phase+wind)+.14*cos(18*u-t*8)+.14*wind;
      const half=(1-u)*6;
      top.push([a,b-half]);bottom.push([a,b+half]);
      a-=2.4*cos(angle);b+=2.4*sin(angle);
    }
    g.beginPath();
    for(const p of top)g.lineTo(...p);
    for(const p of bottom.reverse())g.lineTo(...p);
    g.closePath();g.fillStyle=blue;g.fill();g.strokeStyle=sky;g.lineWidth=1.15;g.stroke();
    g.restore();
  }
  function sail(g,x,y,sx,sy,t,accent){
    g.save();g.translate(x,y);g.scale(sx,sy);
    // The yard stays fixed. Only the belly and loose foot fill with wind.
    const puff=sin(t*2.5+x)*1.9;
    g.beginPath();g.moveTo(-31,0);
    g.quadraticCurveTo(-10+puff,22,-32,53);
    g.quadraticCurveTo(5,45+puff,34,56);
    g.quadraticCurveTo(51+puff,19,31,0);
    g.closePath();
    const shade=g.createLinearGradient(-25,0,44,0);
    shade.addColorStop(0,accent?'#052291':'#8bb6ff');
    shade.addColorStop(.58,accent?'#094cff':white);
    shade.addColorStop(1,accent?'#071b70':'#cddfff');
    g.fillStyle=shade;g.fill();g.lineWidth=2.1;g.strokeStyle=ink;g.stroke();
    shape(g,'M-23 2 Q-6 26 -24 52 M24 1 Q41 24 29 52 M-29 49 Q3 41 35 52',null,accent?'#559aff':'#4162ab',1);
    shape(g,'M-34 0L34 0',null,ink,3);
    if(accent){
      g.translate(8,25);
      shape(g,'M-15 4Q-12 -15 3 -14Q13 -13 15 -5L10 -8L11 -3L6 -6Q-1 3 14 5Q3 13 -4 4Q-7 0 -6 -4Q-12 -1 -15 4ZM-14 8Q-11 7 -8 4Q1 18 13 8Q1 23 -14 8Z',white,null);
    }
    g.restore();
  }
  function ship(g,x,y,k,angle,t,wind=0){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);
    g.lineJoin='round';g.lineCap='round';
    // Standing rigging and three spars.
    shape(g,'M-82 -44L-59 -127L-6 -172L50 -122L104 -58M-56 -118L-30 -39M-6 -145L32 -27M-5 -145L-42 -43M52 -105L101 -56',null,sky,1.8);
    shape(g,'M-59 -143L-53 -32M-7 -187L-2 -30M50 -136L52 -35M68 -41L110 -65',null,ink,4);
    shape(g,'M-59 -143L-53 -32M-7 -187L-2 -30M50 -136L52 -35M68 -41L110 -65',null,white,1);
    pennant(g,-59,-137,.61,t,2,wind);
    pennant(g,-7,-181,1,t,0,wind);
    pennant(g,50,-130,.65,t,-1.7,wind);
    shape(g,'M57 -102Q81 -88 97 -60L63 -52Z',white);
    sail(g,-59,-110,.66,1.03,t,false);
    sail(g,52,-103,.58,1.05,t,false);
    sail(g,-6,-149,.83,.79,t,false);
    sail(g,-4,-100,1.16,1.18,t,true);
    shape(g,'M-78 -37V-51H-46V-35M-85 -51H-40M-65 -58H-49V-51M64 -40V-52H81V-44',ink,sky,2);
    shape(g,'M-89 -45Q-6 -20 91 -49Q73 -8 51 -1L-51 -1Q-78 -9 -89 -45Z',ink,white,2.4);
    shape(g,'M-83 -34Q0 -10 83 -39L79 -31Q0 -4 -79 -27Z',blue,sky,1);
    shape(g,'M-73 -18Q-5 -1 70 -23M-70 -13Q-6 2 65 -17',null,sky,1.6);
    for(let i=0;i<9;i++){g.fillStyle=white;g.fillRect(i*16-69,-27+8*sin(i*PI/8)-i*.4,4,3)}
    g.restore();
  }
  function wake(g,x,y,k,t,velocity=1){
    g.save();g.translate(x,y);g.scale(k,k);
    for(let i=0;i<46;i++){
      const u=(t*(.65+velocity*.26)+i*.382)%1;
      const a=-46-u*146,b=(6+u*12)*sin(i*62.4)+3*sin(9*u+i);
      g.globalAlpha=.93*(1-u);
      g.strokeStyle=i%3?white:sky;g.lineWidth=1.4+2*(1-u);
      g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a-14,b-3,a-24-12*u,b+1);g.stroke();
    }
    g.restore();
  }
  function splash(g,x,y,k,t,force=1){
    g.save();g.translate(x,y);g.scale(k,k);
    g.fillStyle=white;
    for(let i=0;i<48;i++){
      const u=(t*1.7+i*.347)%1;
      const b=sin(i*5.73);
      g.globalAlpha=(1-u)*.95;
      g.beginPath();g.arc(48+14*b-u*66,-4-(13+11*b)*force*4*u*(1-u)+7*u,3.4*(1-u)+.2,0,2*PI);g.fill();
    }
    g.restore();
  }
  return {ship,wake,splash};
})();
