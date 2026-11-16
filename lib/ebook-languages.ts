export type EbookLanguage = {
  code: string;
  label: string;
  native: string;
  group: "Indian Languages" | "World Languages";
  rtl?: boolean;
};

export const EBOOK_LANGUAGES: EbookLanguage[] = [
  // Indian Languages
  { code: "en", label: "English (Original)", native: "English", group: "Indian Languages" },
  { code: "hinglish", label: "Hinglish", native: "Roman Hindi + English", group: "Indian Languages" },
  { code: "hi", label: "Hindi", native: "हिन्दी", group: "Indian Languages" },
  { code: "mr", label: "Marathi", native: "मराठी", group: "Indian Languages" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી", group: "Indian Languages" },
  { code: "ta", label: "Tamil", native: "தமிழ்", group: "Indian Languages" },
  { code: "te", label: "Telugu", native: "తెలుగు", group: "Indian Languages" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ", group: "Indian Languages" },
  { code: "ml", label: "Malayalam", native: "മലയാളം", group: "Indian Languages" },
  { code: "bn", label: "Bengali", native: "বাংলা", group: "Indian Languages" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ", group: "Indian Languages" },
  { code: "or", label: "Odia", native: "ଓଡ଼ିଆ", group: "Indian Languages" },
  { code: "as", label: "Assamese", native: "অসমীয়া", group: "Indian Languages" },
  { code: "ur", label: "Urdu", native: "اردو", group: "Indian Languages", rtl: true },
  { code: "ne", label: "Nepali", native: "नेपाली", group: "Indian Languages" },

  // World Languages
  { code: "ar", label: "Arabic", native: "العربية", group: "World Languages", rtl: true },
  { code: "es", label: "Spanish", native: "Español", group: "World Languages" },
  { code: "fr", label: "French", native: "Français", group: "World Languages" },
  { code: "de", label: "German", native: "Deutsch", group: "World Languages" },
  { code: "pt", label: "Portuguese", native: "Português", group: "World Languages" },
  { code: "ru", label: "Russian", native: "Русский", group: "World Languages" },
  { code: "zh-CN", label: "Chinese (Simplified)", native: "简体中文", group: "World Languages" },
  { code: "ja", label: "Japanese", native: "日本語", group: "World Languages" },
  { code: "ko", label: "Korean", native: "한국어", group: "World Languages" },
  { code: "id", label: "Indonesian", native: "Bahasa Indonesia", group: "World Languages" },
  { code: "ms", label: "Malay", native: "Bahasa Melayu", group: "World Languages" },
  { code: "th", label: "Thai", native: "ไทย", group: "World Languages" },
  { code: "vi", label: "Vietnamese", native: "Tiếng Việt", group: "World Languages" },
  { code: "tr", label: "Turkish", native: "Türkçe", group: "World Languages" },
  { code: "it", label: "Italian", native: "Italiano", group: "World Languages" },
  { code: "fa", label: "Persian", native: "فارسی", group: "World Languages", rtl: true },
];
