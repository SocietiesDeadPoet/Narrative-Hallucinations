// From a checkout, run: node tests/run-regression.js
// Offline prompt checks only. No renders or publishing.
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const options = {cwd:path.resolve(__dirname,'..'), stdio:'inherit'};
for (const args of [
  ['--test','tests/wing-continuity.test.cjs','tests/paired-wings.cjs'],
  ['test-engine.cjs','--directions'],
  ['test-transformations.cjs'],
  ['test-engine.cjs']
]) execFileSync(process.execPath,args,options);
