// Orthographic software renderer. One depth buffer per viewer, reused on drag.
// World space is right-handed, +Y up. Colours are sRGB, light is fixed in world space.
const {cos,sin,min,max,round,floor,ceil}=Math;
export function renderer(canvas){
  const ctx=canvas.getContext('2d');
  let image,depth,rgba;
  return function draw(mesh,yaw,pitch,zoom,focus,phase,wind){
    const w=canvas.width,h=canvas.height;
    if(!image||image.width!==w||image.height!==h){
      image=ctx.createImageData(w,h);
      depth=new Float32Array(w*h);
      rgba=new Uint32Array(image.data.buffer);
    }
    depth.fill(-Infinity);rgba.fill(0);
    const unit=min(w/7.7,h/6.5)*zoom;
    const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
    const points=mesh.points,screen=mesh.screen;
    for(let i=0;i<points.length;i++){
      const [x0,y0,z0,stage,sail]=points[i];
      const lag=max(0,1-(phase-stage)*3.5);
      const x=x0-focus[0],z=z0-focus[2]+(sail ? .12*sail*sin(5*sail-wind):0);
      const y=y0-focus[1]+lag*lag*2.3;
      const d=z*ca+x*sa;
      screen[3*i]=w/2+(x*ca-z*sa)*unit;
      screen[3*i+1]=h/2-(y*cb-d*sb)*unit;
      screen[3*i+2]=d*cb+y*sb;
    }
    for(const [a,b,c,color,stage] of mesh.faces){
      if(stage>phase)continue;
      const x=screen[a],y=screen[a+1],z=screen[a+2];
      const ux=screen[b]-x,uy=screen[b+1]-y,uz=screen[b+2]-z;
      const vx=screen[c]-x,vy=screen[c+1]-y,vz=screen[c+2]-z;
      const det=ux*vy-uy*vx;
      if(Math.abs(det)<.025)continue;
      const left=max(0,ceil(x+min(0,ux,vx))),right=min(w-1,floor(x+max(0,ux,vx)));
      const top=max(0,ceil(y+min(0,uy,vy))),bottom=min(h-1,floor(y+max(0,uy,vy)));
      const du=vy/det,dv=-uy/det;
      for(let row=top;row<=bottom;row++){
        let u=(left-x)*du-(row-y)*vx/det,v=(left-x)*dv+(row-y)*ux/det;
        for(let col=left,k=row*w+left;col<=right;col++,k++,u+=du,v+=dv){
          if(u<-.00001||v<-.00001||u+v>1.00001)continue;
          const distance=z+uz*u+vz*v;
          if(distance<depth[k])continue;
          depth[k]=distance;rgba[k]=color;
        }
      }
    }
    ctx.putImageData(image,0,0);
  };
}

export function builder(){
  const points=[],faces=[];
  let stage=-1;
  const add=p=>points.push([p[0],p[1],p[2],stage,p[3]||0])-1;
  const rgb=(s,l)=> {
    const hex=parseInt(s,16);
    const channel=(shift)=>min(255,round((hex>>shift&255)*l));
    return 0xff000000|channel(16)|channel(8)<<8|channel(0)<<16;
  };
  function face(vertices,paint,light=1){
    const ids=vertices.map(add),color=rgb(paint,light);
    for(let k=2;k<ids.length;k++)faces.push([3*ids[0],3*ids[k-1],3*ids[k],color,stage]);
  }
  function connect(low,high,paint,shade=1,closed=true){
    for(let i=0;i<low.length-(closed?0:1);i++){
      const j=(i+1)%low.length;
      const dx=low[j][0]-low[i][0],dz=low[j][2]-low[i][2];
      const light=.78+.28*(dx+dz*.72)/(Math.hypot(dx,dz)||1);
      face([low[i],low[j],high[j],high[i]],paint,light*shade);
    }
  }
  function prism(low,high,paint,shade=1){
    connect(low,high,paint,shade);face(high,paint,shade*1.14);face(low,paint,shade*.52);
  }
  function rect(x,y,z,w,d,a=0){
    return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*cos(a)-j*d*sin(a))/2,y,z+(i*w*sin(a)+j*d*cos(a))/2]);
  }
  function box(x,y,z,w,h,d,paint,a=0,l=1){
    prism(rect(x,y,z,w,d,a),rect(x,y+h,z,w,d,a),paint,l);
  }
  function ring(x,y,z,r,n=24){
    return Array.from({length:n},(_,i)=>[x+r*cos(i*2*Math.PI/n),y,z+r*sin(i*2*Math.PI/n)]);
  }
  function drum(x,y,z,r,h,paint,n=24,top=r){
    prism(ring(x,y,z,r,n),ring(x,y+h,z,top,n),paint);
  }
  return {face,connect,prism,rect,box,ring,drum,layer:s=>stage=s,
    finish:()=>({points,faces,screen:new Float32Array(points.length*3)})};
}
