import React, {useEffect, useRef, useState} from 'react';
import forts from './forts.json';

const initial = {angle:-.52, tilt:.63, zoom:1};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const side=181;

// Orthographic height-field renderer. For each screen column, walk from
// the camera into the scene and paint only the visible spans above the
// horizon. No GPU, ongoing animation loop or live terrain API required.
function render(canvas,data,index,{angle,tilt,zoom}) {
  const ctx=canvas.getContext('2d');
  const w=canvas.width, h=canvas.height;
  const frame=ctx.createImageData(w,h), out=new Uint32Array(frame.data.buffer);
  const cos=Math.cos(angle), sin=Math.sin(angle);
  const scale=w/268*zoom, depth=scale*Math.sin(tilt);
  const rise=scale*Math.cos(tilt)*6*8/(305.75*Math.cos(forts[index][3]*Math.PI/180));
  const base=index*side*side;
  const at=(x,y)=>data[(base+y*side+x)*4];
  const centre=h*.54+at(90,90)*rise*.5;
  const rgba=(r,g,b)=>0xff000000|(clamp(b,0,255)<<16)|(clamp(g,0,255)<<8)|clamp(r,0,255);
  const stone=rgba(99,80,57), bed=rgba(177,144,94);
  for(let col=0;col<w;col++){
    const u=(col-w/2)/scale;
    let horizon=h, edge=true;
    for(let v=128;v>=-128;v-=.35){
      const x=90+u*cos+v*sin, y=90-u*sin+v*cos;
      if(x<1||x>=179||y<1||y>=179)continue;
      const i=x|0,j=y|0, a=x-i,b=y-j;
      const z=(at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
      const py=clamp(Math.round(centre+v*depth-z*rise),0,h);
      if(edge){
        horizon=clamp(Math.round(centre+v*depth+12*zoom),0,h);
        const layer=Math.round(centre+v*depth);
        while(horizon>py)out[(--horizon)*w+col]=horizon>layer?stone:bed;
        edge=false;
      } else if(py<horizon){
        const light=clamp((at(i+1,j)-at(i-1,j)+at(i,j+1)-at(i,j-1))*1.6,-65,65);
        const tone=z<.5 ? rgba(36+v*.05,127+v*.07,149+v*.1)
          : z<55 ? rgba(176-z*1.6+light,187-z*.92+light,123-z*.53+light)
          : rgba(88+(z-55)*1.26+light,136+(z-55)*.55+light,94+(z-55)*.56+light);
        while(horizon>py)out[(--horizon)*w+col]=tone;
        if(!horizon)break;
      }
    }
  }
  ctx.putImageData(frame,0,0);
  const top=centre-at(90,90)*rise;
  ctx.translate(w/2,top);
  ctx.lineWidth=4;ctx.strokeStyle='#fff2ce';ctx.fillStyle='#ed661b';
  ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(0,-70);ctx.stroke();
  ctx.beginPath();ctx.moveTo(2,-70);ctx.lineTo(51,-60);ctx.lineTo(31,-54);ctx.lineTo(45,-47);ctx.lineTo(2,-43);ctx.fill();
  ctx.resetTransform();
}

export default function Terrain({mr,fortIndex}){
  const canvas=useRef(null), drag=useRef(null);
  const [index,pick]=useState(fortIndex??0), [view,set]=useState(initial);
  const [pixels,loaded]=useState(null),[failure,failed]=useState(false);
  const [slug,en,marathi,lat,lon]=forts[index];
  useEffect(()=>{
    let live=true;
    const img=new Image();
    img.src='images/fort-heights.webp';
    img.decode().then(()=>{
      if(!live)return;
      const source=document.createElement('canvas');
      source.width=side;source.height=side*forts.length;
      const ctx=source.getContext('2d');
      ctx.drawImage(img,0,0);
      loaded(ctx.getImageData(0,0,source.width,source.height).data);
    }).catch(()=>{if(live)failed(true)});
    return ()=>{live=false};
  },[]);
  useEffect(()=>{
    if(!pixels)return;
    const frame=requestAnimationFrame(()=>render(canvas.current,pixels,index,view));
    return ()=>cancelAnimationFrame(frame);
  },[pixels,view,index]);
  const change=(angle,tilt,zoom)=>set({angle,tilt:clamp(tilt,.32,1.2),zoom:clamp(zoom,1,2.6)});
  const adjust=(a=0,t=0,z=0)=>change(view.angle+a,view.tilt+t,view.zoom+z);
  const keys={ArrowLeft:[-.2],ArrowRight:[.2],ArrowUp:[0,.1],ArrowDown:[0,-.1],'+':[0,0,.25],'-':[0,0,-.25]};
  const hint=mr?'फिरवण्यासाठी ओढा किंवा बाणांची बटणे वापरा':'Drag to rotate and tilt, or use arrow keys';
  return <div className="terrain">
    {fortIndex==null&&<select aria-label={mr?'किल्ला निवडा':'Choose a fort'} value={index} onChange={e=>{pick(+e.target.value);set(initial)}}>
      {forts.map(([id,name,local],i)=><option key={id} value={i}>{mr?local:name}</option>)}
    </select>}
    <div className="coordinates">{lat.toFixed(3)}° N &nbsp; {lon.toFixed(3)}° E</div>
    {pixels ? <canvas ref={canvas} width="760" height="670" tabIndex={0}
      aria-label={(mr?marathi:en)+' · '+hint}
      onKeyDown={e=>{if(Object.hasOwn(keys,e.key)){e.preventDefault();adjust(...keys[e.key])}}}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,view}}}
      onLostPointerCapture={()=>{drag.current=null}}
      onPointerMove={e=>{
        const start=drag.current;
        if(start)change(start.view.angle+(e.clientX-start.x)*.012,start.view.tilt+(start.y-e.clientY)*.008,start.view.zoom);
      }}/> : <p role="status">{failure?(mr?'भूभाग उघडला नाही. २डी नकाशा वापरा.':'Terrain unavailable. Switch to the 2D map.'):(mr?'भूभाग उघडत आहे…':'Loading terrain…')}</p>}
    <div className="terrain-controls">
      <button aria-label={mr?'डावीकडे फिरवा':'Rotate left'} onClick={()=>adjust(-.35)}>↶</button>
      <button aria-label={mr?'उजवीकडे फिरवा':'Rotate right'} onClick={()=>adjust(.35)}>↷</button>
      <button aria-label={mr?'लहान करा':'Zoom out'} disabled={view.zoom<=1} onClick={()=>adjust(0,0,-.4)}>−</button>
      <button aria-label={mr?'मोठे करा':'Zoom in'} disabled={view.zoom>=2.6} onClick={()=>adjust(0,0,.4)}>+</button>
      <button onClick={()=>set(initial)}>{mr?'पूर्ववत':'Reset'}</button>
    </div>
    <small>{hint}</small>
    {fortIndex==null?<a href={'fort-'+slug+'.html'}>{mr?marathi+' किल्ला पहा':'Explore '+en} ↗︎</a>:<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen · NASA SRTM ↗︎</a>}
  </div>;
}
