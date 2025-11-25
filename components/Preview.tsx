import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check } from 'lucide-react';

interface PreviewProps {
  markdown: string;
}

const PreBlock = ({ children, node, ...props }: any) => {
  const [copied, setCopied] = useState(false);

  const extractText = (node: React.ReactNode): string => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (React.isValidElement(node)) {
        // @ts-ignore
        return extractText(node.props.children);
    }
    return '';
  };

  const handleCopy = async () => {
    const text = extractText(children);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="relative group my-6">
      <pre 
        {...props} 
        className={`${props.className || ''} !my-0 relative`}
      >
        {children}
      </pre>
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 p-1.5 rounded-md bg-slate-700/50 hover:bg-slate-600 text-slate-400 hover:text-white backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 border border-slate-600/50 z-10"
        aria-label="复制"
        title="复制"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  );
};

export const Preview: React.FC<PreviewProps> = ({ markdown }) => {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-100 border-b border-slate-200">
        实时预览
      </div>
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <article className="prose prose-slate prose-sm md:prose-base max-w-none">
          <ReactMarkdown
            components={{
              pre: PreBlock
            }}
          >
            {markdown}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  );
};
