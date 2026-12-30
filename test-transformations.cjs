// Run from the app root with node test-transformations.cjs [optional original 4.1 directory]
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const harness=fs.readFileSync('test-engine.cjs','utf8').split('// Run independently')[0];
function instance(dir){
 const localFS={readFileSync:(file,enc)=>fs.readFileSync(path.join(dir,file),enc)};
 const read=name=>name==='fs'?localFS:require(name);
 let n=41;
 const rng=Object.create(Math);
 rng.random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
 return new Function('require','Math',harness+'\nreturn {api,get,run,ctx}')(read,rng);
}
const {api,get,run,ctx}=instance('.');
const original=api.configuration(),formats=['Optimized master','Model-adaptive','Modular','Selection only','Full master'];
const change=(id,value)=>get(id).onchange({target:{value}});
const toggle=(id,checked)=>get(id).onchange({target:{checked}});
const slide=(id,value)=>get(id).oninput({target:{value}});
const fx=()=>api.state().visual;
const backup=()=>JSON.parse(JSON.stringify(api.configuration()));
const importPrompt=async text=>{
 ctx.fixture={name:'fixture.txt',text:async()=>text.replace(/\r?\n/g,'\r\n')};
 await run('importSavedPrompt(fixture)');
 assert.match(get('importStatus').textContent,/Loaded/);
};
async function tests(){
 if(process.argv[2]){
  const old=instance(process.argv[2]);
  assert.equal(JSON.stringify(old.api.configuration()),JSON.stringify(original));
  const legacyFX=['Seamless transition','Particle Dispersion','Dematerialization','Ink Bleeding','Pigment Bleeding'];
  let count=0;
  for(const [i,event] of Object.keys(old.run('surrealEvents')).entries()){
   old.run('reset()');
   const f=old.api.state().visual;
   f.enabled=i!==0;
   f.stacks.effect[0].name=legacyFX[i%5];
   f.intensity=i*9;
   f.wearOn=i%3===1;
   f.sheet=i===7;
   old.api.state().comic.enabled=i===5;
   old.api.state().compositionEnabled=i%2===0;
   old.api.state().scene=i===6?'Hold this pose.':'';
   old.run('vals.surrealEvent='+JSON.stringify(event));
   const cfg=JSON.parse(JSON.stringify(old.api.configuration()));
   old.api.restore(cfg);api.restore(cfg);
   for(const format of formats)for(const language of ['Expert','Accessible']){
    Object.assign(old.api.state(),{format,language});Object.assign(api.state(),{format,language});
    assert.ok(old.api.output()===api.output(),'4.1 output mismatch '+event+' '+language+' '+format);
    count++;
   }
  }
  console.log('PASS',count,'byte-identical legacy prompt exports and identical initial configuration.');
 }
 api.restore(original);
 change('nhPreset','Material Unraveling');
 assert.match(api.output(),/Diffusion target: Outfit only/);
 assert.match(api.output(),/Ribbon Unraveling 100% \+ Layer Separation 65%/);
 assert.equal(fx().depth,55);
 assert.doesNotMatch(api.output(),/Apply diffusion only to eligible visible wing surfaces/);
 const effects=['Ribbon Unraveling','Layer Separation','Material Unweaving','Spiral Unbinding','Material Transmutation','Temporal Fragmentation','Energy Dissociation'];
 const events=Object.keys(run('structuralEvents'));
 assert.equal(events.length,7);
 get('nhDiffusioneffect1Remove').click();
 const scopes=Array.from(get('nhDiffusionTarget').children,x=>x.value);
 assert.equal(scopes.length,10);
 let count=0,max=0;
 for(const [i,name] of effects.entries()){
  change('nhDiffusioneffect',name);
  run('vals.surrealEvent='+JSON.stringify(events[i]));
  for(const [j,scope] of scopes.entries()){
   change('nhDiffusionTarget',scope);
   const depth=[0,1,25,26,50,51,75,76,99,100][j];
   slide('nhDepth',depth);
   for(const format of formats){
    api.state().format=format;
    const p=api.output();
    if(format==='Optimized master')max=Math.max(max,Array.from(p).length);
    assert(p.includes('Surreal manifestation: '+events[i]));
    assert(p.includes(name+' 100%'));
    assert(p.includes('Diffusion target: '+scope+'\n'));
    assert(p.includes('Structural transformation depth: '+depth+'%'));
    assert(p.includes(api.WING_PLACEMENT));
    assert(!p.includes('Apply diffusion only to eligible visible wing surfaces'));
    assert(p===api.output());
    const v=api.parseVisual(p);
    assert.equal(v.scope,scope);assert.equal(v.depth,depth);assert(v.depthOn);
    assert.equal(v.stacks.effect[0].name,name);
    count++;
   }
  }
  const c=backup();
  api.restore(original);api.restore(c);
  assert.equal(fx().stacks.effect[0].name,name);
  api.state().format='Optimized master';
  const p=api.output();
  api.restore(original);
  await importPrompt(p);
  assert.equal(fx().scope,'Visible wings');assert.equal(fx().depth,100);
  assert.equal(fx().stacks.effect[0].name,name);
  assert(api.output().includes('Surreal manifestation: '+events[i]));
 }
 assert(max<=32000);
 console.log('PASS',count,'effect/target/depth/format combinations, max optimized length',max);
 api.restore(original);change('nhMode','Beginner');change('nhPreset','Extreme Chiaroscuro');
 {
  const preset=backup(),out=api.output();
  assert.equal(get('nhPreset').value,'Extreme Chiaroscuro');
  assert.equal(preset.expansion.ui,'Beginner');
  assert.equal(preset.expansion.language,'Accessible');
  assert.equal(preset.values.textmode,'RANDOM');
  assert.equal(preset.values.title,'Question');
  assert.equal(preset.expansion.randomTextBlocks,false);
  assert.deepEqual(preset.moods,{Dread:83,Menace:72});
  assert.equal(preset.expansion.reference,original.expansion.reference);
  for(const r of preset.expansion.influences)assert(r.enabled&&out.includes(r.name+' '+r.value+'%'),r.name);
  assert.deepEqual(preset.expansion.influences.map(r=>r.value),[96,94,76,89,91,51,96,78,48,80]);
  for(const term of ['Aspect ratio: 3:2','69% / 50%','26% / 40%','FOCAL CLARITY 86%','PAINTERLY TEXTURE 40%',
   'Material deterioration: 72%','Extreme chiaroscuro 96%','Display text mode: RANDOM','Random title form: Question',
   'Default to one fresh title','WORLD DESIGN STARTING POINT','POSE STARTING POINT'])assert(out.includes(term),term);
  assert(!/DaMadHattah|ruined cellar|empty left wall/.test(out));
  for(const field of ['story','setting','pose'])assert.equal(preset.values[field],'Independent RANDOM');
  const blankDirections=()=>{
   assert.equal(get('nhScene').value,'');
   assert.equal(get('nhIdentity').value,'');
   assert.equal(api.state().scene,'');
   assert.equal(api.state().identity,'');
  };
  blankDirections();
  api.restore(preset);
  assert.equal(api.output(),out);
  blankDirections();
  get('nhNewVariation').onclick();
  blankDirections();
  for(const prefix of ['WORLD DESIGN STARTING POINT','POSE STARTING POINT']){
   const cue=text=>text.split('\n').find(line=>line.startsWith(prefix));
   assert(cue(api.output()));
   assert.notEqual(cue(api.output()),cue(out));
  }
  change('nhPreset','Cosmic Decay');
  assert.equal(api.state().scene,'');
  assert.equal(api.state().identity,'');
  for(const field of ['scene','identity']){
   const partial=backup();
   partial.expansion[field]='Keep my direction.';
   api.restore(partial);change('nhPreset','Extreme Chiaroscuro');
   for(const k of ['scene','identity'])assert.equal(api.state()[k],partial.expansion[k]);
   api.restore(preset);
  }
  const custom=backup();
  custom.values.exact=['A saved title'];
  custom.values.textmode='EXACT';
  custom.expansion.scene='A quiet harbor at dusk.';
  custom.expansion.identity='Keep the original coat.';
  api.restore(custom);change('nhPreset','Extreme Chiaroscuro');
  assert.equal(api.state().scene,custom.expansion.scene);
  assert.equal(api.state().identity,custom.expansion.identity);
  assert.deepEqual(backup().values.exact,custom.values.exact);
  assert(!api.output().includes('DaMadHattah'));
  change('nhPreset','Choose a preset…');
  assert.equal(api.state().scene,custom.expansion.scene);
 }
 api.restore(original);change('nhPreset','Architectural Metamorphosis');
 assert.equal(fx().wearIntensity,45);assert.equal(fx().depth,75);
 assert(!fx().enabled);
 const p=api.output();
 assert(p.includes('Surreal manifestation: Architectural Metamorphosis'));
 assert(!/\b(skull|cathedral|hourglass|ribbons)\b/i.test(p.replace("edges sweep it into ribbons","")));
 const palette=JSON.stringify(api.activeInfluences().map(r=>[r.id,r.value]));
 assert.equal(api.activeInfluences().length,9);
 api.restore(original);await importPrompt(p);
 assert.equal(JSON.stringify(api.activeInfluences().map(r=>[r.id,r.value])),palette);
 toggle('nhDepthOn',false);assert(!api.output().includes('Structural transformation depth:'));
 toggle('nhDiffusion',true);change('nhDiffusioneffect','Material Unweaving');
 slide('nhDiffusionIntensity',0);
 assert(!api.output().includes('Diffusion target:'));
 slide('nhDiffusionIntensity',40);
 slide('nhDiffusioneffectInfluence',0);
 assert(!api.output().includes('Material Unweaving'));
 toggle('nhDepthOn',true);change('nhDiffusionTarget','Equipment');
 get('lock').click();const frozen=JSON.stringify(fx());get('all').click();
 assert.equal(JSON.stringify(fx()),frozen);
 const c=backup();
 api.restore(original);api.restore(c);assert.equal(JSON.stringify(fx()),frozen);
 get('unlock').click();
 for(const [key,id] of [['depth','nhDepth'],['scope','nhDiffusionTarget']]){
  const old=fx()[key];let row=get(id);while(row&&row.className!=='nh-select-field')row=row.parentElement;assert(row);
  row.querySelectorAll('button')[0].click();assert.notEqual(fx()[key],old);
 }
 const bad=backup();
 Object.assign(bad.expansion.visual,{depth:101,scope:'unknown target',stacks:{effect:[{name:'Unknown'}]}});
 api.restore(bad);assert.equal(fx().depth,50);assert.equal(fx().scope,'Automatic');
 assert.equal(fx().stacks.effect[0].name,bad.expansion.visual.effect,'preserve the valid 4.1 fallback');
 bad.expansion.visual.effect='Unknown';
 api.restore(bad);
 assert.equal(fx().stacks.effect[0].name,'Seamless transition');
 api.restore(original);
 const seen=new Set(),rolls=new Set();
 toggle('nhDiffusion',true);
 for(let i=0;i<100;i++){
  run('rand("surrealEvent")');
  seen.add(api.state().randomEvent);
  get('nhDiffusioneffectRoll').click();
  rolls.add(fx().stacks.effect[0].name);
 }
 assert(events.every(x=>seen.has(x)));
 assert(effects.every(x=>rolls.has(x)));
 console.log('PASS presets, full TXT imports, JSON restoration, mute, locks, dice and invalid inputs.');
}
tests().catch(err=>{console.error(err);process.exitCode=1});
