'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Shield,
  Bell,
  CircleUserRound,
  Mail,
  PhoneCall,
  Sparkles,
  ShieldAlert,
  Wifi,
  Signal,
  BatteryFull,
  Bot,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import ScannerScreen from './ScannerScreen';
import InboxScreen from './InboxScreen';
import ThreatAnalysisScreen from './ThreatAnalysisScreen';
import SimulateSmsModal from './SimulateSmsModal';
import {
  CallShieldTab,
  ProfileSecurityTab,
  ThreatFeedTab,
} from './SecondaryTabs';
import {
  INITIAL_CALL_SHIELD_ENTRIES,
  INITIAL_INBOX_MESSAGES,
  INITIAL_QUICK_SCANS,
  INITIAL_STATS,
  INITIAL_THREAT_FEED,
} from '@/lib/seed-data';
import type {
  AppTab,
  CallShieldEntry,
  InboxMessage,
  LanguageCode,
  MrakshakStats,
  QuickScanItem,
  ThreatFeedAlert,
  ThreatReport,
} from '@/lib/types';

const STORAGE_KEY = 'mrakshak_state_v2';

interface PersistedState {
  messages: InboxMessage[];
  recentScans: QuickScanItem[];
  calls: CallShieldEntry[];
  stats: MrakshakStats;
  preferredLanguage: LanguageCode;
  autoTriageEnabled: boolean;
  blockedSenders: string[];
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function extractDomainOrKeywords(text: string, sender: string): string[] {
  const list = [sender.trim().toLowerCase()];
  // Extract domains like xyz.com, example.top
  const urlMatches = text.match(/(?:https?:\/\/)?([a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?)/g);
  if (urlMatches) {
    urlMatches.forEach((u) => {
      const clean = u.replace(/^https?:\/\//, '').split('/')[0].toLowerCase();
      if (clean && !list.includes(clean)) list.push(clean);
    });
  }
  // Extract phone numbers
  const phoneMatches = text.match(/(?:\+91|0)?[6-9]\d{9}/g);
  if (phoneMatches) {
    phoneMatches.forEach((p) => {
      if (!list.includes(p)) list.push(p);
    });
  }
  return list.filter(Boolean);
}

export default function MrakshakApp() {
  const [activeTab, setActiveTab] = useState<AppTab>('scanner');
  const [messages, setMessages] = useState<InboxMessage[]>(INITIAL_INBOX_MESSAGES);
  const [recentScans, setRecentScans] = useState<QuickScanItem[]>(INITIAL_QUICK_SCANS);
  const [calls, setCalls] = useState<CallShieldEntry[]>(INITIAL_CALL_SHIELD_ENTRIES);
  const [stats, setStats] = useState<MrakshakStats>(INITIAL_STATS);
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>('English');
  const [autoTriageEnabled, setAutoTriageEnabled] = useState<boolean>(true);
  const [blockedSenders, setBlockedSenders] = useState<string[]>([
    '+91 98402 12349',
    'elect-officer92@axl',
  ]);
  const [hydrated, setHydrated] = useState(false);

  // Forensic Stack View State
  const [isForensicOpen, setIsForensicOpen] = useState(false);
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<ThreatReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [reportLanguage, setReportLanguage] = useState<LanguageCode>('English');
  const [isTranslating, setIsTranslating] = useState(false);
  const [lastRetryPayload, setLastRetryPayload] = useState<{
    text?: string;
    sender?: string;
    attachmentName?: string;
    imageBase64?: string;
    imageMimeType?: string;
    scanType?: 'sms' | 'text' | 'url' | 'phone' | 'image' | 'qr';
    messageId?: string;
  } | null>(null);

  // Modals & Toast
  const [isSimulateOpen, setIsSimulateOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Hydrate from localStorage
  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
            setMessages(parsed.messages);
          }
          if (Array.isArray(parsed.recentScans) && parsed.recentScans.length > 0) {
            setRecentScans(parsed.recentScans);
          }
          if (Array.isArray(parsed.calls) && parsed.calls.length > 0) {
            setCalls(parsed.calls);
          }
          if (parsed.stats) setStats(parsed.stats);
          if (Array.isArray(parsed.blockedSenders)) {
            setBlockedSenders(parsed.blockedSenders);
          }
          if (parsed.preferredLanguage) {
            setPreferredLanguage(parsed.preferredLanguage);
            setReportLanguage(parsed.preferredLanguage);
          }
          if (typeof parsed.autoTriageEnabled === 'boolean') {
            setAutoTriageEnabled(parsed.autoTriageEnabled);
          }
        }
      } catch {
        // Ignore malformed storage
      } finally {
        setHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        messages,
        recentScans,
        calls,
        stats,
        preferredLanguage,
        autoTriageEnabled,
        blockedSenders,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota or private mode
    }
  }, [
    hydrated,
    messages,
    recentScans,
    calls,
    stats,
    preferredLanguage,
    autoTriageEnabled,
    blockedSenders,
  ]);

  // Translate an existing report on demand
  const translateReportTo = useCallback(
    async (report: ThreatReport, lang: LanguageCode, messageId?: string | null) => {
      setReportLanguage(lang);
      if (lang === 'English') {
        return;
      }

      // Check if translation is already cached
      if (report.translations?.[lang]) {
        return;
      }

      setIsTranslating(true);
      try {
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ report, targetLanguage: lang }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Translation failed.');
        }

        const updatedReport: ThreatReport = {
          ...report,
          translations: {
            ...(report.translations || {}),
            [lang]: data.translated,
          },
        };

        setActiveReport(updatedReport);
        if (messageId) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId ? { ...m, report: updatedReport } : m
            )
          );
        }
        setRecentScans((prev) =>
          prev.map((s) =>
            s.report.id === report.id ? { ...s, report: updatedReport } : s
          )
        );
        showToast(`Report translated to ${lang}`);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Could not translate report.'
        );
      } finally {
        setIsTranslating(false);
      }
    },
    [showToast]
  );

  // Stage 2: Run Deep Awareness analysis via /api/analyze with fast model & fallbacks
  const runStage2Analysis = useCallback(
    async (payload: {
      text?: string;
      sender?: string;
      attachmentName?: string;
      imageBase64?: string;
      imageMimeType?: string;
      scanType?: 'sms' | 'text' | 'url' | 'phone' | 'image' | 'qr';
      messageId?: string;
      titleHint?: string;
      addToRecentScans?: boolean;
    }) => {
      setIsForensicOpen(true);
      setActiveMessageId(payload.messageId || null);
      setActiveReport(null);
      setAnalysisError(null);
      setIsAnalyzing(true);
      setReportLanguage(preferredLanguage);
      setLastRetryPayload(payload);

      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: payload.text,
            sender: payload.sender,
            attachmentName: payload.attachmentName,
            imageBase64: payload.imageBase64,
            imageMimeType: payload.imageMimeType,
            scanType: payload.scanType || 'text',
            language: preferredLanguage,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Gemini threat analysis failed.');
        }

        const report = data.report as ThreatReport;
        setActiveReport(report);

        // Cache report on message if from Inbox
        if (payload.messageId) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === payload.messageId
                ? {
                    ...m,
                    report,
                    riskLevel: report.riskLevel,
                    riskScore: report.riskScore,
                    category: report.riskLevel === 'Safe' ? 'safe' : 'flagged',
                  }
                : m
            )
          );
        }

        // Add to Recent Quick Scans if initiated from Scanner / Search / Call / Feed
        if (payload.addToRecentScans) {
          const iconType: QuickScanItem['iconType'] =
            payload.scanType === 'qr'
              ? 'qr'
              : payload.scanType === 'image'
                ? 'image'
                : payload.scanType === 'phone'
                  ? 'phone'
                  : payload.scanType === 'sms'
                    ? 'sms'
                    : 'link';

          const newScan: QuickScanItem = {
            id: `qs-${Date.now()}`,
            title: payload.titleHint || report.categorySubtitle,
            subtitle: report.summary,
            iconType,
            riskLevel: report.riskLevel,
            riskScore: report.riskScore,
            timestamp: 'Just now',
            report,
          };
          setRecentScans((prev) => [newScan, ...prev].slice(0, 10));
        }

        setStats((prev) => ({
          ...prev,
          totalScans: prev.totalScans + 1,
          stage2Analyses: prev.stage2Analyses + 1,
        }));
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to run Gemini threat analysis.';
        setAnalysisError(msg);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [preferredLanguage]
  );

  // Check if a sender or message content matches the blocked list
  const isSenderOrContentBlocked = useCallback(
    (sender: string, text: string): boolean => {
      const cleanSender = sender.trim().toLowerCase();
      const cleanText = text.trim().toLowerCase();

      return blockedSenders.some((b) => {
        const bLower = b.trim().toLowerCase();
        if (!bLower) return false;
        // Exact match
        if (cleanSender === bLower) return true;
        // Partial match for phone or domain
        if (bLower.length >= 4 && cleanSender.includes(bLower)) return true;
        if (bLower.length >= 5 && cleanText.includes(bLower)) return true;
        return false;
      });
    },
    [blockedSenders]
  );

  // Stage 1: Simulate SMS arrival + instant headline triage + BLOCKED SENDER SHIELD
  const handleSimulateSms = useCallback(
    async (sender: string, text: string) => {
      const cleanSender = sender.trim() || 'Unknown';
      const initials =
        cleanSender
          .replace(/[^A-Za-z0-9]/g, '')
          .slice(0, 2)
          .toUpperCase() || 'SM';

      const newId = `msg-${Date.now()}`;

      // Check if this sender or domain was previously BLOCKED by user
      const isBlocked = isSenderOrContentBlocked(cleanSender, text);

      if (isBlocked) {
        // Automatically block and quarantine on arrival!
        const blockedMsg: InboxMessage = {
          id: newId,
          sender: cleanSender,
          initials,
          timestamp: 'Just now',
          preview: text.trim(),
          fullText: text.trim(),
          category: 'flagged',
          riskLevel: 'High Risk',
          riskScore: 99,
          triageStatus: 'done',
          triageReason: 'Blocked sender / domain — automatically quarantined by AI Shield',
          quarantined: true,
          blocked: true,
          report: {
            id: `rep-blocked-${Date.now()}`,
            riskLevel: 'High Risk',
            riskScore: 99,
            headlineTitle: 'High Risk Indicators Detected',
            categorySubtitle: 'Blocked Sender Quarantine',
            summary: `This incoming SMS from "${cleanSender}" was automatically intercepted and quarantined because the sender or domain was previously marked as blocked.`,
            redFlags: [
              `Sender ID "${cleanSender}" is on your personal Blocked Senders list`,
              'Automatic inbound quarantine triggered by Mrakshak AI Shield',
              'Message content and links have been neutralized',
            ],
            safeNextSteps: [
              'Do not click any link or reply to this blocked sender',
              'The message remains quarantined safely in your flagged inbox',
              'Report repeat harassment or financial fraud to 1930',
            ],
            officialHelpline: {
              name: 'National Cyber Crime Helpline',
              number: '1930',
              note: 'Call 1930 to report persistent scam domains',
            },
            sourceText: text.trim(),
            sourceSender: cleanSender,
            analyzedAt: 'Just now',
            translations: {
              Kannada: {
                headlineTitle: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ಸೂಚಕಗಳು ಪತ್ತೆಯಾಗಿವೆ',
                categorySubtitle: 'ನಿರ್ಬಂಧಿತ ಕಳುಹಿಸುವವರ ಕ್ವಾರಂಟೈನ್',
                summary: `"${cleanSender}" ನಿಂದ ಬಂದ ಈ ಸಂದೇಶವನ್ನು ನೀವು ಈ ಹಿಂದೆ ಬ್ಲಾಕ್ ಮಾಡಿದ್ದರಿಂದ ಆಟೋ-ಶೀಲ್ಡ್ ಮೂಲಕ ತಕ್ಷಣವೇ ಕ್ವಾರಂಟೈನ್ ಮಾಡಲಾಗಿದೆ.`,
                redFlags: [
                  `"${cleanSender}" ನಿಮ್ಮ ಬ್ಲಾಕ್ ಪಟ್ಟಿಯಲ್ಲಿದೆ`,
                  'ಸ್ವಯಂಚಾಲಿತ ಕ್ವಾರಂಟೈನ್ ಸಕ್ರಿಯವಾಗಿದೆ',
                  'ಯಾವುದೇ ಲಿಂಕ್ ತೆರೆಯದಂತೆ ತಡೆಯಲಾಗಿದೆ',
                ],
                safeNextSteps: [
                  'ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ಪ್ರತಿಕ್ರಿಯಿಸಬೇಡಿ',
                  'ಸಂದೇಶವು ಸುರಕ್ಷಿತವಾಗಿ ಪ್ರತ್ಯೇಕವಾಗಿದೆ',
                ],
                helplineNote: 'ದೂರು ನೀಡಲು 1930 ಗೆ ಕರೆ ಮಾಡಿ',
              },
              Hindi: {
                headlineTitle: 'उच्च जोखिम संकेतक पाए गए',
                categorySubtitle: 'ब्लॉक किया गया प्रेषक क्वारंटाइन',
                summary: `"${cleanSender}" से आया यह संदेश स्वतः क्वारंटाइन कर दिया गया है क्योंकि यह प्रेषक या डोमेन आपकी ब्लॉक सूची में है।`,
                redFlags: [
                  `प्रेषक "${cleanSender}" आपकी ब्लॉक सूची में मौजूद है`,
                  'एमरक्षक शील्ड द्वारा संदेश को स्वतः रोका गया',
                  'संदिग्ध लिंक को निष्प्रभावी कर दिया गया है',
                ],
                safeNextSteps: [
                  'इस संदेश पर कोई प्रतिक्रिया न दें',
                  'संदेश सुरक्षित रूप से क्वारंटाइन में रखा गया है',
                ],
                helplineNote: 'मदद के लिए 1930 पर संपर्क करें',
              },
            },
          },
        };

        setMessages((prev) => [blockedMsg, ...prev]);
        setStats((prev) => ({
          ...prev,
          totalScans: prev.totalScans + 1,
          threatsQuarantined: prev.threatsQuarantined + 1,
        }));
        setActiveTab('inbox');
        showToast(
          `Shield Active: Message from blocked sender "${cleanSender}" was automatically quarantined!`
        );
        return;
      }

      // Normal unblocked message simulation
      const newMsg: InboxMessage = {
        id: newId,
        sender: cleanSender,
        initials,
        timestamp: 'Just now',
        preview: text.trim(),
        fullText: text.trim(),
        category: 'flagged',
        riskLevel: 'Caution',
        riskScore: 50,
        triageStatus: autoTriageEnabled ? 'scanning' : 'done',
        triageReason: autoTriageEnabled
          ? 'Stage 1 scanning headline...'
          : 'Auto-triage paused (tap to analyze)',
      };

      setMessages((prev) => [newMsg, ...prev]);
      setActiveTab('inbox');

      if (!autoTriageEnabled) {
        showToast('SMS added to Inbox. Tap to run Stage 2 check.');
        return;
      }

      showToast(`Stage 1 scanning SMS from ${cleanSender}...`);

      try {
        const res = await fetch('/api/triage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sender: cleanSender, text: text.trim() }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Stage 1 triage failed.');
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === newId
              ? {
                  ...m,
                  riskLevel: data.riskLevel,
                  riskScore: data.riskScore,
                  category: data.category,
                  triageReason: data.headlineReason,
                  triageStatus: 'done',
                }
              : m
          )
        );

        setStats((prev) => ({
          ...prev,
          totalScans: prev.totalScans + 1,
          stage1Triages: prev.stage1Triages + 1,
        }));

        showToast(`Stage 1 complete: Tagged as ${data.riskLevel}`);
      } catch (err) {
        const errMsg =
          err instanceof Error ? err.message : 'Stage 1 scan unavailable';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === newId
              ? {
                  ...m,
                  triageStatus: 'error',
                  triageReason: errMsg,
                }
              : m
          )
        );
        showToast(errMsg);
      }
    },
    [autoTriageEnabled, isSenderOrContentBlocked, showToast]
  );

  // Open Inbox message -> Stage 2 Deep Awareness (works for BOTH flagged and safe messages)
  const handleOpenInboxMessage = useCallback(
    (msg: InboxMessage) => {
      if (msg.report) {
        setActiveMessageId(msg.id);
        setActiveReport(msg.report);
        setAnalysisError(null);
        setIsAnalyzing(false);
        setIsForensicOpen(true);
        if (preferredLanguage !== 'English') {
          translateReportTo(msg.report, preferredLanguage, msg.id);
        } else {
          setReportLanguage('English');
        }
        return;
      }

      // If no cached report, run fast Stage 2 deep awareness
      runStage2Analysis({
        text: msg.fullText,
        sender: msg.sender,
        attachmentName: msg.attachmentName,
        scanType: 'sms',
        messageId: msg.id,
      });
    },
    [preferredLanguage, runStage2Analysis, translateReportTo]
  );

  // Scanner text / URL / phone submit
  const handleScannerTextAnalyze = useCallback(
    async (text: string, scanType: 'text' | 'url' | 'phone') => {
      await runStage2Analysis({
        text,
        scanType,
        titleHint:
          scanType === 'phone'
            ? 'Phone Number Check'
            : scanType === 'url'
              ? 'Link Inspection'
              : text.slice(0, 28) + (text.length > 28 ? '...' : ''),
        addToRecentScans: true,
      });
    },
    [runStage2Analysis]
  );

  // Scanner image / QR upload
  const handleScannerImageAnalyze = useCallback(
    async (file: File, scanType: 'image' | 'qr', caption?: string) => {
      try {
        const base64 = await fileToBase64(file);
        await runStage2Analysis({
          text: caption,
          attachmentName: file.name,
          imageBase64: base64,
          imageMimeType: file.type,
          scanType,
          titleHint: scanType === 'qr' ? 'QR Code Scan' : file.name,
          addToRecentScans: true,
        });
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Unable to process image file.'
        );
      }
    },
    [runStage2Analysis, showToast]
  );

  // Quarantine / Dismiss / Block handlers
  const handleQuarantineMessage = useCallback(
    (id: string) => {
      const target = messages.find((m) => m.id === id);
      if (target) {
        const extracted = extractDomainOrKeywords(target.fullText, target.sender);
        setBlockedSenders((prev) => Array.from(new Set([...prev, ...extracted])));
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, quarantined: true, blocked: true } : m
        )
      );
      setStats((prev) => ({
        ...prev,
        threatsQuarantined: prev.threatsQuarantined + 1,
      }));
      showToast('Message quarantined & sender domain permanently blocked.');
    },
    [messages, showToast]
  );

  const handleDismissMessage = useCallback(
    (id: string) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, dismissed: true } : m))
      );
      showToast('Message dismissed from Inbox.');
    },
    [showToast]
  );

  const handleBlockSender = useCallback(
    (id: string) => {
      const target = messages.find((m) => m.id === id);
      if (!target) return;

      const isCurrentlyBlocked = Boolean(target.blocked);
      const extracted = extractDomainOrKeywords(target.fullText, target.sender);

      if (!isCurrentlyBlocked) {
        setBlockedSenders((prev) => Array.from(new Set([...prev, ...extracted])));
        setMessages((prev) =>
          prev.map((m) =>
            m.sender.toLowerCase() === target.sender.toLowerCase()
              ? { ...m, blocked: true, quarantined: true }
              : m
          )
        );
        showToast(`Sender "${target.sender}" blocked. Future SMS will be automatically quarantined.`);
      } else {
        setBlockedSenders((prev) =>
          prev.filter((b) => !extracted.includes(b.toLowerCase()))
        );
        setMessages((prev) =>
          prev.map((m) =>
            m.sender.toLowerCase() === target.sender.toLowerCase()
              ? { ...m, blocked: false }
              : m
          )
        );
        showToast(`Sender "${target.sender}" unblocked.`);
      }
    },
    [messages, showToast]
  );

  const handleForensicQuarantine = useCallback(() => {
    if (activeMessageId) {
      const existing = messages.find((m) => m.id === activeMessageId);
      if (existing) {
        const extracted = extractDomainOrKeywords(existing.fullText, existing.sender);
        setBlockedSenders((prev) => Array.from(new Set([...prev, ...extracted])));
        handleQuarantineMessage(activeMessageId);
      }
    } else if (activeReport?.sourceSender) {
      const extracted = extractDomainOrKeywords(
        activeReport.sourceText,
        activeReport.sourceSender
      );
      setBlockedSenders((prev) => Array.from(new Set([...prev, ...extracted])));
      setStats((prev) => ({
        ...prev,
        threatsQuarantined: prev.threatsQuarantined + 1,
      }));
      showToast(`Sender "${activeReport.sourceSender}" blocked & added to spam shield.`);
    } else {
      setStats((prev) => ({
        ...prev,
        threatsQuarantined: prev.threatsQuarantined + 1,
      }));
      showToast('Threat indicators saved to Quarantine log.');
    }
  }, [activeMessageId, activeReport, messages, handleQuarantineMessage, showToast]);

  const handleShareFamilyWarning = useCallback(
    async (report: ThreatReport, lang: LanguageCode) => {
      const translated =
        lang !== 'English' ? report.translations?.[lang] : undefined;
      const title = translated?.categorySubtitle || report.categorySubtitle;
      const summary = translated?.summary || report.summary;
      const shareText = `Mrakshak Safety Alert (${report.riskLevel}): ${title}\n\n${summary}\n\nNever share OTP or UPI PIN to receive money. Official Cyber Crime Helpline: 1930.`;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(shareText);
        }
        showToast('Family safety advisory copied for WhatsApp sharing.');
      } catch {
        showToast('Safety advisory ready to share with family.');
      }
    },
    [showToast]
  );

  const handleResetDemoData = useCallback(() => {
    setMessages(INITIAL_INBOX_MESSAGES);
    setRecentScans(INITIAL_QUICK_SCANS);
    setCalls(INITIAL_CALL_SHIELD_ENTRIES);
    setStats(INITIAL_STATS);
    setBlockedSenders(['+91 98402 12349', 'elect-officer92@axl']);
    setPreferredLanguage('English');
    setReportLanguage('English');
    setAutoTriageEnabled(true);
    window.localStorage.removeItem(STORAGE_KEY);
    showToast('Dummy messages, scan counts, and blocked senders reset.');
  }, [showToast]);

  const activeMessage = activeMessageId
    ? messages.find((m) => m.id === activeMessageId)
    : undefined;

  const flaggedBadgeCount = messages.filter(
    (m) => !m.dismissed && !m.quarantined && m.category === 'flagged'
  ).length;

  const headerTitle =
    activeTab === 'inbox'
      ? 'Protected Messages'
      : activeTab === 'calls'
        ? 'Call Shield'
        : activeTab === 'feed'
          ? 'Threat Feed'
          : activeTab === 'profile'
            ? 'Security Profile'
            : 'MRakshak';

  return (
    <div className="min-h-screen w-full bg-[#efe9df] sm:flex sm:items-center sm:justify-center sm:p-4">
      {/* Centered Sleek Mobile Frame on Desktop; Full Screen on Mobile */}
      <div className="relative w-full min-h-screen sm:min-h-0 sm:w-[430px] sm:h-[852px] sm:max-h-[calc(100vh-32px)] bg-[#fef9f2] sm:rounded-[44px] sm:border-[8px] sm:border-[#1d1b18] sm:shadow-[0_28px_80px_-16px_rgba(29,27,24,0.24)] flex flex-col overflow-hidden">
        {/* Subtle Desktop Frame Status Bar */}
        <div className="hidden sm:flex w-full px-7 pt-3 pb-1 items-center justify-between text-[#1d1b18] text-[13px] font-semibold tracking-tight select-none shrink-0 bg-[#fef9f2]">
          <span className="tabular-nums">9:41</span>
          <div className="flex items-center gap-1.5 text-[#1d1b18]">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <BatteryFull className="w-4 h-4" />
          </div>
        </div>

        {/* Sticky App Header (Hidden when Forensic Threat Analysis stack screen is open) */}
        {!isForensicOpen && (
          <header className="sticky top-0 z-30 bg-[#fef9f2]/90 backdrop-blur-xl px-5 h-16 flex items-center justify-between shadow-[0_1px_8px_rgba(0,0,0,0.03)] shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#ece7e2] flex items-center justify-center text-[#1d1b18] shrink-0">
                {activeTab === 'inbox' ? (
                  <Shield className="w-[19px] h-[19px]" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <h1 className="text-[17px] font-bold text-[#1d1b18] tracking-tight leading-none truncate">
                  {headerTitle}
                </h1>
                {activeTab === 'inbox' && (
                  <p className="text-[11px] font-medium text-[#47464b] mt-1">
                    AI Shield Active
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('feed');
                  showToast('Viewing latest India cyber threat advisories.');
                }}
                aria-label="Threat Notifications"
                className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#1d1b18] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:bg-[#f2ede7] transition-colors"
              >
                <Bell className="w-[19px] h-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                aria-label="Profile & Security"
                className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                <CircleUserRound className="w-[19px] h-[19px]" />
              </button>
            </div>
          </header>
        )}

        {/* Main Scrollable Screen Area */}
        <main className="flex-1 overflow-y-auto no-scrollbar px-5 pt-3 pb-24">
          <AnimatePresence mode="wait">
            {isForensicOpen ? (
              <motion.div
                key="forensic-report"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                <ThreatAnalysisScreen
                  report={activeReport}
                  isLoading={isAnalyzing}
                  errorMessage={analysisError}
                  activeLanguage={reportLanguage}
                  isTranslating={isTranslating}
                  isQuarantined={Boolean(activeMessage?.quarantined)}
                  onChangeLanguage={(lang) => {
                    if (activeReport) {
                      translateReportTo(activeReport, lang, activeMessageId);
                    } else {
                      setReportLanguage(lang);
                    }
                  }}
                  onBack={() => setIsForensicOpen(false)}
                  onRetry={() => {
                    if (lastRetryPayload) {
                      runStage2Analysis(lastRetryPayload);
                    }
                  }}
                  onQuarantineAction={handleForensicQuarantine}
                  onShareFamilyWarning={handleShareFamilyWarning}
                  onShowToast={showToast}
                />
              </motion.div>
            ) : activeTab === 'scanner' ? (
              <motion.div
                key="tab-scanner"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <ScannerScreen
                  recentScans={recentScans}
                  isAnalyzing={isAnalyzing}
                  onAnalyzeText={handleScannerTextAnalyze}
                  onAnalyzeImage={handleScannerImageAnalyze}
                  onOpenScanReport={(item) => {
                    setActiveMessageId(null);
                    setActiveReport(item.report);
                    setAnalysisError(null);
                    setIsAnalyzing(false);
                    setIsForensicOpen(true);
                    if (preferredLanguage !== 'English') {
                      translateReportTo(item.report, preferredLanguage, null);
                    } else {
                      setReportLanguage('English');
                    }
                  }}
                  onShowToast={showToast}
                />
              </motion.div>
            ) : activeTab === 'inbox' ? (
              <motion.div
                key="tab-inbox"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <InboxScreen
                  messages={messages}
                  onOpenMessage={handleOpenInboxMessage}
                  onQuarantine={handleQuarantineMessage}
                  onDismiss={handleDismissMessage}
                  onBlockSender={handleBlockSender}
                  onOpenSimulateModal={() => setIsSimulateOpen(true)}
                  onQuickCheckSender={(query) =>
                    handleScannerTextAnalyze(query, 'text')
                  }
                  onBackToScanner={() => setActiveTab('scanner')}
                />
              </motion.div>
            ) : activeTab === 'calls' ? (
              <motion.div
                key="tab-calls"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <CallShieldTab
                  calls={calls}
                  isAnalyzing={isAnalyzing}
                  onToggleBlockCall={(id) => {
                    setCalls((prev) =>
                      prev.map((c) =>
                        c.id === id ? { ...c, blocked: !c.blocked } : c
                      )
                    );
                    showToast('Caller block preference updated.');
                  }}
                  onInspectNumber={(phoneText) =>
                    handleScannerTextAnalyze(phoneText, 'phone')
                  }
                />
              </motion.div>
            ) : activeTab === 'feed' ? (
              <motion.div
                key="tab-feed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <ThreatFeedTab
                  alerts={INITIAL_THREAT_FEED}
                  onAnalyzeAlert={(alert: ThreatFeedAlert) =>
                    runStage2Analysis({
                      text: alert.sampleMessage,
                      sender: alert.sender,
                      scanType: 'sms',
                      titleHint: alert.title,
                      addToRecentScans: true,
                    })
                  }
                />
              </motion.div>
            ) : (
              <motion.div
                key="tab-profile"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <ProfileSecurityTab
                  stats={stats}
                  preferredLanguage={preferredLanguage}
                  autoTriageEnabled={autoTriageEnabled}
                  onChangePreferredLanguage={(lang) => {
                    setPreferredLanguage(lang);
                    showToast(`Default report language set to ${lang}.`);
                  }}
                  onToggleAutoTriage={() => {
                    setAutoTriageEnabled((prev) => {
                      const next = !prev;
                      showToast(
                        next
                          ? 'Stage 1 Auto-Triage enabled.'
                          : 'Stage 1 Auto-Triage paused.'
                      );
                      return next;
                    });
                  }}
                  onResetDemoData={handleResetDemoData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Floating Toast Feedback Pill */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.16 }}
              className={`absolute ${
                isForensicOpen ? 'bottom-5' : 'bottom-24'
              } inset-x-5 z-40 bg-[#32302c] text-[#f5f0ea] px-4 py-2.5 rounded-full shadow-lg flex items-center justify-between gap-2`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Bot className="w-[17px] h-[17px] text-[#dce1ff] shrink-0" />
                <span className="text-[12px] font-medium truncate">
                  {toastMsg}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setToastMsg(null)}
                aria-label="Dismiss notification"
                className="p-1 text-[#f2ede7] hover:text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Floating Pill Navigation Bar (Hidden on Forensic Report Stack screen) */}
        {!isForensicOpen && (
          <nav
            aria-label="Primary Navigation"
            className="fixed sm:absolute bottom-0 inset-x-0 z-30 pointer-events-none"
          >
            <div className="px-5 pb-4 pt-1 flex justify-center">
              <div className="pointer-events-auto flex items-center justify-between w-full max-w-[356px] h-16 px-2 bg-white/92 backdrop-blur-2xl rounded-full shadow-[0_10px_30px_-4px_rgba(24,24,27,0.12)] border border-[#e6e2dc]/60">
                <button
                  type="button"
                  onClick={() => setActiveTab('inbox')}
                  aria-label="Inbox & Protection"
                  aria-current={activeTab === 'inbox' ? 'page' : undefined}
                  className={`relative flex items-center justify-center w-12 h-12 rounded-full transition-all ${
                    activeTab === 'inbox'
                      ? 'bg-black text-white shadow-[0_4px_14px_rgba(0,0,0,0.18)]'
                      : 'text-[#47464b] hover:text-[#1d1b18]'
                  }`}
                >
                  <Mail className="w-[21px] h-[21px]" />
                  {flaggedBadgeCount > 0 && activeTab !== 'inbox' && (
                    <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ba1a1a] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {flaggedBadgeCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('calls')}
                  aria-label="Call & Phone Shield"
                  aria-current={activeTab === 'calls' ? 'page' : undefined}
                  className={`flex items-center justify-center w-12 h-12 rounded-full transition-all ${
                    activeTab === 'calls'
                      ? 'bg-black text-white shadow-[0_4px_14px_rgba(0,0,0,0.18)]'
                      : 'text-[#47464b] hover:text-[#1d1b18]'
                  }`}
                >
                  <PhoneCall className="w-[21px] h-[21px]" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('scanner')}
                  aria-label="AI Scam Scanner"
                  aria-current={activeTab === 'scanner' ? 'page' : undefined}
                  className={`flex items-center justify-center w-12 h-12 rounded-full transition-all ${
                    activeTab === 'scanner'
                      ? 'bg-black text-white shadow-[0_4px_14px_rgba(0,0,0,0.18)]'
                      : 'text-[#47464b] hover:text-[#1d1b18]'
                  }`}
                >
                  <Sparkles className="w-[21px] h-[21px]" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('feed')}
                  aria-label="Threat Feed & Alerts"
                  aria-current={activeTab === 'feed' ? 'page' : undefined}
                  className={`flex items-center justify-center w-12 h-12 rounded-full transition-all ${
                    activeTab === 'feed'
                      ? 'bg-black text-white shadow-[0_4px_14px_rgba(0,0,0,0.18)]'
                      : 'text-[#47464b] hover:text-[#1d1b18]'
                  }`}
                >
                  <ShieldAlert className="w-[21px] h-[21px]" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  aria-label="Profile & Security Settings"
                  aria-current={activeTab === 'profile' ? 'page' : undefined}
                  className={`flex items-center justify-center w-12 h-12 rounded-full transition-all ${
                    activeTab === 'profile'
                      ? 'bg-black text-white shadow-[0_4px_14px_rgba(0,0,0,0.18)]'
                      : 'text-[#47464b] hover:text-[#1d1b18]'
                  }`}
                >
                  <CircleUserRound className="w-[21px] h-[21px]" />
                </button>
              </div>
            </div>
          </nav>
        )}

        {/* Simulate SMS Modal */}
        <SimulateSmsModal
          isOpen={isSimulateOpen}
          onClose={() => setIsSimulateOpen(false)}
          onSimulate={handleSimulateSms}
        />
      </div>
    </div>
  );
}
