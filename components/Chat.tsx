"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Plus, Lightbulb, Code, FileText, Image as ImageIcon, Copy, ThumbsUp, ThumbsDown, Share2, RotateCcw, ChevronDown, Check, Lock, Zap, Sparkles, X } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';

type ChatProps = {
  selectedModel: string;
  chatId?: string | null;
  onChatCreated?: (chatId: string) => void;
  onShowPricing?: () => void;
};

type Message = {
  id?: string;
  role: string;
  content: string;
  created_at?: string;
};

const models = {
  free: [
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', icon: Zap },
    { id: 'llama-3.1-8b', name: 'Llama 3.1 8B', icon: Zap },
    { id: 'qwen2-7b', name: 'Qwen2 7B', icon: Sparkles },
  ],
  pro: [
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', icon: Sparkles },
    { id: 'claude-3-opus', name: 'Claude 3 Opus', icon: Sparkles },
    { id: 'grok', name: 'Grok (xAI)', icon: Zap },
    { id: 'deepseek-r1', name: 'Deepseek R1', icon: Sparkles },
    { id: 'command-r', name: 'Command R', icon: Zap },
  ]
};

function ModelSelector({ currentModel, onModelChange, onShowPricing }: { currentModel: string; onModelChange: (model: string) => void; onShowPricing?: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const dropdownHeight = 500;
      const spaceBelow = window.innerHeight - buttonRect.bottom;
      
      setOpenUpwards(spaceBelow < dropdownHeight);
    }
  }, [isOpen]);

  const getSelectedModelName = () => {
    const allModels = [...models.free, ...models.pro];
    return allModels.find(m => m.id === currentModel)?.name || 'Select model';
  };

  const handleModelSelect = (modelId: string, isPro: boolean) => {
    if (isPro) {
      if (onShowPricing) {
        onShowPricing();
      }
      return;
    }
    onModelChange(modelId);
    setIsOpen(false);
  };
  
  const isModelSelected = (modelId: string) => currentModel === modelId;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-[#2a2a2a] hover:bg-gray-800 border border-gray-700 rounded-lg text-gray-300 text-sm transition-colors"
      >
        <span>{getSelectedModelName()}</span>
        <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className={`absolute right-0 w-64 bg-[#1a1a1a] border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50 ${
          openUpwards ? 'bottom-full mb-2' : 'top-full mt-2'
        }`}>
          <div className="p-3 border-b border-gray-800">
            <input
              type="text"
              placeholder="Search models..."
              className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>

          <div className="py-2">
            <div className="px-3 py-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Free Models</p>
            </div>
            {models.free.map((model) => {
              const Icon = model.icon;
              const isSelected = isModelSelected(model.id);
              
              return (
                <button
                  key={model.id}
                  onClick={() => handleModelSelect(model.id, false)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors ${
                    isSelected ? 'bg-orange-500/10' : 'hover:bg-gray-800'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    {Icon && <Icon size={16} className="text-orange-500" />}
                    <span className={`text-sm ${isSelected ? 'text-white font-medium' : 'text-gray-300'}`}>
                      {model.name}
                    </span>
                  </div>
                  {isSelected && <Check size={16} className="text-orange-500" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-800"></div>

          <div className="py-2">
            <div className="px-3 py-2 flex items-center gap-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pro Models</p>
              <div className="px-2 py-0.5 bg-gradient-to-r from-orange-600 to-orange-700 rounded text-xs font-semibold text-white">
                PRO
              </div>
            </div>
            {models.pro.map((model) => {
              const Icon = model.icon;
              
              return (
                <button
                  key={model.id}
                  onClick={() => handleModelSelect(model.id, true)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-800 transition-colors group"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {Icon && <Icon size={16} className="text-gray-500 group-hover:text-orange-500 transition-colors" />}
                    <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                      {model.name}
                    </span>
                  </div>
                  <Lock size={14} className="text-gray-600" />
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-gray-800 bg-gradient-to-br from-orange-500/5 to-orange-600/5">
            <button 
              onClick={() => {
                if (onShowPricing) {
                  onShowPricing();
                }
                setIsOpen(false);
              }}
              className="w-full px-4 py-2.5 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white text-sm font-medium rounded-lg transition-all"
            >
              Upgrade to Pro
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Chat({ selectedModel, chatId, onChatCreated, onShowPricing }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentModel, setCurrentModel] = useState(selectedModel);
  const [currentChatId, setCurrentChatId] = useState<string | null>(chatId || null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<Array<{file: File, preview: string}>>([]);
  const supabase = createClient();

  const loadChatMessages = React.useCallback(async (chatIdToLoad: string) => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chatIdToLoad)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading messages:', error);
      setMessages([]);
    } else if (data) {
      setMessages(data);
    }
    setIsLoading(false);
  }, [supabase]);

  // Handle chat ID changes (when clicking on sidebar chats)
  useEffect(() => {
    if (chatId && chatId !== currentChatId) {
      setCurrentChatId(chatId);
      loadChatMessages(chatId);
    } else if (chatId === null && currentChatId !== null) {
      // New chat triggered
      setCurrentChatId(null);
      setMessages([]);
    }
  }, [chatId, currentChatId, loadChatMessages]);

  useEffect(() => {
    setCurrentModel(selectedModel);
  }, [selectedModel]);

  const createNewChat = async (firstMessage: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error('User not authenticated');
      return null;
    }

    const title = firstMessage.length > 60 
      ? firstMessage.substring(0, 60) + '...' 
      : firstMessage;

    const { data: chat, error } = await supabase
      .from('chats')
      .insert({
        user_id: user.id,
        title: title,
        model: currentModel,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating chat:', error);
      return null;
    }

    return chat;
  };

  const saveMessage = async (chatId: string | null, role: string, content: string) => {
    if (!chatId) return;
    
    const { error } = await supabase
      .from('messages')
      .insert({
        chat_id: chatId,
        role: role,
        content: content,
      });

    if (error) {
      console.error('Error saving message:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && uploadedImages.length === 0) return;

    const userMessage = input.trim();
    setInput('');
    
    // Clear uploaded images after sending
    setUploadedImages([]);

    // Add user message immediately to UI
    const newUserMessage: Message = { role: 'user', content: userMessage };
    setMessages(prev => [...prev, newUserMessage]);

    // Set loading immediately AFTER adding the user message
    setIsLoading(true);

    let activeChatId = currentChatId;
    if (!activeChatId) {
      const newChat = await createNewChat(userMessage);
      if (!newChat) {
        setInput(userMessage);
        setMessages([]);
        setIsLoading(false);
        return;
      }
      activeChatId = newChat.id;
      setCurrentChatId(activeChatId);
      if (onChatCreated) {
        onChatCreated(activeChatId);
      }
    }

    await saveMessage(activeChatId, 'user', userMessage);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, newUserMessage].map(m => ({
            role: m.role,
            content: m.content
          })),
          model: currentModel
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      const aiResponse = data.content;
      const aiMessage: Message = { role: 'assistant', content: aiResponse };
      
      setMessages(prev => [...prev, aiMessage]);
      await saveMessage(activeChatId, 'assistant', aiResponse);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setUploadedImages(prev => [...prev, {
              file,
              preview: event.target!.result as string
            }]);
          }
        };
        reader.readAsDataURL(file);
      } else {
        console.log('Non-image file selected:', file.name);
      }
    });
    
    e.target.value = '';
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const quickActions = [
    { icon: Lightbulb, label: 'Run deep research', prompt: 'Help me conduct deep research on ' },
    { icon: Code, label: 'Help me code', prompt: 'Help me write code for ' },
    { icon: FileText, label: 'Outline slides', prompt: 'Create an outline for slides about ' },
    { icon: ImageIcon, label: 'Create image or video', prompt: 'Help me create an image or video about ' }
  ];

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    console.log('Copied to clipboard');
  };

  const handleThumbsUp = (messageIndex: number) => {
    console.log('Thumbs up for message:', messageIndex);
  };

  const handleThumbsDown = (messageIndex: number) => {
    console.log('Thumbs down for message:', messageIndex);
  };

  const handleShare = (content: string) => {
    const shareText = `Check out this response from Juno:\n\n${content}`;
    navigator.clipboard.writeText(shareText);
    console.log('Shared content copied to clipboard');
  };

  const handleRegenerate = async () => {
    if (messages.length < 2) return;
    
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUserMessage) return;

    setMessages(prev => prev.slice(0, -1));
    setIsLoading(true);

    try {
      const conversationHistory = messages.slice(0, -1);
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...conversationHistory, { role: lastUserMessage.role, content: lastUserMessage.content }].map(m => ({
            role: m.role,
            content: m.content
          })),
          model: currentModel
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to regenerate response');
      }

      const data = await response.json();
      const aiResponse = data.content;
      const aiMessage: Message = { role: 'assistant', content: aiResponse };
      
      setMessages(prev => [...prev, aiMessage]);
      await saveMessage(currentChatId, 'assistant', aiResponse);
    } catch (error) {
      console.error('Error regenerating response:', error);
      const errorMessage: Message = { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error while regenerating. Please try again.' 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 && !isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="max-w-3xl mx-auto w-full">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold text-white mb-2">Hey there!</h1>
                <p className="text-2xl text-gray-400">What is on your mind today?</p>
              </div>

              <div className="max-w-3xl mx-auto">
                <div className="bg-[#2a2a2a] rounded-2xl border border-gray-700 focus-within:border-orange-500 transition-colors">
                  {uploadedImages.length > 0 && (
                    <div className="flex flex-wrap gap-2 px-5 pt-4">
                      {uploadedImages.map((img, index) => (
                        <div key={index} className="relative group">
                          <img 
                            src={img.preview} 
                            alt={`Upload ${index + 1}`}
                            className="w-20 h-20 object-cover rounded-lg border border-gray-600"
                          />
                          <button
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={12} className="text-white" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Ask Juno something..."
                    className="w-full bg-transparent text-white placeholder-gray-500 px-5 pt-5 pb-3 resize-none focus:outline-none text-base"
                    rows={3}
                  />
                  
                  <div className="flex items-center justify-between px-5 pb-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        id="file-upload-main"
                        className="hidden"
                        accept="image/*,.pdf,.doc,.docx,.txt"
                        multiple
                        onChange={handleFileUpload}
                      />
                      <label
                        htmlFor="file-upload-main"
                        className="flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-gray-300 text-sm transition-colors cursor-pointer"
                      >
                        <Plus size={18} />
                      </label>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <ModelSelector 
                        currentModel={currentModel} 
                        onModelChange={setCurrentModel}
                        onShowPricing={onShowPricing}
                      />
                      <button
                        onClick={handleSend}
                        disabled={(!input.trim() && uploadedImages.length === 0) || isLoading}
                        className="w-9 h-9 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
                      >
                        {isLoading ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Send size={18} className="text-white" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4 justify-center">
                  {quickActions.map((action, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickAction(action.prompt)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-[#2a2a2a] hover:bg-gray-800 border border-gray-700 rounded-xl text-gray-300 text-sm transition-colors"
                    >
                      <action.icon size={16} />
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-8 py-4">
            {messages.map((msg, i) => (
              <div key={i} className="space-y-4">
                {msg.role === 'user' ? (
                  <div className="flex justify-end">
                    <div className="bg-[#2a2a2a] text-white px-5 py-3 rounded-2xl max-w-3xl">
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-gray-200 leading-relaxed prose prose-invert max-w-none">
                      <ReactMarkdown
                        rehypePlugins={[rehypeRaw]}
                        components={{
                          h1: ({...props}) => <h1 className="text-2xl font-bold mb-4 mt-6" {...props} />,
                          h2: ({...props}) => <h2 className="text-xl font-bold mb-3 mt-5" {...props} />,
                          h3: ({...props}) => <h3 className="text-lg font-bold mb-2 mt-4" {...props} />,
                          p: ({...props}) => <p className="mb-4" {...props} />,
                          ul: ({...props}) => <ul className="list-disc list-outside ml-6 mb-4 space-y-2" {...props} />,
                          ol: ({...props}) => <ol className="list-decimal list-outside ml-6 mb-4 space-y-2" {...props} />,
                          li: ({...props}) => <li className="ml-1" {...props} />,
                          strong: ({...props}) => <strong className="font-bold text-white" {...props} />,
                          em: ({...props}) => <em className="italic" {...props} />,
                          code: ({inline, ...props}: any) => 
                            inline ? (
                              <code className="bg-gray-800 text-orange-400 px-1.5 py-0.5 rounded text-sm" {...props} />
                            ) : (
                              <code className="block bg-gray-800 text-gray-200 p-4 rounded-lg mb-4 overflow-x-auto" {...props} />
                            ),
                          pre: ({...props}) => <pre className="bg-gray-800 rounded-lg mb-4 overflow-x-auto" {...props} />,
                          blockquote: ({...props}) => <blockquote className="border-l-4 border-orange-500 pl-4 italic my-4" {...props} />,
                          a: ({...props}) => <a className="text-orange-400 hover:text-orange-300 underline" {...props} />,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleCopy(msg.content)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors" 
                        title="Copy"
                      >
                        <Copy size={16} />
                      </button>
                      <button 
                        onClick={() => handleThumbsUp(i)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors" 
                        title="Good response"
                      >
                        <ThumbsUp size={16} />
                      </button>
                      <button 
                        onClick={() => handleThumbsDown(i)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors" 
                        title="Bad response"
                      >
                        <ThumbsDown size={16} />
                      </button>
                      <button 
                        onClick={() => handleShare(msg.content)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors" 
                        title="Share"
                      >
                        <Share2 size={16} />
                      </button>
                      <button 
                        onClick={handleRegenerate}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors" 
                        title="Regenerate"
                      >
                        <RotateCcw size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* Thinking animation - shows when loading and there are messages */}
            {isLoading && (
              <div className="flex items-center gap-3 py-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
                <span className="text-sm text-gray-400">Thinking...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {messages.length > 0 && (
        <div className="flex-shrink-0 border-t border-gray-800 p-4 bg-[#0f0f0f]">
          <div className="max-w-4xl mx-auto">
            <div className="bg-[#2a2a2a] rounded-2xl border border-gray-700 focus-within:border-orange-500 transition-colors">
              {uploadedImages.length > 0 && (
                <div className="flex flex-wrap gap-2 px-5 pt-4">
                  {uploadedImages.map((img, index) => (
                    <div key={index} className="relative group">
                      <img 
                        src={img.preview} 
                        alt={`Upload ${index + 1}`}
                        className="w-20 h-20 object-cover rounded-lg border border-gray-600"
                      />
                      <button
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} className="text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask a follow-up question"
                className="w-full bg-transparent text-white placeholder-gray-500 px-5 pt-4 pb-3 resize-none focus:outline-none text-base"
                rows={2}
              />
              
              <div className="flex items-center justify-between px-5 pb-3">
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="file-upload-bottom"
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx,.txt"
                    multiple
                    onChange={handleFileUpload}
                  />
                  <label
                    htmlFor="file-upload-bottom"
                    className="flex items-center gap-2 px-3 py-1.5 text-gray-400 hover:text-gray-300 text-sm transition-colors cursor-pointer"
                  >
                    <Plus size={18} />
                  </label>
                </div>
                
                <div className="flex items-center gap-3">
                  <ModelSelector 
                    currentModel={currentModel} 
                    onModelChange={setCurrentModel}
                    onShowPricing={onShowPricing}
                  />
                  <button
                    onClick={handleSend}
                    disabled={(!input.trim() && uploadedImages.length === 0) || isLoading}
                    className="w-9 h-9 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
                  >
                    {isLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Send size={18} className="text-white" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}