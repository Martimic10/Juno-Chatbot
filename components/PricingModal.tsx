"use client";

import React, { useState } from 'react';
import { X, Check, Zap, Sparkles } from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PricingModal({ isOpen, onClose }: PricingModalProps) {
  const [selectedTab, setSelectedTab] = useState<'individual' | 'team'>('individual');

  if (!isOpen) return null;

  const freePlanFeatures = [
    'Access to GPT-4o Mini',
    'Access to Gemini 1.5 Flash',
    'Standard response times',
    'Basic chat history',
    'Community support'
  ];

  const proPlanFeatures = [
    'Everything in Free, plus:',
    'Access to Claude 3 Opus',
    'Access to Grok (xAI)',
    'Priority response times',
    'Unlimited chat history',
    'Compare models side-by-side',
    'Priority support',
    'Early access to new features'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[100] p-4">
      <div className="bg-[#1a1a1a] rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-[#1a1a1a] border-b border-gray-800 p-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Plans that grow with you</h1>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Tabs */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-[#2a2a2a] rounded-lg p-1">
              <button
                onClick={() => setSelectedTab('individual')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedTab === 'individual'
                    ? 'bg-[#0f0f0f] text-white'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Individual
              </button>
              <button
                onClick={() => setSelectedTab('team')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedTab === 'team'
                    ? 'bg-[#0f0f0f] text-white'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Team & Enterprise
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="bg-[#2a2a2a] border border-gray-700 rounded-2xl p-6">
              <div className="mb-6">
                <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center mb-4">
                  <Zap size={24} className="text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Free</h3>
                <p className="text-gray-400 text-sm mb-4">Get started with AI</p>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">$0</span>
                  <span className="text-gray-400 text-sm ml-2">/ month</span>
                </div>

                <button className="w-full px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                  Current Plan
                </button>
              </div>

              <div className="space-y-3">
                {freePlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Check size={18} className="text-gray-400 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pro Plan */}
            <div className="bg-[#2a2a2a] border-2 border-orange-500 rounded-2xl p-6 relative">
              {/* Popular Badge */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <div className="px-4 py-1 bg-gradient-to-r from-orange-600 to-orange-700 rounded-full text-white text-xs font-semibold">
                  MOST POPULAR
                </div>
              </div>

              <div className="mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center mb-4">
                  <Sparkles size={24} className="text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
                <p className="text-orange-400 text-sm mb-4">Unlock premium AI models</p>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">$10</span>
                  <span className="text-gray-400 text-sm ml-2">/ month billed monthly</span>
                </div>

                <button className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white rounded-lg font-medium transition-all shadow-lg shadow-orange-500/20">
                  Upgrade to Pro
                </button>
              </div>

              <div className="space-y-3">
                {proPlanFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Check size={18} className="text-orange-500 flex-shrink-0 mt-0.5" />
                    <span className={`text-sm ${
                      feature === 'Everything in Free, plus:' 
                        ? 'text-gray-400 font-medium' 
                        : 'text-gray-300'
                    }`}>
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-center mt-8">
            <p className="text-gray-500 text-xs">
              *Prices shown do not include applicable tax. Cancel anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}