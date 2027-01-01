(function(){
'use strict';
const C=window.CareerFlow, $=id=>document.getElementById(id);
const key='careerflow-v1-records';
const statusClass=s=>['Application verified','Proposal sent','Engagement confirmed','Delivered'].includes(s)?'verified':['Interview','Offer'].includes(s)?'active':s==='Closed'?'closed':'';
const today=()=>C.dayString();
let records=C.sampleRecords(today()), editing=null, lastFocus=null, timer=null;
try {
  const raw=localStorage.getItem(key);
  if(raw) records=C.decode(raw);
  $('storageState').textContent='Local workspace';
}catch(err){$('storageState').textContent='Local storage unavailable or invalid; using demo in memory.';}
const form=$('editorForm'), dialog=$('editor');
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function toast(message){const el=$('toast');el.textContent=message;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,4500);}
function save(next,message){
  records=next;
  try{localStorage.setItem(key,C.encode(next));$('storageState').textContent='Saved on this browser';toast(message);}
  catch{ $('storageState').textContent='In-memory only; export backup.';toast(message+' Local storage unavailable: export a backup.');}
  render();
}
function statuses(kind){return kind==='all'?[...new Set([...C.STATUSES.employment,...C.STATUSES.consulting])]:C.STATUSES[kind]||[];}
function optionSet(select,values,all=false,prior=''){
  select.replaceChildren();
  if(all){const o=new Option('All statuses','all');select.add(o);}
  for(const s of values)select.add(new Option(s,s));
  if([...select.options].some(o=>o.value===prior))select.value=prior;
}
function titleFor(kind){return kind==='employment'?'Employment opportunities':kind==='consulting'?'Consulting opportunities':'Opportunity overview';}
function filters(){return {kind:$('kindFilter').value,status:$('statusFilter').value,due:$('dueFilter').value,search:$('search').value};}
const metrics={
 employmentVerified:['Verified applications','Application evidence'],
 interviews:['Interview pipeline','Application evidence'],
 consultingProposals:['Consulting proposals','Proposal evidence'],
 consultingConfirmed:['Confirmed engagements','Confirmation evidence']
};
let selected=null;
for(const key of Object.keys(metrics)){
 $(key).addEventListener('click',()=>{
  setView('all',key);
  $('list-heading').focus();
  $('register').scrollIntoView({block:'start'});
 });
}
$('overviewBtn').addEventListener('click',()=>{
 const previous=selected;
 setView('all');
 $(previous).focus();
 $('summary-heading').scrollIntoView({block:'start'});
});
function setNav(){
 const f=filters(),view=f.kind==='all'&&f.due==='due'?'due':f.kind;
 document.querySelectorAll('.nav-link').forEach(btn=>{const active=!selected&&btn.dataset.view===view;btn.classList.toggle('selected',active);if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');});
 $('pageTitle').textContent=view==='due'?'Follow-up workspace':titleFor(f.kind);
}
function setView(view,metric=null){
 selected=metric;
 $('search').value='';
 $('kindFilter').value=['employment','consulting'].includes(view)?view:'all';
 $('dueFilter').value=view==='due'?'due':'all';
 optionSet($('statusFilter'),statuses($('kindFilter').value),true,'all');
 render();
}
function dateLabel(date) {
  if(!date)return '—';
  return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
}
function render(){
 const d=today(), stats=C.stats(records,d), current=C.filtered(selected?C.contributors(records,selected):records,filters(),d);
 for(const key of Object.keys(metrics))$(key).setAttribute('aria-pressed',String(selected===key));
 $('filters').hidden=!!selected;
 $('overviewBtn').hidden=!selected;
 $('list-heading').textContent=selected?metrics[selected][0]:'Opportunity register';
 $('emptyHint').textContent=selected?'No records currently contribute to this total.':'Try a different filter or add a record.';
 $('metricApplications').textContent=stats.employmentVerified; $('metricInterviews').textContent=stats.interviews;
 $('metricProposals').textContent=stats.consultingProposals; $('metricEngagements').textContent=stats.consultingConfirmed;
 $('metricDue').textContent=stats.due; $('navCount').textContent=stats.due;
 $('todayLabel').textContent=dateLabel(d);
 $('resultCount').textContent=selected?current.length+' contributing '+(current.length===1?'record':'records'):current.length+' of '+stats.total+' opportunities';
 const tbody=$('rows');tbody.replaceChildren();$('empty').hidden=!!current.length;
 for(const r of current){
  const tr=make('tr'); const org=make('td');
  org.append(make('span','company',r.company),make('span','role',r.role),make('span','ref',r.reference+(r.location?' · '+r.location:'')));
  if(selected){
   const evidence=selected==='consultingConfirmed'?r.engagementEvidence:r.submissionEvidence;
   const note=make('span','evidence');
   note.append(make('b','',metrics[selected][1]),make('span','',evidence));
   org.append(note);
  }
  const kind=make('td');kind.append(make('span','kind '+r.kind,r.kind==='employment'?'Employment':'Consulting'));
  const status=make('td');status.append(make('span','badge '+statusClass(r.status),r.status));
  const next=make('td','next-action',r.nextAction||'—');
  const due=make('td','',dateLabel(r.due));const dueState=C.dueState(r,d);
  if(dueState!=='none')due.append(make('span','due-label '+dueState,{overdue:'Overdue',today:'Due today',upcoming:'Upcoming'}[dueState]));
  const actions=make('td'), edit=make('button','edit','Edit');edit.type='button';edit.dataset.id=r.id;edit.setAttribute('aria-label','Edit '+r.company+' '+r.reference);actions.append(edit);
  tr.append(org,kind,status,next,due,actions);tbody.append(tr);
 }
 setNav();
}
function editKindState(prior){
 const kind=$('editKind').value;
 optionSet($('editStatus'),statuses(kind),false,prior||$('editStatus').value);
 const isConsult=kind==='consulting';
 $('engagementField').hidden=!isConsult;
 form.elements.engagementEvidence.disabled=!isConsult;
 $('submissionLabel').textContent=isConsult?'Proposal sent evidence':'Verified application evidence';
 $('submissionHelp').textContent=isConsult?'Only add this after the proposal is sent.':'Only add evidence after an application is actually submitted.';
}
function openEditor(id){
 editing=id||null;
 lastFocus=document.activeElement;
 const r=id?records.find(x=>x.id===id):null;
 form.reset();
 $('formError').hidden=true; $('editorTitle').textContent=r?'Edit opportunity':'Add opportunity';
 $('deleteBtn').hidden=!r;
 form.elements.kind.value=r?.kind|| (selected?.startsWith('consulting')||filters().kind==='consulting'?'consulting':'employment');
 editKindState(r?.status||'Lead');
 if(r) for(const k of ['company','role','reference','location','nextAction','due','submissionEvidence','engagementEvidence','notes'])form.elements[k].value=r[k];
 dialog.showModal();
 form.elements.company.focus();
}
function close(){dialog.close();}
function error(message){$('formError').textContent=message;$('formError').hidden=false;$('formError').scrollIntoView({block:'nearest'});}
$('editKind').addEventListener('change',()=>editKindState());
$('addBtn').addEventListener('click',()=>openEditor());
$('rows').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b)openEditor(b.dataset.id);});
$('closeEditor').addEventListener('click',close);$('cancelEditor').addEventListener('click',close);
dialog.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus();else $(selected?'list-heading':'addBtn').focus();editing=null;});
form.addEventListener('submit',e=>{
 e.preventDefault();$('formError').hidden=true;
 try {
  const vals=Object.fromEntries(new FormData(form));
  const r={...vals,id:editing|| (globalThis.crypto?.randomUUID?.()||'cf-'+Date.now()+'-'+Math.random().toString(36).slice(2)),updatedAt:today(),engagementEvidence:vals.kind==='consulting'?(vals.engagementEvidence||''):''};
  const next=C.upsert(records,r);
  save(next,editing?'Opportunity updated.':'Opportunity added.');
  close();
 } catch(err){error(err.message);}
});
$('deleteBtn').addEventListener('click',()=>{if(editing&&confirm('Delete this local opportunity? Export a backup first if you need it later.')){save(C.remove(records,editing),'Opportunity deleted.');close();}});
$('kindFilter').addEventListener('change',()=>{optionSet($('statusFilter'),statuses($('kindFilter').value),true,$('statusFilter').value);render();});
for(const id of ['statusFilter','dueFilter'])$(id).addEventListener('change',render);
$('search').addEventListener('input',render);
document.querySelectorAll('.nav-link').forEach(btn=>btn.addEventListener('click',()=>setView(btn.dataset.view)));
$('dueBtn').addEventListener('click',()=>setView('due'));
$('clearBtn').addEventListener('click',()=>setView('all'));
$('exportBtn').addEventListener('click',()=>{
 try {
  const url=URL.createObjectURL(new Blob([C.encode(records)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='careerflow-backup-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('Backup exported. Review before sharing.');
 } catch(err){toast(err.message);}
});
$('importBtn').addEventListener('click',()=>$('importFile').click());
$('importFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try {
   if(file.size>8*1024*1024)throw Error('Backup is too large (maximum 8 MiB).');
   const next=C.decode(await file.text());
   if(confirm('Replace all '+records.length+' current records with '+next.length+' validated backup records? Export first if needed.'))save(next,'Backup imported.');
 }catch(err){toast('Import failed: '+err.message);}finally{e.target.value='';}
});
$('resetBtn').addEventListener('click',()=>{if(confirm('Replace all current records with fictional demo data? Export a backup first if needed.')){save(C.sampleRecords(today()),'Fictional demo restored.');setView('all');}});
optionSet($('statusFilter'),statuses('all'),true,'all');
render();
})();
