'use strict';
const $=id=>document.getElementById(id);
const {seed,labels,states,compare,status:gateStatus,update,interpret}=Disha;
const paths={
  location:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0ZM15 10a3 3 0 11-6 0 3 3 0 016 0',
  history:'M3 5v6h6M3.5 11a9 9 0 113 8M12 7v5l4 2',
  scan:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4M3 15v4q0 2 2 2h4m6 0h4q2 0 2-2v-4M3 12h18',
  map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
  order:'M6 3h9l4 4v14H5V3Zm8 0v5h5M9 12h6M9 16h4',
  help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0ZM9 9a3 3 0 116 0c0 2-3 2-3 5m0 3v.1',
  plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'m6 6 12 12M6 18 18 6',
  center:'M20 12a8 8 0 11-16 0 8 8 0 0116 0ZM12 1v5M1 12h5m12 0h5M12 18v5m0-11v.01',
  download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
  sign:'M12 2v2M5 4h12l4 4-4 4H5V4Zm7 8v10',
  mic:'M9 6a3 3 0 016 0v6a3 3 0 01-6 0V6ZM5 11v1a7 7 0 0014 0v-1m-7 8v3m-4 0h8',
  speaker:'M3 7h6l10-4v15L9 14H3ZM9 7v7m-4 0 2 7h4l-2-7m13-6v5',
  ok:'M22 12a10 10 0 11-20 0 10 10 0 0120 0Zm-15 0 3.5 3.5 6.5-7',
  bad:'M10.4 4.2a1.8 1.8 0 013.2 0l8.2 14a1.8 1.8 0 01-1.6 2.7H3.8a1.8 1.8 0 01-1.6-2.7L10.4 4.2ZM12 9v5m0 3v.1',
  wait:'M22 12a10 10 0 11-20 0 10 10 0 0120 0ZM12 6v6l4 2',
  check:'m5 12 4.5 4.5L19 7',bang:'M12 5v9m0 4v.05',
  reset:'M3 5v6h6m-6 0a9 9 0 113 8',
  photo:'M3 4h18v16H3ZM3 17l6-6 4 4 3-3 5 5M16 8h.1'
};
function icon(key){return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
function safe(text){const node=document.createElement('span');node.textContent=text;return node.innerHTML}
const badge=(s,type='pill')=>'<span class="'+type+' '+s+'">'+icon(s)+states[s]+'</span>';
const dialog=document.querySelector('dialog');
let selected=4,gates,events,simTime,timer,listen;
function start(){
  selected=4; gates=seed();simTime=843;$('filter').value='all';
  events=[{time:'14:03',title:'Gate 4 · Sign conflicts with the route order',detail:'The sample sign says entry. The announcement and order specify exit only.',state:'bad'},
    {time:'14:02',title:'Gate 3 · Awaiting a sign check',detail:'The closure announcement matches the order. No sign has been checked.',state:'wait'},
    {time:'14:00',title:'Five sample gate orders loaded',detail:'Sector 12 simulation started. All times use the demo clock.'}];
}
function tick(){simTime=(simTime+1)%1440;return String(Math.floor(simTime/60)).padStart(2,'0')+':'+String(simTime%60).padStart(2,'0')}
function toast(msg){clearTimeout(timer);$('notice').textContent=msg;$('notice').hidden=false;timer=setTimeout(()=>$('notice').hidden=true,3400)}
function showModal(title,body){
  $('title').textContent=title;$('dialogBody').innerHTML=body;
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function stopVoice(){if(listen){listen.onend=null;listen.onresult=null;listen.onerror=null;listen.abort();listen=null}}
$('close').onclick=()=>dialog.close();dialog.onclose=stopVoice;
function obsLabel(g,key){const o=g[key];return !o?'No evidence':o.rev!==g.rev?'Needs recheck':!o.value?'Review needed':labels[o.value]}
function evidence(g,k){
  const o=g[k],isSign=k==='sign',title=isSign?'Signboard':'Announcement';
  const old=o&&o.rev!==g.rev;
  let line=isSign?(o?.value?'Gate '+g.id+' · '+labels[o.value]:'No sign verified'):(o?.text?'“'+safe(o.text)+'”':'No transcript');
  const detail=o?(old?'Earlier order · ':o.value?'':'Review needed · ')+o.origin+' · '+o.time:'Awaiting field check';
  return `<div class="evidence"><div class="fieldTitle"><h3>${icon(isSign?'sign':'speaker')}${title}</h3>${badge(compare(g,o),'kind')}</div>
    <div class="flex">${isSign&&o?.value?'<div id="thumbnail" class="preview"></div>':''}<div><p>${line}</p><small>${safe(detail)}</small></div></div></div>`;
}
function showGate(id,scroll=false){
  selected=id;const g=gates[id-1],s=gateStatus(g);
  $('counts').innerHTML=['bad','wait','ok'].map(k=>'<span class="'+k+'"><i></i>'+gates.filter(q=>gateStatus(q)===k).length+' '+states[k].toLowerCase()+'</span>').join('');
  $('pins').innerHTML=gates.map(q=>{
    const k=gateStatus(q);
    return `<button class="${k}" data-gate="${q.id}" aria-label="Gate ${q.id}, ${states[k]}" aria-pressed="${q.id===id}"><span class="pinlabel">Gate ${q.id}</span><span class="pinpoint">${icon(k==='ok'?'check':k==='bad'?'bang':'wait')}</span></button>`;
  }).join('');focusGate(id);
  const key=['sign','speech'].find(k=>compare(g,g[k])===s)||'sign';
  const title=key==='sign'?'sign':'announcement';
  const reason=s==='bad'?'The '+title+' says “'+labels[g[key].value]+'”. The route order says “'+labels[g.order]+'”.':
    s==='wait'?'Check the '+title+' against the current order. A fresh observation is needed.':'Both sources match the current route order.';
  $('inspector').innerHTML=`<div class="topline"><div><h2>Gate ${id}</h2><div class="sub">${g.name}</div></div>${badge(s)}</div>
    <div class="line"><div class="flex">${icon('order')}Route order · v${g.rev}</div><strong>${labels[g.order]}</strong></div>
    ${evidence(g,'sign')}${evidence(g,'speech')}
    <div class="explain ${s}">${icon(s)}<div>${reason}<br><button id="recheck">${s==='ok'?'Run another check':'Recheck '+title}</button></div></div>`;
  if($('thumbnail')){
    if(g.sign.preview){const img=document.createElement('img');img.src=g.sign.preview;img.alt='Uploaded sign';$('thumbnail').append(img)}
    else $('thumbnail').append(Placards.card(id,g.sign.value));
  }
  $('recheck').onclick=()=>check(id,key);renderRows();
  if(scroll)$('inspector').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function renderRows(){
  const list=gates.filter(g=>$('filter').value==='all'||gateStatus(g)===$('filter').value);
  $('rows').innerHTML=list.map(g=>`<tr data-gate="${g.id}" class="${g.id===selected?'selected':''}"><td><strong>Gate ${g.id}</strong></td><td>${labels[g.order]}</td><td>${obsLabel(g,'sign')}</td><td>${obsLabel(g,'speech')}</td><td>${badge(gateStatus(g))}</td><td><button class="link" aria-label="Review Gate ${g.id}">Review</button></td></tr>`).join('')||'<tr><td colspan="6">No gates match this status.</td></tr>';
  document.querySelector('.qty').textContent=list.length;
}
$('filter').onchange=renderRows;
for(const id of ['rows','pins'])$(id).onclick=e=>{const n=e.target.closest('[data-gate]');if(n)showGate(+n.dataset.gate,true)};
function page(log){
  $('log').hidden=!log;$('workspace').hidden=log;
  $('activity').classList.toggle('active',log);$('monitor').classList.toggle('active',!log);
  if(log)$('events').innerHTML=events.map(x=>`<article><time>${x.time}</time><div><strong>${safe(x.title)}</strong><div class="sub">${safe(x.detail)}</div></div>${x.state?badge(x.state):''}</article>`).join('');
}
$('activity').onclick=()=>page(true);$('monitor').onclick=()=>page(false);
function saveBlob(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}
$('export').onclick=()=>{
  const data={demo:true,clock:'simulated',events,gates:gates.map(g=>({...g,sign:g.sign&&{...g.sign,preview:undefined}}))};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  saveBlob(url,'DishaCheck-log.json');setTimeout(()=>URL.revokeObjectURL(url),2000);
};
function reset(){
  showModal('Reset the simulation?', '<p>This clears all changes in this tab and reloads the five sample gates.</p><div class="actions"><button id="cancel" class="btn">Cancel</button><button id="sure" class="btn primary">Reset demo</button></div>');
  $('cancel').onclick=()=>dialog.close();
  $('sure').onclick=()=>{start();dialog.close();page(false);showGate(4);toast('Sample gates restored')};
}
$('reset').onclick=reset;
$('guide').onclick=()=>{
  showModal('Try DishaCheck AI',`<ol class="tips">
  <li><strong>Review Gate 4.</strong> The order says exit only, but the sample sign invites visitors to enter.</li>
  <li>Choose <strong>Recheck sign</strong>, select the EXIT card and run the check. Review the result before recording it.</li>
  <li>Open <strong>Check instruction</strong> and try an English or Hindi announcement, such as “Gate four is closed”.</li>
  <li>Use <strong>Edit route order</strong> to change a gate rule. Earlier checks at that gate will need fresh evidence.</li></ol>
  <p class="sub">This is a simulation. The browser compares two-line English cards and short single-gate phrases with an order. Unclear readings need human review. No live feeds or public directions. Reloading resets this tab.</p>
  <div class="actions"><button class="btn" id="fromguide">Reset demo</button><button class="btn primary" id="tryit">Inspect Gate 4</button></div>`);
  $('fromguide').onclick=reset;$('tryit').onclick=()=>{dialog.close();page(false);showGate(4,true)};
};
const gateSelect=id=>'<label>Gate<select id="pick">'+gates.map(g=>'<option value="'+g.id+'" '+(g.id===id?'selected':'')+'>Gate '+g.id+' · '+g.name+'</option>').join('')+'</select></label>';
function order(id){
  const g=gates[id-1];
  showModal('Edit route order',gateSelect(id)+`<label>Permitted movement<select id="rule">${Object.entries(labels).map(([k,v])=>'<option value="'+k+'" '+(k===g.order?'selected':'')+'>'+v+'</option>').join('')}</select></label>
  <p class="sub">Changing this simulated order expires the two previous checks at Gate ${id}. Other gates keep their current evidence.</p>
  <button class="btn primary" disabled id="change">Apply order</button>`);
  $('pick').onchange=e=>order(+e.target.value);
  $('rule').onchange=e=>$('change').disabled=e.target.value===g.order;
  $('change').onclick=()=>{
    const prev=labels[g.order];if(!update(g,$('rule').value))return;
    events.unshift({time:tick(),title:'Gate '+id+' · Order updated to v'+g.rev,detail:prev+' changed to '+labels[g.order]+'. Both sources need a new check.',state:'wait'});
    dialog.close();showGate(id,true);toast('Gate '+id+' updated. Both checks are due.');
  };
}
$('orders').onclick=()=>order(selected);
$('new').onclick=()=>check(selected,'sign');
function check(id,key){
  stopVoice();
  const g=gates[id-1],isSign=key==='sign';
  let img=null,preview=null,result=null,origin=isSign?'Sample card':'Typed transcript';
  const example='Gate '+id+' is closed.';
  showModal('Check instruction',gateSelect(id)+`
    <div class="switch"><button id="signTab" class="${isSign?'on':''}">${icon('sign')}Signboard</button><button id="voiceTab" class="${!isSign?'on':''}">${icon('speaker')}Announcement</button></div>
    <div id="inputBox">${isSign?`
      <p class="sub">Select a sample or upload a tightly cropped, level English card with the same two-line layout.</p>
      <div class="samples" id="cards"></div>
      <label class="file">${icon('photo')}<span id="pickText">Upload a sign · JPG, PNG or WebP</span><input id="file" type="file" accept="image/png,image/jpeg,image/webp"></label>
      <button id="saveCard" hidden class="link">Download selected sample</button>`:`
      <label>Transcript<textarea id="phrase" maxlength="250" placeholder="${example}"></textarea></label>
      <div class="flex"><button class="link" id="sampleEn">English sample</button> <button class="link" id="sampleHi">Hindi sample</button></div>
      <div class="flex"><select aria-label="Speech language" id="language"><option value="en-IN">English (India)</option><option value="hi-IN">Hindi</option></select><button class="btn" id="listen">${icon('mic')}Dictate</button></div>
      <small id="speechInfo">Optional dictation uses your browser’s speech service, which may send audio to its provider. Use sample phrases only.</small>`}</div>
    <div id="result" hidden class="result" role="status"></div>
    <button class="btn primary" id="run" disabled>Check against ${labels[g.order].toLowerCase()} order</button>`);
  const run=$('run'),output=$('result'),box=$('inputBox'),initial=run.textContent;
  const clear=()=>{output.hidden=true;result=null;run.textContent=initial;run.disabled=isSign?!img:!$('phrase').value.trim()};
  $('pick').onchange=e=>check(+e.target.value,key);$('signTab').onclick=()=>check(id,'sign');$('voiceTab').onclick=()=>check(id,'speech');
  if(isSign){
    let serial=0;
    for(const [value,word] of Object.entries(Placards.names)){
      const b=document.createElement('button'),c=Placards.card(id,value);b.append(c);b.setAttribute('aria-label','Use '+word+' card');
      b.onclick=()=>{
        serial++;img=c;origin='Sample card';preview=null;$('file').value='';$('pickText').textContent='Upload a sign · JPG, PNG or WebP';
        for(const btn of $('cards').children)btn.classList.toggle('chosen',btn===b);
        $('saveCard').hidden=false;$('saveCard').onclick=()=>saveBlob(c.toDataURL(),'Gate-'+id+'-'+word+'.png');clear();
      };$('cards').append(b);
    }
    $('file').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      const ver=++serial;img=null;preview=null;clear();$('saveCard').hidden=true;
      for(const b of $('cards').children)b.classList.remove('chosen');
      if(file.size>8000000||!['image/png','image/jpeg','image/webp'].includes(file.type)){$('pickText').textContent='Choose a JPG, PNG or WebP under 8 MB.';return}
      const u=URL.createObjectURL(file);
      try{
        const photo=new Image();photo.src=u;await photo.decode();if(!box.isConnected||serial!==ver)return;
        const c=document.createElement('canvas');c.width=640;c.height=360;
        const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,640,360);ctx.drawImage(photo,0,0,640,360);
        img=c;preview=c.toDataURL('image/jpeg',.78);origin='Uploaded card';
        $('pickText').textContent='Change image';const thumb=new Image();thumb.src=preview;thumb.alt='Card preview';$('pickText').prepend(thumb);clear();
      }catch{if(box.isConnected&&serial===ver)$('pickText').textContent='Unreadable image. Choose another file.'}
      finally{URL.revokeObjectURL(u)}
    };
  }else{
    const p=$('phrase'),voiceBtn=$('listen'),note=$('speechInfo');
    p.oninput=()=>{origin='Typed transcript';clear()};
    $('sampleEn').onclick=()=>{p.value=example;origin='Sample transcript';clear()};
    $('sampleHi').onclick=()=>{p.value='गेट '+id+' से प्रवेश करें।';origin='Sample transcript';clear()};
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Recognition){voiceBtn.disabled=true;note.textContent='Voice input is unavailable here. Type a transcript or use a sample.'}
    voiceBtn.onclick=()=>{
      if(listen){stopVoice();voiceBtn.textContent='Dictate';clear();return}
      const rec=new Recognition();listen=rec;rec.lang=$('language').value;voiceBtn.textContent='Stop';run.disabled=true;
      rec.onresult=e=>{p.value=e.results[0][0].transcript.slice(0,250);origin='Browser dictation';clear()};
      rec.onerror=()=>note.textContent='Dictation unavailable. Type the instruction or try a sample.';
      rec.onend=()=>{listen=null;voiceBtn.textContent='Dictate';clear()};
      try{rec.start()}catch{rec.onend();note.textContent='Use the transcript box instead.'}
    };
  }
  run.onclick=()=>{
    stopVoice();
    if(!result){
      result=isSign?Placards.read(img,id):interpret($('phrase').value,id);
      const state=compare(g,{...result,rev:g.rev});
      output.className='result '+state;output.hidden=false;
      output.textContent=result.value?states[state]+' · Gate '+id+' reads “'+labels[result.value]+'”. The order says “'+labels[g.order]+'”. Confirm the reading before saving.':result.why;
      if(!result.value&&compare(g,g[key])==='bad')output.textContent+=' The existing conflict will stay open.';
      run.textContent=result.value?'Confirm and record':'Record as unverified';
      run.scrollIntoView({block:'nearest'});return;
    }
    const time=tick(),text=isSign?'':$('phrase').value.trim();
    const state=Disha.record(g,key,{value:result.value,time,origin,rev:g.rev,text,preview});
    events.unshift({time,title:'Gate '+id+' · '+(isSign?'Signboard':'Announcement')+' checked',detail:origin+' · '+(text?text+' · ':'')+(labels[result.value]||result.why)+' · Order v'+g.rev+' · '+labels[g.order],state});
    dialog.close();showGate(id,true);toast('Gate '+id+' · '+states[gateStatus(g)]);
  };
}
start();showGate(selected);

