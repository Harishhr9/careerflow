/* CareerFlow: pure record, validation and dashboard logic, shared by UI and tests. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CareerFlow = api;
})(typeof globalThis === 'object' ? globalThis : this, function() {
  'use strict';
  const VERSION = 1;
  const STATUSES = Object.freeze({
    employment: ['Lead', 'Draft', 'Application verified', 'Interview', 'Offer', 'Closed'],
    consulting: ['Lead', 'Draft', 'Proposal sent', 'Engagement confirmed', 'Delivered', 'Closed']
  });
  const MAX_RECORDS = 2000;
  const normalize = s => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-US');
  const keyFor = r => JSON.stringify([normalize(r.company), normalize(r.reference)]);
  function dayString(d = new Date()) {
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  function validDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const date = new Date(s+'T00:00:00Z');
    return !isNaN(date.getTime()) && date.toISOString().slice(0,10) === s;
  }
  function offsetDate(day, days) {
    const d = new Date(day+'T00:00:00Z');
    d.setUTCDate(d.getUTCDate()+days);
    return d.toISOString().slice(0,10);
  }
  function stringValue(value, label, limit, required=false) {
    if (typeof value !== 'string') throw Error(label+' must be text.');
    const s = value.trim();
    if (required && !s) throw Error(label+' is required.');
    if (s.length > limit) throw Error(label+' exceeds '+limit+' characters.');
    return s;
  }
  function validateRecord(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Invalid opportunity record.');
    const field = (k, label, limit, required=false) => stringValue(input[k] ?? '', label, limit, required);
    const r = {
      id:field('id','ID',100,true),
      kind:field('kind','Opportunity type',20,true),
      company:field('company','Organization',100,true),
      role:field('role','Role / assignment',160,true),
      reference:field('reference','Reference',100,true),
      status:field('status','Status',32,true),
      location:field('location','Location',100),
      nextAction:field('nextAction','Next action',250),
      due:field('due','Follow-up date',10),
      submissionEvidence:field('submissionEvidence','Application / proposal evidence',500),
      engagementEvidence:field('engagementEvidence','Engagement evidence',500),
      notes:field('notes','Notes',1000),
      updatedAt:field('updatedAt','Updated date',10,true)
    };
    if (!Object.hasOwn(STATUSES,r.kind) || !STATUSES[r.kind].includes(r.status)) throw Error('Status is not valid for this opportunity type.');
    if (r.due && !validDate(r.due)) throw Error('Follow-up date is invalid.');
    if (!validDate(r.updatedAt)) throw Error('Updated date is invalid.');
    if (r.due && !r.nextAction) throw Error('Add a next action for the follow-up date.');
    if (r.kind === 'employment') {
      if (r.engagementEvidence) throw Error('Engagement evidence belongs to consulting opportunities.');
      if (['Application verified','Interview','Offer'].includes(r.status) && !r.submissionEvidence) throw Error('Add verified application evidence for this status.');
    } else {
      if (r.status === 'Proposal sent' && !r.submissionEvidence) throw Error('Add proposal evidence before marking it sent.');
      if (['Engagement confirmed','Delivered'].includes(r.status) && !r.engagementEvidence) throw Error('Add engagement confirmation evidence.');
      if (r.engagementEvidence && !['Engagement confirmed','Delivered','Closed'].includes(r.status)) throw Error('Engagement evidence and status do not agree.');
    }
    if (['Lead','Draft'].includes(r.status) && r.submissionEvidence) throw Error('Submission evidence and lead/draft status do not agree.');
    return r;
  }
  function validateRecords(records) {
    if (!Array.isArray(records) || records.length > MAX_RECORDS) throw Error('Expected an array of up to '+MAX_RECORDS+' opportunities.');
    const keys = new Set(), ids = new Set();
    return records.map(input => {
      const r = validateRecord(input);
      const k = keyFor(r);
      if (keys.has(k)) throw Error('Duplicate organization and reference: '+r.company+' / '+r.reference);
      if (ids.has(r.id)) throw Error('Duplicate opportunity ID.');
      keys.add(k); ids.add(r.id); return r;
    });
  }
  function upsert(records, input) {
    const r = validateRecord(input);
    const i=records.findIndex(x=>x.id===r.id);
    if (i<0 && records.length>=MAX_RECORDS) throw Error('Maximum records reached.');
    if (records.some(x=>x.id!==r.id && keyFor(x)===keyFor(r))) throw Error('This organization + reference already exists.');
    return validateRecords(i<0 ? [...records,r] : records.map((x,j)=>j===i?r:x));
  }
  function remove(records,id) { return records.filter(x=>x.id!==id); }
  function dueState(r,today=dayString()) {
    if (['Closed','Delivered'].includes(r.status) || !r.due || !r.nextAction) return 'none';
    return r.due<today?'overdue':r.due===today?'today':'upcoming';
  }
  const metricRules = {
    employmentVerified: r=>r.kind==='employment'&&r.submissionEvidence,
    interviews: r=>r.kind==='employment'&&['Interview','Offer'].includes(r.status),
    consultingProposals: r=>r.kind==='consulting'&&r.submissionEvidence,
    consultingConfirmed: r=>r.kind==='consulting'&&r.engagementEvidence
  };
  function contributors(records,metric) {
    return records.filter(metricRules[metric]);
  }
  function stats(records,today=dayString()) {
    return {
      total:records.length,
      employmentVerified:contributors(records,"employmentVerified").length,
      interviews:contributors(records,"interviews").length,
      consultingProposals:contributors(records,"consultingProposals").length,
      consultingConfirmed:contributors(records,"consultingConfirmed").length,
      due:records.filter(r=>['overdue','today'].includes(dueState(r,today))).length
    };
  }
  function filtered(records,filters={},today=dayString()) {
    const term = normalize(filters.search || '');
    return records.filter(r => {
      if (filters.kind && filters.kind !== 'all' && r.kind !== filters.kind) return false;
      if (filters.status && filters.status !== 'all' && r.status !== filters.status) return false;
      const due = dueState(r,today);
      if (filters.due === 'due' && !['overdue','today'].includes(due)) return false;
      if (filters.due && !['all','due'].includes(filters.due) && due!==filters.due) return false;
      return !term || normalize([r.company,r.role,r.reference,r.location,r.notes,r.nextAction].join(' ')).includes(term);
    }).sort((a,b) => {
      const rank = {overdue:0,today:1,upcoming:2,none:3};
      return rank[dueState(a,today)]-rank[dueState(b,today)] ||
        (a.due||'9999-12-31').localeCompare(b.due||'9999-12-31') ||
        b.updatedAt.localeCompare(a.updatedAt) || a.company.localeCompare(b.company);
    });
  }
  function encode(records) { return JSON.stringify({version:VERSION,records:validateRecords(records)},null,2); }
  function decode(json) {
    if (typeof json !== 'string' || json.length>8*1024*1024) throw Error('Backup must be JSON under 8 MiB.');
    let obj; try{obj=JSON.parse(json);}catch{throw Error('Backup is not valid JSON.');}
    if (!obj || obj.version!==VERSION) throw Error('Unsupported backup version.');
    return validateRecords(obj.records);
  }
  function sampleRecords(today=dayString()) {
    const rows = [
      ['1','employment','Northstar Digital','Director, Technology Transformation','ND-101','Application verified','Hybrid','Follow up with recruitment',-1,'Demo: application receipt recorded','','Fictional example'],
      ['2','employment','Blue Fern Systems','Head of Enterprise Delivery','BF-201','Interview','Bengaluru','Prepare delivery case study',0,'Demo: application submitted','','Fictional example'],
      ['3','employment','Orion Harbour','VP, Portfolio Governance','OH-301','Lead','Remote','Review full role requirements',2,'','','Fictional example'],
      ['4','employment','Meridian Oak','Executive Programme Director','MO-401','Draft','Pune','Complete tailored application',1,'','','Fictional example'],
      ['5','consulting','Cobalt Advisory','Fractional technology advisor','CA-501','Proposal sent','Remote','Follow up on proposal',0,'Demo: proposal receipt recorded','','Fictional example'],
      ['6','consulting','Juniper Bridge','GCC operating model consultation','JB-601','Engagement confirmed','Remote','Prepare agreed discussion topics',3,'Demo: proposal receipt recorded','Demo: written confirmation recorded','Fictional example'],
      ['7','consulting','Amber Atlas','Technology economics assessment','AA-701','Lead','Hybrid','Review assignment scope',4,'','','Fictional example'],
      ['8','employment','Silver Willow','Senior programme leader','SW-801','Closed','Mumbai','',null,'Demo: historic application receipt','','Fictional example; not an open opportunity']
    ];
    return validateRecords(rows.map(v=>({id:v[0],kind:v[1],company:v[2],role:v[3],reference:v[4],status:v[5],location:v[6],nextAction:v[7],due:v[8]===null?'':offsetDate(today,v[8]),submissionEvidence:v[9],engagementEvidence:v[10],notes:v[11],updatedAt:today})));
  }
  return Object.freeze({VERSION,STATUSES,MAX_RECORDS,keyFor,dayString,validDate,offsetDate,validateRecord,validateRecords,upsert,remove,dueState,contributors,stats,filtered,encode,decode,sampleRecords});
});
