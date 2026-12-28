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
  '  worldPool, get state(){return state},get vals(){return vals},',
  '  rewrites:OPTIMIZED_REWRITES, master:MASTER,sourceFingerprint};})();'
].join('\n'))({...stub,getElementById:()=>stub},stub);

const hall = JSON.parse(read('hall-of-illusions/unleash-the-chaos/settings.json'));
function reset() {
  engine.restore(hall);
  return engine.state;
}
const forbidden = [
  /hide part or all of a wing|where the pose permits|omit that fragment|apply diffusion only to eligible visible wing surfaces/i,
  /fit the entire wingspan|frame both wings from base to tip|background space beyond the outermost tips/i,
  /both leading edges|broad connected area of each wing|stage the far wing first/i,
  /both read at thumbnail size|two distinct silhouettes at thumbnail size|clear the obstruction or restage/i,
  /show two layered contours|both wings must be visible|paired structures separately visible/i,
  /paired wings, horns|separate the silhouettes through body orientation/i
];
function verify(text) {
  assert.equal(text.split('WING PLACEMENT —').length-1,1);
  assert.equal(text.split('WING CONTINUITY —').length-1,1);
  assert.match(text,/zero, single, paired or multiple/);
  assert.match(text,/shared or multipoint hardware/);
  assert.match(text,/own anatomical side/);
  assert.match(text,/each expected wing.*back to its own mount/);
  assert.match(text,/every visible segment.*exactly one expected wing/);
  assert.match(text,/distinct connected portion of each wing/);
  assert.match(text,/Only a user-required crop, concealment or reveal limit may hide a whole wing/);
  assert.match(text,/Restage before rendering if a wing is missing, disconnected, merged/);
  assert.ok(text.indexOf('WING PLACEMENT —')<text.indexOf('WING CONTINUITY —'));
  for (const pattern of forbidden) assert.ok(!pattern.test(text),String(pattern));
  assert.ok(!text.includes('[object Object]'));
}

test('reference export checks both missing wings and unowned segments, retaining master safeguards',()=>{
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
  assert.match(before,/Preserve a connected structural path on each wing/);
  assert.match(before,/Trails and fragments cannot replace/);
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
    assert.ok(!text.includes('Preserve a connected structural path on each wing'));
  }
});

test('staggered portrait protects both owners without changing random axes, depth order or exact text',()=>{
  const state=reset();
  const location='a materials sorting area organized in horizontal bays';
  state.worldSeed=engine.worldPool().indexOf(location);
  assert.ok(state.worldSeed>=0);
  Object.assign(engine.vals,{cx:58,cy:54,tx:82,ty:59,azimuth:35,inclination:-10,distance:50,
    textmode:'EXACT',exact:['Hold the line'],anchorMode:'Random'});
  for(const castLayout of [0,1,2,3]){
    engine.vals.castLayout=castLayout;
    const config=engine.configuration();
    for(const text of [engine.output(),engine.selectionExport()]){
      verify(text);
      assert.ok(text.includes(location));
      assert.match(text,/Ensemble arrangement:/);
      if(castLayout===3)assert.match(text,/first distinct character farther from the camera/);
      assert.equal(text.includes('offset overlapping torsos'),castLayout>=2);
      assert.match(text,/Character screen-space anchor X\/Y: 58% \/ 54%/);
      assert.match(text,/Typography screen-space anchor X\/Y: 82% \/ 59%/);
      assert.match(text,/Visual diffusion: 95%.*Dematerialization 100%/);
      assert.match(text,/Hold the line/);
      assert.doesNotMatch(text,/Sakurawister|Carnivex|four wings|two dragons/i);
      assert.ok(Array.from(text).length<=32000);
    }
    assert.deepEqual(engine.configuration(),config);
  }
  state.comic.enabled=true;
  state.comic.reveal=true;
  assert.doesNotMatch(engine.output(),/offset overlapping torsos/);
  assert.match(engine.output(),/explicit visibility exceptions/);
});

test('protection follows active effects and articulation without forcing a pose',()=>{
  const {visual}=reset();
  for(const effect of ['Dematerialization','Particle Dispersion','Seamless transition']){
    visual.stacks.effect[0].name=effect;
    for(const intensity of [0,50,95,100]){
      visual.intensity=intensity;
      for(const articulation of ['Compact / folded','Independent RANDOM','Broadly extended']){
        engine.vals.articulation=articulation;
        const text=engine.output();
        verify(text);
        assert.equal(text.includes('Preserve a connected structural path on each wing'),intensity>0);
        assert.equal(text.includes('Use the folded edge'),articulation==='Compact / folded');
        assert.equal(text.includes('Keep the load-bearing structure'),intensity>0 && effect!=='Seamless transition');
      }
    }
  }
});
