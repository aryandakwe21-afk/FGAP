
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import FeedbackButtons from '../components/FeedbackButtons';
import GroundingLinks from '../components/GroundingLinks';
import { startChatSession, sendChatMessage, speakText } from '../services/geminiService';
import { Chat } from '@google/genai';
import { useNotification } from '../components/NotificationSystem';

interface AIBusinessAdvisorProps {
  advisorVoice: any;
  organizationProfile: any | null;
  tools?: any[];
  showBackLink?: boolean;
}

const formatMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown; 
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-primary">$1</strong>');
  
  const blocks = html.split(/(?:\r?\n){2,}/); 
  let processedBlocks: string[] = [];
  blocks.forEach(block => {
    let currentBlock = block.trim();
    if (!currentBlock) return;
    if (currentBlock.startsWith('- ') || currentBlock.startsWith('* ')) {
      const listItems = currentBlock.split('\n').filter(line => line.startsWith('- ') || line.startsWith('* '));
      processedBlocks.push(`<ul class="list-disc ml-5 space-y-3 mb-4">${listItems.map(item => `
        <li class="text-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
          ${item.substring(2).trim()}
        </li>`).join('')}</ul>`);
    } else {
      processedBlocks.push(`<p class="mb-4 leading-relaxed text-text-secondary dark:text-dark-text-secondary font-medium">${currentBlock.replace(/\n/g, '<br/>')}</p>`);
    }
  });
  return processedBlocks.join('\n');
};

export default function AIBusinessAdvisor({ advisorVoice, organizationProfile, tools, showBackLink = true }: AIBusinessAdvisorProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isAITyping, setIsAITyping] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);

  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<AudioBufferSourceNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const { showNotification } = useNotification();

  const initialAdvisorMessage: any = {
    id: 'initial',
    role: 'model',
    content: "How can I help you sharpen your business strategy today?",
    timestamp: Date.now(),
    links: []
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-IN';

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
      };
      recognitionRef.current.onend = () => setIsRecording(false);
      recognitionRef.current.onerror = () => setIsRecording(false);
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (!recognitionRef.current) {
        showNotification("Speech recognition is not supported in this browser.", "error");
        return;
      }
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("STT error:", err);
      }
    }
  };

  const startNewChat = useCallback(() => {
    setIsLoading(true);
    const msgs = [initialAdvisorMessage];
    chatRef.current = startChatSession(msgs, organizationProfile, organizationProfile?.customPrompt, tools); 
    setMessages(msgs); 
    setInput('');
    setIsLoading(false);
  }, [organizationProfile, tools]);

  useEffect(() => {
    startNewChat();
    return () => audioRef.current?.stop();
  }, [startNewChat]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isAITyping]);

  const handleSubmit = useCallback(async (e?: React.FormEvent, customInput?: string) => {
    if (e) e.preventDefault();
    const finalInput = customInput || input;
    if (!finalInput.trim() || isLoading) return; 
    
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }

    audioRef.current?.stop(); setIsSpeaking(false);
    const userMsg = { id: Date.now() + '-u', role: 'user', content: finalInput, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setIsAITyping(true);
    const modelId = Date.now() + '-m';
    
    try {
      let fullText = '';
      if (chatRef.current) {
        for await (const chunk of sendChatMessage(chatRef.current, finalInput)) {
          if (chunk.text) {
            fullText += chunk.text;
            setIsAITyping(false);
            setMessages(prev => {
              const existing = prev.find(m => m.id === modelId);
              if (existing) return prev.map(m => m.id === modelId ? { ...m, content: fullText } : m);
              return [...prev, { id: modelId, role: 'model', content: fullText, isStreaming: true, timestamp: Date.now(), links: [] }];
            });
          }
          const chunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (chunks) {
            const links = chunks.filter((c: any) => c.web).map((c: any) => ({ uri: c.web.uri, title: c.web.title }));
            if (links.length > 0) {
              setMessages(prev => prev.map(m => m.id === modelId ? { ...m, links: [...(m.links || []), ...links] } : m));
            }
          }
        }
      }
      setMessages(prev => prev.map(m => m.id === modelId ? { ...m, isStreaming: false } : m));
    } catch (err: any) {
      showNotification(err.message, 'error');
    } finally {
      setIsLoading(false); setIsAITyping(false);
    }
  }, [input, isLoading, showNotification, isRecording]);

  const handleSpeak = useCallback(async (text: string) => {
    if (isSpeaking) { audioRef.current?.stop(); setIsSpeaking(false); return; }
    setIsSpeaking(true);
    try {
      const buffer = await speakText(text, advisorVoice);
      if (buffer) {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const src = ctx.createBufferSource();
        src.buffer = buffer; src.connect(ctx.destination);
        src.onended = () => setIsSpeaking(false);
        audioRef.current = src; src.start();
      } else setIsSpeaking(false);
    } catch (err) { setIsSpeaking(false); }
  }, [advisorVoice, isSpeaking]);

  return (
    <div className="flex flex-col space-y-6">
      {showBackLink && (
        <Link to="/" className="inline-flex items-center text-primary font-black hover:underline group w-fit">
          <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Dashboard
        </Link>
      )}

      <div className="flex flex-col h-[650px] bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800 transition-all duration-300">
        {/* Header */}
        <div className="px-6 py-4 bg-primary text-white flex justify-between items-center shadow-md">
          <div className="flex items-center space-x-3">
            <span className="text-xl">🏛️</span>
            <h3 className="font-bold uppercase tracking-widest text-sm">Strategy Advisor</h3>
          </div>
          <button onClick={startNewChat} className="text-xs font-black uppercase tracking-widest opacity-70 hover:opacity-100 transition-opacity">Reset Thread</button>
        </div>

        {/* Messages */}
        <div className="flex-grow overflow-y-auto p-5 space-y-6 bg-gray-50/50 dark:bg-dark-gray-900/10 custom-scrollbar">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
              <div className={`max-w-[80%] p-5 rounded-2xl shadow-sm ${
                m.role === 'user' 
                ? 'bg-primary-dark text-white rounded-tr-none border border-primary-dark shadow-md' 
                : 'bg-white border border-gray-100 text-text-primary dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary rounded-tl-none'
              }`}>
                {m.role === 'user' && (
                  <div className="text-[0.55rem] font-black uppercase tracking-widest mb-1 opacity-60">You</div>
                )}
                <div 
                  className={`text-sm leading-relaxed prose prose-sm dark:prose-invert ${m.role === 'user' ? 'font-semibold' : 'font-medium'}`} 
                  dangerouslySetInnerHTML={{ __html: formatMarkdownToHtml(m.content) }} 
                />
                {m.links?.length > 0 && <div className="mt-4 pt-4 border-t border-gray-50 dark:border-dark-gray-700"><GroundingLinks links={m.links} /></div>}
                {m.role === 'model' && !m.isStreaming && (
                  <div className="mt-4 pt-3 border-t border-gray-50 dark:border-dark-gray-700 flex items-center justify-between">
                    <button onClick={() => handleSpeak(m.content)} className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">
                      {isSpeaking ? '■ Stop' : '▶ Listen'}
                    </button>
                    <FeedbackButtons onFeedback={() => {}} initialFeedback={null} small />
                  </div>
                )}
              </div>
            </div>
          ))}
          {isAITyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 p-3 px-5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-400 animate-pulse dark:bg-dark-gray-800 dark:border-dark-gray-700 shadow-sm">
                Analyzing assumptions...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-gray-100 dark:bg-dark-card-bg dark:border-dark-gray-800 flex items-center space-x-3">
          <button 
            type="button" 
            onClick={toggleRecording} 
            className={`p-4 rounded-xl transition-all shadow-md active:scale-90 ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-dark-gray-800'}`}
            title="Record your voice"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
          </button>
          <input 
            type="text" 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder={isRecording ? "Listening to you..." : "Ask a strategic question..."} 
            className="flex-grow p-4 bg-white border-2 border-gray-200 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-bold dark:bg-dark-gray-800 dark:border-dark-gray-700 dark:text-dark-text-primary transition-all placeholder:text-gray-400 shadow-sm"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()} 
            className="p-4 bg-primary text-white rounded-xl shadow-lg active:scale-95 disabled:opacity-50 transition-all hover:bg-primary-dark"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 12h14" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
