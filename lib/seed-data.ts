import type {
  CallShieldEntry,
  InboxMessage,
  MrakshakStats,
  QuickScanItem,
  ThreatFeedAlert,
} from './types';

export interface SmsSimulationPreset {
  id: string;
  label: string;
  tagHint: 'High Risk' | 'Caution' | 'Safe';
  sender: string;
  text: string;
  domainOrHandle: string;
  description: string;
}

export const SMS_SIMULATION_PRESETS: SmsSimulationPreset[] = [
  {
    id: 'preset-sbi-kyc',
    label: 'Fake SBI KYC',
    tagHint: 'High Risk',
    sender: 'AD-SBIKYC',
    domainOrHandle: 'sbi-kyc-verify-in.xyz',
    text: 'Dear Customer, your SBI YONO account will be suspended today due to incomplete PAN KYC. Update immediately at http://sbi-kyc-verify-in.xyz to avoid block.',
    description: 'Urgent bank suspension lure with lookalike .xyz link',
  },
  {
    id: 'preset-upi-refund',
    label: 'UPI Refund Trap',
    tagHint: 'High Risk',
    sender: '+91 89204 71822',
    domainOrHandle: '+91 89204 71822',
    text: 'Congratulations! Your cashback refund of Rs 4,999 is pending. Open GPay or PhonePe and enter your UPI PIN on the collect request to receive money.',
    description: 'Collect request trick asking for UPI PIN to receive funds',
  },
  {
    id: 'preset-delivery-link',
    label: 'Fake Delivery Link',
    tagHint: 'High Risk',
    sender: 'VK-INDPOST',
    domainOrHandle: 'indpost-track-fee.top',
    text: 'India Post: Parcel IN8849201 could not be delivered due to incomplete address. Update details & pay Rs 25 redelivery fee at https://indpost-track-fee.top',
    description: 'Parcel hold fee lure with suspicious .top domain',
  },
  {
    id: 'preset-genuine-bank',
    label: 'Genuine Bank Alert',
    tagHint: 'Safe',
    sender: 'AX-HDFCBK',
    domainOrHandle: 'hdfcbank.com',
    text: 'HDFC Bank: Rs 1,250.00 debited from A/c **4821 on 29-Nov via UPI to SWIGGY. Ref No 433219804112. Not you? Call 18002026161.',
    description: 'Authentic transaction debit alert with official toll-free helpline',
  },
];

export const INITIAL_INBOX_MESSAGES: InboxMessage[] = [
  {
    id: 'msg-elec-bill',
    sender: '+91 98402 12349',
    initials: '+91',
    timestamp: '11:02 PM',
    preview:
      'Urgent power disconnection alert asking for immediate UPI payment. Your electricity will be cut off tonight at 9:30 PM.',
    fullText:
      'URGENT ELECTRICITY DISCONNECTION NOTICE: Your power supply will be disconnected tonight at 9:30 PM due to unpaid bill update. Pay immediately via UPI to elect-officer92@axl or call +91 98402 12349. Attached: Bijli_Bill_Notice.jpg',
    category: 'flagged',
    riskLevel: 'High Risk',
    riskScore: 98,
    triageStatus: 'done',
    triageReason: 'Urgent disconnection threat with personal UPI VPA',
    isFeatured: true,
    attachmentName: 'Bijli_Bill_Notice.jpg',
    report: {
      id: 'rep-elec-bill',
      riskLevel: 'High Risk',
      riskScore: 98,
      headlineTitle: 'High Risk Indicators Detected',
      categorySubtitle: 'Electricity Disconnection Alert',
      summary:
        'Urgent power disconnection alert asking for immediate UPI payment to an unauthorized personal VPA instead of an official utility portal.',
      attachmentName: 'Bijli_Bill_Notice.jpg',
      attachmentLabel: 'Fake Attachment',
      highlightedUpiOrLink: 'elect-officer92@axl',
      redFlags: [
        'Forged electricity department stamp on notice image',
        'Unverified personal UPI handle (elect-officer92@axl)',
        'Reported phishing hotline number (+91 98402 12349)',
      ],
      safeNextSteps: [
        'Do not call the mobile number or transfer money to any personal UPI ID',
        'Check your actual bill status only inside your official DISCOM app or BBPS portal',
        'Block and report the sender if they press for immediate payment',
      ],
      officialHelpline: {
        name: 'Official Electricity Helpline',
        number: '19122',
        note: 'Call 19122 (Toll Free) to verify power status',
      },
      sourceText:
        'URGENT ELECTRICITY DISCONNECTION NOTICE: Your power supply will be disconnected tonight at 9:30 PM due to unpaid bill update. Pay immediately via UPI to elect-officer92@axl or call +91 98402 12349.',
      sourceSender: '+91 98402 12349',
      analyzedAt: 'Today, 11:02 PM',
      translations: {
        Kannada: {
          headlineTitle: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ಸೂಚಕಗಳು ಪತ್ತೆಯಾಗಿವೆ',
          categorySubtitle: 'ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಕಡಿತ ಎಚ್ಚರಿಕೆ',
          summary:
            'ಅಧಿಕೃತ ವಿದ್ಯುತ್ ಕಂಪನಿಯ ಬದಲು ಅನಧಿಕೃತ ವೈಯಕ್ತಿಕ ಯುಪಿಐ ವಿಳಾಸಕ್ಕೆ ಹಣ ಪಾವತಿಸಲು ಒತ್ತಾಯಿಸುವ ನಕಲಿ ವಿದ್ಯುತ್ ಕಡಿತ ಸಂದೇಶ.',
          redFlags: [
            'ನೋಟಿಸ್‌ನಲ್ಲಿ ನಕಲಿ ವಿದ್ಯುತ್ ಇಲಾಖೆಯ ಮೊಹರು ಬಳಕೆ',
            'ಅನಧಿಕೃತ ವೈಯಕ್ತಿಕ ಯುಪಿಐ ಹ್ಯಾಂಡಲ್ (elect-officer92@axl)',
            'ವರದಿಯಾಗಿರುವ ವಂಚಕರ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆ (+91 98402 12349)',
          ],
          safeNextSteps: [
            'ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ನೀಡಲಾದ ವೈಯಕ್ತಿಕ ಯುಪಿಐಗೆ ಹಣ ವರ್ಗಾಯಿಸಬೇಡಿ',
            'ನಿಮ್ಮ ವಿದ್ಯುತ್ ಬಿಲ್ ಬಾಕಿಯನ್ನು ಅಧಿಕೃತ ಬೆಸ್ಕಾಂ/ಎಸ್ಕಾಂ ಆಪ್ ಅಥವಾ ಬಿಬಿಪಿಎಸ್‌ನಲ್ಲಿ ಮಾತ್ರ ಪರಿಶೀಲಿಸಿ',
            'ವಂಚಕ ಕಳುಹಿಸಿದವರನ್ನು ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಿ ಹಾಗೂ 1930ಗೆ ದೂರು ನೀಡಿ',
          ],
          helplineNote: 'ಪರಿಶೀಲಿಸಲು 19122 (ಉಚಿತ ಸಹಾಯವಾಣಿ) ಗೆ ಕರೆ ಮಾಡಿ',
        },
        Hindi: {
          headlineTitle: 'उच्च जोखिम संकेतक पाए गए',
          categorySubtitle: 'बिजली कनेक्शन काटने की फर्जी चेतावनी',
          summary:
            'आधिकारिक बिजली बोर्ड के बजाय व्यक्तिगत यूपीआई आईडी पर तत्काल भुगतान मांगने वाला संदिग्ध एवं भ्रामक संदेश।',
          redFlags: [
            'नोटिस पर बिजली विभाग की जाली मोहर',
            'अनाधिकृत व्यक्तिगत यूपीआई आईडी (elect-officer92@axl)',
            'संदिग्ध धोखाधड़ी हेल्पलाइन नंबर (+91 98402 12349)',
          ],
          safeNextSteps: [
            'किसी भी निजी यूपीआई हैंडल पर पैसे ट्रांसफर न करें',
            'अपने बिल की स्थिति केवल आधिकारिक डिस्कॉम ऐप या सरकारी पोर्टल पर जांचें',
            'संदेश भेजने वाले को तुरंत ब्लॉक करें और 1930 पर रिपोर्ट करें',
          ],
          helplineNote: 'सत्यापन हेतु 19122 (टोल फ्री) पर कॉल करें',
        },
      },
    },
  },
  {
    id: 'msg-usps-customs',
    sender: 'USPS-Alert',
    initials: 'US',
    timestamp: '9:40 PM',
    preview:
      'Your package is on hold due to an unpaid customs fee. Confirm delivery details immediately to avoid return.',
    fullText:
      'USPS Express: Your package is on hold due to an unpaid customs fee of Rs 49. Confirm delivery details immediately at http://usps-parcel-customs-check.info to avoid return.',
    category: 'flagged',
    riskLevel: 'High Risk',
    riskScore: 94,
    triageStatus: 'done',
    triageReason: 'Fake courier customs hold with suspicious URL',
    attachmentName: 'Customs_Hold_Slip.pdf',
    report: {
      id: 'rep-usps-customs',
      riskLevel: 'High Risk',
      riskScore: 94,
      headlineTitle: 'High Risk Indicators Detected',
      categorySubtitle: 'Courier Customs Fee Lure',
      summary:
        'Impersonates a parcel carrier claiming a small unpaid fee to harvest card details or UPI credentials on a lookalike domain.',
      attachmentName: 'Customs_Hold_Slip.pdf',
      attachmentLabel: 'Suspicious Link',
      highlightedUpiOrLink: 'usps-parcel-customs-check.info',
      redFlags: [
        'Unofficial .info domain unrelated to postal services',
        'Creates artificial urgency ("immediately to avoid return")',
        'Requests online fee payment for an unrequested shipment',
      ],
      safeNextSteps: [
        'Do not tap the shortened or unfamiliar tracking link',
        'Verify any expected parcel only on the official merchant order page',
        'Quarantine the message and warn household members',
      ],
      officialHelpline: {
        name: 'National Cyber Crime Helpline',
        number: '1930',
        note: 'Call 1930 if card or UPI details were entered',
      },
      sourceText:
        'USPS Express: Your package is on hold due to an unpaid customs fee of Rs 49. Confirm delivery details immediately at http://usps-parcel-customs-check.info to avoid return.',
      sourceSender: 'USPS-Alert',
      analyzedAt: 'Today, 9:40 PM',
      translations: {
        Kannada: {
          headlineTitle: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ಸೂಚಕಗಳು ಪತ್ತೆಯಾಗಿವೆ',
          categorySubtitle: 'ಪಾರ್ಸೆಲ್ ಕಸ್ಟಮ್ಸ್ ಶುಲ್ಕದ ನಕಲಿ ಸಂದೇಶ',
          summary:
            'ಪಾರ್ಸೆಲ್ ಬಿಡುಗಡೆಗಾಗಿ ಸಣ್ಣ ಮೊತ್ತ ಪಾವತಿಸುವಂತೆ ವಂಚಿಸಿ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ವಿವರಗಳನ್ನು ಕದಿಯುವ ನಕಲಿ ಕೊರಿಯರ್ ಸಂದೇಶ.',
          redFlags: [
            'ಅನಧಿಕೃತ .info ಡೊಮೇನ್ ಲಿಂಕ್ ಬಳಕೆ',
            'ತಕ್ಷಣ ಪಾವತಿಸದಿದ್ದರೆ ಹಿಂತಿರುಗಿಸಲಾಗುವುದು ಎಂಬ ನಕಲಿ ಆತಂಕ',
            'ನೀವು ಆರ್ಡರ್ ಮಾಡಿರದ ಪಾರ್ಸೆಲ್‌ಗೆ ಹಣ ಪಾವತಿಸುವಂತೆ ಬೇಡಿಕೆ',
          ],
          safeNextSteps: [
            'ಅಪರಿಚಿತ ಲಿಂಕ್ ಅನ್ನು ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ',
            'ನಿಮ್ಮ ಆರ್ಡರ್ ವಿವರವನ್ನು ಅಧಿಕೃತ ಶಾಪಿಂಗ್ ಆಪ್‌ನಲ್ಲಿ ಮಾತ್ರ ನೋಡಿ',
            'ಸಂದೇಶವನ್ನು ಕ್ವಾರಂಟೈನ್ ಮಾಡಿ ಮನೆಯವರಿಗೆ ಎಚ್ಚರಿಕೆ ನೀಡಿ',
          ],
          helplineNote: 'ಸಹಾಯಕ್ಕಾಗಿ ಸೈಬರ್ ಕ್ರೈಂ 1930ಗೆ ಕರೆ ಮಾಡಿ',
        },
        Hindi: {
          headlineTitle: 'उच्च जोखिम संकेतक पाए गए',
          categorySubtitle: 'पार्सल सीमा शुल्क का फर्जी संदेश',
          summary:
            'पार्सल रोककर छोटे शुल्क के बहाने बैंक विवरण और यूपीआई चुराने वाली नकली कूरियर वेबसाइट का लिंक।',
          redFlags: [
            'अनाधिकृत .info डोमेन लिंक',
            'तुरंत कार्रवाई न करने पर पार्सल लौटने का झूठा डर',
            'अपरिचित शिपमेंट के लिए ऑनलाइन शुल्क की मांग',
          ],
          safeNextSteps: [
            'संदिग्ध ट्रैकिंग लिंक पर बिल्कुल क्लिक न करें',
            'पार्सल की पुष्टि केवल मूल मर्चेंट पोर्टल से करें',
            'संदेश को ब्लॉक करें और परिजनों को सतर्क करें',
          ],
          helplineNote: 'मदद हेतु 1930 साइबर हेल्पलाइन पर कॉल करें',
        },
      },
    },
  },
  {
    id: 'msg-sarah-khan',
    sender: 'Sarah Khan',
    initials: 'SK',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC2xqzBnPErn5Er8wvtWXoGyLX0_AHitAxz8Rp7myNiZmi2us-DO0-NznpjW59LCjRMjnSvnL0JX4aeqZi3BxyISga-1t3WHN2kY0BnMUAOcKz6hKvdwPgXt41efBLL1i7TEZYpVn1NKp28sXszQdn2igSbon9-OcG0bfNhH6qs8bdp_LUn_J0fuVoysi_E0Yf_sAelM5ZmXJ7w4QOCy3ZgTQPhwO1YyuR7RQMziHM',
    timestamp: '10:14 AM',
    preview: 'Your one-time verification code is 482913.',
    fullText:
      'Hi, your one-time verification code for the shared family cloud album is 482913. Let me know if it expires.',
    category: 'safe',
    riskLevel: 'Safe',
    riskScore: 3,
    triageStatus: 'done',
    triageReason: 'Known contact with no payment links or coercion',
    report: {
      id: 'rep-sarah-khan',
      riskLevel: 'Safe',
      riskScore: 3,
      headlineTitle: 'No Immediate Risk Indicators',
      categorySubtitle: 'Personal OTP Verification',
      summary:
        'Standard one-time verification code from a known contact. No phishing links, payment requests, or coercive pressure detected.',
      redFlags: [
        'No external links or malicious APK downloads attached',
        'No bank account, UPI PIN, or remote app installation requested',
      ],
      safeNextSteps: [
        'Never forward one-time codes to unknown third parties',
        'Confirm directly with Sarah if you did not request this shared album login',
      ],
      officialHelpline: {
        name: 'Consumer Digital Awareness',
        number: '1930',
        note: 'Call 1930 (Toll Free) for cyber assistance',
      },
      sourceText:
        'Hi, your one-time verification code for the shared family cloud album is 482913. Let me know if it expires.',
      sourceSender: 'Sarah Khan',
      analyzedAt: 'Today, 10:14 AM',
      translations: {
        Kannada: {
          headlineTitle: 'ಯಾವುದೇ ತುರ್ತು ಅಪಾಯದ ಸೂಚಕಗಳಿಲ್ಲ',
          categorySubtitle: 'ವೈಯಕ್ತಿಕ ಒಟಿಪಿ ದೃಢೀಕರಣ',
          summary:
            'ಪರಿಚಿತ ಸಂಪರ್ಕದಿಂದ ಬಂದಿರುವ ಸಾಮಾನ್ಯ ಪರಿಶೀಲನಾ ಕೋಡ್. ಯಾವುದೇ ಮೋಸದ ಲಿಂಕ್ ಅಥವಾ ಹಣದ ಬೇಡಿಕೆ ಇಲ್ಲ.',
          redFlags: [
            'ಯಾವುದೇ ಹೊರಗಿನ ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಅಥವಾ ಎಪಿಕೆ ಫೈಲ್ ಇಲ್ಲ',
            'ಬ್ಯಾಂಕ್ ಪಿನ್ ಅಥವಾ ಹಣ ವರ್ಗಾವಣೆ ಬೇಡಿಕೆ ಇಲ್ಲ',
          ],
          safeNextSteps: [
            'ಒಟಿಪಿ ಕೋಡ್‌ಗಳನ್ನು ಅಪರಿಚಿತರಿಗೆ ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ',
            'ಅಗತ್ಯವಿದ್ದರೆ ನಿಮ್ಮ ಸಂಪರ್ಕಿತ ವ್ಯಕ್ತಿಯನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ',
          ],
          helplineNote: 'ಯಾವುದೇ ಸಂದೇಹಕ್ಕೆ 1930ಗೆ ಸಂಪರ್ಕಿಸಿ',
        },
        Hindi: {
          headlineTitle: 'कोई तात्कालिक जोखिम संकेतक नहीं',
          categorySubtitle: 'व्यक्तिगत ओटीपी सत्यापन',
          summary:
            'परिचित संपर्क से आया सामान्य सत्यापन कोड। कोई फर्जी लिंक या वित्तीय मांग नहीं पाई गई।',
          redFlags: [
            'कोई बाहरी संदिग्ध लिंक या एपीके फ़ाइल नहीं है',
            'बैंक पिन या पैसे ट्रांसफर करने की कोई मांग नहीं है',
          ],
          safeNextSteps: [
            'ओटीपी कोड किसी भी अज्ञात व्यक्ति को न बताएं',
            'यदि आपने कोड का अनुरोध नहीं किया है तो संपर्ककर्ता से पुष्टि करें',
          ],
          helplineNote: 'साइबर सहायता के लिए 1930 पर संपर्क करें',
        },
      },
    },
  },
  {
    id: 'msg-alex-hales',
    sender: 'Alex Hales',
    initials: 'AH',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD0EUXbNoehQ_eN830Ioa14av5NWLGhsDJLq3tiV-6sLkRKh3pWHCDUD72xMXKyAGq5JkCRkOvsjpPUMgoqZ_uiSSoZABHxP5YBB8dKQ-OiVqS6YRgUFN9OwKXlPQuikDXBWwOw4aHAa6-6rnawRA7_zCTu2TThov0XpRbMZtoijeloEaCon8TESx9ZXkXGvSLbDcJNIZHhrnZEhJ5tyEAXG-41477Ug1G9fx49TyM',
    timestamp: 'Friday',
    preview: 'Your ride with Miguel is arriving in 2 minutes.',
    fullText:
      'Your ride with Miguel is arriving in 2 minutes at Gate 3. Vehicle KA-01-AB-4012.',
    category: 'safe',
    riskLevel: 'Safe',
    riskScore: 4,
    triageStatus: 'done',
    triageReason: 'Standard ride pickup update with no suspicious URLs',
    report: {
      id: 'rep-alex-hales',
      riskLevel: 'Safe',
      riskScore: 4,
      headlineTitle: 'No Immediate Risk Indicators',
      categorySubtitle: 'Ride Hailing Update',
      summary:
        'Legitimate transport pickup notification with vehicle registration details. Contains no external links, UPI requests, or credential traps.',
      redFlags: [
        'No suspicious web links or unknown attachments',
        'Standard trip dispatch notification format',
      ],
      safeNextSteps: [
        'Verify vehicle registration number KA-01-AB-4012 before boarding',
        'Keep trip sharing enabled with trusted family members',
      ],
      officialHelpline: {
        name: 'Transport & Safety Support',
        number: '112',
        note: 'Emergency Response Support System (112)',
      },
      sourceText:
        'Your ride with Miguel is arriving in 2 minutes at Gate 3. Vehicle KA-01-AB-4012.',
      sourceSender: 'Alex Hales',
      analyzedAt: 'Friday, 3:20 PM',
      translations: {
        Kannada: {
          headlineTitle: 'ಯಾವುದೇ ತುರ್ತು ಅಪಾಯದ ಸೂಚಕಗಳಿಲ್ಲ',
          categorySubtitle: 'ಕ್ಯಾಬ್ ಸವಾರಿ ಮಾಹಿತಿ',
          summary:
            'ವಾಹನ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಬಂದಿರುವ ಅಧಿಕೃತ ಪ್ರಯಾಣದ ಮಾಹಿತಿ ಸಂದೇಶ. ಯಾವುದೇ ಮೋಸದ ಲಿಂಕ್ ಇಲ್ಲ.',
          redFlags: [
            'ಯಾವುದೇ ಅನುಮಾನಾಸ್ಪದ ವೆಬ್ ಲಿಂಕ್ ಅಥವಾ ಅಟ್ಯಾಚ್ಮೆಂಟ್ ಇಲ್ಲ',
            'ಸಾಮಾನ್ಯ ಸವಾರಿ ಆಗಮನದ ಅಧಿಕೃತ ವಿವರ',
          ],
          safeNextSteps: [
            'ಹತ್ತುವ ಮೊದಲು ವಾಹನದ ಸಂಖ್ಯೆ KA-01-AB-4012 ಸರಿಯಾಗಿದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ',
            'ಪ್ರಯಾಣದ ಲೈವ್ ಲೊಕೇಶನ್ ಅನ್ನು ಕುಟುಂಬಸ್ಥರೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಿ',
          ],
          helplineNote: 'ತುರ್ತು ಸಹಾಯಕ್ಕೆ 112 ಕರೆ ಮಾಡಿ',
        },
        Hindi: {
          headlineTitle: 'कोई तात्कालिक जोखिम संकेतक नहीं',
          categorySubtitle: 'सवारी आगमन सूचना',
          summary:
            'वाहन नंबर के साथ वैध यात्रा पिकअप सूचना। इसमें कोई संदिग्ध लिंक या भुगतान का जाल नहीं है।',
          redFlags: [
            'कोई बाहरी लिंक या संदिग्ध अटैचमेंट नहीं है',
            'सामान्य यात्रा सूचना प्रारूप',
          ],
          safeNextSteps: [
            'सवारी में बैठने से पहले गाड़ी संख्या KA-01-AB-4012 की पुष्टि करें',
            'सुरक्षा हेतु अपनी लाइव लोकेशन परिजनों के साथ साझा करें',
          ],
          helplineNote: 'आपातकालीन सहायता के लिए 112 डायल करें',
        },
      },
    },
  },
  {
    id: 'msg-speedpost-apk',
    sender: 'IND-SPDPST',
    initials: 'SP',
    timestamp: 'Saturday',
    preview:
      'Download SpeedPost_Track.apk to verify delivery address for your pending parcel.',
    fullText:
      'SpeedPost Dispatch: Download and install SpeedPost_Track.apk from http://103.42.88.19/SpeedPost_Track.apk to confirm your parcel slot.',
    category: 'flagged',
    riskLevel: 'High Risk',
    riskScore: 92,
    triageStatus: 'done',
    triageReason: 'Raw IP link attempting Android APK sideload',
    attachmentName: 'SpeedPost_Track.apk',
    report: {
      id: 'rep-speedpost-apk',
      riskLevel: 'High Risk',
      riskScore: 92,
      headlineTitle: 'High Risk Indicators Detected',
      categorySubtitle: 'Malicious APK Sideload Alert',
      summary:
        'Deceptive postal message directing user to download an external Android .apk package from a raw IP address. Sideloaded APKs can hijack SMS OTPs.',
      attachmentName: 'SpeedPost_Track.apk',
      attachmentLabel: 'Unverified APK',
      highlightedUpiOrLink: '103.42.88.19/SpeedPost_Track.apk',
      redFlags: [
        'Requests downloading an .apk file outside the official Google Play Store',
        'Hosted on a bare numeric IP address (103.42.88.19) rather than indiapost.gov.in',
        'Known trojan delivery pattern targeting mobile banking and SMS access',
      ],
      safeNextSteps: [
        'Never install APK files sent via SMS or messaging apps',
        'If already downloaded or installed, turn on Airplane Mode and remove the app immediately',
        'Report this raw IP link on Chakshu (sancharsaathi.gov.in) and Cyber Crime portal (1930)',
      ],
      officialHelpline: {
        name: 'National Cyber Crime Helpline',
        number: '1930',
        note: 'Call 1930 immediately if the APK was installed',
      },
      sourceText:
        'SpeedPost Dispatch: Download and install SpeedPost_Track.apk from http://103.42.88.19/SpeedPost_Track.apk to confirm your parcel slot.',
      sourceSender: 'IND-SPDPST',
      analyzedAt: 'Saturday, 11:15 AM',
      translations: {
        Kannada: {
          headlineTitle: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ಸೂಚಕಗಳು ಪತ್ತೆಯಾಗಿವೆ',
          categorySubtitle: 'ಅಪಾಯಕಾರಿ ಎಪಿಕೆ ಡೌನ್‌ಲೋಡ್ ಎಚ್ಚರಿಕೆ',
          summary:
            'ಅಪರಿಚಿತ ಐಪಿ ವಿಳಾಸದಿಂದ ಆಂಡ್ರಾಯ್ಡ್ ಎಪಿಕೆ ಫೈಲ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಪ್ರೇರೇಪಿಸುವ ವಂಚನೆಯ ಸಂದೇಶ. ಇದು ಬ್ಯಾಂಕ್ ಒಟಿಪಿ ಕದಿಯುವ ತಂತ್ರಾಂಶವಾಗಿದೆ.',
          redFlags: [
            'ಗೂಗಲ್ ಪ್ಲೇ ಸ್ಟೋರ್ ಬದಲಿಗೆ ಅಪರಿಚಿತ ಎಪಿಕೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಕೋರಿಕೆ',
            'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಡೊಮೇನ್ ಬದಲು ಅಸುರಕ್ಷಿತ ಐಪಿ ವಿಳಾಸದ ಬಳಕೆ',
            'ಮೊಬೈಲ್ ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಒಟಿಪಿ ಕದಿಯುವ ಸಾಫ್ಟ್‌ವೇರ್ ಶಂಕೆ',
          ],
          safeNextSteps: [
            'ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ಎಸ್ಎಂಎಸ್‌ನಲ್ಲಿ ಬಂದ ಎಪಿಕೆ ಫೈಲ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ',
            'ಈಗಾಗಲೇ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿದ್ದರೆ ತಕ್ಷಣ ಏರ್‌ಪ್ಲೇನ್ ಮೋಡ್ ಆನ್ ಮಾಡಿ ಅನ್‌ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
            'ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಂ 1930 ಗೆ ದೂರು ದಾಖಲಿಸಿ',
          ],
          helplineNote: 'ತುರ್ತು ಸೈಬರ್ ಸಹಾಯಕ್ಕೆ 1930 ಗೆ ಕರೆ ಮಾಡಿ',
        },
        Hindi: {
          headlineTitle: 'उच्च जोखिम संकेतक पाए गए',
          categorySubtitle: 'खतरनाक एपीके डाउनलोड चेतावनी',
          summary:
            'अज्ञात आईपी पते से संदिग्ध एंड्रॉइड एपीके फ़ाइल डाउनलोड कराने का प्रयास। ऐसी फाइलें बैंक ओटीपी और संवेदनशील डेटा चुरा सकती हैं।',
          redFlags: [
            'प्ले स्टोर के बाहर अनधिकृत एपीके इंस्टॉल करने का अनुरोध',
            'सरकारी डाक पोर्टल के बजाय अज्ञात संख्यात्मक आईपी एड्रेस',
            'एसएमएस और वित्तीय डेटा हैक करने वाला वायरस पैटर्न',
          ],
          safeNextSteps: [
            'संदेश में आए किसी भी एपीके लिंक को कभी डाउनलोड न करें',
            'यदि गलती से इंस्टॉल हो गया है तो फोन को तुरंत एयरप्लेन मोड में डालकर ऐप अनइंस्टॉल करें',
            '1930 साइबर हेल्पलाइन पर तत्काल सूचना दें',
          ],
          helplineNote: 'सहायता हेतु 1930 पर तुरंत कॉल करें',
        },
      },
    },
  },
  {
    id: 'msg-sbi-genuine',
    sender: 'AD-SBIINB',
    initials: 'SB',
    timestamp: 'Thursday',
    preview:
      'Dear Customer, Rs 2,400.00 credited to your A/c XX3910 by NEFT. Bal Rs 38,410.50.',
    fullText:
      'SBI Alert: Rs 2,400.00 credited to your A/c XX3910 on 27-Nov via NEFT Ref SBIN00481920. Available balance Rs 38,410.50. Never share OTP/PIN with anyone.',
    category: 'safe',
    riskLevel: 'Safe',
    riskScore: 2,
    triageStatus: 'done',
    triageReason: 'Official DLT bank header with no external URL',
    report: {
      id: 'rep-sbi-genuine',
      riskLevel: 'Safe',
      riskScore: 2,
      headlineTitle: 'No Immediate Risk Indicators',
      categorySubtitle: 'Verified Banking Credit Alert',
      summary:
        'Legitimate bank credit SMS from an authorized DLT registered telecom header. Contains standard masked account digits and no dubious payment links.',
      redFlags: [
        'Sent from official registered financial DLT header (AD-SBIINB)',
        'Masked account number (**3910) following standard RBI privacy guidelines',
        'Includes explicit fraud warning advice without asking for any action',
      ],
      safeNextSteps: [
        'Confirm the credit balance inside your official YONO SBI app or passbook',
        'Remember that banks never ask for OTP, debit card PIN, or CVV over the phone',
      ],
      officialHelpline: {
        name: 'State Bank of India Helpline',
        number: '1800112211',
        note: 'Call 1800 11 2211 (Toll Free) for banking queries',
      },
      sourceText:
        'SBI Alert: Rs 2,400.00 credited to your A/c XX3910 on 27-Nov via NEFT Ref SBIN00481920. Available balance Rs 38,410.50. Never share OTP/PIN with anyone.',
      sourceSender: 'AD-SBIINB',
      analyzedAt: 'Thursday, 5:45 PM',
      translations: {
        Kannada: {
          headlineTitle: 'ಯಾವುದೇ ತುರ್ತು ಅಪಾಯದ ಸೂಚಕಗಳಿಲ್ಲ',
          categorySubtitle: 'ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಜಮೆ ಎಚ್ಚರಿಕೆ',
          summary:
            'ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಹೆಡರ್‌ನಿಂದ ಬಂದಿರುವ ನೈಜ ಬ್ಯಾಂಕಿಂಗ್ ಸಂದೇಶ. ಯಾವುದೇ ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಅಥವಾ ಒಟಿಪಿ ಬೇಡಿಕೆ ಇಲ್ಲ.',
          redFlags: [
            'ಅಧಿಕೃತ ಟೆಲಿಕಾಂ ಡಿಎಲ್‌ಟಿ ಹೆಡರ್ (AD-SBIINB) ಬಳಕೆ',
            'ಆರ್‌ಬಿಐ ನಿಯಮದಂತೆ ಸುರಕ್ಷಿತ ಮುಖವಾಡದ ಖಾತೆ ಸಂಖ್ಯೆ (**3910)',
            'ಒಟಿಪಿ ಹಂಚಿಕೊಳ್ಳದಂತೆ ಅಧಿಕೃತ ಸುರಕ್ಷತಾ ಜಾಗೃತಿ ಮಾಹಿತಿ',
          ],
          safeNextSteps: [
            'ಅಧಿಕೃತ ಯೋನೋ ಎಸ್ಬಿಐ ಆಪ್‌ನಲ್ಲಿ ಬ್ಯಾಂಕ್ ಬ್ಯಾಲೆನ್ಸ್ ಪರಿಶೀಲಿಸಿ',
            'ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಗಳು ಒಟಿಪಿ ಅಥವಾ ಕಾರ್ಡ್ ಪಿನ್ ಕೇಳುವುದಿಲ್ಲ ಎಂಬುದನ್ನು ನೆನಪಿಡಿ',
          ],
          helplineNote: 'ಎಸ್ಬಿಐ ಗ್ರಾಹಕ ಸೇವೆಗೆ 1800 11 2211 ಕರೆ ಮಾಡಿ',
        },
        Hindi: {
          headlineTitle: 'कोई तात्कालिक जोखिम संकेतक नहीं',
          categorySubtitle: 'सत्यापित बैंक क्रेडिट अलर्ट',
          summary:
            'अधिकृत बैंक टेलीकॉम हेडर से प्राप्त प्रामाणिक बैंक संदेश। इसमें कोई संदिग्ध लिंक या व्यक्तिगत जानकारी की मांग नहीं है।',
          redFlags: [
            'पंजीकृत वित्तीय डीएलटी हेडर (AD-SBIINB) से प्रेषित',
            'आरबीआई नियमों के तहत सुरक्षित छुपाया गया खाता नंबर',
            'धोखाधड़ी से बचाव हेतु मानक सुरक्षा सलाह शामिल',
          ],
          safeNextSteps: [
            'आधिकारिक योनो ऐप या पासबुक में राशि की पुष्टि करें',
            'याद रखें कि बैंक कभी भी फोन पर ओटीपी या पिन नहीं मांगते',
          ],
          helplineNote: 'एसबीआई हेल्पलाइन 1800 11 2211 (टोल फ्री)',
        },
      },
    },
  },
];

export const INITIAL_QUICK_SCANS: QuickScanItem[] = [
  {
    id: 'qs-elec-qr',
    title: 'Electricity Bill QR',
    subtitle: 'Forwarded UPI intent link detected as fake nodal gateway',
    iconType: 'qr',
    riskLevel: 'High Risk',
    riskScore: 97,
    timestamp: 'Today',
    report: INITIAL_INBOX_MESSAGES[0].report!,
  },
  {
    id: 'qs-sarah-sms',
    title: 'Sarah Khan SMS',
    subtitle: 'Personal 6-digit one-time code verification from known channel',
    iconType: 'sms',
    riskLevel: 'Safe',
    riskScore: 3,
    timestamp: 'Today',
    report: INITIAL_INBOX_MESSAGES[2].report!,
  },
  {
    id: 'qs-speedpost-apk',
    title: 'SpeedPost Dispatch APK',
    subtitle: 'Sideloaded package contains background SMS forwarder',
    iconType: 'apk',
    riskLevel: 'High Risk',
    riskScore: 92,
    timestamp: 'Today',
    report: INITIAL_INBOX_MESSAGES[4].report!,
  },
];

export const INITIAL_CALL_SHIELD_ENTRIES: CallShieldEntry[] = [
  {
    id: 'call-1',
    callerLabel: 'Fake TRAI / SIM Block IVR',
    phoneNumber: '+91 98402 12349',
    timestamp: '11:08 PM',
    riskLevel: 'High Risk',
    riskScore: 95,
    summary:
      'Automated voice claim stating mobile number will be disconnected in 2 hours unless Aadhaar KYC is verified.',
    blocked: true,
  },
  {
    id: 'call-2',
    callerLabel: 'Unverified Credit Card Desk',
    phoneNumber: '+91 74110 39281',
    timestamp: 'Yesterday',
    riskLevel: 'Caution',
    riskScore: 68,
    summary:
      'Offers reward points redemption requiring card CVV and OTP confirmation over phone.',
    blocked: false,
  },
  {
    id: 'call-3',
    callerLabel: 'HDFC Bank Official Support',
    phoneNumber: '1800 202 6161',
    timestamp: '28 Nov',
    riskLevel: 'Safe',
    riskScore: 4,
    summary: 'Verified toll-free banking customer service helpline.',
    blocked: false,
  },
];

export const INITIAL_THREAT_FEED: ThreatFeedAlert[] = [
  {
    id: 'feed-1',
    title: 'Electricity Bill Disconnection VPA Trap',
    regionTag: 'Nationwide · Utility',
    summary:
      'Fraudsters send fake DISCOM disconnection notices at night and ask users to pay via personal @axl / @ybl UPI handles.',
    sender: '+91 98402 12349',
    sampleMessage:
      'Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because your previous month bill was not updated. Immediately call 9840212349 or pay Rs 12 to elect-officer92@axl.',
    riskLevel: 'High Risk',
    riskScore: 98,
    reportedCount: '4.2k reports this week',
  },
  {
    id: 'feed-2',
    title: 'UPI Cashback Collect Request Scam',
    regionTag: 'UPI Payments · High Alert',
    summary:
      'Victims receive a "cashback reward" message and are tricked into entering their UPI PIN on an incoming Collect Request — which actually debits money.',
    sender: '+91 89204 71822',
    sampleMessage:
      'You won Rs 4,999 festival cashback! Accept the pending UPI collect request in GPay and enter your 4/6-digit UPI PIN to credit your bank account.',
    riskLevel: 'High Risk',
    riskScore: 96,
    reportedCount: '3.1k reports this week',
  },
  {
    id: 'feed-3',
    title: 'Fake Bank PAN / YONO KYC Suspension',
    regionTag: 'Banking · Phishing',
    summary:
      'SMS messages claim your netbanking or YONO account is frozen and direct you to a .xyz or .top form asking for netbanking password and debit card PIN.',
    sender: 'AD-SBIKYC',
    sampleMessage:
      'Dear Customer, your SBI YONO account will be suspended within 2 hours due to incomplete PAN KYC. Update immediately at http://sbi-kyc-verify-in.xyz',
    riskLevel: 'High Risk',
    riskScore: 97,
    reportedCount: '5.8k reports this week',
  },
];

export const INITIAL_STATS: MrakshakStats = {
  totalScans: 18,
  stage1Triages: 14,
  stage2Analyses: 4,
  threatsQuarantined: 2,
};
