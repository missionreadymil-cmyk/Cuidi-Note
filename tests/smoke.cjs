// Dependency-free logic smoke tests. A real browser is still needed for layout,
// accessibility and platform-specific file/print/calendar import checks.
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function launch(initial){
 const nodes=new Map(),data=new Map(),listeners={};
 if(initial!==undefined)data.set('cuidi-note-v1',typeof initial==='string'?initial:JSON.stringify(initial));
 const classList={add(){},remove(){}};
 function el(id){if(!nodes.has(id)){const node={id,innerHTML:'',value:'',dataset:{},style:{},classList,attrs:{},isConnected:true,open:false,addEventListener(k,fn){this[k]=fn},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},querySelectorAll(){return[]},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},remove(){},click(){}};nodes.set(id,node)}return nodes.get(id)}
 const document={getElementById:el,documentElement:el('html'),activeElement:null,querySelectorAll:()=>[],addEventListener(k,fn){listeners[k]=fn},createElement:()=>el('new'),body:{appendChild(){},append(){}}};
 const ctx=vm.createContext({document,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},window:{print(){},open(url){ctx.opened=url}},location:{hash:''},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(k,fn){listeners[k]=fn},scrollTo(){},navigator:{clipboard:{writeText:async()=>{}}},confirm:()=>true,FormData:class{constructor(form){return Object.entries(form)}},TextEncoder,Blob,URL,console,clearTimeout(){},setTimeout(){},Date});
 const injected=source.replace(/\}\s*$/,'globalThis.api={A,validated,blank,sample,load,save,route,render,get state(){return S},get corrupt(){return storageCorrupt},setState(s){S=s;render()},get draft(){return draft},today,addMonths,ics,gurl,evTimes,tier,daysLeft,rdata,reportText,buildPrintReport,openDlg,restore,cal, T};\n}');
 new vm.Script(injected).runInContext(ctx);
 const a=ctx.api,act=(key,dataset={})=>a.A[key]({dataset,checked:dataset.checked});
 return {a,el,act,ctx,data,listeners,route(v){ctx.location.hash='#'+v;a.route();return el('app').innerHTML},submit(values){el('dform').submit({preventDefault(){},target:values})}};
}
test('clean first run, persisted preferences, all six views in both languages',()=>{
 const h=launch();assert.equal(h.a.state.meds.length,0);assert.equal(h.a.state.sample,undefined);
 for(const lang of ['en','es']){h.act('lang',{v:lang});for(const v of ['today','medicines','journal','checkups','summary','privacy'])assert.ok(h.route(v).length>100)}
 h.act('setTheme',{v:'dark'});assert.equal(h.el('html').dataset.theme,'dark');const next=launch(h.data.get('cuidi-note-v1'));assert.equal(next.a.state.lang,'es');assert.equal(next.a.state.theme,'dark')
});
test('dose and undo track exact inventory adjustment, including PRN and zero stock',()=>{
 const h=launch(),s=h.a.blank();s.meds=[{id:'m',name:'Synthetic',freq:'daily',times:1,perDose:2,stock:1,start:h.a.today()}];h.a.setState(s);
 h.act('dose',{id:'m',slot:'0'});assert.equal(s.meds[0].stock,0);assert.equal(s.doses[0].stockDelta,1);
 h.act('dose',{id:'m',slot:'0'});assert.equal(s.meds[0].stock,1);assert.equal(s.doses.length,0);
 s.meds[0].stock=0;s.meds[0].freq='prn';h.act('prn',{id:'m'});h.act('prnUndo',{id:'m'});assert.equal(s.meds[0].stock,0);
 h.act('refill',{id:'m'});h.el('refAmt').value='5';h.act('refillSave',{id:'m'});assert.equal(s.meds[0].stock,5);
 h.el('refAmt').value='1.5';h.act('refillSave',{id:'m'});assert.equal(s.meds[0].stock,5)
});
test('check-up cancel does not save; submitted check-up saves; month ends clamp',()=>{
 const h=launch();h.act('ckAdd',{v:'physical'});assert.equal(h.a.state.checkups.length,0);h.act('dlgClose');assert.equal(h.a.state.checkups.length,0);
 h.act('ckAdd',{v:'physical'});h.submit({title:'Synthetic appointment',interval:'12',last:'2026-01-31',next:'2027-01-31',appt:'2027-01-31T11:30',before:'private note',after:''});assert.equal(h.a.state.checkups.length,1);assert.equal(h.a.addMonths('2026-01-31',1),'2026-02-28')
});
test('medication form saves refill threshold and journal saves user notes',()=>{
 const h=launch();h.act('medNew');h.submit({name:'Synthetic',purpose:'Test',dose:'10 mg',freq:'daily',times:'1',perDose:'1',stock:'9',refillDays:'10',pharmacy:'',phone:'',rx:'',notes:'',prescriber:'',looks:'',start:h.a.today()});assert.equal(h.a.state.meds.length,1);assert.equal(h.a.state.meds[0].refillDays,10);assert.equal(h.a.tier(h.a.state.meds[0])[0],'refill_due');
 h.route('journal');h.act('sev',{v:'6'});h.act('mood',{v:'2'});h.act('sym',{v:'headache'});h.el('noteIn').oninput({target:{value:'private synthetic note'}});h.act('saveLog');assert.equal(h.a.state.logs.length,1);assert.equal(h.a.state.logs[0].note,'private synthetic note');
 h.route('summary');h.el('qIn').value='Synthetic question';h.act('qAdd');assert.equal(h.a.state.questions.length,1);assert.ok(h.a.reportText('en').includes('Synthetic question'));h.a.buildPrintReport();assert.ok(h.el('print-report').innerHTML.includes('Synthetic question'))
});
test('calendar export CRLF, line folding, UTC appointment and generic Google link',()=>{
 const h=launch(),ev={title:'Test, private; '+ 'é'.repeat(80),date:'2027-01-31',time:'11:30',desc:'A\\B\r\nsecond line'};
 const f=h.a.ics(ev);assert.ok(f.startsWith('BEGIN:VCALENDAR\r\n'));assert.ok(f.endsWith('END:VCALENDAR\r\n'));assert.match(f,/DTSTART:\d{8}T\d{6}Z/);assert.ok(f.includes('Test\\, private\\;'));assert.ok(f.includes('A\\\\B\\nsecond line'));assert.ok(f.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
 assert.ok(h.a.ics({title:'Test',date:'2027-01-31'}).includes('DTEND;VALUE=DATE:20270201'));const url=decodeURIComponent(h.a.gurl(ev));assert.ok(url.includes('Cuidi Note reminder'));assert.ok(!url.includes('private'))
});
test('old sample accepts schema, malformed restore rejected, corrupt source not overwritten',()=>{
 const h=launch(),sample=h.a.sample();assert.equal(h.a.validated(sample).meds.length,4);
 assert.throws(()=>h.a.validated({...sample,logs:[{}]}));assert.throws(()=>h.a.validated({...sample,meds:[{...sample.meds[0],photo:'https://example.test/p.png'}]}));
 const broken=launch('{bad-json');assert.equal(broken.a.corrupt,true);assert.equal(broken.data.get('cuidi-note-v1'),'{bad-json');broken.act('lang',{v:'es'});assert.equal(broken.data.get('cuidi-note-v1'),'{bad-json')
});
test('stopped medication estimates end at stop date and all bilingual keys match',()=>{
 const h=launch(),s=h.a.blank();const past=new Date();past.setDate(past.getDate()-5);const d=past.toISOString().slice(0,10);s.meds=[{id:'m',name:'x',freq:'daily',stock:1,times:1,perDose:1,start:d,stopped:d}];h.a.setState(s);assert.equal(h.a.rdata().adh[0].exp,1);
 const en=Object.keys(h.a.T.en).sort(),es=Object.keys(h.a.T.es).sort();assert.deepEqual(en,es)
});
test('no third-party application assets or network calls',()=>{
 assert.doesNotMatch(html,/<(?:script|link)[^>]*(?:src|href)="https?:\/\//);
 assert.doesNotMatch(html,/fetch\(|XMLHttpRequest|cdnjs|fonts\.googleapis/);
});
