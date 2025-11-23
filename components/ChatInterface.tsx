import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Image as ImageIcon } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendMessageStream } from '../services/gemini';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  visible: boolean;
  initialMessage?: string;
  initialImage?: string;
  onMessageConsumed?: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ visible, initialMessage, initialImage, onMessageConsumed }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: '吾乃紫微斗数大师。关于你的命运、事业或情感，尽管发问。', timestamp: Date.now() }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (manualText?: string, manualImage?: string) => {
    const textToSend = typeof manualText === 'string' ? manualText : inputText;
    const imageToSend = manualImage !== undefined ? manualImage : selectedImage;

    // Allow sending if there is text OR an image
    if ((!textToSend.trim() && !imageToSend) || isTyping) return;

    const userMsg: ChatMessage = { 
      role: 'user', 
      text: textToSend, 
      image: imageToSend,
      timestamp: Date.now() 
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setSelectedImage(undefined); // Clear image after sending
    if (fileInputRef.current) fileInputRef.current.value = '';
    
    setIsTyping(true);

    // Create placeholder for AI response
    const aiMsgId = Date.now() + 1;
    setMessages(prev => [...prev, { role: 'model', text: '', timestamp: aiMsgId }]);

    let fullResponse = "";
    
    await sendMessageStream(textToSend || "请分析这张图片。", imageToSend, (chunk) => {
        fullResponse += chunk;
        setMessages(prev => prev.map(msg => 
            msg.timestamp === aiMsgId ? { ...msg, text: fullResponse } : msg
        ));
        scrollToBottom();
    });

    setIsTyping(false);
  };

  // Effect to handle message passed from outside (e.g., ResultView input)
  useEffect(() => {
    if ((initialMessage && initialMessage.trim()) || initialImage) {
      if (!isOpen) setIsOpen(true);
      handleSend(initialMessage, initialImage);
      if (onMessageConsumed) onMessageConsumed();
    }
  }, [initialMessage, initialImage, onMessageConsumed]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!visible) return null;

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 ${isOpen ? 'bg-gray-700 rotate-90' : 'bg-mystic-accent hover:bg-purple-500'}`}
      >
        {isOpen ? <X className="w-6 h-6 text-white" /> : <MessageSquare className="w-6 h-6 text-white" />}
      </button>

      {/* Chat Window */}
      <div className={`fixed bottom-24 right-6 w-80 md:w-96 h-[500px] bg-mystic-900/95 backdrop-blur-xl border border-mystic-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right z-40 ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
        
        {/* Header */}
        <div className="p-4 bg-mystic-800 border-b border-mystic-700 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-mystic-gold to-mystic-accent flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-white text-sm">紫微大师</h3>
            <p className="text-xs text-mystic-gold/80 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
              在线
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                msg.role === 'user' 
                  ? 'bg-mystic-accent text-white rounded-br-none' 
                  : 'bg-mystic-700 text-gray-200 rounded-bl-none'
              }`}>
                {msg.image && (
                  <div className="mb-2 rounded-lg overflow-hidden border border-white/20">
                    <img src={msg.image} alt="Uploaded content" className="w-full max-h-48 object-cover" />
                  </div>
                )}
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-mystic-700 bg-mystic-800 flex flex-col gap-2">
          {selectedImage && (
            <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-mystic-600 group">
              <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
              <button 
                onClick={() => { setSelectedImage(undefined); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                className="absolute top-0.5 right-0.5 bg-black/60 rounded-full p-0.5 text-white hover:bg-red-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          <div className="relative flex items-center gap-2">
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileSelect}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              title="上传图片"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            
            <div className="relative flex-1">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="询问关于你的运势..."
                className="w-full bg-mystic-900 rounded-full pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-mystic-accent border border-mystic-700"
              />
              <button 
                onClick={() => handleSend()}
                disabled={isTyping || (!inputText.trim() && !selectedImage)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-mystic-accent/20 text-mystic-accent hover:bg-mystic-accent hover:text-white transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChatInterface;