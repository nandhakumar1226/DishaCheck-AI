// Illustrative geometry only. Locations and names are fictional.
(function(){
  const terrain=document.getElementById('terrain');
  let seed=519;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const lines=[
    'M-20 78 L267 114 Q324 123 363 89 L498 -18',
    'M-30 275 L135 254 Q170 249 188 228 L277 115 L311 -8',
    'M69 -10 L101 104 L146 252 L185 364 L146 527',
    'M-20 415 L193 365 L349 321 L510 275 L642 243 L830 174',
    'M358 90 L444 166 L508 275 L547 335 L620 466',
    'M-20 163 L194 194 L343 217 L452 167 L546 99 L705 57',
    'M-20 330 L164 308 L274 281 L427 258 L478 225',
    'M-10 493 L167 441 L359 388 L486 358 L557 340',
    'M191 -20 L157 96 L163 189 L217 300 L250 353 L286 407 L334 535',
    'M553 -8 Q533 105 575 169 L655 293 L818 358',
    'M428 29 L478 81 L540 101 L742 130',
    'M270 118 L330 212 L350 323 L378 408 L414 530',
    'M322 2 L399 60 L454 112 L547 210 L606 307 L708 480',
    'M399 198 L429 258 L472 326 L519 394 L553 534',
    'M-18 233 L70 216 L162 190 L196 107 L219 -15',
    'M2 38 L303 66 L368 16',
    'M71 267 L94 326 L102 391 L68 507',
    'M206 212 L265 248 L306 328 L326 398 L278 535'
  ];
  let buildings='',trees='',boats='';
  for(let i=0;i<185;i++){
    const x=rand()*690,y=rand()*525-14,w=7+rand()*29,h=5+rand()*13;
    buildings+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" transform="rotate('+(x>216?-15:8)+' '+x+' '+y+')" fill="'+['#d9e1de','#d3dedc','#e5e6e0','#d5dedb'][i%4]+'"/>';
  }
  const groves=[[40,128,43,18],[239,45,23,25],[284,182,20,32],[422,95,22,28],[602,172,28,45],[71,354,28,30],[192,408,33,14],[298,471,39,45],[461,358,45,25],[567,18,21,22],[530,236,22,19]];
  for(const [x,y,w,h] of groves){
    trees+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="#cfe4d1"/>';
    for(let n=0;n<20;n++){
      const tx=x+w*(rand()-.5)*1.95,ty=y+h*(rand()-.5)*1.9;
      trees+='<circle cx="'+tx+'" cy="'+ty+'" r="'+(rand()*5+3)+'" fill="'+(n%3?'#bedec4':'#b4d7bf')+'"/>';
    }
  }
  for(let n=0;n<54;n++){
    const x=rand()*450+373,y=rand()*520;
    boats+='<path d="M'+x+' '+y+'l'+(rand()*18+8)+' -8" stroke="white" opacity=".44" fill="none" stroke-width="2" stroke-linecap="round"/>';
  }
  const river='M674 -15 C640 98 702 138 646 216 C585 304 632 339 509 404 C444 439 430 475 421 518 L882 538 L878 -26Z';
  const path=(p,c,w)=>'<path d="'+p+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
  const draw=(ls,c,w)=>ls.map(p=>path(p,c,w)).join('');
  const bridge='M646 243 L842 174';
  terrain.innerHTML=`<svg preserveAspectRatio="none" viewBox="0 0 800 505" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><clipPath id="water"><path d="${river}"/></clipPath>
  <pattern id="block" width="116" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)">
  <rect width="116" height="90" fill="#e9ede9"/><path fill="none" stroke="#f9faf8" stroke-width="5" d="M0 0H116V90H0ZM68 0V90M0 48H68"/>
  <g fill="#dbe3e0"><rect x="9" y="6" rx="2" width="32" height="18"/><rect x="75" y="19" rx="1" width="31" height="56"/><rect x="11" y="54" rx="2" width="49" height="23"/></g>
  </pattern></defs><rect width="800" height="505" fill="url(#block)"/>${buildings}${trees}
  ${draw(lines,'#cedad7',8)}${draw(lines,'#fbfcfa',6)}
  ${draw(lines.slice(0,5),'#ccd5ce',16)}${draw(lines.slice(0,5),'#fffefa',13)}
  <path d="${river}" fill="#abcfe7" stroke="#efe9cc" stroke-width="16"/>
  <g clip-path="url(#water)">${boats}</g>
  ${path(bridge,'#9caead',16)}${path(bridge,'#fafbf5',12)}
  <path d="M98 104 L267 114 Q324 123 363 89 L444 166 L508 275 L351 321 L185 364 L146 252 Z" stroke="#378c80" fill="#87d2b9" stroke-dasharray="6 6" stroke-width="2.4" opacity=".36"/>
  <path d="M146 252 Q170 249 188 228 L277 115 L330 212 L350 323 L510 275 L642 243" fill="none" stroke="white" stroke-width="10" stroke-linejoin="round"/>
  <path d="M146 252 Q170 249 188 228 L277 115 L330 212 L350 323 L510 275 L642 243" fill="none" stroke="#409e90" opacity=".8" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 8"/>
  <g font-family="Arial,sans-serif" fill="#596f70" font-size="15" font-weight="500" text-anchor="middle" stroke="#f8fbf7" stroke-width="4" paint-order="stroke">
  <text x="135" y="62">Station Road</text><text x="520" y="77">North parking</text>
  <text x="113" y="302" transform="rotate(-8 113 302)">Shuttle stop</text>
  <text x="290" y="252" font-size="16" font-weight="bold" letter-spacing="3" fill="#548779">SECTOR 12</text>
  <text x="262" y="419" transform="rotate(-16 262 419)">Mela Road</text>
  <text x="694" y="315" font-style="italic" font-family="Georgia,serif" font-size="21" stroke="none" fill="#467f9e" transform="rotate(-42 694 315)">Ganga River</text>
  <text x="478" y="400" transform="rotate(-25 478 400)">River walk</text>
  <text x="725" y="190" transform="rotate(-19 725 190)" font-size="14">Pontoon bridge</text>
  </g></svg>`;
  const points=[[18,50],[33.8,23],[55.5,33],[63.5,54.5],[44,64.1]];
  const pins=document.getElementById('pins');
  let zoom=1,target=4;
  function refresh(){
    const [x,y]=points[target-1];
    const dx=Math.max(100*(1-zoom),Math.min(0,50-x*zoom));
    const dy=Math.max(100*(1-zoom),Math.min(0,50-y*zoom));
    terrain.style.transform='translate('+dx+'%,'+dy+'%) scale('+zoom+')';
    Array.from(pins.children).forEach((el,i)=>{
      const px=points[i][0]*zoom+dx,py=points[i][1]*zoom+dy;
      el.style.left=px+'%';el.style.top=py+'%';
      el.hidden=px<3||px>97||py<7||py>98;
    });
    document.getElementById('minus').disabled=zoom===1;
    document.getElementById('plus').disabled=zoom>=2;
  }
  for(const id of ['plus','minus','center'])document.getElementById(id).onclick=()=>{
    zoom=id==='center'?1:Math.max(1,Math.min(2,zoom+(id==='plus'?.5:-.5)));refresh();
  };
  window.focusGate=id=>{target=id;refresh()};
})();
