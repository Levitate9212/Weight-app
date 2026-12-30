/* The route is calibrated on the 1122 by 1402 painted ridge. */
(function(host){
'use strict';
const W=1122,H=1402,pi=Math.PI,T=pi*2,{abs,exp,min,max,sin,cos,sqrt,pow,floor}=Math;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,S=x=>{x=sat(x);return x*x*(3-2*x)},turn=(t,a,b)=>S((t-a)/(b-a)),mod=(x,d)=>x-d*floor(x/d);
const rand=n=>mod(sin(423.674*n+2.123)*14572.931,1)
const path=[
 [0,438,1340],[5,390,1296],[10,364,1242],[15,364,1197],[20,395,1147],[25,428,1101],[30,455,1059],[33,485,1014],
 [35,519,987],[37,579,956],[39,653,925],[41,752,893],[42,799,872],[43,829,852],[44,825,828],[45,801,813],[46,764,797],[47,716,778],[48,674,757],[49,665,733],
 [50,688,705],[51,729,686],[53,800,657],[54,819,641],[55,819,621],[56.5,788,598],[58,720,576],[59.5,685,558],[60.5,689,541],[61.5,723,524],[63,807,510],[64,841,500],[65,833,490],[66.5,793,476],[67.5,804,459],[69,874,433],[70,902,411],[71,898,392],[72,865,379],[74,792,358],[75.5,760,342],[77,775,324],[78.5,825,306],[80,868,286],[81,860,269],[83,794,249],[85,737,232],[87,714,215],[89,732,194],[91,776,175],[92,799,159],[94,806,144],[96,798,128],[100,794,111]
]
function along(a,p){
 if(p<=a[0][0])return a[0].slice(1);if(p>=a[a.length-1][0])return a[a.length-1].slice(1)
 let j=0;while(p>a[j+1][0])j++;
 let prev=a[max(0,j-1)],left=a[j],right=a[j+1],next=a[min(a.length-1,j+2)],d=right[0]-left[0],u=(p-left[0])/d
 return [1,2].map(n=>{const b=left[n],c=right[n],t=(c-prev[n])*d/(right[0]-prev[0]),r=(next[n]-b)*d/(next[0]-left[0]);return b+u*(t+u*(3*(c-b)-2*t-r+u*(2*(b-c)+t+r)))})
}
const pos=p=>along(path,p)
const gold='#ff912f',mint='#27e0cf'
const themes={day:[0,0,0,0,0,0],evening:[.27,0,1,0,0,0],moon:[1,0,0,0,0,0],rain:[0,1,0,1,0,0],storm:[0,1,0,1,1,0],snow:[0,1,0,0,0,1]}
const water=[
 [[0,1004,731],[.38,981,774],[.57,951,798],[.73,938,821],[1,981,840]],
 [[0,920,810],[.3,952,819],[.52,986,832],[.75,1004,859],[1,1045,869]],
 [[0,951,834],[.35,978,853],[.55,1008,874],[1,1067,886]],
 [[0,999,890],[.35,1051,909],[.5,1036,929],[.87,987,951],[1,992,968]],
 [[0,990,944],[.41,988,969],[.56,965,983],[1,914,997]],
 [[0,934,977],[.5,961,992],[1,1009,1010]]
]
function paint(c,images,state){
 const {t,env,quality=1,v,l,zoom=0,unlock=0,focus=0,season='summer',peek=0}=state;
 const winter=season==='winter',fall=season==='fall'
 const [night,over,dusk,rain,thunder,snow,wind=1+thunder*.6+rain*.41,mist=0,darkCloud=0,dawn=0]=env
 const clearSky=(1-.92*darkCloud)*(1-.9*mist)
 function linear(a,b,x,y,stops){const g=c.createLinearGradient(a,b,x,y);for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);return g}
 function glow(x,y,r,col,a){
  if(a<.003)return;c.save();c.globalAlpha*=sat(a);let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 function dot(x,y,r,col){if(r<.01)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill()}
 function line(x,y,a,b,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 function finish(col,stroke,width){if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
 function spark(x,y,r,color){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.35);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*1.35);c.quadraticCurveTo(x,y,x-r,y);finish(color)}
 function hillFlag(){
  c.save();c.translate(season==='spring'?814:796.7-2*night,60)
  function cloth(u,j){
   let a=t*4.8-u*8.6+.64*j
   return [u*(80+3*sin(a*.67)),j*(32-3*u)+u*((6*sin(a)+2.5*sin(2.11*a))*(.45+.55*wind)+3.6+6*max(0,1-wind))]
  }
  c.beginPath();c.moveTo(0,0)
  for(let n=0;n<=38;n++)c.lineTo(...cloth(n/38,0))
  c.lineTo(...cloth(.81,.53))
  for(let n=38;n>=0;n--)c.lineTo(...cloth(n/38,1))
  c.closePath();finish(linear(0,0,2,37,['#fff49b','#ffca23','#f1950b']),'#6b3811',1.8)
  c.save();c.clip()
  for(let i=0;i<54;i++){
   let x=i/54,ph=x*8.6-t*4.8
   line(...cloth(x,0),...cloth(x+.039,1),'rgba(144,51,2,'+(.34*sat(sin(ph)))+')',1.9)
  }
  c.translate(5,2*sin(t*4.8-2.7));c.beginPath()
  c.moveTo(7,22);c.lineTo(17,9);c.lineTo(24,16);c.lineTo(30,10);c.lineTo(42,23);c.lineTo(30,16);c.lineTo(26,21);c.lineTo(17,14);c.closePath();finish('#32313b')
  c.restore();line(2,1,2,30,'#fffaab',2);c.restore()
 }
 function atmosphere(){
  c.save()
  const day=max(0,1-night-over)
  if(darkCloud>.001){
   c.fillStyle=linear(0,0,0,1060,['#061530d9','#081f4292','#081a3a3b','#09193549'])
   c.globalAlpha=darkCloud;c.fillRect(0,0,W,H);c.globalAlpha=1
  }
  if(mist>.002){
   c.fillStyle=linear(0,0,0,1270,['#a1bbd500','#a1bbd5ad','#b4cfe64c','#bbd2ea00'])
   c.globalAlpha=mist*(1-night*.62);c.fillRect(0,0,W,H);c.globalAlpha=1
  }
  if(dusk>.003){
   c.fillStyle=linear(0,0,0,1050,['#6436649e','#ff742c68','#a331392b','#5b245953']);c.globalAlpha=dusk;c.fillRect(0,0,W,H)
   c.globalAlpha=1;glow(38,306,593,'#ff9b37',dusk*.56)
   if(dawn>.001)glow(98,180,780,'#ffbfce',.44*dawn*(1-over))
  }
  glow(68,291,190+12*sin(t*.9),'#ffdf84',day*.24)
  glow(68,291,80,'#ffffb5',day*(.35+.09*sin(t*1.24)))
  if(night>.02){
   for(let j=0;j<93*quality;j++){const x=rand(j+1)*1090,y=rand(j+176)*275;if(y>270-204*exp(-(((x-795)/163)**2)))continue
    let m=(1+sin(t*(1+rand(j+82)*2)+j*13))*.5
    c.globalAlpha=(.16+.82*m)*night*clearSky
    if(j%8==1)spark(x,y,1.2+3.1*m,'#e6faff');else dot(x,y,.76+1.23*m,'#d7f0ff')
   }
   c.globalAlpha=1;glow(181,163,111,'#91d5ff',.19*night*clearSky)
   let u=mod(t-1.6,8)/1.14
   if(u<1){let x=694-281*u,y=27+126*u;c.globalAlpha=night*clearSky*sin(pi*u);let g=linear(x,y,x+130,y-58,['#ffffff','#cceaff00']);line(x,y,x+130,y-58,g,2);dot(x,y,2.7,'white')}
  }
  c.restore()
 }
 function fog(){
  c.save()
  const col=night>.54?'#87c6ff':over>.52?'#c1d6e9':'#fff7e8'
  for(let j=0;j<6;j++){
   let x=[-59,309,411,900,1083,309][j]+mod(t*(11+j*1.7)+18*j,412)-166
   let y=[407,478,375,309,373,519][j]+6*sin(t*.67+j*11)
   let amount=(.6-.42*cos((mod(t*(11+j*1.7)+18*j,412)/412)*T))*(1-.5*night)
   c.save();c.translate(x,y);c.rotate(-.16);c.scale(1,.34)
   for(let k=0;k<8*quality;k++)glow(k*26+9*sin(t*.43+k),23*sin(k*2.35+j)+11*sin(t*.28+k),80+rand(j*8+k)*82,col,(.145+over*.21+mist*.33)*amount)
   c.restore()
  }
  c.restore()
 }
 function life(){
  if(night>.97||over>.84||night+over>.97||mist>.55)return
  let a=mod(t+.1,17.4)
  c.save()
  for(let j=0;j<6;j++){
   let x=-93+83*a-j*44,y=233-9*a+23*sin(.46*a-1+.098*j)+[0,26,47,-21,68,-31][j]
   if(x<-25||x>1140)continue
   let sz=1.36-j*.085,flap=sin(a*7.7+.61*j),open=flap*.6+.32
   c.save();c.globalAlpha=.91*(1-night-over)*(1-mist);c.translate(x,y);c.rotate(-.075+.16*sin(.7*t+j))
   c.scale(sz,sz);c.beginPath();c.moveTo(-14,-8*open);c.quadraticCurveTo(-6,-9*open,0,-1);c.quadraticCurveTo(6,-11*open,14,-8*open)
   c.quadraticCurveTo(6,-6*open,2,2);c.lineTo(-2,3);c.quadraticCurveTo(-7,-6*open,-14,-8*open)
   finish('#1b2940');c.restore()
  }c.restore()
 }
 function cascade(){
  c.save()
  for(let j=0;j<water.length;j++){
    const path=water[j]
    for(let n=0;n<16*quality;n++){
     let rn=n+117*j,fr=mod(t*(.69+.66*rand(rn+219))+rand(rn+75),1),p=along(path,fr),b=along(path,min(1,fr+.045+rand(rn+2)*.10))
     let x=25*(rand(rn*19)-.5),y=14*(rand(rn+12)-.5)
     c.globalAlpha=(.55-.25*night)*sin(pi*fr)
     line(p[0]+x,p[1]+y,b[0]+x,b[1]+y,'#efffff',1.3+2*rand(rn-5))
    }
    let p=along(path,.85)
    for(let n=0;n<10*quality;n++){
     let f=mod(t*1.8+rand(n*11+j),1)
     c.globalAlpha=.66*(1-f)*(1-.6*night)
     dot(p[0]+(rand(j+n*15)-.5)*(12+32*f),p[1]-36*f*(1-f),1.8*rand(n+39)+.9,'#edffff')
    }
  }
  for(let j=0;j<80*quality;j++){
   let y=577+rand(j+500)*190,base=along([[570,235,5],[607,159,18],[628,182,17],[662,102,24],[690,126,33],[735,70,25],[775,38,19]],y)
   let a=.5+.5*sin(t*(1.9+rand(j)*3)+j*38)
   let x=base[0]+(rand(j+173)-.5)*base[1]*2+4*sin(t*.86+j)
   c.globalAlpha=((.89-over*.50))*a
   line(x-7*a,y,x+10*a,y,'#fffada',1.2+a)
   if(j%11==0&&a>.74)spark(x,y,(a-.74)*15,'#fffbe6')
  }
  c.restore()
 }
 function hut(){
  c.save()
  const fire=sat(((peek||min(v,l))-49.4)/.6),f=1+.13*sin(t*15)+.04*sin(t*21.2)
  glow(521,644,64,'#ff9825',(.11+.29*night+.11*over+.22*fire)*f)
  glow(611,648,53,'#ff9d27',(.07+.22*night+.12*over+.18*fire)*f)
  for(let p of [[506,644],[523,644],[581,645],[617,645]])glow(p[0],p[1],15,'#ffe45f',.36*f)
  hillFlag()
  c.save()
  for(let k=0;k<24*quality;k++){
   let u=mod(k/(24*quality)+t*.269,1),x=552-90*wind*pow(u,1.52)+8*u*sin(5*t-14*u),y=581-80*u-5*u*sin(u*9+t)
   glow(x,y,6+25*u,'#f4fcff',.61*pow(1-u,1.33)*min(1,u*19))
  }
  c.restore()
  if(fire>.01){
   c.save();c.translate(654,684);c.globalAlpha=fire*(1-rain*.45)
   glow(0,-6,57,'#ff6f11',.66*f);glow(0,-9,24,'#ffc038',.99*f)
   line(-9,-1,8,2,'#43283b',4);line(-7,1,8,-2,'#5e3b2b',3)
   for(let j=0;j<5;j++){
    let h=14+6*cos(14*t+j)+j*1.4,x=(j-2)*3
    c.beginPath();c.moveTo(x-4,-1);c.bezierCurveTo(x-10,-9,x+5,-15,x+5*sin(j+9*t),-h);c.quadraticCurveTo(x+11,-7,x+4,-1);finish(j>1?'#ffc735':'#f54409')
   }
   glow(0,-6,11,'#fff8b6',1)
   for(let j=0;j<13*quality;j++) {
    let a=mod(t*(.44+rand(j)*.6)+rand(j+351),1)
    dot(11*sin(a*7+j)*a-14*a,-10-52*a,2*(1-a),'#fff296')
   }
   c.restore()
  }
  if(unlock>0){
    c.save();c.globalAlpha=sin(unlock*pi)
    for(let i=0;i<32;i++){
     let a=rand(i)*T,x=666+cos(a)*(75+rand(i+9)*153)*unlock,y=689+sin(a)*(107*unlock)-294*unlock+222*unlock*unlock
     spark(x,y,3.8+4*rand(i*39),i%2?'#ffffa6':'#fff6d5')
    }c.restore()
  }
  if(night>0&&!winter){
    c.save()
    for(let i=0;i<34*quality;i++){
      let x=rand(753+i)*1000+60+12*sin(t*1.64+i),y=710+rand(i+526)*621+23*sin(i*13+t)
      c.globalAlpha=night*clearSky*pow(.5+.5*cos(t*2.27+i*82),2);glow(x,y,14,'#ffd12b',.53);dot(x,y,2.3,'#ffffbf')
    }c.restore()
  }
  c.restore()
 }


 function weather(){
  c.save()
  if(thunder>.02){
    let u=mod(t-4.92,6.45),light=sat(1-u/.71)**2*thunder
    if(light>.001){
     glow(315,93,461,'#d7e3ff',light*.53)
     c.globalAlpha=light
     for(let n=0;n<3;n++){
      let x=325,y=24
      c.beginPath();c.moveTo(x,y)
      for(let j=0;j<20;j++){
       let x1=x+(rand(j+6)-.66)*57;let y1=y+rand(j+102)*18+4
       c.lineTo(x1,y1)
       if(j%7===5){c.lineTo(x1+35,y1+34);c.lineTo(x1+62,y1+67);c.moveTo(x1,y1)}
       x=x1;y=y1
      }
      finish(null,['#a0baff48','#cddcff88','#fffaff'][n],[13,5,2.4][n])
     }
    }
  }
  if(rain>.01){
    for(let i=0;i<485*quality*(.4+.6*rain);i++){
     let f=rand(i*13.47),y=mod(t*(930+920*f)+rand(i+190)*1480,1480)-40
     let x=mod(1205*rand(i+682)-.236*y-63*t,1220)-55
     c.globalAlpha=rain*(.16+.42*f)
     line(x,y,x-(5+7*f)*min(1.7,.45+.55*wind),y+17+27*f,'#d9f4ff',.85+1.6*f)
    }
    for(let j=0;j<36*quality;j++){
     let r=mod(t*2.7+j*.3131,1),p=pos(rand(j*14.632)*55)
     c.globalAlpha=.6*(1-r)*rain;c.strokeStyle='#e7f2fe';c.lineWidth=1.6
     c.beginPath();c.ellipse(p[0]+22*rand(j)-11,p[1],1+9*r,1+2*r,-.32,0,T);c.stroke()
    }
  }
  if(snow>.012){
   for(let j=0;j<346*quality*(.4+.6*snow);j++){
    let f=rand(j+41),x=mod(rand(j+638)*1340-t*(34+f*62)+19*wind*sin(t*(.67+f)+j*75),1340)-86
    let y=mod(t*(38+f*110)+rand(j+837)*1544,1544)-84
    c.globalAlpha=pow(snow,.57)*(.42+.55*f)*(.88+.12*sin(t+j))
    dot(x,y,1+3.46*f*f+(1-snow)*1.25,'#f3fdff')
   }
  }
  c.restore()
 }
 // Hand-inked foreground foliage follows local gusts
 function grass(){
  c.save()
  if(winter){
   if(night<.6&&over<.75){
    for(let i=0;i<55*quality;i++){
      const shine=sin(t*1.56+i*8.6)
      if(shine>.57)spark(36+1040*rand(i+411),1050+346*rand(i*3+528),(shine-.56)*10,'#fffffe')
    }
   }
   c.restore();return
  }
  if(fall){
   for(let j=0;j<20*quality;j++){
    const u=mod(t*(.058+rand(j+470)*.065)+rand(j+102),1)
    const x=rand(j*3+13)*1270-190*u+30*sin(t*1.05+j)
    const y=520+u*921+70*rand(j+27)+sin(t*1.3+j)*12
    c.save();c.globalAlpha=.91*sin(u*pi);c.translate(x,y);c.rotate(3*u*pi+.35*sin(t+j))
    c.scale(1,.34+.61*abs(sin(t*1.6+j)))
    c.beginPath();c.moveTo(-10,1);c.quadraticCurveTo(-3,-8,10,-1);c.quadraticCurveTo(4,8,-10,1);finish(j%2?'#e8741d':'#ffc645','#723321',1)
    c.restore()
   }
   c.restore();return
  }
  const lit=night>.5?'#86b4cc':over>.52?'#93a595':'#e5bf49'
  for(const [x,y,h] of [[942,469,18],[973,474,19],[1041,474,23],[410,576,31],[617,527,24],[655,557,20],[687,576,16],[1010,616,14],[1082,650,24],[471,833,25],[549,820,18],[341,685,22]]){
   const push=wind*(.62*sin(t*2.7+x*.016)+.28*sin(t*4.3+y*.17)-.48)
   const tip=push*h*.143
   c.save();c.translate(x,y)
   line(0,h,tip,-5,night>.52?'#0c273d':'#203d22',2.4)
   for(let j=0;j<5;j++){
    const dx=tip*(1-j/5),dy=-4+j*h/5,span=(j+1)*h/11
    for(const dir of [-1,1]){
     c.beginPath();c.moveTo(dx,dy+5);c.quadraticCurveTo(dx+dir*span*.8,dy+7,dx+dir*span,dy+1+push*dir);c.lineTo(dx,dy);finish(dir==1?'#152f2b':'#42552a')
     if(dir<0)line(dx-1,dy+1,dx-span,dy+1-push,lit,1.3)
    }
   }
   c.restore()
  }
  if(season==='spring'){c.restore();return}
  for(let [x,y,a,s] of [[39,1151,.55,.72],[99,1207,.25,.6],[572,1307,.7,.9],[687,1138,.21,.65],[925,1119,.12,.43],[1022,1075,.68,.78],[810,1312,.41,.8],[1092,1274,.5,.82],[1109,998,.32,.6],[75,1366,.21,.85]]){
   for(let j=0;j<9*quality;j++){
    let h=92*rand(j+9)*s+19,dx=14*sin(t*1.52-1.68*x+j*.27)*wind+h*a-18+j*4,xx=x+6*j
    dx+=5*sin(2.4*t+j*.19+2.7*x)*wind
    c.beginPath();c.moveTo(xx,y);c.quadraticCurveTo(xx+dx*.17,y-h*.62,xx+dx,y-h);c.quadraticCurveTo(xx+dx*.21+6,y-h*.68,xx+2,y)
    finish(night>.63?(j%2?'#407784':'#113e47'):j%2?'#d9c341':'#6d8d27')
    if(j%4===0){
     line(xx+dx*.77,y-h*.85,xx+dx,y-h,night>.63?'#93b7bd':'#ffe6a1',3)
    }
   }
  }
  c.restore()
 }
 if(state.weatherOnly){weather();return}
 const {z,ox,oy}=state.view||{z:1+zoom*.095,ox:-zoom*49,oy:-zoom*42}
 c.save();c.lineCap='round';c.lineJoin='round'
 c.translate(ox,oy);c.scale(z,z)
 if(images){
   c.drawImage(images[0],0,0,W,H)
   if(night>.0001){c.globalAlpha=sat(night/max(1e-5,1-over));c.drawImage(images[1],0,0,W,H);c.globalAlpha=1}
   if(over>.0001){c.globalAlpha=sat(over);c.drawImage(images[2],0,0,W,H);c.globalAlpha=1}
 }
 atmosphere();fog();cascade();life();hut();grass();host.Trail?.draw(c,state);c.restore()
 // Weather near the viewer keeps its apparent size as the camera moves.
 c.save();c.lineCap='round';weather();c.restore()
 if(peek||state.hidePins)return {z,ox,oy,info:[]}
 // HUD is painted at fixed size, respective anchors travel along the path.
 c.save();c.lineCap='round';c.lineJoin='round'
 const anchors=[v,l].map(p=>pos(p).map((w,j)=>w*z+(j?oy:ox)))
 const info=state.view?badges():[v,l].map((p,id)=>{
   const [px,py]=pos(p),x=px*z+ox,y=py*z+oy,accent=id?mint:gold
   let sx=id?671:33,sy=id?min(1188,max(142,y-217)):min(1190,max(150,y-141))
   if(id){
    const upper=1-turn(y,345,451)
    sx-=upper*478
    sy=mix(sy,max(61,y-205),upper)
    if(y>430&&y<753)sy-=51*sin((y-430)*pi/323)
   }
   if(!id&&x<480)sy-=74*sat((480-x)/60)
   if(!id){
    sy+=67*exp(-(((y-742)/105)**2))
    if(anchors[1][1]<421)sy=max(sy,330)
   }
   return {id,x,y,sx,sy,p,accent}
 })
 if(!state.view){
 for(let a of info){
   const b=info[1-a.id]
   for(const [x,y] of anchors){
    if(x>a.sx-28&&x<a.sx+444&&y>a.sy-26&&y<a.sy+160){
     const u=y-182,d=y+50
     const clear=q=>abs(a.sx-b.sx)>440||abs(q-b.sy)>158
     if(u>33&&clear(u))a.sy=u;else if(d<1230&&clear(d))a.sy=d
    }
   }
  }
 if(info[1].sx<660 && info[1].sy<425){
   for(const [x,y] of anchors) if(y>info[1].sy-26&&y<info[1].sy+160&&x>info[1].sx-28&&x<info[1].sx+444){
    info[1].sx=min(info[1].sx,x-452)
   }
  }
 if(abs(info[0].sx-info[1].sx)<451&&abs(info[0].sy-info[1].sy)<160) info[0].sy=info[1].sy+170
 }
 function badges(){
  const upper=min(anchors[0][1],anchors[1][1]),lower=max(anchors[0][1],anchors[1][1])
  return anchors.map(([x,y],id)=>{
   const sx=id?671:33,p=id?l:v
   const dir=id?1:-1
   const side=xx=>dir*(xx-W*.5)
   // During a shared climb, labels float around the outside of the bends.
   const before=min(1092,y-213),after=min(1060,y+90)
   let sy=mix(before,after,1-turn(y,385,655))
   if(state.touring){
    // Use the two gaps in the trail to pass each plaque over the ridge.
    const blend=id?turn((v+l)/2,68.3,72.9):turn((v+l)/2,40.5,46.6)
    sy=mix(min(1090,upper-202),min(1060,lower+79),blend)
    if(!id)sy+=turn((v+l)/2,45,52)*turn(lower,650,880)*8
   }
   const lo=id?58:214,hi=id?1040:1065
   sy=min(hi,max(lo,sy))
   const safe=yy=>yy>=lo&&yy<=hi&&anchors.every(([xx,y0])=>side(xx)<76||y0<yy-32||y0>yy+178)
   if(!safe(sy)){
     const options=[lo,hi,upper-196,lower+45,...anchors.flatMap(([xx,y0])=>[y0-184,y0+40])]
     sy=options.filter(safe).sort((a,b)=>abs(a-sy)-abs(b-sy))[0]??sy
   }
   const prior=state.previous?.[id]
   if(prior)sy=mix(prior.sy,sy,1-exp(-12*state.elapsed))
   return {id,x,y,sx,sy,p,accent:id?mint:gold}
  })
 }
 function pin(a){
   let {id,x,y,sx,sy,p,accent}=a
   const ax=id?min(sx+359,max(sx+31,x-33)):min(sx+370,max(sx+80,x-66)),ay=state.view?sy+mix(6,125,turn(y-sy,0,131)):sy+125
   c.save();c.beginPath();c.moveTo(x,y)
   if(state.view){
    const sign=2*turn(ay-y,-56,56)-1
    c.bezierCurveTo(x+(ax-x)*.22,y+sign*min(46,abs(y-ay)*.5),ax,ay-sign*34,ax,ay+sign*3)
   }else c.bezierCurveTo(x,y-37,ax,ay+40,ax,ay-3)
   c.strokeStyle='#0b1c2fe0';c.lineWidth=10;c.stroke()
   c.strokeStyle=accent;c.lineWidth=5;c.stroke()
   if(id===1&&abs(l-v)<.4){dot(x,y,24,'#0e1e32');dot(x,y,20,gold)}
   let ring=mod(t*.64+.37*id,1)
   c.globalAlpha=.38*(1-ring);dot(x,y,21+17*ring,accent)
   c.globalAlpha=1
   dot(x,y,17,'#112336');dot(x,y,13,'#fff6db');dot(x,y,9,accent)
   if(unlock>.01&&focus===id){
    c.globalAlpha=1-unlock;c.beginPath();c.arc(x,y,29+94*unlock,0,T);finish(null,'#fff397',6)
   }c.restore()
 }
 function plaque(a){
  const {id,x,y,sx,sy,p,accent}=a
  c.save();c.translate(sx,sy)
  const wid=419,hei=134
  function box(){
   c.beginPath();c.moveTo(20,0);c.lineTo(379,0);c.quadraticCurveTo(391,0,396,10);c.lineTo(wid-3,49)
   c.quadraticCurveTo(wid+3,62,wid-3,76);c.lineTo(396,123);c.quadraticCurveTo(391,hei,378,hei);c.lineTo(21,hei);c.quadraticCurveTo(0,hei,0,112);c.lineTo(0,21);c.quadraticCurveTo(0,0,20,0);c.closePath()
  }
  c.save();c.translate(0,9);box();finish('#081934bd','#081d2fe0',6);c.restore()
  box();finish(linear(0,0,0,134,['#233b52','#0b1d32','#0e1d30']),'#0c182b',10)
  box();finish(null,accent,5.6)
  line(23,6,368,6,'#ffffff2c',2)
  c.beginPath();c.moveTo(13,14);c.lineTo(83,14);c.lineTo(83,101);c.lineTo(48,116);c.lineTo(13,101);c.closePath()
  finish(linear(20,15,85,91,id?['#30d8ca','#008784']:['#ffb239','#ed6318']),'#091829',2)
  c.beginPath();c.moveTo(18,75);c.lineTo(40,42);c.lineTo(52,57);c.lineTo(60,47);c.lineTo(78,75);c.lineTo(60,59);c.lineTo(52,72);c.lineTo(41,58);c.closePath();finish('#fff9dc')
  line(23,90,73,90,'#fff8d49e',1.8)
  const font='"Open Sans", -apple-system, system-ui, sans-serif'
  c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle='#fffcf5';c.font='bold 47px '+font
  c.fillText(id?'Бирюзовый':'Оранжевый',103,60,158)
  c.fillStyle=accent;c.textAlign='right';c.font='bold 47px '+font
  c.fillText((p>=100?100:min(99,Math.round(p)))+'%',388,60,126)
  c.fillStyle='#f9ebce';c.textAlign='left';c.font='600 33px '+font
  const rest=((100-p)/10).toFixed(1).replace('.',',')
  c.fillText(p>=100?'На вершине!':p>99?'Меньше 100 г':'Осталось '+rest+' кг',104,107,284)
  c.restore()
 }
 pin(info[0]);pin(info[1]);plaque(info[0]);plaque(info[1]);c.restore()
 return {z,ox,oy,info}
}
function film(t){
 const v=46+4*turn(t,1.52,4.62)
 const night=turn(t,5.2,7.44)-turn(t,10.05,11.58),dusk=turn(t,4.05,5.69)-turn(t,5.75,7.4)
 const storm=turn(t,10.05,11.58)-turn(t,16.9,18.64),rain=turn(t,10.34,11.66)-turn(t,12.88,14.18),snow=turn(t,12.97,14.26)-turn(t,16.73,18.48)
 return {t,v,l:68,quality:1,zoom:turn(t,.6,3.55)-turn(t,4.97,7.18),unlock:sat((t-4.1)/1.91),env:[night,storm,dusk,rain,rain,snow]}
}
host.Ridge={paint,film,themes,pos,W,H,S,turn}
})(typeof window==='undefined'?module.exports:window)

