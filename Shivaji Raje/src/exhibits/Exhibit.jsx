import React,{useEffect,useRef,useState} from 'react';
import {build} from './models';
import {renderer} from './render';
import forts from '../forts.json';
import './exhibit.css';

const Terrain=React.lazy(()=>import('../Terrain'));
const entries={
 torna:['Torna','तोरणा','Turn the long ridge to see the limited space along the crest.','लांब डोंगरधार फिरवून माथ्यावरील अरुंद जागा पाहा.'],
 rajgad:['Rajgad','राजगड','View the central citadel from above to see the ridges stretching out around it.','बालेकिल्ल्याभोवती पसरलेल्या माच्या वरून पाहा.'],
 purandar:['Purandar','पुरंदर','Compare the high inner enclosure with the buildings on the lower slope.','वरचा बालेकिल्ला आणि खालच्या उतारावरील इमारती पाहा.'],
 raigad:['Raigad','रायगड','A royal court above the escarpment. Turn the ridge to see how the walls follow its edge.','कड्याच्या माथ्यावर राजदरबार. गड फिरवून काठावरची तटबंदी पाहा.'],
 shivneri:['Shivneri','शिवनेरी','Look down into the enclosure to find the water cistern beside the buildings.','वरून पाहिल्यावर इमारतींच्या बाजूला पाण्याचे टाके दिसते.'],
 pratapgad:['Pratapgad','प्रतापगड','A narrow crest leaves little room between the inner buildings and the bastions.','अरुंद डोंगरमाथ्यावर बुरूज आणि इमारतींमधील अंतर पाहा.'],
 sindhudurg:['Sindhudurg','सिंधुदुर्ग','A low island perimeter replaces the steep approaches of a hill fort.','डोंगरकिल्ल्याच्या उभ्या चढणीऐवजी बेटाभोवतीची तटबंदी पाहा.'],
 panhala:['Panhala','पन्हाळा','Look inside the walls for three granaries. Supplies mattered as much as defences during a siege.','तटाच्या आतली तीन धान्यकोठारे पाहा. वेढ्यात अन्नसाठा महत्त्वाचा होता.'],
 sinhagad:['Sinhagad','सिंहगड','Follow the ramparts around the rocky crest to see how each approach changes.','खडकाळ माथ्याभोवतीची तटबंदी आणि चढणीचे वेगवेगळे मार्ग पाहा.'],
 jinji:['Jinji','जिंजी','The southern campaign reached a landscape of separate fortified hills. Compare their heights.','दक्षिण मोहिमेतील जिंजीच्या स्वतंत्र टेकड्यांवरील तटबंदी पाहा.'],
 ship:['The coastal fleet','आरमार','Turn the vessel from bow to broadside to compare its hull and sails.','जहाज फिरवून त्याचा तळ आणि शिडे वेगवेगळ्या बाजूंनी पाहा.'],
 shield:['The shield','ढाल','Rotate the shield to see its curved face, metal rim and four raised bosses.','ढाल फिरवून तिचा वक्र पृष्ठभाग, धातूची कड आणि चार उंचवटे पाहा.'],
 papers:['The sealed letter','मुद्रांकित पत्र','Look closely at the eight-sided seal. The marks on this model are illustrative.','अष्टकोनी मुद्रा जवळून पाहा. या प्रतिकृतीवरील खुणा केवळ उदाहरणासाठी आहेत.']
};
const subjects={campaign:'jinji',commanders:'shield',letters:'papers',legacy:'ship',index:'raigad',galleries:'sindhudurg'};
const milestones={1630:'shivneri',1659:'pratapgad',1674:'raigad'};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const label=(mr,en,local)=>mr?local:en;

function ObjectView({name,mr,home}){
  const canvas=useRef(null),api=useRef(null);
  const [detail,setDetail]=useState(false);
  const t=(a,b)=>label(mr,a,b);
  useEffect(()=>{
    const el=canvas.current,scene=build(name),draw=renderer(el);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const flat=name==='papers', round=name==='shield', naval=name==='ship';
    const pitch=flat ? .91:round ? .16:naval ? .2:.39;
    const base={yaw:round?-.47:.49,pitch,zoom:1,x:0,y:flat?-.2:round?0:naval ? .53:.25,z:0};
    let pose={...base},target={...base},drag,frame,last=0,visible=false,progress=0,play=null;
    if(!reduced.matches){pose.yaw-=.46;pose.zoom=.91;}
    let dirty=true;
    function schedule(){
      dirty=true;
      if(visible&&!frame)frame=requestAnimationFrame(paint);
    }
    function paint(now){
      frame=0;
      if(!visible)return;
      const step=Math.min(.065,(now-last)/1000);last=now;
      const ease=reduced.matches||drag?1:1-Math.exp(-8*step);
      let moving=false;
      for(const key in pose){
        const delta=target[key]-pose[key];
        if(Math.abs(delta)>.0006){pose[key]+=delta*ease;moving=true;}
        else pose[key]=target[key];
      }
      const phase=play===null?1:clamp((now-play)/1950,0,1);
      if(phase===1)play=null;
      if(moving||dirty||phase<1||ease===1){
        draw(scene,pose.yaw+progress*.48,pose.pitch,pose.zoom,[pose.x,pose.y,pose.z],phase,pose.yaw+progress*6+phase*5);
      }
      dirty=phase<1;
      if(moving||dirty)frame=requestAnimationFrame(paint);
    }
    function action(key){
      if(key==='reset'||key==='build'){
        target={...base};setDetail(false);
        play=key==='build'&&!reduced.matches?performance.now():null;
      }else if(key==='detail'){
        play=null;setDetail(true);
        const [x,y,z]=flat?[1.16,0,1.22]:round?[.9,.05,.48]:naval?[0,.22,0]:[0,.47,0];
        target={yaw:flat||round?0:-.36,pitch:flat?1.24:round ? .2:naval ? .07:.86,zoom:flat?2.6:1.57,x,y,z};
      }else if(key==='+'||key==='-')target.zoom=clamp(target.zoom+(key==='+' ? .25:-.25),.7,2.65);
      else if(key==='ArrowLeft'||key==='ArrowRight')target.yaw+=key==='ArrowRight'?-.48:.48;
      else target.pitch=clamp(target.pitch+(key==='ArrowUp' ? .17:-.17),.025,1.45);
      schedule();
    }
    api.current=action;
    function scroll(){
      const rect=el.getBoundingClientRect();
      const next=reduced.matches?0:clamp(-rect.top/rect.height,0,1);
      if(next!==progress){progress=next;schedule();}
    }
    function resize(){
      const ratio=Math.min(devicePixelRatio,1.75,1120/el.clientWidth);
      el.width=Math.max(1,Math.round(el.clientWidth*ratio));
      el.height=Math.max(1,Math.round(el.clientHeight*ratio));scroll();schedule();
    }
    function press(e){
      if(!e.isPrimary||e.button!==0)return;
      el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,...pose};target={...pose};play=null;schedule();
    }
    function move(e){
      if(!drag||!e.isPrimary)return;
      target.yaw=drag.yaw-(e.clientX-drag.x)*.012;
      target.pitch=clamp(drag.pitch+(drag.y-e.clientY)*.008,.025,1.45);schedule();
    }
    function release(){drag=null}
    function keydown(e){
      if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','+','-','Home'].includes(e.key)){
        e.preventDefault();action(e.key==='Home'?'reset':e.key);
      }
    }
    function preference(){if(reduced.matches)play=null;scroll();schedule()}
    const events=[[el,'pointerdown',press],[el,'pointermove',move],[el,'lostpointercapture',release],[el,'keydown',keydown],[window,'scroll',scroll],[reduced,'change',preference]];
    events.forEach(([obj,k,fn])=>obj.addEventListener(k,fn));
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){scroll();schedule()}});
    const size=new ResizeObserver(resize);
    size.observe(el);observer.observe(el);resize();
    return ()=>{size.disconnect();observer.disconnect();cancelAnimationFrame(frame);events.forEach(([obj,k,fn])=>obj.removeEventListener(k,fn))};
  },[name]);
  const control=(key,title,glyph)=><button type="button" onClick={()=>api.current?.(key)} aria-label={title} title={title}>{glyph}</button>;
  return <div className="object-stage">
    <canvas tabIndex={0} ref={canvas} aria-label={entries[name][+mr]+t(' · Drag or use arrow keys to turn, + and − to zoom',' · फिरवण्यासाठी ओढा किंवा बाण वापरा. आकार बदलण्यासाठी + आणि − वापरा')}/>
    <div className="object-tools">
      {control('ArrowLeft',t('Rotate left','डावीकडे फिरवा'),'↶')}
      {control('ArrowRight',t('Rotate right','उजवीकडे फिरवा'),'↷')}
      {control('-',t('Zoom out','लहान करा'),'−')}
      {control('+',t('Zoom in','मोठे करा'),'+')}
      {control('reset',t('Reset view','पूर्ववत करा'),'⟲')}
      <button className="inspect" onClick={()=>api.current?.(detail?'reset':'detail')}>{detail?t('Overview','पूर्ण दृश्य'):t('Inspect','जवळून')}</button>
    </div>
    <div className="model-note">{home&&entries[name][+mr]+' · '}{t('Illustrative 3D model','संकल्पनात्मक ३डी प्रतिकृती')}</div>
    <button className="assemble"  onClick={()=>api.current?.('build')}>{t('↻ Replay assembly','↻ उभारणी पुन्हा पाहा')}</button>
  </div>;
}

export function Exhibit({slug,lang,portrait}){
  const mr=lang==='mr',home=slug==='index',atlas=slug==='galleries',time=slug==='timeline';
  const t=(a,b)=>label(mr,a,b);
  const [subject,select]=useState(time?'shivneri':subjects[slug]||slug.slice(5));
  const [terrain,setTerrain]=useState(false);
  const fortIndex=forts.findIndex(([id])=>id===subject);
  const [painting,toggle]=useState(false);
  const [en,local,about,desc]=entries[subject];
  const name=mr?local:en;
  const stage=<div className="exhibit-side">
    {home&&<button className="art-toggle" aria-pressed={painting} onClick={()=>toggle(!painting)}>{painting?t('View 3D fort','३डी किल्ला'):t('View portrait','महाराजांचे चित्र')}</button>}
    {home&&<div hidden={!painting} className="painting">{portrait}</div>}
    {terrain?<React.Suspense fallback={<p role="status">{t('Loading terrain…','भूभाग उघडत आहे…')}</p>}>
      <Terrain mr={mr} fortIndex={fortIndex}/>
    </React.Suspense>:!painting&&<ObjectView key={subject} name={subject} mr={mr} home={home}/>}
  </div>;
  if(home)return stage;
  return <section className={'exhibition subject-'+subject+(terrain?' show-terrain':'')} aria-label={t('Interactive exhibit','परस्परसंवादी दालन')}>
    <div className="exhibit-text">
      <p className="exhibit-kicker">{atlas?t('Fort atlas','दुर्गदालन'):time?t('Life in three places','तीन स्थळांचा जीवनपट'):t('Explore in 3D','३डी अनुभव')}</p>
      <h2 aria-live="polite">{name}</h2>
      <p>{terrain?t('Modern elevation data around the fort. Heights are exaggerated sixfold to reveal the relief.','किल्ल्याभोवतीचा आजचा भूभाग. चढउतार स्पष्ट दिसावेत म्हणून उंची सहापट दाखवली आहे.'):mr?desc:about}</p>
      {slug.startsWith('fort-')&&<div className="time-places">
        <button aria-pressed={!terrain} onClick={()=>setTerrain(false)}>{t('Fort model','किल्ला')}</button>
        <button aria-pressed={terrain} onClick={()=>setTerrain(true)}>{t('3D terrain','३डी भूभाग')}</button>
      </div>}
      {atlas&&<select value={subject} aria-label={t('Preview a fort','किल्ला निवडा')} onChange={e=>select(e.target.value)}>{forts.map(([id,a,b])=><option value={id} key={id}>{mr?b:a}</option>)}</select>}
      {time&&<div className="time-places">{Object.entries(milestones).map(([year,id])=><button key={id} aria-pressed={subject===id} aria-label={year+' '+entries[id][+mr]} onClick={()=>select(id)}>{year}</button>)}</div>}
      {(time||atlas)&&<a href={'fort-'+subject+'.html'}>{t('Visit '+en,local+' पहा')} ↗</a>}
    </div>{stage}
  </section>;
}

// Only mount the additional renderer while its native modal is open.
export function ModelLink({source,lang}){
  const id=source?.replace('curated/','');
  const name=({'maratha-navy':'ship','modi-letter':'papers','rajmudra':'papers'})[id]||id;
  const dialog=useRef(null);
  const [open,setOpen]=useState(false);
  const mr=lang==='mr';
  if(!Object.hasOwn(entries,name))return null;
  const title=entries[name][+mr];
  return <>
    <button className="model-link" aria-haspopup="dialog" onClick={()=>{setOpen(true);dialog.current.showModal()}}>
      <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.6" fill="none"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg>
      {mr?'३डी प्रतिकृती पहा':'Explore in 3D'}
    </button>
    <dialog className={'study subject-'+name} ref={dialog} aria-label={title} onClose={()=>setOpen(false)}>
      <div className="study-header"><strong>{title}</strong><button onClick={()=>dialog.current.close()}>{mr?'बंद करा':'Close'} ×</button></div>
      {open&&<ObjectView name={name} mr={mr}/>}
      <p>{entries[name][2+Number(mr)]}</p>
    </dialog>
  </>;
}
