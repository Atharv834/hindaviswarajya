import React from 'react';

import forts from './forts.json';
const Terrain = React.lazy(()=>import('./Terrain'));


// Pixel bounds of the z9 Terrarium crop in scripts/terrain.cjs.
function project(lat, lon) {
  const x = 131072 * (lon+180)/360;
  const y = 65536 * (1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI);
  return {left: (x-91889)/983*100+'%', top: (y-58256)/1483*100+'%'};
}

export default function Atlas({lang, state}) {
  const [model,setModel]=React.useState(false);
  const mr = lang==='mr';
  return <aside className="fort-map" aria-label={mr?'किल्ल्यांचा नकाशा':'Fort locations'}>
    <div className="relief">
      <div className="map-switch">
        <button aria-pressed={!model} onClick={()=>setModel(false)}>{mr?'२डी नकाशा':'2D map'}</button>
        <button aria-pressed={model} onClick={()=>setModel(true)}>{mr?'३डी भूभाग':'3D terrain'}</button>
      </div>
      {model ? <React.Suspense fallback={<p role="status">{mr?'भूभाग उघडत आहे…':'Loading terrain…'}</p>}>
        <Terrain mr={mr}/>
      </React.Suspense> : <div className="relief-sheet">
        <img src="images/sahyadri-relief.webp" alt={mr?'पश्चिम महाराष्ट्राचा भूप्रदेश':'Western Maharashtra terrain and Konkan coastline'} width="710" height="1071"/>
        <span className="north" aria-hidden="true">{mr?'उ':'N'}</span>
        <span className="sea">{mr?'अरबी समुद्र':'Arabian Sea'}</span>
        <span className="scale">{mr?'५० किमी':'50 km'}</span>
        {forts.map(([slug,en,marathi,lat,lon,side],i)=>{
          const id='fort-'+slug;
          const select=()=>state.setFort(id);
          const clear=()=>state.setFort(null);
          return <a key={id} data-fort-id={id} href={id+'.html'}
            className={'map-pin '+side+(state.fort===id?' highlighted':'')}
            style={project(lat,lon)} onFocus={select} onBlur={clear}
            onMouseEnter={select} onMouseLeave={clear}>
            <span>{i+1}</span><b>{mr?marathi:en}</b>
          </a>;
        })}
      </div>}
      <div className="map-credit">
        <span>{model ? (mr?'उंची × ६':'Height × 6') : (mr?'किल्ला निवडा':'Select a fort')}</span>
        <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen · NASA SRTM ↗</a>
      </div>
    </div>
  </aside>;
}
