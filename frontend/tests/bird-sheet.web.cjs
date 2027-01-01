// Run against a local Expo web server on port 8084 with:
// EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
// EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=phase3-local-fixture (not a real key)
// EXPO_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
// Run `node tests/bird-sheet.web.cjs` from frontend with Playwright available.
// Optional overrides: PLAYWRIGHT_MODULE, CHROME_PATH, BIRD_SHEET_TEST_ORIGIN, BIRD_SHEET_TEST_OUTPUT.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const birds = require('../src/data/specialBirds.json');
const origin = process.env.BIRD_SHEET_TEST_ORIGIN || 'http://localhost:8084';
const output = process.env.BIRD_SHEET_TEST_OUTPUT || require('node:os').tmpdir();
if (!['localhost', '127.0.0.1'].includes(new URL(origin).hostname)) throw new Error('Use only a local Expo server');
const turaco = birds.find((bird) => bird.scientific === 'Tauraco erythrolophus');
const cossifa = birds.find((bird) => bird.scientific === 'Cossypha heinrichi');
const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'fixture@example.test', app_metadata: {}, user_metadata: {}, created_at: '2026-12-24T09:00:00Z' };
const fixtureSession = {
  access_token: 'local-test-session', refresh_token: 'local-test-refresh', token_type: 'bearer',
  expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user,
};
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

async function browserContext(browser, width, mobile) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce' });
  await context.addInitScript((session) => localStorage.setItem('sb-127-auth-token', JSON.stringify(session)), fixtureSession);
  await context.route('http://127.0.0.1:54321/**', (route) => route.fulfill({ status: 200, headers: cors, json: route.request().url().endsWith('/user') ? user : [] }));
  await context.route('http://127.0.0.1:8000/**', (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const url = new URL(route.request().url());
    if (url.pathname === '/api/birds/fixture-media') {
      const base = { kind: 'image', credit: 'Crédito de teste', license: 'CC BY 4.0', source_url: 'https://example.test/photo' };
      return route.fulfill({ headers: cors, json: {
        id: 'fixture-media', name: 'Ficha de teste', scientific_name: 'Espécie de teste', scientific_source: 'Fonte de teste',
        media: [
          { ...base, title: 'Licença não permitida', url: 'http://127.0.0.1:8000/test.jpg', license: 'Todos os direitos reservados', is_primary: true },
          { ...base, title: 'Imagem recebida da API', url: 'http://127.0.0.1:8000/test.jpg', is_primary: true },
          { ...base, title: 'Imagem duplicada', url: 'http://127.0.0.1:8000/test.jpg', source_url: 'https://example.test/duplicate' },
        ],
      } });
    }
    if (url.pathname === '/test.jpg') return route.fulfill({ headers: cors, path: path.join(__dirname, '../assets/turaco.jpg'), contentType: 'image/jpeg' });
    const fromLocal = birds.some((bird) => url.pathname === `/api/birds/${bird.id}`);
    if (fromLocal) return route.fulfill({ status: 503, headers: cors, json: {} });
    return route.fulfill({ status: url.pathname.startsWith('/api/birds/') ? 404 : 200, headers: cors, json: [] });
  });
  return context;
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  const errors = [];
  try {
    for (const [width, mobile] of [[360, true], [390, true], [1024, false]]) {
      const context = await browserContext(browser, width, mobile);
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(error.message));
      const response = await page.goto(`${origin}/ficha-ave/${turaco.id}`, { timeout: 120000 });
      assert.equal(response.status(), 200);
      await page.getByRole('heading', { name: turaco.name }).waitFor({ timeout: 60000 });
      const pane = page.getByTestId('bird-info-pane');
      const photoPane = page.getByTestId('bird-photo-pane');
      const [info, photo, split] = await Promise.all([pane.boundingBox(), photoPane.boundingBox(), page.getByTestId('bird-split').boundingBox()]);
      assert.ok(Math.abs(info.width - photo.width) <= 1, JSON.stringify({ info, photo, split }));
      assert.ok(Math.abs(info.height - split.height) <= 1 && Math.abs(photo.height - split.height) <= 1);
      assert.ok(await pane.evaluate((el) => el.scrollHeight > el.clientHeight && el.scrollWidth <= el.clientWidth + 1));
      await page.getByRole('link', { name: /Irene/ }).waitFor();
      const birdImage = photoPane.getByRole('img', { name: /Pungo Andongo/ });
      await birdImage.waitFor();
      const birdImageRect = await birdImage.boundingBox();
      assert.ok(birdImageRect.width >= 160 && birdImageRect.height >= 150);
      await birdImage.evaluate((el) => (el.matches('img') ? el : el.querySelector('img')).decode());
      if (width === 360) {
        await page.screenshot({ path: path.join(output, 'olondjila-fase3-360.png') });
        const cdp = await context.newCDPSession(page);
        const y = Math.round(birdImageRect.y + birdImageRect.height / 2);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 160, y }] });
        for (const x of [145, 120, 95, 70, 45, 20]) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.getByRole('link', { name: /David Castor/ }).waitFor();
        await page.getByRole('button', { name: 'Fotografia anterior' }).tap();
        await page.getByRole('link', { name: /Irene/ }).waitFor();
      }
      for (const credit of [/David Castor/, /Stevengotz/]) {
        await page.getByRole('button', { name: 'Fotografia seguinte' }).click();
        await page.getByRole('link', { name: credit }).waitFor();
      }
      await page.getByRole('button', { name: 'Fotografia anterior' }).click();
      await page.getByRole('link', { name: /David Castor/ }).waitFor();
      await pane.evaluate((el) => { el.scrollTop = 300; });
      assert.ok(await pane.evaluate((el) => el.scrollTop > 0));
      assert.deepEqual(await photoPane.boundingBox(), photo);
      await pane.evaluate((el) => { el.scrollTop = 0; });
      const habitat = page.getByRole('button', { name: 'floresta de galeria', exact: true });
      if (mobile) await habitat.tap(); else await habitat.hover();
      const credit = page.getByRole('link', { name: /UJung/ });
      await credit.waitFor();
      const habitatImage = page.getByRole('img', { name: /Floresta de galeria no rio Mbam/ });
      await habitatImage.evaluate((el) => (el.matches('img') ? el : el.querySelector('img')).decode());
      assert.ok((await habitatImage.boundingBox()).height <= 240);
      await page.getByText(/Exemplo do tipo de habitat/).waitFor();
      if (width === 360) await page.screenshot({ path: path.join(output, 'olondjila-fase3-360-habitat.png') });
      if (mobile) await page.getByRole('button', { name: 'Fechar floresta de galeria' }).tap();
      else await page.keyboard.press('Escape');
      await credit.waitFor({ state: 'hidden' });
      if (mobile) await habitat.tap();
      else { await page.mouse.move(1, 1); await habitat.focus(); await page.keyboard.press('Enter'); }
      await credit.waitFor();
      await page.mouse.click(1, 1);
      await credit.waitFor({ state: 'hidden' });
      if (width === 360) {
        await page.goto(`${origin}/ficha-ave/${cossifa.id}`);
        await page.getByRole('button', { name: 'formigas', exact: true }).tap();
        await page.getByRole('link', { name: /Karmesinkoenig/ }).waitFor();
        await page.getByRole('img', { name: /Formigas-tecelãs/ }).waitFor();
        await page.screenshot({ path: path.join(output, 'olondjila-fase3-360-alimentacao.png') });
        await page.goto(`${origin}/ficha-ave/fixture-media`);
        await page.getByText('Imagem recebida da API').waitFor();
        await page.getByRole('button', { name: 'Fotografia seguinte' }).click();
        await page.getByText('Fotografia não disponível').first().waitFor();
        assert.equal(await page.getByText('Imagem duplicada').count(), 0);
      }
      console.log(`${width}×800: 50/50 (${photo.width}/${info.width}), altura ${split.height}, scroll independente, 3 posições, painel e fecho`);
      await context.close();
    }
    assert.deepEqual(errors, []);
    console.log('Playwright: habitat, alimentação, media/API, licença, duplicado e estados em falta; 0 erros de página.');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
