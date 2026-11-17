import { cn } from '@wing/ui/lib/utils';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

type MarkdownSize = 'document' | 'chat';

const SIZE_CLASS: Record<MarkdownSize, string> = {
  document:
    'space-y-3 text-sm leading-relaxed [&_code]:bg-muted [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-medium [&_pre]:bg-muted [&_pre]:p-3',
  chat: 'space-y-2 text-[13px] leading-6 [&_code]:bg-background [&_h1]:text-[15px] [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:text-sm [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:text-[13px] [&_h3]:font-semibold [&_hr]:my-3 [&_hr]:border-border [&_pre]:bg-background [&_pre]:p-2 [&_pre]:text-xs',
};

const SHARED_CLASS =
  '[&_code]:rounded [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.92em] [&_li]:ml-4 [&_li>p]:inline [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_strong]:text-foreground [&_table]:w-full [&_table]:text-xs [&_td]:border [&_td]:p-1 [&_td]:align-top [&_th]:border [&_th]:bg-muted [&_th]:p-1 [&_ul]:list-disc';

const COMPONENTS: Components = {
  table: ({ node: _node, ...props }) => (
    <div className="max-w-full overflow-x-auto">
      <table {...props} />
    </div>
  ),
};

export function MarkdownView({ source, size = 'document' }: { source: string; size?: MarkdownSize }) {
  return (
    <div className={cn('min-w-0 break-words', SHARED_CLASS, SIZE_CLASS[size])}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
