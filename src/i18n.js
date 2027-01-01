import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import traditional from './locales/zh-Hant.json';
import simplified from './locales/zh-Hans.json';

export const languages = { en: 'English', 'zh-Hant': '繁體中文', 'zh-Hans': '简体中文' };
const storageKey = 'ms-flowers.language';
let language = 'en';
try {
  const saved = localStorage.getItem(storageKey);
  if (Object.hasOwn(languages, saved)) language = saved;
} catch { /* Storage may be disabled. */ }

i18n.on('languageChanged', code => {
  document.documentElement.lang = code;
  document.title = 'MS Flowers — ' + i18n.t('studio');
  try { localStorage.setItem(storageKey, code); } catch { /* Session only. */ }
});

i18n.use(initReactI18next).init({
  lng: language,
  fallbackLng: 'en',
  supportedLngs: Object.keys(languages),
  load: 'currentOnly',
  resources: {
    en: { translation: en },
    'zh-Hant': { translation: traditional },
    'zh-Hans': { translation: simplified },
  },
  interpolation: { escapeValue: false },
});

export default i18n;
