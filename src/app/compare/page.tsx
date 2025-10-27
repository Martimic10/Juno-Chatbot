"use client";

import React from "react";
import Sidebar from "@/components/Sidebar";
import AuthButton from "@/components/AuthButton";
import PricingModal from "@/components/PricingModal";
import { Menu, Plus, Send, ChevronDown, Search, Lock, Zap, Sparkles } from "lucide-react";

type Model = {
  id: string;
  name: string;
  isPro: boolean;
  icon?: any;
};

export default function ComparePage() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [leftModel, setLeftModel] = React.useState('gpt-4o-mini');
  const [rightModel, setRightModel] = React.useState('llama-3.1-8b');
  const [responses, setResponses] = React.useState<{left: string, right: string} | null>(null);
  const [isLeftDropdownOpen, setIsLeftDropdownOpen] = React.useState(false);
  const [isRightDropdownOpen, setIsRightDropdownOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showPricingModal, setShowPricingModal] = React.useState(false);
  const [currentChatId, setCurrentChatId] = React.useState<string | null>(null);

  const isFreeUser = true;

  const models: Model[] = [
    { id: "gpt-4o-mini", name: "GPT-4o Mini", isPro: false, icon: Zap },
    { id: "llama-3.1-8b", name: "Llama 3.1 8B", isPro: false, icon: Zap },
    { id: "qwen2-7b", name: "Qwen2 7B", isPro: false, icon: Sparkles },
    { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash", isPro: true, icon: Sparkles },
    { id: "claude-3-opus", name: "Claude 3 Opus", isPro: true, icon: Sparkles },
    { id: "grok", name: "Grok (xAI)", isPro: true, icon: Zap },
    { id: "deepseek-r1", name: "Deepseek R1", isPro: true, icon: Sparkles },
    { id: "command-r", name: "Command R", isPro: true, icon: Zap },
  ];

  const filteredModels = models.filter(model => 
    model.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const freeModels = filteredModels.filter(m => !m.isPro);
  const proModels = filteredModels.filter(m => m.isPro);

  const handleSend = () => {
    if (input.trim()) {
      setResponses({
        left: `Response from ${models.find(m => m.id === leftModel)?.name}: This is a simulated response to your query. In a real implementation, this would contain the actual AI-generated content based on the model's capabilities.`,
        right: `Response from ${models.find(m => m.id === rightModel)?.name}: This is a simulated response showing how different models might answer the same question with varying perspectives and approaches.`
      });
    }
  };

  const handleModelSelect = (modelId: string, isPro: boolean, side: 'left' | 'right') => {
    if (isPro && isFreeUser) {
      setShowPricingModal(true);
      return;
    }
    
    if (side === 'left') {
      setLeftModel(modelId);
      setIsLeftDropdownOpen(false);
    } else {
      setRightModel(modelId);
      setIsRightDropdownOpen(false);
    }
    setSearchQuery('');
  };

  const handleNewChat = () => {
    setCurrentChatId(null);
  };

  const ModelDropdown = ({ 
    isOpen, 
    setIsOpen, 
    currentModel, 
    side 
  }: { 
    isOpen: boolean; 
    setIsOpen: (val: boolean) => void; 
    currentModel: string;
    side: 'left' | 'right';
  }) => (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-[#2a2a2a] hover:bg-gray-700 text-white rounded-lg transition-colors border border-gray-700 w-full justify-between"
      >
        <span className="text-sm font-medium">
          {models.find(m => m.id === currentModel)?.name}
        </span>
        <ChevronDown size={16} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-[#1a1a1a] border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="p-3 border-b border-gray-800">
            <div className="flex items-center gap-2 bg-[#2a2a2a] rounded-lg px-3 py-2 border border-gray-700">
              <Search size={16} className="text-gray-500" />
              <input
                type="text"
                placeholder="Search models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-white text-sm focus:outline-none flex-1 placeholder-gray-500"
              />
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {freeModels.length > 0 && (
              <div className="py-2">
                <div className="px-3 py-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Free Models
                  </p>
                </div>
                {freeModels.map((model) => {
                  const Icon = model.icon;
                  const isSelected = currentModel === model.id;
                  
                  return (
                    <button
                      key={model.id}
                      onClick={() => handleModelSelect(model.id, model.isPro, side)}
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
                    </button>
                  );
                })}
              </div>
            )}

            {proModels.length > 0 && (
              <>
                <div className="border-t border-gray-800"></div>
                <div className="py-2">
                  <div className="px-3 py-2 flex items-center gap-2">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Pro Models
                    </p>
                    <div className="px-2 py-0.5 bg-gradient-to-r from-orange-600 to-orange-700 rounded text-xs font-semibold text-white">
                      PRO
                    </div>
                  </div>
                  {proModels.map((model) => {
                    const Icon = model.icon;
                    
                    return (
                      <button
                        key={model.id}
                        onClick={() => handleModelSelect(model.id, model.isPro, side)}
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
              </>
            )}
          </div>

          {isFreeUser && proModels.length > 0 && (
            <div className="p-3 border-t border-gray-800 bg-gradient-to-br from-orange-500/5 to-orange-600/5">
              <button 
                onClick={() => {
                  setShowPricingModal(true);
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2.5 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white text-sm font-medium rounded-lg transition-all"
              >
                Upgrade to Pro
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0f0f0f]">
      <Sidebar 
        open={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        onChatSelect={setCurrentChatId}
        onNewChat={handleNewChat}
        currentChatId={currentChatId}
      />

      <div className="flex flex-col flex-1 relative">
        {/* Header */}
        <header className="flex items-center justify-end px-4 py-3 bg-[#0f0f0f] border-b border-gray-800">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden absolute left-4 p-2 text-gray-400 hover:text-white transition-colors"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowPricingModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-2"
            >
              <Plus size={16} />
              Upgrade
            </button>
            <AuthButton onShowPricing={() => setShowPricingModal(true)} />
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Model Selectors */}
          <div className="grid grid-cols-2 gap-4 p-4 border-b border-gray-800">
            <ModelDropdown 
              isOpen={isLeftDropdownOpen}
              setIsOpen={setIsLeftDropdownOpen}
              currentModel={leftModel}
              side="left"
            />
            <ModelDropdown 
              isOpen={isRightDropdownOpen}
              setIsOpen={setIsRightDropdownOpen}
              currentModel={rightModel}
              side="right"
            />
          </div>

          {/* Responses Area */}
          <div className="flex-1 overflow-y-auto">
            {responses ? (
              <div className="grid grid-cols-2 gap-px bg-gray-800 h-full">
                {/* Left Response */}
                <div className="bg-[#0f0f0f] p-6 overflow-y-auto">
                  <div className="max-w-2xl">
                    <div className="mb-3 flex items-center gap-2 text-orange-500">
                      <span className="text-sm font-medium">
                        {models.find(m => m.id === leftModel)?.name}
                      </span>
                    </div>
                    <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                      {responses.left}
                    </p>
                  </div>
                </div>

                {/* Right Response */}
                <div className="bg-[#0f0f0f] p-6 overflow-y-auto">
                  <div className="max-w-2xl">
                    <div className="mb-3 flex items-center gap-2 text-orange-500">
                      <span className="text-sm font-medium">
                        {models.find(m => m.id === rightModel)?.name}
                      </span>
                    </div>
                    <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                      {responses.right}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md">
                  <h2 className="text-2xl font-bold text-white mb-2">Compare AI Models</h2>
                  <p className="text-gray-400 mb-6">
                    See how different models respond to the same prompt side-by-side
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-800 p-4 bg-[#0f0f0f]">
            <div className="max-w-4xl mx-auto">
              <div className="bg-[#2a2a2a] rounded-2xl border border-gray-700 focus-within:border-orange-500 transition-colors">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Enter a prompt to compare models..."
                  className="w-full bg-transparent text-white placeholder-gray-500 px-5 pt-4 pb-3 resize-none focus:outline-none text-base"
                  rows={2}
                />
                
                <div className="flex items-center justify-end px-5 pb-3">
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="w-9 h-9 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
                  >
                    <Send size={18} className="text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Modal */}
      <PricingModal 
        isOpen={showPricingModal} 
        onClose={() => setShowPricingModal(false)} 
      />
    </div>
  );
}