const {test}=require('node:test');
const assert=require('node:assert/strict');
const d=require('../engine.js');
test('initial evidence at five gates',()=>assert.deepEqual(d.seed().map(d.status),['ok','ok','wait','bad','ok']));
test('an inconclusive or outdated recheck cannot clear an active conflict',()=>{
  const g=d.seed()[3];
  for(const attempt of [{rev:1,value:null},{rev:0,value:'out'}]){
    assert.equal(d.record(g,'sign',attempt),'wait');
    assert.equal(d.status(g),'bad');
  }
  d.record(g,'sign',{rev:1,value:'out'});
  assert.equal(d.status(g),'ok');
  d.record(g,'sign',{rev:1,value:null});
  assert.equal(d.status(g),'wait');
});
test('current evidence only, conflict outranks missing data',()=>{
  const g=d.seed()[3];g.sign.value='out';assert.equal(d.status(g),'ok');
  d.update(g,'in');assert.equal(d.status(g),'wait');
  g.speech.rev=g.rev;assert.equal(d.status(g),'bad');
  assert.equal(d.update(g,'in'),false);assert.equal(g.rev,2);
});
test('bilingual single-gate observations',()=>{
  for(const [msg,id,want] of [
    ['गेट ४ से बाहर जाएँ',4,'out'],['Gate four is closed',4,'shut'],
    ['गेट पाँच से प्रवेश करें',5,'in'],['Only exit through Gate 2',2,'out'],
    ['Gate 4 is open for entry',4,'in'],['गेट ५ बंद है',5,'shut']])
    assert.equal(d.interpret(msg,id).value,want,msg);
});
test('do not auto-clear ambiguous or wrong-gate instructions',()=>{
 for(const msg of ['Gate 4 exit and entry','Do not enter Gate 4','Gate 1 entry','Gate 4 after noon exit only','Gate 4 exit Gate 5 entry','गेट चार से प्रवेश नहीं है','Gate 4','Entry','Gate 4 open','Gate 4 closed for entry'])
    assert.equal(d.interpret(msg,4).value,null,msg);
});
