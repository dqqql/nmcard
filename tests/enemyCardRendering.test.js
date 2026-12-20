import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { getDemoData } from '../src/constants/defaultState.js';
import { syncEnemyGridStates } from '../src/utils/enemyCalculations.js';

let server, CardPreview, EnemyEditor, exportStandaloneHtml;
before(async () => {
  server = await createServer({ server: { middlewareMode: true, watch: null }, appType: 'custom' });
  ({ default: CardPreview } = await server.ssrLoadModule('/src/components/Preview/CardPreview.jsx'));
  ({ default: EnemyEditor } = await server.ssrLoadModule('/src/components/Editor/EnemyEditor.jsx'));
  ({ exportStandaloneHtml } = await server.ssrLoadModule('/src/utils/exportUtils.js'));
});
after(async () => { await server?.close(); });

function enemyState(mode = 'single') {
  return syncEnemyGridStates({ ...getDemoData('enemy'), cardPageMode: mode,
    enemyTemplate: '大敌', enemyMeditationTimes: 6, enemyObsessionName: '守住山门',
    enemyObsessions: [{ status: 'empty' }, { status: 'checked' }, { status: 'crossed' }] });
}

for (const mode of ['single', 'double']) {
  test(`${mode} card renders one named obsession track directly below attributes`, () => {
    const html = renderToStaticMarkup(React.createElement(CardPreview,
      { cardState: enemyState(mode), onUpdateField() {} }));
    assert.equal((html.match(/class="enemy-obsessions-preview"/g) || []).length, 1);
    assert.equal((html.match(/class="obsession-card /g) || []).length, 3);
    assert.match(html, /obsession-track-heading">守住山门<\/div>/);
    assert.ok(html.indexOf('enemy-attributes-preview') < html.indexOf('enemy-obsessions-preview'));
    assert.ok(html.indexOf('enemy-obsessions-preview') < html.indexOf('combat-turns'));
    assert.match(html, /is-checked[^>]*>✓<\/button>/);
    assert.match(html, /is-crossed[^>]*>×<\/button>/);
    assert.doesNotMatch(html, /检定值|点击格子标记或擦除|执念 #/);
    assert.equal((html.match(/cell-meditation /g) || []).length, 3);
  });
}

test('editor exposes one name and one count, with no check or meditation count input', () => {
  const html = renderToStaticMarkup(React.createElement(EnemyEditor,
    { cardState: enemyState(), updateField() {}, onRequestTemplateChange() {} }));
  assert.equal((html.match(/id="enemy-obsession-name"/g) || []).length, 1);
  assert.equal((html.match(/id="enemy-obsession-count"/g) || []).length, 1);
  assert.doesNotMatch(html, /检定值|调息次数|破除条件|执念 #/);
});

test('zero obsession cells hides the track in both page modes', () => {
  for (const mode of ['single', 'double']) {
    const html = renderToStaticMarkup(React.createElement(CardPreview,
      { cardState: { ...enemyState(mode), enemyObsessions: [] }, onUpdateField() {} }));
    assert.doesNotMatch(html, /enemy-obsessions-preview/);
  }
});

test('exported offline HTML cycles marks and saved state with matching accessible labels', async () => {
  let downloaded;
  const originalDocument = globalThis.document;
  const originalCreateUrl = URL.createObjectURL;
  const originalSetTimeout = globalThis.setTimeout;
  globalThis.document = { createElement: () => ({ click() {} }),
    body: { appendChild() {}, removeChild() {} } };
  URL.createObjectURL = blob => { downloaded = blob; return 'blob:test'; };
  globalThis.setTimeout = () => 0;
  try {
    exportStandaloneHtml(enemyState(), { outerHTML: '<div></div>' });
  } finally {
    globalThis.document = originalDocument;
    URL.createObjectURL = originalCreateUrl;
    globalThis.setTimeout = originalSetTimeout;
  }
  const html = await downloaded.text();
  const classes = new Set(['obsession-card', 'is-empty']);
  const listeners = {}, attributes = {};
  const cell = { tagName: 'BUTTON', textContent: '',
    classList: { contains: value => classes.has(value), add: value => classes.add(value), remove: value => classes.delete(value) },
    addEventListener: (event, handler) => { listeners[event] = handler; },
    setAttribute: (name, value) => { attributes[name] = value; } };
  const window = {};
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], { window,
    document: { querySelectorAll: selector => selector === '.obsession-card' ? [cell] : [], querySelector: () => null } });
  for (const [status, mark, label] of [['checked', '✓', '打勾'], ['crossed', '×', '打叉'], ['empty', '', '空白']]) {
    listeners.click();
    assert.equal(window.__NMCARD_STATE__.enemyObsessions[0].status, status);
    assert.equal(cell.textContent, mark);
    assert.ok(classes.has('is-' + status));
    assert.equal(attributes['aria-label'], `守住山门 第1格，${label}`);
  }
});
