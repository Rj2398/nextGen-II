import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';

import en from './locales/en.json';
import ar from './locales/ar.json';

const resources = {
  en: {translation: en},
  ar: {translation: ar},
};

const LANGUAGE_KEY = 'APP_LANGUAGE';

const getStoredLanguage = async () => {
  const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
  return savedLang || RNLocalize.getLocales()[0]?.languageCode || 'en';
};

getStoredLanguage().then(lang => {
  i18n.use(initReactI18next).init({
    resources,
    lng: lang,
    fallbackLng: 'en',
    interpolation: {escapeValue: false},
  });
});

export const setAppLanguage = async lang => {
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
  i18n.changeLanguage(lang);
};

export default i18n;
