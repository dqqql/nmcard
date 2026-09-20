import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { escapeHtml, parseMarkdownToHtml } from './markdown';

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
  align-items: center;
  padding: 32px 16px;
}
.standalone-container {
  max-width: 1200px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.card-sheet {
  background: var(--paper);
  border: 1.5px solid var(--color-border);
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
  position: relative;
  overflow: hidden;
}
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
console.log('逆命仙途卡片载入成功:', window.__NMCARD_STATE__);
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
