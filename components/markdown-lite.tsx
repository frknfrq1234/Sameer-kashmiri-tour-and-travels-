import React from 'react';

/**
 * Safe lightweight Markdown renderer — produces pure React elements (no dangerouslySetInnerHTML).
 * Supports ## headings, - bullets, 1. numbered lists and paragraphs.
 */
export function MarkdownLite({ text }: { text: string }) {
  const lines = String(text || '').split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' = 'ul';
  let para: string[] = [];
  let key = 0;

  const flushPara = () => {
    if (para.length) {
      blocks.push(<p key={`p-${key++}`}>{para.join(' ')}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (listItems.length) {
      const items = listItems;
      if (listType === 'ol') blocks.push(<ol key={`ol-${key++}`}>{items.map((it, i) => <li key={i}>{it}</li>)}</ol>);
      else blocks.push(<ul key={`ul-${key++}`}>{items.map((it, i) => <li key={i}>{it}</li>)}</ul>);
      listItems = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    if (line.startsWith('## ')) {
      flushPara();
      flushList();
      blocks.push(<h2 key={`h2-${key++}`}>{line.slice(3)}</h2>);
      continue;
    }
    if (line.startsWith('- ')) {
      flushPara();
      if (listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(line.slice(2));
      continue;
    }
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      flushPara();
      if (listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(olMatch[1]);
      continue;
    }
    flushList();
    para.push(line);
  }
  flushPara();
  flushList();
  return <div className="prose-kashmir">{blocks}</div>;
}
