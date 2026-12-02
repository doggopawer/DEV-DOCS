import { useEffect, useRef, useState } from 'react';
import Markdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { fileLink, fileUrl, findFile, relativePath, type Vault, type VaultNode } from '../content/vault';
import { callouts } from '../content/callouts';
import { MermaidDiagram } from '../ui/MermaidDiagram';
import { splitGuide } from '../content/visualGuide';

function obsidianLink(note: string) {
  return 'obsidian://open?' + new URLSearchParams({ vault: 'notes', file: note }).toString().replaceAll('+', '%20');
}

function wikiLinks(source: string, vault: Vault, from: string) {
  return source.replace(/(!?)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    (_, embed: string, full: string, alias?: string) => {
      const [name, heading] = full.split('#');
      const target = name ? findFile(vault, from, name) : vault.byPath.get(from);
      const label = alias && !/^\d+$/.test(alias) ? alias : name || heading;
      if (!target) return '[' + label + '](' + obsidianLink(full) + ')';
      if (embed && /\.(png|jpe?g|webp|gif|svg)$/i.test(target.name)) {
        return '![' + label + '](<' + fileUrl(target.path) + '>)';
      }
      return '[' + label + '](<' + fileLink(target.path, heading) + '>)';
    });
}

export function VaultReader({ node, vault, heading }: { node: VaultNode; vault: Vault; heading?: string }) {
  const ext = node.name.split('.').at(-1)!.toLowerCase();
  const url = fileUrl(node.path);
  const isText = ['md','txt','json','webmanifest','html','htm','js','css','command','yaml','yml','csv'].includes(ext);
  const [content, setContent] = useState<string>();
  const [failed, setFailed] = useState(false);
  const article = useRef<HTMLElement>(null);
  const guide = splitGuide(content ?? '');
  const chapters = guide?.chapters;
  const hasVisual = Boolean(chapters?.length || /^(?:> ?)*```mermaid\s*$/m.test(content ?? ''));
  const deepOriginal = !!(guide && heading && !guide.chapters.some(chapter => chapter.title === heading)
    && !guide.overview.split('\n').some(line => line.replace(/^#{1,6} /, '') === heading)
    && guide.original.split('\n').some(line => /^#{2,6} /.test(line) && line.replace(/^#{2,6} /, '') === heading));
  const [choice, setChoice] = useState<{ heading?: string; original: boolean }>();
  const showOriginal = choice && choice.heading === heading ? choice.original : deepOriginal;
  useEffect(() => {
    if (!isText) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error();
      return response.text();
    }).then(setContent).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [url, isText]);
  useEffect(() => {
    if (!heading || content === undefined) return;
    const headings = article.current?.querySelectorAll('h1,h2,h3,h4,h5,h6');
    const target = Array.from(headings ?? []).find(h => h.textContent?.trim().normalize('NFC') === heading);
    if (!target) return;
    const destination = target.closest('.guide-chapter') ?? target;
    destination.scrollIntoView();
  }, [heading, content, showOriginal]);

  function transform(value: string, key: string) {
    if (value.startsWith('#/')) return value;
    if (value.startsWith('#')) return fileLink(node.path, decodeURIComponent(value.slice(1)));
    if (value.startsWith('obsidian://open?')) return value;
    if (value.startsWith('/') || /^[a-z][\w+.-]*:/i.test(value)) return defaultUrlTransform(value);
    const [target, fragment] = value.split('#');
    const name = decodeURIComponent(target);
    const found = findFile(vault, node.path, name);
    if (found) return key === 'src' ? fileUrl(found.path) : fileLink(found.path, fragment && decodeURIComponent(fragment));
    return obsidianLink(relativePath(node.path, name));
  }

  function renderMarkdown(source: string) {
    return <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[callouts]} urlTransform={transform}
      components={{ pre: ({node: element, children}) => {
          const code = element?.children[0];
          if (!showOriginal && code?.type === 'element' && Array.isArray(code.properties.className) && code.properties.className.includes('language-mermaid')) {
            const text = code.children[0];
            if (text?.type === 'text') return <MermaidDiagram source={text.value} />;
          }
          return <pre>{children}</pre>;
        }, table: ({ children }) => <div tabIndex={0} role="region" aria-label="문서 표" className="table-scroll"><table>{children}</table></div>,
        img: ({src, alt}) => <a href={src} target="_blank" rel="noreferrer"><img loading="lazy" src={src} alt={alt} /></a> }}>
      {wikiLinks(source, vault, node.path)}</Markdown>;
  }

  return <article ref={article} className="vault-reader" aria-label={node.name}>
    <header className="file-heading">
      <div><p className="vault-location">{node.path.split('/').join(' / ')}</p>
        {ext !== 'md' && <h2>{node.name}</h2>}</div>
      <div className="file-actions">
        {hasVisual && <button type="button" className="reader-mode" aria-pressed={Boolean(showOriginal)}
          onClick={() => setChoice({ heading, original: !showOriginal })}>{showOriginal ? '그림으로 보기' : '상세 원문 읽기'}</button>}
        <a className="file-original" href={url} download={node.name}>원본 저장</a>
      </div>
    </header>
    {failed ? <p role="alert">파일을 불러오지 못했어요. 새로고침해 주세요.</p>
      : isText && content === undefined ? <p role="status">파일을 여는 중…</p>
      : ext === 'md' && guide && hasVisual && !showOriginal ? <>
        <div className="prose visual-guide">{renderMarkdown(guide.overview)}</div>
        <div className="guide-chapters">{chapters?.map(chapter =>
          <section key={chapter.title} className="prose guide-chapter">
            <h2>{chapter.title}</h2>
            {renderMarkdown(chapter.visual)}
          </section>)}</div>
      </> : ext === 'md' ? <div className="prose guide-reference">
        {guide && <h1>{node.name.replace(/\.md$/, '')}</h1>}
        {renderMarkdown(guide?.original ?? content ?? '')}
      </div>
      : isText ? <pre className="vault-source">{content}</pre>
      : /^(png|jpe?g|webp|gif|svg|avif)$/.test(ext) ? <img className="vault-image" src={url} alt={node.name} />
      : /^(mp4|webm|mov)$/.test(ext) ? <video className="vault-image" src={url} controls preload="metadata" playsInline />
      : <p>원본을 저장해서 열 수 있는 파일이에요.</p>}
  </article>;
}
