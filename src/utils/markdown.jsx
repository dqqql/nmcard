import React from 'react';

/**
 * Escapes HTML characters
 */
export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Converts text with formatting to an HTML string (for standalone export)
 */
export function parseMarkdownToHtml(text) {
  if (!text) return '';
  let html = escapeHtml(text);
  // Highlight ==text==
  html = html.replace(/==([^=]+)==/g, '<mark class="nm-highlight">$1</mark>');
  // Bold **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Action bracket 【text】
  html = html.replace(/【([^】]+)】/g, '<span class="nm-bracket">【$1】</span>');
  // Line breaks
  html = html.replace(/\n/g, '<br/>');
  return html;
}

/**
 * React Markdown Component for rich text display
 */
export default function RichText({ text, className = '' }) {
  if (!text) return null;

  // We can safely render the sanitized string using dangerouslySetInnerHTML
  const html = parseMarkdownToHtml(text);
  return (
    <span
      className={`nm-rich-text ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
