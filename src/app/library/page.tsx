"use client";

import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "@/components/Sidebar";
import AuthButton from "@/components/AuthButton";
import PricingModal from "@/components/PricingModal";
import { Menu, Plus, Search, Clock, Star, Trash2, FolderOpen } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

type Chat = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  model: string;
  is_starred: boolean;
};

export default function LibraryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'starred'>('all');
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const loadChats = useCallback(async () => {
    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      setChats([]);
      setIsLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error loading chats:', error);
    } else if (data) {
      setChats(data);
    }
    
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const toggleStar = async (chatId: string, currentStarred: boolean) => {
    const { error } = await supabase
      .from('chats')
      .update({ is_starred: !currentStarred })
      .eq('id', chatId);

    if (error) {
      console.error('Error updating star status:', error);
    } else {
      // Update local state
      setChats(prevChats =>
        prevChats.map(chat =>
          chat.id === chatId ? { ...chat, is_starred: !currentStarred } : chat
        )
      );
    }
  };

  const deleteChat = async (chatId: string) => {
    if (!confirm('Are you sure you want to delete this conversation?')) return;

    const { error } = await supabase
      .from('chats')
      .delete()
      .eq('id', chatId);

    if (error) {
      console.error('Error deleting chat:', error);
    } else {
      setChats(prevChats => prevChats.filter(chat => chat.id !== chatId));
    }
  };

  const openChat = (chatId: string) => {
    router.push(`/?chat=${chatId}`);
  };

  const filteredChats = chats
    .filter(chat => activeTab === 'all' || chat.is_starred)
    .filter(chat => 
      chat.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex h-screen bg-[#0f0f0f]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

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
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-5xl mx-auto">
            {/* Title */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Library</h1>
              <p className="text-gray-400">Access your saved conversations and starred chats</p>
            </div>

            {/* Search Bar */}
            <div className="mb-6">
              <div className="flex items-center gap-2 bg-[#2a2a2a] rounded-xl px-4 py-3 border border-gray-700 focus-within:border-orange-500 transition-colors">
                <Search size={20} className="text-gray-500" />
                <input
                  type="text"
                  placeholder="Search your conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-white flex-1 focus:outline-none placeholder-gray-500"
                />
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-gray-800">
              <button
                onClick={() => setActiveTab('all')}
                className={`pb-3 px-1 text-sm font-medium transition-colors relative ${
                  activeTab === 'all' 
                    ? 'text-white' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                All Chats ({chats.length})
                {activeTab === 'all' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab('starred')}
                className={`pb-3 px-1 text-sm font-medium transition-colors relative ${
                  activeTab === 'starred' 
                    ? 'text-white' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Starred ({chats.filter(c => c.is_starred).length})
                {activeTab === 'starred' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500"></div>
                )}
              </button>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="text-center py-16">
                <div className="text-gray-400">Loading conversations...</div>
              </div>
            ) : filteredChats.length > 0 ? (
              <div className="space-y-3">
                {filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div 
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => openChat(chat.id)}
                      >
                        <h3 className="text-white font-medium mb-2 truncate group-hover:text-orange-400 transition-colors">
                          {chat.title}
                        </h3>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock size={14} />
                            <span>{formatDate(chat.updated_at)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <FolderOpen size={14} />
                            <span>{chat.model}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStar(chat.id, chat.is_starred);
                          }}
                          className={`p-2 rounded-lg transition-colors ${
                            chat.is_starred
                              ? 'text-orange-500 hover:bg-gray-800'
                              : 'text-gray-500 hover:text-orange-500 hover:bg-gray-800'
                          }`}
                          title={chat.is_starred ? "Remove from starred" : "Add to starred"}
                        >
                          <Star size={18} fill={chat.is_starred ? "currentColor" : "none"} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteChat(chat.id);
                          }}
                          className="p-2 text-gray-500 hover:text-red-500 hover:bg-gray-800 rounded-lg transition-colors"
                          title="Delete chat"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FolderOpen size={32} className="text-gray-600" />
                </div>
                <h3 className="text-gray-400 text-lg mb-2">No conversations found</h3>
                <p className="text-gray-600 text-sm">
                  {searchQuery 
                    ? 'Try a different search term' 
                    : activeTab === 'starred'
                    ? 'Star some conversations to see them here'
                    : 'Start a new chat to see it here'}
                </p>
              </div>
            )}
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