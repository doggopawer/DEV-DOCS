export type Folder = { id: string; title: string; root: string; firstFile?: string };

export const concepts: Folder = {
  id: 'concepts', title: '개념', root: '개념', firstFile: '개념/네트워크/VPC와 서브넷.md',
};

export function folderFor(root: string): Folder {
  if (root === concepts.root) return concepts;
  return root ? { id: 'folder-' + root, title: root, root } : { id: 'notes', title: '노트', root: '' };
}

export function listFolders(roots: string[]) {
  return roots.sort((a, b) => Number(b === concepts.root) - Number(a === concepts.root) || a.localeCompare(b, 'ko')).map(folderFor);
}

export function assetPath(path: string) {
  return /\.html?$/i.test(path) ? path + '.txt' : path;
}
