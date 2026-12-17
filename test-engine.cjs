const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Minimal DOM harness exercises both real scripts, event registration, prompt compiler and renderer construction.
const registry=new Map();
class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.value='';this.textContent='';this.className='';this.hidden=false;this.checked=false;this.disabled=false;this.classList={toggle(){},add(){},remove(){}};}
 set id(v){this._id=v;registry.set(v,this)}get id(){return this._id||''}
 append(...xs){for(const x of xs){if(x&&typeof x==='object'){if(x.parentElement)x.parentElement.children=x.parentElement.children.filter(n=>n!==x);x.parentElement=this}this.children.push(x)}} appendChild(x){this.append(x);return x}
 replaceChildren(...xs){for(const x of this.children)if(x&&typeof x==='object')x.parentElement=null;this.children=[];this.append(...xs)}
 setAttribute(k,v){this[k]=v} removeAttribute(k){delete this[k]}
 addEventListener(){} remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(n=>n!==this);this.parentElement=null}} closest(){return null} focus(){} scrollIntoView(){} click(){if(this.onclick)this.onclick({target:this})}
 querySelectorAll(s){const all=[];function visit(n){if(!n||typeof n==='string')return;for(const a of n.children||[]){if(a&&typeof a==='object'){all.push(a);visit(a)}}}visit(this);
 if(s==='details[open]')return all.filter(n=>n.tagName==='DETAILS'&&n.open);
 if(s==='.field')return all.filter(n=>n.className.split(' ').includes('field'));
 if(s==='input[id^=v_],select[id^=v_]')return all.filter(n=>['INPUT','SELECT'].includes(n.tagName)&&n.id.startsWith('v_'));
 if(s==='.nh-platform-check:checked')return all.filter(n=>n.className==='nh-platform-check'&&n.checked);
 return all.filter(n=>n.tagName===s.toUpperCase())}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
}
const doc={createElement:t=>new Element(t),createTextNode:s=>s,getElementById:id=>registry.get(id)||null,querySelector:s=>s==='.preview'?preview:null,querySelectorAll:()=>[],body:new Element('body'),addEventListener(){}};
for(const m of html.matchAll(/id="([^"]+)"/g)){const x=new Element('div');x.id=m[1]}
const preview=new Element('div');
const staticHome=registry.get('nhStaticHome');
staticHome.append(registry.get('nhRatioNote'),registry.get('nhCompositionPreview'),registry.get('nhGenerationExport'));
registry.get('nhCompositionPreview').append(preview);preview.append(registry.get('cDot'),registry.get('tDot'));registry.get('nhGenerationExport').append(registry.get('out'),registry.get('copy'),registry.get('save'),registry.get('copyblock'));
const local=new Map();
const ctx=vm.createContext({document:doc,window:{addEventListener(){}},console,location:{hash:'',href:'https://example.test/'},Intl,Math,URL,Blob,setTimeout,localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)},navigator:{},confirm:()=>true});
function run(src){return vm.runInContext(src,ctx)}
run(source);
run(fs.readFileSync('catalog.js','utf8'));
let ext=fs.readFileSync('convergence.js','utf8').replace(/\}\)\(\);\s*$/, 'globalThis.test={output,configuration,restore,addInfluence,applyPreset,state:()=>state,activeInfluences,warnings,referenceContract,catalog,renderExpansion};})();');
run(ext);
const api=ctx.test;
const get=id=>registry.get(id);
// Grouping tests inspect actual parent chains and original controls after rebuilding.
function within(id,area){let node=get(id);while(node){if(node.id===area)return true;node=node.parentElement}return false}
assert.equal(get('fields').children.length,7);
for(const[id,area]of Object.entries({
 v_balance:'nhAreaCreative',v_engine:'nhAreaCreative',moodSummary:'nhAreaCreative',
 v_azimuth:'nhAreaComposition',v_ratio:'nhAreaComposition',nhOutputFormat:'nhAreaComposition',nhCompositionPreview:'nhAreaComposition',v_articulation:'nhAreaComposition',
 v_world:'nhAreaTypography',v_textmode:'nhAreaTypography',nhFontMode:'nhAreaTypography',
 v_anime:'nhAreaArt',v_noir:'nhAreaArt',v_dystopia:'nhAreaArt',
 v_patriot:'nhAreaPatriot',v_patriotCast:'nhAreaPatriot',v_relationship:'nhAreaPatriot',v_castScale:'nhAreaPatriot',nhEra:'nhAreaPatriot',
 nhModel:'nhAreaExport',nhConfigs:'nhAreaExport',nhGenerationExport:'nhAreaExport'
}))assert.ok(within(id,area),id+' should be grouped under '+area);
get('nhAreaPatriot').open=true;get('nhEra').open=true;
run('vals.patriot="On";render()');
assert.equal(get('nhAreaPatriot').open,true);
assert.equal(get('nhEra').open,true);
assert.equal(get('nhEraSelect').disabled,false);
assert.ok(within('nhGenerationExport','nhAreaExport'));
assert.ok(within('nhCompositionPreview','nhAreaComposition'));
run('vals.patriot="Off";render()');
assert.equal(get('nhEraSelect').disabled,true);
assert.equal(get('nhAreaPatriot').open,true);
const beforeLayout=api.output();
const patriotNode=get('v_patriot');
api.renderExpansion();assert.equal(get('v_patriot'),patriotNode);
assert.ok(within('v_patriot','nhAreaPatriot'));
assert.equal(get('nhAreaPatriot').open,true);
assert.equal(get('nhEra').open,true);
assert.equal(api.output(),beforeLayout);
run('render()');assert.equal(api.output(),beforeLayout);
assert.match(get('out').value,/ALPHA 3.0/);
assert.match(get('out').value,/MANDATORY ANATOMICAL INTEGRITY/);
assert.ok(api.catalog.size>=200);console.log('catalog entries',api.catalog.size);
api.state().format='Legacy Alpha 2f';
assert.equal(api.output(),run('block()+"\\n\\n"+MASTER'));
api.state().format='Model-adaptive';
api.applyPreset('Symbolic atmospheric surrealism');
assert.match(api.output(),/Aesthetic 95%/);
assert.match(api.output(),/Structural 10%/);
assert.match(api.output(),/Cinematic \/ Surreal: 5% \/ 95%/);
assert.ok(api.output().length<15000);
api.addInfluence(api.catalog.get('Media and techniques/Happy Little Landscapes'));
assert.match(api.output(),/Happy Little Landscapes 50%/);
api.state().groups['Media and techniques']=false;
assert.doesNotMatch(api.output(),/Happy Little Landscapes 50%/);
api.state().groups['Media and techniques']=true;
api.state().formatPreset='Instagram portrait';
assert.match(api.output(),/Aspect ratio: 4:5/);
assert.match(api.output(),/1080 × 1350/);
run('vals.patriot="On"');
api.state().era='World War I';
assert.match(api.output(),/HISTORICAL WARFARE ERA: World War I/);
assert.ok(api.warnings().some(x=>x.includes('no homeland')));
api.state().format='JSON configuration';const json=api.output();
run('reset();render()');
api.restore(JSON.parse(json));
assert.equal(api.output(),json);
assert.equal(run('parseSavedPrompt("ALPHA 2f — GENERATION-SPECIFIC SELECTION BLOCK\\nCinematic / Surreal: 35% / 65%\\nAspect ratio: 3:2").values.balance'),35);
api.state().format='Model-adaptive';api.state().language='Accessible';
assert.match(api.output(),/Keep each character recognizable/);
assert.match(api.output(),/shield hand stays behind/);
api.state().format='Modular';assert.match(api.output(),/MODULE 1/);assert.match(api.output(),/MODULE 3/);
api.state().fontMode='Individual font roles';api.state().fonts=[{label:'A',role:'Structural geometry'},{label:'B',role:'Displayed glyphs / fidelity'}];assert.match(api.output(),/Glyph reference 1 \(A\) → Structural geometry/);
for(const name of ['Creative convergence','Structural hallucination','Cinematic fantasy','Conceptual abstraction','Quiet reverent moment','High action ensemble','Dense dystopian heritage','Extreme surreal solo','Anime-cinematic hybrid','Happy little landscapes']){api.applyPreset(name);assert.ok(api.activeInfluences().length>0,name)}
console.log('PASS: original and extension scripts executed, core/legacy output, presets, module toggle, aspect, era, warning, JSON roundtrip, legacy parse, accessible and modular exports, multi-font roles, grouped layout and open-state persistence.');
