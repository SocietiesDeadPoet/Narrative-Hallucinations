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
  '  worldPool, importSavedPrompt, parseWingCounts, reviewWingPaths, get state(){return state},get vals(){return vals},',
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
  assert.match(text,/own anatomical side beside the thoracic spine/);
  assert.match(text,/first support clear the other body/);
  assert.match(text,/Cropped portraits cannot remove a wing/);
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
      assert.equal(text.includes('stagger the torsos in depth'),castLayout<2);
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

// Measured visual observations, not pixel recognition. Reference order is
// independent of the characters' screen order. Coordinates are image percentages.
const span=(owner,start,end,mountOwner=owner,condition='continuous')=>({owner,mountOwner,start,end,condition,blockedBy:null});
test('an absent second wing on each owner cannot pass as two complete pairs',()=>{
  const result=engine.reviewWingPaths({expected:[2,2],paths:[
    {...span(1,[54,43],[87,9]),socket:[50,40,58,47]},
    {...span(2,[25,34],[64,14]),socket:[22,32,28,36]}
  ]});
  assert.equal(result.status,'Mismatch');
  assert.deepEqual(result.traced,[1,1]);
  assert.equal(result.issues.length,2);
});
test('four candidates with obscured roots do not establish continuity',()=>{
  const result=engine.reviewWingPaths({expected:[2,2],paths:[
    {...span(1,[53,58],[84,39]),socket:[49,55,56,61]},span(1,[43,49],[23,74],null,'unclear'),
    span(2,[25,48],[68,35]),{...span(2,[9,51],[2,59],null,'unclear'),blockedBy:2}
  ]},[2,2]);
  assert.equal(result.status,'Unverified');
  assert.deepEqual(result.traced,[1,0]);
  assert.equal(result.unclear.length,3);
});
test('ownership, reversed duplicates, hidden attachments and wrong counts are distinct',()=>{
  const a={...span(1,[19,39],[3,18]),socket:[18,38,20,41]};
  const b={...span(1,[22,40],[31,15]),socket:[21,38,23,41]};
  const c={...span(2,[60,55],[53,29]),socket:[58,52,61,56]};
  const d={...span(2,[64,54],[83,27]),socket:[62,52,66,56]};
  const review=(paths,expected=[2,2])=>engine.reviewWingPaths({expected,paths});
  assert.equal(review([a,b,c,d]).status,'Reported paths match');
  assert.equal(review([a,b,c,d],[1,3]).status,'Mismatch');
  assert.equal(review([a,b,c,{...d,mountOwner:1}]).status,'Mismatch');
  assert.equal(review([a,b,c,{...d,mountOwner:null}]).status,'Unverified');
  assert.equal(review([a,b,c,span(2,c.end,c.start)]).status,'Mismatch');
  for(const condition of ['behind-body','merged','detached','wrong-material','wrong-side','wrong-mount'])
    assert.equal(review([a,b,c,{...d,condition}]).status,'Mismatch');
  assert.equal(review([a],[1,0]).status,'Reported paths match');
  assert.equal(review([a],[1,null]).status,'Unverified');
  assert.equal(review([a,{...b,owner:null}],[1]).status,'Unverified');
  assert.equal(engine.reviewWingPaths({expected:[1],paths:[a]},[2]).status,'Unverified');
  assert.throws(()=>review([{...a,start:[120,60]}]));
  assert.throws(()=>review([{...a,condition:'pass'}]));
  assert.throws(()=>review([],[]));
});
test('optional wing counts bind to distinct references without assuming pairs or inventing cast',()=>{
  const state=reset();
  assert.doesNotMatch(engine.output(),/Wing counts in character reference order/);
  state.wingCounts=engine.parseWingCounts('2, 0, 1, ?, 4');
  for(const format of [...engine.formats,'Legacy Alpha 2f']){
    if(format==='JSON configuration')continue;
    state.format=format;
    for(const text of [engine.output(),engine.selectionExport(),engine.referenceContract()]){
      assert.equal(text.split('Wing counts in character reference order: 2, 0, 1, ?, 4').length,2);
      assert.match(text,/Character 1 has 2 wings. Character 2 has no wings. Character 3 has one wing. Character 4 has the reference count. Character 5 has 4 wings/);
      assert.match(text,/Separate the first supporting segment/);
    }
  }
  const saved=engine.configuration();
  engine.restore(JSON.parse(JSON.stringify(saved)));
  assert.deepEqual(engine.state.wingCounts,[2,0,1,null,4]);
  for(const invalid of ['2,,2','1.4','-1','2, print this','2,',[2,true],[{}]]){
    assert.throws(()=>engine.parseWingCounts(invalid));
  }
  reset();
  assert.deepEqual(engine.state.wingCounts,[]);
});

test('TXT imports preserve Check continuity and optional counts without retaining previous references',async()=>{
  const state=reset();
  const initial=engine.output();
  state.continuity=true;
  state.wingCounts=[2,2];
  const locked=engine.output();
  const load=text=>engine.importSavedPrompt({name:'wing-test.txt',text:async()=>text});
  reset();
  await load(locked.replace(/\n/g,'\r\n'));
  assert.equal(engine.state.continuity,true);
  assert.deepEqual(engine.state.wingCounts,[2,2]);
  assert.match(engine.output(),/Separate the first supporting segment/);
  await load(initial);
  assert.equal(engine.state.continuity,false);
  assert.deepEqual(engine.state.wingCounts,[]);
  assert.doesNotMatch(engine.output(),/Wing counts in character reference order/);
});

test('a neighbor, including a wingless one, can block a mount even with matching owner and count',()=>{
  const a={...span(1,[39,40],[20,12]),socket:[38,38,41,42]};
  const b={...span(1,[44,40],[77,12]),socket:[42,38,45,42]};
  const review=edit=>engine.reviewWingPaths({expected:[2,0],paths:[a,{...b,...edit}]});
  assert.equal(review({}).status,'Reported paths match');
  for(const blockedBy of [1,2]){
    const result=review({blockedBy});
    assert.equal(result.status,'Unverified');
    assert.deepEqual(result.traced,[1,0]);
    assert.match(result.text,blockedBy===1?/its own body/:/covered by character 2/);
  }
  assert.equal(review({blockedBy:undefined}).status,'Unverified');
  for(const socket of [null,undefined])assert.equal(review({socket}).status,'Unverified');
  for(const start of [[41,40],[47,40],[44,37],[44,43]]){
    assert.equal(review({start}).status,'Mismatch');
    assert.match(review({start}).text,/outside the reported mount/);
  }
  assert.throws(()=>review({socket:[20,10,10,40]}));
  assert.throws(()=>review({blockedBy:3}));
});

test('close staging follows the reference order even with automatic counts and partial locks',()=>{
  const state=reset();
  for(const wingCounts of [[],[2,0],[2,2],[null,2]]){
    state.wingCounts=wingCounts;
    for(const castLayout of [2,3]){
      Object.assign(engine.vals,{anchorMode:'Random',castLayout});
      const before=engine.configuration();
      const text=engine.output();
      assert.match(text,castLayout===2?/first referenced identity in front of the others/:/first referenced identity behind the others/);
      assert.match(text,/preserve their interaction/i);
      assert.deepEqual(engine.configuration(),before);
    }
  }
});
