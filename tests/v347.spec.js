import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// V3.44–V3.47f content: Haohuang / Great Blue King bosses, Blood Essence, Reputation Merchant III,
// Stratum Drilling filter + Illusion Heart converter, family power cap, Early/Late Nimbus realms.
const FIXTURE = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'legacy-english-save.txt');
const CJK = /[一-鿿]/;
const isAutoplayError = (msg) => msg.includes('play method is not allowed') || msg.includes('autoplay');
const decodeSave = (b64) => JSON.parse(decodeURIComponent(Buffer.from(b64, 'base64').toString()));

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error' && !isAutoplayError(msg.text())) errors.push(msg.text()); });
  return errors;
}
async function loadGameAndImport(page) {
  await page.goto('/');
  await expect(page.locator('#loading_screen')).toBeHidden({ timeout: 10000 });
  await page.setInputFiles('#saved_file_input', FIXTURE);
  await page.waitForTimeout(1500);
}
const logText = (page) => page.locator('#message_log_div').innerText();

test('V3.47 content renders in English without errors', async ({ page }) => {
  const errors = collectErrors(page);
  await loadGameAndImport(page);

  // realm table
  const realms = await page.evaluate(() => [window.REALMS[32][1], window.REALMS[33][1], window.REALMS[43][1], window.REALMS.length]);
  expect(realms).toEqual(['Nimbus Rank: Stage 4 (Early)', 'Nimbus Rank: Stage 4 (Late)', 'Nimbus Rank: Pinnacle (Late)', 44]);

  // character ranking line
  const rank = await page.locator('#character_rank_div').innerText();
  expect(rank).toMatch(/^Yangang Ranking: [\d,]+$/);

  // family tab hint lines (power cap)
  const fam = await page.evaluate(async () => {
    const m = await import('./src/main.js');
    m.global_flags.is_family_enabled = true; // the fixture predates the family system
    window.update_displayed_family();
    (await import('./src/display.js')).update_displayed_family_members();
    return {
      realm: document.getElementById('family_next_realm').innerText,
      power: document.getElementById('family_next_power').innerText,
      rank: document.getElementById('family_next_rank').innerText,
      cur: document.getElementById('family_cur_rank').innerText,
    };
  });
  expect(fam.realm.trim()).toBe('Nimbus Rank: Stage 2');
  expect(fam.power).toBe('6660E');
  expect(fam.rank).toMatch(/^[\d,]+$/);
  expect(fam.cur).toMatch(/^[\d,]+$/);

  // Blood Peak + Haohuang dialogue
  await page.evaluate(async () => {
    const { dialogues } = await import('./src/dialogues.js');
    Object.values(dialogues['昊荒'].textlines).forEach(t => t.is_unlocked = true);
    window.change_location('鲜血峰');
    window.start_dialogue('昊荒');
  });
  await page.waitForTimeout(300);
  let dlg = await page.locator('#location_actions_div').innerText();
  expect(dlg).toContain('Politely ask to enter the [Ruined Domain]');
  expect(dlg).not.toMatch(CJK);
  await page.evaluate(() => window.start_textline('hh1'));
  await page.waitForTimeout(300);
  dlg = await page.locator('#location_actions_div').innerText();
  expect(dlg).toContain('[Haohuang]');
  expect(dlg).not.toMatch(CJK);
  await page.evaluate(() => { window.start_textline('hh2'); window.start_textline('hh3'); });
  await page.waitForTimeout(300);
  expect(await page.locator('#location_actions_div').innerText()).not.toMatch(CJK);

  // Reputation Merchant III
  await page.evaluate(() => window.start_trade('声望商人·三代'));
  await page.waitForTimeout(500);
  const trade = await page.locator('#trade_div').innerText();
  expect(await page.evaluate(async () => (await import('./src/traders.js')).traders['声望商人·三代'].name)).toBe('Reputation Merchant III');
  expect(trade).toContain('Spirit Blue Supplies');
  expect(trade).not.toMatch(CJK);
  expect(trade).not.toContain('undefined');
  await page.evaluate(() => window.exit_trade?.());

  // Blood Essence unlock message via the stele
  await page.evaluate(() => { window.change_location('破败之域'); window.start_dialogue('精血石碑'); });
  await page.waitForTimeout(300);
  dlg = await page.locator('#location_actions_div').innerText();
  expect(dlg).toContain('Blood Essence Refining');
  expect(dlg).not.toMatch(CJK);
  await page.evaluate(() => window.start_textline('jxsb'));
  await page.waitForTimeout(300);
  expect(await logText(page)).toContain('You have gained the ability to [Refine Blood Essence]!');

  // Stratum Drilling panel: filter + converter
  await page.evaluate(() => { window.change_location('毬毬山谷'); window.start_dialogue('地层钻探'); window.start_textline('dczt'); });
  await page.waitForTimeout(500);
  const dig = await page.locator('#digging_info_div').innerText();
  expect(dig).toContain('Stratum Drilling');
  expect(dig).toContain('Ignore treasure fish below tier 0');
  expect(dig).not.toMatch(CJK);
  await page.evaluate(() => { window.filter_up(); window.filter_up(); window.digging_t(); });
  await page.waitForTimeout(200);
  expect(await page.locator('#digging_filter').innerText()).toBe('2');
  expect(await logText(page)).toContain('Please equip the [Illusion Heart] and try again!');
  await page.evaluate(() => window.leave_digging());

  // Bestiary entries for the two new bosses (spec 70/71 descriptions)
  const tips = await page.evaluate(async () => {
    const d = await import('./src/display.js');
    d.create_new_bestiary_entry('昊荒[BOSS]');
    d.create_new_bestiary_entry('大青王尤斯纳[BOSS]');
    return document.getElementById('bestiary_list').innerText;
  });
  expect(tips).not.toMatch(CJK);

  // Boss fights: Greed ω and God-Emperor's Power run their code paths
  await page.evaluate(() => window.change_location('鲜血峰 - X'));
  await page.waitForTimeout(200);
  const enemyName = () => page.evaluate(async () => (await import('./src/main.js')).current_enemies[0]?.name);
  expect(await enemyName()).toBe('Haohuang [BOSS]');
  expect(await page.locator('#enemies_div').innerText()).not.toMatch(CJK);
  await page.waitForTimeout(2000);
  let log = await logText(page);
  expect(log).toContain('[Greed ω]');
  await page.evaluate(() => window.change_location('鲜血峰 - EX'));
  await page.waitForTimeout(200);
  expect(await enemyName()).toBe('Great Blue King Yusna [BOSS]');
  expect(await page.locator('#enemies_div').innerText()).not.toMatch(CJK);
  await page.waitForTimeout(2500);
  log = await logText(page);
  expect(log).toContain('[God-Emperor: Shield]');
  expect(log).not.toMatch(CJK);
  await page.evaluate(() => window.change_location('鲜血峰'));
  await page.waitForTimeout(500);
  const godPower = await page.evaluate(async () => (await import('./src/main.js')).active_effects?.['神帝之力'] !== undefined);
  expect(godPower).toBe(false);

  // whole page: no Chinese, save carries the new fields
  const body = await page.locator('#main_content').innerText();
  expect(body).not.toMatch(CJK);
  const save = decodeSave(await page.evaluate(() => window.save_to_file()));
  expect(save.family_data.cap).toBe(27);
  expect(save.inf_combat.DF).toBe(2);
  expect(save.global_flags.is_Cblood_unlocked).toBe(true);

  expect(errors, `errors: ${errors.join('\n')}`).toHaveLength(0);
});
