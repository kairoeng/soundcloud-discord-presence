(() => {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const invited = location.hash.slice(1).replace(/^sc-room=/, '');
  const invitation = location.hash.startsWith('#sc-room=') && uuid.test(invited) ? invited : '';
  const storageKey = 'sc-presence-joined-room';
  const shell = document.createElement('div');
  shell.id = 'sc-presence-room';
  shell.style.cssText = 'position:fixed;right:20px;bottom:65px;z-index:2147483646';
  document.body.append(shell);
  const ui = shell.attachShadow({mode:'open'});
  ui.innerHTML = `
    <style>
    :host{all:initial;font:14px/1.45 system-ui,sans-serif;color:#fff}
    *{box-sizing:border-box} [hidden]{display:none!important}
    button{font:inherit;color:inherit;cursor:pointer;border:0}
    button:focus-visible{outline:3px solid #ffbe89;outline-offset:3px}
    .trigger{display:flex;align-items:center;gap:10px;margin-left:auto;padding:10px 17px;border-radius:32px;background:#211c24;color:white;box-shadow:0 4px 24px #0003}
    .bars{display:inline-flex;align-items:center;gap:3px;height:20px}
    i{width:3px;height:14px;background:#ff9259;border-radius:3px}
    i:nth-child(2){height:20px;animation-delay:-.4s!important}i:nth-child(3){height:10px;animation-delay:-.7s!important}
    .live i{animation:beat .85s ease-in-out infinite alternate}
    @keyframes beat{to{transform:scaleY(.35)}}
    section{position:relative;margin-bottom:9px;width:min(340px,calc(100vw - 40px));padding:22px;border-radius:19px;background:radial-gradient(ellipse at 100% 0%,#503444,transparent 65%),#1c191e;color:white;box-shadow:0 12px 48px #0005;animation:show .2s ease-out}
    @keyframes show{from{opacity:0;transform:translateY(6px)}}
    @media(prefers-reduced-motion:reduce){*,i{animation:none!important}}
    h2{font-size:20px;margin:0 20px 9px 0}p{margin:0 0 16px;color:#ded3d7}
    #track{font-weight:650;color:white;overflow-wrap:anywhere}
    .actions{display:flex;flex-wrap:wrap;gap:8px}
    .actions button{border-radius:10px;padding:9px 13px;background:#413840;color:white}
    #action{background:#ff9962;color:#29150a;font-weight:650}
    #close{position:absolute;top:10px;right:10px;background:transparent;color:white;font-size:20px}
    </style>
    <section hidden aria-label="Комната SoundCloud"><button id="close" aria-label="Свернуть">×</button>
    <h2>Слушать вместе</h2><p id="info" role="status"></p><p id="track" hidden></p>
    <div class="actions"><button id="action"></button><button id="leave" hidden>Выйти</button></div></section>
    <button class="trigger" aria-expanded="false"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>Слушать вместе</button>`;
  const el = selector => ui.querySelector(selector);
  let peer, role = '', room = '', pending = false, timer, openLink;
  const guests = new Set();
  const info = text => el('#info').textContent = text;
  function panel(open) {
    el('section').hidden = !open;
    el('.trigger').setAttribute('aria-expanded', String(open));
  }
  el('.trigger').onclick = () => panel(el('section').hidden);
  el('#close').onclick = () => panel(false);
  function reset(note) {
    const previous = peer;
    peer = null;
    previous?.destroy();
    guests.clear();
    clearTimeout(timer);
    sessionStorage.removeItem(storageKey);
    role = room = '';
    openLink = null;
    pending = false;
    el('#action').hidden = false;
    el('#action').textContent = invitation ? 'Присоединиться' : 'Создать комнату';
    el('#leave').hidden = el('#track').hidden = true;
    el('.trigger').classList.remove('live');
    info(note || (invitation ? 'Ведущий управляет треком, паузой и позицией вашего плеера в этой вкладке. Связь через WebRTC; ведущему может быть виден ваш IP.' : 'Создайте комнату и отправьте другу ссылку. Нужно расширение у обоих. Связь через PeerJS и WebRTC; участники могут видеть сетевые адреса друг друга.'));
  }
  function trackURL(raw) {
    try {
      const url = new URL(raw);
      if (url.origin === 'https://soundcloud.com' && /^\/[\w-]+\/[\w-]+\/?$/.test(url.pathname)) return url.origin + url.pathname.replace(/\/$/,'');
    } catch {}
    return '';
  }
  function sync(state) {
    const url = trackURL(state?.url);
    if (!url || typeof state.playing !== 'boolean' || !Number.isFinite(state.elapsed)) return;

    el('#track').hidden = false;
    el('#track').textContent = String(state.title || '').slice(0,200);
    const local = readSoundCloudPlayer();
    if (trackURL(local.url) !== url) {
      if (trackURL(location.href) !== url) {
        sessionStorage.setItem(storageKey, room);
        location.assign(url + '#sc-room=' + room);
      } else if (state.playing) {
        const start = document.querySelector('.soundTitle__playButton button, .soundTitle__playButton .sc-button-play');
        start?.click();
        info('Если музыка не началась, нажмите ▶ у трека.');
      }
      return;
    }
    if (local.playing !== state.playing) document.querySelector('.playControl')?.click();
    const drift = Math.abs(local.elapsed - state.elapsed);
    if (drift > 2 && local.duration > 0) {
      const media = Array.from(document.querySelectorAll('audio')).find(a => Number.isFinite(a.duration) && Math.abs(a.duration-local.duration)<3);
      if (media) media.currentTime = Math.min(state.elapsed,media.duration);
      else {
        const bar = document.querySelector('.playbackTimeline__progressWrapper');
        const box = bar?.getBoundingClientRect();
        if (box?.width) {
          const options = {bubbles:true,clientX:box.left + box.width*Math.min(1,Math.max(0,state.elapsed/local.duration)),clientY:box.top+box.height/2};
          for (const type of ['mousedown','mouseup','click']) bar.dispatchEvent(new MouseEvent(type,options));
        }
      }
    }
    info(state.playing && !local.playing ? 'Если браузер ждёт нажатия, включите трек вручную.' : 'Вы слушаете вместе с ведущим.');
    el('.trigger').classList.toggle('live',state.playing);
  }
  function broadcast() {
    if (role !== 'host' || !peer?.open) return;
    const state = readSoundCloudPlayer();
    el('#track').hidden = !state.title;
    el('#track').textContent = state.title || '';
    el('.trigger').classList.toggle('live',state.playing);
    info('Вы ведущий · гостей: ' + guests.size);
    for (const guest of guests) if (guest.open) guest.send({url:state.url,title:state.title,playing:state.playing,elapsed:state.elapsed});
  }
  function connect(mode) {
    if (pending || peer) return;
    role = mode;
    pending = true;
    room = mode === 'host' ? crypto.randomUUID() : invitation;
    el('#action').hidden = true;
    el('#leave').hidden = false;
    info('Соединяем комнату…');
    const current = new Peer(mode === 'host' ? 'sc-room-'+room : undefined);
    peer = current;
    const stop = message => { if (peer === current) reset(message); };
    timer = setTimeout(()=>stop('Не удалось подключиться. Проверьте сеть и попробуйте ещё раз.'),25000);
    current.on('error',()=>stop('Комната или сервер связи недоступны. Попробуйте ещё раз.'));
    current.on('open',()=>{
      if (peer !== current) return;
      if (mode === 'host') {
        clearTimeout(timer);
        pending = false;
        openLink = 'https://soundcloud.com/#sc-room='+room;
        el('#action').hidden = false;
        el('#action').textContent = 'Скопировать приглашение';
        broadcast();
      } else {
        const link = current.connect('sc-room-'+room,{reliable:true});
        link.on('open',()=>{clearTimeout(timer);pending=false;sessionStorage.setItem(storageKey,room); info('Подключено. Ждём трек ведущего.');});
        link.on('data',state=>{if(peer===current && state) sync(state);});
        link.on('close',()=>stop('Соединение с ведущим завершено.'));
        link.on('error',()=>stop('Связь с ведущим прервалась.'));
      }
    });
    current.on('connection',link=>{
      if (mode !== 'host' || guests.size >= 12) {link.close();return;}
      link.on('open',()=>{guests.add(link);broadcast();});
      link.on('close',()=>{guests.delete(link);broadcast();});
      link.on('error',()=>{guests.delete(link);broadcast();});
    });
  }
  el('#action').onclick = async () => {
    if (role === 'host' && openLink) {
      try {await navigator.clipboard.writeText(openLink);el('#action').textContent='Ссылка скопирована';}
      catch {window.prompt('Скопируйте приглашение', openLink);}
    } else connect(invitation ? 'guest' : 'host');
  };
  el('#leave').onclick = ()=>reset('Вы вышли из комнаты.');
  const resume = invitation && sessionStorage.getItem(storageKey) === invitation;
  reset();
  panel(Boolean(invitation));
  if (resume) connect('guest');
  setInterval(broadcast,1200);
})();

