import { useEffect, useState } from 'react';
import { indexVault, type Vault } from './vault';

export function useVault() {
  const [vault, setVault] = useState<Vault>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL + 'vault-data/index.json', { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error();
      return response.json() as Promise<string[]>;
    }).then(paths => setVault(indexVault(paths))).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  return { vault, failed };
}
