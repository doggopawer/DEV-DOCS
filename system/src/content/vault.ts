import { assetPath, folderFor, listFolders } from './folders';

export type VaultNode = {
  path: string;
  name: string;
  directory: boolean;
  children: VaultNode[];
};

const sort = new Intl.Collator('ko', { numeric: true });
const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/');
export const fileUrl = (path: string) => import.meta.env.BASE_URL + 'vault-data/files/' + encodePath(assetPath(path));

export function fileLink(path: string, heading = '') {
  const parts = path.split('/');
  const root = parts.length > 1 ? parts.shift()! : '';
  const route = [folderFor(root).id, ...parts.filter(Boolean)].join('/');
  return '#/' + encodePath(route) + (heading ? '#' + encodeURIComponent(heading) : '');
}

export function indexVault(paths: string[]) {
  const byPath = new Map<string, VaultNode>();
  const byName = new Map<string, VaultNode[]>();
  for (const entry of paths) {
    const path = entry.replace(/\/$/, '');
    const name = path.split('/').at(-1)!;
    const node = { path, name, directory: entry.endsWith('/'), children: [] };
    byPath.set(path, node);
    if (!node.directory) byName.set(name, [...(byName.get(name) ?? []), node]);
  }
  for (const node of byPath.values()) {
    const separator = node.path.lastIndexOf('/');
    if (separator !== -1) byPath.get(node.path.slice(0, separator))?.children.push(node);
  }
  for (const node of byPath.values()) {
    node.children.sort((a, b) => Number(b.directory) - Number(a.directory) || sort.compare(a.name, b.name));
  }
  const roots = [...byPath.values()].filter(node => !node.path.includes('/'));
  const folderNames = roots.filter(node => node.directory).map(node => node.name);
  if (roots.some(node => !node.directory)) folderNames.push('');
  return { byPath, byName, folders: listFolders(folderNames) };
}

export type Vault = ReturnType<typeof indexVault>;

export function relativePath(from: string, to: string) {
  const parts = from.split('/').slice(0, -1);
  for (const part of to.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return parts.join('/').normalize('NFC');
}

export function findFile(vault: Vault, from: string, target: string) {
  for (const name of [target.normalize('NFC'), target.normalize('NFC') + '.md']) {
    const node = vault.byPath.get(relativePath(from, name)) ?? vault.byPath.get(name) ?? vault.byName.get(name)?.[0];
    if (node && !node.directory) return node;
  }
}
