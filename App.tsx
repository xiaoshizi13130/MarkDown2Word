import React, { useState, useCallback } from 'react';
import saveAs from 'file-saver';
import { Toolbar } from './components/Toolbar';
import { Editor } from './components/Editor';
import { Preview } from './components/Preview';
import { markdownToDocx } from './services/docx';
import { polishContent, generateContinuation } from './services/gemini';
import { SAMPLE_MARKDOWN } from './constants';

const App: React.FC = () => {
  const [markdown, setMarkdown] = useState<string>(SAMPLE_MARKDOWN);
  const [isProcessing, setIsProcessing] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleExport = useCallback(async () => {
    try {
      showNotification('正在生成文档...', 'success');
      const blob = await markdownToDocx(markdown);
      saveAs(blob, 'document.docx');
      showNotification('下载已开始！', 'success');
    } catch (error) {
      console.error(error);
      showNotification('生成 DOCX 失败。', 'error');
    }
  }, [markdown]);

  const handlePolish = useCallback(async () => {
    if (!markdown.trim()) return;
    
    setIsProcessing(true);
    try {
      const polished = await polishContent(markdown);
      setMarkdown(polished);
      showNotification('AI 润色完成！', 'success');
    } catch (error) {
      console.error(error);
      showNotification('连接 Gemini AI 失败。', 'error');
    } finally {
      setIsProcessing(false);
    }
  }, [markdown]);

  const handleGenerate = useCallback(async () => {
     if (!markdown.trim()) return;

     setIsProcessing(true);
     try {
         const continued = await generateContinuation(markdown);
         setMarkdown(prev => prev + '\n\n' + continued);
         showNotification('续写成功！', 'success');
     } catch (error) {
         console.error(error);
         showNotification('生成文本失败。', 'error');
     } finally {
         setIsProcessing(false);
     }
  }, [markdown]);

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-sans">
      <Toolbar 
        onExport={handleExport} 
        onPolish={handlePolish} 
        onGenerate={handleGenerate}
        isProcessing={isProcessing} 
      />

      <main className="flex-1 flex overflow-hidden">
        {/* Split View */}
        <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-200 h-full max-w-[1920px] mx-auto w-full shadow-2xl rounded-t-lg bg-white mt-1 mb-0 md:mx-4 overflow-hidden">
          
          {/* Editor Side */}
          <section className="w-full md:w-1/2 h-1/2 md:h-full flex flex-col">
            <Editor value={markdown} onChange={setMarkdown} />
          </section>

          {/* Preview Side */}
          <section className="w-full md:w-1/2 h-1/2 md:h-full flex flex-col bg-white">
            <Preview markdown={markdown} />
          </section>
        </div>
      </main>

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed bottom-6 right-6 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium animate-fade-in-up transition-all z-50 ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
};

export default App;