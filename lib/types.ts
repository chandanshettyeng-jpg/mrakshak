export type RiskLevel = 'Safe' | 'Caution' | 'High Risk';

export type LanguageCode = 'English' | 'Kannada' | 'Hindi';

export type AppTab = 'inbox' | 'calls' | 'scanner' | 'feed' | 'profile';

export interface TranslatedReportContent {
  headlineTitle: string;
  categorySubtitle: string;
  summary: string;
  redFlags: string[];
  safeNextSteps: string[];
  helplineNote: string;
}

export interface ThreatReport {
  id: string;
  riskLevel: RiskLevel;
  riskScore: number;
  headlineTitle: string;
  categorySubtitle: string;
  summary: string;
  attachmentName?: string;
  attachmentLabel?: string;
  highlightedUpiOrLink?: string;
  redFlags: string[];
  safeNextSteps: string[];
  officialHelpline: {
    name: string;
    number: string;
    note: string;
  };
  sourceText: string;
  sourceSender?: string;
  analyzedAt: string;
  translations?: Partial<Record<LanguageCode, TranslatedReportContent>>;
}

export interface InboxMessage {
  id: string;
  sender: string;
  initials: string;
  avatarUrl?: string;
  timestamp: string;
  preview: string;
  fullText: string;
  category: 'flagged' | 'safe';
  riskLevel: RiskLevel;
  riskScore: number;
  triageStatus: 'idle' | 'scanning' | 'done' | 'error';
  triageReason?: string;
  quarantined?: boolean;
  dismissed?: boolean;
  blocked?: boolean;
  isFeatured?: boolean;
  attachmentName?: string;
  report?: ThreatReport;
}

export interface QuickScanItem {
  id: string;
  title: string;
  subtitle: string;
  iconType: 'qr' | 'sms' | 'apk' | 'image' | 'link' | 'phone';
  riskLevel: RiskLevel;
  riskScore: number;
  timestamp: string;
  report: ThreatReport;
}

export interface CallShieldEntry {
  id: string;
  callerLabel: string;
  phoneNumber: string;
  timestamp: string;
  riskLevel: RiskLevel;
  riskScore: number;
  summary: string;
  blocked: boolean;
}

export interface ThreatFeedAlert {
  id: string;
  title: string;
  regionTag: string;
  summary: string;
  sampleMessage: string;
  sender: string;
  riskLevel: RiskLevel;
  riskScore: number;
  reportedCount: string;
}

export interface MrakshakStats {
  totalScans: number;
  stage1Triages: number;
  stage2Analyses: number;
  threatsQuarantined: number;
}
