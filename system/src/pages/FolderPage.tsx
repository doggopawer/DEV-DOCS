import { useEffect, useState } from 'react';
import type { Folder } from '../content/folders';
import { fileLink, type Vault, type VaultNode } from '../content/vault';
import { SearchInput } from '../ui/SearchInput';
import { VaultReader } from './VaultReader';

function FolderMark({ open }: { open: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d={open ? 'M3 18V6a1 1 0 0 1 1-1h5l2 2h8v4M3 18l3-8h16l-3 9H4z' : 'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z'} />
  </svg>;
}

function FileRow({ node, selected, context }: { node: VaultNode; selected?: string; context?: string }) {
  return <a className="vault-row" href={fileLink(node.path)} aria-current={node.path === selected ? 'page' : undefined}>
    <svg width="15" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6M9 16h5" />
    </svg><span>{node.name}{context && <small>{context}</small>}</span>
  </a>;
}

function Branch({ nodes, selected, open, toggle }: {
  nodes: VaultNode[]; selected?: string; open: Set<string>; toggle: (path: string) => void;
}) {
  return <ul className="vault-branch">{nodes.map(node => <li key={node.path}>{node.directory ? <>
    <button className="vault-row" aria-expanded={open.has(node.path)} onClick={() => toggle(node.path)}>
      <span aria-hidden="true" className="folder-arrow">{open.has(node.path) ? '▾' : '▸'}</span>
      <FolderMark open={open.has(node.path)} /><span>{node.name}</span>
    </button>
    {open.has(node.path) && (node.children.length
      ? <Branch nodes={node.children} selected={selected} open={open} toggle={toggle} />
      : <p className="vault-empty-folder">빈 폴더</p>)}
  </> : <FileRow node={node} selected={selected} />}</li>)}</ul>;
}

function ancestors(path: string) {
  const parts = path.split('/');
  return parts.slice(1,-1).map((_, i) => parts.slice(0,i + 2).join('/'));
}

export function Explorer({ folder, vault, path, heading }: { folder: Folder; vault: Vault; path: string; heading: string }) {
  const all = [...vault.byPath.values()];
  const entries = all.filter(node => !node.directory && (folder.root ? node.path.startsWith(folder.root + '/') : !node.path.includes('/')));
  const children = folder.root ? vault.byPath.get(folder.root)?.children ?? [] : entries;
  const first = entries.find(node => node.path === folder.firstFile)
    ?? [...entries].sort((a, b) => Number(b.name.endsWith('.md')) - Number(a.name.endsWith('.md')) || a.path.localeCompare(b.path, 'ko', { numeric: true }))[0];
  const node = path ? vault.byPath.get([folder.root, path].filter(Boolean).join('/')) : first;
  const [open, setOpen] = useState(() => new Set(ancestors(node?.path ?? '')));
  const [query, setQuery] = useState('');
  const [mobileTree, setMobileTree] = useState(!path);
  useEffect(() => {
    setMobileTree(!path);
    setQuery('');
    if (node) setOpen(prev => new Set([...prev, ...ancestors(node.path)]));
  }, [path, node]);
  function toggle(name: string) {
    setOpen(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name); else next.add(name);
      return next;
    });
  }
  const search = query.trim().normalize('NFC').toLowerCase();
  const matches = search ? entries.filter(node => node.path.slice(folder.root ? folder.root.length + 1 : 0).toLowerCase().includes(search)) : [];
  return <div className={'vault-layout' + (mobileTree ? ' show-files' : '')}>
    <button type="button" className="vault-toggle" aria-controls="folder-files" aria-expanded={mobileTree}
      onClick={() => setMobileTree(prev => !prev)}>{mobileTree ? '파일 목록 접기' : '파일 목록 열기'}</button>
    <aside id="folder-files" className="vault-directory" aria-label={folder.title + ' 파일 목록'}>
      <div className="vault-folder-title"><h2>{folder.root || 'notes'}</h2><span>파일 {entries.length}개</span></div>
      <SearchInput label="이 메뉴에서 파일 검색" placeholder="파일 검색" value={query} onValueChange={setQuery} />
      <div className="vault-scroll" onClick={event => {
        if (event.target instanceof Element && event.target.closest('a.vault-row')) setMobileTree(false);
      }}>{search ? matches.length
        ? <ul className="vault-branch">{matches.map(item => <li key={item.path}><FileRow node={item} selected={node?.path} context={item.path.split('/').slice(1,-1).join(' / ')} /></li>)}</ul>
        : <p className="vault-message" role="status">검색한 파일이 없어요.</p>
        : <Branch nodes={children} selected={node?.path} open={open} toggle={toggle} />}</div>
    </aside>
    {node && !node.directory ? <VaultReader key={node.path} node={node} vault={vault} heading={heading} />
      : <p className="vault-message">{path ? '이 경로에서 파일을 찾을 수 없어요.' : '이 폴더에는 아직 문서가 없어요.'}</p>}
  </div>;
}
