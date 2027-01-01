// Run from the project root with node tests/random-text.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('test-engine.cjs','utf8').split('// An empty project')[0];
assert.ok(source.endsWith('const get=id=>registry.get(id);\n'));
const {api,run,ctx,get}=new Function('require',source+'\nreturn {api,run,ctx,get};')(require);
const text=()=>api.state().expandedText;
const change=(id,value)=>{
 const input=get(id);
 assert.ok(input&&!input.disabled,id);
 input.onchange({target:{checked:value,value}});
};
async function check(){
 const baseline=api.output(),old=api.configuration();
 assert.equal(text().enabled,false);
 delete old.expansion.expandedText;
 api.restore(old);
 assert.equal(api.output(),baseline);
 change('nhExpandedText',true);
 const categories=get('nh_textCategory').children.map(o=>o.value).slice(2);
 assert.equal(new Set(categories).size,24);
 assert.ok(categories.includes(text().draws.textCategory));
 for(const name of categories){
  change('nh_textCategory',name);
  assert.ok(api.output().includes('Random text category: '+name+'\n'));
 }
 change('nh_textCategory','Independent RANDOM');
 change('nh_textForm','Independent RANDOM');
 change('nh_textPerspective','Environment');
 change('nh_textRelationship','Contradict the scene');
 change('nh_textMeaning','Symbolic');
 change('nh_textTiming','Aftermath');
 change('nh_textLength','Multiline');
 change('nh_textProfanity','Unrestricted');
 change('nhRandomTextBlocks',true);
 const prev=text().draws.textCategory;
 get('nhNewVariation').click();
 assert.notEqual(text().draws.textCategory,prev);
 assert.equal(text().textMeaning,'Symbolic');
 assert.equal(text().locked.textProfanity,true);
 text().locked.textCategory=true;
 const locked=text().draws.textCategory;
 get('nhNewVariation').click();
 assert.equal(text().draws.textCategory,locked);
 const config=api.configuration();
 for(const format of ['Optimized master','Full master','Modular','Selection only','Model-adaptive']){
  api.restore(config);
  api.state().format=format;
  const out=api.output();
  assert.equal(out,api.output());
  assert.ok(Array.from(out).length<=32000,format);
  assert.equal(out.split('Expanded random text: On').length,2);
  assert.match(out,/Text relationship: Contradict the scene/);
  assert.match(out,/ADAPTIVE TEXT BLOCKS/);
  assert.doesNotMatch(out,/^Random title form:|Build the title around|Default to one fresh title/m);
  for(const mode of ['scripture','exact','comic']){
   if(mode==='exact')run('vals.textmode="EXACT";vals.exact=["Keep THIS."]');
   else api.state()[mode].enabled=true;
   const protectedOutput=api.output(),selection=api.selectionExport();
   assert.doesNotMatch(protectedOutput,/Expanded random text|Contradict the scene|Profanity:|ADAPTIVE TEXT BLOCKS/);
   if(mode==='scripture')assert.match(protectedOutput,/SCRIPTURE VERIFICATION FIRST/);
   if(mode==='exact')assert.ok(protectedOutput.includes('Keep THIS.'));
   text().enabled=false;
   assert.equal(protectedOutput,api.output(),format+' '+mode);
   assert.equal(selection,api.selectionExport());
   text().enabled=true;
   if(mode==='exact')run('vals.textmode="RANDOM"');
   else api.state()[mode].enabled=false;
  }
  ctx.file={name:'nh.txt',text:async()=>out};
  api.restore(old);
  await run('importSavedPrompt(file)');
  assert.equal(text().enabled,true,format);
  for(const k of Object.keys(config.expansion.expandedText.locked))assert.equal(text()[k],config.expansion.expandedText[k],format+' '+k);
  assert.deepEqual(text().draws,config.expansion.expandedText.draws);
 }
 api.restore(config);
 assert.deepEqual(text(),config.expansion.expandedText);
 const before=api.output();
 change('nhVerse_enabled',true);
 assert.doesNotMatch(api.output(),/Expanded random text/);
 const paused=api.configuration();
 get('reset').click();
 api.restore(paused);
 change('nhVerse_enabled',false);
 assert.equal(before,api.output());
 get('reset').click();
 assert.equal(text().enabled,false);
 console.log('PASS: 24 categories, rolls, locks, TXT and JSON, classic backups, 5 exports and identical Scripture, EXACT and Comic prompts.');
}
check().catch(e=>{console.error(e);process.exitCode=1});
