'use client';

import React, { useState } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Search,
  ArrowRight,
  Ban,
  Shield,
  RotateCcw,
  Languages,
  Phone,
  Loader2,
} from 'lucide-react';
import type {
  CallShieldEntry,
  LanguageCode,
  MrakshakStats,
  ThreatFeedAlert,
} from '@/lib/types';

/* ─── 1. CALL & PHONE SHIELD TAB ─────────────────────────────────────────── */

interface CallShieldTabProps {
  calls: CallShieldEntry[];
  isAnalyzing: boolean;
  onToggleBlockCall: (id: string) => void;
  onInspectNumber: (phoneText: string) => Promise<void>;
}

export function CallShieldTab({
  calls,
  isAnalyzing,
  onToggleBlockCall,
  onInspectNumber,
}: CallShieldTabProps) {
  const [phoneInput, setPhoneInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;
    await onInspectNumber(
      `Check caller safety & scam indicators for phone number: ${phoneInput.trim()}`
    );
  };

  return (
    <div className="flex flex-col w-full space-y-4 pb-6">
      <div className="rounded-[28px] bg-[#e1e0ff] p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white text-[#4648d4] flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[17px] font-bold text-[#101a3a]">
              Call &amp; Caller Shield
            </h2>
            <p className="text-[12px] text-[#47464b]">
              Check unknown IVR or WhatsApp callers before calling back
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center bg-white rounded-full px-3.5 py-1.5 gap-2 shadow-xs"
        >
          <Search className="w-4 h-4 text-[#77767b] shrink-0" />
          <input
            type="text"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="Enter number e.g. +91 98402 12349"
            className="bg-transparent text-[13px] text-[#1d1b18] placeholder:text-[#77767b] focus:outline-none w-full py-1.5"
          />
          <button
            type="submit"
            disabled={isAnalyzing || !phoneInput.trim()}
            aria-label="Inspect phone number"
            className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center shrink-0 disabled:opacity-40"
          >
            {isAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-[28px] p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-bold text-[#1d1b18]">
            Recent Call Checks (Dummy)
          </h3>
          <span className="text-[11px] text-[#6b6965] tabular-nums">
            {calls.filter((c) => c.blocked).length} blocked
          </span>
        </div>

        <div className="space-y-2.5">
          {calls.map((call) => {
            const isDanger = call.riskLevel === 'High Risk';
            const isCaution = call.riskLevel === 'Caution';
            return (
              <div
                key={call.id}
                className="rounded-2xl bg-[#f8f3ed] p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-bold text-[#1d1b18] truncate">
                        {call.callerLabel}
                      </span>
                    </div>
                    <p className="text-[12px] font-mono tabular-nums text-[#47464b]">
                      {call.phoneNumber} · {call.timestamp}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 tabular-nums ${
                      isDanger
                        ? 'bg-[#ffdad6] text-[#93000a]'
                        : isCaution
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {isDanger ? (
                      <ShieldAlert className="w-3 h-3" />
                    ) : isCaution ? (
                      <AlertTriangle className="w-3 h-3" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    {call.riskLevel} · {String(call.riskScore).padStart(2, '0')}
                  </span>
                </div>

                <p className="text-[12.5px] text-[#47464b] leading-snug">
                  {call.summary}
                </p>

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onToggleBlockCall(call.id)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-colors ${
                      call.blocked
                        ? 'bg-black text-white'
                        : 'bg-white text-[#1d1b18] hover:bg-[#ece7e2]'
                    }`}
                  >
                    <Ban className="w-3 h-3" />
                    <span>{call.blocked ? 'Blocked' : 'Block Caller'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onInspectNumber(
                        `${call.callerLabel} (${call.phoneNumber}): ${call.summary}`
                      )
                    }
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white text-[#47464b] hover:text-[#1d1b18] text-[11px] font-semibold transition-colors"
                  >
                    AI Report
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── 2. THREAT FEED & ALERTS TAB ────────────────────────────────────────── */

interface ThreatFeedTabProps {
  alerts: ThreatFeedAlert[];
  onAnalyzeAlert: (alert: ThreatFeedAlert) => void;
}

export function ThreatFeedTab({ alerts, onAnalyzeAlert }: ThreatFeedTabProps) {
  return (
    <div className="flex flex-col w-full space-y-4 pb-6">
      <div className="rounded-[28px] bg-[#CCD5FF] p-4 shadow-sm">
        <h2 className="text-[18px] font-bold text-[#101438]">
          India Scam Awareness Feed
        </h2>
        <p className="text-[12.5px] text-[#373F7A] mt-0.5">
          Common patterns reported across SMS, UPI, and courier impersonation.
          Tap any advisory to inspect a sample forensic report.
        </p>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <button
            key={alert.id}
            type="button"
            onClick={() => onAnalyzeAlert(alert)}
            className="w-full text-left bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(24,24,27,0.03)] hover:shadow-md active:scale-[0.99] transition-all space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-medium text-[#6b6965]">
                  {alert.regionTag} · {alert.reportedCount}
                </p>
                <h3 className="text-[15px] font-bold text-[#1d1b18] mt-0.5">
                  {alert.title}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FCD8D7] text-[#D32F2F] text-[11px] font-bold shrink-0 tabular-nums">
                {alert.riskLevel} · {alert.riskScore}
              </span>
            </div>

            <p className="text-[13px] text-[#47464b] leading-relaxed">
              {alert.summary}
            </p>

            <div className="flex items-center justify-between pt-1 text-[12px] font-semibold text-[#4648d4]">
              <span>Run Stage 2 Threat Analysis on Sample</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>

      <p className="text-center text-[11px] text-[#6b6965] px-2">
        AI-assisted awareness tool — not guaranteed fraud detection.
      </p>
    </div>
  );
}

/* ─── 3. PROFILE & SECURITY SETTINGS TAB ─────────────────────────────────── */

interface ProfileTabProps {
  stats: MrakshakStats;
  preferredLanguage: LanguageCode;
  autoTriageEnabled: boolean;
  onChangePreferredLanguage: (lang: LanguageCode) => void;
  onToggleAutoTriage: () => void;
  onResetDemoData: () => void;
}

export function ProfileSecurityTab({
  stats,
  preferredLanguage,
  autoTriageEnabled,
  onChangePreferredLanguage,
  onToggleAutoTriage,
  onResetDemoData,
}: ProfileTabProps) {
  return (
    <div className="flex flex-col w-full space-y-4 pb-6">
      {/* Identity Card */}
      <div className="bg-[#e1e0ff] rounded-[28px] p-5 flex items-center gap-3.5 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center shrink-0">
          <Shield className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <h2 className="text-[17px] font-bold text-[#101a3a]">
            Mrakshak Safety Companion
          </h2>
          <p className="text-[12px] text-[#3c4568]">
            LocalStorage Persistence Active · Dummy Demo Profile
          </p>
        </div>
      </div>

      {/* Persisted Scan Counters */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-3xl p-4 shadow-xs">
          <p className="text-[12px] text-[#6b6965] font-medium">Total Scans</p>
          <p className="text-[26px] font-bold text-[#1d1b18] tabular-nums mt-0.5">
            {stats.totalScans}
          </p>
          <p className="text-[11px] text-[#47464b] mt-1 tabular-nums">
            {stats.stage1Triages} Stage 1 · {stats.stage2Analyses} Deep
          </p>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-xs">
          <p className="text-[12px] text-[#6b6965] font-medium">
            Quarantined
          </p>
          <p className="text-[26px] font-bold text-[#1d1b18] tabular-nums mt-0.5">
            {stats.threatsQuarantined}
          </p>
          <p className="text-[11px] text-[#47464b] mt-1">
            Held safely in Inbox
          </p>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold text-[#1d1b18]">
              Stage 1 Auto-Triage
            </h3>
            <p className="text-[12px] text-[#6b6965]">
              Scan incoming simulated SMS headlines automatically
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoTriageEnabled}
            onClick={onToggleAutoTriage}
            className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
              autoTriageEnabled ? 'bg-black' : 'bg-[#ded9d4]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                autoTriageEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="pt-3 border-t border-[#f2ede7] space-y-2.5">
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-[#4648d4]" />
            <h3 className="text-[15px] font-bold text-[#1d1b18]">
              Default Report Language
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['English', 'Kannada', 'Hindi'] as LanguageCode[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChangePreferredLanguage(lang)}
                className={`min-h-[40px] rounded-full text-[12px] font-semibold transition-all ${
                  preferredLanguage === lang
                    ? 'bg-black text-white'
                    : 'bg-[#f8f3ed] text-[#47464b] hover:bg-[#ece7e2]'
                }`}
              >
                {lang === 'Kannada'
                  ? 'ಕನ್ನಡ'
                  : lang === 'Hindi'
                    ? 'हिन्दी'
                    : 'English'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Emergency Helplines */}
      <div className="bg-white rounded-3xl p-4 shadow-xs flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-bold text-[#1d1b18]">
            National Cyber Crime Helpline
          </h3>
          <p className="text-[12px] text-[#6b6965]">
            24x7 financial fraud reporting · Dial 1930
          </p>
        </div>
        <a
          href="tel:1930"
          className="min-h-[44px] px-4 rounded-full bg-[#FCD8D7] text-[#D32F2F] text-[13px] font-bold flex items-center gap-1.5 shrink-0"
        >
          <Phone className="w-4 h-4" />
          <span>1930</span>
        </a>
      </div>

      {/* Reset Demo Data */}
      <button
        type="button"
        onClick={onResetDemoData}
        className="w-full min-h-[48px] rounded-full bg-[#f2ede7] hover:bg-[#ece7e2] text-[#1d1b18] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Reset Dummy Inbox &amp; Scan Counts</span>
      </button>

      <p className="text-center text-[11px] text-[#6b6965] px-2">
        AI-assisted awareness tool — not guaranteed fraud detection.
      </p>
    </div>
  );
}
