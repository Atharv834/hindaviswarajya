// Build static Web Mercator relief from Mapzen Terrarium z9 RGB tiles.
// See https://github.com/tilezen/joerd/blob/master/docs/attribution.md
const sharp = require('sharp')
const size = 256 * 2**9
const x = lon => Math.round(size*(lon+180)/360)
const y = lat => Math.round(size*(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2)
const left=x(72.38), top=y(19.60), width=x(75.08)-left, height=y(15.72)-top
const tiles = new Map()
async function build(){
  for(let i=left>>8;i<=(left+width)>>8;i++)for(let j=top>>8;j<=(top+height)>>8;j++){
    const key=i+'-'+j
    const url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/'+i+'/'+j+'.png'
    const data = process.argv[2] ? process.argv[2]+'/'+key+'.png' : Buffer.from(await (await fetch(url)).arrayBuffer())
    tiles.set(key,await sharp(data).removeAlpha().raw().toBuffer())
  }
  const heights=new Float32Array(width*height)
  for(let n=0;n<heights.length;n++){
    const px=left+n%width,py=top+Math.floor(n/width)
    const tile=tiles.get((px>>8)+'-'+(py>>8)), offset=((py%256)*256+px%256)*3
    heights[n]=tile[offset]*256+tile[offset+1]+tile[offset+2]/256-32768
  }
  // Each 181 × 181 sample covers roughly 52 km around the fort.
  // One grey level = 8 metres. Sea level and bathymetry share zero.
  const forts=require('../src/forts.json')
  const patches=Buffer.alloc(181*181*forts.length)
  forts.forEach(([,,,lat,lon],i)=>{
    for(let j=0;j<181*181;j++){
      const px=x(lon)-left+j%181-90, py=y(lat)-top+Math.floor(j/181)-90
      if(px<0||py<0||px>=width||py>=height)throw Error('Outside terrain crop')
      patches[i*181*181+j]=heights[py*width+px]<=0?0:Math.min(255,Math.max(1,Math.round(heights[py*width+px]/8)))
    }
  })
  await sharp(patches,{raw:{width:181,height:181*forts.length,channels:1}})
    .webp({lossless:true}).toFile('public/images/fort-heights.webp')
  const pixels=Buffer.alloc(width*height*3)
  for(let n=0;n<heights.length;n++){
    const h=heights[n]
    const shade = step => ((heights[n+step]??h)-(heights[n-step]??h)+(heights[n+width*step]??h)-(heights[n-width*step]??h))/step
    const light = Math.tanh((shade(1)+shade(3)*.6)/360)
    const sea=Math.min(1,-h/120)
    const palette=h<=0?[137-44*sea,192-33*sea,193-26*sea]:h<400?[191-h*.18,194-h*.13,149-h*.1]:[119+(h-400)*.135,142+(h-400)*.076,109+(h-400)*.053]
    palette.forEach((c,i)=>pixels[n*3+i]=Math.min(255,Math.max(0,c+(h>0?light*73:0))))
  }
  console.log({left,top,width,height})
  await sharp(pixels,{raw:{width,height,channels:3}}).resize(710).webp({quality:80}).toFile('public/images/sahyadri-relief.webp')
}
build()
