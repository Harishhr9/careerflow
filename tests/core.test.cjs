const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js');
const today='2027-01-01';
const record=(overrides={})=>({id:'a',kind:'employment',company:'Example Firm',role:'Technology lead',reference:'REQ-001',status:'Lead',location:'Remote',nextAction:'Review role',due:today,submissionEvidence:'',engagementEvidence:'',notes:'Fictional',updatedAt:today,...overrides});
test('fictional demo has separate dashboard metrics',()=>assert.deepEqual(C.stats(C.sampleRecords(today),today),{total:8,employmentVerified:3,interviews:1,consultingProposals:2,consultingConfirmed:1,due:3}));
test('lead and draft are not submissions',()=>assert.equal(C.stats([record()],today).employmentVerified,0));
test('verified employment status requires evidence',()=>assert.throws(()=>C.validateRecord(record({status:'Application verified'})),/verified application evidence/));
test('interview and offer require evidence',()=>{for(const status of ['Interview','Offer'])assert.throws(()=>C.validateRecord(record({status})),/verified application evidence/);});
test('consulting proposal cannot inflate employment count',()=>{const r=C.validateRecord(record({kind:'consulting',status:'Proposal sent',submissionEvidence:'Demo receipt'}));assert.equal(C.stats([r],today).employmentVerified,0);assert.equal(C.stats([r],today).consultingProposals,1);assert.equal(C.stats([r],today).consultingConfirmed,0);});
test('confirmed engagement requires confirmation evidence',()=>assert.throws(()=>C.validateRecord(record({kind:'consulting',status:'Engagement confirmed',submissionEvidence:'Demo proposal'})),/confirmation evidence/));
test('direct confirmed consulting invitation need not have prior proposal',()=>{const r=C.validateRecord(record({kind:'consulting',status:'Engagement confirmed',engagementEvidence:'Demo client confirmation'}));assert.deepEqual([C.stats([r]).consultingProposals,C.stats([r]).consultingConfirmed],[0,1]);});
test('deduplicate by normalized organization and reference, across types',()=>assert.throws(()=>C.upsert([record()],record({id:'b',company:' Example   Firm ',reference:'req-001',kind:'consulting'})),/already exists/));
test('edit by ID without counting twice',()=>{const a=C.upsert([record()],record({status:'Application verified',submissionEvidence:'Demo receipt'}));assert.equal(a.length,1);assert.equal(C.stats(a).employmentVerified,1);});
test('duplicate IDs in import rejected',()=>assert.throws(()=>C.validateRecords([record(),record({company:'Other',reference:'b'})]),/Duplicate opportunity ID/));
test('due classifications and date validation boundaries',()=>{assert.equal(C.dueState(record({due:'2026-12-31'}),today),'overdue');assert.equal(C.dueState(record(),today),'today');assert.equal(C.dueState(record({due:'2027-01-02'}),today),'upcoming');assert.equal(C.dueState(record({status:'Closed'}),today),'none');assert.equal(C.validDate('2026-02-29'),false);assert.equal(C.validDate('2028-02-29'),true);assert.equal(C.offsetDate(today,-1),'2026-12-31');});
test('follow-up date needs actionable next step',()=>assert.throws(()=>C.validateRecord(record({nextAction:''})),/next action/));
test('closed employment retains historic application evidence',()=>{const r=C.validateRecord(record({status:'Closed',submissionEvidence:'Demo receipt'}));assert.equal(C.stats([r],today).employmentVerified,1);assert.equal(C.stats([r],today).due,0);});
test('search/status/type/due filters combine; due order first',()=>{const s=C.sampleRecords(today);assert.equal(C.filtered(s,{kind:'consulting',status:'Proposal sent',search:'advisor',due:'due'},today).length,1);assert.equal(C.filtered(s,{due:'due'},today)[0].company,'Northstar Digital');});
test('backup roundtrip, unsupported schema, malformed JSON, duplicate entries',()=>{const s=C.sampleRecords(today);assert.deepEqual(C.decode(C.encode(s)),s);assert.throws(()=>C.decode('not json'),/not valid JSON/);assert.throws(()=>C.decode('{"version":2,"records":[]}'),/Unsupported/);assert.throws(()=>C.decode(JSON.stringify({version:1,records:[record(),record({id:'b'})]})),/Duplicate organization/);});
test('status kind mismatch and evidence mismatch rejected',()=>{assert.throws(()=>C.validateRecord(record({status:'Proposal sent'})),/not valid/);assert.throws(()=>C.validateRecord(record({submissionEvidence:'Demo receipt'})),/lead\/draft status/);assert.throws(()=>C.validateRecord(record({engagementEvidence:'Demo'})),/belongs to consulting/);});
test('HTML-like text stays literal in model',()=>{const r=record({company:'<img src=x onerror=alert(1)>'});assert.equal(C.decode(C.encode([r]))[0].company,r.company);});
test('one hundred deterministic mixed-record randomized cases',()=>{
 let state=143243;const random=()=>{state=(1664525*state+1013904223)>>>0;return state/2**32;};
 for(let n=0;n<100;n++){
  const count=1+Math.floor(random()*30), rows=[];
  let expected={total:count,employmentVerified:0,interviews:0,consultingProposals:0,consultingConfirmed:0,due:0};
  for(let i=0;i<count;i++){
   const kind=random()<.5?'employment':'consulting', statuses=C.STATUSES[kind],status=statuses[Math.floor(random()*statuses.length)],offset=Math.floor(random()*7)-3;
   let submissionEvidence='',engagementEvidence='';
   if(kind==='employment' && ['Application verified','Interview','Offer'].includes(status)){submissionEvidence='Demo receipt';expected.employmentVerified++;if(status!=='Application verified')expected.interviews++;}
   if(kind==='consulting'&&status==='Proposal sent'){submissionEvidence='Demo proposal';expected.consultingProposals++;}
   if(kind==='consulting'&&['Engagement confirmed','Delivered'].includes(status)){engagementEvidence='Demo confirmation';expected.consultingConfirmed++;}
   if(!['Closed','Delivered'].includes(status)&&offset<=0)expected.due++;
   rows.push(record({id:String(i),reference:'R-'+i,kind,status,submissionEvidence,engagementEvidence,due:C.offsetDate(today,offset)}));
  }
  const valid=C.decode(C.encode(rows));assert.deepEqual(C.stats(valid,today),expected);
  assert.equal(C.filtered(valid,{due:'due'},today).length,expected.due);
 }
});

test('dashboard membership reconciles by ID after editing and restoring a backup',()=>{
 const original=C.sampleRecords(today);
 function check(records,expected){
  for(const [key,ids] of Object.entries(expected)){
   assert.deepEqual(C.contributors(records,key).map(r=>r.id).sort(),ids,key);
   assert.equal(C.stats(records,today)[key],ids.length,key);
  }
 }
 const expected={employmentVerified:['1','2','8'],interviews:['2'],consultingProposals:['5','6'],consultingConfirmed:['6']};
 check(original,expected);
 const changed=C.upsert(original,{...original[1],status:'Closed'});
 check(changed,{...expected,interviews:[]});
 const direct=C.upsert(changed,{...original[5],submissionEvidence:''});
 check(direct,{...expected,interviews:[],consultingProposals:['5']});
 check(C.decode(C.encode(original)),expected);
});
