import assert from 'node:assert/strict';
import { mkdir, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';
import { tomorrowInBelem } from '../src/booking.mjs';
import { serve } from '../scripts/serve.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE) : 'playwright');
const local = process.env.TEST_ORIGIN ? null : serve(0);
if (local) await once(local, 'listening');
const base = process.env.TEST_ORIGIN || `http://127.0.0.1:${local.address().port}`;
const captures = process.env.CAPTURES_DIR;
if (captures) await mkdir(captures, { recursive: true });
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  args: ['--no-proxy-server'],
  headless: true,
});
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
const sizes = [desktop, { width: 1366, height: 768 }, { width: 1024, height: 768 },
  { width: 768, height: 1024 }, mobile, { width: 360, height: 800 },
  { width: 320, height: 568 }, { width: 740, height: 360 }];

async function checkAccessibility(page, label) {
  if (!process.env.AXE_PATH) return;
  await page.addScriptTag({ path: process.env.AXE_PATH });
  const violations = await page.evaluate(async () => (await window.axe.run()).violations.map(({ id, nodes }) =>
    ({ id, targets: nodes.map(({ target }) => target) })));
  assert.deepEqual(violations, [], label);
  console.log('axe-core:', label);
}

try {
  for (const viewport of sizes) {
    const portrait = viewport.width < 700 || viewport.width < viewport.height;
    const page = await browser.newPage({ viewport, hasTouch: portrait, isMobile: portrait, reducedMotion: 'reduce' });
    const problems = [];
    const heroes = new Set();
    page.on('pageerror', (error) => problems.push(String(error)));
    page.on('request', (request) => {
      if (request.url().includes('/images/hero/')) heroes.add(new URL(request.url()).pathname);
      if (!request.url().startsWith(base)) problems.push(request.url());
    });
    page.on('response', (response) => { if (!response.ok() && response.status() !== 304) problems.push(response.url()); });
    const first = await page.goto(base, { waitUntil: 'networkidle' });
    assert.equal(first.headers()['x-robots-tag'], 'noindex, nofollow');
    const hero = await page.locator('.hero-media img').evaluate((image) => image.decode().then(() => image.currentSrc));
    assert.ok(hero.endsWith(portrait ? 'piscina-mobile.jpg' : 'piscina-desktop.jpg'));
    assert.equal(heroes.size, 1, `Hero em ${viewport.width}×${viewport.height}`);
    const cta = page.getByRole('button', { name: 'Consultar uma data', exact: true });
    const bounds = await cta.boundingBox();
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= viewport.height);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.fonts.check('400 30px Aboreto')), true);
    if (captures && (viewport === desktop || viewport === mobile)) {
      const label = viewport === desktop ? 'desktop' : 'celular';
      await page.screenshot({ path: resolve(captures, `espaco-liz-${label}.png`) });
      await page.evaluate(async () => {
        const pictures = [...document.querySelectorAll('main img')];
        pictures.forEach((image) => { image.loading = 'eager'; });
        await Promise.all(pictures.map((image) => image.decode()));
      });
      await page.screenshot({ path: resolve(captures, `espaco-liz-pagina-${label}.png`), fullPage: true });
    }
    await cta.click();
    assert.equal(await page.locator('#booking').evaluate((dialog) => dialog.open), true);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement.matches('.hero [data-booking]'));
    assert.deepEqual(problems, []);
    console.log(`${viewport.width}×${viewport.height}: Hero ${portrait ? 'vertical' : 'horizontal'}, CTA e largura verificados`);
    await page.close();
  }

  const page = await browser.newPage({ viewport: desktop, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.addInitScript(() => { window.open = (...parameters) => { window.lastOpen = parameters; return null; }; });
  await page.goto(base);
  const landing = page.getByRole('button', { name: 'Consultar uma data', exact: true });
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').innerText(), 'Pular para o conteúdo');
  await checkAccessibility(page, 'Página inicial');
  await landing.click();
  await checkAccessibility(page, 'Formulário aberto');
  await page.getByLabel('Nome', { exact: true }).fill('  André D’Ávila  ');
  await page.getByLabel('Tipo de evento', { exact: true }).selectOption('Outro');
  await page.getByLabel('Qual tipo de evento?').fill('Família + equipe');
  const date = page.getByLabel('Data desejada', { exact: true });
  await date.fill('31022028');
  assert.equal(await date.inputValue(), '31/02/2028');
  await page.getByLabel('Quantidade de convidados').fill('201');
  const submit = page.getByRole('button', { name: 'Continuar no WhatsApp' });
  await submit.click();
  assert.equal(await page.locator(':focus').getAttribute('id'), 'field-date');
  assert.equal(await page.locator('#error-guests').innerText(), 'Informe uma quantidade entre 1 e 200 convidados.');
  const validDate = tomorrowInBelem().split('-').reverse().join('/');
  await date.fill(validDate.replaceAll('/', ''));
  assert.equal(await date.inputValue(), validDate);
  await date.evaluate((element) => element.setSelectionRange(3, 3));
  await page.keyboard.press('Backspace');
  assert.equal((await date.inputValue()).replaceAll('/', '').length, 7);
  await date.fill(validDate);
  await page.getByLabel('Quantidade de convidados').fill('200');
  await submit.click();
  const [opened, target, flags] = await page.evaluate(() => window.lastOpen);
  assert.equal(target, '_blank');
  assert.equal(flags, 'noopener,noreferrer');
  assert.match(new URL(opened).searchParams.get('text'), /Família \+ equipe\nData desejada: .+\nQuantidade de convidados: 200/);
  const privacyPromise = page.waitForEvent('popup');
  await page.locator('#booking').getByRole('link', { name: 'Política de Privacidade' }).click();
  const privacy = await privacyPromise;
  await privacy.waitForLoadState();
  assert.ok(privacy.url().endsWith('/politica-de-privacidade'));
  assert.equal(await privacy.locator('main section h2').count(), 8);
  await checkAccessibility(privacy, 'Política de Privacidade');
  await privacy.getByRole('link', { name: 'Voltar ao site' }).click();
  assert.equal(await privacy.locator('h1').innerText(), 'Seu evento em Redenção\n· Espaço Liz Eventos');
  await privacy.close();
  assert.equal(await date.inputValue(), validDate);
  await page.keyboard.press('Escape');

  for (const [label, type] of [
    ['aniversários', 'Aniversário'], ['casamentos', 'Casamento'],
    ['chás e festas infantis', 'Chá de bebê/revelação ou festa infantil'],
    ['confraternizações e palestras', 'Confraternização ou palestra'],
  ]) {
    const category = page.getByRole('button', { name: `Consultar data para ${label}` });
    await category.click();
    assert.equal(await page.getByLabel('Tipo de evento', { exact: true }).inputValue(), type);
    assert.equal(await page.getByLabel('Nome', { exact: true }).inputValue(), '  André D’Ávila  ');
    await page.getByLabel('Ainda não defini a data').check();
    await submit.click();
    const [url] = await page.evaluate(() => window.lastOpen);
    assert.ok(new URL(url).searchParams.get('text').includes(`Tipo de evento: ${type}\nData desejada: Ainda não defini`));
    await page.locator('#booking').getByRole('button', { name: 'Fechar' }).click();
  }
  await page.getByRole('button', { name: 'Solicitar orçamento' }).click();
  assert.ok(await page.getByLabel('Ainda não defini a data').isChecked());
  await page.keyboard.press('Escape');

  const gallery = page.getByRole('region', { name: 'Galeria da estrutura' });
  const track = page.locator('.gallery-track');
  const step = await track.locator('button').first().evaluate((slide) => slide.offsetWidth);
  assert.equal(Math.round((await track.boundingBox()).width / step), 4);
  await gallery.getByRole('button', { name: 'Próxima foto' }).click();
  await page.waitForFunction((width) => Math.abs(document.querySelector('.gallery-track').scrollLeft - width) < 2, step);
  await gallery.focus();
  await page.keyboard.press('End');
  await page.waitForFunction(() => document.querySelector('.gallery .next').ariaDisabled === 'true');
  await page.keyboard.press('Home');
  await page.waitForFunction(() => document.querySelector('.gallery .previous').ariaDisabled === 'true');
  const firstSlide = gallery.getByRole('button', { name: 'Ampliar foto: Área coberta' });
  await firstSlide.scrollIntoViewIfNeeded();
  const slideBox = await firstSlide.boundingBox();
  await page.mouse.move(slideBox.x + slideBox.width * .8, slideBox.y + slideBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(slideBox.x + 30, slideBox.y + slideBox.height / 2, { steps: 8 });
  await page.mouse.up();
  assert.equal(await page.locator('#lightbox').evaluate((dialog) => dialog.open), false);
  await gallery.focus();
  await page.keyboard.press('Home');
  await firstSlide.click();
  assert.equal(await page.locator('#lightbox').evaluate((dialog) => dialog.open), true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.matches('.gallery-slide'));

  const review = page.getByRole('button', { name: 'Avaliação de João Campos' });
  await review.click();
  assert.equal(await review.getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('.review:visible figcaption').innerText(), 'João Campos');
  const faq = page.locator('.faq');
  const faqButtons = faq.getByRole('button');
  assert.equal(await faq.locator('[aria-expanded=true]').count(), 0);
  for (let i = 0; i < await faqButtons.count(); i++) {
    await faqButtons.nth(i).click();
    assert.equal(await faq.locator('[aria-expanded=true]').count(), 1);
  }
  await faqButtons.last().press('Space');
  assert.equal(await faq.locator('[aria-expanded=true]').count(), 0);
  assert.equal(await page.locator('.location-heading address a').getAttribute('href'),
    await page.locator('.reviews a').getAttribute('href'));
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  assert.deepEqual(await page.context().cookies(), []);
  assert.deepEqual(errors, []);

  const files = (await readdir(resolve('public/images'), { recursive: true }))
    .map((name) => name.replaceAll('\\', '/')).filter((name) => /\.(jpg|png)$/.test(name));
  const media = ['/og-espaco-liz.png', ...files.map((name) => '/images/' + name)];
  for (const file of media) {
    const response = await page.request.get(base + file);
    assert.equal(response.status(), 200, file);
    assert.equal(response.headers()['content-type'], file.endsWith('.jpg') ? 'image/jpeg' : 'image/png', file);
  }
  await page.evaluate(async (paths) => Promise.all(paths.map(async (file) => {
    const image = new Image();
    image.src = file;
    await image.decode();
    if (image.naturalWidth === 0) throw new Error(file);
  })), media);
  assert.equal((await page.request.get(base + '/images/ausente.jpg')).status(), 404);
  await page.close();

  const phone = await browser.newPage({ viewport: mobile, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const cdp = await phone.context().newCDPSession(phone);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 93_750, connectionType: 'cellular3g',
  });
  await phone.goto(base, { waitUntil: 'networkidle' });
  const profile = await phone.evaluate(() => ({
    bytes: performance.getEntriesByType('resource').filter((entry) => entry.name.includes('/images/hero/'))
      .reduce((sum, entry) => sum + entry.transferSize, 0),
    heroMs: Math.round(performance.getEntriesByType('resource').find((entry) => entry.name.includes('/images/hero/')).responseEnd),
  }));
  const fixed = phone.locator('.whatsapp-float');
  assert.equal(await fixed.isVisible(), false);
  await phone.getByRole('button', { name: 'Menu', exact: true }).tap();
  await phone.locator('#menu').getByRole('link', { name: 'Eventos' }).tap();
  await phone.waitForFunction(() => !document.querySelector('.whatsapp-float').hidden);
  assert.match(phone.url(), /#eventos$/);
  await phone.getByRole('button', { name: 'Consultar data para aniversários', exact: true }).tap();
  assert.equal(await phone.getByLabel('Tipo de evento', { exact: true }).inputValue(), 'Aniversário');
  assert.equal(await fixed.isVisible(), false);
  await phone.locator('#booking').getByRole('button', { name: 'Fechar' }).tap();
  await phone.evaluate(() => window.scrollTo(0, 0));
  await phone.waitForFunction(() => document.querySelector('.whatsapp-float').hidden);
  console.log('Rede simulada a frio, 1,6 Mbps e 150 ms:', profile);
  console.log(`${media.length} imagens decodificadas. Formulário, WhatsApp interceptado, galeria, menu, FAQ, privacidade e avaliações verificados.`);
} finally {
  await browser.close();
  local?.close();
}
