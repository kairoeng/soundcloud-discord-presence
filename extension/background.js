const TOKEN = '__LOCAL_KEY__';
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message.kind !== 'presence' && message.kind !== 'status') return;
  if (message.kind === 'presence' && !sender.url?.startsWith('https://soundcloud.com/')) return;
  fetch('http://127.0.0.1:18765/' + message.kind, {method: 'POST', headers: {'Content-Type':'application/json','Authorization':'Bearer '+TOKEN}, body: JSON.stringify({...message.data, tab:sender.tab?.id}), signal:AbortSignal.timeout(3000)})
    .then(async r => {if(!r.ok) throw Error('HTTP '+r.status); respond(await r.json());})
    .catch(e => respond({error:'Мост недоступен. Запустите start.cmd. '+e.message}));
  return true;
});