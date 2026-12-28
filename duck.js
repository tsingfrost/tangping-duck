// The four poses are drawn in a small pixel grid. Change the parts, not the canvas size.
(() => {
  'use strict';
  const canvas = document.getElementById('duck');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const ink='#432b26', seam='#70412a', honey='#dc8942', wheat='#efb560',
    yolk='#ffca54', custard='#ffe3a0', ivory='#fff1bf', white='#fffad9',
    pale='#dbd295', warm='#b48454', teal='#30514b', pine='#1c3c3b',
    reed='#7f996c', fern='#55735a', jade='#4e8475', mint='#92b594';

  const box = (color,x,y,w,h) => {ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  // One-pixel stair steps keep curves legible at integer and fractional pixel scales.
  function oval(color,x,y,w,h) {
    for(let a=-h;a<=h;a++){
      const dx=Math.round(w*Math.sqrt(1-(a/(h+.18))**2));
      box(color,x-dx,y+a,2*dx+1,1);
    }
  }
  function poly(color,coords) {
    const ys = coords.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const cuts=[];
      for(let j=0;j<coords.length;j+=2){
        const k=(j+2)%coords.length;
        const x1=coords[j],y1=coords[j+1],x2=coords[k],y2=coords[k+1];
        if((y1<=y&&y2>y)||(y1>y&&y2<=y))
          cuts.push(Math.round(x1+(y+.5-y1)*(x2-x1)/(y2-y1)));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=1;i<cuts.length;i+=2)box(color,cuts[i-1],y,cuts[i]-cuts[i-1],1);
    }
  }
  function at(x,y,fn){ctx.save();ctx.translate(Math.round(x),Math.round(y));fn();ctx.restore()}
  function quilt(x,y) {
    at(x,y,()=>{
      poly(ink,[-23,3,-19,0,19,0,23,4,23,31,19,35,-19,35,-23,32]);
      poly(seam,[-21,4,-18,2,18,2,21,5,21,30,18,33,-18,33,-21,30]);
      poly(wheat,[-19,5,-17,4,17,4,19,6,19,29,17,31,-17,31,-19,29]);
      poly(pine,[-18,6,-15,5,16,5,18,7,18,28,16,30,-16,30,-18,28]);
      box(teal,-16,7,33,20);
      for(let i=-12;i<15;i+=8)for(let j=8;j<24;j+=8){
        for(let k=0;k<4;k++){
          box(fern,i-k,j+k,1,1);box(fern,i+k,j+k,1,1);
          box(pine,i-k,j+7-k,1,1);box(pine,i+k,j+7-k,1,1);
        }
      }
      for(const [col,r] of [[wheat,5],[ink,4]]){
        for(const [u,v] of [[0,4],[0,-4],[6,0],[-6,0]])oval(col,u,v+17,r,r);
        box(col,-6,13,13,9);
      }
      box(custard,-16,4,13,1);
    });
  }
  function eye(x,y,shut,open) {
    at(x,y,()=>{
      for(const [a,b] of [[-4,-2],[-1,-5],[3,-4],[5,0],[3,4],[-2,4],[-5,2]])oval('#f2c471',a,b,3,3);
      if(shut){
        poly(seam,[-5,0,-2,2,2,2,5,0,5,2,2,4,-2,4,-5,2]);
        box(white,-2,4,5,1);
      }else{
        oval(white,0,1,5,5);oval(ink,-1,1,3,4);
        box('#251f21',-3,0,5,4);
        if(!open){oval('#a9763c',0,-3,5,3);box('#785138',-5,-1,11,2)}
        box(white,0,open?-2:1,2,2);
        if(open)box(seam,-4,-8,7,1);
      }
    });
  }
  function head(x,y,shut,open,rest) {
    at(x,y,()=>{
      // Crown tufts, small sleeping mask, brow and bill
      for(const [u,v,h] of [[-7,-18,6],[0,-20,8],[7,-18,5]]){
        oval(ink,u,v,4,h);oval(honey,u,v,3,h-1);
        oval(yolk,u-1,v-1,2,h-2);box(custard,u-2,v-h+2,2,4);
      }
      oval(ink,0,2,23,21);oval(warm,0,2,21,20);
      oval(custard,-1,1,20,19);oval(ivory,-2,0,19,18);
      oval(white,-5,3,15,14);
      oval(custard,16,8,4,5);oval('#efa266',14,10,4,2);
      box('#ffcf82',12,9,5,1);
      eye(-14,1,shut,open);eye(4,1,shut,open);
      poly(ink,[-24,-8,-20,-16,-14,-19,9,-19,18,-16,22,-11,25,-10,25,-4,16,-4,11,-5,6,-4,-4,-6,-13,-5,-22,-4]);
      poly(seam,[-22,-7,-18,-15,5,-17,17,-14,22,-9,23,-6,11,-6,0,-8]);
      poly(teal,[-22,-7,-20,-13,-15,-17,9,-17,16,-14,18,-8,14,-6,4,-7,-6,-8,-13,-7]);
      poly(fern,[-21,-8,-18,-14,-14,-16,8,-16,14,-14,15,-9,3,-9,-10,-10]);
      box(reed,-15,-16,17,1);box(mint,-15,-16,5,1);
      box(wheat,18,-12,2,6);box(wheat,18,-12,3,1);box(wheat,18,-7,3,1);
      box(custard,4,-15,7,1);box(custard,4,-10,7,1);
      for(let i=0;i<5;i++)box(yolk,9-i,-14+i,2,1);
      poly(seam,[-26,10,-21,8,-16,5,-10,5,-6,7,1,10,-1,14,-8,16,-22,15,-27,13]);
      poly(honey,[-25,11,-17,9,-13,8,-2,11,-4,14,-21,14,-25,13]);
      poly(yolk,[-26,11,-21,9,-16,6,-10,6,-8,8,-1,11,-9,12,-21,12]);
      box(custard,-20,9,6,1);box(seam,-12,7,2,1);
      if(!rest)box('#a66033',-21,12,16,1);
    });
  }
  function wing(x,y) {
    at(x,y,()=>{
      poly(ink,[0,0,7,1,12,8,13,16,10,24,5,30,0,31,-5,24,-7,11,-5,4]);
      poly(teal,[0,2,6,3,10,8,11,16,8,23,4,28,0,29,-3,23,-5,10,-3,5]);
      for(let row=3;row>=0;row--){
        const n=row===3?1:2;
        for(let i=0;i<n;i++){
          const a= i*7+(row===3?2:-2)+(row%2),b=7+row*5;
          oval('#c4bf80',a,b,3,5);oval(row>1?'#44695d':jade,a,b-1,3,4);
          box(mint,a-2,b-2,1,3);
        }
      }
      oval(jade,1,6,5,4);box(mint,-2,3,6,1);
    });
  }
  function foot(x,y) {
    at(x,y,()=>{
      poly(ink,[0,0,6,0,6,5,9,9,7,12,-10,12,-12,9,-5,6,-2,5]);
      poly(honey,[1,0,5,0,5,6,7,10,-9,10,-8,8,-3,7,1,6]);
      poly(yolk,[1,2,4,2,4,6,5,9,-8,9,0,6]);
      box(custard,-4,8,5,1);box(honey,0,9,2,1);
    });
  }
  function body(x,y) {
    oval(ink,x,y,24,22);oval(warm,x,y,22,20);
    oval(custard,x-1,y-1,22,19);oval(ivory,x-3,y-4,20,16);
    for(let j=0;j<4;j++){
      for(let i=0;i<4;i++){
        const u=x-14+i*7+(j%2)*3,v=y+j*4;
        box(pale,u,v,1,2);box(pale,u+1,v+2,4,1);box(pale,u+5,v,1,2);
        box(white,u+1,v+3,4,1);
      }
    }
  }
  function awake(step,blink,open,lift,crouch) {
    const y=step+crouch;
    foot(63,94);foot(85,94);
    quilt(91,48+y);
    wing(54,62+y);
    body(75,78+Math.floor(y/2));
    at(0,y,()=>{
      poly(ink,[58,41,85,42,86,57,93,65,87,73,53,74,53,66,60,57]);
      poly(custard,[60,42,83,44,84,58,90,65,87,72,54,72,54,65,62,57]);
      poly(ivory,[61,48,78,48,78,58,85,65,79,75,54,71,56,65,63,57]);
      poly(white,[62,51,68,54,68,59,57,69,56,66,63,57]);
      poly(ink,[86,53,93,58,57,89,53,84]);
      poly(seam,[86,55,91,58,57,87,54,85]);
      poly('#ab7044',[86,55,88,56,54,86,54,84]);
      box(wheat,70,68,6,6);box(seam,71,69,4,4);
      box(warm,70,73,1,9);box(ink,66,79,10,12);
      box(teal,67,80,8,10);box(wheat,70,81,1,8);box(wheat,68,84,5,1);
      wing(91,60-lift);
      head(68-lift,32-lift,blink,open,false);
    });
  }
  function dreaming(step) {
    quilt(37,69);
    oval(ink,101,72+step,15,9);oval(teal,101,72+step,13,8);
    oval(jade,100,71+step,10,6);box(mint,96,66+step,7,1);
    poly(ink,[112,82,123,86,130,81,133,83,131,90,125,93,114,91]);
    poly(honey,[115,84,123,88,130,83,131,84,129,89,125,91,115,89]);
    poly(yolk,[121,87,124,88,129,84,128,88,124,90]);
    poly(ink,[111,91,123,96,132,94,134,99,130,102,122,105,110,99]);
    poly(honey,[111,93,123,98,131,96,132,99,123,103,110,97]);
    poly(yolk,[118,96,124,99,131,97,129,99,123,101]);
    at(0,step,()=>{
      body(99,81);
      oval(ivory,84,77,9,9);
      poly(ink,[53,70,80,65,87,73,94,102,77,101,69,96,56,88]);
      poly(custard,[54,71,80,67,87,76,89,101,77,99,70,94,54,85]);
      poly(ivory,[52,70,82,67,93,77,90,97,76,95,55,80]);
      poly(ink,[67,67,74,65,95,98,89,101]);poly(seam,[69,68,73,67,94,98,90,99]);
      box(wheat,76,80,6,6);box(ink,77,81,4,4);
      oval(ink,87,97,16,8);oval(teal,87,97,14,6);
      for(let i=0;i<3;i++){oval(reed,79+6*i,97-i,4,4);oval(jade,80+6*i,96-i,4,3)}
      box(mint,88,92,7,1);
      head(46,58,true,false,true);
    });
  }
  let active='idle',change=0,last='',petUntil=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(){
    const t=performance.now(),age=t-change,rest=active==='running'||active==='paused';
    const move=!reduced.matches && active!=='paused';
    const startBend=move && rest && age<150;
    const blink=move && t%4750>4500;
    const step=move ? Math.round(Math.sin(t/610)*1.4):0;
    const lift=move && (t<petUntil||(active==='done' && age<800))?2:0;
    const frame=[active,step,blink,lift,startBend].join('/');
    if(last===frame || document.hidden)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    oval('#170e17aa',75,105,rest?67:40,4);
    if(rest&&!startBend)dreaming(step);
    else awake(step,blink||startBend,!!lift,lift,startBend?6:0);
    last=frame;
  }
  window.duckArt={
    set(state){
      if(active===state)return;
      if(state!=='running'||active!=='paused')change=performance.now();
      active=state;draw();
    },
    pet(){petUntil=performance.now()+680;draw()}
  };
  draw();
  setInterval(draw,100);
})();
