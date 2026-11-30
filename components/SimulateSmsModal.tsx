'use client';

import React, { useState } from 'react';
import { X, MessageSquarePlus, Send, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SMS_SIMULATION_PRESETS, type SmsSimulationPreset } from '@/lib/seed-data';

interface SimulateSmsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSimulate: (sender: string, text: string) => void;
}

export default function SimulateSmsModal({
  isOpen,
  onClose,
  onSimulate,
}: SimulateSmsModalProps) {
  const [customSender, setCustomSender] = useState('');
  const [customText, setCustomText] = useState('');

  const handlePresetClick = (preset: SmsSimulationPreset) => {
    onSimulate(preset.sender, preset.text);
    onClose();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    onSimulate(customSender.trim() || 'Unknown', customText.trim());
    setCustomSender('');
    setCustomText('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Simulate Incoming SMS"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[410px] bg-[#fef9f2] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-[#e6e2dc] max-h-[85vh] overflow-y-auto no-scrollbar z-10"
          >
            <div className="w-10 h-1 bg-[#ded9d4] rounded-full mx-auto mb-3 sm:hidden" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#e1e0ff] text-[#4648d4] flex items-center justify-center shrink-0">
                  <MessageSquarePlus className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1d1b18] leading-tight">
                    Simulate Incoming SMS
                  </h2>
                  <p className="text-[12px] text-[#6b6965]">
                    Triggers live Stage 1 Gemini headline triage
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] rounded-full bg-white flex items-center justify-center text-[#1d1b18] shadow-xs hover:bg-[#f2ede7] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 mb-5">
              <p className="text-[12px] font-semibold text-[#47464b] px-1">
                1-Click Indian Financial Samples
              </p>
              <div className="grid grid-cols-1 gap-2">
                {SMS_SIMULATION_PRESETS.map((preset) => {
                  const isSafe = preset.tagHint === 'Safe';
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetClick(preset)}
                      className="w-full text-left bg-white hover:bg-[#f8f3ed] active:scale-[0.99] transition-all rounded-2xl p-3.5 shadow-[0_2px_8px_rgba(24,24,27,0.03)] border border-[#ece7e2]/70 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-bold text-[#1d1b18]">
                            {preset.label}
                          </span>
                          <span className="text-[11px] font-medium text-[#6b6965]">
                            · {preset.sender}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#47464b] mt-0.5 line-clamp-2">
                          {preset.description}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${
                          isSafe
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-[#FCD8D7] text-[#D32F2F]'
                        }`}
                      >
                        {isSafe ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <ShieldAlert className="w-3 h-3" />
                        )}
                        {preset.tagHint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleCustomSubmit}
              className="bg-white rounded-2xl p-4 shadow-[0_2px_8px_rgba(24,24,27,0.03)] border border-[#ece7e2]/70 space-y-3"
            >
              <p className="text-[12px] font-semibold text-[#47464b]">
                Or Test Custom SMS
              </p>
              <input
                type="text"
                value={customSender}
                onChange={(e) => setCustomSender(e.target.value)}
                placeholder="Sender ID (e.g. +91 98110 22310 or VM-BANK)"
                className="w-full rounded-xl bg-[#f8f3ed] px-3.5 py-2.5 text-[13px] text-[#1d1b18] placeholder:text-[#77767b] focus:outline-2 focus:outline-[#4648d4]"
              />
              <textarea
                rows={3}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste any dummy SMS text, link, or UPI prompt to triage..."
                className="w-full rounded-xl bg-[#f8f3ed] px-3.5 py-2.5 text-[13px] text-[#1d1b18] placeholder:text-[#77767b] focus:outline-2 focus:outline-[#4648d4] resize-none"
              />
              <button
                type="submit"
                disabled={!customText.trim()}
                className="w-full min-h-[44px] rounded-full bg-black text-white text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-neutral-900 active:scale-[0.98] disabled:opacity-40 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Send & Run Stage 1 Scan</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
