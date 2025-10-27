"use client";

import React from "react";
import Link from "next/link";
import { Plus, BookOpen, ChevronDown, PanelLeftClose, ArrowLeftRight, ChevronRight, Star, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  onChatSelect?: (chatId: string) => void;
  onNewChat?: () => void;
  currentChatId?: string | null;
};

type Chat = {
  id: string;
  title: string;
  model: string;
  created_at: string;
  updated_at: string;
  is_starred?: boolean;
};

type ContextMenu = {
  chatId: string;
  x: number;
  y: number;
} | null;

export default function Sidebar({ open, onClose, onChatSelect, onNewChat, currentChatId }: SidebarProps) {
  const [recentOpen, setRecentOpen] = React.useState(true);
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [recentChats, setRecentChats] = React.useState<Chat[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [contextMenu, setContextMenu] = React.useState<ContextMenu>(null);
  const supabase = createClient();

  const loadChats = React.useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      setRecentChats([]);
      setIsLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(15);

    if (error) {
      console.error('Error loading chats:', error);
    } else if (data) {
      setRecentChats(data);
    }
    
    setIsLoading(false);
  }, [supabase]);

  // Load user's chats
  React.useEffect(() => {
    loadChats();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      loadChats();
    });

    // Listen for new chat events
    const handleChatCreated = () => {
      loadChats();
    };
    
    window.addEventListener('chatCreated', handleChatCreated);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('chatCreated', handleChatCreated);
    };
  }, [loadChats, supabase.auth]);

  // Close context menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    if (contextMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [contextMenu]);

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    }
  };

  const handleChatClick = (chatId: string) => {
    if (onChatSelect) {
      onChatSelect(chatId);
    }
    // Close sidebar on mobile after selection
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const handleContextMenu = (e: React.MouseEvent, chatId: string) => {
    e.preventDefault();
    setContextMenu({
      chatId,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleStarChat = async (chatId: string) => {
    const chat = recentChats.find(c => c.id === chatId);
    if (!chat) return;

    const { error } = await supabase
      .from('chats')
      .update({ is_starred: !chat.is_starred })
      .eq('id', chatId);

    if (error) {
      console.error('Error starring chat:', error);
    } else {
      // Update local state
      setRecentChats(prev => 
        prev.map(c => c.id === chatId ? { ...c, is_starred: !c.is_starred } : c)
      );
    }
    setContextMenu(null);
  };

  const handleDeleteChat = async (chatId: string) => {
    if (!confirm('Are you sure you want to delete this chat?')) {
      setContextMenu(null);
      return;
    }

    // Delete messages first (foreign key constraint)
    const { error: messagesError } = await supabase
      .from('messages')
      .delete()
      .eq('chat_id', chatId);

    if (messagesError) {
      console.error('Error deleting messages:', messagesError);
      setContextMenu(null);
      return;
    }

    // Then delete the chat
    const { error: chatError } = await supabase
      .from('chats')
      .delete()
      .eq('id', chatId);

    if (chatError) {
      console.error('Error deleting chat:', chatError);
    } else {
      // Update local state
      setRecentChats(prev => prev.filter(c => c.id !== chatId));
      
      // If deleted chat was current, trigger new chat
      if (currentChatId === chatId && onNewChat) {
        onNewChat();
      }
    }
    setContextMenu(null);
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed bg-[#2a2a2a] border border-gray-700 rounded-lg shadow-2xl py-1 z-[60] min-w-[180px]"
          style={{
            left: `${contextMenu.x}px`,
            top: `${contextMenu.y}px`,
          }}
        >
          <button
            onClick={() => handleStarChat(contextMenu.chatId)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:bg-gray-800 transition-colors text-left"
          >
            <Star 
              size={16} 
              className={recentChats.find(c => c.id === contextMenu.chatId)?.is_starred ? 'fill-orange-500 text-orange-500' : ''}
            />
            <span className="text-sm">
              {recentChats.find(c => c.id === contextMenu.chatId)?.is_starred ? 'Unstar' : 'Star'}
            </span>
          </button>
          <button
            onClick={() => handleDeleteChat(contextMenu.chatId)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-red-400 hover:bg-gray-800 transition-colors text-left"
          >
            <Trash2 size={16} />
            <span className="text-sm">Delete</span>
          </button>
        </div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative z-50 h-full bg-[#1a1a1a] border-r border-gray-800 transform transition-all duration-300 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'w-16' : 'w-60'}`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4">
            {!isCollapsed ? (
              <>
                <Link href="/" onClick={handleNewChat} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
                    <img src="/Juno.png" alt="Juno" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-white font-semibold text-lg">Juno</span>
                </Link>
                <button
                  onClick={() => setIsCollapsed(true)}
                  className="p-1 text-gray-400 hover:text-white transition-colors"
                  aria-label="Collapse sidebar"
                >
                  <PanelLeftClose size={20} />
                </button>
              </>
            ) : (
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto cursor-pointer hover:opacity-80 transition-opacity overflow-hidden"
                title="Expand sidebar"
                onClick={() => setIsCollapsed(false)}
              >
                <img src="/Juno.png" alt="Juno" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-3">
            {!isCollapsed ? (
              <>
                <button 
                  onClick={handleNewChat}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:bg-gray-800 rounded-lg mb-2 transition-colors"
                >
                  <Plus size={18} className="text-orange-500" />
                  <span className="text-sm">New chat</span>
                  <span className="ml-auto text-xs text-gray-500">Ctrl + N</span>
                </button>

                <Link href="/library" className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:bg-gray-800 rounded-lg mb-2 transition-colors">
                  <BookOpen size={18} />
                  <span className="text-sm">Library</span>
                </Link>

                <Link href="/compare" className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-300 hover:bg-gray-800 rounded-lg mb-4 transition-colors">
                  <ArrowLeftRight size={18} />
                  <span className="text-sm">Compare Models</span>
                </Link>

                {/* Recent chats */}
                <div>
                  <button
                    onClick={() => setRecentOpen(!recentOpen)}
                    className="w-full flex items-center justify-between px-3 py-2 text-gray-400 hover:text-gray-300 transition-colors"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide">Recent chats</span>
                    <ChevronDown size={16} className={`transform transition-transform ${recentOpen ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {recentOpen && (
                    <div className="mt-1 space-y-1">
                      {isLoading ? (
                        <div className="px-3 py-2 text-sm text-gray-500">Loading...</div>
                      ) : recentChats.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500">No chats yet</div>
                      ) : (
                        recentChats.map((chat) => (
                          <button
                            key={chat.id}
                            onClick={() => handleChatClick(chat.id)}
                            onContextMenu={(e) => handleContextMenu(e, chat.id)}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-800 rounded-lg transition-colors truncate flex items-center gap-2 ${
                              currentChatId === chat.id ? 'bg-gray-800 text-orange-400' : 'text-gray-400 hover:text-gray-300'
                            }`}
                          >
                            {chat.is_starred && (
                              <Star size={14} className="fill-orange-500 text-orange-500 flex-shrink-0" />
                            )}
                            <span className="truncate">{chat.title}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => setIsCollapsed(false)}
                  className="w-full flex items-center justify-center p-2.5 text-gray-300 hover:bg-gray-800 rounded-lg mb-2 transition-colors"
                  title="New chat"
                >
                  <Plus size={18} className="text-orange-500" />
                </button>

                <button
                  onClick={() => setIsCollapsed(false)}
                  className="w-full flex items-center justify-center p-2.5 text-gray-300 hover:bg-gray-800 rounded-lg mb-2 transition-colors"
                  title="Library"
                >
                  <BookOpen size={18} />
                </button>

                <button
                  onClick={() => setIsCollapsed(false)}
                  className="w-full flex items-center justify-center p-2.5 text-gray-300 hover:bg-gray-800 rounded-lg mb-4 transition-colors"
                  title="Compare Models"
                >
                  <ArrowLeftRight size={18} />
                </button>

                <button 
                  onClick={() => setIsCollapsed(false)}
                  className="w-full flex items-center justify-center p-2.5 text-gray-400 hover:bg-gray-800 rounded-lg transition-colors"
                  title="Recent chats"
                >
                  <ChevronDown size={16} />
                </button>
              </>
            )}
          </div>

          {/* Arrow pointing to chat when collapsed */}
          {isCollapsed && (
            <div className="border-t border-gray-800 p-3 flex justify-center">
              <button 
                onClick={() => setIsCollapsed(false)}
                className="w-full flex items-center justify-center p-2.5 text-orange-500 hover:bg-gray-800 rounded-lg transition-colors animate-pulse"
                title="Expand sidebar"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
