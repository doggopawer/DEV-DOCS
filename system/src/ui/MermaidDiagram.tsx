import { useEffect, useId, useRef, useState } from 'react';

const loadRenderer = () => import('mermaid').then(({ default: renderer }) => {
  renderer.initialize({
    startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true,
    theme: 'base', fontFamily: 'Pretendard, sans-serif',
    themeVariables: { primaryColor: '#edf3ed', primaryBorderColor: '#799383', primaryTextColor: '#20372b', lineColor: '#547361', fontFamily: 'Pretendard, sans-serif' },
  });
  return renderer;
});
let renderer: ReturnType<typeof loadRenderer> | undefined;

export function MermaidDiagram({ source }: { source: string }) {
  const host = useRef<HTMLDivElement>(null);
  const id = 'diagram-' + useId().replace(/[^a-z\d_-]/gi, '');
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      async function draw() {
        const engine = await (renderer ??= loadRenderer());
        await document.fonts.ready;
        if (cancelled) return;
        const result = await engine.render(id, source);
        if (!cancelled) setSvg(result.svg);
      }
      draw().catch(() => { if (!cancelled) setFailed(true); });
    }, { rootMargin: '250px' });
    if (host.current) observer.observe(host.current);
    return () => { cancelled = true; observer.disconnect(); };
  }, [source, id]);
  return <div ref={host} className="note-diagram" aria-label="문서 흐름도">
    {failed ? <><p>흐름도 원문</p><pre><code>{source}</code></pre></>
      : svg ? <div dangerouslySetInnerHTML={{ __html: svg }} />
      : <p role="status">흐름도를 여는 중…</p>}
  </div>;
}
