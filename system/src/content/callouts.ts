import type { Element, Root } from 'hast';

// Obsidian puts the question on the first line of a quoted block.
export function callouts() {
  function visit(parent: Root | Element) {
    for (const block of parent.children) {
      if (block.type !== 'element') continue;
      visit(block);
      if (block.tagName !== 'blockquote') continue;
      const first = block.children.find(child => child.type === 'element');
      if (first?.type !== 'element' || first.tagName !== 'p') continue;
      const text = first.children[0];
      if (text?.type !== 'text') continue;
      const match = /^\[!(\w+)\]([+-]?)\s*([^\n]*)(?:\n|$)/.exec(text.value);
      if (!match) continue;
      const [, type, fold, title] = match;
      const summary: Element = { type: 'element', tagName: fold ? 'summary' : 'strong', properties: {}, children: [
        { type: 'text', value: title.trim() || type },
      ] };
      block.tagName = fold ? 'details' : 'aside';
      block.properties = { className: ['note-callout'], ...(fold === '+' ? { open: true } : {}) };
      text.value = text.value.slice(match[0].length);
      if (!text.value && first.children.length === 1) block.children.splice(block.children.indexOf(first), 1);
      block.children.unshift(summary);
    }
  }
  return visit;
}
