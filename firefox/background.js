browser.runtime.onMessage.addListener((message, sender) => {
  if (message.kind === 'presence') {
    if (!sender.tab || !sender.url?.startsWith('https://soundcloud.com/')) return;
  } else if (message.kind !== 'status') return;
  return forward(message, sender).catch(error => ({error: error.message}));
});

async function forward(message, sender) {
  const {token} = await browser.storage.managed.get('token');
  if (!token) throw Error('Установите SoundCloud Presence 1.3.0 для Windows и перезапустите Firefox.');
  const response = await fetch('http://127.0.0.1:18765/' + message.kind, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + token},
    body: JSON.stringify({...message.data, tab: 'firefox-' + sender.tab?.id}),
    signal: AbortSignal.timeout(3000)
  });
  if (!response.ok) throw Error('Ошибка соединения с мостом: HTTP ' + response.status);
  return response.json();
}
