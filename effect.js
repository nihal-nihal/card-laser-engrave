// A compact logical screen, with responsive scaling handled by input.js.
const white='#fafafa',muted='#99999f',paper='#19191b',green='#51bb89',red='#f06b62';
function label(s,x,y,size=14,color=white,weight=500,align='left'){
  c.font=weight+' '+size+'px -apple-system,system-ui,sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
}
function line(x,y,X,Y,w,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function pill(x,y,w,h,title,bg=paper,fg=white){
  box(x,y,w,h,h/2,bg);text(title,x+w/2,y+h/2,14,fg);
}
function header(title){
  text(title,190,54,16,white);line(18,85,362,85,1,'#222');
}
function noise(w,h,opacity){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const ctx=el.getContext('2d'),pixels=ctx.createImageData(w,h);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=Math.random()*255;
    pixels.data.set([n,n,n,opacity],i);
  }
  ctx.putImageData(pixels,0,0);return el;
}
function stage(draw,input){
  let sx,sy,at;
  run(380,760,draw,(type,x,y)=>{
    if(type==='start'){sx=x;sy=y;at=performance.now()}
    input(type,x,y,x-sx,y-sy,(performance.now()-at)/1000);
  });
}
const grain=noise(680,420,17);
function metal(y,turn=0,details=true,bright=false){
  const a=Math.PI*turn;
  c.save();c.translate(190,y);c.transform(max(.013,abs(cos(a))),0,.055*sin(a),1,0,0);
  const silver=bright?['#bebfc3','#f1f3fa','#989ea9','#c8d1da']:['#171719','#333436','#77797e','#353638'];
  box(-168,-104,336,208,15,grad(-153,-96,188,103,...silver));c.clip();c.drawImage(grain,-168,-104,336,208);
  if(cos(a)<0){
    box(-168,-79,336,45,0,'#161619a8');
    if(details){
      label('N I H A L   G H O T A L E',-146,36,12);
      label('4242   0000   0000   0042',-146,64,14);
      label('09 / 30',82,64,12);
    }
  }else{
    const ink=bright?'#535660':'#eee';
    label('N',145,-68,34,ink,900,'right');
    label('Nihal Ghotale',-146,76,12,ink);
    label('VISA',146,72,23,ink,850,'right');
    box(-143,-20,40,30,6,grad(-142,-20,-102,10,'#aaa','#efe8d0','#aaa'));
    for(let i=0;i<3;i++)line(-143,-14+i*9,-103,-14+i*9,1,'#7777');
  }
  c.restore();
}
function settings(lock){
  for(const [i,name] of ['Lock card','View PIN','Change PIN','Spending limits'].entries()){
    const y=394+i*64;
    box(18,y,344,60,15,paper);label(name,36,y+30);
    if(i===0){box(292,y+14,52,32,16,lock?green:'#38383b');dot(lock?328:308,y+30,13,white)}
    else label('›',332,y+30,20,muted);
  }
}
let turn=0,goal=0,elapsed=-1;
const sparks=[];
stage((dt)=>{
  turn=mix(turn,goal,1-exp(-dt*8));
  header('View card details');metal(222,turn,false);
  if(elapsed>=0&&turn>.95){
    elapsed+=dt;
    const progress=clamp(elapsed/3.4)*3;
    const rows=['NIHAL GHOTALE','4242    0000    0000    0042','EXP    09 / 30'];
    rows.forEach((str,i)=>{
      const p=clamp(progress-i),y=219+i*30;
      c.save();c.font='600 15px system-ui';const width=c.measureText(str).width*p;
      c.beginPath();c.rect(48,y-16,width,32);c.clip();label(str,48,y,15,'#e6e5dc',600);c.restore();
      if(p>0&&p<1){
        const x=48+width;
        c.save();c.shadowBlur=26;c.shadowColor='#ffe395';dot(x,y,6,'#fff');c.restore();
        for(let j=0;j<9;j++)sparks.push({x,y,vx:Math.random()*370-185,vy:Math.random()*480-310,age:0});
      }
    });
  }
  pill(22,355,336,54,turn<.5?'Flip card':elapsed<0?'✧  Engrave':elapsed<3.4?'Engraving…':'Engrave again',white,'#141414');
  label('Card details',22,462,18);label('Cardholder',22,509,14,muted);label('Nihal Ghotale',22,534,18);
  label('Virtual card number',22,598,14,muted);label('4242  0000  0000  0042',22,626,18);
  for(let i=sparks.length-1;i>=0;i--){
    const s=sparks[i];s.age+=dt;s.x+=dt*s.vx;s.y+=s.vy*dt;s.vy+=690*dt;
    line(s.x,s.y,s.x+s.vx*.017,s.y+s.vy*.017,1.4,'rgba(255,230,175,'+clamp(1-s.age*1.9)+')');
    if(s.age>.54)sparks.splice(i,1);
  }
},(type,x,y)=>{
  if(type!=='start')return;
  if(y<338){goal=1-goal;elapsed=-1}
  else if(goal===0)goal=1;
  else if(elapsed<0||elapsed>3.4)elapsed=0;
});
