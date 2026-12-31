/* Pure comparison logic. The demo only supports one unambiguous gate per observation. */
(function (root) {
  'use strict';
  const labels = {in:'Entry only', out:'Exit only', shut:'Closed'};
  const states = {ok:'Consistent', bad:'Conflict', wait:'Unverified'};
  function seed(){
    return [
      ['Station road','in','in','Gate 1 is open for entry.'],
      ['Shuttle stop','out','out','गेट दो से बाहर जाएँ।'],
      ['North approach','shut',null,'Gate 3 is closed.'],
      ['Sangam approach','out','in','गेट चार से केवल निकास है।'],
      ['River walk','in','in','Use Gate 5 to enter.']
    ].map(([name,order,board,pa],i)=>({
      id:i+1,name,order,rev:1,
      sign: board ? {value:board,rev:1,time:'14:02',origin:'Sample sign'} : null,
      speech:{value:interpret(pa,i+1).value,rev:1,time:'14:03',text:pa,origin:'Sample transcript'}
    }));
  }
  function compare(gate,obs){
    if (!obs || !obs.value || obs.rev!==gate.rev) return 'wait';
    return gate.order===obs.value?'ok':'bad';
  }
  function status(gate){
    const marks=[gate.sign,gate.speech].map(x=>compare(gate,x));
    return marks.includes('bad')?'bad':marks.includes('wait')?'wait':'ok';
  }
  // An unreadable follow-up belongs in the log, but cannot resolve a conflict.
  function record(gate,key,observation){
    const state=compare(gate,observation);
    if (observation.rev===gate.rev && (state!=='wait'||compare(gate,gate[key])!=='bad')) {
      gate[key]=observation;
    }
    return state;
  }
  function update(gate,order){
    if(!labels[order]||order===gate.order) return false;
    gate.order=order; gate.rev++; return true;
  }

  // Tiny bilingual prototype classifier. Score nearest examples by character n-gram
  // cosine similarity. Reject uncertain, multi-gate or negated statements.
  const examples={
    in:['entry','entry only','enter here','enter through','use for entry','is open for entry',
      'visitors can enter','use to enter','way in','entry is permitted','अंदर जाएँ','अंदर आने के लिए','प्रवेश करें','से प्रवेश करें','से प्रवेश है','से केवल प्रवेश है','से भीतर जाएं','केवल प्रवेश','प्रवेश द्वार','से एंट्री करें'],
    out:['exit','exit only','leave here','exit through','use for exit','is open for exit','use to exit',
      'visitors can leave','way out','exit is permitted','outbound only','निकास','केवल निकास','से बाहर जाएँ','से बाहर जाएं','से केवल निकास है','से निकास है','बाहर निकलें','निकास द्वार','से बाहर निकलें'],
    shut:['closed','is closed','gate closed','is shut','closed for all','temporarily closed','is blocked','closed for everyone','बंद है','बन्द है','पूरी तरह बंद है','बंद','अस्थायी रूप से बंद है']
  };
  function grams(text){
    const s=' '+text+' ',f=new Map();
    for(let n=2;n<=4;n++) for(let i=0;i<=s.length-n;i++){
      const key=s.slice(i,i+n);
      f.set(key,(f.get(key)||0)+1);
    }
    const norm=Math.hypot(...f.values())||1;
    for(const [k,v] of f) f.set(k,v/norm);
    return f;
  }
  const training=Object.entries(examples).flatMap(([key,lines])=>lines.map(t=>[key,grams(t)]));
  const words=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
  const hindi=['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस'];
  function interpret(source,expected){
    const normalized=String(source).normalize('NFC').toLowerCase()
      .replace(/[०-९]/g,s=>String(s.charCodeAt(0)-2406)).replace(/पांच/g,'पाँच')
      .replace(/[^\p{L}\p{M}0-9]+/gu,' ').trim();
    const tokens=normalized.split(' ');
    const ids=[], keep=[];
    for(const w of tokens){
      const n=/^\d+$/.test(w)?Number(w):Math.max(words.indexOf(w),hindi.indexOf(w));
      if(n>=0) ids.push(n);
      else if(!['gate','गेट','द्वार','number','नंबर','no'].includes(w)) keep.push(w);
    }
    const reject=why=>({value:null,why});
    if(ids.length!==1||!/(?:^| )(?:gate|गेट|द्वार) /.test(normalized))
      return reject('Include one gate number. Check multi-gate announcements separately.');
    if(ids[0]!==Number(expected))return reject('This mentions Gate '+ids[0]+'. Check the selected gate.');
    if(/(?:^| )(?:no|not|never|cannot|don|नहीं|नही|मत|ना|न|मना|वर्जित|except|after|until|before|but|कल|बाद|पहले|तक|tomorrow|will)(?: |$)/.test(normalized))
      return reject('This phrase has a restriction or timing condition. Ask an officer to review it.');
    const phrase=keep.join(' ');
    const cues=[/\b(?:entry|enter|inbound|incoming)\b|प्रवेश|एंट्री|अंदर|भीतर/,/\b(?:exit|leave|outbound)\b|निकास|बाहर/,/\b(?:closed|shut|blocked)\b|बंद|बन्द/];
    if(cues.filter(x=>x.test(phrase)).length!==1) return reject('Please check the meaning. Use one clear action per gate.');
    const q=grams(phrase),scores={in:0,out:0,shut:0};
    for(const [k,f] of training){
      let dot=0;
      for(const [w,v] of f)dot+=v*(q.get(w)||0);
      scores[k]=Math.max(scores[k],dot);
    }
    const ranked=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]);
    if(scores[ranked[0]]<0.44||scores[ranked[0]]-scores[ranked[1]]<0.11||
      !cues[Object.keys(labels).indexOf(ranked[0])].test(phrase))
      return reject('No reliable match. Review the recording or enter a clearer transcript.');
    return {value:ranked[0],why:''};
  }
  const api={seed,labels,states,compare,status,update,interpret,record};
  if(typeof module!=='undefined')module.exports=api;else root.Disha=api;
})(globalThis);
