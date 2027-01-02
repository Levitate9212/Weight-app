/* Life at the trailhead. Use the same wardrobe as the expedition. Render the
   seasonal plate once, then only animate the transparent foreground at 15 fps. */
window.CampScene=(()=>{
  const root=document.getElementById('island'),canvas=document.getElementById('campLife');
  const g=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)');
  const sprites=new Map(),paint=new Image();
  let scene,frame=0,last=0,clock=0,visible=false;
  const stamp=()=>requestAnimationFrame(()=>draw(performance.now(),true));
  const models={
    mug0:['0-272',1229,5,93,242],mug1:['0-0',930,5,109,262],
    map0:['0-0',792,5,128,262],photo1:['0-0',1049,5,123,262],
    drink0:['0-0',136,5,122,262],idle1:['0-0',268,5,105,262],
    fireside:['1-565',769,5,456,384],
    plan:['2-0',320,5,294,410],stretch1:['2-0',1302,5,89,262],
    time0:['0-0',383,5,122,262],journal1:['2-0',1542,5,113,262],
    wave0:['0-272',488,5,109,242],hood1:['0-272',975,5,132,242],
    cheers:['1-146',774,4,347,410],highfive:['1-146',406,4,358,410]
  };
  function costume(name){
    const src=models[name][0];
    if(!sprites.has(src)){
      const im=new Image();sprites.set(src,im);im.onload=stamp;
      im.src='./vershina20/poses/'+src+'.webp';
    }
    return sprites.get(src);
  }
  function line(x,y,u,v,col,w=2){
    g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';
    g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  function spot(x,y,r,color,h=r,angle=0,stroke=false){
    g.beginPath();g.ellipse(x,y,r,h,angle,0,Math.PI*2);
    if(stroke){g.strokeStyle=color;g.lineWidth=3;g.stroke()}else{g.fillStyle=color;g.fill()}
  }
  function glow(x,y,r,col,a){
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,col);light.addColorStop(1,'#ffb34e00');
    g.save();g.globalCompositeOperation='screen';g.globalAlpha=Math.min(1,a);
    g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r);g.restore();
  }
  function lantern(x,y,h){
    line(x,y,x,y-h,'#552e12',6);line(x-1,y,x-1,y-h,'#ffb02b',2);
    g.fillStyle='#61320e';g.fillRect(x-9,y-h-23,18,24);g.fillStyle='#ffdf55';g.fillRect(x-6,y-h-20,12,16);
    line(x-11,y-h-23,x,y-h-33,'#553721',6);line(x,y-h-33,x+11,y-h-23,'#553721',6);
    glow(x,y-h-14,42,'#ffae22',.85)
  }
  function bridge(x,y,lit){
    g.save();g.translate(x,y);g.rotate(-.08);
    for(let i=0;i<16;i++){
      const dx=(i-8)*11,dy=(i-8)**2*.23;
      line(dx,dy,dx+7,dy+24,'#593724',12);
      line(dx,dy,dx+7,dy+16,'#c28b56',8)
    }
    for(const dy of [-3,20]){
      g.beginPath();g.moveTo(-89,dy-13);g.quadraticCurveTo(0,dy-44,89,dy-13);
      g.strokeStyle='#713b1a';g.lineWidth=7;g.stroke();g.strokeStyle='#db9d63';g.lineWidth=2;g.stroke();
      for(const i of [-1,0,1]){
        const v=dy+i*i*15;
        if(lit&&i&&dy>0)lantern(i*81,v,32);
        else{line(i*81,v,i*81,v-34,'#714220',9);line(i*81-2,v,i*81-2,v-33,'#eba95f',3)}
      }
    }
    g.restore()
  }
  function person(name,x,y,h,flip){
    const img=costume(name);
    if(!img.naturalWidth)return;
    const [,u,v,w,b]=models[name],width=h*w/b;
    spot(x,y-2,width*.44,'#12203765',6);
    g.save();g.translate(x,y);if(flip)g.scale(-1,1);
    g.drawImage(img,u,v,w,b,-width/2,-h,width,h);g.restore()
  }
  function equipment(sp,x,y,id){
    const color=id?'#33c6c7':'#d87629';
    g.save();g.translate(x,y);g.scale(.84,.84);
    spot(0,0,35,'#0e111f88',7)
    if(/лыж|сноуборд/.test(sp)){
      for(const i of [-1,1]){
        line(i*8,0,i*16,-76,'#3f2c29',9);line(i*8,0,i*16,-76,color,5);line(i*10,-22,i*11,-35,'#f8f2d2',6);
      }
    }else if(/вело/.test(sp)){
      for(const i of [-1,1]){spot(i*24,-16,16,'#191933',16,0,true);line(i*24,-16,i*14,-40,color,4);line(i*24,-16,0,-16,color,3)}
      line(0,-16,-14,-40,color,4);line(-14,-38,14,-38,color,4);line(14,-38,24,-47,'#181f2c',5);line(-20,-42,-10,-42,'#313043',6)
    }else if(/силов|зал|тренаж|кроссф/.test(sp)){
      line(-26,-13,26,-13,'#242f40',7);
      for(const i of [-1,1]){line(i*17,-24,i*17,-4,'#132339',13);line(i*19,-22,i*19,-4,color,6)}
    }else{
      // Trail shoes and a colour-matched insulated bottle by the porch.
      line(18,-8,18,-36,'#152c36',17);line(18,-9,18,-34,color,13);
      line(15,-12,15,-32,'#fff6',3);line(18,-43,18,-37,'#273b52',10);
      line(12,-36,24,-36,'#f3d9bd',2.4);
      for(const i of [0,1]){
        const j=i*7;
        g.save();g.translate(j-5,j-10);g.rotate(-.07)
        line(-22,0,1,-1,'#0c182b',10);line(-22,-1,1,-2,'#dcd7bf',5);
        line(-22,-8,-1,-6,color,9);line(-22,-13,-13,-11,color,10);
        line(-22,-14,-20,-14,'#302c30',5);
        line(-14,-13,-16,-8,'#efe5d7',2);line(-10,-11,-12,-7,'#efe5d7',2);
        g.restore();
      }
    }
    g.restore()
  }
  function fire(x,y,t){
    glow(x,y-10,52,'#ffa226',.6+.1*Math.sin(t*7));
    line(x-14,y-4,x+14,y+3,'#632d18',7);line(x+14,y-4,x-14,y+2,'#43251e',7);
    for(let i=0;i<6;i++){
      const a=i/6,r=(t*.9+a)%1;
      spot(x+Math.sin(i*9+t*2)*8,y-7-r*24,7-6*r,i%2?'#ff8b16':'#ffe367',13-10*r,.18*Math.cos(8*t+i))
    }
  }
  function smoke(x,y,t,scale){
    for(let j=0;j<20;j++){
      const p=(j/20+t*.16)%1;
      const xx=x+scale*(p*p*61+8*Math.sin(p*7+t*.62)*p),yy=y-p*110*scale;
      const r=scale*(7+22*p);
      g.save();g.globalAlpha=.27*(1-p);
      const cloud=g.createRadialGradient(xx,yy,1,xx,yy,r);
      cloud.addColorStop(0,'#fff4e1');cloud.addColorStop(1,'#d0dceb00');g.fillStyle=cloud;g.fillRect(xx-r,yy-r,2*r,2*r);g.restore()
    }
  }
  function flags(x,y,w,t,winter){
    for(let i=0;i<15;i++){
      const p=i/14,X=x+w*p,Y=y-9*Math.sin(p*Math.PI*2)+11*Math.sin(p*Math.PI);
      if(i)line(X-w/14,Y-2,X,Y,'#21403b',2.4);
      const c=['#ff9544','#5bf1ec','#fff490','#ff5366'][i%4];
      if(winter){spot(X,Y+3,4,c);glow(X,Y+3,11,c,.6+.28*Math.sin(t*2+i))}
      else{g.fillStyle=c;g.beginPath();g.moveTo(X-5,Y);g.lineTo(X+6,Y);g.lineTo(X+2,Y+13);g.fill()}
    }
  }
  function control(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;last=0;
    if(visible&&!document.hidden)draw(performance.now(),true)
  }
  function tick(t){
    frame=0;
    if(document.hidden||!visible||still.matches)return;
    if(t-last>65)draw(t,false);
    else frame=requestAnimationFrame(tick);
  }
  function draw(now,force){
    if(!scene||!paint.naturalWidth)return;
    if(!force)clock+=Math.min(.2,Math.max(0,now-last)/1000);
    last=now;
    const s=scene,b=layout[s.season];
    g.clearRect(0,0,900,600);
    const t=still.matches?4:clock;
    const [x,y]=b.people,[u,v]=b.bridge;
    const f=s.level>=1,gl=s.night+s.dusk*.66;
    if(s.level>=2)bridge(u,v,s.level>=3);
    if(s.level>=4)lodge(b,t,gl);
    if(s.level>=5)flags(b.bunting[0],b.bunting[1]-30,160,t,true);
    for(const [x,y] of b.windows)glow(x,y,39,'#ffb133',.07+.73*gl);
    smoke(...b.chimney,t,s.season==='summer'?.46:.91);
    if(s.holiday)flags(...b.bunting,190,t,true);
    if(s.level>=6)flags(468,247,143,t,false);
    const pair=s.count===2;
    const shared=pair&&s.together&&s.fresh;
    if(f&&(!pair||s.stage!=='Ночь'&&s.stage!=='Закат')&&!shared)fire(x+2,y-2,t);
    if(shared)person('highfive',x,y-6,138);
    else if(pair&&s.stage==='Закат')person('plan',x,y-5,141);
    else if(pair&&f&&s.stage==='Ночь'){
      person('fireside',x,y+5,136);glow(x,y-20,47,'#ffa22d',.5+.12*Math.sin(5*t))
    }else{
      const poses=s.stage==='Рассвет'?['mug0','stretch1']:s.stage==='Ночь'?['mug0','mug1']:s.stage==='Закат'?['map0','journal1']:['map0','photo1'];
      if(s.gear[0]&&s.stage==='День')poses[0]='drink0';
      if(s.gear[1]&&s.stage==='День')poses[1]='journal1';
      person(poses[0],x-40,y,128);
      if(pair)person(poses[1],x+40,y-9,118)
    }
    s.gear.forEach((v,i)=>{if(v)equipment(v,...b.gear[i],i)});
    if(!frame&&visible&&!document.hidden&&!still.matches)frame=requestAnimationFrame(tick);
  }
  function update(weather,series,profiles,today){
    if(!weather)return;
    const date=CampHistory.iso(today),day=date.slice(5);
    const state={season:weather.season,stage:weather.stage,level:series.level,night:weather.env[0]+(weather.env[8]||0),dusk:weather.env[2],
      gear:profiles.map(p=>{const x=p.medals?.stats?.lastSession;return x?.date===date?String(x.sport||'').toLowerCase():''}),
      count:profiles.length,together:series.bothToday,fresh:series.current===series.best&&[7,14,21,30,60,100].includes(series.best),
      holiday:day>='12-24'||day<='01-08'};
    if(scene&&JSON.stringify(state)===JSON.stringify(scene))return;
    scene=state;refresh();control()
  }
  const observer=window.IntersectionObserver&&new IntersectionObserver(es=>{visible=es[0].isIntersecting;control()});
  if(observer)observer.observe(canvas);else visible=true;
  document.addEventListener('visibilitychange',control);
  still.addEventListener?.('change',control);

  const layout=Object.fromEntries(['winter','spring','summer','fall'].map((season,i)=>[season,{
    tile:[i%2*768,Math.floor(i/2)*512],people:[275,385],gear:[[394,326],[645,369]],bridge:[529,314],
    chimney:[300,148],windows:[[298,257],[375,269],[430,265],[407,212]],bunting:[247,229]
  }]));
  function lodge(b,t,gl){
    const [sx,sy]=b.tile;
    spot(719,319,56,'#09162d66',10);g.save();g.translate(719,324);g.scale(-.49,.49);g.translate(-321,-262);
    g.beginPath();for(const [x,y] of [[190,196],[249,164],[248,130],[268,129],[270,157],[357,133],[438,195],[418,210],[416,259],[208,259],[207,209]])g.lineTo(x,y);
    g.closePath();g.clip();g.drawImage(paint,sx,sy,768,512,0,0,768,512);g.restore();
    glow(697,304,29,'#ffb32a',gl);smoke(751,258,t,.48)
  }
  function refresh(){
    if(!paint.naturalWidth||!scene)return;
    const bg=document.getElementById('campPlate'),ctx=bg.getContext('2d');
    const [sx,sy]=layout[scene.season].tile;
    ctx.clearRect(0,0,768,512);ctx.drawImage(paint,sx,sy,768,512,0,0,768,512);
    root.dataset.season=scene.season;
    const k=scene.night,d=scene.dusk;
    ctx.save();ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle='rgba(12,30,78,'+(.34*k)+')';ctx.fillRect(0,0,768,512);
    ctx.fillStyle='rgba(246,114,42,'+(.18*d)+')';ctx.fillRect(0,0,768,512);
    ctx.restore();
    root.classList.add('painted')
  }
  paint.onload=()=>{refresh();control()};
  paint.onerror=()=>{const a=document.getElementById('islandArt');a.src='./camp/brook.webp?v=1';root.classList.add('legacy')};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{paint.src='./camp/seasons.webp?v=1'},{once:true});
  else paint.src='./camp/seasons.webp?v=1';
  return {update}
})();
