// Entry point wiring and an in-memory DOM contract test. This is not a browser test.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const C=require('../core.js');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('index.html'), js=read('app.js');
test('entry point wiring: scripts, style and all referenced element IDs are available',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,'IDs must be unique');
 for(const m of js.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),'Missing element '+m[1]);
 for(const link of ['core.js','app.js','styles.css'])assert.ok(html.includes(link)&&read(link).length>100);
 assert.ok(html.indexOf('src="core.js"')<html.indexOf('src="app.js"'));
 assert.ok(!/(?:src|href)="https?:\/\//.test(html),'No external scripts/assets');
});
test('entry point script runs against minimal DOM contract, rendering and filtering fictional records',()=>{
 class E {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.events={};this.dataset={};this.hidden=false;this.textContent='';this.value='';this.options=[];this.attrs={};this.classList={toggle:()=>{}};}
  replaceChildren(){this.children=[];this.options=[];this.value='';}
  append(...nodes){this.children.push(...nodes);}
  add(option){this.options.push(option);if(!this.value)this.value=option.value;}
  addEventListener(type,fn){this.events[type]=fn;}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
 }
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 const elements=Object.fromEntries(ids.map(id=>[id,new E()]));
 const nav=['all','employment','consulting','due'].map(view=>Object.assign(new E('button'),{dataset:{view}}));
 elements.kindFilter.value='all';elements.dueFilter.value='all';
 const context={window:{CareerFlow:C},document:{getElementById:id=>elements[id],createElement:tag=>new E(tag),querySelectorAll:()=>nav},localStorage:{getItem:()=>null},Option:class Option{constructor(text,value){this.text=text;this.value=value;}},Intl,setTimeout,clearTimeout,console};
 vm.createContext(context);vm.runInContext(js,context);
 assert.equal(elements.rows.children.length,8);assert.equal(elements.metricApplications.textContent,3);assert.equal(elements.metricProposals.textContent,2);
 nav[2].events.click();assert.equal(elements.rows.children.length,3);
 elements.search.value='operating';elements.search.events.input();assert.equal(elements.rows.children.length,1);
 elements.clearBtn.events.click();assert.equal(elements.rows.children.length,8);
 elements.dueBtn.events.click();assert.equal(elements.rows.children.length,3);
});
