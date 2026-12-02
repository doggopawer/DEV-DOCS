import { useRef } from 'react';
import { Icon } from './Icon';

type SearchProps = { label: string; value: string; onValueChange: (text: string) => void; maxLength?: number; placeholder?: string; 'data-autofocus'?: boolean };
export function SearchInput({ label, placeholder = label, value, onValueChange, ...attrs }: SearchProps) {
  const input = useRef<HTMLInputElement>(null);
  return <div className="editorial-search"><Icon name="Search" size={18} />
    <input {...attrs} ref={input} type="search" aria-label={label} placeholder={placeholder} value={value} onChange={e => onValueChange(e.currentTarget.value)} />
    {value && <button type="button" aria-label={label + ' 지우기'} onClick={() => { onValueChange(''); input.current?.focus(); }}><Icon name="X" size={16} /></button>}
  </div>;
}
