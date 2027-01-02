const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Minimal DOM harness exercises both real scripts, event registration, prompt compiler and renderer construction.
const registry=new Map();
const layoutY=new Map();let simulateClamp=false,shiftAtRebuild=null;
const win={scrollX:0,scrollY:0,innerHeight:800,addEventListener(){},scrollTo(x,y){this.scrollX=x;this.scrollY=y}};
class Element {
 get selectedOptions(){return this.children.filter(o=>o.selected||o.value===this.value).slice(0,1)}
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.value='';this.textContent='';this.className='';this.hidden=false;this.checked=false;this.disabled=false;this.classList={toggle(){},add(){},remove(){}};}
 set id(v){this._id=v;registry.set(v,this)}get id(){return this._id||''}
 append(...xs){for(const x of xs){if(x&&typeof x==='object'){if(x.parentElement)x.parentElement.children=x.parentElement.children.filter(n=>n!==x);x.parentElement=this}this.children.push(x)}} appendChild(x){this.append(x);return x}
 replaceWith(n){if(!this.parentElement)return;const p=this.parentElement,i=p.children.indexOf(this);p.children[i]=n;n.parentElement=p;this.parentElement=null}
 after(n){if(!this.parentElement)return;const p=this.parentElement,i=p.children.indexOf(this);p.children.splice(i+1,0,n);n.parentElement=p}
 before(n){if(!this.parentElement)return;const p=this.parentElement,i=p.children.indexOf(this);p.children.splice(i,0,n);n.parentElement=p}
 replaceChildren(...xs){for(const x of this.children)if(x&&typeof x==='object')x.parentElement=null;this.children=[];this.append(...xs);if(this.id==='fields'&&simulateClamp){win.scrollY=0;if(shiftAtRebuild){layoutY.set(shiftAtRebuild.id,shiftAtRebuild.y);shiftAtRebuild=null}}}
 setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]??null} removeAttribute(k){delete this[k]}
 addEventListener(){} remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(n=>n!==this);this.parentElement=null}} closest(s){let n=this;while(n){if(s==='[id]'&&n.id)return n;if(s.split(',').includes(n.tagName.toLowerCase()))return n;n=n.parentElement}return null} get isConnected(){let n=this;while(n){if(n===doc.body||n===doc.documentElement)return true;n=n.parentElement}return false} getBoundingClientRect(){const top=(layoutY.get(this.id||this.title)||50)-win.scrollY;return {top,bottom:top+28,height:28}} focus(){doc.activeElement=this} scrollIntoView(){} click(){if(this.onclick)this.onclick({target:this})}
 querySelectorAll(s){const all=[];function visit(n){if(!n||typeof n==='string')return;for(const a of n.children||[]){if(a&&typeof a==='object'){all.push(a);visit(a)}}}visit(this);
 if(s==='button,input,select,textarea,summary')return all.filter(n=>['BUTTON','INPUT','SELECT','TEXTAREA','SUMMARY'].includes(n.tagName));
 if(s==='details[open]')return all.filter(n=>n.tagName==='DETAILS'&&n.open);
 if(s==='.field')return all.filter(n=>n.className.split(' ').includes('field'));
 if(s==='input[id^=v_],select[id^=v_]')return all.filter(n=>['INPUT','SELECT'].includes(n.tagName)&&n.id.startsWith('v_'));
 if(s==='.nh-platform-check:checked')return all.filter(n=>n.className==='nh-platform-check'&&n.checked);
 return all.filter(n=>n.tagName===s.toUpperCase())}
 querySelector(s){if(s.startsWith('#'))return this.querySelectorAll('input').concat(this.querySelectorAll('textarea')).find(n=>n.id===s.slice(1))||null;return this.querySelectorAll(s)[0]||null}
}
const doc={documentElement:new Element('html'),activeElement:null,createElement:t=>new Element(t),createTextNode:s=>s,getElementById:id=>['nhTheme','nhScripture'].includes(id)?doc.body.querySelectorAll('section').find(n=>n.id===id)||null:registry.get(id)||null,querySelector:s=>s==='.preview'?preview:s==='main > header'?mockHeader:null,querySelectorAll:()=>[],body:new Element('body'),addEventListener(){}};
for(const m of html.matchAll(/id="([^"]+)"/g)){const x=new Element('div');x.id=m[1]}
const preview=new Element('div'),mockHeader=new Element('header');doc.body.append(mockHeader);
const staticHome=registry.get('nhStaticHome');
doc.documentElement.scrollHeight=6000;doc.documentElement.append(doc.body);doc.activeElement=doc.body;doc.body.append(registry.get('nhExpansion'),registry.get('fields'),staticHome);
staticHome.append(registry.get('nhRatioNote'),registry.get('nhCompositionPreview'),registry.get('nhGenerationExport'));
registry.get('nhCompositionPreview').append(preview);preview.append(registry.get('cDot'),registry.get('tDot'));registry.get('nhGenerationExport').append(registry.get('out'),registry.get('copy'),registry.get('save'),registry.get('copyblock'));
const local=new Map();
const ctx=vm.createContext({document:doc,window:win,console,location:{hash:'',href:'https://example.test/'},Intl,Math,URL,Blob,setTimeout,localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)},navigator:{},confirm:()=>true});
function run(src){return vm.runInContext(src,ctx)}
const integritySource=fs.readFileSync('prompt-integrity.js','utf8');
run(integritySource);
const integrity=run('NH_PROMPT_INTEGRITY');
const protocolPrefix=integrity+'\n\n';
function checkIntegrity(prompt){
 assert.ok(prompt.startsWith(protocolPrefix),'prompt must start with the shared protocol');
 assert.equal(prompt.split(integrity).length-1,1,'exactly one protocol per prompt');
 assert.match(integrity,/unless explicitly directed otherwise by the user/);
 assert.match(integrity,/identify the affected restriction/);
 assert.match(integrity,/preserve all other settings/);
 assert.match(integrity,/Leave RANDOM, reference-derived and other delegated choices/);
}
assert.ok(html.indexOf('src="./prompt-integrity.js')<html.indexOf('<script>'));
run(source);
run(fs.readFileSync('catalog.js','utf8'));
let ext=fs.readFileSync('convergence.js','utf8').replace(/\}\)\(\);\s*$/, 'globalThis.test={imagePrompt,optimizedMaster,compactSelection,muralRole,WING_PLACEMENT,parseVisual,parseComic,mirrorRay,reflectionRepair,studyConfig,densityVariant,output,configuration,restore,addInfluence,applyPreset,state:()=>state,activeInfluences,warnings,referenceContract,selectionExport,optimizedRules,optimizedSelection,revisedBlock,materialSelection,catalog,renderExpansion,worldDirection,poseDirection};})();');
run(ext);
const api=ctx.test;
const get=id=>registry.get(id);
// An empty project and Reset must both be free of optional modules. Keep
// quality safeguards separate from creative choices and explicit imports.
function checkFreshProject(){
 const {values,expansion:e,moods}=api.configuration();
 for(const key of ['dystopia','noir','wardrobe','anime','patriot']){
  assert.equal(values[key],'Off',key);
  assert.equal(get('v_'+key).value,'Off',key);
 }
 for(const [group,on] of Object.entries(e.groups))assert.equal(on,false,group);
 for(const key of ['comic','theme','scripture','personalRelationship','visual'])assert.equal(e[key].enabled,false,key);
 for(const key of ['sheet','wearOn','depthOn'])assert.equal(api.state().visual[key],false,key);
 for(const key of ['focusOn','paintOn','drama','angleOn','onlySubject'])assert.equal(e.direction[key],false,key);
 for(const key of ['compositionEnabled','transformStyle','faithful','continuity','randomTextBlocks'])assert.equal(e[key],false,key);
 assert.equal(e.direction.material,'Follow reference');
 assert.equal(e.influences.length,0);
 assert.equal(e.preset,'');
 assert.equal(get('mood_on_0').checked,false);
 assert.equal(Object.keys(moods).length,0);
 const prompt=api.output();
 assert.doesNotMatch(prompt,/Mural Role:|^COMIC SELECTION|^BIBLICAL INFLUENCE|^SCRIPTURE VERIFICATION FIRST|^Visual diffusion:|^Material deterioration:|^Transformation sheet:|^07A? — /m);
 for(const rule of ['ANATOMICAL INTEGRITY — ABSOLUTE PRIORITY',api.WING_PLACEMENT,'KINEMATIC CHAIN','08 — VISUAL QUALITY AND FINAL CHECK'])assert.ok(prompt.includes(rule));
}
checkFreshProject();
{
 const mode=get('mood_choice_0');
 mode.value='Joy';mode.onchange();
 assert.ok(get('mood_on_0').checked);
 api.addInfluence(api.catalog.get('Art movements/Street Art'),95);
 const s=api.state();
 s.compositionEnabled=s.theme.enabled=s.scripture.enabled=s.visual.enabled=s.comic.enabled=true;
 run('vals.noir="On";vals.anime="On";render()');
 const saved=api.configuration();
 get('reset').click();
 checkFreshProject();
 api.restore(saved);
 assert.equal(api.activeInfluences()[0].name,'Street Art');
 assert.equal(api.state().theme.enabled,true);
 assert.equal(api.state().visual.enabled,true);
 assert.equal(get('mood_on_0').checked,true);
 assert.equal(get('v_noir').value,'On');
 get('reset').click();
 checkFreshProject();
 console.log('PASS: optional modules off on load and Reset, saved choices restored, core safeguards active.');
}

// Run independently with node test-engine.cjs --street-art
async function testStreetArt(){
 const id='Art movements/Street Art',change=(name,value)=>get(name).onchange({target:{value}});
 api.addInfluence(api.catalog.get(id),95);
 run('render()');
 const row=api.activeInfluences().find(r=>r.id===id);
 assert.equal(get('nhStreetSubstyle').value,'Wall Mural');
 assert.equal(get('nhMuralContent').value,'Combined influences');
 assert.equal(get('nhStreetSubstyle').children.length,10);
 assert.equal(get('nhMuralContent').children.length,6);
 const roles=['Passing by','Observing','Examining','Contributing','Painting'];
 for(const [n,expected] of [[0,0],[30,1],[50,2],[70,3],[100,4]]){
  run('vals.cw='+n);
  assert.ok(api.output().includes('Mural Role: '+roles[expected]+' |'));
 }
 let painters=0;
 for(let i=0;i<200;i++){
  row.roleRoll=i;
  let last=0;
  for(let n=0;n<=100;n++){
   const role=roles.indexOf(api.muralRole(row,n)[0]);
   assert.ok(role>=last);
   if(n===85&&role===4)painters++;
   last=role;
  }
 }
 assert.equal(painters,150);
 // Keep active wall settings, the selected role and the complete approval gate
 // together when the master is condensed. The 85% case uses a painter draw.
 run('vals.cw=85');
 api.state().compositionEnabled=true;
 Object.assign(api.state().theme,{enabled:true,book:'John',passage:'19:30',explicit:true});
 api.state().scripture.enabled=true;
 change('nhMuralContent','Biblical influence');
 for(const format of ['Full master','Optimized master','Model-adaptive','Selection only','Modular']){
  api.state().format=format;
  const prompt=api.output();
  assert.equal(prompt,api.output());
  assert.match(prompt,/Show the physical wall/);
  assert.match(prompt,/Biblical influence \| depict the approved passage/);
  assert.match(prompt,/Confine biblical scenes to the mural/);
  assert.match(prompt,/SCRIPTURE VERIFICATION FIRST/);
  assert.match(prompt,/actively paint the mural/);
  assert.ok(Array.from(prompt).length<=32000,format+' exceeds 32,000 with mural and Scripture');
  assert.match(prompt,/Character \/ World interaction: 85%/);
  assert.doesNotMatch(prompt,/POSE STARTING POINT/);
 }
 api.state().theme.explicit=false;
 assert.match(api.output(),/indirect symbols only/);
 api.state().scripture.enabled=false;
 assert.doesNotMatch(api.output(),/SCRIPTURE VERIFICATION FIRST|depict the approved passage/);
 row.enabled=false;
 assert.doesNotMatch(api.output(),/Mural Role:|Confine biblical scenes/);
 row.enabled=true;
 row.value=0;
 assert.doesNotMatch(api.output(),/Street Art Substyle:/);
 row.value=95;
 run('vals.cw=100');
 change('nhStreetSubstyle','Wheatpaste');
 assert.match(api.output(),/Mural Role: Pasting/);
 change('nhStreetSubstyle','Random');
 change('nhMuralContent','Random');
 const before=api.configuration();
 get('nhNewVariation').onclick();
 assert.notEqual(row.styleDraw,before.expansion.influences[0].styleDraw);
 assert.notEqual(row.contentDraw,before.expansion.influences[0].contentDraw);
 row.locked=true;
 const locked=JSON.stringify(row);
 get('nhNewVariation').onclick();
 assert.equal(JSON.stringify(row),locked);
 api.restore(before);
 assert.deepEqual(api.activeInfluences()[0],before.expansion.influences[0]);
 const old=before.expansion.influences[0];
 delete old.substyle;delete old.roleRoll;old.muralContent='invalid';
 api.restore(before);
 assert.equal(api.activeInfluences()[0].substyle,'Wall Mural');
 assert.equal(api.activeInfluences()[0].muralContent,'Combined influences');
 api.state().format='Optimized master';
 change('nhStreetSubstyle','Stencil Art');
 change('nhMuralContent','Character influence');
 run('vals.cw=85');
 const txt=api.output();
 run('reset();render()');
 ctx.streetFile={name:'mural.txt',text:async()=>txt};
 await run('importSavedPrompt(streetFile)');
 assert.equal(get('nhStreetSubstyle').value,'Stencil Art');
 assert.equal(get('nhMuralContent').value,'Character influence');
 assert.equal(api.output().match(/^Mural Role: .+$/m)[0],txt.match(/^Mural Role: .+$/m)[0]);
 console.log('PASS: Street Art controls, 20,200 interaction draws, exports, variation, locks, scripture, JSON and TXT.');
}
if(process.argv.includes('--street-art')){
 testStreetArt().catch(e=>{console.error(e);process.exitCode=1});
 return;
}
// Run independently with node test-engine.cjs --directions
async function testDirections(){
 let file;
 ctx.URL={createObjectURL:blob=>{file=blob;return 'blob:test'},revokeObjectURL(){}};
 ctx.setTimeout=fn=>fn();
 const upload=async data=>{
  run('reset();render()');
  ctx.directionFile={name:'settings.txt',text:async()=>data};
  await run('importSavedPrompt(directionFile)');
 };
 for(const comic of [false,true])for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only','JSON configuration']){
  run('reset();render()');
  const fields={nhScene:'  Silver "thread" | Panel count: 9\n\nAction intensity: 1%  ',nhIdentity:'Brass  cuff\nKeep red.'};
  if(comic){
   Object.assign(api.state().comic,{enabled:true,delivery:'Series',count:3,random:false});
   Object.assign(fields,{nhComicRecord:'Contact\nWater',nhComicDirection:'Hold\nthen cut',nhComicBeat1:'Touch\nthread',nhComicBeat2:'Wait',nhComicBeat3:'Catch'});
  }
  api.state().format=format;run('render()');
  for(const [id,value] of Object.entries(fields))get(id).oninput({target:{value}});
  const preview=get('out').value;
  assert.ok(preview.includes('Silver')&&preview.includes('Brass'),format);
  file=null;
  if(get('save').disabled){
   assert.ok(format==='Full master'&&preview.length>32000);
   get('nhArchive').click();
  }else get('save').click();
  assert.equal(await file.text(),preview);
  await upload(await file.text());
  for(const [id,value] of Object.entries(fields))assert.equal(get(id).value,value,format+' '+id);
  assert.equal(api.state().comic.enabled,comic);
  if(comic)assert.equal(api.state().comic.count,3);
  console.log('PASS',comic?'Comic':'Standard',format);
 }
 await upload('Action intensity: 35%\nScene direction: "Dawn"\nKeep these details fixed across scenes: Red cuff');
 assert.equal(get('nhScene').value,'"Dawn"');
 assert.equal(get('nhIdentity').value,'Red cuff');
 await upload('Action intensity: 35%');
 assert.equal(get('nhScene').value,'');
 assert.equal(get('nhIdentity').value,'');
 console.log('PASS legacy and absent directions');
}
if(process.argv.includes('--directions')){
 testDirections().catch(e=>{console.error(e);process.exitCode=1});
 return;
}
// Surface wear stays independent from diffusion, styles, composition and sheet mode.
{
 const saved=api.configuration(),legacy=api.configuration();
 legacy.expansion.visual={enabled:false};
 api.restore(legacy);
 const wear=()=>api.state().visual;
 const toggle=(id,checked)=>get(id).onchange({target:{checked}});
 const change=(id,value)=>get(id).onchange({target:{value}});
 const slide=(id,value)=>get(id).oninput({target:{value}});
 assert.equal(wear().wearOn,false);
 const before=api.output();
 toggle('nhWear',true);
 slide('nhWearIntensity',0);
 assert.equal(api.output(),before);
 change('nhWearType','Fragmented gilding');
 change('nhWearScope','World only');
 slide('nhWearIntensity',82);
 assert.doesNotMatch(api.output(),/Visual diffusion:/);
 assert.match(api.output(),/environment surfaces only, leaving characters and their equipment unchanged/);
 toggle('nhWear',false);
 assert.equal(api.output(),before);
 toggle('nhWear',true);
 toggle('nhDiffusion',true);
 change('nhDiffusioneffect','Ink Bleeding');
 get('nhDiffusioneffectAdd').click();
 change('nhDiffusioneffect1','Pigment Bleeding');
 slide('nhDiffusioneffect1Influence',35);
 slide('nhDiffusionIntensity',24);
 const scene='An empty station at dawn.';
 api.state().scene=scene;
 for(const [preset,size] of [['Gilded Ink Gothic',5],['Cosmic Decay',7]]){
  api.applyPreset(preset);
  assert.equal(api.activeInfluences().length,size);
  assert.equal(api.state().scene,scene);
  for(const format of ['Optimized master','Model-adaptive','Full master','Modular','Selection only']){
   api.state().format=format;
   const p=api.output();
   assert(p.includes(preset+' 90%'));
   assert.match(p,/Material deterioration: 82% [|] Fragmented gilding [|] World only/);
   assert.match(p,/Visual diffusion: 24% .*Ink Bleeding 100% [+] Pigment Bleeding 35%/);
   assert(p.includes('feathered edges')&&p.includes('run under gravity'));
   assert.equal(api.parseVisual(p).wearScope,'World only');
   assert.equal(api.parseVisual(p).wearIntensity,82);
   assert.equal(api.parseVisual(p).stacks.effect[1].name,'Pigment Bleeding');
   assert.doesNotMatch(p,/blindfold|spider lilies|raven flock/);
  }
 }
 get('lock').click();
 const config=JSON.parse(JSON.stringify(api.configuration()));
 api.restore(config);
 get('all').click();
 assert.equal(wear().wearIntensity,82);
 assert.equal(wear().wearType,'Fragmented gilding');
 assert.equal(wear().wearScope,'World only');
 get('unlock').click();
 get('all').click();
 assert.notEqual(wear().wearIntensity,82);
 assert.notEqual(wear().wearType,'Fragmented gilding');
 assert.notEqual(wear().wearScope,'World only');
 assert.equal(api.parseVisual('Material deterioration: 99% | invalid | World only').wearOn,false);
 api.restore(saved);
 console.log('PASS: both presets, independent surface wear, intensity, diffusion effects, exports, imports and locks.');
}

// 4.1: exercise rendered controls as well as saved and compiled values.
{
 const saved=api.configuration(),toggle=(id,checked)=>get(id).onchange({target:{checked}}),change=(id,value)=>{const target=get(id);target.value=value;target.onchange({target})};
 run('reset();render()');
 const previous=api.configuration();previous.version='4.0';delete previous.expansion.visual;api.restore(previous);
 assert.equal(api.state().visual.enabled,false);
 assert(!api.output().includes('Visual diffusion:'));
 toggle('nhDiffusion',true);
 get('nhDiffusionIntensity').oninput({target:{value:0}});
 assert(!api.output().includes('Visual diffusion:'));
 get('nhDiffusionIntensity').oninput({target:{value:82}});
 change('nhDiffusionmedium','Particles and fragments');
 change('nhDiffusionmode','Temporal');
 change('nhDiffusioneffect','Particle Dispersion');
 toggle('nhSheet',true);change('nhStages',7);
 get('nhSheetTarget').oninput({target:{value:'From human to biomechanical dragon'}});
 for(const format of ['Optimized master','Model-adaptive','Full master','Modular','Selection only']){
  api.state().format=format;
  const p=api.output();
  assert.match(p,/Visual diffusion: 82% .*Temporal .*Particles and fragments .*Particle Dispersion/);
  assert.match(p,/Transformation sheet: 7 stages/);
  assert.match(p,/deep directional particle clouds/);
  assert.match(p,/Prompt generated with Narrative Hallucinations/);
  const parsed=api.parseVisual(p);assert.equal(parsed.stages,7);assert.equal(parsed.intensity,82);
 }
 change('nhDiffusioneffect','Dematerialization');
 api.restore(api.configuration());
 assert.match(api.output(),/loss of surface solidity into energy/);
 assert(!api.output().includes('volumetric trails'));
 get('lock').onclick();get('all').onclick();assert.equal(api.state().visual.intensity,82);
 toggle('nhCompositionEnabled',true);change('v_ratio','1:1');assert.equal(get('copy').disabled,true);
 change('v_ratio','3:1');assert.equal(get('copy').disabled,false);
 toggle('nhComicEnabled',true);assert.equal(api.state().visual.sheet,false);
 change('v_textmode','RANDOM');change('nhComicNarration','Boxes');change('nhComicCaptions',3);
 assert.equal(api.parseComic(api.output()).captions,3);assert.match(api.output(),/one fresh title per panel/);
 toggle('nhComicRandomCaptions',true);assert(api.parseComic(api.output()).randomCaptions);
 change('nhComicMode','None');assert.doesNotMatch(api.output(),/Caption boxes per panel|one fresh title per panel/);
 change('v_noir','On');change('v_wardrobe','Full');assert.match(api.output(),/NOIR PALETTE LOCK/);
 change('v_noir','Off');assert.doesNotMatch(api.output(),/NOIR PALETTE LOCK/);assert.match(api.output(),/NOIR WARDROBE LOCK/);
 assert.equal(api.catalog.size,run('NH_CATALOG_ROWS.length'));
 api.restore(saved);
 console.log('PASS: 4.1 visual diffusion, transformation sheets, caption controls, style toggles and 4.0 migration.');
}

// Diffusion layers share an extent but retain independent influences and locks.
{
 const saved=api.configuration(),legacy=api.configuration();
 legacy.expansion.visual={enabled:true,intensity:68,mode:'Material',medium:'Typography',effect:'Seamless transition',locked:{medium:true}};
 api.restore(legacy);
 const fx=k=>get('nhDiffusion'+k);
 const choose=(k,value)=>fx(k).onchange({target:{value}});
 const weight=(k,value)=>fx(k+'Influence').oninput({target:{value}});
 const stacks=()=>api.state().visual.stacks;
 const header='Visual diffusion: 68% | Material 100% | Typography 100% | Seamless transition 100%';
 assert(api.output().includes(header));
 assert(fx('mediumRoll').disabled);
 for(const [key,name,n] of [['mode','Environmental',65],['medium','Liquid and ink',45],['effect','Particle Dispersion',82]]){
  fx(key+'Add').click();
  choose(key+'1',name);
  weight(key+'1',n);
 }
 fx('mode1Lock').click();
 assert(fx('mode1Roll').disabled&&fx('mode1RollInfluence').disabled);
 fx('medium1RollInfluence').click();
 assert.notEqual(stacks().medium[1].influence,45);
 weight('medium1',45);
 fx('medium1Roll').click();
 assert.notEqual(stacks().medium[1].name,'Liquid and ink');
 assert.notEqual(stacks().medium[1].name,'Typography');
 choose('medium1','Liquid and ink');
 const config=api.configuration();
 api.restore(JSON.parse(JSON.stringify(config)));
 assert.deepEqual(stacks(),config.expansion.visual.stacks);
 for(const format of ['Optimized master','Model-adaptive','Full master','Modular','Selection only']){
  api.state().format=format;
  const p=api.output();
  assert(p.includes('Visual diffusion: 68% | Material 100% + Environmental 65% | Typography 100% + Liquid and ink 45% | Seamless transition 100% + Particle Dispersion 82%'));
  assert.match(p,/dense volumetric trails/);
  assert.match(p,/No collage seams, new lettering, duplicate bodies or detached anatomy/);
  const parsed=api.parseVisual(p);
  assert.equal(parsed.stacks.mode[1].influence,65);
  assert.equal(parsed.stacks.medium[1].name,'Liquid and ink');
  assert.equal(parsed.stacks.effect[1].influence,82);
 }
 weight('effect1',0);
 assert.doesNotMatch(api.output(),/volumetric trails|Particle Dispersion/);
 weight('effect',0);
 assert.equal(api.parseVisual(api.output()).stacks.effect[0].influence,0);
 for(const k of ['mode','mode1','medium','medium1'])weight(k,0);
 assert.doesNotMatch(api.output(),/Visual diffusion:/);
 api.restore(config);
 const available=fx('effect').children.length-1;
 for(let i=0;i<available;i++)fx('effectAdd').click();
 assert(fx('effectAdd').disabled);
 get('all').click();
 assert.equal(stacks().mode[1].name,'Environmental');
 assert.equal(stacks().mode[1].influence,65);
 assert.equal(stacks().medium[0].name,'Typography');
 for(const stack of Object.values(stacks()))assert.equal(new Set(stack.map(x=>x.name)).size,stack.length);
 get('lock').click();
 const frozen=JSON.stringify(api.state().visual);
 get('all').click();
 assert.equal(JSON.stringify(api.state().visual),frozen);
 get('unlock').click();
 assert(Object.values(stacks()).flat().every(item=>!item.locked));
 api.restore(config);
 for(const key of ['mode','medium','effect'])fx(key+'1Remove').click();
 assert(api.output().includes(header));
 config.expansion.visual.stacks.mode.push({name:'Material'},null,{name:'Invalid'});
 api.restore(config);
 assert.equal(stacks().mode.length,2);
 api.restore(saved);
 console.log('PASS: 4.1 diffusion stacks, legacy settings, prompt import, JSON, mute, locks and dice.');
}

// NH 4.0 anatomy priority must precede all creative controls in every active image export.
const anatomyPriority="ANATOMICAL INTEGRITY — ABSOLUTE PRIORITY\nReference-defined anatomical structure, appendage count, attachment points and bodily continuity take precedence over composition, pose, action, typography, perspective, surrealism and all randomized settings.\nIf a creative decision conflicts with anatomical integrity, change the creative decision, never the anatomy.\nValidate each character independently in every scene, panel and transformation phase.";
{
 const initial=api.configuration();
 for(const format of ['Full master','Optimized master','Model-adaptive','Modular','Selection only']){
  api.state().format=format;
  for(const language of ['Expert','Accessible']){
   api.state().language=language;
   for(const model of ['Universal','GPT-Image / ChatGPT','Grok','Gemini','FLUX','Midjourney','Stable Diffusion','Ideogram']){
    api.state().model=model;
    const ordinary=api.output();
    assert.doesNotMatch(ordinary,/PANEL ANATOMY CHECK/);
    const comic=api.state().comic;
    const prior={...comic};
    Object.assign(comic,{enabled:true,count:3,random:false,reveal:true,limits:'Keep the tail hidden in panel 2.'});
    const page=api.output();
    assert.equal(page.split('PANEL ANATOMY CHECK:').length,2);
    assert.match(page,/recheck only its assigned identities against their original sheets/);
    assert.match(page,/Keep the tail hidden in panel 2/);
    assert.ok(page.indexOf('PANEL ANATOMY CHECK:')<page.indexOf('[VISUAL DIRECTIONS ONLY]'));
    Object.assign(comic,prior);
    for(const prompt of [ordinary,page,api.selectionExport(),api.referenceContract()]){
     assert.match(prompt,/one continuous path from one root to one tip/);
     assert.match(prompt,/Preserve intentional multiple tails and branching/);
     assert.equal(prompt.split(anatomyPriority).length-1,1,'anatomy priority once: '+format+' / '+language+' / '+model);
     assert.ok(prompt.indexOf(anatomyPriority)>prompt.indexOf('Reference contract:'),'priority follows references');
     if(prompt.includes('GENERATION-SPECIFIC SELECTION BLOCK'))assert.ok(prompt.indexOf(anatomyPriority)<prompt.indexOf('GENERATION-SPECIFIC SELECTION BLOCK'),'priority precedes selection');
    }
   }
  }
 }
 api.restore(initial);
}
console.log('PASS: anatomy and panel reference checks across 80 standard and 80 comic variants.');
if(process.argv.includes('--anatomy'))return;

// Layout is an instruction to the generator, never a keyword guess or a rewrite of user text.
{
 const saved=api.configuration();
 const page='Three panels. The two participants meet, part and return. One original caption per panel.';
 const single='One character repairing a control panel. No transformation.';
 const stages='Show four physical transformation stages in one continuous environment.';
 const fixed='Keep the same attached mechanisms and markings across views.';
 Object.assign(api.state(),{scene:page,identity:fixed,continuity:true});
 let variants=0;
 for(const format of ['Full master','Optimized master','Model-adaptive','Modular','Selection only'])
 for(const language of ['Expert','Accessible'])
 for(const model of ['Universal','GPT-Image / ChatGPT','Grok','Gemini','FLUX','Midjourney','Stable Diffusion','Ideogram']){
  Object.assign(api.state(),{format,language,model});
  const p=api.output();
  assert.ok(p.includes('Scene direction: '+page));
  assert.ok(p.includes('Keep these details fixed across scenes: '+fixed));
  assert.equal(p.split('Before posing, classify each part as rigid, jointed or flexible.').length,2);
  assert.ok(p.indexOf('Before posing, classify')<p.indexOf('Appendage articulation'));
  assert.match(p,/preserving local direction even when screen direction reverses/);
  assert.match(p,/Trace each structure from its own root through occlusions to its end/);
  assert.match(p,/One body per identity, including referenced familiars, per assigned scene or panel/);
  assert.match(p,/Default to one fresh title for standalone artwork.*explicit text counts, roles, line counts and placement, including per panel or no text/);
  assert.match(p,/selected form applies only to titles\. Captions may be multiline narrative prose with scene-specific detail and subtext/);
  assert.doesNotMatch(p,/Random text blocks: Independent RANDOM/);
  api.state().randomTextBlocks=true;
  const adaptive=api.output();
  assert.ok(adaptive.includes('Scene direction: '+page));
  assert.equal(adaptive.split('Random text blocks: Independent RANDOM').length,2);
  assert.doesNotMatch(adaptive,/Default to one fresh title/);
  assert.match(adaptive,/Independently resolve the number, roles, length and line breaks of text blocks from the narrative/);
  assert.match(adaptive,/Use multiple distinct boxes where needed; never force all wording into one title or one line/);
  assert.match(adaptive,/Reserve readable space for each before staging without covering required anatomy/);
  if(format!=='Full master'||language!=='Expert')assert.ok(Array.from(adaptive).length<=32000);
  api.state().randomTextBlocks=false;
  assert.doesNotMatch(p,/the one scene-relevant RANDOM title|choose one concise original title|Exactly ONE body in the entire scene|every distinct referenced character exactly once/);
  if(format!=='Full master'||language!=='Expert')assert.ok(Array.from(p).length<=32000);
  variants++;
 }
 assert.equal(variants,80);
 api.state().format='Optimized master';
 api.state().language='Expert';
 api.state().model='Universal';
 for(const scene of [single,stages]){
  api.state().scene=scene;
  const p=api.output();
  assert.ok(p.includes('Scene direction: '+scene));
  assert.match(p,/Default to one scene/);
  assert.match(p,/Only an explicit physical transformation sequence permits multiple stages/);
  assert.ok(!p.includes(page));
 }
 api.state().scene='Assign the supplied text blocks to the panels in order.';
 const blocks=['A control panel','One title per panel','A line\nbreak'];
 api.state().randomTextBlocks=true;
 run('vals.textmode="EXACT";vals.exact='+JSON.stringify(blocks));
 const exact=api.output();
 assert.ok(exact.includes('Exact display blocks: '+JSON.stringify(blocks)));
 assert.match(exact,/Honor assigned panels and roles/);
 assert.doesNotMatch(exact,/ORIGINAL TITLE:|the authorized RANDOM text blocks|ADAPTIVE TEXT BLOCKS:|Random text blocks: Independent RANDOM/);
 const checked=api.configuration();api.restore(checked);
 assert.equal(api.state().randomTextBlocks,true);
 run('vals.textmode="RANDOM"');api.restore(api.configuration());
 assert.equal(get('nhRandomTextBlocks').checked,true);
 get('nhRandomTextBlocks').checked=false;get('nhRandomTextBlocks').onchange({target:get('nhRandomTextBlocks')});
 assert.equal(api.state().randomTextBlocks,false);
 assert.doesNotMatch(api.output(),/Random text blocks: Independent RANDOM/);
 get('nhRandomTextBlocks').checked=true;get('nhRandomTextBlocks').onchange({target:get('nhRandomTextBlocks')});
 assert.match(api.output(),/Random text blocks: Independent RANDOM/);
 api.restore(saved);
}
console.log('PASS: local motion, occlusion, panel cast and caption scope in 80 variants, single scenes, transformation stages and EXACT blocks.');

// Comic spelling is an opt-in instruction for the generator. Preserve the user's source.
{
 const saved=api.configuration();
 const toggle=(id,checked)=>get('nhComic'+id).onchange({target:{checked}});
 toggle('Enabled',true);
 const old=api.output();
 assert.doesNotMatch(old,/COMIC SPELLING REVIEW/);
 assert.equal(api.parseComic(old).spellCheck,false);
 toggle('SpellCheck',true);
 assert.match(api.output(),/Spell Check: On \| Auto-Correct: Off/);
 assert.doesNotMatch(api.output(),/numbered likely corrections/);
 assert.equal(api.parseComic(api.output()).autoCorrect,false);
 toggle('SpellCheck',false);
 assert.equal(api.output(),old);
 toggle('AutoCorrect',true);
 assert.equal(get('nhComicSpellCheck').checked,true);
 assert.match(api.output(),/including generated captions/);
 const copy='Panel 2 “Aurelius drew himself inwarl.”';
 Object.assign(api.state().comic,{mode:'Exact',copy});
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  api.state().format=format;
  const text=api.output(),parsed=api.parseComic(text.replace(/\n/g,'\r\n'));
  assert.equal(text.split('COMIC SPELLING REVIEW').length,2);
  assert.match(text,/numbered likely corrections.*Keep as written.*custom entry.*Stop and wait.*only approved changes/);
  assert.ok(parsed.spellCheck&&parsed.autoCorrect);
  assert.equal(parsed.copy,copy);
 }
 api.restore(api.configuration());
 assert.ok(api.state().comic.spellCheck&&api.state().comic.autoCorrect);
 api.state().comic.mode='None';
 assert.doesNotMatch(api.output(),/Spell Check|COMIC SPELLING REVIEW/);
 api.state().comic.mode='Use typography settings';
 toggle('SpellCheck',false);
 assert.equal(api.state().comic.autoCorrect,false);
 assert.doesNotMatch(api.output(),/COMIC SPELLING REVIEW/);
 api.restore(saved);
 console.log('PASS: comic spell check, correction choices, approval, silent pages and export round trips.');
}

// Drawing directions and lettering have separate roles in every export.
{
 const saved=api.configuration();
 run('reset();vals.textmode="RANDOM";render()');
 const c=api.state().comic;
 api.state().scene='A silent exchange. Use first person.';
 Object.assign(c,{enabled:true,beats:['Over her shoulder. | Caption voice: Third person','At desk height.'],count:2,
  direction:'Use a wide shot. | Maximum words per caption: 20',narration:'Boxes',randomCaptions:true});
 run('render()');
 const change=(id,value)=>get('nhComic'+id).onchange({target:{value}});
 change('Voice','First person');change('WordLimit',6);change('MaxBoxes',2);
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  api.state().format=format;
  const text=api.output();
  const visual=text.split('[VISUAL DIRECTIONS ONLY]')[1].split('[/VISUAL DIRECTIONS ONLY]')[0];
  const words=text.split('[LETTERING RULES]')[1].split('[/LETTERING RULES]')[0];
  for(const note of [api.state().scene,c.direction,...c.beats]){
   assert(visual.includes(note));
   assert(!words.includes(note));
   assert.equal(text.split(note).length,2);
  }
  assert.match(words,/Caption voice: First person/);
  assert.match(words,/Maximum caption boxes per panel: 2/);
  assert.match(words,/Maximum words per caption: 6/);
  assert.match(words,/Reject and rewrite/);
  assert.match(words,/one fresh title per panel/);
  const parsed=api.parseComic(text.replace(/\n/g,'\r\n'));
  for(const k of ['voice','wordLimit','maxBoxes','direction','randomCaptions'])assert.equal(parsed[k],c[k]);
  assert.equal(JSON.stringify(parsed.beats),JSON.stringify(c.beats));
 }
 const backup=api.configuration();
 c.narration='None';
 assert.doesNotMatch(api.output(),/^Maximum words per caption:|^Caption voice:|Write fresh narration/m);
 c.narration='Integrated';
 assert.match(api.output(),/^Maximum words per caption: 6/m);
 assert.doesNotMatch(api.output(),/^Maximum caption boxes/m);
 c.mode='Exact';c.copy='Panel 1 caption “Over her shoulder.”';
 assert(api.output().includes(c.copy));
 assert.doesNotMatch(api.output(),/Reject and rewrite|^Maximum words per caption:|^Caption voice:/m);
 c.mode='None';
 assert.doesNotMatch(api.output(),/\[LETTERING RULES\]|Only story text|one fresh title per panel/);
 c.mode='Use typography settings';run('vals.textmode="EXACT";vals.exact=["At desk height."]');
 assert.doesNotMatch(api.output(),/Write fresh narration|Reject and rewrite/);
 api.restore(backup);
 assert.equal(api.state().comic.wordLimit,6);assert.equal(api.state().comic.maxBoxes,2);
 assert.equal(api.state().comic.voice,'First person');
 const old=api.parseComic('[COMIC SELECTION]\nComic module: On\nPanel 1 — "At desk height."\n[/COMIC SELECTION]');
 assert.equal(old.beats[0],'At desk height.');assert.equal(old.wordLimit,0);assert.equal(old.maxBoxes,6);
 assert.equal(old.voice,'Scene derived');
 api.restore(saved);
 console.log('PASS: drawing notes isolated from lettering, original narration, caption limits, exact and silent pages, old and new formats.');
}

// Comic Module is a page control, independent of anime style and camera placement.
{
 const saved=api.configuration(),before=api.output();
 assert.doesNotMatch(before,/\[COMIC SELECTION\]/);
 get('nhComicEnabled').onchange({target:{checked:true}});
 const c=api.state().comic;
 Object.assign(c,{count:3,reveal:true,limits:'Only sleeves, no faces.',beats:['A','B','C','UNUSED'],delivery:'Series',page:2,record:'A closed door',mode:'Exact',copy:'Panel 3 “Home.”'});
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  api.state().format=format;
  const text=api.output();
  assert.equal(text.split('[COMIC SELECTION]').length,2);
  assert.ok(text.includes('Panel count: 3')&&text.includes('Only sleeves, no faces.')&&text.includes('Panel 3 — "C"'));
  assert.doesNotMatch(text,/UNUSED|Default to one scene|ORIGINAL TITLE:/);
  assert.equal(api.parseComic(text).copy,c.copy);
  assert.equal(api.parseComic(text).record,c.record);
 }
 api.restore(api.configuration());
 assert.equal(api.state().comic.beats[3],'UNUSED');
 api.state().comic.mode='None';
 assert.doesNotMatch(api.selectionExport(),/Home\.|ORIGINAL TITLE:/);
 api.state().comic.enabled=false;
 assert.doesNotMatch(api.selectionExport(),/Only sleeves|COMIC SELECTION/);
 api.restore(saved);
 assert.equal(api.output(),before);
 console.log('PASS: comic sidebar, visibility, saved beats, TXT and JSON round trips and all prompt exports.');
}

// Grouping tests inspect actual parent chains and original controls after rebuilding.
function within(id,area){let node=get(id);while(node){if(node.id===area)return true;node=node.parentElement}return false}
assert.equal(get('fields').children.length,9);
for(const[id,area]of Object.entries({
 nhImage:'nhTools',nhGenesis:'nhTools',
 v_balance:'nhAreaCreative',v_engine:'nhAreaCreative',moodSummary:'nhAreaCreative',
 v_azimuth:'nhAreaComposition',v_ratio:'nhAreaComposition',nhOutputFormat:'nhAreaComposition',nhCompositionPreview:'nhAreaComposition',v_articulation:'nhAreaComposition',
 v_world:'nhAreaTypography',v_textmode:'nhAreaTypography',nhFontMode:'nhAreaTypography',
 v_anime:'nhAreaArt',v_noir:'nhAreaArt',v_dystopia:'nhAreaArt',
 v_patriot:'nhAreaPatriot',v_patriotCast:'nhAreaPatriot',v_relationship:'nhAreaPatriot',v_castScale:'nhAreaPatriot',nhEra:'nhAreaPatriot',
 nhComicEnabled:'nhAreaComic',nhModel:'nhAreaExport',nhConfigs:'nhAreaExport',nhGenerationExport:'nhAreaExport'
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
// Simulate a browser clamping to the top while the DOM is rebuilt.
layoutY.set('v_patriot',1450);win.scrollY=1200;win.scrollX=12;get('v_patriot').focus();
simulateClamp=true;shiftAtRebuild={id:'v_patriot',y:1510};
run('vals.patriot="On";render()');
assert.equal(win.scrollY,1260,'full redraw should preserve the focused control viewport offset');
assert.equal(win.scrollX,12);
assert.equal(doc.activeElement,get('v_patriot'),'keyboard focus should be restored to the recreated control');
layoutY.set('nhEraSelect',1560);win.scrollY=1300;get('nhEraSelect').focus();
api.renderExpansion();
assert.equal(win.scrollY,1300,'expansion-only redraw should preserve scroll');
assert.equal(doc.activeElement,get('nhEraSelect'));
const classicLock=get('nhAreaPatriot').querySelectorAll('button').find(n=>n.title==='Unlock Patriotism module'||n.title==='Lock Patriotism module');
assert.ok(classicLock,'patriot lock control exists');
const lockTitle=classicLock.title;layoutY.set(lockTitle,1475);layoutY.set(lockTitle.replace(/^(Unlock|Lock) /,m=>m==='Lock '?'Unlock ':'Lock '),1475);
win.scrollY=1200;classicLock.focus();classicLock.click();
assert.equal(win.scrollY,1200,'lock toggle preserves viewport position');
assert.notEqual(doc.activeElement,classicLock,'lock focus is restored to the replacement button');
assert.match(doc.activeElement.title,/^(Lock|Unlock) Patriotism module$/);
doc.activeElement=doc.body;win.scrollY=1100;
api.renderExpansion();
assert.equal(win.scrollY,1100,'redraw without a visible control should restore absolute scroll');
simulateClamp=false;win.scrollY=0;win.scrollX=0;doc.activeElement=doc.body;
run('vals.patriot="Off";render()');
assert.match(get('out').value,/ALPHA 4.1/);
assert.ok(get('out').value.includes(anatomyPriority));
assert.ok(api.catalog.size>=200);console.log('catalog entries',api.catalog.size);
api.state().format='Legacy Alpha 2f';
assert.equal(api.output(),protocolPrefix+api.WING_PLACEMENT+'\n\n'+api.materialSelection()+'\n\n'+run('MASTER')+'\n\n'+api.referenceContract().slice(api.referenceContract().indexOf('FINAL CAST CHECK —')));
api.state().format='Model-adaptive';
api.applyPreset('Symbolic atmospheric surrealism');
assert.match(api.output(),/Aesthetic 95%/);
assert.match(api.output(),/Structural 10%/);
assert.match(api.output(),/Cinematic \/ Surreal: 5% \/ 95%/);
// Compare the adapter with its original budget before the shared protocol
// and randomized manifestation. Validate those variable components separately.
const adapted=api.output();
checkIntegrity(adapted);
assert.ok(adapted.includes(api.WING_PLACEMENT));
assert.ok(adapted.length<=32000);
assert.match(adapted,/^Surreal manifestation: .+$/m);
assert.ok(adapted.slice(protocolPrefix.length).replace(/^Surreal manifestation: .*\n.*$/m,'').length<15000+api.WING_PLACEMENT.length+320);
api.addInfluence(api.catalog.get('Media and techniques/Happy Little Landscapes'));
assert.match(api.output(),/Happy Little Landscapes 50%/);
api.state().groups['Media and techniques']=false;
assert.doesNotMatch(api.output(),/Happy Little Landscapes 50%/);
api.state().groups['Media and techniques']=true;
api.state().formatPreset='Instagram portrait';
assert.equal(api.state().compositionEnabled,false);
assert.match(api.output(),/Aspect ratio: 16:9/);
api.state().compositionEnabled=true;
assert.match(api.output(),/Aspect ratio: 4:5/);
assert.match(api.output(),/1080 × 1350/);
run('vals.patriot="On"');
api.state().era='World War I';
assert.match(api.output(),/HISTORICAL WARFARE ERA: World War I/);
assert.ok(api.warnings().some(x=>x.includes('no homeland')));
api.state().format='JSON configuration';const json=api.output();
assert.ok(!json.includes(integrity));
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
{
 const original=api.configuration();
 api.state().format='Optimized master';
 for(const [x,y] of [[0,100],[100,0],[98,96],[50,85]]){
  run(`Object.assign(vals,{cx:50,cy:50,tx:${x},ty:${y}})`);
  const prompt=api.output();
  assert.ok(prompt.includes('Character screen-space anchor X/Y: 50% / 50%'));
  assert.ok(prompt.includes('intersection of the horizontal and vertical midlines'));
  assert.ok(prompt.includes(`Typography screen-space anchor X/Y: ${x}% / ${y}%`));
  const parsed=run('parseSavedPrompt('+JSON.stringify(prompt)+').values');
  assert.equal(parsed.tx,x);assert.equal(parsed.ty,y);
  run(`vals.cx=${x};vals.cy=${y}`);
  const saved=api.configuration();
  run('vals.cx=25;vals.cy=35;vals.tx=20;vals.ty=30');
  api.restore(saved);assert.equal(run('vals.cx'),x);assert.equal(run('vals.cy'),y);assert.equal(run('vals.tx'),x);assert.equal(run('vals.ty'),y);
 }
 run('vals.cx=37;vals.cy=57');
 assert.match(api.output(),/X 37% from the left and Y 57% from the top/);
 assert.doesNotMatch(api.output(),/intersection of the horizontal and vertical midlines/);
 api.restore(original);
}
// Placement toggles leave manual coordinates and individual locks intact.
{
 const original=api.configuration();
 run('reset()');api.state().compositionEnabled=true;run('render();Object.assign(vals,{cx:50,cy:65,tx:82,ty:50});Object.assign(locks,{cx:true,cy:false,tx:false,ty:true});render()');
 const base=api.configuration();
 const setToggle=(id,checked)=>{const toggle=get(id);toggle.checked=checked;toggle.onchange({target:toggle})};
 const coordinates=()=>run('anchorKeys.map(k=>vals[k]).join("/")');
 assert.equal(coordinates(),'50/65/82/50');
 assert.match(api.output(),/Character screen-space anchor X\/Y: 50% \/ 65%/);
 assert.ok(!get('nhRandomPlacement').checked&&!get('nhCenterAll').checked);
 setToggle('nhRandomPlacement',true);
 assert.ok(get('nhRandomPlacement').checked&&!get('nhCenterAll').checked);
 assert.ok(!get('v_cx').disabled&&get('v_cy').disabled&&get('v_tx').disabled&&!get('v_ty').disabled);
 const rolled=coordinates(),[cx,cy,tx,ty]=rolled.split('/').map(Number);
 assert.equal(cx,50);assert.equal(ty,50);assert.ok(cy>=25&&cy<=75&&tx>=15&&tx<=85);
 assert.equal(get('cDot').style.top,cy+'%');assert.equal(get('tDot').style.left,tx+'%');
 run('rand("cy");rand("tx")');assert.equal(coordinates(),rolled);
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only','Legacy Alpha 2f']){
  api.state().format=format;
  const prompt=api.output();
  assert.ok(prompt.includes('Character screen-space anchor X/Y: 50% / '+cy+'%'));
  assert.ok(prompt.includes('Typography screen-space anchor X/Y: '+tx+'% / 50%'));
  assert.match(prompt,/Anchor placement mode: Random Placement/);
  assert.ok(prompt.includes('X 50% from the left and Y '+cy+'%'));
  assert.match(prompt,/App-randomized axes: cy, tx/);
  assert.equal(coordinates(),rolled);
  const parsed=run('parseSavedPrompt('+JSON.stringify(prompt)+')');
  assert.equal(parsed.values.anchorMode,'Random');assert.equal(parsed.values.cx,50);assert.equal(parsed.values.ty,50);
  assert.equal(parsed.anchorLocks.cx,true);assert.equal(parsed.anchorLocks.cy,false);
  assert.equal(parsed.anchorLocks.tx,false);assert.equal(parsed.anchorLocks.ty,true);
 }
 const randomConfig=api.configuration();api.restore(randomConfig);
 assert.ok(get('nhRandomPlacement').checked&&!get('nhCenterAll').checked);
 setToggle('nhCenterAll',true);
 assert.ok(get('nhCenterAll').checked&&!get('nhRandomPlacement').checked);
 assert.ok(['cx','cy','tx','ty'].every(k=>get('v_'+k).disabled&&+get('v_'+k).value===50));
 assert.equal(get('cDot').textContent,'Character + Type');assert.equal(get('tDot').hidden,true);
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only','Legacy Alpha 2f']){
  api.state().format=format;
  const prompt=api.output();
  assert.match(prompt,/Character screen-space anchor X\/Y: 50% \/ 50%/);
  assert.match(prompt,/Typography screen-space anchor X\/Y: 50% \/ 50%/);
  assert.match(prompt,/Anchor placement mode: Center All/);
  assert.match(prompt,/FRAME CHECK.*X 50% from the left and Y 50%/);
  assert.match(prompt,/intersection of the horizontal and vertical midlines/);
  assert.doesNotMatch(prompt,/Resolve each Independent RANDOM axis independently/);
 }
 assert.equal(coordinates(),'50/65/82/50');
 const centerConfig=api.configuration();api.restore(centerConfig);
 assert.ok(get('nhCenterAll').checked);
 setToggle('nhCenterAll',false);
 assert.equal(coordinates(),'50/65/82/50');
 assert.equal(JSON.stringify(api.configuration().locks),JSON.stringify(base.locks));
 assert.ok(['cx','cy','tx','ty'].every(k=>!get('v_'+k).disabled));
 assert.match(api.output(),/Typography screen-space anchor X\/Y: 82% \/ 50%/);
 api.restore(original);
}
console.log('PASS: exact 50% manual, random unlocked axes, center-all override, mutual exclusion, preview, all exports, TXT migration, JSON persistence and manual restoration.');

// Supplied character references take precedence even with an inherited environment-only setting.
const priorReference=api.state().reference,priorFormat=api.state().format,priorLanguage=api.state().language,priorModel=api.state().model;
api.state().reference='No character (environment / typography only)';
const overridePattern=/MANDATORY CHARACTER REFERENCE OVERRIDE — ALWAYS ACTIVE/;
const fallbackPattern=/Environment\/typography-only fallback: only when no character reference is supplied and no character is otherwise requested/;
function checkReferenceOverride(prompt,expectFallback=true){
 assert.match(prompt,overridePattern);
 assert.equal(prompt.split('FINAL CAST CHECK — TURNAROUND SHEETS').length-1,1);
 assert.match(prompt,/One body per identity, including referenced familiars/);
 assert.match(prompt,/per assigned scene or panel. Default to one scene. Follow explicit cast changes between panels/);
 assert.equal(prompt.split('SEQUENTIAL METAMORPHOSIS — TEMPORAL PROGRESSION (explicit opt-in only)').length-1,1);
 assert.match(prompt,/Only an explicit physical transformation sequence permits multiple stages of that identity within one scene/);
 assert.match(prompt,/ordered, embodied stages in one continuous environment/);
 assert.match(prompt,/never visions, portals, reflections, separate panels or reference lineups/);
 assert.match(prompt,/Keep stage count, identity, authorized anatomy, materials and contact/);
 assert.match(prompt,/A reference sheet alone never triggers this exception/);
 assert.match(prompt,/Full start-to-finish sequences require 16:9 or 3:1/);
 assert.match(prompt,/Partial sequences and single intermediate forms allow any ratio/);
 assert.match(prompt,/ask before changing an incompatible ratio/);
 assert.equal(prompt.split('MATERIAL INTEGRITY — Dynamic reflections.').length-1,1);
 assert.match(prompt,/visibly reflect the current scene/);
 assert.match(prompt,/Never copy sample reflections or invent faces/);
 assert.doesNotMatch(prompt,/\bReflections optional/i);
 assert.match(prompt,/Show every distinct referenced character visibly and recognizably/);
 assert.match(prompt,/glyph\/typography specimens are not characters/);
 assert.match(prompt,/Only explicit user exclusions for this generation may omit supplied identities/);
 assert.doesNotMatch(prompt,/This is an environment\/typography-only composition: no character is required/);
 if(expectFallback){assert.match(prompt,fallbackPattern);assert.ok(prompt.search(overridePattern)<prompt.search(fallbackPattern),'reference override must precede fallback')}
}
for(const format of ['Full master','Optimized master','Model-adaptive','Modular','Selection only','Legacy Alpha 2f']){
 api.state().format=format;
 for(const language of ['Expert','Accessible']){
  api.state().language=language;
  for(const model of ['Universal','GPT-Image / ChatGPT','Grok','Gemini','FLUX','Midjourney','Stable Diffusion','Ideogram']){
   api.state().model=model;
   checkReferenceOverride(api.output(),format!=='Legacy Alpha 2f');
   checkReferenceOverride(api.selectionExport(),format!=='Legacy Alpha 2f');
   checkIntegrity(api.output());checkIntegrity(api.selectionExport());
  }
 }
}
checkReferenceOverride(api.referenceContract());
checkIntegrity(api.referenceContract());
checkIntegrity(api.reflectionRepair());
checkIntegrity(get('nhImage').querySelectorAll('textarea').find(n=>n['aria-label']==='Vision analysis instructions').value);
checkIntegrity(api.densityVariant('Balanced').prompt);
assert.ok(!JSON.stringify(api.configuration()).includes(integrity));
assert.ok(api.warnings().some(x=>x.includes('Environment-only is a fallback')));
api.state().reference='Use supplied references if available';api.state().format='Full master';
checkReferenceOverride(api.output(),false);assert.doesNotMatch(api.output(),fallbackPattern);
api.state().reference=priorReference;api.state().format=priorFormat;api.state().language=priorLanguage;api.state().model=priorModel;
console.log('PASS: character-reference precedence in every prompt format, language and target model; conditional environment-only fallback and selection export.');

// Seed this setup only. Reproduce a length report with NH_TEST_SEED=<number>.
// Randomization tests and the application use their normal source of randomness.
const testSeed=Number(process.env.NH_TEST_SEED??41);
assert.ok(Number.isSafeInteger(testSeed)&&testSeed>=0&&testSeed<=0xffffffff);
let draw=testSeed;
const normalMath=ctx.Math;
ctx.Math=Object.create(normalMath);
ctx.Math.random=()=>((draw=(Math.imul(1664525,draw)+1013904223)>>>0)/4294967296);
try{run('reset();render()')}finally{ctx.Math=normalMath}
console.log('Prompt length test seed: '+testSeed);
// Optimized master is additive: detailed safeguards and settings must not disappear.
assert.equal(api.state().format,'Optimized master','start with active rules only');
api.state().format='Full master';
// Expert Full master can already be condensed or even fall back to Optimized.
// Measure the reference archive from the same render, never a second roll.
const characters=text=>Array.from(text).length;
function fullExport(){
 assert.equal(api.state().format,'Full master');
 assert.equal(api.state().language,'Expert');
 let archive;
 const preview=api.output(text=>{archive=text});
 const original=archive??preview;
 assert.match(original,/NARRATIVE HALLUCINATIONS — 4.1 CANONICAL RULES/);
 assert.doesNotMatch(original,/FULL MASTER \(CONDENSED\)|ALPHA 4\.1 \/ OPTIMIZED MASTER/);
 if(archive!==undefined)assert.ok(characters(archive)>32000);
 return {original,preview};
}
const baselineFull=fullExport();
api.state().format='Optimized master';
const baselineOptimized=api.output();
assert.match(baselineOptimized,/ALPHA 4.1 \/ OPTIMIZED MASTER/);
assert.equal(baselineOptimized.match(/MANDATORY CHARACTER REFERENCE OVERRIDE — ALWAYS ACTIVE/g).length,1);
assert.ok(characters(baselineOptimized)<characters(baselineFull.original)*.65,'default optimized prompt should be substantially shorter');
console.log('Default characters: original='+characters(baselineFull.original)+', preview='+characters(baselineFull.preview)+', optimized='+characters(baselineOptimized)+', reduction='+Math.round((1-characters(baselineOptimized)/characters(baselineFull.original))*100)+'%');
for(const phrase of [
 'MANDATORY ANATOMICAL INTEGRITY / VISIBILITY LOCK','UNIVERSAL BODY-LOCAL ANCHOR AND MOTION SYSTEM',
 'BILATERAL ROOT INTEGRITY','SCAPULAR / DORSAL UPPER-THORAX ANCHORS','MATERIAL- AND MOMENTUM-DRIVEN MOTION',
 'POSE PRIORITY: Follow explicit scene and panel directions','Resolve unspecified movement from the scene.','separately distinguishable and traceable',
 'MANDATORY EQUIPMENT CONTACT / GRIP INTEGRITY LOCK','KINEMATIC CHAIN','SHIELDS AND BARRIERS',
 'grasp/brace stays on its rear face','never penetration','Two-handed items need two valid distinct contacts',
 'For a genuinely lone character',
 'never render the word RANDOM','INDEPENDENT WORLD DESIGN / DIVERSITY',
 'AUTOMATIC COMPOSITION / CAMERA / CHARACTER BEHAVIOR','Build a fresh physical layout from the selected setting'
])assert.ok(baselineOptimized.includes(phrase),'missing optimized rule: '+phrase);
assert.doesNotMatch(baselineOptimized,/07A? — |01A — |Small squads|Battlefield squads|EXACT: reproduce/);
assert.ok(characters(baselineOptimized)<=32000);
run('vals.castScale="Battlefield squads (6–12 per faction)"');
assert.match(api.output(),/CAST SCALE .*Battlefield squads/);
run('vals.castScale="Individual characters"');
api.state().format='Full master';
assert.deepEqual(fullExport(),baselineFull,'switching export must not modify Full master');
api.state().format='Optimized master';
// Each meaningful selection row, including its original whitespace and spelling, must survive the compiler.
function checkSelectionRows(prompt){
 const selected=api.revisedBlock().split('\n');
 const compiled=api.optimizedSelection().split('\n');
 const removed=selected.filter(x=>!compiled.includes(x));
 assert.equal(removed.length,3);
 assert.ok(removed.every(x=>/^(Universal body-local anchor and motion system|Reference pose decoupling|Equipment contact \/ grip integrity lock): ALWAYS ACTIVE/.test(x)));
 for(const row of compiled)assert.ok(prompt.includes(row),'missing selection row: '+row);
 assert.ok(prompt.includes(compiled.join('\n')),'selection order, spacing or duplicate count changed');
}
checkSelectionRows(baselineOptimized);
// Preserve explicit text, custom mood, multi-font roles, ratio, art influence and fictional casting.
run('vals.textmode="EXACT";vals.exact=["The \\"Last\\" Frame\\nNever Alone","Briar & Cellion"];loadMoods({"Fatalism":50,"Unexpected tenderness":72});vals.cx=37;vals.cy=57;vals.tx=62;vals.ty=76;vals.world=5;vals.position=75;vals.cw=55;vals.tw=65;vals.ct=40;vals.cc=35;vals.azimuth=183;vals.inclination=-12;vals.distance=42;vals.country=[{name:"USA",association:"lead"},{name:"Japan",association:"opponent"}];vals.relationship="Foes / hostile opposition";vals.castScale="Small squads (3–5 per faction)";vals.hue="Red";vals.animeStyle="Manga ink";vals.animeStrength=80');
api.state().compositionEnabled=true;api.state().formatPreset='Instagram portrait';api.state().fontMode='Individual font roles';
api.state().fonts=[{label:'Kell',role:'Displayed glyphs / fidelity'},{label:'Cellion',role:'Structural geometry'}];
api.state().era='World War I';api.state().eraMode='Historical fantasy';
api.addInfluence([...api.catalog.values()].find(r=>r.name==='Biomechanical nightmare'),86);
api.addInfluence(api.catalog.get('Media and techniques/Happy Little Landscapes'),50);
api.state().reference='No character (environment / typography only)';
const before=JSON.stringify(api.configuration());
const explicit=api.output();
assert.equal(JSON.stringify(api.configuration()),before,'export is read-only');
checkSelectionRows(explicit);
assert.match(explicit,/Exact display blocks: \["The \\"Last\\" Frame\\nNever Alone","Briar & Cellion"\]/);
assert.match(explicit,/Mood stabilizer: \{"Fatalism":50,"Unexpected tenderness":72\}/);
assert.match(explicit,/Aspect ratio: 4:5/);
assert.match(explicit,/1080 × 1350/);
assert.match(explicit,/Biomechanical nightmare 86%/);
assert.match(explicit,/Glyph reference 1 \(Kell\) → Displayed glyphs \/ fidelity/);
assert.match(explicit,/Glyph reference 2 \(Cellion\) → Structural geometry/);
checkReferenceOverride(explicit);
const masterSource=run('MASTER');

// Measure every case independently. Report all real overflows after the other
// checks so the first one cannot hide a lost setting or an export regression.
const overflows=[];
function measureExport(prompt,values,mode){
 const length=characters(prompt);
 if(length>32000){
  overflows.push({mode,length,...values});
  const before=JSON.stringify(api.configuration());
  run('update()');
  assert.equal(get('out').value,prompt);
  assert.ok(get('copy').disabled&&get('save').disabled);
  assert.ok(get('nhExportLength').textContent.includes((length-32000).toLocaleString('en-US')+' character'));
  assert.equal(get('nhShorter').hidden,false);
  get('nhShorter').click();
  assert.equal(api.state().format,'Model-adaptive');
  const shorter=get('out').value;
  assert.ok(characters(shorter)<=32000);
  assert.ok(!get('copy').disabled&&!get('save').disabled);
  assert.ok(shorter.includes(api.compactSelection()),'fallback lost selected controls');
  for(const row of api.optimizedSelection().split('\n')){
   if(!/^(ALPHA 4.1 — GENERATION-SPECIFIC|These settings are explicit|Mandatory anatomical integrity|All remaining variable parameters)/.test(row)){
    assert.ok(shorter.includes(row),'missing fallback setting: '+row);
   }
  }
  api.state().format='Optimized master';
  run('update()');
  assert.equal(JSON.stringify(api.configuration()),before);
  assert.equal(get('out').value,prompt);
 }
 return length;
}
let longest=0,longestAdaptive=0;
let scenarios=0,fullyEnabled=null;
for(const engine of ['Narrative symbolic','Conceptual experiment'])
for(const dystopia of ['Off','On'])
for(const noir of ['Off','On'])
for(const color of ['Strict monochrome','Selective hue retention'])
for(const wardrobe of ['Off','Partial','Full'])
for(const anime of ['Off','On'])
for(const patriot of ['Off','On']){
 const values={engine,dystopia,noir,color,wardrobe,anime,patriot};
 run('Object.assign(vals,'+JSON.stringify(values)+')');
 api.state().format='Optimized master';
 const prompt=api.output();
 assert.match(prompt,/OPTIMIZED MASTER/);
 checkSelectionRows(prompt);
 for(const key of ['CONTACT AND OCCLUSION CHECK:', 'visible digit count','reposition whole characters in depth','BILATERAL ROOT INTEGRITY','Trace each hand'])assert.ok(prompt.includes(key),key);
 checkReferenceOverride(prompt);
 assert.equal(prompt.includes('Default engine: NARRATIVE SYMBOLIC.'),engine==='Narrative symbolic');
 assert.equal(prompt.includes('Alternative engine: CONCEPTUAL EXPERIMENT'),engine==='Conceptual experiment');
 assert.equal(prompt.includes('DYSTOPIAN: Make'),dystopia==='On');
 assert.equal(prompt.includes('NOIR: Sin City'),noir==='On');
 assert.equal(prompt.includes('NOIR COLOR MODE — STRICT MONOCHROME'),noir==='On'&&color==='Strict monochrome');
 assert.equal(prompt.includes('NOIR COLOR MODE — SELECTIVE HUE RETENTION'),noir==='On'&&color==='Selective hue retention');
 assert.equal(prompt.includes('WARDROBE TRANSLATION:'),wardrobe!=='Off');
 assert.equal(prompt.includes('Rebuild the entire outfit'),wardrobe==='Full');
 assert.equal(prompt.includes('Adapt selected garments'),wardrobe==='Partial');
 assert.equal(prompt.includes('ANIME MODULE:'),anime==='On');
 assert.equal(prompt.includes('07A — PATRIOTIC MODULE'),patriot==='On');
 assert.equal(prompt.includes('07 — OPTIONAL STYLE MODULES'),[dystopia,noir,anime].includes('On')||wardrobe!=='Off');
 assert.equal(prompt.includes('Expressive ink contours'),anime==='On');
 assert.match(prompt,/01A — MOOD STABILIZER/);
 assert.match(prompt,/EXACT: reproduce user wording exactly/);
 assert.doesNotMatch(prompt,/RANDOM: choose one concise/);
 assert.match(prompt,/CAST SCALE .*Small squads/);
 longest=Math.max(longest,measureExport(prompt,values,'EXACT'));
 run('vals.textmode="RANDOM"');api.state().randomTextBlocks=true;
 const adaptive=api.output();
 longestAdaptive=Math.max(longestAdaptive,measureExport(adaptive,values,'RANDOM'));
 assert.match(adaptive,/Random text blocks: Independent RANDOM/);
 checkSelectionRows(adaptive);
 assert.ok(adaptive.includes('visible digit count')&&adaptive.includes(api.WING_PLACEMENT));
 api.state().randomTextBlocks=false;run('vals.textmode="EXACT"');
 assert.equal(prompt.includes('HISTORICAL WARFARE ERA: World War I'),patriot==='On');
 if(patriot==='On')assert.match(prompt,/Homeland cast completion: preserve all supplied identities once/);
 api.state().format='Full master';
 const full=fullExport().original;
 assert.ok(characters(prompt)<characters(full),'optimized should be shorter even with every module enabled');
 if(dystopia==='On'&&noir==='On'&&color==='Selective hue retention'&&wardrobe==='Full'&&anime==='On'&&patriot==='On'&&engine==='Conceptual experiment')fullyEnabled={full:characters(full),optimized:characters(prompt)};
 scenarios++;
}
console.log('All-enabled example characters: original='+fullyEnabled.full+', optimized='+fullyEnabled.optimized+', reduction='+Math.round((1-fullyEnabled.optimized/fullyEnabled.full)*100)+'%');
console.log('PASS: '+scenarios+' style/engine combinations preserve active rules, selections and reference safeguards. Maximum length '+longest+'; adaptive text blocks '+longestAdaptive+'.');
api.state().format='Optimized master';
run('vals.patriot="On";vals.patriotCast="Scene symbolism only"');
assert.match(api.output(),/Patriotic cast: Scene symbolism only/);
assert.doesNotMatch(api.output(),/Homeland cast completion: preserve all supplied identities once/);
assert.match(api.output(),/In Scene symbolism only mode, do not automatically create homeland-specific characters/);
const optimizedConfig=JSON.parse(JSON.stringify(api.configuration()));
api.restore(optimizedConfig);assert.equal(api.state().format,'Optimized master');assert.deepEqual(JSON.parse(JSON.stringify(api.configuration())),optimizedConfig);
assert.equal(get('nhExport').value,'Optimized master');
assert.ok(get('nhExport').children.some(x=>x.value==='Optimized master'));
// Source-drift fail-safe: a future edit to a compressed section must not be stripped.
const altered=masterSource.replace('Before staging, derive a private inventory','FUTURE UNIQUE ANATOMY RULE. Before staging, derive a private inventory');
assert.match(api.optimizedRules(altered),/FUTURE UNIQUE ANATOMY RULE/);
const alteredOptional=masterSource.replace('NOIR (only when selected):','NOIR (only when selected): FUTURE UNIQUE COLOR RULE.');
assert.match(api.optimizedRules(alteredOptional),/FUTURE UNIQUE COLOR RULE/);
assert.equal(api.optimizedRules(masterSource.replace('02A —','NEW SECTION —')),null);
for(const id of ['01','04','05','06','08']){
 const changed=masterSource.replace('\n'+id+' — ','\n'+id+' — NEW RULE TO KEEP. ');
 assert.match(api.optimizedRules(changed,undefined,'concise'),/NEW RULE TO KEEP/);
}
console.log('PASS: optimized export preserves full master, explicit text, mood, anchors, font roles, creative influences, source-drift fallback and saved configuration.');

console.log('PASS: original and extension scripts executed, core/legacy output, presets, module toggle, aspect, era, warning, JSON roundtrip, legacy parse, accessible and modular exports, multi-font roles, grouped layout, open-state persistence, scroll/focus restoration.');

// Strength bands must agree in the slider, the selection and the final prompt.
{
 const saved=api.configuration();
 run('reset()');
 api.addInfluence(api.catalog.get('Art movements/Social Realism'),80);
 api.addInfluence(api.catalog.get('Horror/Survival Horror'),80);
 api.addInfluence(api.catalog.get('Horror/Psychological Horror'),75);
 run('Object.assign(vals,{dystopia:"On",dystopiaStrength:85,cw:85,tw:85,ct:40,cc:40,action:35,world:90});render()');
 for(const [value,weight] of [[0,'off'],[1,'subtle but visible'],[25,'subtle but visible'],[26,'clear'],[50,'clear'],[51,'prominent'],[75,'prominent'],[76,'major'],[90,'major'],[91,'dominant within scope'],[99,'dominant within scope'],[100,'maximum within scope']]){
  const slider=get('nhStyle0');
  slider.oninput({target:{value}});
  assert.equal(slider.getAttribute('aria-valuetext'),value+'% · '+weight);
  const prompt=get('out').value;
  if(value)assert.ok(prompt.includes('Social Realism '+value+'% ('+weight+')'));
  else assert.doesNotMatch(prompt,/Social Realism/);
  assert.match(prompt,/Survival Horror 80% \(major\).*Psychological Horror 75% \(prominent\)/);
  assert.match(prompt,/World-to-Type \/ Type-to-World: 90% \/ 10%/);
 }
 for(const format of ['Optimized master','Full master','Selection only','Model-adaptive','Modular']){
  api.state().format=format;
  const p=api.output();
  for(const phrase of ['show cause and consequence together','what it puts at risk','Show the constraint','Proximity alone fails','make its form visibly depend'])assert.ok(p.includes(phrase),format+' '+phrase);
  assert.doesNotMatch(p,/reciprocal responses that affect|Show the force of the action/);
  assert.equal(api.output(),p);
 }
 api.state().influences[1].value=75;
 run('Object.assign(vals,{dystopiaStrength:75,cw:75,tw:75,ct:76,cc:76,action:76})');
 const lower=api.output();
 assert.doesNotMatch(lower,/what it puts at risk|Show the constraint|Proximity alone fails|make its form visibly depend/);
 for(const phrase of ['connect the character and lettering','reciprocal responses that affect','Show the force of the action'])assert.ok(lower.includes(phrase));
 run('vals.dystopiaStrength=0');
 assert.doesNotMatch(api.output(),/Show the selected pressure/);
 api.restore(saved);
}
console.log('PASS: effect bands, independent horror and interaction cues, disabled settings and five exports.');

// Stress-test 100% anime + 90% paint + 65% biblical influence at 100% per axis.
{
 const initial=api.configuration();
 run('reset()');api.state().compositionEnabled=true;run('render();Object.assign(vals,{balance:70,dystopia:"On",anime:"On",animeStrength:65,cx:85,cy:55,tx:50,ty:75,azimuth:35,inclination:-10,distance:50,world:95,cw:55,tw:75,ct:40,pose:"Walking or moving",ratio:"16:9"})');
 const state=api.state();
 api.addInfluence(api.catalog.get('Anime and comics/Retro 1980s anime'),100);
 state.direction.paintOn=true;state.direction.paint=90;
 Object.assign(state.theme,{enabled:true,book:'Psalms',passage:'23',strength:65});
 for(const k of Object.keys(state.theme.axes))state.theme.axes[k]=100;
 Object.assign(state.scripture,{enabled:true,approved:false,mode:'User-Supplied Scripture',version:'KJV',reference:'Psalm 23:1-3',quote:"The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake."});
 api.renderExpansion();
 assert.equal(get('nhApproveVerse'),undefined,'approval occurs in AI conversation, not NH');
 const assertScope=prompt=>{
  assert.equal(prompt.split('SCOPE LOCK —').length,2,'exactly one scope lock');
  assert.equal(prompt.split('FINAL INFLUENCE CHECK —').length,2,'exactly one final scope check');
  assert.match(prompt,/100% is maximum local emphasis, never global precedence/);
  assert.match(prompt,/Retro 1980s anime 100% \(maximum within scope\)/);
  assert.match(prompt,/PAINTERLY TEXTURE 90%/);
  assert.match(prompt,/Anime influence: 65%/);
  assert.match(prompt,/BIBLICAL INFLUENCE.*65% overall strength.*Environment 100%/);
  assert.match(prompt,/Show the selected pressure through its own materials/);
  assert.match(prompt,/Cinematic \/ Surreal: 70% \/ 30%/);
  assert.match(prompt,/Character screen-space anchor X\/Y: 85% \/ 55%/);
  assert.match(prompt,/World-to-Type \/ Type-to-World: 95% \/ 5%/);
  assert.match(prompt,/Typography \/ World interaction: 75%/);
  assert.match(prompt,/APPROVED SCRIPTURE — After the user approves the verified verse in the AI conversation/);
  assert.ok(prompt.includes(state.scripture.quote));
  assert.doesNotMatch(prompt,/\(dominant\)|takes precedence over creative defaults/);
  assert.ok(prompt.indexOf('SCOPE LOCK —')<prompt.indexOf('Retro 1980s anime 100%'));
 };
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  state.format=format;
  const before=JSON.stringify(api.configuration());
  assertScope(api.output());assertScope(api.selectionExport());
  assert.equal(JSON.stringify(api.configuration()),before,'export must not modify settings or locked values');
 }
 run('vals.dystopia="Off"');
 assert.doesNotMatch(api.output(),/Show the selected pressure through its own materials/);
 state.format='Legacy Alpha 2f';
 assert.doesNotMatch(api.output(),/SCOPE LOCK —|FINAL INFLUENCE CHECK —|Retro 1980s anime 100%/);
 api.restore(initial);
}
console.log('PASS: independent influence scope, high-weight coexistence, all modern export formats, approved Scripture and unchanged values.');

// Unified Anime and comics: one master gate, one overall strength, typed blend or fallback.
{
 const initial=api.configuration();
 run('reset();render()');
 const groupId='nhGroup'+run('Object.keys(NH_CATALOG).indexOf("Anime and comics")');
 assert.ok(within('v_anime',groupId));assert.ok(within('v_animeStrength',groupId));assert.ok(within('v_animeStyle',groupId));
 assert.equal(get(groupId+'Enabled'),undefined,'no second anime switch');
 run('Object.assign(vals,{anime:"On",animeStrength:65,animeStyle:"Manga ink"});render()');
 assert.match(api.output(),/Anime style: Manga ink/);
 assert.match(api.output(),/Expressive ink contours/);
 api.addInfluence(api.catalog.get('Anime and comics/Retro 1980s anime'),100);run('render()');
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  api.state().format=format;
  const prompt=api.output();
  assert.match(prompt,/Anime module: On/);assert.match(prompt,/Anime influence: 65%/);
  assert.match(prompt,/Retro 1980s anime 100%/);
  assert.doesNotMatch(prompt,/^Anime style: /m,'no redundant fallback substyle');
  assert.doesNotMatch(prompt,/ANIME STYLE: Independent RANDOM resolves/);
  assert.match(prompt,/Relative type mix within the overall Anime influence/);
 }
 assert.ok(get('nhGroup'+run('Object.keys(NH_CATALOG).indexOf("Anime and comics")')));
 const selectedConfig=api.configuration();
 api.restore(selectedConfig);assert.equal(JSON.stringify(api.configuration()),JSON.stringify(selectedConfig));
 run('vals.anime="Off";render()');
 assert.match(api.output(),/Anime module: Off/);assert.doesNotMatch(api.output(),/Retro 1980s anime 100%|Anime influence: 65%/);
 assert.equal(api.state().influences.find(r=>r.name==='Retro 1980s anime').value,100);
 run('vals.anime="On";render()');
 assert.match(api.output(),/Retro 1980s anime 100%/);
 api.state().influences.find(r=>r.name==='Retro 1980s anime').enabled=false;run('update()');
 assert.match(api.output(),/Anime style: Manga ink/);assert.doesNotMatch(api.output(),/Retro 1980s anime 100%/);
 // Old independent catalog configurations migrate the originally active types to the new master.
 const old=JSON.parse(JSON.stringify(selectedConfig));delete old.expansion.animeUnified;old.values.anime='Off';old.expansion.groups['Anime and comics']=true;
 api.restore(old);assert.equal(run('vals.anime'),'On');assert.match(api.output(),/Retro 1980s anime 100%/);
 old.expansion.groups['Anime and comics']=false;old.values.anime='On';
 api.restore(old);assert.equal(api.state().influences.find(r=>r.name==='Retro 1980s anime').enabled,false);
 assert.match(api.output(),/Anime style: Manga ink/);
 api.restore(initial);
}
console.log('PASS: consolidated anime module, master gating, scoped type mix, fallback exclusion, preserved weights, legacy configuration migration and live UI grouping.');
// Idol is a scoped anime influence, not a character or wardrobe override.
{
 const initial=api.configuration();
 run('reset();render()');
 const row=api.catalog.get('Anime and comics/Idol');
 assert.ok(row,'Idol must be present in the Anime and comics catalog');
 assert.ok(run('NH_NEW_STYLES.has("Anime and comics/Idol")'),'Idol is marked new');
 const animeGroup=get('nhGroup'+run('Object.keys(NH_CATALOG).indexOf("Anime and comics")'));
 assert.ok(animeGroup.querySelectorAll('option').some(n=>n.value===row.id&&n.textContent==='Idol'),'Idol appears in the anime style picker');
 api.addInfluence(row,70);run('render()');
 assert.equal(run('vals.anime'),'On');
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  api.state().format=format;
  const prompt=api.output();
  assert.match(prompt,/Idol 70%/);
  assert.match(prompt,/character-adaptive stage fashion where compatible with wardrobe/);
  assert.doesNotMatch(prompt,/^Anime style: /m);
 }
 const config=api.configuration();api.restore(config);
 assert.equal(api.state().influences.find(r=>r.name==='Idol').value,70);
 run('vals.anime="Off";render()');
 assert.doesNotMatch(api.output(),/Idol 70%/);
 assert.equal(api.state().influences.find(r=>r.name==='Idol').value,70);
 api.restore(initial);
}
console.log('PASS: Idol anime catalog, UI picker, export scope, saved weight and master switch.');


// Transformation is opt-in, uses enabled media only and round-trips with configurations.
const prior=api.configuration();
delete prior.expansion.transformStyle;
prior.expansion.influences=[];
prior.expansion.groups={};
prior.values.anime=prior.values.noir=prior.values.dystopia='Off';
api.restore(prior);
assert.equal(api.state().transformStyle,false);
const transformHeading='COMPLETE ARTISTIC STYLE TRANSFORMATION';
api.state().format='Model-adaptive';
api.state().transformStyle=true;
assert.ok(!api.output().includes(transformHeading));
api.addInfluence(api.catalog.get('Media and techniques/European porcelain sculpture'),90);
api.addInfluence(api.catalog.get('Media and techniques/Embroidery'),40);
api.restore(api.configuration());
assert.equal(api.state().transformStyle,true);
for(const format of ['Full master','Optimized master','Model-adaptive','Selection only','Modular']){
 api.state().format=format;
 const text=api.output();
 assert.equal(text.split(transformHeading).length,2);
 assert.match(text,/Sculpt the facial planes/);
 assert.doesNotMatch(text,/Construct contours with thread paths/);
}
api.state().influences[0].enabled=false;
assert.match(api.output(),/Construct contours with thread paths/);
api.state().influences[1].value=0;
assert.ok(!api.output().includes(transformHeading));
api.state().influences[0].enabled=true;
api.state().format='Legacy Alpha 2f';
assert.ok(!api.output().includes(transformHeading));
api.state().format='Full master';
api.state().transformStyle=false;
assert.ok(!api.output().includes(transformHeading));
console.log('PASS: transformation exports, active media selection, legacy compatibility and configuration restore.');

// Study templates are local guesses. Only the density field may change during comparison.
for(const name of ['Heritage Echoes','Let Freedom Ring!']){
 api.restore(api.studyConfig(name));
 const initial=JSON.stringify(api.configuration());
 assert.match(api.output(),/Cinematic \/ Surreal: 5% \/ 95%/);
 assert.equal(api.configuration().values.exact[0].replace('\n',' '),name);
 assert.ok(api.state().influences.every(r=>r.locked));
 const prompts=['Sparse','Moderate','Rich','Dense'].map(level=>{
  const variant=api.densityVariant(level);
  assert.equal(variant.config.values.density,level);
  assert.equal(JSON.stringify(api.configuration()),initial);
  return variant.prompt.replace('Visual density: '+level,'Visual density: X');
 });
 assert.equal(new Set(prompts).size,1);
}
run('reset();render()');
api.applyPreset('Cinematic Epic Realism');
assert.match(api.output(),/FOCAL CLARITY 90%/);
api.applyPreset('Infernal Romanticism');
assert.match(api.output(),/Dark Romanticism 95%/);
assert.match(api.output(),/PAINTERLY TEXTURE 88%/);
const creative=api.configuration();
Object.assign(creative.expansion.direction,{drama:true,polarity:82,motif:'Paired masks',surface:'convex collar',reflected:'approaching train',material:'Mirror chrome'});
creative.expansion.direction.locked.motif=true;
api.restore(creative);
for(const format of ['Full master','Optimized master','Modular','Model-adaptive','Selection only']){
 api.state().format=format;
 const prompt=api.output();
 assert.match(prompt,/18% tragedy, 82% comedy/);
 assert.match(prompt,/Paired masks/);
 assert.match(prompt,/convex collar/);
 assert.match(prompt,/approaching train/);
}
api.state().direction.material='Matte';
assert.doesNotMatch(api.output(),/approaching train/);
get('all').click();
assert.equal(api.state().direction.motif,'Paired masks');
api.state().format='Legacy Alpha 2f';
assert.doesNotMatch(api.output(),/TRAGEDY \/ COMEDY:/);
console.log('PASS: studio presets, reflection overrides, drama locks, round trips and density isolation.');

// A user-specified reflection must survive every output path, including legacy.
run('reset();render()');
const mirror=api.configuration();
Object.assign(mirror.expansion.direction,{material:'Mirror chrome',surface:'curved visor',reflected:'three lanterns and a red awning',light:'evening light'});
api.restore(mirror);
assert.equal(api.state().direction.material,'True mirror','Migrate saved mirror chrome intent');
for(const format of ['Full master','Optimized master','Model-adaptive','Selection only','Modular','Legacy Alpha 2f']){
 api.state().format=format;
 for(const prompt of [api.output(),api.selectionExport()]){
  assert.equal(prompt.split('three lanterns and a red awning').length,2);
  assert.ok(prompt.indexOf('three lanterns')<prompt.indexOf('Surrealism engine:'));
  assert.match(prompt,/Studio bands, highlights or a blank silver gradient alone fail/);
  assert.match(prompt,/TRUE MIRROR.*zero diffuse base/);
  assert.doesNotMatch(prompt,/Where optically possible|where the viewing angle permits/);
 }
}
assert.match(get('nhFixText').value,/three lanterns and a red awning/);
assert.match(get('nhFixText').value,/original outline/);
console.log('PASS: directed mirror reflections in every image export, including legacy, and isolated repair.');

const chromeCase=api.configuration();
chromeCase.expansion.direction.material='Polished chrome';
api.restore(chromeCase);
assert.match(api.output(),/decorative chromium plating/);
assert.doesNotMatch(api.output(),/MATERIAL OVERRIDE: TRUE MIRROR/);

// Single-patch reflection directions are relative to the ray back to the lens.
for(const [yaw,pitch,az,el] of [[0,0,0,0],[30,0,60,0],[0,-20,0,-40],[-60,0,-120,0],[30,30,79,49]]){
 const ray=api.mirrorRay(yaw,pitch);
 assert.equal(ray.azimuth,az);
 assert.equal(ray.elevation,el);
}
run('reset();render()');
const mixed=api.configuration(),dir=mixed.expansion.direction;
Object.assign(dir,{surface:'clown mask',material:'True mirror',onlySubject:true,angleOn:true,patch:'left cheek',yaw:30,pitch:0,
 facing:'Back toward the mirror',reflected:'the skull',drama:true,motif:'Paired masks',placement:'Worn',secondPlace:'Held',
 condition:'Pristine',secondCondition:'Cracked',settingMood:'Mourning',wearer:'Opposes the mask',polarity:0,locked:{secondPlace:true},
 parts:[{surface:'sleeves',material:'Matte',light:'yellow cloth'},{surface:'pauldron',material:'Brushed metal',light:'vertical grain'}]});
api.restore(JSON.parse(JSON.stringify(mixed)));
assert.equal(api.state().direction.locked.secondPlace,true);
for(const text of [api.output(),api.reflectionRepair()]){
 assert.match(text,/left cheek.*60° right/);
 assert.match(text,/Show the back of the subject/);
 assert.match(text,/exclusively to the requested scene subject/);
 assert.match(text,/sleeves.*diffuse shading.*yellow cloth/);
 assert.match(text,/pauldron.*along the grain/);
}
assert.match(api.output(),/100% tragedy, 0% comedy.*Tragedy placement: Worn.*Comedy placement: Held.*Comedy condition: Cracked.*Mourning/);
Object.assign(dir,{drama:false,material:'Glass',surface:'tinted visor',parts:[],onlySubject:false,angleOn:false,facing:'Infer from scene'});
api.restore(mixed);
assert.match(api.output(),/transmitted view of the face/);
assert.doesNotMatch(api.output(),/60° right|TRAGEDY \/ COMEDY:/);
Object.assign(dir,{material:'True mirror',surface:'serpent scales',reflected:'stone arcade',yaw:-30,angleOn:true,patch:'tail tip'});
api.restore(mixed);
assert.match(api.reflectionRepair(),/serpent scales.*tail tip.*60° left.*stone arcade/);
Object.assign(dir,{material:'Matte',surface:'entire figure'});
api.restore(mixed);
assert.doesNotMatch(api.reflectionRepair(),/stone arcade|60° left|studio bands/);
console.log('PASS: optical angles, occlusion, separate materials, paired mask conditions, transparent visor and matte repair.');

// Exercise the export controls, not just the compiler. Intercept browser writes in memory.
async function testLocations(){
 const saved=api.configuration();
 run('reset();render()');
 const stale=/LOCATION \\(app-selected\\)|Setting family roll:|WORLD DESIGN STARTING POINT|app-selected starting point|transit-like concourse|worldSeed|legacyWorld/;
 const scene='Keep the performers in the old boathouse.';
 const fixed='Preserve the lighthouse on the north bank.';
 api.state().scene=scene;
 api.state().identity=fixed;
 for(const family of run('by.setting[3]')){
  ctx.familyForTest=family;
  for(const dystopia of ['Off','On']){
   run('vals.setting=familyForTest;vals.dystopia="'+dystopia+'";vals.dystopiaStrength=85');
   for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
    api.state().format=format;
    api.state().model=format==='Model-adaptive'?'FLUX':'Universal';
    const text=api.output();
    assert.doesNotMatch(text,stale);
    assert.equal(text.match(/^WORLD DESIGN: /gm)?.length,1);
    assert.ok(text.includes('Setting family: '+family+'\n'));
    assert.ok(text.includes(family==='Independent RANDOM'?'invent any unspecified location freely.':'invent any unspecified location within the selected setting family.'));
    assert.ok(text.includes(scene)&&text.includes(fixed));
    assert.equal(text.includes('Show this pressure through details native to it.'),dystopia==='On');
    assert.equal(api.output(),text);
   }
  }
 }
 api.state().format='Optimized master';
 const old=api.configuration();
 old.expansion.worldSeed=27;old.expansion.legacyWorld=true;old.locks.setting=true;
 api.restore(old);
 assert.equal(run('vals.setting'),old.values.setting);
 assert.equal(run('locks.setting'),true);
 assert.doesNotMatch(JSON.stringify(api.configuration()),stale);
 for(const cue of [
  'Setting family roll: App-selected\nLOCATION (app-selected): a transit-like concourse with simple parallel bands.',
  'Setting family: Public interior\nWORLD DESIGN STARTING POINT (app-randomized within selected setting): a transit-like concourse with simple parallel bands.',
  'Setting family: Public interior\nWORLD DESIGN: Scene direction and explicit settings take priority. Only where unspecified, use this app-selected starting point: a transit-like concourse with simple parallel bands.',
  'Visual direction: Narrative situation — Independent RANDOM; Setting family — Public interior; Visual density — Rich.'
 ]){
  const legacy=api.output().replace(/^Setting family: .*\nWORLD DESIGN: .*$/m,cue);
  run('reset();vals.setting="Domestic interior"');
  ctx.oldLocationFile={name:'old.txt',text:async()=>legacy};
  await run('importSavedPrompt(oldLocationFile)');
  assert.equal(run('vals.setting'),cue.startsWith('Setting family roll')?'Independent RANDOM':'Public interior');
  assert.equal(api.state().scene,scene);
  assert.equal(api.state().identity,fixed);
  assert.doesNotMatch(api.output(),stale);
  assert.doesNotMatch(JSON.stringify(api.configuration()),stale);
 }
 api.state().scene='Meet in a transit-like concourse with simple parallel bands.';
 assert.ok(api.output().includes(api.state().scene),'a manually specified location must survive');
 api.restore(saved);
 console.log('PASS: all 9 setting choices across 5 formats with Dystopian on/off, explicit locations and legacy TXT/JSON migration.');
}
async function testExports(){
 await testLocations();
 run('reset();render()');
 const out=get('out'),count=get('nhExportLength'),save=get('save'),copyButton=get('copy');
 let clipboard='',file;
 ctx.navigator.clipboard={writeText:async text=>{clipboard=text}};
 ctx.URL={createObjectURL:blob=>{file=blob;return 'blob:test'},revokeObjectURL(){}};
 ctx.setTimeout=fn=>fn();
 const checkPreview=async()=>{
  assert.equal(copyButton.disabled,false);assert.equal(save.disabled,false);
  copyButton.click();save.click();
  assert.equal(clipboard,out.value);
  assert.equal(await file.text(),out.value);
  assert.ok(!clipboard.includes('NH_CONFIG_JSON:'));
 };
 await checkPreview();
 const initialTextSettings=api.configuration();
 get('nhRandomTextBlocks').checked=true;get('nhRandomTextBlocks').onchange({target:get('nhRandomTextBlocks')});
 await checkPreview();assert.match(clipboard,/Random text blocks: Independent RANDOM/);
 const adaptiveText=clipboard;
 api.state().randomTextBlocks=false;run('render()');
 await run('importSavedPrompt({name:"adaptive.txt",text:async()=>'+JSON.stringify(adaptiveText)+'})');
 assert.equal(api.state().randomTextBlocks,true);assert.match(out.value,/Random text blocks: Independent RANDOM/);
 api.restore(initialTextSettings);await checkPreview();
 // Scripture review is a gate in the AI conversation, not a stale in-app approval.
 const verse="The LORD is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake.";
 const verseState=api.state().scripture;
 Object.assign(verseState,{enabled:true,mode:'User-Specified Reference',reference:''});
 const selectedBefore=JSON.stringify(api.configuration().values);
 const locksBefore=JSON.stringify(api.configuration().locks);
 api.renderExpansion();run('update()');
 assert.ok(copyButton.disabled&&save.disabled&&get('copyblock').disabled);
 get('nhVerse_reference').oninput({target:{value:'Psalm 23:1-3'}});
 assert.equal(copyButton.disabled,false);
 assert.match(out.value,/SCRIPTURE VERIFICATION FIRST — BEFORE ARTWORK EXECUTION/);
 assert.match(out.value,/Is this the proper verse/);
 assert.match(out.value,/Wait for their explicit approval in this same AI conversation/);
 assert.match(out.value,/Psalm 23:1-3/);
 assert.match(out.value,/Use only KJV/);
 await checkPreview();
 get('nhVerse_mode').onchange({target:{value:'User-Supplied Scripture'}});
 assert.ok(copyButton.disabled);
 get('nhVerse_reference').oninput({target:{value:'Psalm 23:1-3'}});
 get('nhVerse_quote').oninput({target:{value:verse}});
 assert.equal(copyButton.disabled,false);
 assert.ok(out.value.includes(verse));
 assert.equal(JSON.stringify(api.configuration().values),selectedBefore);
 assert.equal(JSON.stringify(api.configuration().locks),locksBefore);
 await checkPreview();
 get('copyblock').click();assert.match(clipboard,/SCRIPTURE VERIFICATION FIRST/);
 api.restore(api.configuration());assert.equal(api.state().scripture.approved,undefined);
 assert.match(out.value,/Wait for their explicit approval/);
 assert.match(out.value,/Render only the approved Scripture with reference and translation plus the authorized RANDOM text blocks/);
 await checkPreview();
 run('reset();render()');await checkPreview();
 console.log('PASS: in-conversation Scripture approval gate, required inputs, exact exports and preserved settings.');
 get('copyblock').click();assert.equal(clipboard,api.selectionExport());
 const initial=api.configuration();
 for(const format of ['Full master','Legacy Alpha 2f']){
  api.state().format=format;run('update()');
  const reference=format==='Full master'?fullExport():{preview:out.value,original:api.output()};
  assert.equal(out.value,reference.preview);
  assert.ok(characters(reference.original)>32000);
  assert.equal(get('nhArchive').hidden,false);
  file=null;
  get('nhArchive').click();
  assert.equal(await file.text(),reference.original);
  if(characters(out.value)>32000){
   assert.ok(copyButton.disabled&&save.disabled);
   assert.match(count.textContent,/over the 32,000 limit/);
   assert.equal(get('nhShorter').hidden,false);
   get('nhShorter').click();
  }else{
   assert.equal(format,'Full master');
   assert.match(out.value,/FULL MASTER \(CONDENSED\)|OPTIMIZED MASTER/);
   assert.equal(get('nhShorter').hidden,true);
   await checkPreview();
   get('nhExport').onchange({target:{value:'Optimized master'}});
  }
  assert.equal(api.state().format,'Optimized master');
  assert.equal(JSON.stringify(api.configuration()),JSON.stringify(initial));
  await checkPreview();
 }
 run('vals.textmode="EXACT"; vals.exact=[""];update()');
 assert.ok(copyButton.disabled&&save.disabled);
 run('vals.exact=["🐾"];update()');
 const remaining=32000-Array.from(out.value).length;
 run('vals.exact[0]+="a".repeat('+remaining+');update()');
 assert.match(count.textContent,/32,000 \/ 32,000/);await checkPreview();
 run('vals.exact[0]+="b";update()');
 assert.ok(out.value.includes('🐾'+'a'.repeat(remaining)+'b'));
 assert.ok(out.value.includes('visible digit count')&&out.value.includes(api.WING_PLACEMENT));
 const extra=32000-Array.from(out.value).length;
 assert.ok(extra>0,'brief creative rules recover space without cutting the exact text');
 run('vals.exact[0]+="c".repeat('+extra+');update()');
 assert.match(count.textContent,/32,000 \/ 32,000/);await checkPreview();
 // At exactly 32,000 even the previous brief output must stay byte-identical.
 const renderTier=detail=>api.imagePrompt(api.optimizedMaster(api.revisedBlock(),api.referenceContract(false),detail));
 assert.equal(out.value,renderTier('brief'));
 run('vals.exact[0]+="d";update()');
 const previous=renderTier('brief');
 assert.equal(characters(previous),32001);
 assert.equal(out.value,renderTier('concise'));
 assert.ok(out.value.includes(run('vals.exact[0]')));
 checkSelectionRows(out.value);
 // Compare intact reference, selection, anatomy, grip, style and final checks.
 const unchanged=text=>text.split(/\n(?=\d{2}[A-Z]? — |END ALPHA )/).filter(x=>!/^(01|04|05|06) — /.test(x));
 assert.deepEqual(unchanged(out.value),unchanged(previous));
 const recovered=characters(previous)-characters(out.value);
 assert.ok(recovered>=400&&recovered<=600,'unexpected additional savings: '+recovered);
 await checkPreview();
 run('vals.exact[0]+="e".repeat('+(recovered-1)+');update()');
 assert.equal(characters(out.value),32000);await checkPreview();
 run('vals.exact[0]+="f";update()');
 assert.equal(characters(out.value),32001);
 assert.ok(out.value.includes(run('vals.exact[0]')));
 assert.ok(copyButton.disabled&&save.disabled);
 assert.match(count.textContent,/32,001/);
 assert.ok(out.value.includes('🐾'+'a'.repeat(remaining)+'b'));
 get('nhBackup').click();
 const backup=JSON.parse(await file.text());
 assert.equal(backup.values.exact[0],run('vals.exact[0]'));
 api.restore(backup);
 assert.equal(run('vals.exact[0]'),backup.values.exact[0]);
 get('nhShorter').click();assert.equal(api.state().format,'Model-adaptive');await checkPreview();
 run('vals.exact=["x".repeat(33000)];update()');
 assert.ok(copyButton.disabled&&save.disabled&&get('copyblock').disabled);
 api.restore(api.configuration());assert.equal(run('vals.exact[0].length'),33000);
 api.state().format='JSON configuration';run('update()');await checkPreview();
 run('reset();render()');await checkPreview();
 console.log('PASS: preview, copy, TXT, separate JSON, recovery, legacy archives, required values and Unicode length boundaries.');
// Keep the automatic draw consistent from selection through the final frame check.
{
 const saved=api.configuration();
 run('reset()');
 const state=api.state();
 state.compositionEnabled=false;
 Object.assign(state.autoComposition,{placement:'right of center',camera:'high diagonal view',framing:'full subject with breathing room'});
 run('Object.assign(vals,{engine:"Narrative symbolic",surrealEvent:"Scale Distortion",balance:55,intensity:"Moderate",cw:85,tw:85,world:90,typeVariety:"On"})');
 for(const format of ['Optimized master','Full master','Selection only','Model-adaptive','Modular']){
  state.format=format;
  const p=api.output();
  const draw=p.match(/^Automatic composition: (.*)$/m)[1];
  assert.ok(p.includes('FRAME CHECK — 16:9. Keep '+draw+'.'));
  assert.match(p,/Look down from above.*whole subject and every frame edge/);
  assert.doesNotMatch(p,/Compose the scene freely|No forced framing|starting points for focal placement|Derive camera, placement/);
  assert.match(p,/nearly equal focus, with the action leading slightly/);
  assert.match(p,/both scales and the connected transition/);
  assert.match(p,/Scale Distortion affects.*Proximity alone fails/);
  assert.match(p,/through its strokes/);
  assert.equal(api.output(),p);
 }
 state.format='Optimized master';
 const at45=api.output();
 await run('importSavedPrompt({name:"test.txt",text:async()=>'+JSON.stringify(at45)+'})');
 assert.equal(api.output(),at45);
 run('vals.balance=70');
 assert.match(api.output(),/Narrative balance — Let the cinematic action lead/);
 assert.match(api.output(),/Surreal intensity: Moderate/);
 run('vals.surrealEvent="Generator choice"');
 assert.doesNotMatch(api.output(),/consequence of Generator choice|both scales and the connected transition/);
 run('vals.engine="Conceptual experiment"');
 assert.doesNotMatch(api.output(),/Narrative balance —|Scale Distortion affects/);
 api.state().compositionEnabled=true;
 assert.doesNotMatch(api.output(),/Automatic composition:|FRAME CHECK — 16:9. Keep/);
 assert.match(api.output(),/Camera inclination:/);
 api.restore(saved);
}
console.log('PASS: resolved framing, balance, manifestation and interaction requirements across five exports and TXT reload.');

}
// Genesis: execute its actual prompt compiler without constructing the page UI.
const genesis=fs.readFileSync('genesis.html','utf8');
assert.ok(genesis.indexOf('src="./prompt-integrity.js')<genesis.indexOf('<script>'));
const genesisScript=[...genesis.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(x=>x.includes('const master='));
const genesisCore=genesisScript.slice(0,genesisScript.indexOf('const startingPoint=$g('));
const genCtx=vm.createContext({console,Math});
vm.runInContext(integritySource,genCtx);
vm.runInContext(genesisCore+'\nglobalThis.genTest={completePrompt,selectionBlock,importText,reset,vals:()=>vals,setMode:mode=>{vals.inheritance=mode},setNotes:notes=>{vals.notes=notes}};})();',genCtx);
const gen=genCtx.genTest;
for(const mode of ['DISABLED','ENABLED','EVOLUTION','REINCARNATION']){
 gen.reset();gen.setMode(mode);gen.setNotes('Use charcoal as specified; keep the character independent.');
 const prompt=gen.completePrompt(),selection=gen.selectionBlock();
 for(const p of [prompt,selection]){
  checkIntegrity(p);assert.match(p,new RegExp('IDENTITY INHERITANCE: '+mode));
  assert.ok(p.includes('Use charcoal as specified; keep the character independent.'));
 }
 gen.reset();gen.importText(prompt);assert.equal(gen.completePrompt(),prompt);
}
console.log('PASS: shared integrity protocol in all prompt formats, repair, reference contracts, analysis, density variants and all four Genesis identity modes; settings imports and JSON unchanged.');

// Narrative manifestation rolls independently. Reusing an export must be deterministic.
{
 const saved=api.configuration();
 run('reset()');
 const cue=()=>api.output().match(/^Surreal manifestation: (.+)$/m)?.[1];
 const initial=cue(),world=api.worldDirection();
 assert.ok(initial);
 assert.equal(cue(),initial);
 const first=api.configuration();
 for(let i=0;i<50;i++){
  const last=cue();
  run("rand('surrealEvent')");
  assert.notEqual(cue(),last);
  assert.equal(api.worldDirection(),world);
 }
 api.restore(first);
 assert.equal(cue(),initial);
 run("locks.surrealEvent=true;rand('surrealEvent')");
 assert.equal(cue(),initial);
 for(const name of run('Object.keys(surrealEvents)')){
  run('vals.surrealEvent='+JSON.stringify(name));
  assert.equal(cue(),name);
  assert.equal(run('parseSavedPrompt('+JSON.stringify(api.output())+').values.surrealEvent'),name);
 }
 const c=api.state().comic;
 Object.assign(c,{enabled:true,progression:'Sequential',continuity:'Locked',count:4,cliff:true});
 assert.match(api.output(),/The unfinished action itself must pose the question/);
 c.cliff=false;
 assert.doesNotMatch(api.output(),/The unfinished action itself/);
 c.continuity='Independent';
 assert.doesNotMatch(api.output(),/Stage the final beat/);
 run('vals.engine="Conceptual experiment"');
 assert.equal(cue(),undefined);
 run('vals.engine="Narrative symbolic"; vals.surrealEvent="Generator choice"');
 assert.equal(cue(),undefined);
 delete first.values.surrealEvent;
 delete first.expansion.randomEvent;
 assert.throws(()=>api.restore(first),/Incomplete 4.1 backup/);
 first.version='4.0'; // Only older backups qualify for migration defaults.
 api.restore(first);
 assert.equal(cue(),undefined);
 api.restore(saved);
}
console.log('PASS: surreal manifestations, independent rolls, locks, text and JSON imports, comic endings and older settings.');

// Generation-time location choice, explicit family, lock and scene authority.
{
 const saved=api.configuration();
 run('reset()');api.state().compositionEnabled=true;run('render();vals.setting="Built outdoor space";render()');
 const modern=['Optimized master','Full master','Model-adaptive','Modular','Selection only'];
 api.state().poseSeed=0;
 for(const format of modern){
  api.state().format=format;
  const before=JSON.stringify(api.configuration());
  const text=api.output();
  assert.match(text,/^Setting family: Built outdoor space$/m);
  assert.match(text,/^WORLD DESIGN: .*within the selected setting family\./m);
  assert.doesNotMatch(text,/WORLD DESIGN STARTING POINT|LOCATION \(app-selected\)/);
  assert.match(text,/ORIGINAL TITLE:.*epithets/);
  assert.match(text,/POSE STARTING POINT .*attention directed down/);
  assert.match(text,/reference[d]? familiars/);
  assert.match(text,/A camera change alone does not vary articulation/);
  assert.doesNotMatch(text,/Do not assume rocky ground, ruins, winding pathways/);
  assert.equal(api.output(),text);
  assert.equal(JSON.stringify(api.configuration()),before);
 }
 const config=api.configuration();
 const stable=api.output();
 api.restore(config);
 assert.equal(api.output(),stable);
 run('locks.setting=true;rand("setting")');
 assert.ok(!Object.hasOwn(api.state(),'worldSeed'));
 assert.equal(run('vals.setting'),'Built outdoor space');
 assert.equal(api.state().poseSeed,0);
 run('locks.setting=false;rand("setting")');
 assert.notEqual(run('vals.setting'),'Built outdoor space');
 assert.ok(api.output().includes('Setting family: '+run('vals.setting')));
 assert.equal(api.state().poseSeed,0,'world randomization must not resample pose cue');
 run('locks.pose=true;rand("pose")');
 assert.equal(api.state().poseSeed,0);
 run('locks.pose=false;rand("pose")');
 assert.notEqual(api.state().poseSeed,0);
 assert.doesNotMatch(api.output(),/POSE STARTING POINT/,'explicit selected pose takes priority');
 run('vals.pose="Independent RANDOM"');
 assert.match(api.output(),/POSE STARTING POINT/);
 api.state().scene='Use a single open garden courtyard';
 assert.match(api.output(),/WORLD DESIGN: Preserve explicit locations, landmarks, scene directions and required continuity first/);
 assert.doesNotMatch(api.output(),/WORLD DESIGN STARTING POINT|POSE STARTING POINT/);
 assert.match(api.output(),/Use a single open garden courtyard/);
 run('vals.textmode="EXACT";vals.exact=["The Ember Warden"]');
 assert.doesNotMatch(api.output(),/ORIGINAL TITLE:/);
 assert.match(api.output(),/The Ember Warden/);
 assert.equal(get('nhExport').children.some(x=>x.value==='Legacy Alpha 2f'),false);
 assert.equal(get('nhPreset').children.some(x=>x.value==='Original Alpha 2f'),false);
 api.applyPreset('Extreme surreal solo');
 assert.equal(get('nhPreset').value,'Extreme surreal solo');
 const old=api.configuration();
 old.version='3.0';old.expansion.format='Legacy Alpha 2f';delete old.expansion.worldSeed;delete old.expansion.poseSeed;
 api.restore(old);
 assert.equal(api.configuration().version,'4.1');
 assert.equal(api.state().format,'Optimized master');
 assert.equal(api.state().preset,'Extreme surreal solo');
 api.restore(saved);
}
console.log('PASS: generator-selected locations, deterministic exports, locks, explicit scene and title authority, cast/pose checks, preset display and 3.0 migration.');
// Dedicated horror subgenre regression: UI, explicit opt-in, prompt formats and saved settings.
{
 const saved=api.configuration();
 const id='nhGroup'+run('Object.keys(NH_CATALOG).indexOf("Horror")');
 const horrorRows=[...api.catalog.values()].filter(r=>r.group==='Horror');
 assert.equal(horrorRows.length,33);
 assert.equal(new Set(horrorRows.map(r=>r.id)).size,horrorRows.length);
 assert.ok(horrorRows.every(r=>r.description&&r.description.length>30));
 run('reset();render()');
 assert.ok(within(id,'nhAreaWorld'));
 assert.equal(get(id+'Enabled').checked,false);
 const chooser=get(id).querySelectorAll('select').find(n=>n['aria-label']==='Choose Horror influence');
 assert.ok(chooser,'horror subgenre selection must exist');
 assert.ok(chooser.querySelectorAll('option').some(n=>n.value==='Horror/Psychological Horror'));
 assert.doesNotMatch(api.output(),/HORROR SCOPE|Psychological Horror/);
 api.addInfluence(api.catalog.get('Horror/Psychological Horror'),85);
 api.addInfluence(api.catalog.get('Horror/Analog Horror'),45);
 run('render()');
 assert.equal(get(id+'Enabled').checked,true);
 const selected=api.configuration();
 for(const f of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  api.state().format=f;
  const out=api.output();
  assert.match(out,/Psychological Horror 85%/);
  assert.match(out,/Analog Horror 45%/);
  assert.match(out,/HORROR SCOPE/);
  assert.doesNotMatch(out,/Zombie Horror|Slasher Horror/);
 }
 api.restore(selected);
 assert.deepEqual(api.activeInfluences().filter(r=>r.group==='Horror').map(r=>r.name).join('|'),'Psychological Horror|Analog Horror');
 get(id+'Enabled').checked=false;get(id+'Enabled').onchange({target:get(id+'Enabled')});
 assert.doesNotMatch(api.output(),/HORROR SCOPE|Psychological Horror 85%|Analog Horror 45%/);
 get(id+'Enabled').checked=true;get(id+'Enabled').onchange({target:get(id+'Enabled')});
 assert.match(api.output(),/Psychological Horror 85%/);
 // Slasher must remain opt-in and delegate a fresh original antagonist to each generation.
 api.addInfluence(api.catalog.get('Horror/Slasher Horror'),95);
 for(const f of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  api.state().format=f;
  const out=api.output();
  assert.match(out,/Slasher Horror 95%/);
  assert.match(out,/newly randomized, original slasher identity for each artwork/);
  assert.match(out,/Do not default to existing movie villains/);
  assert.match(out,/unless explicit cast or scene direction excludes it/);
 }
 api.restore(saved);
}
console.log('PASS: Horror catalog, opt-in UI, export formats, independent scope, and settings round-trip.');


// Curated gallery: preserve the original artwork prompt while applying current rules to its settings.
{
 const saved=api.configuration();
 const directory='hall-of-illusions/carnival-reckoning/';
 const config=JSON.parse(fs.readFileSync(directory+'settings.json','utf8'));
 api.restore(config);
 const archived=fs.readFileSync(directory+'prompt.txt','utf8').replace(/\r\n/g,'\n').trimEnd();
 // Compare every unchanged line. Test evolved rules independently of the archived wording.
 const current=api.output().trimEnd();
 assert.ok(current.includes(anatomyPriority));
 assert.match(current,/Composition controls: On/);
 assert.ok(current.includes(api.catalog.get('Horror/Slasher Horror').description));
 assert.match(current,/Prompt generated with Narrative Hallucinations/);
 // Preserve the archived safety wording sentence by sentence in the optimized
 // rule set. Gallery artwork and its original prompt stay untouched.
 for(const prefix of ['Privately inventory','UNIVERSAL BODY-LOCAL ANCHOR','BILATERAL ROOT INTEGRITY','MATERIAL- AND MOMENTUM-DRIVEN MOTION','VISIBILITY AND STAGING','Before staging, map support mode','KINEMATIC CHAIN','SHIELDS AND BARRIERS','CONTACT AND OCCLUSION CHECK']){
  const rule=current.split('\n').find(line=>line.startsWith(prefix));
  assert.ok(rule,prefix);
  for(const sentence of rule.split(/(?<=\.) /)){
   if(sentence==='Apply WING PLACEMENT to wings, including natural occlusion.')assert.ok(current.includes(api.WING_PLACEMENT));
   else assert.ok(archived.includes(sentence.replace('Other distinctive pairs such as horns and extra limbs','Paired wings, horns, extra limbs etc.')),sentence);
  }
 }
 assert.match(archived,/^REFERENCE POSE DECOUPLING — ALWAYS/m);
 assert.match(current,/^POSE PRIORITY: Follow explicit scene and panel directions.*Apply the selected activity to unspecified movement\./m);
 assert.ok(current.includes(run('MATERIAL_INTEGRITY')));
 for(const phrase of ['one continuous path from one root to one tip',api.WING_PLACEMENT,'visible digit count','reposition whole characters in depth','Typography influence mode: Random','Typography anti-repetition: On','Type-to-World direction:', '100% is maximum local emphasis, never global precedence','For a genuinely lone character','Target cast center and lettering independently','FINAL INFLUENCE CHECK — Verify each strength'])assert.ok(current.includes(phrase),phrase);
 const {cx,cy,tx,ty}=run('vals');
 assert.match(current,/App-randomized axes: cx, cy, tx, ty/);
 assert.ok(current.includes('Character screen-space anchor X/Y: '+cx+'% / '+cy+'%'));
 assert.ok(current.includes('Typography screen-space anchor X/Y: '+tx+'% / '+ty+'%'));
 assert.ok(current.includes('X '+cx+'% from the left and Y '+cy+'%'));
 assert.match(current,/Ensemble arrangement: .*Explicit staging, contact and anatomy take priority/);
 // The archived prompt predates wardrobe occlusion. Verify the addition
 // verbatim, then compare every other line as before.
 const wardrobeRule='NATURAL WARDROBE OCCLUSION — Preserve clothing, footwear, accessories and weapons even when hidden. Reference visibility is optional. Let pose, gravity, fabric weight, layers and viewpoint determine coverage. Feet and footwear may be fully concealed. Maintain anatomy, mounts and grips underneath. Never shift limbs, lift or split fabric merely to display an item.';
 assert.ok(current.split('\n').includes(wardrobeRule));
 assert.ok(!archived.includes('NATURAL WARDROBE OCCLUSION'));
 assert.match(current,/^HORROR: Apocalyptic Horror 90% \(major\).*Slasher Horror 95% \(dominant within scope\)/m);
 assert.match(current,/^HORROR SCOPE — .*what it puts at risk/m);
 // Check the new resolved story and balance before comparing legacy wording.
 assert.match(current,/^Narrative balance — Let the cinematic action lead\./m);
 assert.ok(current.includes('Keep the selected setting and situation. Choose only unspecified story details within them.'));
 assert.ok(current.includes(api.worldDirection()));
 assert.doesNotMatch(current,/WORLD DESIGN STARTING POINT/);
 const normalizeRules=text=>text
   .replace(/^Narrative balance — .*\n/m,'')
   .replace('Independently choose an emotional or narrative situation, character motivation, moment in time and an environment capable of expressing it.', 'Keep the selected setting and situation. Choose only unspecified story details within them.')
   .replace('Prohibition wardrobe translation: ', 'Noir wardrobe: ')
   .replace(wardrobeRule+'\n','')
   .replace(api.WING_PLACEMENT+'\n','')
   .replace(/^(App-randomized axes:|Ensemble arrangement:).*\n/gm,'')
   .replace(/(screen-space anchor X\/Y: )\d+% \/ \d+%/g,'$1Independent RANDOM / Independent RANDOM')
   .replace(/X \d+% from the left and Y \d+%/,'X Independent RANDOM from the left and Y Independent RANDOM')
   .replace(' Resolve each Independent RANDOM axis independently once per generation before staging; retain fixed coordinates and avoid default centering.','')
   .replace(' Center the subject directly on the intersection of the horizontal and vertical midlines, with equal space on opposite sides.','')
   .replace('[NON-RENDERING METADATA: Made in NH | DamadHattah]','[NON-RENDERING METADATA: Prompt generated with Narrative Hallucinations | App by DamadHattah]').replace(/^((?:NARRATIVE HALLUCINATIONS — |END )?ALPHA )4\.0/gm,'$14.1').replace(anatomyPriority+'\n','').replace(/^Before posing, classify .*\n/m,'').replace('Composition controls: On\n','')
   // Compare unchanged controls across versions. This legacy preset predates
   // type seeds, so its generated type cue varies. Check new rules separately.
   .replace(/^02A — [\s\S]*?(?=^03 — )/m,'')
   .replace(/^05 — [\s\S]*?(?=^06 — )/m,'')
   .replace(/^WORLD DESIGN STARTING POINT \(app-randomized within selected setting\): .*\n/m,'')
   .replace(api.worldDirection()+'\n','')
   .replace('from the selected setting and world starting point,','from the selected setting,')
   .replace(/^(?:For each identity, merge all turnaround views|Typography influence mode:|Typography anti-repetition:|Type-to-World direction:|Vary the glyph feature and its interpretation|SCOPE LOCK —|FINAL INFLUENCE CHECK —).*\n/gm,'')
   // The saved 4.0 artwork predates the new strength bands and evidence requirement.
   .replace(/^HORROR SCOPE — .*\n/m,'')
   .replace(/^(HORROR: .*)$/m,line=>line.replace(/(90|95)% \((?:very strong within scope|major|dominant within scope)\)/g,'$1%'))
   .split('\n').map(line=>line.replace(/^(MANDATORY CHARACTER REFERENCE OVERRIDE|Reference contract|Typography content safeguard|ORIGINAL TITLE|REFERENCE POSE DECOUPLING|Respect fictional alignment|RANDOM:|FINAL CAST CHECK).*/, '$1')).join('\n');
 assert.equal(normalizeRules(current),normalizeRules(archived.replace("build fictional pursuit tension through asymmetrical framing, obstructed visibility, ominous silhouettes and environmental evidence of danger",api.catalog.get('Horror/Slasher Horror').description)),'gallery settings must reproduce all unchanged prompt lines');
 const exhibit=fs.readFileSync(directory+'index.html','utf8');
 assert.match(exhibit,/property="og:image" content="https:\/\/societiesdeadpoet\.github\.io\/Narrative-Hallucinations\/hall-of-illusions\/carnival-reckoning\/share\.jpg"/);
 assert.match(exhibit,/href="\.\.\/\.\.\/#nh3=/);
 assert.ok(fs.existsSync(directory+'artwork.webp'));
 assert.ok(fs.existsSync(directory+'share.jpg'));
 assert.match(html,/href="\.\/hall-of-illusions\/"/);
 api.restore(saved);
 console.log('PASS: Hall of Illusions share metadata, assets, studio navigation and restored prompt with current Slasher definition.');
}

testExports().then(()=>{
 for(const row of overflows)console.error('Over limit by '+(row.length-32000)+': '+JSON.stringify(row));
 const largest=overflows.reduce((max,row)=>!max||row.length>max.length?row:max,null);
 assert.equal(overflows.length,0,overflows.length+' of '+(scenarios*2)+' Optimized master previews exceed 32,000 characters. Largest: '+JSON.stringify(largest));
 console.log('PASS: all '+(scenarios*2)+' optimized previews fit the 32,000-character limit.');
}).catch(err=>{console.error(err);process.exitCode=1});
