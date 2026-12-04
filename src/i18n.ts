export type Lang = 'tr' | 'en' | 'de' | 'ar';

export const languages: { code: Lang; speech: string; label: string; flag: string }[] = [
  { code: 'tr', speech: 'tr-TR', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', speech: 'en-US', label: 'English', flag: '🇬🇧' },
  { code: 'de', speech: 'de-DE', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'ar', speech: 'ar-SA', label: 'العربية', flag: '🇸🇦' },
];

export function language(code: Lang) {
  return languages.find((item) => item.code === code) ?? languages[0];
}
