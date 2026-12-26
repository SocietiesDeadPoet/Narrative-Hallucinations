'use strict';
const status=document.querySelector('.status');
const promptUrl=document.querySelector('[data-prompt]')?.href;
let cachedPrompt;
async function readPrompt(){
 if(cachedPrompt===undefined){const r=await fetch(promptUrl);if(!r.ok)throw Error('Unable to read prompt.');cachedPrompt=await r.text()}
 return cachedPrompt;
}
async function copyText(text){
 if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);return}catch{}}
 const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.left='-9999px';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error('Clipboard unavailable.');
}
document.querySelector('#copy-prompt')?.addEventListener('click',async e=>{
 const b=e.currentTarget;b.disabled=true;try{await copyText(await readPrompt());status.textContent='Original prompt copied.'}catch{status.textContent='Could not copy. Open the TXT and select its text instead.'}finally{b.disabled=false}
});
document.querySelector('#share-link')?.addEventListener('click',async event=>{
 const url=new URL(document.querySelector('link[rel="canonical"]').href);
 const version=event.currentTarget.dataset.cardVersion;
 if(version)url.searchParams.set('card',version);
 try{await copyText(url.href);status.textContent='Shareable gallery link copied.'}catch{status.textContent='Copy the page address from your browser to share it.'}
});
document.querySelector('#prompt-preview')?.addEventListener('toggle',async e=>{
 const d=e.currentTarget;if(!d.open)return;const p=d.querySelector('pre');
 try{p.textContent=await readPrompt()}catch{p.textContent='The preview could not load. Use the original TXT link.'}
});
document.querySelector('#copy-task')?.addEventListener('click',async()=>{
 const message=document.querySelector('#task-status');
 try{
  await copyText(document.querySelector('#ai-task').textContent);
  message.textContent='AI task copied.';
 }catch{
  message.textContent='Select the task above and copy it manually.';
 }
});
