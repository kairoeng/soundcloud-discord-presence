function check(){chrome.runtime.sendMessage({kind:'status'},r=>{document.querySelector('#status').textContent=r?.error || (r?.connected?'Discord подключён':'Discord не подключён')+'\n'+(r?.message||'')});}document.querySelector('#refresh').onclick=check;check();
const adToggle=document.querySelector('#adblock'),adStatus=document.querySelector('#adstatus');
async function loadAdState(){try{adToggle.checked=(await chrome.declarativeNetRequest.getEnabledRulesets()).includes('soundcloud_ads');}catch(e){adStatus.textContent=e.message;}}
adToggle.addEventListener('change',async()=>{adToggle.disabled=true;try{await chrome.declarativeNetRequest.updateEnabledRulesets(adToggle.checked?{enableRulesetIds:['soundcloud_ads']}:{disableRulesetIds:['soundcloud_ads']});adStatus.textContent='Обновите вкладку SoundCloud.';}catch(e){adStatus.textContent=e.message;await loadAdState();}finally{adToggle.disabled=false;}});
loadAdState();
