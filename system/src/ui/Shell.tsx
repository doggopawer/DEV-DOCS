import type { ReactNode } from 'react';
import type { Folder } from '../content/folders';
import { fileLink } from '../content/vault';

type Props = { folders: Folder[]; active?: Folder; children: ReactNode };

export function Shell({ folders, active, children }: Props) {
  return <div className="editorial-shell">
    <a className="skip-link" href="#main" onClick={event => {
      event.preventDefault();
      document.querySelector<HTMLElement>('main')?.focus();
    }}>본문으로 이동</a>
    <header className="editorial-masthead">
      <a className="brand" href="#/" aria-label="기술문서 홈">기술문서</a>
      <nav className="admin-nav" aria-label="문서 메뉴">{folders.map(folder =>
        <a key={folder.id} href={fileLink(folder.root + '/')} aria-current={active?.id === folder.id ? 'page' : undefined}>{folder.title}</a>)}</nav>
      <span className="editorial-session">기술문서 / system</span>
    </header>
    <main id="main" tabIndex={-1} className="editorial-main">
      <div className="editorial-heading"><h1>{active?.title ?? '문서'}</h1></div>
      {children}
    </main>
  </div>;
}
