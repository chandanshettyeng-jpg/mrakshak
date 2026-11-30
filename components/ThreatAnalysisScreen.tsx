'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileText,
  X,
  Check,
  BadgeCheck,
  Phone,
  Shield,
  ArrowRight,
  Share2,
  Loader2,
  Languages,
} from 'lucide-react';
import type { LanguageCode, ThreatReport } from '@/lib/types';

interface ThreatAnalysisScreenProps {
  report: ThreatReport | null;
  isLoading: boolean;
  errorMessage: string | null;
  activeLanguage: LanguageCode;
  isTranslating: boolean;
  isQuarantined: boolean;
  onChangeLanguage: (lang: LanguageCode) => void;
  onBack: () => void;
  onRetry: () => void;
  onQuarantineAction: () => void;
  onShareFamilyWarning: (report: ThreatReport, lang: LanguageCode) => void;
  onShowToast: (msg: string) => void;
}

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'English', label: 'English' },
  { code: 'Kannada', label: 'ಕನ್ನಡ' },
  { code: 'Hindi', label: 'हिन्दी' },
];

export default function ThreatAnalysisScreen({
  report,
  isLoading,
  errorMessage,
  activeLanguage,
  isTranslating,
  isQuarantined,
  onChangeLanguage,
  onBack,
  onRetry,
  onQuarantineAction,
  onShareFamilyWarning,
  onShowToast,
}: ThreatAnalysisScreenProps) {
  const [showHelplineToast, setShowHelplineToast] = useState(false);

  const translated =
    activeLanguage !== 'English' && report?.translations?.[activeLanguage]
      ? report.translations[activeLanguage]
      : null;

  const headlineTitle =
    translated?.headlineTitle || report?.headlineTitle || 'Analyzing Content';
  const categorySubtitle =
    translated?.categorySubtitle || report?.categorySubtitle || '';
  const summary = translated?.summary || report?.summary || '';
  const redFlags = translated?.redFlags || report?.redFlags || [];
  const safeNextSteps =
    translated?.safeNextSteps || report?.safeNextSteps || [];
  const helplineNote =
    translated?.helplineNote || report?.officialHelpline?.note || '';

  const isSafe = report?.riskLevel === 'Safe';
  const isCaution = report?.riskLevel === 'Caution';

  return (
    <div className="flex flex-col w-full min-h-full pb-6">
      {/* Header matching Forensic Report Stitch screen */}
      <header className="w-full py-2 flex items-center justify-between gap-2 mb-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-white shadow-xs flex items-center justify-center text-[#1d1b18] hover:bg-neutral-50 active:scale-95 transition-all shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[19px] font-bold text-[#1d1b18] tracking-tight truncate">
          Threat Analysis
        </h1>
        <button
          type="button"
          onClick={() => {
            setShowHelplineToast((prev) => !prev);
            onShowToast('Cyber Crime Helpline: Dial 1930 anytime.');
          }}
          aria-label="Alerts info"
          className="w-11 h-11 rounded-full bg-white shadow-xs flex items-center justify-center text-[#1d1b18] hover:bg-neutral-50 active:scale-95 transition-all shrink-0"
        >
          <Bell className="w-5 h-5" />
        </button>
      </header>

      {/* Language Toggle: English | Kannada | Hindi */}
      <div className="flex items-center justify-between gap-2 mb-3 bg-white rounded-full p-1 shadow-[0_2px_8px_rgba(24,24,27,0.03)]">
        <div className="flex items-center gap-1.5 pl-2.5 text-[11px] font-semibold text-[#6b6965] shrink-0">
          <Languages className="w-3.5 h-3.5 text-[#4648d4]" />
          <span className="hidden xs:inline">Language</span>
        </div>
        <div className="flex items-center gap-1 flex-1 justify-end">
          {LANGUAGES.map((lang) => {
            const active = activeLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                disabled={isLoading}
                onClick={() => onChangeLanguage(lang.code)}
                className={`min-h-[36px] px-3.5 py-1 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  active
                    ? 'bg-black text-white shadow-xs'
                    : 'text-[#47464b] hover:bg-[#f2ede7] hover:text-[#1d1b18]'
                }`}
              >
                <span>{lang.label}</span>
                {active && isTranslating && (
                  <Loader2 className="w-3 h-3 animate-spin text-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading / Error / Report States */}
      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-3xl p-8 text-center shadow-sm space-y-3 my-2">
          <div className="w-14 h-14 rounded-2xl bg-[#CCD5FF] text-[#1E255E] flex items-center justify-center">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <h2 className="text-[17px] font-bold text-[#1d1b18]">
            Running Stage 2 Deep Awareness
          </h2>
          <p className="text-[13px] text-[#6b6965] max-w-[260px]">
            Inspecting sender headers, payment handles, URLs, and coercion cues
            with Gemini AI...
          </p>
        </div>
      ) : errorMessage ? (
        <div className="bg-white rounded-3xl p-6 text-center shadow-sm space-y-3 my-2">
          <div className="w-12 h-12 rounded-2xl bg-[#FCD8D7] text-[#D32F2F] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-[16px] font-bold text-[#1d1b18]">
            Analysis Unavailable
          </h2>
          <p className="text-[13px] text-[#47464b]">{errorMessage}</p>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-6 rounded-full bg-black text-white text-[13px] font-bold hover:bg-neutral-900"
          >
            Try Again
          </button>
        </div>
      ) : report ? (
        <div className="flex-1 flex flex-col justify-between space-y-3.5">
          <div className="space-y-3.5">
            {/* Top Threat Card (Soft Periwinkle #CCD5FF matching Stitch design) */}
            <div className="bg-[#CCD5FF] rounded-3xl p-5 shadow-sm space-y-3 relative overflow-hidden">
              {isTranslating && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1E255E] bg-white/75 rounded-full px-3 py-1 w-fit">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Translating report to {activeLanguage}...</span>
                </div>
              )}

              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-white/85 backdrop-blur-xs flex items-center justify-center text-[#1E255E] shrink-0 shadow-xs">
                    {isSafe ? (
                      <ShieldCheck className="w-[22px] h-[22px] text-emerald-700" />
                    ) : isCaution ? (
                      <AlertTriangle className="w-[22px] h-[22px] text-amber-700" />
                    ) : (
                      <ShieldAlert className="w-[22px] h-[22px] text-[#1E255E]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[17px] font-bold text-[#101438] leading-tight tracking-tight">
                      {headlineTitle}
                    </h2>
                    <p className="text-[12px] font-medium text-[#373F7A] truncate mt-0.5">
                      {categorySubtitle}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 tabular-nums whitespace-nowrap ${
                    isSafe
                      ? 'bg-emerald-100 text-emerald-900'
                      : isCaution
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-[#FCD8D7] text-[#D32F2F]'
                  }`}
                >
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                      isSafe
                        ? 'bg-emerald-700'
                        : isCaution
                          ? 'bg-amber-700'
                          : 'bg-[#D32F2F]'
                    }`}
                  />
                  <span>
                    {report.riskLevel} · {String(report.riskScore).padStart(2, '0')}
                  </span>
                </span>
              </div>

              <p className="text-[14px] leading-relaxed text-[#1F2554] font-medium">
                {summary}
              </p>

              {/* Attachment Mini Row */}
              {report.attachmentName && (
                <div className="bg-white/65 backdrop-blur-xs rounded-2xl p-2.5 px-3 flex items-center justify-between gap-2 border border-white/40">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-xl bg-white flex items-center justify-center text-[#373F7A] shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-[13px] font-semibold text-[#181D45] truncate">
                      {report.attachmentName}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                      isSafe
                        ? 'text-emerald-800 bg-emerald-50'
                        : 'text-[#D32F2F] bg-[#FDEAE9]'
                    }`}
                  >
                    {report.attachmentLabel || 'Analyzed Attachment'}
                  </span>
                </div>
              )}
            </div>

            {/* Key Scam Indicators / Verification Checks Card */}
            <div className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
              <h3 className="text-[16px] font-bold text-[#1d1b18] tracking-tight">
                {isSafe ? 'Verification Checks' : 'Key Scam Indicators'}
              </h3>
              <div className="space-y-2.5">
                {redFlags.map((flag, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isSafe
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#FCECEB] text-[#D9383A]'
                      }`}
                    >
                      {isSafe ? (
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      ) : (
                        <X className="w-4 h-4 stroke-[2.5]" />
                      )}
                    </div>
                    <span className="text-[13.5px] text-[#1d1b18] font-medium leading-snug">
                      {flag}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Safe Next Steps Card */}
            {safeNextSteps.length > 0 && (
              <div className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
                <h3 className="text-[16px] font-bold text-[#1d1b18] tracking-tight">
                  Safe Next Steps
                </h3>
                <div className="space-y-2.5">
                  {safeNextSteps.map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-[#F2F4FE] text-[#4648d4] flex items-center justify-center shrink-0 mt-0.5 text-[12px] font-bold tabular-nums">
                        {i + 1}
                      </div>
                      <span className="text-[13.5px] text-[#1d1b18] font-medium leading-snug">
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Official Helpline Card */}
            {report.officialHelpline && (
              <div className="bg-white rounded-3xl p-4 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#F2F4FE] text-[#4F55D9] flex items-center justify-center shrink-0">
                    <BadgeCheck className="w-[22px] h-[22px]" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[14px] font-bold text-[#1d1b18] leading-tight truncate">
                      {report.officialHelpline.name}
                    </h4>
                    <p className="text-[12.5px] text-[#6b6965] leading-snug mt-0.5">
                      {helplineNote}
                    </p>
                  </div>
                </div>
                <a
                  aria-label={`Call ${report.officialHelpline.number}`}
                  href={`tel:${report.officialHelpline.number.replace(/\s+/g, '')}`}
                  className="w-11 h-11 rounded-full bg-[#FEF9F2] flex items-center justify-center text-[#1d1b18] hover:bg-[#f2ede7] active:scale-95 transition-all shrink-0"
                >
                  <Phone className="w-5 h-5" />
                </a>
              </div>
            )}
          </div>

          {/* Action Buttons Stack */}
          <div className="pt-1 space-y-2.5">
            <button
              type="button"
              onClick={onQuarantineAction}
              className="w-full h-14 rounded-full bg-black text-white flex items-center justify-between px-5 shadow-md hover:bg-neutral-900 active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5" />
                <span className="text-[15px] font-bold tracking-tight">
                  {isQuarantined
                    ? 'Quarantined & Blocked'
                    : 'Block & Quarantine'}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center">
                {isQuarantined ? (
                  <Check className="w-[18px] h-[18px] text-emerald-400" />
                ) : (
                  <ArrowRight className="w-[18px] h-[18px]" />
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onShareFamilyWarning(report, activeLanguage)}
              className="w-full min-h-[48px] py-3 rounded-full bg-[#CCD5FF] text-[#141A4C] hover:bg-[#C0CCFE] flex items-center justify-center gap-2 font-bold text-[14px] active:scale-[0.98] transition-all"
            >
              <Share2 className="w-[18px] h-[18px]" />
              <span>Warn Family on WhatsApp</span>
            </button>

            <div className="text-center pt-1">
              <a
                href="tel:1930"
                className="text-[12px] font-medium text-neutral-600 hover:text-black underline underline-offset-4 transition-colors"
              >
                Report sample to National Cyber Crime portal (1930)
              </a>
              <p className="text-[11px] text-neutral-500 pt-1.5 leading-normal">
                AI-assisted awareness tool — not guaranteed fraud detection.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {showHelplineToast && (
        <span className="sr-only">Helpline reminder displayed</span>
      )}
    </div>
  );
}
