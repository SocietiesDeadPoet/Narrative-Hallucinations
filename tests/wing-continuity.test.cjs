// Run with node --test tests/wing-continuity.test.cjs. No network, browser or image generation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

// Exercise the real export pipeline. Stub only DOM bindings and the final UI mount.
const html = read('index.html');
const base = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(match => match[1]).find(script => script.includes('const MASTER='));
const app = read('convergence.js');
const start = app.indexOf('(()=>{');
const end = app.lastIndexOf('try{if(location.hash.startsWith');
assert.ok(start >= 0 && end > start && /render\(\);\s*$/.test(base));
const stub = {addEventListener(){}, setAttribute(){}};
const engine = new Function('document','window',[
  read('prompt-integrity.js'), base.replace(/render\(\);\s*$/, ''), read('catalog.js'),
  'return '+app.slice(start,end),
  'render=()=>{};',
  'return {restore,configuration,output,selectionExport,referenceContract,formats,models,by,',
  '  get state(){return state},get vals(){return vals},',
  '  optimizedRules,posePolicy,policy:WING_PLACEMENT, rewrites:OPTIMIZED_REWRITES, master:MASTER,sourceFingerprint};})();'
].join('\n'))({...stub,getElementById:()=>stub},stub);

const hall = JSON.parse(read('hall-of-illusions/unleash-the-chaos/settings.json'));
function reset() {
  engine.restore(hall);
  return engine.state;
}
const forbidden = [
  /fit the entire wingspan|frame both wings from base to tip|background space beyond the outermost tips/i,
  /both leading edges|broad connected area of each wing|stage the far wing first/i,
  /both read at thumbnail size|two distinct silhouettes at thumbnail size|clear the obstruction or restage/i,
  /show two layered contours|both wings must be visible|paired structures separately visible/i,
  /paired wings, horns|separate the silhouettes through body orientation/i
];
function verify(text) {
  assert.equal(text.split('WING PLACEMENT —').length-1,1);
  assert.ok(text.includes(engine.policy));
  for (const pattern of forbidden) assert.ok(!pattern.test(text),String(pattern));
  assert.ok(!text.includes('[object Object]'));
}

test('preserve the reviewed ownership and occlusion rule verbatim',()=>{
  assert.equal(engine.policy, "WING PLACEMENT — For each identity in each panel or stage, preserve the reference or authorized design: exact count (zero, single, paired or multiple), asymmetry, mount type, material and function, including wing forelimbs. Before projection trace each wing once from its own body-local mount through its joints and branches to its original tips. Respect shared or multipoint hardware where designed. Keep bilateral roots on their correct anatomical sides. Follow the torso and selected articulation, including folded or matched poses. Project that same anatomy through the scene. A nearer character, body part or crop may hide part or all of a wing. Preserve depth order. A reappearing segment must align with the hidden path in position, angle, thickness and material. If it cannot connect, omit that fragment. Keep both wings readable where the pose permits. Never move a root, open a folded wing, attach a wing to a foreground figure or invent a second outline, joint, membrane or tip to improve visibility. Correct ownership and continuity take priority over exposure.");
  reset();
  verify(engine.referenceContract());
  for(const id of ['02A','08']){
    const section = engine.master.replace(/\nEND ALPHA 2f\s*$/,'').split(/\n(?=\d{2}[A-Z]? — )/).find(x=>x.startsWith(id+' —'));
    assert.equal(engine.sourceFingerprint(section.trim()),engine.rewrites[id].source);
  }
});

test('portrait Hall preset, diffusion, multiple identities and original text survive JSON round trip',()=>{
  reset();
  const before=engine.output();
  verify(before);
  assert.ok(before.includes(hall.expansion.scene));
  assert.ok(before.includes('Dematerialization'));
  assert.ok(before.includes('Apply diffusion only to eligible visible wing surfaces.'));
  assert.ok(before.includes('Never count visible fragments as separate wings.'));
  assert.ok(before.includes('BILATERAL ROOT INTEGRITY'));
  engine.restore(JSON.parse(JSON.stringify(engine.configuration())));
  assert.equal(engine.output(),before);
});

test('all articulation and coordination combinations preserve the same wing rule',()=>{
  reset();
  for(const pose of engine.by.articulation[3]) for(const coordination of engine.by.coordination[3]){
    Object.assign(engine.vals,{articulation:pose,coordination});
    verify(engine.output());
    verify(engine.selectionExport());
  }
});

test('text formats, legacy, adapters, comics, transformation sheets and automatic framing',()=>{
  for(const format of [...engine.formats,'Legacy Alpha 2f']){
    if(format==='JSON configuration')continue;
    for(const model of format==='Model-adaptive'?engine.models:['Universal']){
      for(const mode of ['portrait','landscape','comic','sheet','automatic']){
        const state=reset();
        Object.assign(state,{format,model});
        if(mode==='comic') Object.assign(state.comic,{enabled:true,reveal:true,count:3});
        if(mode==='sheet') state.visual.sheet=true;
        if(mode==='automatic') state.compositionEnabled=false;
        if(mode==='landscape'||mode==='sheet'){
          state.formatPreset='Manual ratio';
          engine.vals.ratio='16:9';
        }
        verify(engine.output());
        verify(engine.selectionExport());
      }
    }
  }
});

test('no wing count or framing is inferred from a user direction',()=>{
  const state=reset();
  state.visual.enabled=false;
  for(const scene of ['A wingless figure','One prosthetic wing','Two pairs of folded wings','A near figure obscures the right wing']){
    state.scene=scene;
    const text=engine.output();
    verify(text);
    assert.ok(text.includes(scene));
    assert.ok(!text.includes('Apply diffusion only to eligible visible wing surfaces.'));
  }
});

test('crowded casts preserve fixed framing, visible digits and independent wing roots',()=>{
  const state=reset();
  state.scene='Two figures shoulder to shoulder. Keep the close crop.';
  state.format='Optimized master';
  const prompt=engine.output();
  assert.ok(prompt.includes(state.scene));
  for(const phrase of ['reposition whole characters in depth','Respect fixed anchors, contacts and crops',
    'Trace each hand from wrist','visible digit count','CONTACT AND OCCLUSION CHECK','Never break grip',
    'Never count visible fragments as separate wings','Never move a root'])assert.ok(prompt.includes(phrase),phrase);
  verify(prompt);
});

test('damaged compression falls back to the canonical section for each affected rule',()=>{
  reset().format='Optimized master';
  for(const [id,phrase] of [['02B','visible digit count'],['02A','BILATERAL ROOT INTEGRITY']]){
    const rule=engine.rewrites[id],saved=rule.text;
    const original=engine.master.split(/\n(?=\d{2}[A-Z]? — )/).find(x=>x.startsWith(id+' —')).trim();
    try{
      assert.ok(saved.includes(phrase));
      rule.text=saved.replace(phrase,'BROKEN_RULE');
      const prompt=engine.output();
      // Check fallback before the exporter applies the current pose policy.
      assert.ok(engine.optimizedRules().includes(original));
      const expected=original
        .replace(/^REFERENCE POSE DECOUPLING — ALWAYS ACTIVE:.*$/m,engine.posePolicy())
        .replace('FRESH ARTICULATION SELECTION — ALWAYS ACTIVE: Resolve a new body pose and action first,','UNSPECIFIED ARTICULATION ONLY: Honor directed poses first,')
        .replace('REFERENCE SILHOUETTE CHECK:','FOR UNCONSTRAINED RANDOM POSES ONLY:');
      assert.ok(prompt.includes(expected),id+' must retain the fallback after pose processing');
      assert.ok(!prompt.includes('BROKEN_RULE'));
    }finally{rule.text=saved}
  }
});

test('pose and wing freedom follow independent controls, local space and canvas',()=>{
 const state=reset();
 Object.assign(state,{compositionEnabled:true,formatPreset:'Manual ratio',format:'Optimized master'});
 const v=engine.vals;
 Object.assign(v,{pose:'Independent RANDOM',articulation:'Independent RANDOM'});
 for(const [ratio,room] of [['4:5','narrow'],['16:9','wide'],['1:1','square']]){
  v.ratio=ratio;
  const saved=JSON.stringify(engine.configuration());
  for(const text of [engine.output(),engine.selectionExport()]){
   assert.ok(text.includes('Avoid incidental sheet copies'));
   assert.ok(text.includes('the '+room+' frame and local clearance'));
   assert.match(text,/Fold, half-open or extend/);
   assert.match(text,/Follow explicit scene and panel directions, including any requested sheet stance/);
   verify(text);
  }
  assert.equal(JSON.stringify(engine.configuration()),saved);
 }
 state.comic.enabled=true;
 assert.match(engine.output(),/each panel or stage and local clearance/);
 state.comic.enabled=false;
 v.articulation='Compact / folded';
 assert.doesNotMatch(engine.output(),/Fold, half-open or extend/);
 assert.match(engine.output(),/Avoid incidental sheet copies/);
 v.pose='Walking or moving';
 assert.match(engine.output(),/Apply the selected activity to unspecified movement/);
 assert.doesNotMatch(engine.output(),/Avoid incidental sheet copies/);
 v.articulation='Independent RANDOM';
 assert.match(engine.output(),/Fold, half-open or extend/);
 assert.doesNotMatch(engine.output(),/Avoid incidental sheet copies/);
});
