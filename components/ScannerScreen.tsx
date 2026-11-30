'use client';

import React, { useRef, useState } from 'react';
import {
  Sparkles,
  ClipboardPaste,
  ArrowRight,
  ChevronRight,
  QrCode,
  Image as ImageIcon,
  Link as LinkIcon,
  Phone,
  History,
  MessageSquare,
  Globe,
  Loader2,
  Upload,
  X,
  Camera,
} from 'lucide-react';
import CameraQrModal from './CameraQrModal';
import type { QuickScanItem } from '@/lib/types';

interface ScannerScreenProps {
  recentScans: QuickScanItem[];
  isAnalyzing: boolean;
  onAnalyzeText: (
    text: string,
    scanType: 'text' | 'url' | 'phone'
  ) => Promise<void>;
  onAnalyzeImage: (
    file: File,
    scanType: 'image' | 'qr',
    caption?: string
  ) => Promise<void>;
  onOpenScanReport: (item: QuickScanItem) => void;
  onShowToast: (msg: string) => void;
}

const TRY_ASKING_PROMPTS: {
  label: string;
  query: string;
  type: 'phone' | 'url' | 'text';
}[] = [
  {
    label: 'Verify this phone number?',
    query: 'Verify phone number +91 98402 12349 for suspicious activity',
    type: 'phone',
  },
  {
    label: 'Is this website or APK safe?',
    query: 'Is this payment link safe: https://ind-power-bill-update.xyz?',
    type: 'url',
  },
  {
    label: 'Is this text a scam?',
    query:
      'Check this SMS: Dear customer, your SIM card will be deactivated today. Call +91 89204 71822 immediately.',
    type: 'text',
  },
  {
    label: 'Is this email fake?',
    query:
      'Analyze sender security: notice-refund@internal-revenue-tax.org requesting UPI PIN verification',
    type: 'text',
  },
];

export default function ScannerScreen({
  recentScans,
  isAnalyzing,
  onAnalyzeText,
  onAnalyzeImage,
  onOpenScanReport,
  onShowToast,
}: ScannerScreenProps) {
  const [promptValue, setPromptValue] = useState('');
  const [inputMode, setInputMode] = useState<'text' | 'url' | 'phone'>('text');
  const [showAllModal, setShowAllModal] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    const trimmed = promptValue.trim();
    if (!trimmed) {
      onShowToast('Paste suspicious text, a URL, or a phone number first.');
      inputRef.current?.focus();
      return;
    }
    await onAnalyzeText(trimmed, inputMode);
  };

  const handleTryPrompt = async (
    query: string,
    type: 'phone' | 'url' | 'text'
  ) => {
    setPromptValue(query);
    setInputMode(type);
    await onAnalyzeText(query, type);
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    scanType: 'image' | 'qr'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onShowToast('Please choose an image screenshot (PNG, JPG, WebP).');
      return;
    }
    await onAnalyzeImage(file, scanType, promptValue.trim() || undefined);
  };

  const renderScanIcon = (type: QuickScanItem['iconType']) => {
    switch (type) {
      case 'qr':
        return <QrCode className="w-[18px] h-[18px]" />;
      case 'sms':
        return <MessageSquare className="w-[18px] h-[18px]" />;
      case 'apk':
        return <Globe className="w-[18px] h-[18px]" />;
      case 'image':
        return <ImageIcon className="w-[18px] h-[18px]" />;
      case 'phone':
        return <Phone className="w-[18px] h-[18px]" />;
      default:
        return <LinkIcon className="w-[18px] h-[18px]" />;
    }
  };

  const getBadgeStyle = (level: QuickScanItem['riskLevel']) => {
    if (level === 'High Risk') {
      return {
        wrapper: 'bg-[#ffdad6] text-[#93000a]',
        dot: 'bg-[#ba1a1a]',
        label: 'High Risk',
      };
    }
    if (level === 'Caution') {
      return {
        wrapper: 'bg-amber-100 text-amber-900',
        dot: 'bg-amber-700',
        label: 'Caution',
      };
    }
    return {
      wrapper: 'bg-[#e6e2dc] text-[#1d1b18]',
      dot: 'bg-black',
      label: 'Safe',
    };
  };

  return (
    <div className="flex flex-col w-full space-y-5 pb-6">
      {/* Hidden File Inputs for Multimodal Analysis */}
      <input
        ref={qrInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileChange(e, 'qr')}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileChange(e, 'image')}
      />

      {/* Interactive Prompt & Hero Banner */}
      <div className="relative w-full rounded-[28px] bg-[#e1e0ff] p-4 shadow-sm transition-all duration-200">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white text-[#4648d4] shadow-xs shrink-0">
            {isAnalyzing ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <Sparkles className="w-6 h-6 fill-[#4648d4]/15" />
            )}
          </div>
          <div className="flex flex-col min-w-0 pr-1">
            <h2 className="text-[17px] font-semibold text-[#101a3a] tracking-tight leading-snug">
              How can I help you?
            </h2>
            <p className="text-[12px] text-[#47464b] truncate">
              {isAnalyzing
                ? 'Running Gemini deep threat analysis...'
                : 'Paste text or open camera to scan QR / UPI'}
            </p>
          </div>
        </div>

        {/* Quick Paste Interactive Bar */}
        <div className="mt-3.5 flex items-center bg-white/95 backdrop-blur-md rounded-full px-3.5 py-1.5 shadow-xs gap-2">
          <ClipboardPaste className="w-[17px] h-[17px] text-[#77767b] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={promptValue}
            onChange={(e) => setPromptValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
              }
            }}
            disabled={isAnalyzing}
            placeholder={
              inputMode === 'url'
                ? 'Paste suspicious website or APK link...'
                : inputMode === 'phone'
                  ? 'Enter phone number (e.g. +91 98402...)'
                  : 'Paste URL, SMS text, or UPI request...'
            }
            className="bg-transparent text-[14px] text-[#1d1b18] placeholder:text-[#77767b] focus:outline-none w-full min-w-0 py-1.5"
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isAnalyzing}
            aria-label="Analyze text"
            className="w-9 h-9 rounded-full bg-black flex items-center justify-center text-white shadow-xs hover:opacity-90 active:scale-95 disabled:opacity-50 transition-all shrink-0"
          >
            {isAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Try Asking Module */}
      <div className="flex flex-col w-full bg-white rounded-[28px] p-5 shadow-[0_4px_20px_-2px_rgba(24,24,27,0.04)]">
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-[17px] font-semibold text-[#1d1b18]">
            Try Asking
          </h3>
          <span className="text-[11px] font-medium text-[#47464b]">
            AI-Assisted Triage
          </span>
        </div>
        <div className="flex flex-col space-y-2">
          {TRY_ASKING_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={isAnalyzing}
              onClick={() => handleTryPrompt(item.query, item.type)}
              className="w-full min-h-[44px] text-left bg-[#f8f3ed] hover:bg-[#e1e0ff]/45 transition-colors px-4 py-2.5 rounded-full flex items-center justify-between group disabled:opacity-50"
            >
              <span className="text-[14px] text-[#47464b] group-hover:text-[#1d1b18] truncate pr-2">
                {item.label}
              </span>
              <ChevronRight className="w-[18px] h-[18px] text-[#77767b] group-hover:text-[#1d1b18] transition-transform group-hover:translate-x-0.5 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Or Upload Section with Live Camera Scanner */}
      <div className="flex flex-col w-full">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <h3 className="text-[17px] font-semibold text-[#1d1b18]">
            Or Upload
          </h3>
          <button
            type="button"
            onClick={() => setShowAllModal(true)}
            className="min-h-[36px] px-2 text-[12px] font-semibold text-[#47464b] hover:text-[#1d1b18] transition-colors"
          >
            See all
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2.5 w-full">
          {/* Scan QR - Opens Live Camera Scanner */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => setIsCameraOpen(true)}
            className="flex flex-col items-center group active:scale-95 transition-transform disabled:opacity-50"
          >
            <div className="w-full aspect-square rounded-2xl bg-[#e1e0ff]/65 flex items-center justify-center text-[#4648d4] shadow-[0_2px_8px_rgba(70,72,212,0.06)] group-hover:bg-[#e1e0ff] transition-colors relative">
              <QrCode className="w-6 h-6" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4648d4]" />
            </div>
            <span className="mt-1.5 text-[11px] font-medium text-[#47464b] group-hover:text-[#1d1b18] whitespace-nowrap">
              Scan QR
            </span>
          </button>

          {/* Image Upload */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => imageInputRef.current?.click()}
            className="flex flex-col items-center group active:scale-95 transition-transform disabled:opacity-50"
          >
            <div className="w-full aspect-square rounded-2xl bg-[#ece7e2] flex items-center justify-center text-[#47464b] shadow-[0_2px_8px_rgba(0,0,0,0.02)] group-hover:bg-[#e6e2dc] transition-colors">
              <ImageIcon className="w-6 h-6" />
            </div>
            <span className="mt-1.5 text-[11px] font-medium text-[#47464b] group-hover:text-[#1d1b18] whitespace-nowrap">
              Image
            </span>
          </button>

          {/* Link Inspection */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => {
              setInputMode('url');
              inputRef.current?.focus();
              onShowToast('Paste any suspicious URL or APK link above.');
            }}
            className="flex flex-col items-center group active:scale-95 transition-transform disabled:opacity-50"
          >
            <div className="w-full aspect-square rounded-2xl bg-[#f8f3ed] flex items-center justify-center text-[#1d1b18] shadow-[0_2px_8px_rgba(0,0,0,0.02)] group-hover:bg-[#f2ede7] transition-colors">
              <LinkIcon className="w-6 h-6" />
            </div>
            <span className="mt-1.5 text-[11px] font-medium text-[#47464b] group-hover:text-[#1d1b18] whitespace-nowrap">
              Link
            </span>
          </button>

          {/* Phone Number Inspection */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => {
              setInputMode('phone');
              inputRef.current?.focus();
              onShowToast('Type or paste any phone number above to inspect.');
            }}
            className="flex flex-col items-center group active:scale-95 transition-transform disabled:opacity-50"
          >
            <div className="w-full aspect-square rounded-2xl bg-[#f2ede7] flex items-center justify-center text-[#1d1b18] shadow-[0_2px_8px_rgba(0,0,0,0.02)] group-hover:bg-[#ece7e2] transition-colors">
              <Phone className="w-6 h-6" />
            </div>
            <span className="mt-1.5 text-[11px] font-medium text-[#47464b] group-hover:text-[#1d1b18] whitespace-nowrap">
              Number
            </span>
          </button>
        </div>
      </div>

      {/* Recent Quick Scans & Verifications */}
      <div className="flex flex-col w-full bg-white rounded-[28px] p-5 shadow-[0_4px_20px_-2px_rgba(24,24,27,0.04)]">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <History className="w-[19px] h-[19px] text-[#1d1b18]" />
            <h3 className="text-[17px] font-semibold text-[#1d1b18]">
              Recent Quick Scans
            </h3>
          </div>
          <span className="text-[11px] font-medium text-[#47464b]">Today</span>
        </div>

        <div className="flex flex-col space-y-2.5">
          {recentScans.slice(0, 6).map((item) => {
            const badge = getBadgeStyle(item.riskLevel);
            const iconBoxClass =
              item.riskLevel === 'High Risk'
                ? 'bg-[#ffdad6] text-[#93000a]'
                : item.riskLevel === 'Caution'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-[#ece7e2] text-[#1d1b18]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenScanReport(item)}
                className="w-full text-left flex items-center justify-between p-2.5 rounded-2xl bg-[#f8f3ed]/80 hover:bg-[#f2ede7] active:scale-[0.99] transition-all gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBoxClass}`}
                  >
                    {renderScanIcon(item.iconType)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[14px] font-semibold text-[#1d1b18] truncate">
                      {item.title}
                    </span>
                    <p className="text-[12px] text-[#47464b] line-clamp-1">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <div
                  className={`px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1.5 whitespace-nowrap ${badge.wrapper}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                  />
                  <span className="text-[11px] font-semibold tabular-nums">
                    {badge.label} · {String(item.riskScore).padStart(2, '0')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Awareness Disclaimer */}
      <p className="text-center text-[11px] text-[#6b6965] px-2">
        AI-assisted awareness tool — not guaranteed fraud detection.
      </p>

      {/* See All Upload Categories Modal */}
      {showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="All Scan & Upload Options"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setShowAllModal(false)}
          />
          <div className="relative w-full max-w-[400px] bg-[#fef9f2] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-[#e6e2dc] z-10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-[#1d1b18]">
                Multimodal Scan Options
              </h3>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                aria-label="Close"
                className="min-w-[44px] min-h-[44px] rounded-full bg-white flex items-center justify-center text-[#1d1b18]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[13px] text-[#47464b]">
              Scan live QR codes with your device camera or upload a screenshot
              of a WhatsApp chat, UPI payment request, or APK file.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowAllModal(false);
                setIsCameraOpen(true);
              }}
              className="w-full min-h-[48px] rounded-full bg-black text-white text-[14px] font-bold flex items-center justify-center gap-2 hover:bg-neutral-900"
            >
              <Camera className="w-4 h-4" />
              <span>Open Live Camera to Scan QR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAllModal(false);
                imageInputRef.current?.click();
              }}
              className="w-full min-h-[48px] rounded-full bg-[#CCD5FF] text-[#141A4C] text-[14px] font-bold flex items-center justify-center gap-2 hover:bg-[#C0CCFE]"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Chat / Payment Screenshot</span>
            </button>
          </div>
        </div>
      )}

      {/* Live Camera QR Scanner Modal */}
      <CameraQrModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCaptureQr={(file, decoded) => {
          setIsCameraOpen(false);
          onAnalyzeImage(
            file,
            'qr',
            decoded ? `Decoded QR code content: ${decoded}` : undefined
          );
        }}
        onSelectGallery={() => qrInputRef.current?.click()}
      />
    </div>
  );
}
