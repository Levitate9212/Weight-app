/* One trail, four seasons. The two hikers and every camera share a single coordinate system. */
(function(host){
'use strict'
let H=1402,R=H/1122;const W=1122,PI=Math.PI,TAU=PI*2
const {min,max,sin,cos,abs}=Math
const clip=(x,l=0,h=1)=>max(l,min(h,x)), mix=(a,b,f)=>a+(b-a)*f
function ease(q){q=clip(q);return q*q*(3-2*q)}
function rand(j){const v=sin(j*377.936+1.4)*24621.355;return v-Math.floor(v)}
// Each stop's position, tappable bounds and overview emblem describe the same place.
const stops=[
 {name:'Лесная изба',short:'Изба',to:'до избы',at:10,box:[62,1434,457,1710],badge:[162,996],sprite:[317,315]},
 {name:'У водопада',short:'Привал',to:'до привала',at:25,box:[431,1058,648,1216],badge:[959,722],sprite:[922,315]},
 {name:'Горный приют',short:'Приют',to:'до приюта',at:75,box:[433,336,705,507],badge:[162,367],sprite:[317,917]},
 {name:'Вершина',short:'Вершина',to:'до флага',at:100,box:[526,15,692,144],badge:[959,141],sprite:[922,917]}
]
const names=stops.map(s=>s.name),passages=['Изба за лесным мостиком','Привал над водопадом','Приют над озером','Флаг на вершине']
// All distances refer to one 724 x 2172 atlas, including bridges and checkpoints.
// The percentages split travel distance into four chapters. No per-chapter coordinates.
const BW=724,BH=2172,duration=42
// The sampled line passes through the *walking surface*, not the railing.
// Additional knots between progress values keep hairpins and gates continuous.
const ground=[
 [-2,295,2176],[-1,282,2138],
 [0,218,2057],[1,166,2019],[2,118,1980],[2.5,102,1951],[3,116,1920],[4,161,1879],[5,210,1850],
 [6,287,1823],[7,353,1798],[8,395,1786],[9,460,1766],[10,535,1748],[11,589,1725],[11.68,614,1700],
 [12,604,1685],[13,548,1663],[14,487,1643],[14.5,476,1624],[15,496,1599],[16,552,1566],[17,597,1528],
 [18,616,1477],[18.5,604,1450],[19,574,1430],[20,519,1399],[21,466,1365],[21.5,444,1334],[22,449,1316],
 [23,492,1277],[24,551,1247],[25,608,1217],[26,634,1200],[27,655,1184],[28,674,1167],[29,683,1141],
 [30,683,1115],[31,676,1090],[32,653,1073],[33,630,1063],[34,617,1058],[35,604,1052],[36,585,1045],
 [36.45,537,1031],[37,467,1031],[38,451,1030],[39,432,1028],[40,411,1023],[41,387,1017],
 [42,363,1009],[43,336,996],[44,310,982],[45,286,967],[46,263,949],[47,242,930],[48,225,914],[49,211,898],
 [49.5,189,873],[50,158,841],[51,145,834],[52,130,824],[53,128,805],[54,155,787],[55,182,775],[56,214,767],
 [57,240,760],[58,269,750],[58.5,282,740],[59,278,729],[59.6,289,718],[60,305,711],
 [61,333,699],[62,358,691],[63,383,683],[64,406,676],[65,428,668],[66,450,658],[67,491,642],
 [68,532,629],[69,570,614],[70,598,594],[70.5,602,581],[71,579,564],[72,550,546],[73,523,537],
 [74,492,529],[75,462,519],[76,418,510],[77,376,497],[78,346,486],[79,324,473],[80,317,462],
 [81,325,452],[82,335,444],[83,361,429],[84,390,412],[85,419,398],[86,450,389],[87,475,375],
 [87.5,482,367],[88,473,358],[89,446,344],[90,433,327],[91,466,307],[92,506,294],[93,548,279],
 [93.6,575,264],[94,571,256],[95,533,237],[95.4,524,230],[96,549,216],[97,590,197],[97.65,612,181],
 [98,602,169],[99,565,143],[99.45,559,134],[100,581,119]]
const knots=ground.map(([p,x,y])=>[x,y])
const N=18,points=[]
let length=0
for(let j=0;j<knots.length-1;j++){
 const a=knots[max(0,j-1)],b=knots[j],d=knots[j+1],e=knots[min(j+2,knots.length-1)]
 for(let k=0;k<N+(j===knots.length-2?1:0);k++){
  const t=k/N
  const spline=h=>b[h]+.5*t*((d[h]-a[h])+t*((2*a[h]-5*b[h]+4*d[h]-e[h])+t*(3*(b[h]-d[h])+e[h]-a[h])))
  const x=spline(0),y=spline(1),last=points[points.length-1]
  if(last) length+=Math.hypot(x-last.x,y-last.y)
  points.push({x,y,length,p:mix(ground[j][0],ground[j+1][0],t)})
 }
}
const marks=ground.map(([p],i)=>[p,points[i*N].length])
const chapter=p=>clip(Math.ceil(p/25)-1,0,3)
function spot(p){
 p=clip(p,0,100)
 const i=marks.findIndex(([progress],j)=>j>0&&p<=progress)
 const [p0,l0]=marks[i-1],[p1,l1]=marks[i],s=mix(l0,l1,(p-p0)/(p1-p0))
 return atDistance(s)
}
function atDistance(s){
 s=clip(s,marks[2][1],length)
 let l=0,r=points.length-1
 while(r-l>1){
  const k=(l+r)>>1
  if(points[k].length>s)r=k
  else l=k
 }
 const a=points[l],b=points[r],f=(s-a.length)/(b.length-a.length)
 return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),index:l,distance:s}
}

function party(pair){
 const group=pair.map((p,id)=>{
  const {x,y}=spot(p),h=54+98*(y/2060)**1.37
  return {x,y,h,id,p}
 })
 const [a,b]=group
 const size=max(a.h,b.h),gap=size*.375
 if(abs(a.x-b.x)<gap&&abs(a.y-b.y)<.94*size){
  const mid=clip((a.x+b.x)*.5,gap+2,BW-gap-2)
  const dir=a.x<b.x||a.p===b.p?1:-1
  a.x=mid-gap*.5*dir;b.x=mid+gap*.5*dir
 }
 return group.sort((a,b)=>a.y-b.y)
}
// A frame is a world rectangle. Interpolation also happens in world space.
function frame(x,y,w){
 w=clip(w,305,BH/R)
 return {x:w>=BW?BW/2:clip(x,w/2,BW-w/2),y:clip(y,R*w/2,BH-R*w/2),w}
}
const overview=frame(BW/2,BH/2,BH/R)
const windows=[frame(324,1702,615),frame(387,1112,674),frame(398,532,648),frame(460,285,478)]
function project({x,y,w}){
 const z=W/w
 return {z,ox:W*.5-z*x,oy:H*.5-z*y}
}
function fit(pair){
 const g=party(pair)
 const top=min(...g.map(q=>q.y-q.h)),bottom=max(...g.map(q=>q.y))
 const left=min(...g.map(q=>q.x-q.h*.21)),right=max(...g.map(q=>q.x+q.h*.21))
 const w=max(520+204*ease((bottom-285)/295)-62*ease((bottom-1340)/300),right-left+120,(bottom-top+250)/R)
 return frame((left+right)*.5,(top+bottom)*.5-50,w)
}
function scene(pair,peek=-1,wide=false){
 const i=peek<0?chapter(min(...pair)):peek
 return {i,pair:[...pair],wide,cam:wide?overview:peek>=0?windows[i]:fit(pair),end:max(...pair),glow:0}
}
function lerpCamera(a,b,f){
 if(a.w>b.w)return lerpCamera(b,a,1-f)
 const w=a.w*(b.w/a.w)**f
 const u=b.w-a.w<.001?f:(w-a.w)/(b.w-a.w)
 // Ease out of lateral tracking before the full width of the atlas is visible.
 const v=b.w>BW&&a.w<BW?1-clip((BW-w)/(BW-a.w))**2:u
 return frame(mix(a.x,b.x,v),mix(a.y,b.y,u),w)
}
function trip(a,b,u){
 const t=ease(u)
 if(t<=0)return a
 if(t>=1)return b
 return {...(t<.5?a:b),cam:lerpCamera(a.cam,b.cam,t),
  end:mix(a.end,b.end,t),glow:mix(a.glow,b.glow,t),
  pair:a.pair.map((p,j)=>mix(p,b.pair[j],t))}
}
// Close views of a stop, distinct from the overlapping chapter windows.
const focus=[frame(327,1640,582),frame(387,1112,674),frame(449,414,552),frame(460,245,434)]
function hit(cam,x,y){
 const {ox,oy,z}=project(cam)
 const wx=(x-ox)/z,wy=(y-oy)/z
 return stops.findIndex(({box:[l,t,r,b],badge:[bx,by]})=>
  (ox>297&&abs(x-bx)<145&&y>=by-112&&y<by+215)||
  (wx>=l&&wx<=r&&wy>=t&&wy<=b))
}
// A distance clock slows down as the guide passes each entrance.
// Both velocity and position are continuous at the landmarks.
const timing=[[.45,0,0],[6.8,10,.32],[14.5,25,.23],[27.5,75,.22],[36.1,100,0]]
function progress(t){
 if(t<=timing[0][0])return 0
 for(let j=1;j<timing.length;j++){
  const [tb,b,db]=timing[j]
  if(t>tb)continue
  const [ta,a,da]=timing[j-1],dt=tb-ta,u=(t-ta)/dt
  return mix(a,b,ease(u))+dt*u*(1-u)*(da*(1-u)-db*u)
 }
 return 100
}
function camera(p){
 // Follow bends with a broad kernel, so hairpins never whip the camera sideways.
 const width=513+137*ease(p/14)+74*ease((p-16)/7)-38*ease((p-26)/9)+38*ease((p-35)/9)
    -118*ease((p-57)/16)+53*ease((p-75)/9)-221*ease((p-85)/14)
 let x=0,y=0,total=0
 for(let k=-15;k<=15;k++){
  const q=spot(p+k*.93),v=.5+.5*cos(k*PI/16)
  const f=frame(q.x,q.y-58,width)
  x+=f.x*v;y+=f.y*v;total+=v
 }
 const free=frame(x/total,y/total,width)
 for(const [i,{at}] of stops.entries()){
  const range=[6,7,9,7][i],d=abs(at-p)
  if(d<range)return lerpCamera(free,focus[i],ease(1-d/range)*.87)
 }
 return free
}
function tour(time,pair){
 const t=clip(time,0,duration),p=progress(t),f=ease((t-36.45)/3.85)
 return {i:chapter(p),pair:[...pair],wide:f>.85,cam:lerpCamera(camera(p),overview,f),end:p,glow:1}
}

// Open up tight turns by sampling the same painted ground a little closer to
// the centre of the trail. Keep edges continuous and preserve brush texture.
function clearings(d,w,season){
 const height=865,src=d.slice(0,w*height*4),best=new Float32Array(w*height).fill(1e6)
 for(let n=1;n<points.length;n++){
   const a=points[n-1],b=points[n]
   if(b.p<50.01)continue
   const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy
   const radius=b.p>94?13:b.p>74?16:21
   const width=b.p>94?.26:b.p>74?.37:.32
   for(let j=Math.floor(a.y-radius);j<=a.y+radius;j++)for(let i=Math.floor(a.x-radius);i<=a.x+radius;i++){
     const idx=j*w+i
     const f=clip(((i-a.x)*dx+(j-a.y)*dy)/len)
     const u=i-(a.x+f*dx),v=j-(a.y+f*dy),dist=u*u+v*v
     if(dist>=best[idx]||dist>=radius*radius)continue
     best[idx]=dist
     const factor=width*ease((1-Math.sqrt(dist)/radius)*1.55)*ease((846-j)/15)
     const x=i-factor*u,y=j-factor*v,l=Math.floor(x),m=Math.floor(y),k=(m*w+l)*4
     for(let q=0;q<3;q++){
       const t=k+q
       d[idx*4+q]=mix(mix(src[t],src[t+4],x-l),mix(src[t+w*4],src[t+w*4+4],x-l),y-m)
     }
   }
 }
 // A turn is broad enough for a single file of boots. At the group shots
 // continue that turn into a short level shoulder, sampling the path locally.
 for(const [x,y,rx,ry,slope] of [[153,834,38,12,.64],[435,328,29,9,-.35],[470,520,32,8,.23],[581,121,25,6,-.12]]){
   const start=y-ry-1,tex=d.slice(start*w*4,(y+ry+2)*w*4)
   for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
     const drift=.65*sin(i*.36+j*.4)+.48*cos(j*1.08+i*.56)
     const edge=(i/rx)**2+((j+.5*drift)/ry)**2
     const f=ease((1-edge)*2.1)
     if(!f)continue
     const col=Math.round(x+i*.38+drift)
     const row=Math.round(y-start+j*.42+slope*i*.32+drift*.64)
     const pixel=(row*w+col)*4,pos=((y+j)*w+x+i)*4
     for(let q=0;q<3;q++)d[pos+q]=mix(d[pos+q],tex[pixel+q]+drift*4,f*.86)
   }
 }
 // The foreground fir tips sit directly under the boots by the squirrel.
 // Lower their crowns with the adjacent bank without copying or clipping them.
 const edge=d.slice(4*w*728,4*w*805)
 for(let j=740;j<803;j++)for(let i=196;i<275;i++){
   const shift=(8*ease(1-abs(i-221)/22)+7*ease(1-abs(i-253)/19))*ease((j-740)/21)*ease((803-j)/31)
   const source=j-shift-728,n=Math.floor(source)
   for(let q=0;q<3;q++){
     const a=4*(n*w+i)+q
     d[4*(j*w+i)+q]=mix(edge[a],edge[a+4*w],source-n)
   }
 }
 // Continue the path into the flat brush in front of the cabin. The winter
 // snow already covers most of the ground, leaving just the fire pit to seat.
 const x=178,y=1783,rx=104,ry=30
 const patch=d.slice(4*w*1826,4*w*1900)
 for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
   const stroke=.41*sin(j*1.52+cos(i*.31))+.32*cos(i*.15+j*.74)+.27*sin(j*.39-i*.23)
   const r=(i/rx)**2+(j/ry)**2+stroke*.053
   const a=ease((1-r)*1.35)*ease((85-i)/19)*(season==='winter'?.27:.65)
   if(!a)continue
   const k=4*((y+j)*w+x+i)
   const col=Math.round(199+i*.37-j*1.38+stroke*3),row=j+34+Math.round(stroke*4)
   for(let q=0;q<3;q++)d[k+q]=mix(d[k+q],patch[(row*w+col)*4+q]+stroke*6,a)
 }
}
function grade(pixels,season,env){
 const d=pixels.data,w=pixels.width,h=pixels.height
 if(w===BW&&h===BH)clearings(d,w,season)
 const [moon,over,dusk,,,,,,dark=0,dawn=0]=env
 const night=clip(moon+dark*.28),grey=clip(over+.5*dark)
 const daylight=clip(1-night-dusk-grey*.74)
 const snow=season==='winter'
 if(night===0&&over===0&&dusk===1&&dawn===0)return
 for(let y=0;y<h;y++){
  const py=y*BH/h,sky=clip((225-py)/106)
  for(let x=0,k=y*w*4;x<w;x++,k+=4){
   let r=d[k],g=d[k+1],b=d[k+2]
   const px=x*BW/w
   const lamp=(py>407&&py<486&&px>474&&px<683||py>1100&&py<1128&&px>510&&px<537||
     py>1580&&py<1637&&px>100&&px<371)&&r>175&&g>95&&r>1.045*g&&g>b*1.41
   const flag=py<86&&px>580&&r>156&&g>b*1.7
   const lum=.25*r+.61*g+.14*b
   if(night>0&&py>169&&py<195&&px>42&&px<68&&(px-55)**2+(py-182)**2<72){
    d[k]=mix(r,229,night);d[k+1]=mix(g,241,night);d[k+2]=mix(b,255,night);continue
   }
   if(lamp||flag){
    d[k]=r*(1-night*.07);d[k+1]=g*(1-night*.12);d[k+2]=b;continue
   }
   const temp=daylight*(snow?.054:.085)+.065*dawn
   r*=1-temp;g=mix(g,lum,daylight*.08)
   b+=(255-b)*temp*1.22
   if(grey>0){
    r=mix(r,lum*.60+11,grey);g=mix(g,lum*.69+18,grey);b=mix(b,lum*.80+24,grey)
   }
   if(night>0){
    const hi=clip((lum-135)/120)**2
    const l=(lum+(.08*lum-6))*(1-sky*.41)*(1-.18*grey)
    r=mix(r,4+.20*l+hi*47,night)
    g=mix(g,13+.39*l+hi*55,night)
    b=mix(b,27+.57*l+hi*57,night)
   }
   if(dawn>.03){
     const glow=dawn*(1-grey*.8)*clip(1.18-px/698)*(sky*.18+.07)
     r=mix(r,253,glow);g=mix(g,181,glow);b=mix(b,157,glow)
   }
   d[k]=r;d[k+1]=g;d[k+2]=b
  }
 }
}
function halo(c,x,y,rx,ry,col,alpha){
 if(alpha<.001)return
 c.save();c.globalAlpha*=clip(alpha)
 c.translate(x,y);c.scale(rx,ry)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,col);g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
const E=typeof Brothers!=='undefined'?Brothers:require('./brothers.js')
const sites=[10,25,50,75,90,100]
// Positions used by the shared shot, its camera and the corresponding solo arrival.
const gatherings=[
 {name:'fireside',x:177,y:1794,h:119},
 {name:'overlook',x:525,y:1191,h:75},
 {name:'highfive',x:153,y:833,h:62},
 {name:'cheers',x:470,y:520,h:63},
 {name:'ridge',x:435,y:328,h:51},
 {name:'summit',x:581,y:121,h:53}
]
const landings=gatherings.map(({x,y,h},k)=>{
 const offset=[.31,.2,.24,.21,.19,.16][k]*h
 return [[x-offset,y,h],[x+offset,y,h]]
})
const soloScale=[[.79,.68],[1,.59],[1,1],[1,.99],[.98,1],[.97,1.08]]
function soloScene(c,theme,name,site,x,y,h){
 const [item]=E.draw(c,theme,name,x,y,h)
 if(!item)return
 const [px,py]=item
 if(site===0){
   const alpha=c.globalAlpha
   theme.foreground.push(()=>{c.save();c.globalAlpha=alpha;embers(c,theme,px,py,y);c.restore()})
 }

}
// The action occupies a single patch of ground. Use these same coordinates
// for the camera, gesture hit areas and feet of each brother.
const shared={
  2:  {name:'fasten',  x:119,y:1983,h:122,feet:[-.18,.16]},
  59: {name:'plan',    x:279,y:731,h:67, feet:[-.16,.144]},
  63: {name:'refill',  x:383,y:682,h:66, feet:[-.202,.197]},
  81: {name:'duoPhoto',x:326,y:453,h:57, feet:[-.198,.134]}
}
function togetherAt(pair,theme){
 if(theme.only!=null||theme.feature?.special||pair[0]!==pair[1]||!shared[pair[0]]||!theme.env||P.exposed(theme.env))return null
 return shared[pair[0]]
}
// The last span narrows into perspective. The bank, gate and deck each
// have their own usable bounds. Spacing two backpacks must not move either
// hiker back over a gate, or onto the neighbouring bend below a cliff.
function validLane(target,q){
 const p=target.p,x=q.x
 if(p>=37&&p<=49)return q.p>36&&q.p<50&&x>=208&&x<=472
 if(p>=50&&p<59)return q.p>=50&&q.p<59.6
 if(p>=31&&p<=36)return q.p<=36.62&&x>=561
 if(p>=6&&p<10)return q.p>=5.96&&q.p<=9.4
 if(p<6)return q.p<5.7
 if(p>=10&&p<=15)return q.p>=10.1
 if(p>=94)return q.p>=93.2&&q.p<=99.24
 return true
}
function cast(pair,theme){
 const group=pair.map((p,id)=>{
  const stop=sites.findIndex(v=>abs(v-p)<.08),other=pair[1-id]
  // Arrival replays have their own cast. After the meeting, face the next leg.
  const passed=stop>=0&&stop<sites.length-1&&theme.only==null&&
    abs(other-sites[stop])>=.08&&max(other,theme.record?.[1-id]??0)>=sites[stop]
  const site=passed?-1:stop
  let {x,y}=spot(p)
  if(passed&&stop===2){x=152;y=835}
  let h=54+80*(y/2060)**1.12
  if(site>=0){
   ;[x,y,h]=landings[site][id]
   if(theme.only!=null||abs(pair[1-id]-sites[site])>=.08){
     x=gatherings[site].x
     if(site===1)x+=8
     h*=soloScale[site][id]
   }
  }else{
    // Match the diminishing height of the painted railing into the gorge.
    if(p>=37&&p<=49)h=mix(46,79,clip((x-204)/270))
    else if(p>=6&&p<10)h=96
    else if(p>=50&&p<55)h*=.84
    else if(p>=78)h*=mix(.90,.77,clip((p-78)/22))
    else if(p>=30)h*=.9
    else if(p>=20)h*=.94
  }
  return {x,y,h,id,p,site,passed}
 })
 const joint=togetherAt(pair,theme)
 if(joint)return group.map(a=>({...a,x:joint.x+joint.h*joint.feet[a.id],y:joint.y,h:joint.h}))
 // Space two nearby hikers along the path itself. Never shift them sideways off a bridge.
 const [a,b]=group
 if(theme.only==null&&a.p===b.p&&[1,5,16,79].includes(a.p)){
   // Around a switchback the nearest X coordinate may be on the next ledge.
   // Keep the second hiker on this turn, within reach of the spring or bench.
   const seats={1:[173,2025,110,1970],5:[229,1844,166,1876],16:[545,1571,604,1515],79:[319,465,354,489]}
   ;[a.x,a.y,b.x,b.y]=seats[a.p]
   return group.sort((v,u)=>v.y-u.y)
 }
 if(theme.only==null&&a.p===b.p&&a.p===78){
   a.x=319;a.y=466;b.x=353;b.y=488
   return group
 }
 if(theme.only==null&&min(a.p,b.p)>=50&&max(a.p,b.p)<=52&&(a.p!==b.p||a.p===51)){
   // Two levels of the tight landing above the far gate. Use both so the
   // climber ahead can look back without obscuring the arriving hiker.
   const [lower,upper]=a.p>b.p?[b,a]:[a,b]
   lower.x=159;lower.y=835;upper.x=121;upper.y=811
   return [upper,lower]
 }
 if(theme.only==null&&(a.site<0||b.site<0)){
  const onDeck=P.onBridge(a.p)||P.onBridge(b.p)
  // Wide poses need room for poles, a camera or a raised hand.
  const wide=[1,21,23,51,55,62,79,80,83,92,97,98].includes(b.p)||[23,80,83].includes(a.p)
  let reach=wide ? .71 : .56
  if(a.p===97)reach=.8
  if(a.site>=0||b.site>=0)reach=.74
  // The outstretched hand of the guide needs room before the first post.
  if(onDeck)reach=b.p===37?.65:.55
  const clearance=max(a.h,b.h)*reach
  const gap=()=>Math.hypot(a.x-b.x,(a.y-b.y)*.55)
  if(gap()<clearance){
   const first=a.site>=0?b:b.site>=0?a:a.p>b.p?a:b
   const candidates=a.p===b.p||a.site>=0||b.site>=0?[first]:[first,first===a?b:a]
   let pick,best=Infinity
   for(const mover of candidates){
     const other=mover===b?a:b
     const dir=mover.p>=other.p&&mover.p<99||mover.p===0?1:-1
     const point=spot(mover.p)
     // Evaluate both sides of a hairpin on the actual trail. Never offset boots in empty space.
     for(const side of [dir,-dir]){
       for(let j=point.index;j>=0&&j<points.length;j+=side){
         const q=points[j],dist=abs(q.length-points[point.index].length)
         if(dist>clearance*3.7||q.y>2061||q.y<128)break
         if(!validLane(mover,q))continue
         const dx=abs(q.x-other.x),dy=abs(q.y-other.y)
         // Don't solve a collision by standing on the gate, or hiding the destination.
         const landmark=P.match(other.p)?.prop
         if(q.y>=1012&&q.y<1056&&q.x>480&&q.x<580)continue
         if(q.y>842&&q.y<890&&q.x>160&&q.x<207)continue
         const occludes=landmark&&abs(q.x-landmark[1])<landmark[3]/2+.2*mover.h&&q.y>landmark[2]-landmark[3]&&q.y-mover.h<landmark[2]
         const penalty=occludes||other.p===5&&q.x>250||other.p===48&&mover.p<48&&q.x<215?250:0
         const crossed=(mover.p-other.p)*(q.p-other.p)<0
         const far=max(0,dist-mover.h*.78)*2.65+max(0,abs(mover.p-q.p)-1.5)*clearance*1.35
         const score=penalty+(crossed?800:0)+far+dist+max(0,clearance-dx)*7+max(0,clearance*1.12-Math.hypot(dx,dy*.54))*6+(side!==dir?clearance*.61:0)
         if(score<best){best=score;pick={mover,q}}
       }
     }
   }
   if(pick){pick.mover.x=pick.q.x;pick.mover.y=pick.q.y}
  }
 }
 // Let the photographer or the crouching hiker get close to the subject.
 // Exchange footprints, keeping both feet on the trail. Progress never changes.
 if(theme.only==null&&a.p===b.p&&[19,61,66].includes(a.p)){
   ;[a.x,b.x]=[b.x,a.x];[a.y,b.y]=[b.y,a.y]
 }
 return group.sort((a,b)=>a.y-b.y)
}
function vapour(c,t,x,y,h,side){
 for(let j=0;j<4;j++){
  const u=(t*.56+j*.25+side*.18)%1
  halo(c,x+h*(side*.028*u+.012*sin(6*u+t)),y-h*.18*u,h*(.012+.027*u),h*(.016+.044*u),'#f2f9ff',.37*sin(PI*u))
 }
}
function embers(c,theme,cx,cy,y){
 const {t,env,quality=1}=theme
 const f=.82+.08*sin(t*7.7)+.06*cos(t*13.4)+.04*sin(20*t)
 c.save()
 c.globalCompositeOperation='screen'
 halo(c,cx,cy-3,58,43,'#ff760f',f*(.27+.11*env[0]))
 halo(c,cx,cy-6,17,25,'#ffc125',f*.55)
 halo(c,cx,y-3,77,12,'#ff7b13',f*.24)
 for(let j=0;j<quality*15;j++){
   const u=(rand(j)+t*(.47+rand(j+1)*.52))%1
   c.save();c.globalAlpha*=(1-u)*(.92-.68*env[3])
   dot(c,cx+sin(j+4*u)*6+u*7,cy-12-u*(30+36*rand(j+4)),.86-u*.56,'#ffcf6a')
   c.restore()
 }
 c.restore()
}

const fauna={6:[6,6,116,137],8:[130,6,137,106]}
const P=typeof Trail!=='undefined'?Trail:require('./trail.js')
// All fixed features live in the map, including in wide views and in between stops.
function animal(c,theme,[i,x,y,w]){
 const [u,v,a,b]=fauna[i],h=b*w/a
 c.save();c.translate(x,y)
 if(i===6){
   halo(c,w*.06,-h*.017,w*.41,h*.05,'#284875',.27)
   for(const at of [-.21,-.12,.13,.19])halo(c,at*w,-h*.02,w*.08,h*.022,'#263f65',.51)
 }
 const picture=theme.people.tiles.get("1-0")?.img,density=1
 if(!picture){c.restore();return}
 c.drawImage(picture,u*density,v*density,a*density,b*density,-w/2,-h,w,h)
 c.restore()
}
function drawDetails(c,theme,pair,top,bottom){
 const group=(theme.members||cast(pair,theme)).filter(a=>theme.only==null||theme.only===a.id)
 const details=new Set()
 for(const a of group){
  const o=P.match(a.p)
  if(theme.feature?.special||o?.kind!=='deer'||!P.daylight(theme.env)||details.has(o.i))continue
  const [i,x,y,w]=o.prop
  if(group.some(b=>abs(b.x-x)<w*.5+b.h*.19&&b.y>y-w&&b.y-b.h<y))continue
  details.add(o.i)
  c.save();c.globalAlpha*=theme.visible?.[a.id]??1
  animal(c,theme,o.prop);c.restore()
 }
 if(P.daylight(theme.env)&&top<310&&bottom>145){
   const nearEagle=group.some(a=>a.p===84)
   const phase=nearEagle?(theme.t%22)/22:((theme.t+9)%83)/83*3.1
   if(phase<1){
    const x=nearEagle?317-224*phase:421-515*phase
    c.save();c.globalAlpha*=ease(phase*9)*ease((1-phase)*9)
    animal(c,theme,[8,x,258+15*sin(phase*5),nearEagle?45:28]);c.restore()
   }
 }
}
function nightSky(c,theme,top){
 const {env,season,t,feature,quality=1,still}=theme
 if(top>165||env[0]<.63||env[1]>.52||P.exposed(env))return
 const show=feature?.kind,force=show==='aurora'||show==='meteor'
 const phase=(t+(theme.nightOffset||0))%186
 const light=force?(show==='aurora'?1:0):season==='winter'?ease((phase-62)/5)*ease((89-phase)/6):0
 if(light>0){
   c.save();c.globalCompositeOperation='screen'
   for(let band=0;band<2;band++){
    const step=quality<.5?6:4
    for(let x=0;x<484;x+=step){
     const u=x/484
     const y=77+31*band+19*sin(7*u+t*.21+band)+10*cos(14*u-t*.25)
     const ht=62+20*cos(u*21+t*.39)+12*sin(x*.31+t*.4)
     const g=c.createLinearGradient(0,y-ht,0,y+14)
     g.addColorStop(0,'#6778fc00');g.addColorStop(.42,'#9790ef47')
     g.addColorStop(.83,band?'#89ffd791':'#51eac1c4');g.addColorStop(1,'#44e3de00')
     c.fillStyle=g;c.globalAlpha=light*sin(PI*u)*(.4+.08*sin(x*.37+t*.6))
     c.fillRect(x,y-ht,step+.4,ht+14)
    }
   }
   c.restore()
 }
 const shower=force?show==='meteor':phase>123&&phase<132
 if(shower){
   for(let j=0;j<7;j++){
    const u=still?.5:((t+4.4-j*.51)%4.4)/.86
    if(u<0||u>=1||still&&j>2)continue
    const x=115+rand(j+917)*355-u*96,y=5+rand(j+9)*44+u*92
    c.save();c.globalAlpha=sin(u*PI)*.92
    const g=c.createLinearGradient(x,y,x+61,y-52)
    g.addColorStop(0,'#ffffff');g.addColorStop(1,'#bbeaff00')
    segment(c,x,y,x+61,y-52,g,1.15);halo(c,x,y,6,6,'#a8defa',.67)
    dot(c,x,y,1.55,'#fff');c.restore()
   }
 }
}
// Keep each drawing at its natural height relative to a standing hiker.
// All anchors stay at the soles, including the kneeling and reaching poses.
const proportions={miner:.83,socksCheck:.88,sipSpring:.85,tracks:.82,geologist:.55,ridgeLace:.58,cup:.94,after:.94,checkrope:.94,endline:.94,hips:.98,breath:.79,stretch:1.13,down:.845,laces:.566,lowcam:.593,inspect:.535,unpack:.625,
 sky:1.078,selfie:1.037,win:1.115,echo:.94,bend:.996,wind:.944,warm:.94,fold:.95,
 gaiter:.6,twig:.53,lunch:.51,artist:.565,lock:.57,temple:.57,knees:.50,lens:.57,hush:.91,
 brace:.87,tree:.84,tripod:1.04,roof:1.09,balance:.98,signal:1.07,feed:.82,animal:.65,
 roll:.65,berry:.61,carpet:.57,soup:.60,utensil:.55,case:.61,plum:.58,booklet:.55,memo:.8,crouch:.66,stepstone:.84,squat:.76,sleep:.56,sketch:.62,tent:.72,ship:.59,bobber:.55,whisk:.6,crampon:.62,karate:1.13,overarm:1.09,signalcloth:1.11,fistup:1.12,boot:.98,posture:.98,hold:.92,stepup:1,loop:1,torch:1,stone:.89,sidebend:.9,wall:.94,huddle:.9,calf:1,seed:1,hood:.96,banner:1.03,windsock:1.12,water:1.02,}
// Poses for the 65 intermediate percentages are permanent too. Use explicit
// locations so broad gestures, equipment and rests suit the ground underfoot.
const intermediate={
  0:['harness','roll'],
  1:['cap','pouch'],
  3:['socksCheck','visorcap'],
  4:['tag','unpack'],
  6:['loop','cord'],
  7:['strap','fit'],
  9:['smile','hoodie'],
  11:['brushwood','thermos'],
  12:['key','yawn'],
  14:['calf','yoga'],
  15:['branch','seed'],
  17:['recorder','tracks'],
  18:['twig','polepair'],
  20:['berryTin','camera'],
  21:['bark','tapping'],
  23:['soup','raisins'],
  24:['waterproof','sleeve'],
  26:['droplets','dryface'],
  28:['tuck','lid'],
  29:['trunks','sack'],
  31:['scarf','vial'],
  32:['case','sling'],
  34:['shades','sunblock'],
  35:['loopback','cuffs'],
  37:['forward','guide'],
  38:['posture','watchdog'],
  40:['checkrope','nod'],
  41:['clasp','safety'],
  43:['toear','walkie'],
  44:['vow','endline'],
  46:['fall','ribbonhat'],
  47:['pointdown','farbank'],
  49:['good','after'],
  51:['summon','safe'],
  52:['layers','chart'],
  54:['bread','snack'],
  55:['spoon','mat'],
  57:['harmonica','sketch'],
  58:['coat','study'],
  60:['geode','tap'],
  62:['shaft','sample'],
  64:['carabiners','bandana'],
  65:['memo','checklight'],
  67:['cableCheck','mask'],
  68:['pom','siding'],
  70:['wrist','finder'],
  71:['waterGauge','portrait'],
  73:['tent','flute'],
  74:['alpine','breadbag'],
  76:['sandwich','earmuff'],
  77:['rise','gift'],
  79:['ridgeLace','miner'],
  80:['geologist','lake'],
  82:['pouchbelt','marker'],
  83:['optics','cameraDown'],
  85:['buff','frost'],
  86:['behind','climb'],
  88:['windtest','wool'],
  89:['rollneck','approach'],
  91:['huddle','fleece'],
  92:['flake','calm'],
  94:['whisk','crampon'],
  96:['gog','fistup'],
  97:['ridgetop','clamp'],
  99:['pin','photo'],
}
// Ordinary departure after a checkpoint replay, for a brother who stays behind.
const afterCabin=['dry','scope']
const routes=new Map()
function route(env){
 const wet=P.exposed(env),night=env[0]>=.45,key=wet?'wet':night?'night':'day'
 if(routes.has(key))return routes.get(key)
 const path=Array.from({length:101},(_,p)=>intermediate[p]||P.major[p])
 for(const o of P.stops)path[o.p]=wet?o.wet:night&&P.night[o.p]||o.clear
 if(night||wet){
   path[34]=['earbud','lucky']
   path[80]=['geologist','shrug']
 }
 routes.set(key,path)
 return path
}
function decision(a,b,theme){
 const {id,x,p,h,y}=a,o=P.match(p),dx=b.x-x,dy=b.y-y,feature=theme.feature
 const along=spot(min(100,p+.48)).x<spot(max(0,p-.23)).x
 const wet=P.exposed(theme.env),bridge=P.onBridge(p)
 const both=theme.only==null&&b.site<0&&!b.passed&&!a.passed
 const open=both&&!bridge&&!P.onBridge(b.p)&&abs(p-b.p)<=4.5&&abs(dx)>max(h,b.h)*.5&&abs(dx)<max(h,b.h)*1.62&&abs(dy)<h*.53
 if(open&&!wet&&(feature?.kind==='hello'||feature?.kind==='pass'||theme.meeting))return [id?'wave':'hips',dx<0]
 if(feature?.kind==='snow')return [id?'poles':'wind',along]
 if(feature?.kind==='lookout')return [id?'shade':'view',true]
 if(['aurora','meteor'].includes(feature?.kind))return [id?'meter':'sky',true]
 const path=route(theme.env)
 const at=clip(Math.round(p),0,100)
 let action=path[at][id]
 if(a.passed&&at===10)action=afterCabin[id]
 else if((action==='animal'||action==='feed')&&(!o||feature?.special||both&&abs(p-b.p)>.08&&abs(p-b.p)<=3)){
   action=id?'cone':'tree'
 }else if(!a.passed&&a.site<0&&!o&&(P.match(at)||sites.includes(at))){
   // Fractional travel must not draw a campfire or kneeling hiker on a bridge.
   action=id?'staff':'hips'
 }
 let left=along
 if(bridge)left=p>35
 if([5,30,31,52,77,78,79,80,81,82,83,84,86,92,93].includes(p))left=true
 if(o?.prop)left=o.prop[1]<x
 if([19,30,39,42,45,48,81,84,93].includes(o?.p))left=true
 if(o?.p===16)left=id===1
 if(o?.p===66)left=false
 if(o?.p===98)left=id===0
 if(both&&abs(p-b.p)<.15&&[2,11,13,15,20,22,23,26,27,33,51,53,54,56,57,59,63,69,74,77,78,99].includes(p))left=dx<0
 if(both&&abs(dx)<.85*h&&abs(dy)<h*.85&&['boot','optics','glider','stone','coach','tapping','signalcloth','mat','windsock'].includes(action))left=dx>0
 if(p===83||p===80&&id===1||p===86)left=true
 if(p===51&&id===1)left=both?dx>0:false
 if(action==='photo'&&both&&abs(p-b.p)<.1)left=dx<0
 if(action==='photo'&&b.p===97&&both)left=dx>0
 // Leave room for raised elbows and avoid pointing through the other person.
 if(both&&abs(dx)<.67*h&&abs(dy)<h*.5&&(dx<0)===left&&['selfie','echo','win','stretch','bend'].includes(action)&&!bridge)left=!left
 return [action,left]
}
function illustration(a,b,theme){
 const [pose,left]=decision(a,b,theme)
 return {name:pose+a.id,flip:!left,scale:proportions[pose]||1}
}
function activity(c,theme,a,{name,flip,scale}){
 const opacity=theme.visible?.[a.id]??1
 const [lens]=E.draw(c,theme,name,a.x,a.y,a.h*scale,flip,opacity)
 if(!lens||!['lamp0','headlamp1'].includes(name)||opacity<.002)return
 const lantern=name==='lamp0',[x,y]=lens
 const f=(lantern?1:.42)*(.45+.55*theme.env[0])*c.globalAlpha*opacity
 const tint=lantern?'#ffab3c':'#d7eaff'
 if(lantern){
   c.save();c.globalAlpha=f;c.globalCompositeOperation='screen'
   halo(c,x,a.y-1,a.h*.37,a.h*.10,tint,.27)
   c.restore()
 }
 theme.foreground.push(()=>{
   c.save();c.globalAlpha=f;c.globalCompositeOperation='screen'
   halo(c,x,y,lantern?21:8,lantern?22:7,tint,.38)
   halo(c,x,y,lantern?5.3:2.2,lantern?7.4:2.1,tint,.84)
   halo(c,x,y,lantern?2.45:1.04,lantern?3.6:.93,'#fff3ca',.94)
   c.restore()
 })
}
function changes(c,motion,z){
 const line=(1/z)**.54
 for(const {id,start:a,point:b,x,y} of motion.walkers){
   const col=id?'#70fff1':'#ffaf55'
   c.save();c.globalAlpha=motion.focus*.91
   c.lineWidth=3.8*line;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col
   c.beginPath();c.moveTo(a.x,a.y)
   const dir=a.index<=b.index?1:-1
   for(let i=dir===1?a.index+1:a.index;dir===1?i<=b.index:i>b.index;i+=dir)c.lineTo(points[i].x,points[i].y)
   c.lineTo(b.x,b.y);c.lineTo(x,y);c.stroke()
   dot(c,a.x,a.y,6*line,'#132b3e');dot(c,a.x,a.y,3.8*line,col)
   halo(c,x,y,24*line,11*line,col,.95)
   dot(c,x,y,4*line,col)
   c.restore()
 }
}
function passing(c,theme){
 const {walking,walkers}=theme.motion
 if(walking<=.002)return
 for(const a of walkers.slice().sort((a,b)=>a.y-b.y)){
   const h=a.h*.95
   const rise=h*.023*(1-cos(a.dist*TAU/(h*.47)))*.5
   E.draw(c,theme,'step'+a.id,a.x,a.y-rise,h,a.flip,walking)
 }
}
// Plan and paint from the same cast. A new picture only needs the rows
// containing these poses, even when the brothers are on different spans.
function actors(pair,theme){
 const {env,only}=theme,group=theme.members||cast(pair,theme)
 const k=group[0].site
 const squirrel=p=>abs(p-56)<.08&&P.daylight(env)&&!theme.feature?.special
 const joint=togetherAt(pair,theme)
 if(joint)return [joint]
 if(only==null&&pair.every(squirrel))return [{name:'cedar',x:211,y:765,h:66}]
 if(only==null&&(theme.feature?.kind==='pass'||theme.meeting&&abs(theme.motion.meet-56)<2.4&&!P.exposed(env)))
   return [{name:'fist',x:213,y:765,h:69}]
 if(only==null&&k>=0&&k===group[1].site)return [gatherings[k]]
 return group.filter(a=>only==null||only===a.id).map(a=>{
   const {id,site,p}=a
   if(site>=0)return {...a,name:P.major[sites[site]][id]+id}
   if(squirrel(p)&&(only!=null||abs(pair[1-id]-p)>3))
     return {...a,name:id?'feed1':'animal0',x:id?224:208,y:765,h:id?68:52,scale:1,flip:false}
   return {...a,...illustration(a,group.find(o=>o.id!==id),theme)}
 })
}
function hikers(c,pair,theme){
 const foreground=[]
 for(const actor of actors(pair,theme)){
   const {name,x,y,h,id,site}=actor
   if(id==null){
     c.save();c.globalAlpha*=min(...(theme.visible||[1,1]))
     if(name==='fireside')halo(c,x,y-5,94,24,'#fc9136',.4)
     const items=E.draw(c,theme,name,x,y,h)
     if(name==='fireside')embers(c,theme,...items.shift(),y)
     items.forEach((point,i)=>vapour(c,theme.t,...point,h,i?1:-1))
     c.restore()
   }else if(site>=0){
     c.save();c.globalAlpha*=theme.visible?.[id]??1
     soloScene(c,{...theme,foreground},name,site,x,y,h)
     c.restore()
   }else activity(c,{...theme,foreground},actor,actor)
 }
 for(const draw of foreground)draw()
}
function atmosphere(c,theme,top,bottom){
 const {t,env,quality,season,vapor,drift=0}=theme
 const [night,over,dusk,rain,storm,snow,wind=1,mist=0,dark=0,dawn=0]=env
 c.save()
 if(top<385){
  if(vapor){
   c.globalAlpha=(.28+.17*over)*(1-.56*night)
   for(let j=0;j<3;j++){
    const w=198+j*81,x=(92+j*347+t*(2+j*1.6)+drift*(12+j*4))%1320-w-45
    c.drawImage(vapor,x,47+j*58,w,w*.54)
   }
   c.globalAlpha=1
  }
  if(dusk>.04){
   const light=dusk*(1-.64*over)
   halo(c,65,187,317,195,'#ffb160',.22*light)
   halo(c,65,187,85,64,'#ffd88a',.5*light)
   c.save();c.translate(65,187);c.globalAlpha*=light*.3
   for(let k=0;k<6;k++){
    c.rotate(.23+.04*sin(.13*t+k))
    const color=c.createLinearGradient(0,0,420,0);color.addColorStop(0,'#ffeda1a1');color.addColorStop(1,'#ffd37900')
    c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.lineTo(420,-15);c.lineTo(420,48);c.closePath();c.fill()
   }
   c.restore()
  }
  if(night+dark<.4&&over<.87){
   for(let j=0;j<4;j++){
    const ph=t*.58+j*.8,x=((t*16+206+j*34)%1020)-130,y=230+sin(ph*.31)*27+j*7+cos(ph)*4
    const wing=(j===0?10:7),flap=sin(t*5.6+j)*Math.pow(max(0,cos(t*.74+j*.04)),3)*4+2
    c.lineWidth=1.8;c.strokeStyle='#233440dc'
    c.beginPath();c.moveTo(x-wing,y-flap);c.quadraticCurveTo(x-3,y-flap-1,x,y);c.quadraticCurveTo(x+2,y-flap-1,x+wing,y-flap);c.stroke()
   }
  }
 }
 if(top<1344&&bottom>640){
  const density=(.28+.16*mist+.1*rain)*(1-.29*night)
  for(let i=0;i<5;i++){
    const v=i*1.86+t*(.21+wind*.05),y=944+i*58+sin(v)*13
    halo(c,115+59*i+sin(v*.45)*83+drift*28,y,176,45+22*sin(v),'#c4e7fc',density)
  }
  if(season!=='winter'){
   const n=quality<.5?22:47
   for(let i=0;i<n;i++){
    const f=(t*.62+i*.493)%1,x=126+155*f+rand(i+69)*76,y=1184+rand(i+114)*33+13*sin(f*PI)+f*14
    c.globalAlpha=sin(PI*f)*.66*(1-.6*night)
    segment(c,x,y,x+12+rand(i)*9,y+sin(i)*2,'#cff6ff',1.85)
   }
  }
 }
 c.restore()
}
function nearer(c,theme,top,bottom){
 const {season,t,quality,env,drift=0}=theme
 const [night,over,dusk,rain,storm,snow,wind=1]=env
 c.save()
 if(season==='fall'&&!rain){
  for(let i=0;i<Math.floor(quality*22);i++){
   const tt=t*.068+rand(i+109),u=tt%1
   const x=rand(i+90)*710+(env[10]??1)*wind*123*(u-.5)+27*sin(t*.94+i)+drift*55
   const y=top+(bottom-top)*u
   if(y<340)continue
   c.save();c.translate(x,y);c.rotate(sin(t*1.26+i)*1.5+u*5)
   c.globalAlpha=sin(u*PI)*(.94-night*.44)
   c.fillStyle=i%2?'#ffbf43':'#cc5e23'
   c.beginPath();c.ellipse(0,0,1.3+abs(sin(t*1.33+i))*1.6,4+rand(i+76)*4,0,0,TAU);c.fill();c.restore()
  }
 }
 if(season==='winter'&&!rain&&!snow&&wind>.58){
  for(let i=0;i<quality*37;i++){
   const u=(t*.085+rand(i*89))%1,x=(rand(i+86)*680+t*4)%724+12*cos(i+t*.53),y=top+(bottom-top)*u
   if(y<385||theme.members?.some(a=>Math.abs(a.x-x)<.29*a.h&&y>a.y-a.h*1.1&&y<a.y+.05*a.h))continue
   c.globalAlpha=sin(u*PI)*.34
   dot(c,x+drift*30,y,1+rand(173+i)*1.18,'#fbfcff')
  }
 }
 c.restore()
}

const lamps=[[516,421,27],[542,420,26],[568,417,31],[609,421,23],[663,428,24],[521,471,31],[566,469,29],[620,469,26],[662,470,27],
 [523,1116,50],[117,1615,43],[193,1614,51],[312,1613,41],[355,1595,54]]
const chimneys=[[634,346,45,56],[193,1423,-17,77]]
function air(c,{env,t,quality=1,season},cam,lit){
 const [night,over,dusk,,,,wind=1,mist=0,dark=0]=env
 const clear=(1-over)*(1-dark),top=cam.y-cam.w*R/2,bottom=cam.y+cam.w*R/2
 c.save()
 if(top<185&&night>.05&&clear>.1){
   for(let j=0;j<93*quality;j++){
    const x=rand(j)*BW,y=rand(j+500)*154
    if(x>492&&y>25)continue
    c.globalAlpha=night*clear*(.6+.38*sin(t*1.6+j*2))
    dot(c,x,y,.4+.85*rand(j+111),'#fffde6')
   }
   c.globalAlpha=night*clear
   halo(c,55,182,55,55,'#bcddff',.53)
   c.globalAlpha=1
 }
 // Light on the snow or terrace underneath the lamps is occluded by people.
 c.save();c.globalCompositeOperation='screen'
 for(const [i,x,y,w,h] of [[0,182,1694,139,49],[1,518,1182,67,26],[2,480,515,89,25]]){
   if(y+h<top||y-h>bottom||!lit[i])continue
   c.globalAlpha=lit[i]*(night+.23*dusk)*.39
   halo(c,x,y,w,h,'#ff9945',.89)
   halo(c,x+12,y-4,w*.56,h*.47,'#ffd77c',.48)
 }
 c.restore()
 // Anchor glow and chimney smoke to architectural features in world coordinates.
 const light=clip(.12+night*.69+.17*dusk+.17*over)
 for(const [x,y,size] of lamps)if(y+size>=top&&y-size<=bottom){
  c.globalAlpha=lit[y<800?2:y<1300?1:0]
  const flicker=.93+.045*sin(t*3+x)+.025*sin(t*5+y)
  halo(c,x,y,size,size*.94,'#ff912a',light*.74*flicker)
  halo(c,x,y,size*.36,size*.43,'#ffce57',light*.64*flicker)
 }
 for(const [cx,cy,direction,D] of chimneys)if(top<cy+12&&bottom>cy-94){
  c.globalAlpha=lit[cy<800?2:0]
  const count=quality<.5?5:9
  for(let j=0;j<count;j++){
   const u=(t*.171+j/count)%1
   const x=cx+u*(direction*.42+(env[10]??1)*wind*23)+sin(u*9+t+cy)*u*9
   halo(c,x,cy-D*u,7+u*26,8+u*19,'#fff5ed',.17*sin(PI*u)*(1-.5*night))
  }
 }
 c.globalAlpha=1
 if(top<475&&bottom>380&&season!=='winter'){
  for(let i=0;i<20*quality;i++){
   const x=75+rand(i+412)*67,y=435+rand(i+87)*31
   c.globalAlpha=clip(sin(t*1.5+3.1*i))**6*.84*(1-night)
   c.fillStyle='#ffefd2';c.fillRect(x,y,5,1.2)
  }
  c.globalAlpha=1
 }
 if(top<400&&bottom>128&&season==='spring'&&over<.45&&night<.25){
  // Two distant birds glide along the ridgeline.
  for(let i=0;i<2;i++){
   const t0=(t+38)%59,x=-62+8*t0-i*33,y=277+18*sin(t*.29+i*.38)+i*12
   const v=1.5+sin(4*t+i*.45)*1.3
   c.strokeStyle='#213845bd';c.lineWidth=1.25
   c.beginPath();c.moveTo(x-6,y-v);c.quadraticCurveTo(x-3,y-v-1,x,y)
   c.quadraticCurveTo(x+3,y-v-1,x+6,y-v);c.stroke()
  }
 }
 if(top<1270&&bottom>780){
  if(season!=='winter'){
   c.lineWidth=1.3;c.strokeStyle='#e7fcff'
   for(let j=0;j<64*quality;j++){
    const f=(t*(.52+rand(j)*.25)+j*.1671)%1,x=43+94*f+32*(rand(j+55)-.5),y=788+300*f
    c.globalAlpha=.5*sin(f*PI)*(1-.8*night)
    c.beginPath();c.moveTo(x,y);c.lineTo(x+2*f,y+3+f*7);c.stroke()
   }
   c.globalAlpha=1
  }
  for(let j=0;j<8;j++){
   const u=(t*.14+j*.125)%1
   halo(c,118+u*166,1182-96*u+sin(j*3+t)*24,99,47,'#d7eaff',(.14+mist*.12)*sin(PI*u)*(1-.6*night))
  }
 }
 if(bottom>1450){
  halo(c,64,1557,169,126,'#ff9724',(.15+.04*sin(t*.8))*dusk*clear)
  if(season!=='winter'){
   for(let j=0;j<50*quality;j++){
    const x=435+rand(j)*283,y=1870+.46*(x-435)+rand(j+41)*73
    c.globalAlpha=clip(sin(j*2.7+t*2.3))**8*(1-.82*night)
    c.fillStyle='#ffedb9';c.fillRect(x,y,6,1.3)
   }
  }
 }
 c.restore()
}
// In the fly-through, draw only the moving section. At rest the painted trail is visible.
function thread(c,end,glow,z,t){
 if(glow<.002)return
 const p=spot(end),scale=(1/z)**.54
 c.save();c.lineCap=c.lineJoin='round'
 const last=points[p.index].length
 let start=p.index
 while(start>0&&points[start].length>last-200)start--
 c.beginPath();c.moveTo(points[start].x,points[start].y)
 for(let j=start+1;j<=p.index;j++)c.lineTo(points[j].x,points[j].y)
 c.lineTo(p.x,p.y)
 const grad=c.createLinearGradient(0,points[start].y,0,p.y-.01)
 grad.addColorStop(0,'#ffb44500');grad.addColorStop(1,'#ffcd68')
 c.globalAlpha=glow*.84
 c.lineWidth=2.2*scale;c.strokeStyle=grad;c.stroke()
 const u=scale*(1+.07*sin(t*4))
 halo(c,p.x,p.y,31*u,26*u,'#ffa631',.86)
 dot(c,p.x,p.y,6*u,'#ffc252');dot(c,p.x,p.y,4*u,'#fffce7')
 c.restore()
}
// In the full map the extra horizontal space is a legend, never a repeated landscape.
function margins(c,{ox,oy,z},patches){
 if(ox<=0)return
 c.save()
 const bg=c.createLinearGradient(0,0,0,H)
 bg.addColorStop(0,'#1b3741');bg.addColorStop(.52,'#102632');bg.addColorStop(1,'#0c1a21')
 c.fillStyle=bg;c.fillRect(0,0,W,H)
 c.strokeStyle='#c2dfd814';c.lineWidth=1.5
 for(let j=-5;j<46;j++){
  c.beginPath()
  for(let x=0;x<=W+10;x+=12){
   const y=j*37+58*sin(.009*x+j*.18)+27*cos(.02*x-j*.28)+10*sin(.033*x+j*.26)
   c.lineTo(x,y)
  }
  c.stroke()
 }
 // The crests are applied only in the margins. Tap targets share these positions.
 c.globalAlpha=ease((ox-225)/90)
 for(const [i,{short,at,badge:[bx,by],sprite:[sx,sy]}] of stops.entries()){
  const right=i%2===1,edge=right?W-ox:ox,dir=right?1:-1
  const y=oy+spot(at).y*z,ex=bx-dir*101
  c.strokeStyle='#e7c585b3';c.lineWidth=2
  c.beginPath();c.moveTo(edge,y);c.lineTo(edge+dir*20,y);c.lineTo(ex,by);c.stroke()
  dot(c,ex,by,4,'#ffd082')
  c.save()
  const r=94
  halo(c,bx,by+10,140,130,'#010b10',.7)
  if(patches){
   const f=patches.width/1254
   c.beginPath();c.arc(bx,by,r,0,TAU);c.clip()
   c.drawImage(patches,(sx-279)*f,(sy-279)*f,558*f,558*f,bx-r,by-r,r*2,r*2)
  }else{
   c.strokeStyle='#d5bc8e';c.lineWidth=2;c.beginPath();c.arc(bx,by,r,0,TAU);c.stroke()
   c.fillStyle='#ffcb74';c.textAlign='center';c.font='bold 59px "DejaVu Sans",Arial,sans-serif'
   c.fillText('0'+(i+1),bx,by+20)
  }
  c.restore()
  c.textAlign='center'
  c.font='bold 40px "DejaVu Sans", Arial, sans-serif';c.fillStyle='#fff9ed';c.fillText(short,bx,by+144)
  c.fillStyle='#ffcf80';c.font='bold 36px "DejaVu Sans", Arial, sans-serif';c.fillText(at+'%',bx,by+192)
 }
 // Compass rose and trail key, set away from the top and bottom controls.
 const x=W-162,y=1146
 c.save();c.translate(x,y)
 c.strokeStyle='#e0c495a0';c.lineWidth=2
 c.beginPath();c.arc(0,0,53,0,TAU);c.stroke()
 for(let n=0;n<8;n++){
  const h=n%2===0?78:39,w=n%2===0?13:7
  c.fillStyle=n%2===0?'#ecc78f':'#9baea6'
  c.beginPath();c.moveTo(0,-h);c.lineTo(w,0);c.lineTo(-w,0);c.fill()
  c.fillStyle='#526769';c.beginPath();c.moveTo(0,-h);c.lineTo(w,0);c.lineTo(0,0);c.fill()
  c.rotate(PI/4)
 }
 dot(c,0,0,8,'#fff2c6')
 c.restore()
 c.restore()
}
// Bake small occlusion layers once per palette, not at animation frequency.
// Small, independently rooted crowns and boughs from the current seasonal
// plate. Soft margins stay behind the rail, the figures and the footpath.
const pines=[[28,455,39,133],[104,540,27,118],[167,613,29,100],[239,584,28,119],
 [307,755,31,94],[433,704,28,91],[695,753,41,169],[636,866,32,115],
 [390,1091,34,132],[33,1129,51,212],[251,1299,28,119],[17,1741,39,153]]
function boughs(c,make){
 return pines.map(([x,y,r,h],j)=>{
   const w=r*2,tile=make(w,h),cx=tile.getContext('2d')
   const im=c.getImageData(x-r,y,w,h),d=im.data
   for(let v=0;v<h;v++)for(let u=0;u<w;u++){
     const f=v/h,edge=abs(u/r-1)
     d[(u+v*w)*4+3]*=ease(f*11)*ease((1-f)*3.2)*ease((.42+f*.79-edge)*4)*ease((1-edge)*5)
   }
   cx.putImageData(im,0,0)
   return {x,y,r,h,tile,phase:rand(j+79)*TAU}
 })
}
function hillside(c,theme,top,bottom){
 if(theme.still)return
 const {t,env,season,masks,quality=1,vapor}=theme
 const [night,over,dusk,rain,storm,snow,wind=.75,mist=0,dark=0,dawn=0,side=1]=env
 const strength=min(1.75,wind),across=side*(.6+.4*strength)
 for(const {x,y,r,h,tile,phase} of masks.tops){
   if(top>y+h+60||bottom<y-5)continue
   const pulse=sin(t*.72-x*.006+phase*.19)
   const theta=(pulse*.014+sin(t*1.83+phase)*.006+sin(t*3.3+phase)*.002)*across*strength
   c.save();c.translate(x,y+h);c.rotate(theta);c.drawImage(tile,-r,-h);c.restore()
   const f=((t+phase*6)%22)/2.2
   if(f>=1||season!=='winter'||strength<.47||rain)continue
   c.save()
   for(let j=0;j<quality*19;j++){
     const u=clip(f*1.35-j*.022)
     const px=x+r*.49*side+(rand(j+4)-.5)*(8+27*u)+u*24*across
     const py=y+h*.39+u*u*(51+rand(j+82)*39)
     c.globalAlpha=sin(u*PI)*(.6-.26*night)
     dot(c,px,py,.55+rand(j+29)*1.6,'#eff8ff')
   }
   halo(c,x+f*16*across,y+h*.39+59*f*f,7+14*f,3+11*f,'#d9edff',sin(f*PI)*.23)
   c.restore()
 }
 // Valley haze catches the rising sun and thins as the wind strengthens.
 if(vapor&&(mist>.06||dawn>.1||rain>.15||season==='spring')){
   for(const [x,y,w] of [[74,699,474],[263,894,496],[94,1198,361],[414,1742,331]]){
     if(top>y+115||bottom<y-115)continue
     const dx=62*sin(t*.097*across+y),dy=10*sin(t*.16+x)
     c.save();c.globalAlpha=clip(.43*mist+.19*dawn+.10*rain+(season==='spring'?.09:0))*(1-night*.55)
     c.drawImage(vapor,x-w*.57+dx,y-86+dy,w,149)
     c.restore()
   }
 }
 // Eddies in the lower brook, the lake and the melt below the cascade.
 for(const [x,y,span,slope] of [[521,1926,129,.51],[594,2037,101,.44],[170,1268,87,-.07],[92,446,69,-.21]]){
   if(y+95<top||y-72>bottom||season==='winter'&&y<500)continue
   c.save()
   for(let j=0;j<26*quality;j++){
     const u=(t*(.24+.17*rand(j+41))+rand(j+72))%1
     const v=(u-.5)*span,yy=y+slope*v+(rand(j+45)-.5)*29
     c.globalAlpha=.72*sin(PI*u)**2*(1-.69*night)*(1-.52*over)*(season==='winter'?.64:1)
     if(rain>.22){
       c.strokeStyle='#d5efff';c.lineWidth=.85;c.beginPath();c.ellipse(x+v,yy,1+6*u,.4+1.6*u,0,0,TAU);c.stroke()
     }else{
       c.fillStyle=j%4?'#d4f5ff':'#ffe6b1'
       c.beginPath();c.ellipse(x+v,yy,1.3+rand(j+73)*4,.65+.43*sin(t*4+j),slope*.52,0,TAU);c.fill()
     }
   }
   c.restore()
 }
 // A rare visitor appears only on the far edge of the clearing and only
 // while there is space. The regular deer encounter remains uninterrupted.
 const u=((t+(theme.nightOffset||0)+35)%104)/13
 if(u<1&&P.daylight(env)&&top<1358&&bottom>1280&&theme.members?.every(a=>a.p!==19&&Math.hypot(a.x-448,a.y-1358)>124)){
   c.save();c.globalAlpha=ease(u*7)*ease((1-u)*7);animal(c,theme,[6,448,1358,60]);c.restore()
 }
}
function prepareStage(c,make,season='winter'){
 // Clear the original yellow fabric and mast up to the summit cairn once per season.
 const sky=c.getImageData(571,20,136,68),p=sky.data
 for(let y=0;y<68;y++)for(let x=3;x<127;x++){
  const k=4*(y*136+x),w=x<18?67:58
  const a=ease((y-1)/5)*ease((w-y)/5)*ease((127-x)/10)*ease((x-2)/5)
  for(let n=0;n<3;n++)p[k+n]=mix(p[k+n],mix(p[(y*136+2)*4+n],p[(y*136+128)*4+n],(x-2)/126),a)
 }
 c.putImageData(sky,571,20)
 const masks=[]
 for(const [i,x,y,w,h,smoke] of [[0,96,1571,284,78],[1,493,1090,48,53],[2,469,401,221,90],[0,132,1338,102,89,true],[2,625,259,92,87,true]]){
  const tile=make(w,h),cx=tile.getContext('2d'),im=c.getImageData(x,y,w,h),d=im.data
  const ambient=smoke?c.getImageData(x+(i===0?62:-57),y,w,h).data:null
  for(let j=0,k=0;j<h;j++)for(let u=0;u<w;u++,k+=4){
    const r=d[k],g=d[k+1],b=d[k+2],z=.24*r+.63*g+.13*b
    if(smoke){
     const f=(h-j)/h,m=i===0?61-11*f+12*sin(5*f):5+64*f
     const a=ease(1.44-Math.abs(u-m)/(15+f*29))*ease(f*18)*ease((1-f)*5)*ease((w-u)/13)*ease(u/10)
     for(let n=0;n<3;n++)d[k+n]=ambient[k+n]
     d[k+3]=255*a
    }else{
     const strength=ease((r-145)/72)*ease((g-b*.94)/62)*ease((r-b)/83)
     d[k]=.10*z;d[k+1]=.15*z;d[k+2]=.18*z
     d[k+3]=strength*215*ease(Math.min(u,w-1-u,j,h-1-j)/6)
    }
  }
  cx.putImageData(im,0,0)
  masks.push({i,tile,x,y,h})
 }
 masks.tops=boughs(c,make)
 masks.field=c
 masks.rails=railLayers(c.canvas,make,season)
 return masks
}
function ownership({record,event}){
 return stops.map(({at},i)=>[0,1].map(id=>{
  if(!record)return 1
  if(record[id]<at)return 0
  if(!event||event.i!==i||event.id!==id)return 1
  return event.reduced?1:ease((event.time+.04)/.93)
 }))
}
function segment(c,x,y,u,v,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function ribbon(c,x,y,side,id,level,t,w){
 if(level<=0)return
 c.save();c.translate(x,y+(1-level)*40);c.scale(side,1);c.globalAlpha*=level
 const colors=[['#ae3407','#ff7425','#ffbf53'],['#025769','#08b7c8','#a1fff1'],['#b95d04','#ffc01b','#fff7a4']][id]
 const arc=u=>u*9+(2+3.8*u)*sin(9*u-t*4.2)+u*1.6*sin(14*u-t*6)
 const high=u=>23-10*u+sin(u*6-t*2)*2*u
 // Shade the folds in one continuous shape so that translucent edges
 // cannot leave vertical stripes against the sky in low light.
 const fabric=c.createLinearGradient(0,0,w,0)
 const hue=colors.map(hex=>[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16)))
 for(let j=0;j<=28;j++){
   const u=j/28,f=cos(u*9-t*4.2),shade=hue[f>0?2:0]
   const rgb=hue[1].map((v,k)=>Math.round(mix(v,shade[k],abs(f)*.48)))
   fabric.addColorStop(u,'rgb('+rgb.join(',')+')')
 }
 c.beginPath();c.moveTo(0,arc(0))
 for(let i=1;i<=28;i++)c.lineTo(w*i/28,arc(i/28))
 for(let i=28;i>=0;i--)c.lineTo(w*i/28,arc(i/28)+high(i/28))
 c.closePath();c.fillStyle=fabric;c.fill()
 c.lineWidth=.68;c.globalAlpha*=.82
 for(let k=0;k<2;k++){
   c.beginPath()
   for(let i=0;i<=28;i++)c.lineTo(w*i/28,arc(i/28)+high(i/28)*k)
   c.strokeStyle=colors[k?0:2];c.stroke()
 }
 c.lineCap=c.lineJoin='round';c.strokeStyle='#fff9cf';c.lineWidth=1.5;c.beginPath()
 for(const [a,b] of [[4,15],[10,7],[14,12],[17,9],[22,15],[4,15]])c.lineTo(a,b+arc(a/w))
 c.stroke();c.restore()
}
function summit(c,levels,t,event,quality,env){
 // A single neutral pennant before arrival, then one short anchored standard per brother.
 const [a,b]=levels
 const pole=(x,y,id,level,side)=>{
  if(level<=0)return
  const top=y-77
  c.save();c.globalAlpha*=level*(1-.23*env[0]-.10*env[1])
  halo(c,x,y,7,1.7,'#10203a',.67)
  halo(c,x,y,3.8,1.3,'#141c28',.87)
  segment(c,x,y-.25,x,top,'#2d3844',1.42);segment(c,x-.37,y-.65,x-.37,top,'#c8a572',.48)
  dot(c,x,top,1.33,'#f9d689')
  c.translate(x,top+2);c.scale(.54,.55)
  ribbon(c,0,0,side,id,level,t*.64+id*.18,61)
  c.restore()
 }
 if(!a&&!b)pole(583,90,2,1,1)
 if(a)pole(542,121,0,a,1)
 if(b)pole(610,121,1,b,1)
 if(!event||event.i!==3||!event.both||event.reduced||event.time<0)return
 const bursts=[[.24,429,74,55,'#ffd675'],[.69,646,110,48,'#77f8ff'],[1.18,495,4,51,'#ffb17a'],[1.83,386,64,70,'#6df9ff'],[2.15,608,77,80,'#ffd576'],[2.64,478,30,69,'#ff9473'],[3.02,479,-25,54,'#ffef9f']]
 for(const [start,x,y,r,col] of bursts){
  const u=(event.time-start)/1.23
  if(u<0||u>1)continue
  halo(c,x,y,r,r,col,.6*(1-u)**5)
  const count=26+Math.round(34*quality)
  c.save();c.lineCap='round'
  for(let j=0;j<count;j++){
    const angle=j*2.39996,scale=r*(.45+.7*rand(j+18)),dx=cos(angle)*scale,dy=sin(angle)*scale
    const f=1-(1-u)**3,v=max(0,u-.073),g=1-(1-v)**3
    c.globalAlpha=clip((1-u)*1.42)
    const px=x+dx*f,py=y+dy*f+u*u*33
    segment(c,x+dx*g,y+dy*g+v*v*33,px,py,col,1.35)
    dot(c,px,py,1.1*(1-u)+.28,'#fffce4')
  }
  c.restore()
 }
}
function camp(c,theme,levels,top,bottom){
 const {t,quality=1,event}=theme
 const light=levels.map(pair=>max(...pair))
 if(top<482&&bottom>410&&light[2]){
  c.save();c.globalAlpha=light[2]*(.61+.39*theme.env[0])
  for(const [x,y,w,slope] of [[438,450,67,-7],[505,443,77,-6],[582,437,55,7],[637,444,53,4]]){
   c.lineWidth=.85;c.strokeStyle='#42392fbb';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y+14+slope/2,x+w,y+slope);c.stroke()
   for(let j=0;j<7;j++){
    const u=(j+.5)/7,px=x+w*u,py=y+slope*u+28*u*(1-u)+2
    if(px>466&&px<487)continue // Keep the bright bulbs clear of the bench sitter’s face.
    const col=j%3===0&&min(...levels[2])?'#85fcff':'#ffb336'
    halo(c,px,py,8,8,col,.61+.13*sin(j+t*2));halo(c,px,py,2.4,2.4,col,.97);dot(c,px,py,.82,'#fff2c7')
   }
  }
  c.restore()
 }
 if(top<150&&!theme.planting)summit(c,levels[3],t,event,quality,theme.env)
}
function wilderness(c,{t,env,quality=1,vapor,season,event,drift=0},top,bottom){
 const [night,over,dusk,,,snow,wind=1]=env
 c.save()
 if(top<510&&vapor){
  c.globalAlpha=.32*(1-.59*night)
  for(const [x,y,w] of [[-60,270,323],[35,399,308],[152,239,213]]){
   c.drawImage(vapor,x+70*sin(t*.089+y)+24*drift,y-w*.33,w,w*.66)
  }
  c.globalAlpha=1
 }
 // Valley mist moves more slowly than the thin upper clouds.
 if(vapor&&bottom>500){
  for(const [x,y,w,alpha] of [[414,654,320,.2],[-99,1264,410,.17],[389,1698,336,.13]]){
   if(top>y+w*.24||bottom<y-w*.24)continue
   const tide=sin(t*(.027+wind*.009)+y)
   c.globalAlpha=alpha*(.56+.69*over)*(1-.4*night)
   c.drawImage(vapor,x+w*.22*tide+drift*(18+y*.019),y-w*.224,w,w*.45)
  }
  c.globalAlpha=1
 }
 if(top<165&&night>.6&&over<.34){
  const u=(t+16)%23
  if(u<1){
   c.globalAlpha=sin(u*PI)*.88
   const x=276+156*u,y=21+81*u
   segment(c,x-44,y-23,x,y,'#bde5fd7d',1.2)
   segment(c,x-13,y-7,x,y,'#e3faff',1.6);dot(c,x,y,1.8,'#fff')
   c.globalAlpha=1
  }
 }
 if(top<1344&&bottom>760){
  c.lineCap='round'
  for(let j=0;j<quality*(season==='winter'?34:80);j++){
   const k=j%3,a=[34,62,107][k],b=[57,110,184][k],y0=[761,833,1093][k],h=[66,245,78][k]
   const f=(t*(.83+rand(j+58)*.6)+j*.371)%1,dx=(rand(j+88)-.5)*(k===2?75:48)
   const x=mix(a,b,f)+dx,y=y0+h*f
   c.globalAlpha=.43*sin(PI*f)*(1-night*.72)
   segment(c,x,y,x+(b-a)*.06,y+h*.06,'#efffff',.8+rand(j)*1.48)
  }
  for(let j=0;j<quality*32;j++){
   const v=(rand(j)+t*.22)%1,x=316-132*v+22*sin(j),y=1219+84*v+rand(j+18)*16
   c.globalAlpha=sin(PI*v)*.54*(1-night*.6)
   segment(c,x,y,x+13,y-3,'#e1ffff',1.35)
  }
  c.globalAlpha=1
  if(event?.i===1&&event.time>0){
   const f=event.reduced?1:ease(event.time/1.1)*(1-ease((event.time-3.52)/.71))
   const light=clip(1-2*night-1.3*over-snow)
   if(f>0&&light>0){
    c.save();c.globalAlpha=.65*f*light;c.translate(142,1188);c.scale(1,.79)
    const g=c.createRadialGradient(0,0,140,0,0,175)
    ;['#b97ffc00','#9473ed93','#61a3fdac','#7bffe89a','#ffe97db6','#ffa660ad','#fd655b99','#ffa77700'].forEach((col,j)=>g.addColorStop(j/7,col))
    c.fillStyle=g;c.beginPath();c.arc(0,0,175,PI,PI+PI*f);c.lineTo(0,0);c.fill();c.restore()
   }
   if(f>0&&light<1){
    const glow=f*(1-light)
    halo(c,161,1179,114,42,'#a9dcff',glow*.23)
    halo(c,197,1194,102,24,'#c7e7ff',glow*.18)
    if(vapor){
     c.save();c.globalAlpha=glow*.35
     c.drawImage(vapor,68+9*sin(t*.4),1102,211,136)
     c.restore()
    }
   }
  }
 }
 if(bottom>1440&&season==='summer'&&(dusk+night)>.4&&!snow){
  for(let j=0;j<26*quality;j++){
   const x=79+rand(j)*566+12*sin(t+j),y=1653+rand(j+57)*334+10*cos(t*.65+j*2)
   c.globalAlpha=(.47+.45*sin(t*1.94+j*3.794))
   halo(c,x,y,9,9,'#ffec62',.62);dot(c,x,y,1.31,'#fff8a0')
  }
 }
 c.restore()
}
// One staggered trail of impressions, spaced by walking distance, not by weight.
function footprints(c,pair,theme){
 const fill=theme.env[5]?clip((theme.trackAge||0)*theme.env[5]/36):0
 if(fill===1)return
 const group=theme.members||cast(pair.length===2?pair:[pair[0],pair[0]],theme)
 const ends=pair.map(p=>points[spot(p).index].length)
 const together=ends.length===2&&theme.only==null&&Math.abs(ends[1]-ends[0])<155
 for(const [lane,end] of ends.entries()){
   if(theme.only!=null&&pair.length>1&&lane!==theme.only)continue
   for(let j=1;j<=13;j++){
    const step=Math.floor(end/14)-j
    if(step<=0)continue
    const length=step*14
    let l=0,r=points.length-1
    while(r-l>1){const mid=(l+r)>>1;if(points[mid].length>length)r=mid;else l=mid}
    const a=points[l],b=points[r]
    if(group.some(o=>Math.hypot(a.x-o.x,(a.y-o.y)*1.6)<o.h*.36))continue
    if(a.y<200||a.y>838&&a.y<1042||a.y>1740&&a.y<1825)continue
    c.save()
    c.globalAlpha=clip(1-j/14-fill)*.52
    c.translate(a.x,a.y)
    c.rotate(Math.atan2(b.y-a.y,b.x-a.x))
    const fall=step%2?1:-1
    const scale=clip(.43+.61*a.y/2060,.47,1.08)
    c.scale(scale,scale)
    c.translate(0,(together?(lane?5:-5):0)+fall*(2.5+rand(step+lane)))
    c.rotate(fall*(.05+.19*rand(step+21)))
    // Depressions in the path have a shaded back edge and a faint lower
    // lip. Keep them in perspective and let the existing snow show through.
    c.scale(1,.86)
    for(const [x,rx,ry] of [[-2.37,1.25,1.48],[.94,1.95,1.64]]){
      const tint=c.createLinearGradient(0,-ry,0,ry+.6)
      tint.addColorStop(0,'#506c9c30');tint.addColorStop(.24,'#1c3d6ddb')
      tint.addColorStop(.66,'#48679976');tint.addColorStop(1,'#e1effe94')
      c.fillStyle=tint
      c.beginPath();c.ellipse(x,0,rx,ry,0,0,TAU);c.fill()
    }
    c.restore()
   }
 }
}
function medal(c,{event:e,patches,quality=1}){
 if(!e||e.time<.44||!e.label)return
 const progress=e.reduced?1:ease((e.time-.44)/.55)*(1-ease((e.time-3.72)/.53))
 if(!progress)return
 c.save();c.translate(561,1135+60*(1-progress));c.globalAlpha=progress
 c.fillStyle='#061d27f5';c.strokeStyle='#c9a364';c.lineWidth=2.8
 c.beginPath();c.moveTo(-353,-87);c.lineTo(385,-87)
 c.quadraticCurveTo(450,-87,450,-22);c.lineTo(450,22)
 c.quadraticCurveTo(450,87,385,87);c.lineTo(-353,87);c.closePath();c.fill();c.stroke()
 c.fillStyle='#ffce78';c.font='bold 34px "DejaVu Sans",Arial,sans-serif'
 c.fillText(e.label[0],-205,-20,595)
 c.fillStyle='#fff9ec';c.font='bold 42px "DejaVu Sans",Arial,sans-serif'
 c.fillText(e.label[1],-205,42,625)
 const x=-347,y=0,r=106*(1-.17*(1-progress)),time=e.reduced?1.1:e.time
 halo(c,x,y,192,190,'#ffc554',.66+.25*sin(time*4))
 for(let i=0;i<42*quality;i++){
  const u=(i*.373+time*.56)%1,angle=i*4.73,dx=cos(angle),dy=sin(angle)
  if(dx>.81)continue
  const rad=103+u*58
  dot(c,x+dx*rad,y+dy*rad,3.6*sin(u*PI),'#ffe39b')
 }
 dot(c,x,y,r+3,'#ffd989');dot(c,x,y,r,'#172a30')
 if(patches){
  const [sx,sy]=stops[e.i].sprite,f=patches.width/1254
  c.beginPath();c.arc(x,y,r,0,TAU);c.clip()
  c.drawImage(patches,(sx-279)*f,(sy-279)*f,558*f,558*f,x-r,y-r,2*r,2*r)
 }
 c.restore()
}

// Near-side cables sampled on the original decks. Coordinates are deliberately
// separate from the far rail, which must stay behind the hikers.
const rail=[[179,846],[193,866],[210,887],[228,902],[247,919],[266,933],[286,946],[308,958],[331,968],[355,975],[379,980],[403,982],[426,982],[448,978],[470,972],[491,965],[510,958]]
// upper x, lower x, y at the deck
const cables=[
 [198,198,898],[207,207,907],[215,215,916],[223,223,926],[229,229,933],[235,235,939],[241,241,944],[250,250,952],[258,258,959],[265,265,965],[272,272,971],[279,279,976],[285,285,980],[297,297,987],[307,306,994],[316,315,1000],[328,326,1005],[339,338,1011],[352,351,1015],[366,365,1020],[380,379,1024],[394,393,1028],[409,408,1032],[424,423,1033],[441.5,441,1036],[459.5,458,1037],[476,475,1038],[495,492,1037]
]
function nearSpan(c,season){
 const winter=season==='winter',r=winter?2.82:1.54,dy=winter?0:1.1
 c.save();c.beginPath()
 function shape(loop){
  c.moveTo(...loop[0])
  for(let i=1;i<loop.length;i++)c.lineTo(...loop[i])
  c.closePath()
 }
 shape([...rail.map(([x,y])=>[x,y-r+dy]),...rail.slice().reverse().map(([x,y])=>[x,y+r+dy])])
 for(const [x,b,y] of cables){
   const i=rail.findIndex(p=>p[0]>=x)
   const [u,v]=rail[i-1],[u1,v1]=rail[i]
   const top=mix(v,v1,(x-u)/(u1-u))+dy
   const width=x<290?.61:x<400?.72:.82
   const d=winter?0:1.34
   shape([[x+d-width,top],[x+d+width,top],[b+d+width,y],[b+d-width,y]])
 }
 // Stone footings and near posts, also during a camera transition through the gate.
 shape([[500,953],[508,949],[516,950],[521,950],[520,1009],[529,1013],[527,1033],[518,1053],[486,1053],[494,1016],[503,1007]])
 shape([[173,844],[181,844],[181,870],[187,883],[177,886],[166,885],[167,872],[173,869]])
 c.fill();c.restore()
}
// Use the very same map pixels on the near side of a railing. The soft
// coverage belongs to the rail, so no hard rectangular cuts travel with a pose.
function railLayers(img,make,season){
 function mask(x,y,w,h,paint,soft){
   const tile=make(w*2,h*2),c=tile.getContext('2d')
   c.save();c.scale(2,2);c.translate(-x,-y);c.fillStyle='#fff'
   c.beginPath();paint(c)
   c.restore()
   const coverage=c.getImageData(0,0,tile.width,tile.height),out=coverage.data
   const old=out.slice(),pitch=tile.width*4
   for(let j=1;j<tile.height-1;j++){
     for(let i=1,k=pitch*j+7;i<tile.width-1;i++,k+=4){
       const neighbors=old[k-4]+old[k+4]+old[k-pitch]+old[k+pitch]
       out[k]=mix(old[k],neighbors*.25,soft)
     }
   }
   c.putImageData(coverage,0,0)
   c.globalCompositeOperation='source-in'
   c.drawImage(img,x,y,w,h,0,0,tile.width,tile.height)
   return {tile,x,y,w,h}
 }
 const gorge=mask(162,835,375,223,c=>nearSpan(c,season),.85)
 const stream=mask(315,1701,210,130,c=>{
   const lift=season==='winter'?0:5
   for(const [x,y] of [[318,1769],[321,1761],[329,1755],[337,1753],[349,1758],[401,1742],[407,1736],[416,1734],[425,1735],[485,1718],[492,1710],[503,1707],[513,1712],[518,1727],[509,1732],[509,1768],[496,1773],[496,1732],[423,1753],[423,1795],[409,1798],[409,1757],[343,1776],[342,1820],[329,1825],[329,1782],[320,1782]])c.lineTo(x,y+(y<1730||x<490&&y<1745||x<360&&y<1770?lift:0))
   c.closePath();c.fill()
 },.94)
 const platform=mask(429,1138,89,79,c=>{
   for(const [x,y] of seasonFence(season))c.lineTo(x,y)
   c.closePath();c.fill()
 },.94)
 return {gorge,stream,platform}
}
function drawLayer(c,{tile,x,y,w,h}){c.drawImage(tile,x,y,w,h)}
function seasonFence(season){
 const y=season==='winter'?0:4
 return [[434,1146+y],[448,1151+y],[459,1157+y],[494,1163+y],[504,1159+y],[514,1165+y],[512,1174+y],[512,1208],[500,1208],[500,1177+y],[490,1176+y],[490,1207],[485,1207],[485,1174+y],[472,1171+y],[472,1200],[467,1200],[467,1170+y],[457,1168+y],[457,1194],[451,1194],[451,1166+y],[434,1157+y]]
}
function draw(c,img,s,theme,weather){
 const {env,t,quality=1}=theme
 const projection=project(s.cam),{z,ox,oy}=projection
 margins(c,projection,theme.patches)
 c.save();c.translate(ox,oy);c.scale(z,z)
 if(ox>0){c.beginPath();c.rect(0,0,BW,BH);c.clip()}
 c.drawImage(img,0,0,BW,BH)
 if(theme.prior?.alpha>0){
   c.globalAlpha=theme.prior.alpha;c.drawImage(theme.prior.map,0,0,BW,BH);c.globalAlpha=1
 }
 const top=s.cam.y-R*s.cam.w/2,bottom=s.cam.y+R*s.cam.w/2
 const levels=ownership(theme),lit=levels.map(pair=>max(...pair))
 theme={...theme,lit}
 if(theme.masks)for(const {i,x,y,h,tile} of theme.masks){
  if(lit[i]===1||y+h<top||y>bottom)continue
  c.globalAlpha=1-lit[i];c.drawImage(tile,x,y);c.globalAlpha=1
 }
 atmosphere(c,theme,top,bottom)
 nightSky(c,theme,top)
 air(c,theme,s.cam,lit)
 wilderness(c,theme,top,bottom)
 if(theme.record){
   const planting=s.pair.filter(v=>v>=99.92).length===1
   camp(c,planting?{...theme,planting}:theme,levels,top,bottom)
 }
 if((theme.season==='winter'||env[3]>.3)&&!s.wide&&theme.feature?.kind!=='pass')footprints(c,s.poses?[s.end]:s.pair,theme)
 if(!s.poses){theme={...theme,members:cast(s.pair,theme)};hillside(c,theme,top,bottom);drawDetails(c,theme,s.pair,top,bottom)}
 if(theme.motion)changes(c,theme.motion,z)
 if(theme.mode==='show')thread(c,s.end,s.glow,z,t)
 if(s.poses){for(const pose of s.poses)if(pose.opacity){c.save();c.globalAlpha=pose.opacity;hikers(c,pose.pair,theme);c.restore()}}else hikers(c,s.pair,theme)
 if(theme.motion)passing(c,theme)
 // Occlude the lower legs with the actual near-side rails on the painting.
 if(bottom>838&&top<1045){
  drawLayer(c,theme.masks.rails.gorge)
  const lit=theme.record?clip((min(...theme.record)-48)/2):0
  const crossing=theme.feature?.kind==='cross'&&theme.feature.p>35
  if((lit||crossing)&&env[0]>.24){
   c.save();c.globalAlpha=(crossing?.69:lit)*env[0]
   rail.forEach(([x,y],j)=>{
     if(crossing&&x>spot(theme.feature.p).x+16)return
     halo(c,x,y,8,8,'#ffc752',.63+.16*sin(t*2+j))
     dot(c,x,y,1.3,j%2?'#ffeab6':'#fffbd3')
   })
   c.restore()
  }
 }
 if(bottom>1702&&top<1829){
   drawLayer(c,theme.masks.rails.stream)
 }
 // Keep figures on the far side of the lookout's railing.
 // The trail below the terrace is closer to the viewer than the fence.
 if(top<1216 && bottom>1141&&s.pair.some((p,id)=>abs(p-25)<.08&&(theme.only==null||theme.only===id))){
  drawLayer(c,theme.masks.rails.platform)
 }
 nearer(c,theme,top,bottom)
 if((env[3]||env[5])&&weather){
  c.translate(-ox/z,-oy/z);c.scale(1/z,1/z)
  c.save();c.scale(1,H/1402);weather(c,null,{t,env,quality,weatherOnly:true});c.restore()
 }
 c.restore()
 medal(c,theme)
}
host.Altai={atDistance,actors,route,togetherAt,decision,illustration,sites,gatherings,resize(r){R=r;H=r*W},frame,camera,cast,prepareStage,W,H,BW,BH,stops,hit,names,passages,chapter,party,spot,scene,tour,duration,trip,project,grade,draw}
})(typeof window==='undefined'?module.exports:window)
