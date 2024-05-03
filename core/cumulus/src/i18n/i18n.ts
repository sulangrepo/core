import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationJson from './translation.json';
import { DEFAULT_LANGUAGE } from '../utils/Constants';

const normalizeTranslationJson = (json: any): {translationData: any} => {
    // Deep clone the default translation data
    const defaultTranslation = JSON.parse(JSON.stringify(json.default));
    return {
        translationData: defaultTranslation,
    };
};

const { translationData } = normalizeTranslationJson(translationJson);

i18n.use(initReactI18next).init({
    resources    : translationData,
    lng          : DEFAULT_LANGUAGE.code,
    fallbackLng  : DEFAULT_LANGUAGE.code,
    defaultNS    : 'sulang',
    fallbackNS   : 'sulang',
    keySeparator : false,
    interpolation: {
        escapeValue: false,
    },
});

export { i18n };
