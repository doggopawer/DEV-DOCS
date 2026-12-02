import { useEffect, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { concepts } from './content/folders';
import { useVault } from './content/useVault';
import { Explorer } from './pages/FolderPage';
import { Shell } from './ui/Shell';
import './styles.css';

function decode(value: string) {
  try { return decodeURIComponent(value).normalize('NFC'); }
  catch { return value; }
}

function currentRoute() {
  const route = location.hash.slice(1).replace(/^\/+|\/+$/g, '');
  const [path, heading] = route.split('#');
  const [section, folder, ...rest] = path.split('/');
  if (section !== 'technology' || (folder && decode(folder) !== concepts.root)) return route;

  // Keep existing bookmarks after moving 기술/개념 to the vault root.
  const target = [concepts.id, ...rest].join('/') + (heading ? '#' + heading : '');
  history.replaceState(history.state, '', '#/' + target);
  return target;
}

function App() {
  const { vault, failed } = useVault();
  const [route, setRoute] = useState(currentRoute);
  const [path, anchor = ''] = route.split('#');
  const [section, ...segments] = path.split('/');
  const file = segments.map(decode).join('/');
  const folders = vault?.folders ?? [];
  const folder = section ? folders.find(item => item.id === decode(section)) : folders[0];
  useEffect(() => {
    function change() { setRoute(currentRoute()); }
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  // A bookmark to a removed menu opens the first remaining folder.
  useEffect(() => {
    const first = folders[0];
    if (!first || folder || file || !section) return;
    const route = encodeURIComponent(first.id);
    history.replaceState(history.state, '', '#/' + route);
    setRoute(route);
  }, [folders, folder, file, section]);
  useLayoutEffect(() => {
    document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [route]);
  useEffect(() => {
    document.title = (file.split('/').at(-1) || folder?.title || '문서') + ' · 기술문서';
  }, [file, folder]);
  return <Shell folders={folders} active={folder}>
    {!vault ? <p role="status">{failed ? '파일 목록을 불러오지 못했어요. 새로고침해 주세요.' : '파일 목록을 여는 중…'}</p>
      : folder ? <Explorer key={folder.id} vault={vault} folder={folder} path={file} heading={decode(anchor)} />
      : <p className="vault-message">{section ? <>이 메뉴를 찾을 수 없어요. <a href="#/">처음으로 돌아가기</a></> : '아직 문서가 없어요.'}</p>}
  </Shell>;
}

createRoot(document.getElementById('root')!).render(<App />);
