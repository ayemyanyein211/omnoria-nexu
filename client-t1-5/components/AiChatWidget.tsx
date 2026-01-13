
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Bot, Loader2 } from 'lucide-react';
import { useData } from '../services/dataContext';
import { AiService } from '../services/aiService';

export const AiChatWidget: React.FC = () => {
  const { data, services, packages } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: `Hello! I'm Nexus AI. How can I help you with your international journey today?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    // Prepare Context
    const systemContext = `You are Nexus AI, a helpful and professional assistant for ${data.companyName}. 
    Your goal is to assist students and travelers with international services.
    
    Company Info:
    Name: ${data.companyName}
    Tagline: ${data.tagline}
    Contact Email: ${data.contact.email}
    Contact Phone: ${data.contact.phone.join(', ')}
    
    Our Services:
    ${services.map(s => `- ${s.name} (${s.price}): ${s.description}`).join('\n')}
    
    Our Packages:
    ${packages.map(p => `- ${p.title} (${p.price}): ${p.features.join(', ')}`).join('\n')}
    
    Key Policies:
    - We provide consultation and support, we do NOT issue visas or scholarships directly.
    - Decisions are made by authorities/universities.
    
    Keep answers concise, friendly, and helpful. Use emojis sparingly. If asked about prices, refer to the provided list.`;

    // Convert local history to API format
    const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
    }));

    const responseText = await AiService.chat(userMessage, history, systemContext);
    
    setMessages(prev => [...prev, { role: 'model', text: responseText || "I didn't quite catch that." }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden mb-4 animate-slideUp">
          {/* Header */}
          <div className="bg-gradient-to-r from-brand-brown to-brand-red p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-full">
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="font-bold text-sm">Nexus AI Assistant</h3>
                <p className="text-xs text-stone-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Online
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-stone-50 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'model' && (
                    <div className="w-8 h-8 rounded-full bg-brand-brown text-white flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                        <Bot size={14} />
                    </div>
                )}
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-brand-red text-white rounded-br-none' 
                    : 'bg-white text-stone-700 border border-stone-100 rounded-bl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                 <div className="w-8 h-8 rounded-full bg-brand-brown text-white flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                    <Bot size={14} />
                 </div>
                 <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-stone-100 shadow-sm">
                    <Loader2 size={16} className="animate-spin text-stone-400"/>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-stone-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about visas, packages..."
              className="flex-1 p-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent transition-all"
            />
            <button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="bg-brand-brown text-white p-2 rounded-lg hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center justify-center w-14 h-14 bg-brand-red text-white rounded-full shadow-lg hover:bg-red-700 transition-all hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-red-200"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={28} className="group-hover:animate-pulse" />}
      </button>
    </div>
  );
};
