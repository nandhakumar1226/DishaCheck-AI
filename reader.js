// Nearest-neighbour reading of tightly cropped two-line demo placards.
// Reference masks are generated locally so the demo needs no model download.
(function(){
  'use strict';
  const names={in:'ENTRY',out:'EXIT',shut:'CLOSED'};
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function card(id,value){
    const c=canvas(840,480),ctx=c.getContext('2d');
    ctx.fillStyle='#104c47';ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 144px Arial, sans-serif';ctx.fillText('GATE '+id,420,146);
    ctx.font='bold 154px Arial, sans-serif';ctx.fillText(names[value],420,352);
    return c;
  }
  // Normalize the bounding box to a 60 x 18 occupancy grid.
  function vector(mask,w,top,bottom){
    let x0=w,x1=-1,y0=bottom,y1=top;
    for(let y=top;y<bottom;y++)for(let x=0;x<w;x++)if(mask[y*w+x]){
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
    }
    if(x1-x0<14||y1-y0<7)return null;
    const v=new Float32Array(1080);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(mask[y*w+x])
      v[Math.floor((y-y0)*18/(1+y1-y0))*60+Math.floor((x-x0)*60/(1+x1-x0))]++;
    const norm=Math.hypot(...v)||1;
    return v.map(n=>n/norm);
  }
  function maskOf(c){
    const w=c.width,h=c.height,p=c.getContext('2d').getImageData(0,0,w,h).data;
    const mono=new Uint8Array(w*h);
    let low=255,high=0,edge=0,count=0;
    for(let i=0;i<mono.length;i++){
      const m=mono[i]=(p[4*i]*3+p[4*i+1]*6+p[4*i+2])/10;
      low=Math.min(low,m);high=Math.max(high,m);
      if(i<w*3||i>mono.length-w*3){edge+=m;count++}
    }
    if(high-low<68)return null;
    const threshold=(high+low)/2,light=edge/count>threshold;
    return mono.map(v=>Number(light?v<threshold:v>=threshold));
  }
  let learned;
  function fit(){
    const dict={};
    for(const label of ['GATE 1','GATE 2','GATE 3','GATE 4','GATE 5',...Object.values(names)]){
      const rows=dict[label]=[];
      for(const font of ['Arial','Verdana','sans-serif','monospace','Georgia','system-ui'])for(const weight of [500,700,900]){
        const c=canvas(490,106),ctx=c.getContext('2d');
        ctx.fillStyle='white';ctx.fillRect(0,0,490,106);
        ctx.font=weight+' 80px '+font;ctx.textAlign='center';ctx.fillStyle='black';
        ctx.fillText(label,245,82,480);
        const v=vector(maskOf(c),490,0,106);if(v)rows.push(v);
      }
    }
    return dict;
  }
  function predict(q,gate){
    if(!q)return null;
    learned??=fit();
    const scored=[];
    for(const [label,refs] of Object.entries(learned)){
      if(label.startsWith('GATE')!==gate)continue;
      const sim=refs.map(r=>r.reduce((sum,x,i)=>sum+x*q[i],0)).sort((a,b)=>b-a);
      scored.push([label,0.75*sim[0]+0.25*sim[1]]);
    }
    scored.sort((a,b)=>b[1]-a[1]);
    return scored[0][1]>(gate?.82:.77)&&scored[0][1]-scored[1][1]>(gate?.009:.045)?scored[0][0]:null;
  }
  function read(img,expected){
    const fail={value:null,why:'Could not confirm the two lines. Crop the sign closely or try a sample card.'};
    const w=640,h=360,c=canvas(w,h),ctx=c.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
    const mask=maskOf(c);if(!mask)return fail;
    let ink=0,rows=[];
    for(let y=0;y<h;y++){
      let n=0;for(let x=0;x<w;x++)n+=mask[y*w+x];
      ink+=n;rows.push(n);
    }
    if(ink<w*h*.035||ink>w*h*.61)return fail;
    let cut=Math.floor(h/2),score=Infinity;
    for(let y=Math.floor(.34*h);y<h*.66;y++){
      const v=rows[y]+rows[y-1]+rows[y+1]+Math.abs(y-h/2)*.04;
      if(v<score){score=v;cut=y;}
    }
    if(score>25)return fail;
    const g=predict(vector(mask,w,0,cut),true),action=predict(vector(mask,w,cut,h),false);
    if(!g||!action)return fail;
    if(g!=='GATE '+expected)return {value:null,why:'Card reads '+g+'. Check the selected gate.'};
    return {value:Object.keys(names).find(k=>names[k]===action),why:''};
  }
  window.Placards={read,card,names};
})();
