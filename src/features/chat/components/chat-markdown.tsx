import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

const components: Components = {
  p: ({ children }) => <p className='leading-relaxed [&:not(:first-child)]:mt-2'>{children}</p>,
  ul: ({ children }) => <ul className='my-2 list-disc space-y-1 pl-5'>{children}</ul>,
  ol: ({ children }) => <ol className='my-2 list-decimal space-y-1 pl-5'>{children}</ol>,
  li: ({ children }) => <li className='pl-0.5'>{children}</li>,
  strong: ({ children }) => <strong className='font-semibold'>{children}</strong>,
  h1: ({ children }) => <h3 className='mt-3 mb-1 font-semibold first:mt-0'>{children}</h3>,
  h2: ({ children }) => <h3 className='mt-3 mb-1 font-semibold first:mt-0'>{children}</h3>,
  h3: ({ children }) => <h3 className='mt-3 mb-1 font-semibold first:mt-0'>{children}</h3>,
  a: ({ children, href }) => (
    <a href={href} target='_blank' rel='noopener noreferrer' className='font-medium underline underline-offset-2'>
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className='rounded bg-background/60 px-1 py-0.5 font-mono text-[0.85em]'>{children}</code>
  ),
  pre: ({ children }) => (
    <pre className='my-2 overflow-x-auto rounded-lg bg-background/60 p-3 [&_code]:bg-transparent [&_code]:p-0'>
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className='my-2 border-l-2 border-muted-foreground/30 pl-3 text-muted-foreground'>
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className='my-2 overflow-x-auto'>
      <table className='w-full border-collapse text-left'>{children}</table>
    </div>
  ),
  th: ({ children }) => <th className='border-b border-muted-foreground/20 px-2 py-1 font-semibold'>{children}</th>,
  td: ({ children }) => <td className='border-b border-muted-foreground/10 px-2 py-1'>{children}</td>,
  hr: () => <hr className='my-3 border-muted-foreground/20' />,
}

export function ChatMarkdown({ content }: { content: string }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} components={components}>
      {content}
    </Markdown>
  )
}
