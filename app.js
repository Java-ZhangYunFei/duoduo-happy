(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const storeKey = 'duoduo-little-world-v1';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storeKey) || '{}') || {}; } catch { /* 隐私模式仍可正常游玩。 */ }
  const validStamps = ['visit', 'hug', 'luck', 'memory', 'postcard', 'secret'];
  const stamps = new Set(Array.isArray(saved.stamps) ? saved.stamps.filter(id => validStamps.includes(id)) : []);
  let selectedColor = ['pink', 'cream', 'lavender', 'sage'].includes(saved.color) ? saved.color : 'pink';
  let cardMessage = typeof saved.message === 'string' ? Array.from(saved.message).slice(0, 24).join('') : '今天也要可爱梓燕';
  let isNight = saved.night === true;
  const checkinNow = new Date();
  const checkinDayKey = `${checkinNow.getFullYear()}-${String(checkinNow.getMonth() + 1).padStart(2, '0')}-${String(checkinNow.getDate()).padStart(2, '0')}`;
  const moodInfo = {
    sunny: { symbol: '☀', label: '晴天心情', message: '把这份甜甜的心情收好，今天的你自带一束光。' },
    cloudy: { symbol: '☁', label: '慢悠悠心情', message: '慢一点也很好，布布陪你把今天过得软乎乎。' },
    rainy: { symbol: '☂', label: '需要抱抱', message: '有点累也没关系，先照顾好自己，再去做下一件小事。' },
    sparkly: { symbol: '✦', label: '闪闪发光', message: '能量已经装满啦，去完成一件让自己开心的事吧。' }
  };
  const missionSets = [
    ['给自己倒一杯水', '伸个懒腰，深呼吸三次', '对镜子里的自己笑一下'],
    ['整理桌面上的一小角', '给喜欢的人发一个可爱表情', '记下一件今天的开心事'],
    ['抱抱自己十秒钟', '看一眼窗外的天空', '说出一句给自己的夸夸']
  ];
  const savedCheckin = saved.checkin?.date === checkinDayKey ? saved.checkin : {};
  let checkinMood = moodInfo[savedCheckin.mood] ? savedCheckin.mood : '';
  let missionSetIndex = Number.isInteger(savedCheckin.set) ? Math.abs(savedCheckin.set) % missionSets.length : (checkinNow.getDate() + checkinNow.getMonth()) % missionSets.length;
  let missionDone = Array.isArray(savedCheckin.done) && savedCheckin.done.length === 3 ? savedCheckin.done.map(Boolean) : [false, false, false];
  let dialogCleanup = () => {};
  let previousFocus;
  let toastTimer;
  let speechTimer;
  let hugCount = 0;
  const dialog = $('#happy-dialog');
  const dialogContent = $('#dialog-content');
  const palette = {
    pink: { name: '草莓奶油粉', background: '#fae6e5', accent: '#c77e94' },
    cream: { name: '香草奶油黄', background: '#f6edd4', accent: '#b69559' },
    lavender: { name: '晚风薰衣草', background: '#e9e3f3', accent: '#a08bbc' },
    sage: { name: '开心果绿', background: '#e2eadc', accent: '#7f9e85' }
  };

  function persist() {
    try { localStorage.setItem(storeKey, JSON.stringify({ stamps: [...stamps], color: selectedColor, message: cardMessage, night: isNight, checkin: { date: checkinDayKey, mood: checkinMood, set: missionSetIndex, done: missionDone } })); } catch { /* 存储不可用时保留本次会话状态。 */ }
  }
  function toast(message) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('show');
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3100);
  }
  function unlock(id, quietly = false) {
    if (stamps.has(id)) return;
    stamps.add(id);
    persist();
    $('#collection-count').textContent = `${stamps.size} / 6`;
    if (!quietly) toast(stamps.size === 6 ? '六枚小印章集齐啦！快乐收藏家就是你 ♡' : '叮！收集到一枚新的快乐印章 ✿');
  }

  // 粒子只在触发时绘制，暂停页签时不持续消耗动画资源。
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let frame = 0;
  let lastFrame = 0;
  function resizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();
  function animateParticles(time) {
    const delta = Math.min((time - lastFrame) / 16.67 || 1, 2.5);
    lastFrame = time;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    particles = particles.filter(p => p.life > 0 && p.y < innerHeight + 30);
    for (const p of particles) {
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.vy += .055 * delta;
      p.rotation += p.spin * delta;
      p.life -= delta;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.min(1, p.life / 25);
      ctx.fillStyle = p.color;
      if (p.heart) {
        ctx.beginPath();ctx.moveTo(0, 3);ctx.bezierCurveTo(-13, -5, -5, -13, 0, -7);ctx.bezierCurveTo(5, -13, 13, -5, 0, 3);ctx.fill();
      } else ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .6);
      ctx.restore();
    }
    frame = particles.length ? requestAnimationFrame(animateParticles) : 0;
  }
  function celebrate(x = innerWidth / 2, y = innerHeight / 3, amount = 65) {
    if (reducedMotion) return;
    const colors = ['#db8ba4', '#eac49a', '#b3bc9c', '#c6b5da', '#f3c5c9'];
    for (let i = 0; i < amount; i++) particles.push({x, y, vx: (Math.random() - .5) * 11, vy: -Math.random() * 6 - 1.5, rotation: Math.random() * 6, spin: (Math.random() - .5) * .12, size: 5 + Math.random() * 6, color: colors[i % colors.length], heart: i % 4 === 0, life: 95 + Math.random() * 45});
    if (!frame) { lastFrame = 0; frame = requestAnimationFrame(animateParticles); }
  }

  function openDialog(content, label = 'dialog-title') {
    dialogCleanup();
    dialogCleanup = () => {};
    previousFocus = document.activeElement;
    dialogContent.replaceChildren();
    if (typeof content === 'string') dialogContent.innerHTML = content;
    else dialogContent.append(content);
    dialog.setAttribute('aria-labelledby', label);
    document.body.style.overflow = 'hidden';
    if (!dialog.open) dialog.showModal();
    // 原生 dialog 在浏览器顶层，反馈元素随弹窗移动才能出现在遮罩上方。
    dialog.append(canvas, $('#toast'));
    $('.dialog-close').focus({ preventScroll: true });
  }
  function closeDialog() { if (dialog.open) dialog.close(); }
  $('.dialog-close').addEventListener('click', closeDialog);
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = $$('button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]', dialog).filter(element => element.getClientRects().length > 0);
    const first = focusable[0];const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault();last?.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault();first?.focus(); }
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDialog(); } });
  dialog.addEventListener('close', () => { dialogCleanup(); dialogCleanup = () => {}; document.body.append(canvas, $('#toast')); document.body.style.overflow = ''; if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); });

  const bearLines = ['梓燕，今天也超可爱！', '烦恼放下，先抱一下 ♡', '布布说，快乐可以慢慢来。', '一二的肚肚，借你靠一靠。', '今日糖分已补充，嘀！', '捕捉到一只可爱的王梓燕！'];
  $('#bear-hug').addEventListener('click', event => {
    const stage = event.currentTarget;
    hugCount++;
    clearTimeout(speechTimer);
    $('#bear-speech').textContent = bearLines[(hugCount - 1) % bearLines.length];
    $('#bear-speech').classList.add('show');
    stage.classList.remove('hugging');
    void stage.offsetWidth;
    stage.classList.add('hugging');
    const rect = stage.getBoundingClientRect();
    celebrate(rect.left + rect.width / 2, rect.top + rect.height * .45, 18);
    speechTimer = setTimeout(() => $('#bear-speech').classList.remove('show'), 2600);
    unlock('hug');
    playChime();
    if (hugCount === 8) { toast('隐藏彩蛋！小熊的抱抱余额永远是无限 ♡'); unlock('secret', true); }
  });

  const fortunes = {
    happy: [
      ['✿', '快乐加倍券', '今天遇到的好事，都可以偷偷开心两次。一次现在，一次睡前。'],
      ['♡', '被偏爱的一天', '你不用做满分的小朋友，也会有人觉得你超级可爱。'],
      ['✧', '闪闪发光许可', '喜欢的事情就去做，你亮晶晶的样子，刚刚好。'],
      ['☀', '好事正在派送', '布布已经替你签收一份好运，预计在下一个笑容时到达。']
    ],
    tired: [
      ['☁', '理直气壮休息卡', '今天的电量用完也没关系。歇一歇，一二替你看着世界。'],
      ['☾', '美梦预约成功', '软软的枕头、暖暖的被子，还有一场只装甜的梦。'],
      ['♡', '小熊充电站', '把肩膀放松，把呼吸放慢。你已经做得很好啦。'],
      ['✿', '慢一点也很好', '花有自己的花期，梓燕也有自己的节奏。不着急。']
    ],
    cloudy: [
      ['☂', '阴天专属抱抱', '不开心也可以来到这里。你不用解释，小熊会先抱住你。'],
      ['✧', '乌云散开预告', '坏心情可以待一会儿，它不会一直住在这里。'],
      ['♡', '温柔补给包', '请对自己说一句，你辛苦啦。接下来，就对自己好一点。'],
      ['☀', '一小束阳光', '今天没有很顺利，也不影响你是一个值得被喜欢的人。']
    ]
  };
  $('#gacha-open').addEventListener('click', () => {
    openDialog($('#gacha-template').content.cloneNode(true));
    let mood = 'happy';
    let timer;
    let lastIndex = -1;
    const draw = $('#draw-fortune');
    const display = $('.fortune-display');
    $$('.mood-options button').forEach(button => button.addEventListener('click', () => {
      mood = button.dataset.mood;
      $$('.mood-options button').forEach(item => { item.classList.toggle('selected', item === button); item.setAttribute('aria-pressed', String(item === button)); });
    }));
    draw.addEventListener('click', () => {
      draw.disabled = true;
      display.classList.add('drawing');
      $('.fortune-label').textContent = '咕噜咕噜，好运正在路上';
      $$('.mood-options button').forEach(b => b.disabled = true);
      playChime();
      timer = setTimeout(() => {
        let index;
        do { index = Math.floor(Math.random() * fortunes[mood].length); } while (index === lastIndex);
        lastIndex = index;
        const [symbol, title, copy] = fortunes[mood][index];
        $('.fortune-symbol').textContent = symbol;
        $('.fortune-label').textContent = '一二 & 布布 · 特别为你挑选';
        $('h3', display).textContent = title;
        $('p', display).textContent = copy;
        display.classList.remove('drawing');
        draw.textContent = '再收一份小幸运 ↻';
        draw.disabled = false;
        $$('.mood-options button').forEach(b => b.disabled = false);
        unlock('luck');
        celebrate(innerWidth / 2, innerHeight * .4, 35);
      }, reducedMotion ? 100 : 950);
    });
    dialogCleanup = () => clearTimeout(timer);
  });

  const comforts = {
    '有点累了': '来，靠一会儿。<br>今天不需要再努力证明什么。<br>你已经很好了，真的。',
    '不太开心': '不开心的时候，可以不笑。<br>布布把小肚肚借给你，<br>一二负责把难过慢慢揉开。',
    '想被夸夸': '王梓燕，你的可爱是独一份的。<br>认真生活的你，偶尔迷糊的你，<br>每一种都值得被好好喜欢。',
    '就是想抱抱': '收到！超大份抱抱正在发货。<br>附赠一颗草莓味的小爱心，<br>有效期是永远哦。'
  };
  $('#comfort-open').addEventListener('click', () => {
    openDialog('<div class="modal-eyebrow">A HUG FIXES A LITTLE</div><h2 id="dialog-title">梓燕，来这里抱一下</h2><img class="comfort-bears" src="assets/bears-love.svg" alt="给你一个小熊抱抱"><p class="modal-intro">今天的心情，可以放心交给小熊。</p><div class="comfort-options"></div><div class="comfort-message" aria-live="polite">今天想领取哪一种抱抱？<br>每一种心情，都会被好好接住。</div>');
    for (const [label, copy] of Object.entries(comforts)) {
      const button = document.createElement('button');
      button.textContent = label;
      button.addEventListener('click', () => { $('.comfort-message').innerHTML = copy; unlock('hug'); celebrate(innerWidth / 2, innerHeight * .45, 20); playChime(); });
      $('.comfort-options').append(button);
    }
  });
  $('#memory-open').addEventListener('click', () => {
    openDialog($('#memory-template').content.cloneNode(true));
    const game = window.initMemoryGame({ root: dialogContent, onMatch: () => playChime(), onWin: () => { unlock('memory'); celebrate(); } });
    dialogCleanup = () => game.destroy();
  });

  function openLetter() {
    openDialog('<div class="modal-eyebrow">SOME WORDS, JUST FOR YOU</div><h2 id="dialog-title">一封软乎乎的信</h2><div class="letter-paper"><p class="letter-greeting">亲爱的梓燕，</p><p>如果今天过得开心，就把这份开心偷偷存起来。如果今天有一点点不开心，那就先在这里坐一会儿。</p><p>世界有时候转得很快，但你可以慢慢来。好好吃饭，认真睡觉，喜欢喜欢的东西，做让自己舒服的自己。</p><p>一二说，不用每天都闪闪发光。布布说，软乎乎、懒洋洋的你，也一样可爱。</p><p>愿你的日子，有小小的惊喜，有大大的拥抱，还有数不清的“今天真好”。</p><p class="letter-sign">一二 & 布布的快乐邮局 ♡</p></div><button class="letter-seal" aria-label="收好这封信">♡</button><small class="modal-footnote">点一下爱心，把温柔收进口袋。</small>');
    $('.letter-seal').addEventListener('click', () => { celebrate(innerWidth / 2, innerHeight * .6, 30); toast('这份温柔，已经好好收下了 ♡'); playChime(); });
  }
  $('#hero-letter').addEventListener('click', openLetter);
  $('#floating-letter').addEventListener('click', openLetter);
  const momentCopy = {
    tea: ['奶茶要两杯，快乐要加倍', '第一口留给今天很棒的自己。<br>第二口，留给偶尔也会累的自己。<br>一二和布布说，今天的快乐不去冰。', 'assets/bears-tea.svg'],
    sleep: ['今天的愿望，是睡个好觉', '把白天的小烦恼，都放到枕头外面。<br>一二替你数星星，布布替你关月亮。<br>晚安，梓燕。梦里也要甜甜的。', 'assets/bears-sleep.svg'],
    love: ['世界很大，抱抱刚刚好', '开心的时候抱一下，难过的时候也抱一下。<br>不需要理由，不需要预约。<br>小熊的拥抱，永远向你开放。', 'assets/bears-love.svg']
  };
  $$('.polaroid').forEach(button => button.addEventListener('click', () => {
    const [title, copy, image] = momentCopy[button.dataset.moment];
    openDialog(`<div class="modal-eyebrow">A PAGE FROM OUR LITTLE DIARY</div><h2 id="dialog-title">${title}</h2><img class="moment-modal-image" src="${image}" alt="一二布布的甜甜日常"><p class="moment-modal-text">${copy}</p><button class="button primary modal-main-button" id="moment-keep">收下这一刻 ♡</button>`);
    $('#moment-keep').addEventListener('click', () => { closeDialog(); toast('这一刻的可爱，已经装进口袋啦。'); playChime(); });
  }));

  // 今日状态只写入浏览器本地，换一天会自动开始一组新的小任务。
  $('#checkin-date').textContent = `${checkinNow.getMonth() + 1} 月 ${checkinNow.getDate()} 日`;
  function renderCheckinMood() {
    const orb = $('#mood-orb');
    const symbol = $('#mood-orb-symbol');
    const label = $('#mood-orb-label');
    const message = $('#checkin-message');
    const info = moodInfo[checkinMood];
    orb.dataset.mood = checkinMood || 'unset';
    symbol.textContent = info?.symbol || '?';
    label.textContent = info?.label || '等待你的天气';
    message.textContent = info?.message || '先选一朵今天的心情云，小熊会认真记住。';
    $$('.mood-choice').forEach(button => {
      const selected = button.dataset.checkinMood === checkinMood;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }
  function renderMissions() {
    const list = $('#mission-list');
    const tasks = missionSets[missionSetIndex];
    list.replaceChildren();
    tasks.forEach((task, index) => {
      const done = missionDone[index];
      const button = document.createElement('button');
      button.className = `mission-item${done ? ' done' : ''}`;
      button.type = 'button';
      button.dataset.missionIndex = String(index);
      button.setAttribute('aria-pressed', String(done));
      button.innerHTML = `<span class="mission-check" aria-hidden="true">${done ? '✓' : ''}</span><span>${task}</span><b>${done ? '完成啦' : '去完成'}</b>`;
      button.addEventListener('click', () => {
        missionDone[index] = !missionDone[index];
        persist();
        renderMissions();
        const completed = missionDone.filter(Boolean).length;
        if (completed === 3) {
          celebrate(innerWidth / 2, innerHeight * .38, 28);
          toast('三件小事都完成啦，今天的你值得一朵大红花 ✿');
        } else if (missionDone[index]) {
          celebrate(innerWidth / 2, innerHeight * .5, 10);
          toast('做得好，小小的完成也很了不起 ♡');
        }
      });
      list.append(button);
    });
    const completed = missionDone.filter(Boolean).length;
    $('#mission-progress-label').textContent = `${completed} / 3 完成`;
    $('#mission-progress-bar').style.width = `${completed / 3 * 100}%`;
    $('#checkin-note').textContent = completed === 3 ? '今日能量已充满，剩下的时间就尽情享受小确幸吧。' : '今天的状态只保存在当前浏览器里，明天来会有新的小任务。';
  }
  $$('.mood-choice').forEach(button => button.addEventListener('click', () => {
    checkinMood = button.dataset.checkinMood;
    persist();
    renderCheckinMood();
    celebrate(innerWidth / 2, innerHeight * .34, 14);
    playChime();
  }));
  $('#mission-shuffle').addEventListener('click', () => {
    missionSetIndex = (missionSetIndex + 1) % missionSets.length;
    missionDone = [false, false, false];
    persist();
    renderMissions();
    toast('新的一组温柔任务送达啦 ♡');
  });
  renderCheckinMood();
  renderMissions();

  const stampInfo = [
    ['visit', '✦', '宇宙新居民', '来到这里'], ['hug', '♡', '抱抱收藏家', '和小熊抱一下'], ['luck', '✿', '好运召唤师', '抽一次好运'], ['memory', 'ᴥ', '默契满分', '配对全部小熊'], ['postcard', '✉', '快乐邮差', '保存一张小卡'], ['secret', '✧', '发现小秘密', '和星星多聊几句']
  ];
  $('#collection-open').addEventListener('click', () => {
    openDialog('<div class="modal-eyebrow">MY LITTLE HAPPY COLLECTION</div><h2 id="dialog-title">梓燕的快乐收藏夹</h2><p class="modal-intro">每一枚，都是和小熊一起玩过的证明。</p><div class="stamp-grid"></div><small class="modal-footnote">印章会留在当前浏览器里，下次来还能接着收藏。</small>');
    stampInfo.forEach(([id, symbol, title, hint]) => {
      const item = document.createElement('div');
      item.className = `stamp-item${stamps.has(id) ? ' unlocked' : ''}`;
      item.innerHTML = `<span aria-hidden="true">${symbol}</span><b>${title}</b><small>${stamps.has(id) ? '已收藏 ♡' : hint}</small>`;
      $('.stamp-grid').append(item);
    });
  });

  function setNight(value, notify = false) {
    isNight = value;
    document.body.classList.toggle('night', value);
    $('#theme-toggle').setAttribute('aria-pressed', String(value));
    $('#theme-toggle').setAttribute('aria-label', value ? '切换奶油日间模式' : '切换晚安模式');
    $('#theme-toggle').textContent = value ? '☀' : '☾';
    persist();
    if (notify) toast(value ? '月亮上班啦，晚安模式已开启 ☾' : '阳光回来啦，今天也要甜甜的 ☀');
  }
  setNight(isNight);
  $('#theme-toggle').addEventListener('click', () => setNight(!isNight, true));
  let starTaps = 0;
  function openSecret() {
    unlock('secret', true);
    openDialog('<div class="modal-eyebrow">YOU FOUND THE SECRET!</div><h2 id="dialog-title">被你发现啦，王梓燕！</h2><div class="secret-message"><img src="assets/bears-sleep.svg" alt="云朵上的一二布布"><p>这里藏着一份小熊宇宙认证。</p><p><strong>王梓燕小朋友<br>荣获「宇宙超级无敌可爱」称号</strong></p><p>有效期从今天起，一直一直。<br>此称号无需努力，不可撤销，永久生效。</p></div><button class="button primary modal-main-button" id="secret-accept">本可爱收下啦 ♡</button>');
    celebrate();
    $('#secret-accept').addEventListener('click', () => { closeDialog(); toast('宇宙已确认，你就是超级可爱的王梓燕 ✧'); });
  }
  $('#secret-star').addEventListener('click', () => {
    starTaps++;
    $('#secret-star').style.transform = `rotate(${starTaps * 60}deg)`;
    if (starTaps % 5 === 0) openSecret();
    else toast(['', '星星眨了一下眼 ✧', '好像有什么秘密要冒出来了…', '小熊正在悄悄准备惊喜…', '再戳一下下！'][starTaps % 5]);
  });
  let keySequence = '';
  addEventListener('keydown', event => {
    if (/input|textarea/i.test(event.target.tagName) || event.ctrlKey || event.metaKey || event.altKey || dialog.open) return;
    if (event.key.length !== 1) return;
    keySequence = (keySequence + event.key.toLowerCase()).slice(-6);
    if (keySequence.endsWith('bubu') || keySequence === 'duoduo') { keySequence = ''; openSecret(); }
  });

  // 轻音乐由浏览器合成，只在用户主动开启后播放。
  let audio;
  let soundEnabled = false;
  let musicTimer;
  const activeNotes = new Set();
  const melody = [72,76,79,76,74,77,81,77,72,76,79,84,81,79,76,74];
  function getAudio() { const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return null; if (!audio) audio = new Audio(); return audio; }
  function note(midi, start, duration, volume = .025) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    gain.gain.setValueAtTime(0, start);gain.gain.linearRampToValueAtTime(volume, start + .025);gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain);gain.connect(audio.destination);activeNotes.add(oscillator);oscillator.start(start);oscillator.stop(start + duration + .03);
    oscillator.onended = () => { activeNotes.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
  }
  function stopMusic() {
    clearTimeout(musicTimer);
    activeNotes.forEach(oscillator => { try { oscillator.stop(); } catch { /* 已结束的音符无需重复停止。 */ } });
    activeNotes.clear();
  }
  function scheduleMusic() {
    if (!soundEnabled || document.hidden) return;
    const start = audio.currentTime + .08;
    melody.forEach((midi, index) => note(midi, start + index * .36, .8));
    [48, 53, 48, 55].forEach((midi, index) => note(midi, start + index * 1.44, 1.3, .012));
    musicTimer = setTimeout(scheduleMusic, 5760);
  }
  async function playChime() {
    if (!soundEnabled || !audio || document.hidden) return;
    await audio.resume();if (!soundEnabled || document.hidden) return;const start = audio.currentTime;note(79, start, .4, .017);note(84, start + .12, .6, .015);
  }
  $('#sound-toggle').addEventListener('click', async () => {
    const button = $('#sound-toggle');
    if (button.disabled) return;
    button.disabled = true;
    try {
      if (!getAudio()) { toast('这个浏览器暂时不支持小熊音乐盒。'); return; }
      if (!soundEnabled) { await audio.resume(); soundEnabled = true; scheduleMusic(); }
      else { soundEnabled = false; stopMusic(); await audio.suspend(); }
      $('#sound-toggle').setAttribute('aria-pressed', String(soundEnabled));
      $('#sound-toggle').setAttribute('aria-label', soundEnabled ? '关闭轻音乐' : '开启轻音乐');
      $('.sound-label').textContent = soundEnabled ? '声音 ON' : '声音 OFF';
      toast(soundEnabled ? '小熊音乐盒已开启 ♪' : '轻轻安静下来，也很好。');
    } catch { toast('音乐盒暂时没打开，可以再点一次。'); }
    finally { button.disabled = false; }
  });
  document.addEventListener('visibilitychange', () => {
    if (!audio || !soundEnabled) return;
    stopMusic();
    if (document.hidden) audio.suspend().catch(() => {});
    else audio.resume().then(scheduleMusic).catch(() => {});
  });

  function updateCard() {
    $('#postcard-preview').style.background = palette[selectedColor].background;
    $('#preview-message').textContent = cardMessage || '愿你今天也被温柔以待';
    $('#color-name').textContent = palette[selectedColor].name;
    $('#message-count').textContent = `${Array.from(cardMessage).length} / 24`;
    $$('.color-swatch').forEach(button => { button.classList.toggle('selected', button.dataset.color === selectedColor); button.setAttribute('aria-pressed', String(button.dataset.color === selectedColor)); });
    persist();
  }
  $('#card-message').value = cardMessage;
  $('#card-message').addEventListener('input', event => { cardMessage = Array.from(event.target.value).slice(0, 24).join(''); updateCard(); });
  $$('.color-swatch').forEach(button => button.addEventListener('click', () => { selectedColor = button.dataset.color; updateCard(); }));
  const date = new Date();
  const cardDate = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  $('#postcard-date').textContent = cardDate;
  updateCard();

  // 将随项目提供的 SVG 转为数据 URL，文件直开也可安全导出 PNG。
  async function getExportArt() {
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(window.DUODUO_CARD_ART);
    await image.decode();
    return image;
  }
  function wrapText(context, text, width) {
    const lines = [];let line = '';
    for (const character of Array.from(text)) { if (context.measureText(line + character).width > width && line) { lines.push(line);line = character; } else line += character; }
    if (line) lines.push(line);return lines;
  }
  $('#download-card').addEventListener('click', async () => {
    const button = $('#download-card');
    button.disabled = true;
    try {
      const art = await getExportArt();
      const output = document.createElement('canvas');output.width = 900;output.height = 1160;
      const context = output.getContext('2d');
      context.fillStyle = '#fffdf8';context.fillRect(0, 0, 900, 1160);
      context.fillStyle = palette[selectedColor].background;context.fillRect(26, 26, 848, 1108);
      context.strokeStyle = '#bd9a8e';context.lineWidth = 2;context.setLineDash([5, 5]);context.strokeRect(733, 69, 91, 112);context.setLineDash([]);
      context.fillStyle = '#9e7c72';context.font = '18px sans-serif';context.textAlign = 'left';context.fillText('TO. 王梓燕', 80, 115);
      context.font = '14px Georgia';context.textAlign = 'center';context.fillText('BUBU', 778, 98);context.font = '38px Georgia';context.fillText('♡', 778, 144);context.font = '10px sans-serif';context.fillText('LOVE POST', 778, 163);
      context.drawImage(art, 95, 176, 710, 577);
      context.fillStyle = '#61463f';context.font = '600 38px "Microsoft YaHei", sans-serif';
      const lines = wrapText(context, cardMessage || '愿你今天也被温柔以待', 720);
      lines.forEach((line, index) => context.fillText(line, 450, 801 + index * 54));
      const textBottom = 801 + (lines.length - 1) * 54;
      context.fillStyle = palette[selectedColor].accent;context.fillRect(416, textBottom + 39, 68, 2);
      context.fillStyle = '#a58177';context.font = '21px "Microsoft YaHei", sans-serif';context.fillText('一些小美好，正在奔向你。', 450, textBottom + 96);
      context.textAlign = 'left';context.font = '15px sans-serif';context.fillText('一二 & 布布的快乐邮局', 80, 1067);context.textAlign = 'right';context.fillText(cardDate, 820, 1067);
      const blob = await new Promise((resolve, reject) => output.toBlob(value => value ? resolve(value) : reject(new Error('无法生成图片')), 'image/png'));
      const url = URL.createObjectURL(blob);const link = document.createElement('a');link.href = url;link.download = `王梓燕的快乐小卡-${cardDate}.png`;document.body.append(link);link.click();link.remove();setTimeout(() => URL.revokeObjectURL(url), 60000);
      unlock('postcard');celebrate();toast('小卡片已生成，请查看浏览器下载 ♡');
      $('#save-hint').textContent = '若手机打开了图片，可长按图片保存到相册。';
    } catch { toast('小卡片生成失败，请再试一次。'); $('#save-hint').textContent = '可以换一个现代浏览器，或先截图收藏。'; }
    finally { button.disabled = false; }
  });

  unlock('visit', true);
  $('#collection-count').textContent = `${stamps.size} / 6`;
  const links = $$('.desktop-nav a');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) links.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`)); }); }, { rootMargin: '-15% 0px -45% 0px' });
    ['home', 'playground', 'checkin', 'moments'].forEach(id => observer.observe(document.getElementById(id)));
  }
})();
