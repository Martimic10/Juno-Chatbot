"use client";

import React from "react";
import { createClient } from "@/lib/supabase-browser";
import type { User } from "@supabase/supabase-js";
import { LogIn, LogOut, X, Settings, Globe, HelpCircle, Sparkles, ChevronRight } from "lucide-react";

interface AuthButtonProps {
  onShowPricing?: () => void;
}

export default function AuthButton({ onShowPricing }: AuthButtonProps) {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [showSignInModal, setShowSignInModal] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSignUp, setIsSignUp] = React.useState(false);
  const [authLoading, setAuthLoading] = React.useState(false);
  const [authError, setAuthError] = React.useState('');
  const supabase = createClient();

  React.useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setShowSignInModal(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        
        if (error) {
          setAuthError(error.message);
        } else {
          setAuthError('Success! Now sign in with your credentials.');
          setIsSignUp(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) {
          setAuthError(error.message);
        }
      }
    } catch (err) {
      const error = err as Error;
      setAuthError(error.message || 'An error occurred');
    }
    
    setAuthLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setShowDropdown(false);
  };

  if (loading) {
    return (
      <div className="w-9 h-9 bg-gray-800 rounded-lg animate-pulse"></div>
    );
  }

  if (!user) {
    return (
      <>
        <button
          onClick={() => setShowSignInModal(true)}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <LogIn size={16} />
          Sign In
        </button>

        {showSignInModal && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-[#1a1a1a] rounded-2xl border border-gray-700 w-full max-w-md p-8 relative">
              <button
                onClick={() => {
                  setShowSignInModal(false);
                  setEmail('');
                  setPassword('');
                  setAuthError('');
                  setIsSignUp(false);
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">
                  {isSignUp ? 'Create an account' : 'Welcome back'}
                </h2>
                <p className="text-gray-400 text-sm">
                  {isSignUp ? 'Sign up with your email' : 'Sign in to your account'}
                </p>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[#2a2a2a] border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-[#2a2a2a] border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                    required
                    minLength={6}
                  />
                </div>

                {authError && (
                  <div className={`p-3 rounded-lg text-sm ${
                    authError.includes('Success') 
                      ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full px-4 py-3 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 disabled:from-gray-700 disabled:to-gray-700 text-white rounded-xl font-medium transition-all"
                >
                  {authLoading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Sign In')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setAuthError('');
                  }}
                  className="w-full text-center text-sm text-gray-400 hover:text-white transition-colors"
                >
                  {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                </button>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  const getInitials = (name: string | undefined) => {
    if (!name) return user.email?.charAt(0).toUpperCase() || 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-9 h-9 bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg flex items-center justify-center text-white transition-all"
      >
        <span className="text-sm font-semibold">{getInitials(user.email)}</span>
      </button>

      {showDropdown && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowDropdown(false)}
          ></div>

          <div className="absolute right-0 mt-2 w-72 bg-[#1a1a1a] border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50">
            {/* User Info Section */}
            <div className="p-4 border-b border-gray-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                  <span className="text-sm font-semibold">{getInitials(user.email)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-400 text-xs truncate">{user.email}</p>
                </div>
              </div>
              
              {/* Plan Badge */}
              <div className="flex items-center gap-2 px-3 py-2 bg-[#2a2a2a] rounded-lg">
                <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded flex items-center justify-center text-white flex-shrink-0">
                  <span className="text-xs font-bold">{getInitials(user.email)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">Personal</p>
                  <p className="text-gray-400 text-xs">Free plan</p>
                </div>
                <div className="w-5 h-5 rounded-full border-2 border-orange-500 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-2">
              <button 
                className="w-full flex items-center justify-between px-4 py-2.5 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Settings size={18} />
                  <span className="text-sm">Settings</span>
                </div>
                <span className="text-gray-500 text-xs">⌘,</span>
              </button>

              <button 
                className="w-full flex items-center justify-between px-4 py-2.5 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Globe size={18} />
                  <span className="text-sm">Language</span>
                </div>
                <ChevronRight size={16} className="text-gray-500" />
              </button>

              <button 
                className="w-full flex items-center justify-between px-4 py-2.5 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle size={18} />
                  <span className="text-sm">Get help</span>
                </div>
              </button>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-800"></div>

            {/* Upgrade Section */}
            <div className="py-2">
              <button 
                onClick={() => {
                  if (onShowPricing) {
                    onShowPricing();
                  }
                  setShowDropdown(false);
                }}
                className="w-full flex items-center justify-between px-4 py-2.5 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Sparkles size={18} className="text-orange-500" />
                  <span className="text-sm font-medium">Upgrade plan</span>
                </div>
              </button>

              <button 
                className="w-full flex items-center justify-between px-4 py-2.5 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm">Learn more</span>
                </div>
                <ChevronRight size={16} className="text-gray-500" />
              </button>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-800"></div>

            {/* Log out */}
            <div className="p-2">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <LogOut size={18} />
                <span className="text-sm">Log out</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}