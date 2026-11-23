import { Input } from '@wing/ui/components/input';
import { cn } from '@wing/ui/lib/utils';
import { Search } from 'lucide-react';

interface SearchInputProps {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SearchInput({ label, value, placeholder, onChange, className = 'w-64' }: SearchInputProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className={cn('pl-8', className)}
      />
    </div>
  );
}
