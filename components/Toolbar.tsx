import React from 'react';
import { FileText, Download, Sparkles, Wand2, RefreshCw } from 'lucide-react';

interface ToolbarProps {
  onExport: () => void;
  onPolish: () => void;
  onGenerate: () => void;
  isProcessing: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onExport, onPolish, onGenerate, isProcessing }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10 shrink-0">
      <div className="flex items-center gap-2">
        <div className="bg-primary/10 p-2 rounded-lg">
          <FileText className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">MarkDoc AI Studio</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-6 w-px bg-slate-200 mx-2" />
        
        <button
          onClick={onGenerate}
          disabled={isProcessing}
          className="group flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-50"
        >
          <Wand2 className={`w-4 h-4 ${isProcessing ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'}`} />
          <span>智能续写</span>
        </button>

        <button
          onClick={onPolish}
          disabled={isProcessing}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50"
        >
            {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin"/> : <Sparkles className="w-4 h-4" />}
          <span>AI 润色</span>
        </button>

        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-blue-700 rounded-lg shadow-sm hover:shadow transition-all active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span>导出 Word</span>
        </button>
      </div>
    </header>
  );
};