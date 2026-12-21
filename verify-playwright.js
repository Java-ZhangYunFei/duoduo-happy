// 通过 Playwright MCP 执行的本地验收，不影响网页运行。
async (page) => {
  const results = [];
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const check = (condition, label) => { if (!condition) throw new Error(label); results.push(label); };
  const close = async () => { await page.locator('.dialog-close').click(); await page.locator('#happy-dialog').waitFor({ state: 'hidden' }); await page.waitForFunction(() => document.body.style.overflow === ''); };
  await page.goto('http://127.0.0.1:4173/');
  await page.evaluate(() => localStorage.removeItem('duoduo-little-world-v1'));
  await page.reload();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('img').evaluateAll(images => Promise.all(images.map(image => { image.loading = 'eager'; return image.decode(); })));
  check(await page.title() === '多多的小宇宙 · 一二布布的快乐营业中', '中文页面标题');
  check(await page.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)), '本地插画全部加载');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px 无页面横向溢出`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#bear-hug').click({ force: true });
  check(await page.locator('#bear-speech').evaluate(el => el.classList.contains('show')), '首页小熊回应点击');
  await page.locator('#hero-letter').click();
  check(await page.locator('#happy-dialog').isVisible(), '打开悄悄话信件');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.body.style.overflow === '');
  check(await page.locator('#happy-dialog').evaluate(el => !el.open), 'Escape 关闭弹窗');
  check(await page.evaluate(() => document.body.style.overflow === ''), '关闭弹窗恢复滚动');
  await page.locator('#gacha-open').click();
  await page.locator('[data-mood="tired"]').click();
  await page.locator('#draw-fortune').click();
  await page.waitForFunction(() => !document.querySelector('#draw-fortune').disabled);
  check(await page.locator('.fortune-display h3').textContent() !== '今天的好运，待拆封', '按心情抽取真实结果');
  check(await page.locator('#confetti').evaluate(el => el.parentElement.id === 'happy-dialog'), '弹窗庆祝效果位于浏览器顶层');
  await close();
  await page.locator('#gacha-open').click();
  await page.locator('#draw-fortune').click();
  await close();
  await page.waitForTimeout(1050);
  check(errors.length === 0, '抽取过程中关闭弹窗无异常');
  await page.locator('#comfort-open').click();
  await page.getByRole('button', { name: '想被夸夸', exact: true }).click();
  check((await page.locator('.comfort-message').textContent()).includes('王多多'), '按情绪领取不同的安慰');
  await close();
  await page.locator('#memory-open').click();
  const cardInfo = await page.locator('.memory-card').evaluateAll(cards => cards.map((card, index) => ({ index, pair: card.dataset.pair })));
  const first = cardInfo[0];const different = cardInfo.find(card => card.pair !== first.pair);
  await page.locator('.memory-card').nth(first.index).click();
  await page.locator('.memory-card').nth(different.index).click();
  await page.locator('[data-memory-reset]').click();
  await page.waitForTimeout(950);
  check(await page.locator('.memory-card[data-state="hidden"]').count() === 8 && await page.locator('[data-memory-moves]').textContent() === '0', '翻牌重开取消上一局计时器');
  const pairs = await page.locator('.memory-card').evaluateAll(cards => {
    const groups = {};
    cards.forEach((card, index) => { (groups[card.dataset.pair] ||= []).push(index); });
    return Object.values(groups);
  });
  for (const pair of pairs) {
    await page.locator('.memory-card').nth(pair[0]).click();
    await page.locator('.memory-card').nth(pair[1]).click();
    await page.waitForTimeout(380);
  }
  check(await page.locator('.memory-card[data-state="matched"]').count() === 8, '全部四对翻牌配对成功');
  check((await page.locator('.memory-status').textContent()).includes('全部找到'), '翻牌胜利文案与回调');
  await close();
  await page.locator('[data-moment="tea"]').click();
  check((await page.locator('.moment-modal-text').textContent()).includes('第一口'), '小熊相册打开日常故事');
  await page.locator('#moment-keep').click();
  await page.locator('[data-color="lavender"]').click();
  await page.locator('#card-message').fill('王多多的专属快乐');
  check(await page.locator('#preview-message').textContent() === '王多多的专属快乐', '卡片心情实时预览');
  check(await page.locator('#postcard-preview').evaluate(el => el.style.background === 'rgb(233, 227, 243)'), '卡片换色');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#download-card').click();
  const download = await downloadPromise;
  await download.saveAs('C:/Users/ujnibh/Desktop/duoduo-bubu/previews/快乐小卡示例.png');
  check((await download.suggestedFilename()).endsWith('.png') && !(await download.failure()), '成功生成并下载 PNG 小卡片');
  await page.locator('#secret-star').click({ clickCount: 5, delay: 80 });
  check((await page.locator('#dialog-title').textContent()).includes('被你发现'), '连续戳星星触发隐藏彩蛋');
  await close();
  await page.locator('#collection-open').click();
  check(await page.locator('.stamp-item.unlocked').count() === 6, '六枚印章完整解锁');
  await close();
  await page.locator('#theme-toggle').click();
  check(await page.locator('body').evaluate(el => el.classList.contains('night')), '晚安模式');
  for (let i = 0; i < 4; i++) {
    await page.locator('#sound-toggle').click();
    await page.waitForFunction(() => !document.querySelector('#sound-toggle').disabled);
  }
  check(await page.locator('#sound-toggle').getAttribute('aria-pressed') === 'false', '轻音乐重复开关');
  await page.reload();
  check(await page.locator('#collection-count').textContent() === '6 / 6', '刷新保留印章进度');
  check(await page.locator('#card-message').inputValue() === '王多多的专属快乐', '刷新保留卡片心情');
  check(await page.locator('body').evaluate(el => el.classList.contains('night')), '刷新保留晚安模式');
  await page.locator('#theme-toggle').click();
  await page.evaluate(() => { localStorage.removeItem('duoduo-little-world-v1'); });
  await page.reload();
  await page.setViewportSize({width:1440,height:1000});
  await page.screenshot({path:'C:/Users/ujnibh/Desktop/duoduo-bubu/previews/桌面全页.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'C:/Users/ujnibh/Desktop/duoduo-bubu/previews/手机全页.png',fullPage:true});
  check(errors.length === 0, '完整流程无 JavaScript 异常');
  return { passed: results.length, results, errors };
}
