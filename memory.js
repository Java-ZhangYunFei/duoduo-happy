/* 一二布布翻牌小游戏，所有图案均为本地内联 SVG。 */
(function () {
  'use strict';

  const PAIRS = [
    { id: 'heart', name: '抱抱心心', color: '#f6a6bd', item: '<path d="M110 137c-5-6-29-20-29-36 0-18 22-23 29-8 8-15 29-10 29 8 0 16-23 30-29 36Z" fill="#f58eac" stroke="#69453d" stroke-width="3.5"/><path d="m94 99 3-3" stroke="#fff6f2" stroke-width="5" stroke-linecap="round"/>' },
    { id: 'berry', name: '草莓多多', color: '#f7b2bb', item: '<path d="M87 101q23-17 46 0c7 13-10 38-23 42-14-4-30-29-23-42Z" fill="#f28c9e" stroke="#69453d" stroke-width="3.5"/><path d="m110 100-13-11 3 13-13-2 12 10 11-6 12 6 11-10-14 2 3-13Z" fill="#9fba8d" stroke="#69453d" stroke-width="3" stroke-linejoin="round"/><g fill="#fff1d5"><ellipse cx="101" cy="117" rx="2" ry="3"/><ellipse cx="119" cy="117" rx="2" ry="3"/><ellipse cx="110" cy="130" rx="2" ry="3"/></g>' },
    { id: 'flower', name: '花花送你', color: '#edc99d', item: '<path d="m110 119 1 28m0-11q-17 0-20-12 17-2 20 12m0-6q18-1 21-13-17-1-21 13" fill="#a5be93" stroke="#69453d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 87c-15-17-31 3-18 16-21 3-15 26 4 23-4 21 21 25 27 6 14 14 32-3 17-17 21-7 10-28-7-22 0-20-23-25-23-6Z" transform="translate(-5 -7) scale(1.04)" fill="#f7d68d" stroke="#69453d" stroke-width="3"/><circle cx="111" cy="109" r="11" fill="#f8a9b5" stroke="#69453d" stroke-width="3"/>' },
    { id: 'tea', name: '奶茶双份', color: '#d9c1b1', item: '<path d="m90 101 5 38q15 10 30 0l5-38Z" fill="#e7be96" stroke="#69453d" stroke-width="3.5" stroke-linejoin="round"/><path d="m96 119 3 17q12 7 23 0l3-17Z" fill="#bc8f71"/><path d="m116 97 5-22" fill="none" stroke="#69453d" stroke-width="7" stroke-linecap="round"/><path d="m116 97 5-22" fill="none" stroke="#efacb9" stroke-width="3.5" stroke-linecap="round"/><rect x="86" y="98" width="48" height="9" rx="4.5" fill="#fff5e7" stroke="#69453d" stroke-width="3"/><g fill="#69453d"><circle cx="103" cy="133" r="3"/><circle cx="111" cy="137" r="3"/><circle cx="119" cy="131" r="3"/></g>' }
  ];

  /** 绘制圆润的熊脸，与卡片上的小礼物组合。 */
  function bearFace(x, y, fill, mirror) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (mirror ? '9' : '-9') + ')">' +
      '<circle cx="-24" cy="-20" r="12" fill="' + fill + '" stroke="#69453d" stroke-width="3.4"/>' +
      '<circle cx="24" cy="-20" r="12" fill="' + fill + '" stroke="#69453d" stroke-width="3.4"/>' +
      '<path d="M-35 7C-38-16-22-29 0-29S38-16 35 7C33 26 15 33 0 32-16 33-33 26-35 7Z" fill="' + fill + '" stroke="#69453d" stroke-width="3.5"/>' +
      '<ellipse cx="-23" cy="11" rx="8" ry="5" fill="#ef9fad" opacity=".7"/>' +
      '<ellipse cx="23" cy="11" rx="8" ry="5" fill="#ef9fad" opacity=".7"/>' +
      '<ellipse cx="-13" cy="0" rx="2.5" ry="3.4" fill="#69453d"/>' +
      '<ellipse cx="13" cy="0" rx="2.5" ry="3.4" fill="#69453d"/>' +
      '<path d="m-3 6 3 2 3-2m-3 2v5m0-1q-5 6-8 0m8 0q5 6 8 0" fill="none" stroke="#69453d" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }

  /** 生成同一对卡片共用的静态图案。 */
  function cardIllustration(pair) {
    return '<svg viewBox="0 0 220 170" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="110" cy="96" rx="87" ry="64" fill="' + pair.color + '" opacity=".2"/>' +
      '<path d="m30 42 3-9 4 9 9 3-9 4-4 9-3-9-9-4Z" fill="' + pair.color + '"/>' +
      '<path d="m185 79 3-7 3 7 7 3-7 3-3 7-3-7-7-3Z" fill="' + pair.color + '"/>' +
      bearFace(70, 64, '#fff9ed', false) + bearFace(149, 66, '#c79e7d', true) +
      pair.item + '</svg>';
  }

  const BACK = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
    '<g fill="currentColor" opacity=".75"><ellipse cx="50" cy="61" rx="21" ry="17"/>' +
    '<ellipse cx="25" cy="40" rx="8" ry="11" transform="rotate(-28 25 40)"/>' +
    '<ellipse cx="42" cy="29" rx="8" ry="11" transform="rotate(-7 42 29)"/>' +
    '<ellipse cx="61" cy="29" rx="8" ry="11" transform="rotate(8 61 29)"/>' +
    '<ellipse cx="78" cy="40" rx="8" ry="11" transform="rotate(28 78 40)"/></g></svg><span aria-hidden="true">?</span>';

  /** 随机洗牌，不改变传入的数组。 */
  function shuffle(items) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const next = Math.floor(Math.random() * (index + 1));
      [result[index], result[next]] = [result[next], result[index]];
    }
    return result;
  }

  /** 挂载四对卡片的小游戏，并提供重开与销毁方法。 */
  window.initMemoryGame = function (options) {
    const root = options && options.root;
    if (!root || typeof root.querySelector !== 'function') {
      throw new Error('翻牌小游戏需要有效的根节点。');
    }
    const grid = root.querySelector('.memory-grid');
    const movesLabel = root.querySelector('[data-memory-moves]');
    const pairsLabel = root.querySelector('[data-memory-pairs]');
    const resetButton = root.querySelector('[data-memory-reset]');
    const status = root.querySelector('.memory-status');
    if (!grid || !movesLabel || !pairsLabel || !resetButton || !status) {
      throw new Error('翻牌小游戏缺少卡片区域或状态节点。');
    }

    let selected = [];
    let moves = 0;
    let pairs = 0;
    let locked = false;
    let destroyed = false;
    let generation = 0;
    let pendingTimer = null;
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');

    /** 清理尚未完成的翻牌动作，避免重开后旧回调改变新局。 */
    function cancelPending() {
      generation += 1;
      if (pendingTimer !== null) {
        window.clearTimeout(pendingTimer);
        pendingTimer = null;
      }
    }

    /** 更新已经翻开或仍待翻开的卡片状态。 */
    function setCardState(card, state) {
      card.dataset.state = state;
      const position = Number(card.dataset.position);
      if (state === 'hidden') {
        card.setAttribute('aria-label', '翻开第 ' + position + ' 张卡片');
        card.setAttribute('aria-pressed', 'false');
      } else {
        card.setAttribute('aria-label', card.dataset.name + (state === 'matched' ? '，已经配对' : '，已翻开'));
        card.setAttribute('aria-pressed', 'true');
      }
      card.disabled = state === 'matched';
    }

    /** 比较本次翻开的两张卡，同时阻止连点触发重复结算。 */
    function settleSelection() {
      locked = true;
      moves += 1;
      movesLabel.textContent = String(moves);
      const currentSelection = selected.slice();
      const isMatch = currentSelection[0].dataset.pair === currentSelection[1].dataset.pair;
      const currentGeneration = generation;
      status.textContent = isMatch ? '找到啦！它们果然是天生一对。' : '差一点点，再记住它们的位置。';
      pendingTimer = window.setTimeout(function () {
        if (destroyed || generation !== currentGeneration) return;
        pendingTimer = null;
        currentSelection.forEach(function (card) {
          setCardState(card, isMatch ? 'matched' : 'hidden');
        });
        selected = [];
        locked = false;
        if (isMatch) {
          pairs += 1;
          pairsLabel.textContent = String(pairs);
          if (typeof options.onMatch === 'function') {
            options.onMatch({ id: currentSelection[0].dataset.pair, name: currentSelection[0].dataset.name, pairs: pairs, moves: moves });
          }
          if (destroyed || generation !== currentGeneration) return;
          if (pairs === PAIRS.length) {
            status.textContent = '全部找到！用 ' + moves + ' 次翻牌，收集了满满的默契。';
            if (typeof options.onWin === 'function') options.onWin({ moves: moves });
          } else {
            status.textContent = '已经找到 ' + pairs + ' 对啦，继续找下一对小可爱。';
          }
        } else {
          status.textContent = '再试一次，一二和布布在等你。';
        }
      }, isMatch ? 320 : 850);
    }

    /** 通过原生按钮事件兼容触屏、鼠标和键盘。 */
    function handleCardClick(event) {
      if (destroyed || locked) return;
      const card = event.target.closest('.memory-card');
      if (!card || !grid.contains(card) || card.dataset.state !== 'hidden') return;
      setCardState(card, 'flipped');
      selected.push(card);
      if (selected.length === 2) settleSelection();
      else status.textContent = '记住这个小可爱，再翻一张试试。';
    }

    /** 重新洗牌并完整清空上一局的状态。 */
    function reset() {
      if (destroyed) return;
      cancelPending();
      selected = [];
      moves = 0;
      pairs = 0;
      locked = false;
      movesLabel.textContent = '0';
      pairsLabel.textContent = '0';
      status.textContent = '翻开两张卡片，找到藏在里面的默契。';
      const fragment = document.createDocumentFragment();
      shuffle(PAIRS.concat(PAIRS)).forEach(function (pair, index) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'memory-card';
        card.dataset.pair = pair.id;
        card.dataset.name = pair.name;
        card.dataset.position = String(index + 1);
        const inner = document.createElement('span');
        inner.className = 'memory-card-inner';
        const back = document.createElement('span');
        back.className = 'memory-card-back';
        back.innerHTML = BACK;
        back.setAttribute('aria-hidden', 'true');
        const front = document.createElement('span');
        front.className = 'memory-card-front';
        front.innerHTML = cardIllustration(pair);
        const caption = document.createElement('span');
        caption.className = 'memory-card-name';
        caption.textContent = pair.name;
        front.appendChild(caption);
        front.setAttribute('aria-hidden', 'true');
        inner.appendChild(back);
        inner.appendChild(front);
        card.appendChild(inner);
        setCardState(card, 'hidden');
        fragment.appendChild(card);
      });
      grid.replaceChildren(fragment);
    }

    /** 移除监听与计时器，使页面可安全地重新挂载游戏。 */
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelPending();
      grid.removeEventListener('click', handleCardClick);
      resetButton.removeEventListener('click', reset);
    }

    grid.addEventListener('click', handleCardClick);
    resetButton.addEventListener('click', reset);
    reset();
    return { reset: reset, destroy: destroy };
  };
})();
