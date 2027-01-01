// Run from the NH root with node tests/prompt-recovery.cjs. No network or provider.
const fs=require('node:fs'),assert=require('node:assert/strict');
const original=fs.readFileSync('test-engine.cjs','utf8');
const source=original.split('// An empty project')[0];
assert.ok(source.endsWith('const get=id=>registry.get(id);\n'),'Check the test harness before reuse');
const loadHarness=new Function('require',source+'\nreturn {api,run,ctx,get};');
const {api,run,ctx,get}=loadHarness(require);
const clean=api.configuration();
async function upload(data){
 ctx.recoveryFile={name:'case.txt',text:async()=>data};
 await run('importSavedPrompt(recoveryFile)');
 assert.ok(!/unable to|no compatible/i.test(get('importStatus').textContent),get('importStatus').textContent+' '+(data.match(/^.{0,40}: .{0,55} 77%.*/m)?.[0]||'').slice(0,80));
}
async function check(){
 let total=0;
 for(const item of api.catalog.values()){
  assert.ok(item.description&&item.name.trim()===item.name,item.id);
  api.restore(clean);
  api.addInfluence(item,77);
  const generated=api.output();
  assert.ok(generated.includes(item.name+' 77%'),item.id);
  api.restore(clean);
  await upload(generated);
  const shown=api.activeInfluences();
  assert.equal(shown.length,1,item.id);
  assert.equal(shown[0].id,item.id);
  assert.equal(shown[0].value,77);
  assert.equal(shown[0].description,item.description);
  total++;
 }
 console.log('PASS: catalog entries restored individually',total);
 const hall='hall-of-illusions/carnival-reckoning/';
 const conf=JSON.parse(fs.readFileSync(hall+'settings.json','utf8'));
 const archived=fs.readFileSync(hall+'prompt.txt','utf8');
 await upload(archived);
 assert.deepEqual(Array.from(api.activeInfluences(),r=>r.value),[90,95]);
 assert.equal(!!get('nhOcSlasher').checked,false);
 assert.match(api.output(),/a broad diagonal flow through sparse objects/);
 for(const format of ['Optimized master','Full master','Model-adaptive','Modular','Selection only']){
  for(const on of [false,true]){
   api.restore(conf);
   const st=api.state();
   st.format=format;
   st.scene='Original chase scene\n';
   st.influences.find(x=>x.id==='Horror/Slasher Horror').ocSlasher=on;
   st.direction.paintOn=true; st.direction.paint=45;
   st.direction.focusOn=true; st.direction.focus=80;
   st.faithful=true;st.transformStyle=true;st.continuity=true;
   const txt=api.output();
   api.restore(clean);
   api.state().format=format;
   await upload(txt);
   const copy=api.output();
   assert.equal(!!get('nhOcSlasher').checked,on,format);
   assert.equal(copy.includes('OC Slasher —'),on,format);
   assert.equal(copy.includes('newly randomized, original slasher'),!on,format);
   assert.doesNotMatch(copy,/^Surreal manifestation: |^VARIATION CUES/m);
   assert.equal(api.state().scene,'Original chase scene\n');
   assert.match(copy,/PAINTERLY TEXTURE 45%/);
   assert.match(copy,/FOCAL CLARITY 80%/);
   assert.match(copy,/COMPLETE ARTISTIC STYLE TRANSFORMATION/);
   assert.equal(api.state().faithful,true);
   assert.equal(api.state().continuity,true);
   assert.equal(copy,txt,format+' round trip');
   const backup=api.configuration();api.restore(clean);api.restore(backup);
   assert.equal(api.output(),txt,format+' JSON round trip');
  }
 }
 console.log('PASS: Hall TXT, both slasher modes, five export formats, TXT and JSON');
 const inject=api.output().replace(/^HORROR: .*$/m,'HORROR: Unknown Style 50% (clear): bogus; Slasher Horror 101% (over): bogus; Apocalyptic Horror 75% (prominent): FOREIGN DESCRIPTION; Apocalyptic Horror 15% (clear): bogus.');
 await upload(inject);
 assert.deepEqual(Array.from(api.activeInfluences(),r=>[r.id,r.value]),[['Horror/Apocalyptic Horror',75]]);
 assert.doesNotMatch(api.output(),/FOREIGN DESCRIPTION|Unknown Style/);
 console.log('PASS: unknown names, duplicates, out-of-range strengths, foreign descriptions');
}
check().catch(err=>{console.error(err);process.exitCode=1});
