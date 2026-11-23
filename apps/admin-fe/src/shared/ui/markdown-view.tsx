import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { cn } from '@wing/ui/lib/utils';
import ReactMarkdown, { type Components, type Options } from 'react-markdown';
import remarkGfm from 'remark-gfm';

type MarkdownSize = 'document' | 'chat';

const SIZE_CLASS: Record<MarkdownSize, string> = {
  document:
    'space-y-3 text-sm leading-relaxed [&_code]:bg-muted [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-medium [&_h4]:mt-3 [&_h4]:font-medium [&_pre]:bg-muted [&_pre]:p-3',
  chat: 'space-y-2 text-[13px] leading-6 [&_code]:bg-background [&_h1]:text-[15px] [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:text-sm [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:text-[13px] [&_h3]:font-semibold [&_hr]:my-3 [&_hr]:border-border [&_pre]:bg-background [&_pre]:p-2 [&_pre]:text-xs',
};

const SHARED_CLASS =
  '[&_code]:rounded [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.92em] [&_li]:ml-4 [&_li>p]:inline [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc';

const REMARK_PLUGINS: Options['remarkPlugins'] = [[remarkGfm, { singleTilde: false }]];

const COMPONENTS: Components = {
  table: ({ node: _node, ...props }) => (
    <div className="max-w-full overflow-hidden rounded-md border">
      <Table className="text-sm" {...props} />
    </div>
  ),
  thead: ({ node: _node, ...props }) => <TableHeader className="bg-muted/40" {...props} />,
  tbody: ({ node: _node, ...props }) => <TableBody {...props} />,
  tr: ({ node: _node, ...props }) => <TableRow {...props} />,
  th: ({ node: _node, ...props }) => <TableHead className="h-8 whitespace-normal" {...props} />,
  td: ({ node: _node, ...props }) => <TableCell className="align-top whitespace-normal" {...props} />,
};

interface MarkdownViewProps {
  source: string;
  size?: MarkdownSize;
  className?: string;
}

export function MarkdownView({ source, size = 'document', className }: MarkdownViewProps) {
  return (
    <div className={cn('min-w-0 break-words', SHARED_CLASS, SIZE_CLASS[size], className)}>
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={COMPONENTS}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
