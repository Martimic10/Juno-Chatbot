"use client";

import React, { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Chat from "@/components/Chat";
import AuthButton from "@/components/AuthButton";
import PricingModal from "@/components/PricingModal";
import { Menu, Plus } from "lucide-react";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedModel] = useState('gpt-4o-mini');
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [showPricingModal, setShowPricingModal] = useState(false);

  const handleNewChat = () => {
    setCurrentChatId(null);
  };

  const handleChatCreated = (chatId: string) => {
    setCurrentChatId(chatId);
    // Trigger event for sidebar to refresh
    const event = new Event('chatCreated');
    window.dispatchEvent(event);
  };

  const handleChatSelect = (chatId: string) => {
    setCurrentChatId(chatId);
  };

  return (
    <div className="flex h-screen bg-[#0f0f0f]">
      <Sidebar 
        open={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        onChatSelect={handleChatSelect}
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

        {/* Chat Component */}
        <Chat 
          selectedModel={selectedModel}
          chatId={currentChatId}
          onChatCreated={handleChatCreated}
          onShowPricing={() => setShowPricingModal(true)}
        />
      </div>

      {/* Pricing Modal */}
      <PricingModal 
        isOpen={showPricingModal} 
        onClose={() => setShowPricingModal(false)} 
      />
    </div>
  );
}
