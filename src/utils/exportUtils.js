import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { escapeHtml, parseMarkdownToHtml } from './markdown';
import themeStyles from '../theme.css?raw';
import appStyles from '../app.css?raw';
import { OBSESSION_STATES, OBSESSION_LABELS, OBSESSION_MARKS } from './enemyObsessions';
import { ENEMY_RESOURCE_RULES, spendEnemyQi } from './enemyResources';

/**
 * Downloads a file to client machine
 */
export function downloadFile(content, filename, mimeType) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports DOM card element as ultra-crisp PNG
 */
export async function exportCardAsPng(element, cardName = '卡片') {
  if (!element) throw new Error('Card element not found');

  try {
    const dataUrl = await toPng(element, {
      pixelRatio: 2.5,
      cacheBust: true,
      skipAutoScale: true,
      filter: (node) => {
        // Exclude print controls or interactive tooltips
        if (node.classList && node.classList.contains('no-export')) {
          return false;
        }
        return true;
      }
    });

    const cleanName = (cardName || '卡片').replace(/[\\/:*?"<>|]/g, '_');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${cleanName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch (error) {
    console.error('Failed to export card image:', error);
    throw error;
  }
}

/**
 * Exports card state as standard JSON
 */
export function exportCardAsJson(cardState) {
  const cleanName = (cardState.name || '卡片').replace(/[\\/:*?"<>|]/g, '_');
  const jsonStr = JSON.stringify(cardState, null, 2);
  downloadFile(jsonStr, `${cleanName}.json`, 'application/json');
}

/**
 * Parses uploaded JSON file
 */
export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        resolve(parsed);
      } catch (err) {
        reject(new Error('无法解析 JSON 文件，请检查文件格式。'));
      }
    };
    reader.onerror = () => reject(new Error('读取文件失败。'));
    reader.readAsText(file);
  });
}

/**
 * Standalone Offline HTML Export
 */
export function exportStandaloneHtml(cardState, cardDomElement) {
  const cleanName = (cardState.name || '卡片').replace(/[\\/:*?"<>|]/g, '_');
  const stateJson = JSON.stringify(cardState, null, 2).replace(/<\//g, '<\\/');
  const cardHtml = cardDomElement ? cardDomElement.outerHTML : '';

  const html = `<!DOCTYPE html>
<html lang="zh-CN" data-palette="${cardState.palette || 'ink'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(cardState.name || '卡片')} - 逆命仙途</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700;900&display=swap" rel="stylesheet">
<style>
${themeStyles}
${appStyles}
:root {
  --bg: #d8d8d8;
  --paper: #ffffff;
  --ink: #211d1d;
  --line: #e9e7e5;
  --line-strong: #989390;
  --soft: #efefef;
  --font-serif: "Noto Serif SC", "Songti SC", "SimSun", serif;
  --font-title: "Noto Serif SC", serif;
  --font-body: "Noto Serif SC", sans-serif;
  --color-primary: #1C1E21;
  --color-accent: #8C3A3A;
  --color-bg-card: #F9F8F5;
  --color-text: #211D1D;
  --color-border: #3D3A39;
  --color-border-light: #E5E2DB;
  --color-divider: #E0DCD4;
  --color-hostile: #8C3A3A;
  --color-friendly: #3A8C5B;
}
[data-palette="bamboo"] {
  --color-primary: #24352A;
  --color-accent: #4A7C68;
  --color-bg-card: #F4F6F3;
  --color-border: #324A3C;
  --color-border-light: #D3DED7;
}
[data-palette="cinnabar"] {
  --color-primary: #4A1C1C;
  --color-accent: #A33824;
  --color-bg-card: #FBF6F3;
  --color-border: #5E2626;
  --color-border-light: #E8D5CE;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: var(--font-serif);
  background: var(--bg);
  color: var(--ink);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 32px 16px;
  overflow: auto;
}
.standalone-container {
  max-width: 1200px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.card-sheet {
  flex-shrink: 0;
}
.combat-cell,
.obsession-card,
.trait-status-toggle,
.combat-reset-btn { cursor: pointer; }
.combat-cell:focus-visible,
.obsession-card:focus-visible,
.trait-status-toggle:focus-visible,
.combat-reset-btn:focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
.preview-trait-item { transition: opacity 120ms ease, border-color 120ms ease; }
.obsession-card:hover { border-color: var(--color-accent); }
.nm-highlight {
  background: #fef08a;
  color: #713f12;
  padding: 1px 4px;
  border-radius: 2px;
}
.nm-bracket {
  color: var(--color-accent);
  font-weight: bold;
}
</style>
</head>
<body>
<div class="standalone-container">
  ${cardHtml}
</div>
<script>
window.__NMCARD_STATE__ = ${stateJson};
(function () {
  const state = window.__NMCARD_STATE__;
  const resourceRules = ${JSON.stringify(ENEMY_RESOURCE_RULES)};
  const spendQi = ${spendEnemyQi.toString()};

  function makeInteractive(elements, activate) {
    elements.forEach((element, index) => {
      const isNativeButton = element.tagName === 'BUTTON';
      if (!isNativeButton) {
        element.setAttribute('role', 'button');
        element.setAttribute('tabindex', '0');
        element.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            activate(element, index);
          }
        });
      }
      element.addEventListener('click', () => activate(element, index));
    });
  }

  function setCellState(element, nextState) {
    ['state-full', 'state-damaged', 'state-broken', 'state-active', 'state-used'].forEach((name) => {
      element.classList.remove(name);
    });
    element.classList.add('state-' + nextState);
  }

  const tracks = [
    { selector: '.cell-hp', key: 'enemyHPState', states: ['full', 'damaged', 'broken'] },
    { selector: '.cell-qi', key: 'enemyQiState', states: ['full', 'damaged'] },
    { selector: '.shentong-point', key: 'enemyShentongState', states: ['full', 'damaged'] },
    { selector: '.mifa-point', key: 'enemyMifaState', states: ['full', 'damaged'] },
    { selector: '.cell-guard', key: 'enemyGuardState', states: ['full', 'broken'] },
    { selector: '.cell-rounds', key: 'enemyRoundsState', states: ['active', 'used'] },
    { selector: '.cell-counter', key: 'enemyCounterState', states: ['active', 'used'] },
    { selector: '.cell-meditation', key: 'enemyMeditationState', states: ['active', 'used'] }
  ];

  tracks.forEach((track) => {
    const cells = Array.from(document.querySelectorAll(track.selector));
    if (!Array.isArray(state[track.key])) state[track.key] = [];
    makeInteractive(cells, (cell, index) => {
      const current = track.states.find((name) => cell.classList.contains('state-' + name)) || track.states[0];
      const next = track.states[(track.states.indexOf(current) + 1) % track.states.length];
      setCellState(cell, next);
      state[track.key][index] = next;
      cell.setAttribute('aria-label', cell.textContent.trim() + '，当前状态：' + next);
      renderResources();
    });
  });

  function renderResources() {
    const qiCells = Array.from(document.querySelectorAll('.cell-qi'));
    const qi = qiCells.map((cell, index) => state.enemyQiState[index] || 'full');
    qiCells.forEach((cell, index) => {
      setCellState(cell, qi[index]);
      cell.setAttribute('aria-label', '灵气格 ' + (index + 1) + '，' + (qi[index] === 'damaged' ? '已扣除' : '可用'));
    });
    const remaining = qi.filter(value => value !== 'damaged').length;
    const count = document.querySelector('.qi-remaining');
    if (count) count.textContent = '剩余 ' + remaining + ' / ' + qi.length + ' 格';
    Object.entries(resourceRules).forEach(([resource, rule]) => {
      const points = Array.from(document.querySelectorAll('.' + resource + '-point'));
      const values = points.map((point, index) => state[rule.field][index] || 'full');
      points.forEach((point, index) => {
        const spent = values[index] === 'damaged';
        setCellState(point, spent ? 'damaged' : 'full');
        point.setAttribute('aria-label', rule.name + '点 ' + (index + 1) + '，' + (spent ? '已扣除' : '可用'));
        point.setAttribute('aria-pressed', String(spent));
      });
      const progress = state[rule.progress] || 0;
      const label = document.querySelector('.' + resource + '-conversion .conversion-progress');
      if (label) label.textContent = progress + ' / ' + rule.cost;
      document.querySelectorAll('.' + resource + '-conversion .conversion-slot').forEach((slot, index) => {
        slot.classList.toggle('is-filled', index < progress);
        slot.disabled = index < progress || remaining === 0 || values.every(value => value === 'damaged');
        slot.setAttribute('aria-label', rule.name + '兑换第' + (index + 1) + '格，' + (index < progress ? '已累计' : '消耗1灵气格'));
      });
    });
  }

  Object.entries(resourceRules).forEach(([resource, rule]) => {
    makeInteractive(Array.from(document.querySelectorAll('.' + resource + '-conversion .conversion-slot')), () => {
      const qi = Array.from(document.querySelectorAll('.cell-qi'), (cell, index) => state.enemyQiState[index] || 'full');
      const points = Array.from(document.querySelectorAll('.' + resource + '-point'), (cell, index) => state[rule.field][index] || 'full');
      const result = spendQi(qi, points, state[rule.progress] || 0, rule.cost);
      if (!result) return;
      state.enemyQiState = result.qi;
      state[rule.field] = result.points;
      state[rule.progress] = result.progress;
      renderResources();
    });
  });
  renderResources();

  const resetButton = document.querySelector('.combat-reset-btn');
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      tracks.forEach((track) => {
        const defaultState = track.states[0];
        const cells = Array.from(document.querySelectorAll(track.selector));
        state[track.key] = cells.map((cell) => {
          setCellState(cell, defaultState);
          return defaultState;
        });
      });
      state.enemyShentongProgress = 0;
      state.enemyMifaProgress = 0;
      renderResources();
    });
  }

  const obsessions = Array.from(document.querySelectorAll('.obsession-card'));
  const obsessionStates = ${JSON.stringify(OBSESSION_STATES)};
  const obsessionLabels = ${JSON.stringify(OBSESSION_LABELS)};
  const obsessionMarks = ${JSON.stringify(OBSESSION_MARKS)};
  makeInteractive(obsessions, (card, index) => {
    const current = obsessionStates.find((name) => card.classList.contains('is-' + name)) || 'empty';
    const next = obsessionStates[(obsessionStates.indexOf(current) + 1) % obsessionStates.length];
    obsessionStates.forEach((name) => card.classList.remove('is-' + name));
    card.classList.add('is-' + next);
    card.textContent = obsessionMarks[next];
    const name = state.enemyObsessionName || '执念';
    card.setAttribute('aria-label', name + ' 第' + (index + 1) + '格，' + obsessionLabels[next]);
    card.setAttribute('title', name + ' 第' + (index + 1) + '格：' + obsessionLabels[next] + '；点击切换为空白、勾或叉');
    if (state.enemyObsessions && state.enemyObsessions[index]) {
      state.enemyObsessions[index].status = next;
    }
  });

  const traitToggles = Array.from(document.querySelectorAll('.trait-status-toggle'));
  makeInteractive(traitToggles, (btn, index) => {
    const card = btn.closest('.preview-trait-item');
    const isActive = btn.classList.contains('active');
    const nextActive = !isActive;
    btn.classList.toggle('active', nextActive);
    btn.classList.toggle('inactive', !nextActive);
    btn.setAttribute('aria-pressed', String(nextActive));
    btn.setAttribute('title', nextActive ? '当前状态：激活（点击禁用）' : '当前状态：禁用（点击激活）');
    btn.setAttribute('aria-label', nextActive ? '激活（点击禁用）' : '禁用（点击激活）');
    if (card) {
      card.classList.toggle('is-active', nextActive);
      card.classList.toggle('is-inactive', !nextActive);
    }
    if (state.traits && state.traits[index]) {
      state.traits[index].status = nextActive ? 'active' : 'inactive';
    }
  });
})();
</script>
</body>
</html>`;

  downloadFile(html, `${cleanName}_离线卡片.html`, 'text/html');
}

/**
 * Batch ZIP Exporter
 */
export async function exportBatchZip(cardList, zipName = '逆命仙途卡片包') {
  const zip = new JSZip();
  const folder = zip.folder(zipName);

  cardList.forEach((item, index) => {
    const card = item.card || item;
    const name = card.name || `未命名卡片_${index + 1}`;
    const cleanName = `${index + 1}_[${card.cardType || '卡片'}]_${name.replace(/[\\/:*?"<>|]/g, '_')}`;
    folder.file(`${cleanName}.json`, JSON.stringify(card, null, 2));
  });

  const blob = await zip.generateAsync({ type: 'blob' });
  downloadFile(blob, `${zipName}.zip`, 'application/zip');
}
