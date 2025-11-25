import React, { useState, useEffect } from 'react';
import { Trash2, AlertTriangle, CheckCircle, ChevronUp, ChevronDown } from 'lucide-react';
import EditorComponent from 'react-simple-code-editor';
import Prism from 'prismjs';

interface EditorProps {
  value: string;
  onChange: (val: string) => void;
}

interface ValidationError {
  line: number;
  message: string;
}

// Custom Markdown Grammar for highlighting
const markdownGrammar = {
    'header': {
        pattern: /^#{1,6} .+$/m,
        inside: { 'keyword': /^#{1,6}/ }
    },
    'quote': {
        pattern: /^> .+$/m,
        inside: { 'punctuation': /^>/ }
    },
    'list': {
        pattern: /^[\t ]*([-*+]|\d+\.) .+$/m,
        inside: { 'punctuation': /^[\t ]*([-*+]|\d+\.)/ }
    },
    'code-block': {
        pattern: /```[\s\S]*?```/,
        inside: { 'string': /[\s\S]+/ } // Highlight whole block as string/gray
    },
    'code-inline': {
        pattern: /`[^`\n]+`/,
        inside: { 'string': /[\s\S]+/ }
    },
    'bold': {
        pattern: /\*\*[^*]+\*\*|__[^_]+__/,
        inside: { 'important': /\*\*|__/ }
    },
    'italic': {
        pattern: /\*[^*]+\*|_[^_]+_/, 
        inside: { 'important': /\*|_/ }
    },
    'url': {
        pattern: /\[[^\]]+\]\([^)]+\)/,
        inside: { 'url': /\([^)]+\)$/ }
    },
    'hr': {
        pattern: /^---$/m,
        alias: 'comment'
    }
};

const highlight = (code: string) => {
    return Prism.highlight(code, markdownGrammar, 'markdown');
};

export const Editor: React.FC<EditorProps> = ({ value, onChange }) => {
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    const validate = () => {
      const lines = value.split('\n');
      const newErrors: ValidationError[] = [];
      let inCodeBlock = false;

      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        const lineNum = idx + 1;

        // Toggle code block status
        if (trimmed.startsWith('```')) {
          inCodeBlock = !inCodeBlock;
          return;
        }

        if (inCodeBlock) return;

        // Check 1: Headers missing space
        // Matches #Header but not # Header or #
        if (/^#{1,6}[^ \n]/.test(line)) {
          newErrors.push({
            line: lineNum,
            message: '标题缺少空格 (应为 "# 标题")'
          });
        }

        // Check 2: Unordered Lists missing space
        // Matches -Item but not - Item. Ignores --- (hr) or **bold**
        // Regex: Start with *, -, or + followed by a character that is NOT space, *, -, or +
        if (/^[\*\-\+](?![ \*\-\+])/.test(line)) {
           newErrors.push({
              line: lineNum,
              message: '列表缺少空格 (应为 "- 项目")'
           });
        }
        
        // Check 3: Ordered Lists missing space
        if (/^\d+\.[^ \n]/.test(line)) {
            newErrors.push({
                line: lineNum,
                message: '有序列表缺少空格 (应为 "1. 项目")'
             });
        }
      });

      if (inCodeBlock) {
        newErrors.push({
          line: lines.length,
          message: '检测到未闭合的代码块'
        });
      }

      setErrors(newErrors);
    };

    const timer = setTimeout(validate, 300); // Debounce validation
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="h-full flex flex-col bg-slate-50 relative">
      <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-100 border-b border-slate-200 flex justify-between items-center">
        <span>Markdown 编辑区</span>
        {errors.length > 0 && (
            <span className="text-amber-600 flex items-center gap-1 text-[10px] animate-pulse">
                <AlertTriangle className="w-3 h-3" />
                检测到 {errors.length} 个格式问题
            </span>
        )}
      </div>
      
      <div className="relative flex-1 w-full bg-white overflow-hidden">
        {/* Container for scrolling */}
        <div className="absolute inset-0 overflow-y-auto custom-scrollbar">
            <EditorComponent
                value={value}
                onValueChange={onChange}
                highlight={highlight}
                padding={24}
                className="prism-editor min-h-full"
                textareaClassName="focus:outline-none"
                style={{
                    fontFamily: '"Fira Code", "Menlo", "Consolas", monospace',
                    fontSize: 14,
                    lineHeight: '1.6',
                    backgroundColor: 'white',
                    minHeight: '100%',
                }}
            />
        </div>
        
        {/* Error List Popover */}
        {showErrors && errors.length > 0 && (
            <div className="absolute bottom-4 left-4 right-4 bg-white border border-amber-200 rounded-lg shadow-xl z-20 max-h-48 overflow-y-auto animate-in slide-in-from-bottom-2">
                <div className="sticky top-0 bg-amber-50 px-3 py-2 border-b border-amber-100 flex justify-between items-center">
                    <span className="text-xs font-semibold text-amber-800 flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        格式建议
                    </span>
                    <button onClick={() => setShowErrors(false)} className="text-amber-600 hover:text-amber-800">
                        <ChevronDown className="w-4 h-4" />
                    </button>
                </div>
                <ul className="divide-y divide-slate-100">
                    {errors.map((err, i) => (
                        <li key={i} className="px-3 py-2 text-xs hover:bg-slate-50 flex gap-2 transition-colors">
                            <span className="font-mono text-slate-400 shrink-0 min-w-[2rem]">L{err.line}</span>
                            <span className="text-slate-700">{err.message}</span>
                        </li>
                    ))}
                </ul>
            </div>
        )}
      </div>

      <div className="border-t border-slate-200 bg-slate-50 p-2 flex justify-between items-center z-10">
        {/* Validation Status Button */}
        <button 
            onClick={() => setShowErrors(!showErrors)}
            disabled={errors.length === 0}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                errors.length === 0 
                ? 'text-emerald-600 bg-emerald-50 cursor-default border border-emerald-100' 
                : 'text-amber-600 bg-amber-50 hover:bg-amber-100 cursor-pointer border border-amber-200'
            }`}
        >
            {errors.length === 0 ? (
                <>
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>格式正确</span>
                </>
            ) : (
                <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{errors.length} 个问题</span>
                    {showErrors ? <ChevronDown className="w-3 h-3 ml-1"/> : <ChevronUp className="w-3 h-3 ml-1"/>}
                </>
            )}
        </button>

        <button
          onClick={() => {
            if (window.confirm('确定要清空所有内容吗？此操作无法撤销。')) {
              onChange('');
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors"
          title="清空编辑器"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>清除内容</span>
        </button>
      </div>
    </div>
  );
};