export function Icon({ name, size = 18 }: { name: 'Search' | 'X'; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'Search' ? <><circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" /></> : <path d="m6 6 12 12M18 6 6 18" />}
  </svg>;
}
