const C=$("arena").getContext("2d",{alpha:false}), logo=$('title').getContext('2d'), rain=$('rain').getContext('2d');
const rnd=Math.round, ink='#081424', white='#fff4d5', amber='#ffc460', mint='#7ff6e4', coral='#ff644f';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pix={
 A:[14,31,27,27,31,27,27],B:[30,27,27,30,27,27,30],C:[15,31,24,24,24,31,15],D:[30,31,27,27,27,31,30],E:[31,31,24,30,24,31,31],F:[31,31,24,30,24,24,24],G:[15,31,24,23,19,31,15],H:[27,27,27,31,27,27,27],I:[31,31,14,14,14,31,31],J:[7,7,3,3,27,31,14],K:[27,27,30,28,30,27,27],L:[24,24,24,24,24,31,31],M:[17,27,31,31,27,27,27],N:[19,27,31,31,31,27,25],O:[14,31,27,27,27,31,14],P:[30,31,27,31,30,24,24],Q:[14,31,27,27,31,30,15],R:[30,31,27,30,30,27,27],S:[15,31,24,14,3,31,30],T:[31,31,14,14,14,14,14],U:[27,27,27,27,27,31,14],V:[27,27,27,27,27,14,4],W:[27,27,27,31,31,31,17],X:[27,27,14,4,14,27,27],Y:[27,27,27,14,4,4,4],Z:[31,31,3,14,24,31,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[30,1,1,14,16,16,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],':':[0,4,4,0,4,4,0],'+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0],' ':[0,0,0,0,0,0,0]
};
function bitmap(ctx,s,x,y,w,h,colour,skew=0,weight=0,step=6){
 let pos=x;
 for(const ch of s){
  const v=pix[ch];
  if(v)for(let row=0;row<7;row++)for(let col=0;col<5;col++)if(v[row]&(16>>col)){
    ctx.fillStyle=Array.isArray(colour)?colour[row]:colour;ctx.fillRect(rnd(pos+col*w+(6-row)*skew),rnd(y+row*h),Math.ceil(w)+weight,Math.ceil(h));
  }
  pos+=(ch===' '?step*.56:step)*w;
 }
}
function logoArt(){
 const g=logo;
 // Compact route badge and chrome arcade title with a warm offset extrusion.
 const lettering=(s,x,y,w,h,colors,skew,wt,extr)=>{
   for(let i=extr+2;i>0;i--)bitmap(g,s,x+2,y+i,w,h,i>extr?'#051227':'#782e29',skew,wt);
   bitmap(g,s,x,y,w,h,colors,skew,wt);
 };
 g.clearRect(0,0,352,100);
 lettering('LAST TRAM',1,3,5,5,['#fffee8','#fff5d9','#fff4d5','#fff4d5','#ffedc9','#ffe6bd','#edc099'],0,0,3);
 g.fillStyle='#74252c';g.fillRect(263,5,79,38);g.fillStyle='#e54c39';g.fillRect(261,1,79,38);g.fillStyle='#ff855f';g.fillRect(261,1,79,2);
 bitmap(g,'64',268,6,5.65,4,white,0,2);
 lettering('MIDNIGHT',0,50,7.05,6,['#ffe6a0','#ffce70','#ffbe50','#ffa545','#ff923d','#fc6c3c','#ed5031'],1.45,1,5);
}
const rainR=randomStream(673),stars=Array.from({length:170},()=>[rainR(),rainR(),rainR()]),cityLights=Array.from({length:96},()=>[rainR(),rainR(),rainR()]);
function rainFrame(t){
 const cn=rain.canvas,w=Math.min(1600,innerWidth),h=rnd(w*cn.clientHeight/Math.max(1,cn.clientWidth));
 if(!h||reduced)return;
 if(cn.width!==w||cn.height!==h){cn.width=w;cn.height=h}
 rain.clearRect(0,0,w,h);
 for(const [u,v,z] of stars){
   const speed=300+z*210,x=((u*w-t*speed*.11)%w+w)%w,y=(v*h+t*speed)%h;
   rain.strokeStyle='rgba(187,222,255,'+(.04+z*.16)+')';rain.lineWidth=1;
   rain.beginPath();rain.moveTo(x,y);rain.lineTo(x-1.8-z,y+8+z*14);rain.stroke();
 }
}
function rect(x,y,w,h,c,ctx=C){ctx.fillStyle=c;ctx.fillRect(rnd(x),rnd(y),rnd(w),rnd(h))}
function textAt(s,x,y,size=10,col=white,align='center'){
 C.font='bold '+size+'px "SFMono-Regular",Menlo,Consolas,monospace';C.textAlign=align;C.textBaseline='middle';
 C.fillStyle='#050d1a';C.fillText(s,rnd(x)+1,rnd(y)+1);C.fillStyle=col;C.fillText(s,rnd(x),rnd(y));
}
function sprite(name,index,x,y,scale=1,side=1,alpha=1){
 let f=Atlas[name],i=(Math.max(0,Math.floor(index))%(f.length/6))*6;
 const sh=name.startsWith('fx')?'fx':['car','lit','beam','wake','off','on'].includes(name)?'props':'characters';
 C.save();C.globalAlpha*=alpha;C.translate(rnd(x),rnd(y));C.scale(side,1);
 C.drawImage(images[sh],f[i],f[i+1],f[i+2],f[i+3],rnd(f[i+4]*scale),rnd(f[i+5]*scale),rnd(f[i+2]*scale),rnd(f[i+3]*scale));C.restore();
}
function glow(x,y,r,c,opacity){
 C.save();C.globalAlpha*=opacity;let fill=C.createRadialGradient(x,y,0,x,y,r);
 fill.addColorStop(0,c);fill.addColorStop(1,c+'00');C.fillStyle=fill;C.fillRect(x-r,y-r,2*r,2*r);C.restore();
}
const FX=[],air=[],sparks=[];
let pose=null,shake=0,lastLamp=-9,burn=0,flash='',freeze=0;
const BASE=285;
function resetVisual(){
 FX.length=air.length=sparks.length=0;shake=freeze=burn=0;lastLamp=-9;pose=null;
}
function effect(name,x,y,max=.21,scale=2,dir=1){
 FX.push({name,x,y,max,scale,dir,t:0});
}
function burst(x,y,side,n,color,force=1){
 if(reduced)return;
 for(let i=0;i<n;i++){
  let a=Math.random()*Math.PI*2,s=(38+Math.random()*136)*force;
  sparks.push({x,y,vx:(Math.cos(a)+side*.43)*s,vy:(Math.sin(a)-.32)*s,life:.13+Math.random()*.32,c:i%3?color:white});
 }
}
function launch(f,dist,boost=1,attack=false){
 air.push({side:f.side,x:320+dist*f.side,kind:f.kind,t:0,boost,attack});
}
function tickVisual(dt){
 if(pose)pose.t+=dt;
 shake=Math.max(0,shake-48*dt);burn=Math.max(0,burn-4.9*dt);
 for(let list of [air,FX,sparks])for(let i=list.length-1;i>=0;i--){
  let e=list[i];
  if(list===sparks){e.x+=dt*e.vx;e.y+=dt*e.vy;e.vy+=dt*415;e.life-=dt;if(e.life<0)list.splice(i,1)}
  else {e.t+=dt;if(e.t>(e.max||.68))list.splice(i,1)}
 }
}
function drawCar(t,depart){
 const sc=1.48,xx=rnd(320-257*sc/2+depart),yy=210;
 // Wire/pantograph, carriage, lit windows from the original prop sheet.
 rect(0,yy-80*sc,640,1,'#101b27');rect(0,yy-80*sc+1,640,1,'#4e6272');
 sprite('car',0,xx,yy,sc);
 const cuts=[6,36,72,114,157,199,240];
 for(let i=0;i<g.windows;i++){
  const u=xx+cuts[i]*sc,w=(cuts[i+1]-cuts[i])*sc;
  C.save();C.beginPath();C.rect(rnd(u),yy-65*sc,rnd(w)+1,45*sc);C.clip();sprite('lit',0,xx,yy,sc);C.restore();
  glow(u+w/2,yy-37*sc,25,amber,.28);
 }
 if(g.windows>0||depart>0){
   rect(xx+252*sc,yy-24*sc,5,4,'#ffeba4');glow(xx+254*sc,yy-22*sc,24,amber,.5);
   if(depart>0){sprite('beam',0,xx+254*sc,yy,sc,1,.7);sprite('wake',0,xx,yy,sc)}
 }
 if(g.clock-lastLamp<.55&&g.windows>0)glow(xx+(cuts[g.windows]-15)*sc,yy-36*sc,46,amber,.64*(1-(g.clock-lastLamp)/.55));
}
function world(t){
 const ended=g.state!=='combat', departed=ended&&g.state!=='loss', lit=g.windows;
 const outside=!g.rush||g.clock>64,room=outside?'b':'a';
 C.drawImage(images[room+'bg'],0,0);
 if(outside){
   for(const [u,v,z] of stars.slice(0,56)){
     const x=rnd(48+u*534), y=rnd(42+v*90);
     if(y>136-x/11)continue;
     C.globalAlpha=.28+z*.7;rect(x,y,1,1,white);
   }C.globalAlpha=1;
   for(let i=0;i<lit*14;i++){
    let [u,v,z]=cityLights[i],x=132+455*u,y=209-(x-126)*.21*v;
    C.globalAlpha=.62+z*.3;rect(x,y,1+z,1+z,amber);if(i%6===0)glow(x,y,8,amber,.34);
   }C.globalAlpha=1;
   for(let i=0;i<48;i++){const [u,v,z]=stars[i];rect(45+u*541+Math.sin(3*t+i)*2,227+v*35,5*z+1,1,i%4?'#20506e':'#d9996659')}
   if(g.state==='city')fireworks(endAge);
 }
 if(!outside)C.drawImage(images.aarch,0,0);
 C.drawImage(images[room+(lit>=3?'light':'dark')],0,0);
 // Raised rail bed and wet paving stones.
 rect(0,207,640,13,'#111e2c');rect(0,209,640,2,'#9e9681');rect(0,212,640,1,'#3e5267');
 rect(0,217,640,144,'#18293b');
 for(let j=0;j<5;j++){
   const y=218+j*18;rect(0,y,640,1,'#364658');rect(0,y+1,640,1,'#101c2d');
   for(let i=-1;i<11;i++)rect(i*71+((j%2)*35),y+2,1,16,'#101f30');
 }
 for(const [u,v,z] of stars){const q=u*640;rect(q,220+v*82,z*19+2,1,(Math.abs(q-320)<200&&lit&&z>.66)?'#dc965b62':'#62819738')}
 const departure=departed&&!reduced?Math.pow(Math.max(0,endAge-.64),2)*106:0;
 drawCar(t,departure);
 for(const x of [27,613])sprite(lit>=3?'on':'off',0,x,236,1.28,x<320?1:-1);
 C.drawImage(images[room+'floor'],0,0);C.drawImage(images[room+'track'],0,0);
 rect(0,300,640,2,'#657181');for(let x=1;x<640;x+=21)rect(x,300,14,2,'#cf9856');
 rect(0,310,640,50,'#051122e8');
 for(const d of [-1,1]){
   const f=g.target(d),col=f?(g.precise(f)?amber:mint):'#698394';
   rect(320+121*d-10,288,21,2,col);rect(320+121*d-5,291,11,1,col);
   if(f)glow(320+121*d,285,24,col,.24);
 }
}
function fireworks(age){
 const colors=['#fff098','#ff8168','#85ffeb','#ef99ff','#ffbf65'];
 for(let j=0;j<9;j++){
  const t=age-.22-j*.33;if(t<0||t>1.28)continue;
  const x=90+(j*137)%466,y=64+(j*193)%67;
  for(let k=0;k<29;k++){
   const a=k*6.283/29, r=58*(1-Math.exp(-t*3.8))*(k%2?1:.72);
   C.globalAlpha=clamp(1.4-t*1.2);rect(x+Math.cos(a)*r,y+Math.sin(a)*r+t*t*19,2,2,colors[j%5]);
  }
 }C.globalAlpha=1;
}
function shadow(x,w,h=4){
 C.fillStyle='#030b16ae';C.beginPath();C.ellipse(rnd(x),BASE+1,w,h,0,0,Math.PI*2);C.fill()
}
function foe(f){
 const x=320+f.side*g.distance(f),t=g.clock,tt=f.at-t,warning=t>=f.ready;
 const kind=f.kind, dt=t-f.last;
 const key=dt<.13?'Hurt':warning?'Ready':'Walk';
 const index=key==='Hurt'?dt*21:key==='Walk'?(t-f.start)*(kind==='heavy'?7:11):clamp(1-tt/f.wind,0,.99)*(Atlas[kind+key].length/6);
 shadow(x,kind==='heavy'?43:32);
 sprite(kind+key,index,x,BASE,2,-f.side);
 const isReady=g.target(f.side)===f;
 let y=BASE-(kind==='reach'?130:kind==='heavy'?116:107), a=clamp(tt/f.wind);
 if(isReady){
   const gold=g.precise(f), col=gold?amber:mint;
   const w=gold?40:34;
   rect(x-w/2-2,y-14,w+4,19,ink);rect(x-w/2,y-12,w,15,col);
   rect(x-6,y+3,12,3,col);rect(x-3,y+6,6,2,col);
   textAt(f.hp>1?'×2':gold?'!':f.side<0?'A':'D',x,y-4,12,ink);
   // A draining fuse under the prompt displays exactly when the attack will land.
   rect(x-18,BASE+5,36,4,ink);rect(x-17,BASE+6,34*a,2,col);
   if(gold){rect(x-25,y-5,4,3,amber);rect(x+21,y-5,4,3,amber)}
 }else if(f.hp===2){textAt('×2',x,y+2,11,amber)}
}
function artists(t){
 for(const f of [...g.foes].reverse())if(g.visible(f))foe(f);
 for(const o of air){
   let d=o.t-(o.attack?.14:0);
   if(d<0){sprite(o.kind+'Attack',o.t*10,o.x,BASE,2,-o.side);continue}
   const x=o.x+o.side*(d*318*o.boost),dy=reduced?0:Math.max(0,218*d-440*d*d);
   shadow(x,26);sprite(o.kind+(d<.115?'Hurt':'Down'),d<.115?d*22:Math.min(2,(d-.115)*10),x,BASE-dy,2,-o.side,clamp((.63-d)*5));
 }
 let x=320, key='idle',idx=t*6, face=g.face;
 if(g.state==='loss'){key='down';idx=Math.min(3,endAge*10)}
 else if(g.state!=='combat'){key='idle';face=1}
 else if(pose&&pose.t<pose.life){
   const k=pose.t/pose.life;key=pose.key;idx=Math.min(.999,k)*Atlas[key].length/6;
   x+=(pose.step||0)*(k<.2?k*5:k<.49?1:1-(k-.49)/.51)*face;
 }else if(g.foes.some(f=>f.ready-g.clock<.23)){key='guard';idx=t*5}
 shadow(x,37);
 sprite(key,idx,x,BASE,2,face,g.state==='combat'&&g.protection>g.clock&&!reduced&&Math.floor(g.clock*12)%2?.59:1);
 for(const e of FX)sprite(e.name,Math.min(2,e.t/e.max*3),e.x,e.y,e.scale,e.dir,clamp((1-e.t/e.max)*2));
 for(const e of sparks)rect(e.x,e.y,2,2,e.c);
 if(pose?.key==='power' && pose.t<.4&&!reduced){
  C.strokeStyle=mint;C.globalAlpha=1-pose.t/.4;C.lineWidth=3;C.beginPath();C.ellipse(320,233,pose.t*1160,pose.t*360,0,0,Math.PI*2);C.stroke();C.globalAlpha=1;
 }
}
function heart(x,y,on){
 const c=on?coral:'#425772';for(const [i,r]of [54,127,127,127,62,28,8].entries())for(let n=0;n<7;n++)if(r&(64>>n))rect(x+n*2,y+i*2,2,2,c);
 if(on)rect(x+2,y+2,4,2,'#ffc5a6');
}
const pad=n=>String(n).padStart(2,'0');
function timecode(sec){let v=Math.floor(sec+1e-7)%86400;return pad(Math.floor(v/3600))+':'+pad(Math.floor(v/60)%60)+':'+pad(v%60)}
const phone=matchMedia('(orientation: portrait)');
function setText(id,value){
 const e=$(id);
 if(e.textContent!==value)e.textContent=value;
}
function smallHud(clock){
 setText('phoneLife','♥'.repeat(g.life)+'♡'.repeat(4-g.life));
 setText('phoneScore',String(g.points).padStart(6,'0'));
 setText('phoneTime',clock);
 setText('phoneLeft',g.rush?T('endShort'):Math.max(0,Math.ceil(64-g.clock-1e-8))+' '+T('sec'));
 setText('phonePower',g.windows+' / 6');
 setText('phoneCells',g.windows===6?'▰▰▰▰▰▰':(g.charge%CELL)+' / '+CELL);
}
function hud(){
 rect(0,0,640,47,'#061221ee');rect(0,46,640,1,'#557186');rect(0,47,640,2,'#050d19');
 textAt('MIRA',17,13,10,white,'left');
 for(let i=0;i<4;i++)heart(17+i*20,22,i<g.life);
 textAt(T('points'),112,13,10,'#b3cddd','left');textAt(String(g.points).padStart(6,'0'),111,30,15,white,'left');
 const clock=timecode((g.rush?0:86336)+g.clock), critical=!g.rush&&g.clock>=54;
 if(phone.matches)smallHud(clock);
 bitmap(C,clock,250,10,3,3,critical?amber:white);
 textAt(g.rush?T('endShort'):T('before')+' '+Math.max(0,Math.ceil(64-g.clock-1e-8))+' '+T('sec'),320,38,9,critical?amber:mint);
 textAt(T('charge')+'  '+g.windows+'/6',439,13,10,white,'left');
 for(let i=0;i<6;i++){
  let q=clamp((g.charge-i*CELL)/CELL);
  rect(439+22*i,22,19,13,'#596675');rect(440+22*i,23,17,11,'#1a2e41');
  if(q>0){rect(440+22*i,23,17*q,11,q===1?amber:mint);rect(440+22*i,23,17*q,2,'#fff6d8')}
 }
 if(g.combo>=2){
   const m='×'+g.combo;textAt(m,320,91,24,amber);
   textAt(T('combo'),320,108,9,white);
 }
}
function drawFrame(t){
 C.imageSmoothingEnabled=false;
 C.save();C.fillStyle=ink;C.fillRect(0,0,640,360);
 if(shake>0&&!reduced)C.translate(rnd(Math.sin(t*313)*shake),rnd(Math.sin(t*527)*shake*.65));
 world(t);artists(t);
 if(burn>0&&!reduced){C.globalAlpha=burn*.26;rect(0,0,640,360,flash);C.globalAlpha=1}
 C.restore();hud();
 if(screen==='count'){
   rect(0,48,640,260,'#03112690');
   textAt(T('ready'),320,123,13,white);
   const n=Math.ceil(countdown/.55);bitmap(C,String(n),296,140,9,9,amber);
   textAt(T('startTip'),320,237,13,mint);
 }
}
