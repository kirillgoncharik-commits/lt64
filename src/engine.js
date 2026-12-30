// All times are in seconds of active play. Renderer and audio are observers.
const GAME_ID="last-tram-64-midnight", VERSION="0.1.0", CELL=20, LIMIT=64;
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(n,hi));
function randomStream(seed) {
  let v=seed>>>0||9;
  return ()=>{ v^=v<<13; v^=v>>>17; v^=v<<5; return (v>>>0)/4294967296; };
}
const TYPES = {
  runner:{body:1, range:71}, reach:{body:1,range:103}, heavy:{body:2,range:82}
};
class Shift {
  constructor(mode="night",seed=1,notify=()=>{}){
    Object.assign(this,{mode,seed,notify,clock:0,foes:[],life:4,combo:0,maxCombo:0,charge:0,points:0,
      hits:0,perfect:0,kills:0,misses:0,pulses:0,face:-1,lock:0,protection:0,state:"combat",
      next:2.15,prev:0,chain:0,index:0,prevt:"",rng:randomStream(seed)});
    this.plan();
  }
  get windows(){return Math.floor(this.charge/CELL)}
  get rush(){return this.mode==="endless"}
  get pressure(){return clamp(this.clock/64)}
  plan(){
    while(this.next<this.clock+2.4 && (this.rush||this.next<=63.9)){
      const at=this.next, r=clamp(at/64), id=this.index++, roll=this.rng();
      let kind="runner";
      if(at>=11 && (id===6||roll<.24))kind="reach";
      if(at>=19 && this.prevt!=="heavy" && (this.prevt!=="none" && (roll>.79||this.prevt==="reach"&&roll>.69||at>=19&&at<20.25)))kind="heavy";
      let side=id<4?[-1,1,-1,1][id]:this.chain>=2?-this.prev:(this.rng()<.49?1:-1);
      const lastSame=this.foes.find(f=>f.side===side && at-f.at<.78);
      if(lastSame)side=-side;
      this.chain=side===this.prev?this.chain+1:1;this.prev=side;this.prevt=kind;
      const wind=(id<2?1.00:id<4?.85:.74-.29*r)-(kind==="reach"?.065:0)+(kind==="heavy"?.15:0);
      const travel=kind==="reach"?.81:kind==="heavy"?1.34:1.13;
      this.foes.push({id,kind,side,at,start:at-wind-travel,wind,travel,hp:TYPES[kind].body,
        ready:at-wind,perfectAt:at-(id<3?.35:.235-.062*r),last:-10,range:TYPES[kind].range});
      const spice=this.rng();
      let gap=id<2?1.78:id<5?1.4:at<18?1.10:at<32?.88:at<46?.72:at<53?.64:.51;
      if(this.rush && at>64)gap=Math.max(.39,.51-(at-64)/610);
      this.next+=gap*(.89+spice*.22)+(kind==="heavy"?.29:0)+(id%12===11?.36:0);
    }
  }
  visible(f){return this.clock>=f.start}
  distance(f){
    const t=this.clock;
    if(t<f.ready)return f.range+22+(390-f.range-22)*clamp((f.ready-t)/f.travel);
    return f.range+22*clamp((f.at-t)/f.wind)+Math.max(0,1-(t-f.last)/.24)*19;
  }
  target(side){
    const t=this.clock;
    return this.foes.find(f=>f.side===side && t>=f.ready && t>=f.last+.115);
  }
  precise(f){return this.clock>=f.perfectAt}
  act(side){
    if(this.state!=="combat"||this.clock<this.lock)return false;
    const t=this.clock;
    if(!side){
      if(this.windows<1){this.notify("empty",{});return false}
      const blown=this.foes.filter(f=>this.visible(f)&&this.distance(f)<365);
      this.charge-=CELL; this.lock=t+.21;this.pulses++;
      this.foes=this.foes.filter(f=>!blown.includes(f));
      this.kills+=blown.length;this.points+=blown.length*35;
      this.notify("pulse",{blown});return true;
    }
    this.face=side;
    const f=this.target(side);
    if(!f){this.combo=0;this.lock=t+.28;this.misses++;this.notify("miss",{side});return false}
    const perfect=this.precise(f), old=this.windows, dist=this.distance(f);
    this.lock=t+.122;this.hits++;this.combo++;this.maxCombo=Math.max(this.maxCombo,this.combo);
    this.charge=Math.min(CELL*6,this.charge+(perfect?2:1));if(perfect)this.perfect++;
    this.points+=(perfect?160:100)+Math.min(20,this.combo-1)*8;
    f.hp--; f.last=t;
    if(f.hp===0){this.kills++;this.foes.splice(this.foes.indexOf(f),1)}
    else {
      // A late first strike on armor must still leave a readable second beat.
      f.at=Math.max(f.at,t+.38); f.perfectAt=f.at-.18;
    }
    this.notify("strike",{f,dist,side,perfect,lamp:this.windows>old});
    return true;
  }
  advance(seconds){
    if(this.state!=="combat"||seconds<=0)return;
    const end=this.rush?this.clock+seconds:Math.min(LIMIT,this.clock+seconds);
    while(this.clock+1e-9<end && this.state==="combat"){
      this.clock=Math.min(end,this.clock+1/60);
      this.plan();
      for(const f of [...this.foes]){
        if(f.at>this.clock||this.state!=="combat") continue;
        this.foes.splice(this.foes.indexOf(f),1);
        const hurt=this.clock>=this.protection;
        if(hurt){
          this.face=f.side;this.combo=0;this.life--;this.lock=this.clock+.19;this.protection=this.clock+.72;
        }
        this.notify(hurt?"damage":"parry",{f,side:f.side});
        if(!this.life)this.finish("loss");
      }
      if(!this.rush&&this.clock>=LIMIT-1e-9&&this.state==="combat"){
        this.clock=LIMIT;
        this.points+=this.windows*400+this.life*250;
        this.finish(this.windows===6?"city":"tram");
      }
    }
  }
  finish(outcome){
    if(this.state!=="combat")return;
    this.state=outcome;this.foes=[];this.notify("finish",{outcome});
  }
}
function storeRecord(profile,g){
  const k=g.mode;
  const best=profile[k]||0;
  profile[k]=Math.max(best,g.points);
  if(g.state==="tram"||g.state==="city")profile.unlocked=true;
  return g.points>best;
}
if(typeof module!=="undefined" && module.exports)module.exports={Shift,storeRecord,Atlas:typeof Atlas==="undefined"?null:Atlas};
