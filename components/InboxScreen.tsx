'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  SlidersHorizontal,
  Shield,
  Info,
  Search,
  ArrowRight,
  Plus,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import AvatarChip from './AvatarChip';
import type { InboxMessage, RiskLevel } from '@/lib/types';

interface InboxScreenProps {
  messages: InboxMessage[];
  onOpenMessage: (msg: InboxMessage) => void;
  onQuarantine: (id: string) => void;
  onDismiss: (id: string) => void;
  onBlockSender: (id: string) => void;
  onOpenSimulateModal: () => void;
  onQuickCheckSender: (query: string) => void;
  onBackToScanner: () => void;
}

export default function InboxScreen({
  messages,
  onOpenMessage,
  onQuarantine,
  onDismiss,
  onBlockSender,
  onOpenSimulateModal,
  onQuickCheckSender,
  onBackToScanner,
}: InboxScreenProps) {
  const [filter, setFilter] = useState<'all' | 'flagged' | 'safe'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showShieldInfo, setShowShieldInfo] = useState(false);
  const [sortHighRiskFirst, setSortHighRiskFirst] = useState(true);

  const visibleMessages = useMemo(
    () => messages.filter((m) => !m.dismissed),
    [messages]
  );

  const flaggedCount = useMemo(
    () => visibleMessages.filter((m) => m.category === 'flagged').length,
    [visibleMessages]
  );

  const safeCount = useMemo(
    () => visibleMessages.filter((m) => m.category === 'safe').length,
    [visibleMessages]
  );

  const heldCount = useMemo(
    () =>
      messages.filter(
        (m) => m.quarantined || (m.category === 'flagged' && !m.dismissed)
      ).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = visibleMessages.filter((msg) => {
      if (filter !== 'all' && msg.category !== filter) return false;
      if (!q) return true;
      return (
        msg.sender.toLowerCase().includes(q) ||
        msg.preview.toLowerCase().includes(q) ||
        msg.fullText.toLowerCase().includes(q)
      );
    });

    if (sortHighRiskFirst) {
      return [...list].sort((a, b) => {
        if (a.triageStatus === 'scanning' && b.triageStatus !== 'scanning')
          return -1;
        if (b.triageStatus === 'scanning' && a.triageStatus !== 'scanning')
          return 1;
        return b.riskScore - a.riskScore;
      });
    }
    return list;
  }, [visibleMessages, filter, searchQuery, sortHighRiskFirst]);

  const getTagBadge = (msg: InboxMessage) => {
    if (msg.triageStatus === 'scanning') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e1e0ff] text-[#101a3a] text-[11px] font-medium shrink-0">
          <Loader2 className="w-3 h-3 animate-spin" />
          Scanning
        </span>
      );
    }
    if (msg.quarantined) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1b1b1e] text-white text-[11px] font-medium shrink-0">
          Quarantined
        </span>
      );
    }
    const level: RiskLevel = msg.riskLevel;
    if (level === 'High Risk') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ffdad6] text-[#93000a] text-[11px] font-semibold shrink-0">
          <ShieldAlert className="w-3 h-3" />
          High Risk
        </span>
      );
    }
    if (level === 'Caution') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-semibold shrink-0">
          <AlertTriangle className="w-3 h-3" />
          Caution
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-semibold shrink-0">
        <CheckCircle2 className="w-3 h-3" />
        Safe
      </span>
    );
  };

  return (
    <div className="flex flex-col w-full space-y-4 pb-6">
      {/* Navigation Subheader */}
      <div className="flex items-center justify-between pt-0.5 gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToScanner}
            aria-label="Go Back"
            className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#1d1b18] shadow-[0_2px_8px_rgba(24,24,27,0.04)] hover:bg-[#f2ede7] active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
          <span className="text-[20px] font-semibold text-[#1d1b18] tracking-tight">
            Inbox
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSimulateModal}
            className="min-h-[40px] px-3.5 py-2 rounded-full bg-black text-white text-[12px] font-semibold flex items-center gap-1.5 shadow-sm hover:bg-neutral-900 active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Simulate SMS</span>
          </button>
          <button
            type="button"
            onClick={() => setSortHighRiskFirst((prev) => !prev)}
            aria-label="Toggle risk sorting"
            title={
              sortHighRiskFirst
                ? 'Sorted by highest risk first'
                : 'Sorted by arrival order'
            }
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-[0_2px_8px_rgba(24,24,27,0.04)] active:scale-95 transition-all ${
              sortHighRiskFirst
                ? 'bg-[#e1e0ff] text-[#101a3a]'
                : 'bg-white text-[#1d1b18] hover:bg-[#f2ede7]'
            }`}
          >
            <SlidersHorizontal className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
        role="tablist"
        aria-label="Message filters"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          onClick={() => setFilter('all')}
          className={`min-h-[40px] px-4 py-2 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 tabular-nums ${
            filter === 'all'
              ? 'bg-black text-white shadow-sm'
              : 'bg-white text-[#47464b] hover:text-[#1d1b18] hover:bg-[#ece7e2] shadow-xs'
          }`}
        >
          All ({visibleMessages.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'flagged'}
          onClick={() => setFilter('flagged')}
          className={`min-h-[40px] px-4 py-2 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 tabular-nums ${
            filter === 'flagged'
              ? 'bg-black text-white shadow-sm'
              : 'bg-white text-[#47464b] hover:text-[#1d1b18] hover:bg-[#ece7e2] shadow-xs'
          }`}
        >
          Flagged ({flaggedCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'safe'}
          onClick={() => setFilter('safe')}
          className={`min-h-[40px] px-4 py-2 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 tabular-nums ${
            filter === 'safe'
              ? 'bg-black text-white shadow-sm'
              : 'bg-white text-[#47464b] hover:text-[#1d1b18] hover:bg-[#ece7e2] shadow-xs'
          }`}
        >
          Safe ({safeCount})
        </button>
      </div>

      {/* Scan Overview Compact Banner */}
      <div className="w-full bg-white rounded-2xl px-4 py-3 shadow-[0_2px_8px_rgba(24,24,27,0.03)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-[#dce1ff] flex items-center justify-center text-[#101a3a] shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <p className="text-[12px] font-semibold text-[#1d1b18] truncate">
              Auto-Shield Active{' '}
              <span className="font-normal text-[#47464b] tabular-nums">
                · {heldCount} {heldCount === 1 ? 'item' : 'items'} flagged
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowShieldInfo((v) => !v)}
            aria-label="Protection details"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#77767b] hover:text-[#1d1b18] transition-colors rounded-full"
          >
            <Info className="w-[18px] h-[18px]" />
          </button>
        </div>
        {showShieldInfo && (
          <p className="mt-2 pt-2 border-t border-[#f2ede7] text-[12px] text-[#47464b] leading-relaxed">
            Stage 1 triage inspects the Sender ID and opening line of incoming
            messages. Tap any message card below for full Stage 2 forensic
            breakdown and translations.
          </p>
        )}
      </div>

      {/* Messages List Stack */}
      <div className="flex flex-col gap-3">
        {filteredMessages.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 text-center space-y-2 shadow-[0_2px_10px_rgba(24,24,27,0.03)]">
            <p className="text-[14px] font-semibold text-[#1d1b18]">
              No matching messages
            </p>
            <p className="text-[12px] text-[#6b6965]">
              Simulate an incoming SMS or run an AI check on your search query.
            </p>
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => onQuickCheckSender(searchQuery.trim())}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black text-white text-[12px] font-semibold"
              >
                <span>Analyze &ldquo;{searchQuery.trim()}&rdquo;</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          filteredMessages.map((msg, idx) => {
            const isFeaturedCard =
              (msg.isFeatured || (idx === 0 && msg.category === 'flagged')) &&
              !msg.quarantined;

            return (
              <div
                key={msg.id}
                onClick={() => onOpenMessage(msg)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenMessage(msg);
                  }
                }}
                className={`relative overflow-hidden rounded-3xl p-4 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4648d4] ${
                  isFeaturedCard
                    ? 'bg-[#dce1ff] text-[#101a3a] shadow-[0_4px_18px_rgba(47,46,190,0.07)] hover:shadow-md'
                    : 'bg-white text-[#1d1b18] shadow-[0_2px_10px_rgba(24,24,27,0.03)] hover:shadow-md'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AvatarChip
                    src={msg.avatarUrl}
                    alt={msg.sender}
                    initials={msg.initials}
                    variant={
                      isFeaturedCard
                        ? 'featured'
                        : msg.riskLevel === 'High Risk'
                          ? 'danger'
                          : msg.riskLevel === 'Caution'
                            ? 'caution'
                            : 'default'
                    }
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <h2
                          className={`text-[16px] font-semibold truncate ${
                            isFeaturedCard
                              ? 'text-[#101a3a]'
                              : 'text-[#1d1b18]'
                          }`}
                        >
                          {msg.sender}
                        </h2>
                        <span
                          className={`text-[12px] whitespace-nowrap shrink-0 ${
                            isFeaturedCard
                              ? 'text-[#3c4568]'
                              : 'text-[#6b6965]'
                          }`}
                        >
                          {msg.timestamp}
                        </span>
                      </div>
                      {getTagBadge(msg)}
                    </div>

                    <p
                      className={`text-[13px] leading-relaxed line-clamp-2 ${
                        isFeaturedCard ? 'text-[#3c4568]' : 'text-[#47464b]'
                      }`}
                    >
                      {msg.preview}
                    </p>

                    {msg.triageReason && msg.triageStatus === 'done' && (
                      <p
                        className={`mt-1 text-[11px] font-medium truncate ${
                          isFeaturedCard ? 'text-[#2f2ebe]' : 'text-[#6b6965]'
                        }`}
                      >
                        {msg.triageReason}
                      </p>
                    )}

                    {/* Action buttons on flagged cards */}
                    {msg.category === 'flagged' && !msg.quarantined && (
                      <div
                        className="flex items-center gap-2 mt-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isFeaturedCard ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onQuarantine(msg.id)}
                              className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-black text-white text-[12px] font-semibold hover:opacity-95 active:scale-95 transition-all"
                            >
                              Quarantine
                            </button>
                            <button
                              type="button"
                              onClick={() => onDismiss(msg.id)}
                              className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/85 text-[#101a3a] text-[12px] font-semibold hover:bg-white transition-colors"
                            >
                              Dismiss
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onBlockSender(msg.id)}
                              className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#f2ede7] hover:bg-[#ece7e2] text-[#1d1b18] text-[11px] font-semibold transition-colors"
                            >
                              {msg.blocked ? 'Blocked' : 'Block'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenMessage(msg)}
                              className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#f8f3ed] hover:bg-[#ece7e2] text-[#47464b] hover:text-[#1d1b18] text-[11px] font-semibold transition-colors"
                            >
                              View Report
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Search / Quick Sender Check Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (searchQuery.trim()) {
            onQuickCheckSender(searchQuery.trim());
          }
        }}
        className="flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-[0_2px_10px_rgba(24,24,27,0.04)]"
      >
        <Search className="w-[18px] h-[18px] text-[#77767b] shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search messages or check a sender..."
          className="bg-transparent border-0 outline-none w-full text-[13px] text-[#1d1b18] placeholder:text-[#77767b]"
        />
        <button
          type="submit"
          aria-label="Check sender with AI"
          className="w-8 h-8 rounded-full bg-[#f2ede7] flex items-center justify-center text-[#47464b] hover:text-[#1d1b18] hover:bg-[#ece7e2] transition-colors shrink-0"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
