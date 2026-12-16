const syncBar=document.querySelector('#sync');
let revision=0, draftKey='', dirty=false, writing=false, blocked=false, timer, importing=false;
function notice(message, actions=[]) {
  syncBar.replaceChildren(document.createTextNode(message));
  for(const [label,action] of actions){
    const button=document.createElement('button');
    button.textContent=label; button.onclick=action; syncBar.append(button);
  }
}
function readStored(storage,k){try{return JSON.parse(storage.getItem(k))}catch{return null}}
function cacheDraft(){sessionStorage.setItem(draftKey,JSON.stringify({revision,state}))}
function persistWorkspace(){
  if(!draftKey){localStorage.setItem(key,JSON.stringify(state));return}
  dirty=true;cacheDraft();
  if(blocked||importing)return;
  notice('Saving to your account…'); clearTimeout(timer);timer=setTimeout(flush,350);
}
function downloadDraft(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='signaldesk-workspace.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function conflict(){
  blocked=true;
  notice('Another session saved changes. Download your draft before opening the account copy.',[
    ['Download draft',downloadDraft],['Open account copy',()=>{
      if(confirm('Discard this tab’s pending changes and open the saved account copy?')){
        sessionStorage.removeItem(draftKey);location.reload()
      }
    }]
  ]);
}
async function flush(){
  if(!dirty||writing||blocked||importing)return;
  writing=true;
  const body=JSON.stringify({state,revision});
  try{
    const r=await fetch('/api/workspace',{method:'PUT',headers:{'Content-Type':'application/json'},body});
    if(r.status===409){conflict();return}
    if(!r.ok)throw Error(String(r.status));
    revision=(await r.json()).revision;
    dirty=JSON.stringify(state)!==JSON.stringify(JSON.parse(body).state);
    if(dirty)cacheDraft();
    else {sessionStorage.removeItem(draftKey);notice('Saved to your account')}
  }catch(e){
    notice(e.message==='413'?'Workspace exceeds the save limit. Shorten entries and retry.':'Cloud save failed. Your draft is in this tab.',[['Retry',flush],['Download draft',downloadDraft]]);
    return;
  }finally{writing=false}
  if(dirty)flush();
}
async function openWorkspace(){
  try{
    const response=await fetch('/api/workspace',{cache:'no-store'});
    if(response.status===401){
      state=readStored(localStorage,key)||fresh();
      notice('Practice is saved in this browser.');
      const a=document.createElement('a');a.href='/signin-with-chatgpt?return_to=/';a.target='_top';a.textContent='Sign in to sync';syncBar.append(a);
    }else{
      if(!response.ok)throw Error();
      const data=await response.json();draftKey=key+'.draft.'+data.user;revision=data.revision;
      const draft=readStored(sessionStorage,draftKey),legacy=readStored(localStorage,key);
      state=draft?.state||data.state||fresh();
      if(draft){
        dirty=true;
        if(draft.revision!==revision)conflict();else flush();
      }else if(!data.state && legacy){
        importing=true;
        const choose=useLegacy=>{
          if(useLegacy)state=legacy;
          importing=false;render();persistWorkspace();
        };
        notice('Bring your existing browser progress into this account?',[['Import browser progress',()=>choose(true)],['Start fresh',()=>choose(false)]]);
        return;
      }else notice(data.state?'Account workspace loaded':'Your practice will save to your account');
    }
    render();
  }catch{
    notice('Could not open your workspace.',[['Retry',()=>location.reload()]]);
  }
}
window.addEventListener('online',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
openWorkspace();
