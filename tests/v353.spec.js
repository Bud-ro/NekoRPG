import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// V3.51–V3.53b content: Ruined Domain 4-6-1..4 + Detour, Mithril Palace, Immortal gems,
// Devout Heart / Soul-Refining gear, spec 72 [Legion].
const FIXTURE = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'legacy-english-save.txt');
const CJK = /[一-鿿]/;
const isAutoplayError = (msg) => msg.includes('play method is not allowed') || msg.includes('autoplay');

test('V3.53 content renders in English without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error' && !isAutoplayError(msg.text())) errors.push(msg.text()); });
  await page.goto('/');
  await expect(page.locator('#loading_screen')).toBeHidden({ timeout: 10000 });
  await page.setInputFiles('#saved_file_input', FIXTURE);
  await page.waitForTimeout(1500);

  expect(await page.locator('#changelog_button').innerText()).toContain('V3.53b');
  expect(await page.evaluate(() => [window.REALMS[33][4], window.REALMS[34][4]])).toEqual([28800e16, 170.1411e36]);

  // every new template has an English display name/description and all key references resolve
  const data = await page.evaluate(async () => {
    const { enemy_templates } = await import('./src/enemies.js');
    const { item_templates } = await import('./src/items.js');
    const { locations } = await import('./src/locations.js');
    const zones = ['破败之域 - 1', '破败之域 - 2', '破败之域 - 3', '破败之域 - 4', '破败之域 - 歧路', '秘银行宫'];
    const out = { texts: [], missing: [] };
    for (const z of zones) {
      const l = locations[z];
      if (!l) { out.missing.push(z); continue; }
      out.texts.push(l.name, l.description);
      for (const e of (l.enemies_list || [])) {
        const t = enemy_templates[e];
        if (!t) { out.missing.push(e); continue; }
        out.texts.push(t.name, t.description, t.realm);
        for (const d of t.loot_list) {
          if (!item_templates[d.item_name]) out.missing.push(d.item_name);
          else out.texts.push(item_templates[d.item_name].name, item_templates[d.item_name].description);
        }
      }
    }
    for (const i of ['炼魂轮芯', '虔心轮锋', '虔心头盔', '虔心胸甲', '虔心腿甲', '虔心战靴', '虔心钢锭', '炼魂血钻',
      '不朽黄宝石', '不朽蓝宝石', '不朽红宝石', '不朽绿宝石', '虔心沉淀物', '玄铁母锭']) {
      const t = item_templates[i];
      if (!t) { out.missing.push(i); continue; }
      out.texts.push(t.name, t.description);
    }
    out.sleep = locations['秘银行宫'].sleeping.text + locations['秘银行宫'].connected_locations[0].custom_text;
    return out;
  });
  expect(data.missing).toEqual([]);
  expect(data.texts.length).toBeGreaterThan(80);
  for (const t of data.texts) { expect(t).toBeTruthy(); expect(t).not.toMatch(CJK); }
  expect(data.sleep).toContain('Return to the combat zone');
  expect(data.sleep).not.toMatch(CJK);

  // fight in the new zone; [Legion] enemy shows in bestiary without Chinese
  // the fixture character is far too weak for 4-6, so read the enemies in the same tick as entering
  const first = await page.evaluate(async () => {
    const m = await import('./src/main.js');
    window.change_location('破败之域 - 1');
    return { names: m.current_enemies.map(e => e.name), html: document.getElementById('enemies_div').innerText };
  });
  expect(first.names.length).toBe(4);
  for (const n of first.names) expect(n).not.toMatch(CJK);
  expect(first.html).not.toMatch(CJK);
  await page.waitForTimeout(1500); // let combat (and a likely defeat) run its code paths
  const tips = await page.evaluate(async () => {
    const d = await import('./src/display.js');
    d.create_new_bestiary_entry('银茸茸聚落');
    d.create_new_bestiary_entry('暗茸茸');
    return document.getElementById('bestiary_list').innerText;
  });
  expect(tips).toContain('Silver Fluffy Settlement');
  expect(tips).not.toMatch(CJK);

  expect(await page.evaluate(async () => {
    const m = await import('./src/main.js');
    window.change_location('破败之域 - 歧路');
    return m.current_enemies[0]?.name;
  })).toBe('Evernight Edge C5 [BOSS]');
  await page.waitForTimeout(1500);

  // rest area
  await page.evaluate(() => window.change_location('秘银行宫'));
  await page.waitForTimeout(500);
  const loc = await page.locator('#location_actions_div').innerText();
  expect(loc).toContain("Mithril-Rank Mage's");
  expect(loc).not.toMatch(CJK);
  expect(await page.locator('#message_log_div').innerText()).not.toMatch(CJK);

  expect(errors).toEqual([]);
});
