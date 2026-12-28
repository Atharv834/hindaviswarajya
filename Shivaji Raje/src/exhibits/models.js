import {builder} from './render';

const {sin,cos,PI}=Math, tau=2*PI;
const stone='957966', gold='edb766',wood='874527',ink='33262a',roof='ba542f';
// Illustrative volumes. The profiles distinguish types of terrain, not surveyed floor plans.
const profiles={
 raigad:[2.62,1.71,9,1.0,1], pratapgad:[2.95,1.1,7,.83,2],
 shivneri:[2.25,1.68,6,.91,3], sindhudurg:[2.8,1.95,11,.68,4],
 panhala:[2.83,1.72,8,.94,5], sinhagad:[2.58,1.39,7,.8,6],
 jinji:[2.45,1.54,7,.76,7], torna:[3.05,1,8,.76,8], rajgad:[2.61,1.66,9,.86,9], purandar:[2.7,1.41,8,.91,10]
};
export function build(name){
  const m=builder();
  const {face,box,drum,ring,rect,prism,connect,layer}=m;
  let seed=profiles[name]?.[4]||24;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function flag(x,y,z,h){
    drum(x,y,z,.028,h,'563120',8);
    drum(x,y+h,z,.061,.125,gold,8,.002);
    function edge(i,bottom){
      const f=i/22;
      const cut=f*.29;
      return [x+f*1.58,y+h-.07-.09*sin(f*5)+(bottom?-.76+cut:-cut),z+.1*sin(f*10),f];
    }
    for(let i=0;i<22;i++){
      const a=edge(i,0),b=edge(i+1,0),c=edge(i+1,1),d=edge(i,1);
      const mid=p=>[p[0],p[1]+.38-.29*p[3],p[2],p[3]];
      face([a,b,mid(c),mid(d)],'ff7816',1+.18*sin(i*.55));
      face([mid(d),mid(c),c,d],'fa590d',1+.2*sin(i*.55));
    }
  }
  function tower(x,z,r,h){
    // Battered round bastion with offset courses and a parapet.
    drum(x,-.28,z,r*1.23,h+.28,'53433d',16,r*.97);
    for(let row=0;row<7;row++){
      const angle=tau/16,y=-.22+row*(h+.22)/7;
      const r0=r*(1.24-.033*row),r1=r0-r*.033;
      const point=(a,R,Y)=>[x+R*cos(a),Y,z+R*sin(a)];
      for(let j=0;j<16;j++){
        const a=(j+.5*(row%2))*angle,b=a+angle*.977;
        const top=y+(h+.22)/7-.008;
        face([point(a,r0,y),point(b,r0,y),point(b,r1,top),point(a,r1,top)],stone,
          .79+.26*cos(a+.26)+.19*rand());
      }
    }
    drum(x,h,z,r*1.035,.045,'c3a07b',24);
    drum(x,h+.045,z,r*.89,.015,'665141',24);
    for(let j=0;j<16;j++){
      const a=tau*j/16;
      box(x+cos(a)*r*.91,h+.045,z+sin(a)*r*.91,.071,.09,r*.37,stone,a);
      if(j%2===0)box(x+cos(a)*r*.91,h+.13,z+sin(a)*r*.91,.076,.044,r*.29,stone,a);
    }
  }
  function gate(a,b,h){
    const dx=b[0]-a[0],dz=b[2]-a[2],rot=Math.atan2(dz,dx);
    const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
    function part(u,v,y,w,height,depth,c){
      box(x+u*cos(rot)+v*sin(rot),y,z+u*sin(rot)-v*cos(rot),w,height,depth,c,rot);
    }
    part(0,.08,-.15,.72,h+.28,.22,'826452');
    part(0,.195,-.07,.44,.34,.03,ink);
    for(let i=0;i<8;i++){
      const radius=Math.sqrt(1-(i/8)**2);
      part(0,.195,.27+i*.028,.44*radius,.03,.03,ink);
    }
    for(const side of [-1,1])part(side*.26,.21,0,.066,.49,.07,'ddb47b');
    part(0,.21,.51,.69,.047,.08,'d4a175');
    for(let j=0;j<23;j++){
      const t=j/22;
      part(-t*t*1.46,.23+.95*Math.sin(t*1.55),-.024-j*.071,.54,.095,.15,'b69777');
    }
  }
  function house(x,y,z,w,d,h,levels=1){
    box(x,y,z,w+.07,.09,d+.07,stone);
    for(let k=0;k<levels;k++){
      box(x,y+.09,z,w,h,d,'edbb80');
      for(const s of [-1,1])for(let i=-2;i<=2;i++){
        box(x+i*w*.18,y+.12,z+s*d*.502,w*.095,h*.78,.025,ink);
        box(x+i*w*.18-.09*w,y+.09,z+s*d*.53,.035,h,.05,wood);
      }
      box(x,y+h+.09,z,w+.2,.07,d+.19,ink);
      prism(rect(x,y+h+.16,z,w+.24,d+.22),rect(x,y+h+.39,z,w*.61,.05),roof);
      box(x,y+h+.39,z,w*.73,.044,.086,gold);
      y+=h+.25;w*=.76;d*=.78;
    }
  }
  function wall(a,b,h){
    const dx=b[0]-a[0],dz=b[2]-a[2],dist=Math.hypot(dx,dz),angle=Math.atan2(dz,dx);
    const along=(t,y,w,H,d,c,l)=>box(a[0]+t*dx,y,a[2]+t*dz,w,H,d,c,angle,l);
    along(.5,-.23,dist,h+.23,.21,stone);
    along(.5,h-.05,dist,.065,.27,'d8b184');
    const n=Math.ceil(dist/.21);
    for(let i=0;i<n;i++)along((i+.5)/n,h,.13,.125,.15,stone,.88+rand()*.2);
    for(let j=0;j<4;j++)for(let i=0;i<n;i++)
      along((i+.24+(j%2)*.45)/n,.02+j*h*.22,dist/n*.96,h*.205,.218,stone,.76+rand()*.36);
  }
  function fort(){
    const [wide,deep,count,height,variant]=profiles[name];
    const coast=name==='sindhudurg';
    const outline=ring(0,0,0,1,count).map(([x,y,z],i)=>{
      const radius=variant===9?(i%3===0?1.12:.68):.9+.16*rand();
      return [wide*x*radius,0,deep*z*radius+(variant===2 ? .38*sin(x*4):0)];
    });
    const rim=[];
    outline.forEach((p,i)=>{
      const q=outline[(i+1)%count];
      for(let j=0;j<9;j++){
        const f=j/9,k=1.13+rand()*.09;
        rim.push([k*(p[0]*(1-f)+q[0]*f),-.08,k*(p[2]*(1-f)+q[2]*f)]);
      }
    });
    face(rim,'b59b5d');
    let prev=rim;
    const cliffs=['614b44','715549','957756','7d6757','4e4140','51433f','8e7256'];
    for(let j=1;j<=(coast?2:10);j++){
      const next=rim.map(([x,,z],i)=>{
        const k=1+j*.021+rand()*.067+(j===4 ? .09:0);
        return [x*k,-.08-j*(coast ? .15:.26)-rand()*.16,z*k];
      });
      for(let i=0;i<rim.length;i++){
        const k=(i+1)%rim.length;
        const l=.84+.22*sin(tau*i/rim.length+1)-j*.035;
        const c=j===1?'9a9346':cliffs[Math.floor(rand()*7)];
        face([prev[i],prev[k],next[i]],c,l);
        face([prev[k],next[k],next[i]],c,l*(.7+rand()*.36));
      }
      prev=next;
    }
    if(coast){
      drum(0,-.77,0,3.54,.28,'236777',60);
      for(let k=0;k<90;k++){
        const a=rand()*tau,r=2.4+rand();
        box(cos(a)*r,-.488,sin(a)*r,.08+.23*rand(),.01,.018,'a0cfbf');
      }
    }else{
      face(prev,'382e2b');
      for(let i=0;i<62;i++){
        const [x,y,z]=rim[Math.floor(rand()*rim.length)];
        const r=.065+rand()*.13;
        drum(x,y-.13,z,r,r*(variant===2?2.5:1.4),i%2?'676530':'414e32',6,r*.25);
      }
    }
    layer(.06);
    outline.forEach((p,i)=>wall(p,outline[(i+1)%count],height*.54));
    layer(.2);
    outline.forEach(([x,,z],i)=>tower(x,z,i%3===0 ? .39:.31,height*(.72+.23*rand())));
    if(!coast)gate(outline[1],outline[2],height*.55);
    layer(.32);
    if(variant===1||variant===2){
      box(-.5,0,-.12,2,.35,1.28,stone);
      house(-1.47,.04,.39,.72,.5,.23);
      house(-.5,.35,-.12,1.52,.88,.42,variant===1?2:1);
      house(1,0,.06,.72,.56,.52);
    }else if(variant===8||variant===9||variant===10){
      const height=variant===9?1.13:.76;
      drum(0,0,0,.94,height,'897251',10,.67);
      tower(.08,-.16,.52,height+.25);
      house(.02,height+.31,-.16,.58,.56,.28);
      if(variant!==9)house(-1.44,.02,0,.84,.51,.35);
      if(variant===10)house(1.27,.02,-.08,.7,.55,.46,2);
    }else if(variant===5){
      for(let i=-1;i<=1;i++){
        box(i*1.1,0,0,.87,1.11,1.6,stone);
        prism(rect(i*1.1,1.11,0,1,1.73),rect(i*1.1,1.35,0,.5,1.3),'815f4c');
        box(i*1.1,0,.805,.32,.77,.02,ink);
      }
    }else if(variant===3){
      house(-.58,0,-.34,1.16,.72,.51,2);
      box(.75,.01,.08,.8,.15,.95,stone);box(.75,.17,.08,.67,.01,.8,'3c7779');
    }else if(variant===4){
      house(-.63,0,0,.97,.78,.32);house(.7,0,.2,.82,.62,.29);
      drum(-1.36,0,-.48,.2,1.04,'f4e1ac',12,.13);
    }else{
      for(let i=-1;i<=1;i++){
        const y=variant===7?1.12-Math.abs(i)*.55:.43;
        drum(i*1.19,0,-.2,.76,y,'8d734f',9,.47);
        house(i*1.19,y,-.2,.6,.49,.29);
      }
    }
    layer(.59);flag(variant===1?-.48:0,0,-.15,variant===1?2.97:2.56);
  }
  function ship(){
    for(let j=0;j<8;j++){
      const shape=k=>ring(0,-1.46+k*.136,0,1,32).map(([x,y,z])=>[x*(1.82+k*.13),y+.48*x**4,z*(.36+k*.082)]);
      prism(shape(j),shape(j+1),j===6?gold:j%2?'854025':'683322');
    }
    layer(.12);
    for(const x of [-1.03,1.01]){
      drum(x,-.42,0,.055,2.56,wood,10,.037);
      for(let j=0;j<10;j++){
        const pt=(t,v)=>[x-.87+1.72*t,1.84-v*(1.94-.52*t),.34*sin(PI*t)+.25*v];
        face([pt(j/10,0),pt((j+1)/10,0),pt((j+1)/10,1),pt(j/10,1)],'ffe7b3',.82+.16*sin(j*.42));
      }
    }
    // Planked deck, railing and standing rigging.
    for(let j=-7;j<=7;j++){
      const w=2.6*Math.sqrt(1-(j/8)**2);
      box(0,-.345,j*.108,w*2,.033,.102,j%2?'b8814e':'ce9358');
    }
    for(const s of [-1,1])for(let j=-10;j<=10;j++){
      const x=j*.22,z=s*.93*Math.sqrt(1-(x/2.84)**2),y=-.32+.46*(x/2.8)**4;
      box(x,y,z,.032,.17,.031,wood);
      box(x,y+.16,z,.25,.035,.045,gold,-s*x*.15);
    }
    for(const x of [-1.03,1.01])for(const s of [-1,1]){
      const end=Math.sign(x)*2.72;
      face([[x,2.1,0],[end,.08,s*.18],[end,.12,s*.18],[x,2.14,0]],ink);
      box(x,1.82,0,1.92,.045,.05,wood);
    }
    layer(.53);flag(-1.03,1.91,0,.97);
    for(let i=-4;i<=4;i++)for(let s of [-1,1])box(i*.47,-.74,s*.9*Math.sqrt(1-(i*.47/2.5)**2),.18,.14,.07,ink);
  }
  function shield(){
    const arc=(r,z)=>ring(0,0,0,r,56).map(([x,,y])=>[x,y,z]);
    const disc=(r,z,d,paint)=>prism(arc(r,z),arc(r,z+d),paint);
    disc(2.22,-.24,.26,gold);disc(2.12,.02,.07,ink);
    for(let j=0;j<10;j++)connect(arc(2.01-.19*j,.09+.057*j),arc(1.82-.19*j,.147+.057*j),j===1?gold:'634134');
    disc(.21,.58,.17,gold);
    for(let i=0;i<40;i++){
      const a=tau*i/40;
      const p=(r,t)=>[r*cos(t),r*sin(t),.71-.30*r];
      face([p(1.32,a),p(1.49,a-.066),p(1.69,a),p(1.49,a+.066)],gold);
      if(i%5===0)face([p(.16,a),p(.36,a-.22),p(.61,a),p(.36,a+.22)],gold);
    }
    layer(.34);
    for(let j=0;j<36;j++){
      const a=tau*j/36,x=2.055*cos(a),y=2.055*sin(a);
      box(x,y,.125,.071,.07,.07,gold);
      if(j%9===0){
        const boss=(r,z)=>arc(r,z).map(([X,Y,Z])=>[X+x*.44,Y+y*.44,Z]);
        prism(boss(.32,.27),boss(.28,.54),gold);
        prism(boss(.28,.54),boss(.13,.77),'e29939');
      }
    }
  }
  function papers(){
    for(let i=0;i<6;i++){
      layer(i*.07);
      box(0,-.52+i*.064,0,4.1,.057,3.9,i%2?'c89652':'ffe4aa',i*.038-.19);
    }
    layer(.45);
    for(let j=0;j<11;j++){
      for(let k=0;k<5;k++)box(-1.4+k*.58,-.132,-1.48+j*.21,.38+rand()*.17,.02,.034,'654331');
    }
    drum(1.16,-.13,1.22,.57,.13,'a1371b',8);
    drum(1.16,0,1.22,.44,.04,gold,8);
    drum(1.16,.04,1.22,.37,.04,'96361c',8);
    box(1.16,.08,1.2,.11,.035,.4,gold);
  }
  if(name==='ship')ship();
  else if(name==='shield')shield();
  else if(name==='papers')papers();
  else fort();
  return m.finish();
}
