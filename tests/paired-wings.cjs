// Run with node tests/paired-wings.cjs. Checks exported instructions, not rendered pixels.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

// Load the browser compiler without starting the UI or making network calls.
function stub() {
  return new Proxy(function () { return stub(); }, {
    get(_, key) {
      if (key === Symbol.toPrimitive) return () => '';
      if (key === Symbol.iterator) return function* () {};
      return key === 'length' ? 0 : stub();
    }
  });
}
const context = {window: stub(), document: stub(), location: {hash: ''},
  localStorage: {getItem: () => null}, structuredClone};
const inline = [...read('index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).find(src => src.includes('const MASTER='));
const engine = read('convergence.js').split('try{if(location.hash.startsWith')[0];
vm.runInNewContext([read('prompt-integrity.js'), read('catalog.js'), inline, engine,
  'globalThis.api={output,formats,models,vals,by,state,parseVisual,visualRules,referenceContract};})();'
].join('\n'), context);

const {output, formats, models, vals, by, state, parseVisual, visualRules, referenceContract} = context.api;
const fixture = 'Visual diffusion: 90% | Random 100% | Reference-derived 100% | Particle Dispersion 100%';
state.compositionEnabled = true;
state.visual = parseVisual(fixture);
Object.assign(vals, {ratio:'3:4', azimuth:35, inclination:-10, distance:50});
let count = 0;
for (const format of formats.filter(x => x !== 'JSON configuration')) {
  state.format = format;
  for (const model of format === 'Model-adaptive' ? models : ['Universal']) {
    state.model = model;
    for (const articulation of by.articulation[3]) {
      for (const coordination of by.coordination[3]) {
        Object.assign(vals, {articulation, coordination});
        const prompt = output();
        for (const key of ['WING PLACEMENT —', fixture, 'Apply diffusion only to eligible visible wing surfaces.']) {
          assert.equal(prompt.split(key).length, 2, [format, model, key].join(' '));
        }
        assert.ok(prompt.indexOf('WING PLACEMENT') < prompt.indexOf(fixture));
        assert.match(prompt,/zero, single, paired or multiple/);
        assert.match(prompt,/including folded or matched poses/);
        assert.match(prompt,/Never move a root, open a folded wing/);
        assert.match(prompt,/reposition whole characters in depth/);
        assert.ok(prompt.includes('Appendage articulation: '+articulation)||prompt.includes('Appendage articulation — '+articulation));
        assert.ok(prompt.includes('Paired appendage coordination: '+coordination)||prompt.includes('Paired appendage coordination — '+coordination));
        assert.doesNotMatch(prompt,/entire wingspan inside the portrait/);
        assert.equal(vals.articulation, articulation);
        assert.equal(vals.coordination, coordination);
        count++;
      }
    }
  }
}
state.format = 'JSON configuration';
assert.equal(JSON.parse(output()).expansion.visual.stacks.effect[0].name, 'Particle Dispersion');
state.format = 'Optimized master';
vals.articulation = 'Independent RANDOM';
vals.coordination = 'Independent RANDOM';
assert.match(referenceContract(), /WING PLACEMENT/);
assert.ok(output().length < 32000);
for (const fx of ['Dematerialization 100%', 'Particle Dispersion 80% + Dematerialization 60%', 'Seamless transition 100%']) {
  state.visual = parseVisual(fixture.replace('Particle Dispersion 100%', fx));
  assert.match(visualRules().join(' '), /Apply diffusion only to eligible visible wing surfaces/);
}
for (const inactive of ['', fixture.replace('90%', '0%'), 'Visual diffusion: 90% | Off | Off | Off']) {
  state.visual = parseVisual(inactive);
  assert.doesNotMatch(output(), /Apply diffusion only to eligible visible wing surfaces/);
  assert.match(output(), /WING PLACEMENT/);
}
state.comic.enabled = true;
state.comic.reveal = true;
assert.match(output(), /Honor explicit visibility exceptions/);
assert.doesNotMatch(output(), /entire wingspan inside the portrait/);
state.comic.enabled = false;
vals.ratio = '16:9';
assert.doesNotMatch(output(), /entire wingspan inside the portrait/);
state.visual.sheet = true;
assert.match(output(), /Check anatomy, visibility and continuity at every stage/);
assert.match(output(), /Verify exactly/);
console.log(count, 'export combinations passed, plus effects, JSON, comics and transformation checks.');

// The engine must preserve each user's design verbatim and apply the same rules
// without recognizing character names, species or filenames.
state.visual = parseVisual(fixture);
vals.ratio = '3:4';
const designs = [
  'A wingless traveler with two arms.',
  'A courier with one mechanical wing on the right only.',
  'A bird whose wings are its forelimbs.',
  'A moth with two pairs of wings.',
  'A wingless pilot beside a six-winged guardian and a one-winged automaton.'
];
let cases = 0;
for (const format of formats.filter(x => x !== 'JSON configuration')) {
  state.format = format;
  for (const comic of [false, true]) {
    state.comic.enabled = comic;
    const contract = referenceContract(false);
    for (const design of designs) {
      state.identity = design;
      const text = output();
      assert.ok(text.includes(design));
      assert.ok(text.includes(contract));
      assert.match(text, /zero, single, paired or multiple/);
      assert.match(text, /asymmetry, mount type, material and function/);
      assert.match(text, /Never count visible fragments as separate wings/);
      assert.match(text, /including wing forelimbs/);
      cases++;
    }
  }
}
console.log(cases, 'character and mixed-cast prompt checks passed.');
