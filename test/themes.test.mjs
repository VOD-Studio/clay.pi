import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function readJson(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
}

const dark = readJson('../themes/clay.json');
const light = readJson('../themes/clay-light.json');

function rgb(hex) {
  return [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const [low, high] = [luminance(fg), luminance(bg)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

function distinct(...colors) {
  assert.equal(new Set(colors).size, colors.length, `Expected distinct colors: ${colors.join(', ')}`);
}

test('the Pi package exposes matching dark and light mappings', () => {
  const manifest = readJson('../package.json');
  assert.deepEqual(manifest.pi.themes, ['./themes/clay.json', './themes/clay-light.json']);
  assert.deepEqual([dark.name, dark.appearance, light.name, light.appearance], ['clay', 'dark', 'clay-light', 'light']);
  assert.deepEqual(Object.keys(dark.vars).sort(), Object.keys(light.vars).sort());
  assert.deepEqual(dark.colors, light.colors);
  assert.deepEqual(dark.export, light.export);
});

for (const { name, appearance, vars, colors, export: html } of [dark, light]) {
  const color = (role) => vars[colors[role]];

  test(`${name}: palette, color references and accent`, () => {
    for (const [role, hex] of Object.entries(vars)) {
      assert.match(hex, /^#[0-9a-f]{6}$/);
      if (role === 'clay' || role === 'string') continue;
      const [r, g, b] = rgb(hex);
      assert.ok(r === g && g === b, `${role} must be a neutral gray`);
    }
    for (const [role, ref] of [...Object.entries(colors), ...Object.entries(html)]) {
      assert.ok(Object.hasOwn(vars, ref), `${role} references missing palette color ${ref}`);
    }
    assert.equal(vars.clay, '#d97757');
    assert.deepEqual(Object.keys(colors).filter((role) => color(role) === vars.clay).sort(), ['accent', 'bashMode', 'borderAccent']);
  });

  test(`${name}: distinct states and readable text`, () => {
    distinct(color('syntaxString'), color('syntaxKeyword'));
    distinct(color('syntaxComment'), color('syntaxPunctuation'));
    distinct(color('toolDiffAdded'), color('toolDiffRemoved'), color('toolDiffContext'));
    distinct(color('error'), color('warning'), color('success'));
    distinct(color('toolPendingBg'), color('toolSuccessBg'), color('toolErrorBg'));
    distinct(color('selectedBg'), color('searchMatchBg'));
    const distance = (hex) => Math.abs(luminance(hex) - luminance(vars.bg));
    assert.ok(distance(color('searchMatchBg')) > distance(color('selectedBg')));
    assert.ok(distance(vars.cursorline) > distance(vars.float));

    assert.ok(contrast(color('text'), vars.bg) >= 7);
    assert.ok(contrast(color('syntaxComment'), vars.bg) >= 4);
    assert.ok(contrast(color('searchMatchText'), color('searchMatchBg')) >= 7);
    assert.ok(contrast(color('userMessageText'), color('userMessageBg')) >= 7);
    assert.ok(contrast(color('customMessageText'), color('customMessageBg')) >= 7);
    for (const bg of ['toolPendingBg', 'toolSuccessBg', 'toolErrorBg']) {
      assert.ok(contrast(color('toolOutput'), color(bg)) >= 7);
    }
    if (appearance === 'dark') assert.ok(contrast(color('accent'), vars.bg) >= 4.5);
  });
}
