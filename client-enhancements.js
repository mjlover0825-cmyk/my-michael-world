module.exports = function enhanceClient(html) {
  const additions = String.raw`
/* My Michael World client-side feature completion */
(function () {
  let chatBoundSocket = null;
  function addChatMessage(nick, message) {
    const list = document.getElementById('mwChatMessages');
    if (!list) return;
    const row = document.createElement('div');
    row.style.cssText = 'padding:3px 0;overflow-wrap:anywhere;color:#f4f0e8;font-size:13px';
    const name = document.createElement('b');
    name.textContent = String(nick || '손님') + ': ';
    name.style.color = '#f6d58c';
    const body = document.createElement('span');
    body.textContent = String(message || '');
    row.append(name, body);
    list.appendChild(row);
    while (list.children.length > 60) list.removeChild(list.firstChild);
    list.scrollTop = list.scrollHeight;
  }
  function bindChat() {
    if (typeof mpSocket === 'undefined' || !mpSocket || chatBoundSocket === mpSocket) return;
    chatBoundSocket = mpSocket;
    mpSocket.on('chat:message', d => addChatMessage(d && d.nick, d && d.text));
    mpSocket.on('connect', () => addChatMessage('시스템', '온라인 채팅에 연결됐어요.'));
  }
  function makePanel() {
    if (document.getElementById('mwChatPanel')) return;
    const panel = document.createElement('section');
    panel.id = 'mwChatPanel';
    panel.style.cssText = 'position:fixed;left:14px;bottom:14px;width:270px;height:230px;z-index:99990;background:rgba(17,22,32,.9);border:1px solid #c5a86b;border-radius:12px;padding:9px;box-sizing:border-box;color:white;font:14px system-ui;display:flex;flex-direction:column;gap:6px;box-shadow:0 4px 18px #0007';
    const title = document.createElement('div');
    title.textContent = '💬 서버 채팅';
    title.style.cssText = 'font-weight:700;color:#f6d58c';
    const messages = document.createElement('div');
    messages.id = 'mwChatMessages';
    messages.style.cssText = 'flex:1;overflow:auto;min-height:0;border-top:1px solid #ffffff22;padding-top:5px';
    const form = document.createElement('form');
    form.style.cssText = 'display:flex;gap:5px';
    const input = document.createElement('input');
    input.maxLength = 180;
    input.placeholder = '메시지 입력...';
    input.setAttribute('aria-label','채팅 메시지');
    input.style.cssText = 'min-width:0;flex:1;padding:7px;border-radius:7px;border:1px solid #777;background:#222b39;color:white';
    const send = document.createElement('button');
    send.type = 'submit';
    send.textContent = '전송';
    send.style.cssText = 'padding:6px 9px;border:0;border-radius:7px;background:#d6b46d;color:#231b12;font-weight:700';
    form.append(input, send);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      if (typeof mpSocket === 'undefined' || !mpSocket || !mpSocket.connected) {
        addChatMessage('시스템','온라인 서버에 연결되지 않았어요.');
        return;
      }
      mpSocket.emit('chat:send', { text: value });
      input.value = '';
    });
    panel.append(title, messages, form);
    document.body.appendChild(panel);
  }
  function makeEmotes() {
    if (document.getElementById('mwEmoteWrap')) return;
    const wrap = document.createElement('div');
    wrap.id = 'mwEmoteWrap';
    wrap.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:99991;font:14px system-ui';
    const toggle = document.createElement('button');
    toggle.textContent = '🎭 감정표현';
    toggle.style.cssText = 'border:1px solid #d5bb83;border-radius:10px;padding:9px 12px;background:#282c3b;color:white;font-weight:700';
    const menu = document.createElement('div');
    menu.style.cssText = 'display:none;margin-bottom:6px;padding:7px;background:#202635;border:1px solid #bca16d;border-radius:10px;gap:5px;flex-direction:column';
    for (const [label, emoji] of [['박수','👏'],['인사','👋'],['춤','🕺'],['환호','🎉']]) {
      const b = document.createElement('button');
      b.textContent = emoji + ' ' + label;
      b.style.cssText = 'padding:7px 10px;border:0;border-radius:7px;background:#394257;color:white;text-align:left';
      b.addEventListener('click', () => {
        window.__mwEmoteUntil = Date.now() + 1800;
        if (typeof mpSocket !== 'undefined' && mpSocket) mpSocket.emit('player:emote', { duration: 1800, name: label });
        menu.style.display = 'none';
        if (typeof toast === 'function') toast(label + ' 감정표현!');
      });
      menu.appendChild(b);
    }
    toggle.addEventListener('click', () => { menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex'; });
    wrap.append(menu, toggle);
    document.body.appendChild(wrap);
  }
  window.addEventListener('keydown', e => {
    if (Date.now() >= (window.__mwEmoteUntil || 0)) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('pointerdown', e => {
    if (Date.now() < (window.__mwEmoteUntil || 0) && e.target && e.target.tagName === 'CANVAS') {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  }, true);
  function installOverrides() {
    if (typeof mpSocket !== 'undefined' && mpSocket) bindChat();
    makePanel();
    makeEmotes();
    if (typeof startRace === 'function' && !startRace.__mwSpaceRace) {
      const run = function () {
        miniScene = 'race';
        if (typeof closeModal === 'function') closeModal();
        if (mash.timer) clearInterval(mash.timer);
        mash.active = true; mash.left = 10; mash.count = 0;
        let lastTap = 0;
        mash.timer = setInterval(() => {
          mash.left = Math.max(0, mash.left - .1);
          if (mash.left <= 0) {
            mash.active = false;
            clearInterval(mash.timer);
            if (typeof mpSocket !== 'undefined' && mpSocket && mpSocket.connected) mpSocket.emit('race:score', { score: mash.count });
            if (typeof toast === 'function') toast('연타 종료! 내 기록: ' + mash.count + '회');
            setTimeout(() => { miniScene = ''; }, 1600);
          }
        }, 100);
        const keyHandler = e => {
          if (!mash.active || e.code !== 'Space' || e.repeat) return;
          e.preventDefault();
          const now = Date.now();
          if (now - lastTap < 250) return;
          lastTap = now; mash.count++;
        };
        window.addEventListener('keydown', keyHandler, true);
      };
      run.__mwSpaceRace = true;
      startRace = run;
    }
    if (typeof miniGamesUI === 'function' && !miniGamesUI.__mwRooms) {
      const open = function () {
        if (typeof showModal !== 'function') return;
        showModal('<h2>🎮 미니게임 방</h2><p>방을 만들거나 공개 방에 참가하세요.</p>' +
          '<input id="miniRoomName" maxlength="24" placeholder="방 이름" value="스페이스 연타 대결">' +
          '<select id="miniRoomGame"><option value="race">스페이스 연타 배틀</option><option value="hide">숨바꼭질</option><option value="tag">술래잡기</option></select>' +
          '<select id="miniRoomMax"><option value="2">2명</option><option value="4" selected>4명</option><option value="8">8명</option><option value="12">12명</option><option value="50">50명</option></select>' +
          '<button class="pri" onclick="createMiniRoom()">방 만들기</button><hr><h3>공개 방 목록</h3><div id="miniRoomList">불러오는 중...</div><button onclick="refreshMiniRooms()">새로고침</button>');
        if (typeof refreshMiniRooms === 'function') refreshMiniRooms();
      };
      open.__mwRooms = true;
      miniGamesUI = open;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installOverrides, { once:true });
  else installOverrides();
  const attachTimer = setInterval(() => {
    if (typeof mpSocket !== 'undefined' && mpSocket) bindChat();
    if (document.getElementById('mwChatPanel') && document.getElementById('mwEmoteWrap')) clearInterval(attachTimer);
    else { makePanel(); makeEmotes(); }
  }, 500);
})();
`;
  const tags = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)];
  const inline = tags.filter(m => !/\\bsrc\\s*=/.test(m[1] || ''));
  if (!inline.length) throw new Error('Could not find an inline game script for client enhancements');
  const target = inline[inline.length - 1];
  const closeAt = target.index + target[0].lastIndexOf('</script>');
  return html.slice(0, closeAt) + additions + html.slice(closeAt);
};
