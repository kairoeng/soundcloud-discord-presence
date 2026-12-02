// ==UserScript==
// @name SoundCloud Presence
// @namespace https://github.com/kairoeng/soundcloud-discord-presence
// @version 1.2.0
// @description Показывает текущий трек SoundCloud в Discord.
// @match https://soundcloud.com/*
// @noframes
// @grant GM.xmlHttpRequest
// @connect 127.0.0.1
// ==/UserScript==

const tab = crypto.randomUUID();
startSampling(data => {
  GM.xmlHttpRequest({
    method: 'POST',
    url: 'http://127.0.0.1:18765/presence',
    headers: {'Content-Type': 'application/json', Authorization: 'Bearer __LOCAL_KEY__'},
    data: JSON.stringify({...data, tab}),
    timeout: 3000
  }).catch(error => console.debug('SoundCloud Presence', error.message));
});
