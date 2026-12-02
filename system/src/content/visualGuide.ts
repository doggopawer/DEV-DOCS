const start = '<!-- place:visual-guide -->';
const details = '<!-- place:details -->';
const reference = '> [!info]- 상세 원문';

function readChapter(source: string) {
  const [heading, ...lines] = source.trim().split('\n');
  const title = heading.replace(/^## /, '');
  const boundary = lines.indexOf(reference);
  const body = lines.join('\n').trim();
  if (boundary === -1) return { title, visual: body, original: body };

  // Obsidian folds the quoted source. The web reader offers the same source as a reading mode.
  const quoted = lines.slice(boundary + 1);
  const next = quoted.findIndex(line => line !== '>' && !line.startsWith('> '));
  const end = next === -1 ? quoted.length : next;
  const original = quoted.slice(0, end).map(line => line.replace(/^> ?/, '')).join('\n').trim();
  const visual = [...lines.slice(0, boundary), ...quoted.slice(end)].join('\n').trim();
  return { title, visual, original };
}

export function splitGuide(source: string) {
  if (!source.startsWith(start)) return undefined;
  const body = source.slice(start.length).trimStart();
  const boundary = body.indexOf(details);
  if (boundary < 0) return undefined;
  const chapters = body.slice(boundary + details.length).trim().split(/\n(?=## )/).filter(Boolean).map(readChapter);
  const original = chapters.map(chapter => '## ' + chapter.title + '\n\n' + chapter.original).join('\n\n');
  return { overview: body.slice(0, boundary).trim(), chapters, original };
}
