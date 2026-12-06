import type { CreatorBrief, StudioLanguage } from '../types';

export interface QuickPreset {
  label: string;
  brief: Partial<CreatorBrief>;
}

export const QUICK_PRESETS: Record<StudioLanguage, QuickPreset[]> = {
  English: [
    {
      label: 'How to Work Faster',
      brief: {
        niche: 'Productivity & Focus',
        audience: 'Remote workers, students, and busy creators',
        topic: '3 simple habits to work faster without burning out',
        duration: 30,
        tone: 'Direct, energetic, and actionable',
        ctaGoal: 'Save for tomorrow & Follow',
      },
    },
    {
      label: 'Speak English Confidently',
      brief: {
        niche: 'Spoken English & Communication',
        audience: 'Young professionals and college students',
        topic: 'How to stop translating in your head and speak English faster',
        duration: 30,
        tone: 'Encouraging and practical',
        ctaGoal: 'Save & Practice tonight',
      },
    },
    {
      label: 'AI Tools for Solo Creators',
      brief: {
        niche: 'Tech & Creator Workflow',
        audience: 'YouTubers, freelancers, and small business owners',
        topic: '3 free workflow tweaks to save 5 hours every week',
        duration: 60,
        tone: 'Sharp, clear, no-hype',
        ctaGoal: 'Comment your favorite tool',
      },
    },
    {
      label: 'Small Business Reel Offer',
      brief: {
        niche: 'Local Bakery & Cafe Brand',
        audience: 'Neighborhood food lovers aged 18–35',
        topic: 'Behind the scenes of our morning sourdough batch',
        duration: 15,
        tone: 'Warm, sensory, story-led',
        ctaGoal: 'Visit this weekend / DM to order',
      },
    },
  ],
  Hinglish: [
    {
      label: 'Kaam Fast Kaise Karein',
      brief: {
        niche: 'Productivity & Self-Growth',
        audience: 'Indian students aur working professionals',
        topic: '3 simple rules jisse 3 ghante ka kaam 1 ghante mein khatam hoga',
        duration: 30,
        tone: 'Relatable, fast-paced, energetic',
        ctaGoal: 'Save karo aur kal try karo',
      },
    },
    {
      label: 'Fluent English Tips',
      brief: {
        niche: 'Spoken English Coaching',
        audience: 'College students aur job seekers',
        topic: 'Bina grammar ratte English fluent bolne ke 3 daily habits',
        duration: 30,
        tone: 'Friendly aur motivating',
        ctaGoal: 'Follow for daily English practice',
      },
    },
    {
      label: 'Salary Se Saving Kaise Karein',
      brief: {
        niche: 'Personal Finance India',
        audience: 'First-jobbers aur young earners (21–30)',
        topic: '25,000 salary mein har mahine investment kaise start karein',
        duration: 60,
        tone: 'Honest, practical, simple math',
        ctaGoal: 'Share with a friend who needs this',
      },
    },
    {
      label: 'Gym Fat Loss Mistake',
      brief: {
        niche: 'Fitness & Nutrition',
        audience: 'Beginners starting fat loss journey',
        topic: 'Subah khali pet cardio karne se pehle yeh sach jaan lo',
        duration: 15,
        tone: 'Myth-busting aur crisp',
        ctaGoal: 'Save this Reel',
      },
    },
  ],
  Hindi: [
    {
      label: 'तेज़ी से काम करने के तरीके',
      brief: {
        niche: 'उत्पादकता और समय प्रबंधन',
        audience: 'छात्र और कामकाजी युवा',
        topic: 'बिना थके तेज़ी से काम पूरा करने के 3 आसान नियम',
        duration: 30,
        tone: 'स्पष्ट, ऊर्जावान और व्यावहारिक',
        ctaGoal: 'रील सेव करें और फॉलो करें',
      },
    },
    {
      label: 'अंग्रेज़ी बोलना कैसे सुधारें',
      brief: {
        niche: 'स्पोकन इंग्लिश और संचार कौशल',
        audience: 'हिंदी माध्यम के छात्र और नौकरी की तैयारी करने वाले युवा',
        topic: 'मन में अनुवाद किए बिना आत्मविश्वास से अंग्रेज़ी बोलने के 3 अभ्यास',
        duration: 30,
        tone: 'सरल और प्रोत्साहित करने वाला',
        ctaGoal: 'आज से अभ्यास शुरू करें',
      },
    },
    {
      label: 'छोटे व्यवसाय की मार्केटिंग',
      brief: {
        niche: 'लघु व्यवसाय और डिजिटल मार्केटिंग',
        audience: 'दुकानदार, बुटीक और स्थानीय ब्रांड मालिक',
        topic: 'कम बजट में रील्स से अपने स्थानीय ग्राहकों तक कैसे पहुँचें',
        duration: 60,
        tone: 'भरोसेमंद और उपयोगी',
        ctaGoal: 'अपना अनुभव कमेंट में लिखें',
      },
    },
    {
      label: 'सुबह की स्वस्थ आदत',
      brief: {
        niche: 'स्वास्थ्य और फिटनेस',
        audience: 'व्यस्त दिनचर्या वाले लोग',
        topic: 'सुबह उठते ही फोन देखने की जगह अपनाएं यह 5 मिनट की आदत',
        duration: 15,
        tone: 'सकारात्मक और संक्षिप्त',
        ctaGoal: 'परिवार के साथ शेयर करें',
      },
    },
  ],
};

export const LANGUAGE_META: Record<
  StudioLanguage,
  {
    shortLabel: string;
    nativeLabel: string;
    welcomeTitle: string;
    welcomeSub: string;
  }
> = {
  English: {
    shortLabel: 'English',
    nativeLabel: 'English',
    welcomeTitle: 'Short-form scripts, hooks, and live trend angles built to film.',
    welcomeSub:
      'Set your niche, audience, and target length on the left. Generate complete 15s, 30s, or 60s scripts, 3-second hooks, captions, Shorts ideas, or live search-grounded trend briefs.',
  },
  Hinglish: {
    shortLabel: 'Hinglish',
    nativeLabel: 'Hinglish',
    welcomeTitle: 'Creators ke liye ready-to-shoot Reels scripts, hooks aur trend research.',
    welcomeSub:
      'Apna niche, target audience aur duration select karein. Seconds mein natural Hinglish scripts, 3-second hooks, captions, aur verified trends paayein.',
  },
  Hindi: {
    shortLabel: 'Hindi',
    nativeLabel: 'हिन्दी',
    welcomeTitle: 'रील्स और शॉर्ट्स के लिए तुरंत शूट करने लायक स्क्रिप्ट और आइडियाज़।',
    welcomeSub:
      'बाईं ओर अपना विषय, दर्शक और समय चुनें। शुद्ध और सरल हिन्दी में स्क्रिप्ट, शुरुआती हुक, कैप्शन, हैशटैग और लाइव ट्रेंड रिसर्च तैयार करें।',
  },
};
