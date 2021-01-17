import { TFunction } from 'i18next';
/* eslint-disable no-useless-escape */
import { Language } from '../entities/API';
import { getLanguageByCode } from './Utils';
// Sulang constants in the frontend (links, datasets, vars, etc)

// Links
export const APP_TITLE: string = 'sulang.io';
export const HOMEPAGE: string = 'https://sulang.io';
export const INSTAGRAM_LINK: string = 'https://www.instagram.com/sulang.japanese';
export const FACEBOOK_GROUP_LINK: string = 'https://www.facebook.com/groups/508856099545125/';
export const MAIL_TO_REF: string = 'mailto:info@sulang.io';
export const MEDIUM_LINK: string = 'https://medium.com/@nihongolingo';
export const TERMS_AND_CONDITIONS: string = 'https://www.termsfeed.com/terms-conditions/bb3690e60f5c09d1f88195f38a08311b';
export const PRIVACY_POLICY: string = 'https://www.iubenda.com/privacy-policy/23587968';
export const COOKIE_POLICY: string = 'https://www.iubenda.com/privacy-policy/23587968/cookie-policy';
export const S3_SOUND_PREFIX: string = 'https://sulang-words.s3-us-west-2.amazonaws.com/';
export const S3_SFX_PREFIX: string = 'https://sulang-sfx.s3-us-west-2.amazonaws.com/';
export const MATT_LINKEDIN: string = 'https://www.linkedin.com/in/mattthewong/';
export const MATT_GITHUB: string = 'https://github.com/mattthewong';
export const DEEDEE_LINKEDIN: string = 'https://www.linkedin.com/in/deedee-seojung-kwon-a105941a5/';
export const OSCAR_LINKEDIN: string = 'https://www.linkedin.com/in/onamchim/';
// Quotes
export const FEEDBACKSET: Array<Object> = [
    {
        quote : 'As a high school teacher I can definitely see my students responding well to an app like this.',
        author: 'Jobelle',
        image : './images/jobelle.jpg',
    },
    {
        quote : 'This page has helped me feel more comfortable communicating with my Japanese friends. I don’t speak like a text book anymore, I sound more like a native speaker every day!',
        author: 'Chloe',
        image : './images/chloe.jpg',
    },
    {
        quote : 'It has been quite useful for me, because it teaches you natural-sounding phrases you will most certainly find yourself using in actual conversation with native speakers.',
        author: 'Bernardo',
        image : './images/bernardo.jpg',
    },
    {
        quote : 'Es muy facil de usar y entender conceptos que no se aprenden en clase.',
        author: 'Tania',
        image : './images/tania.jpg',
    },
    {
        quote : 'I have to say I laughed at ググレカス. Your page is interesting. Really simple and accurate translations!',
        author: 'Maki',
        image : './images/maki.jpg',
    },
    {
        quote : 'Great stuff! No other website gathers millennial slang all in one place.',
        author: 'Ted',
        image : './images/ted.jpg',
    },
    {
        quote : 'I had a look at your Instagram page and I love the idea! The pictures are simple and straight forward. I learned a few new words myself haha Keep up the good work! 😊',
        author: 'Emma',
        image : './images/emma.jpg',
    },
];
// REGEX
export const REGEX_EMAIL = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
export const REGEX_PASSWORD = new RegExp('^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})');

// Datasets
export const WORD_CATEGORIES: Array<Object> = [
    {
        key      : 'slang.category.social',
        attribute: 'social_relationships',
    },
    {
        key      : 'slang.category.technology',
        attribute: 'technology',
    },
    {
        key      : 'slang.category.text',
        attribute: 'phrases_text',
    },
    {
        key      : 'slang.category.phrases',
        attribute: 'phrases_general',
    },
    {
        key      : 'slang.category.personality',
        attribute: 'mental_personality',
    },
    {
        key      : 'slang.category.mental',
        attribute: 'mental_emotion',
    },
    {
        key      : 'slang.category.work',
        attribute: 'work',
    },
    {
        key      : 'slang.category.shopping',
        attribute: 'shopping',
    },
    {
        key      : 'slang.category.physical',
        attribute: 'physical_appearance',
    },
    {
        key      : 'slang.category.sexual',
        attribute: 'physical_sexual',
    },
    {
        key      : 'slang.category.kansai',
        attribute: 'kansai_ben',
    },
    {
        key      : 'slang.category.giongo',
        attribute: 'giongo',
    },
    {
        key      : 'slang.category.gitaigo',
        attribute: 'gitaigo',
    },
    {
        key      : 'slang.category.food',
        attribute: 'food',
    },
    {
        key      : 'slang.category.fashion',
        attribute: 'fashion',
    },
    {
        key      : 'slang.category.animals',
        attribute: 'animals',
    },
];

export const WORD_TYPES: Array<Object> = [
    {
        key      : 'slang.phrases.noun',
        attribute: 'noun',
    },
    {
        key      : 'slang.phrases.verb',
        attribute: 'verb',
    },
    {
        key      : 'slang.phrases.adjective',
        attribute: 'adjective',
    },
    {
        key      : 'slang.phrases.expressions',
        attribute: 'phrase',
    },
    {
        key      : 'slang.phrases.idiom',
        attribute: 'idiom',
    },
    {
        key      : 'slang.phrases.onomatopoeia',
        attribute: 'onomatopoeia',
    },
];

export const COVERAGE: Array<Object> = [
    {
        key      : 'language.name.english',
        attribute: 'en',
    },
    {
        key      : 'language.name.japanese',
        attribute: 'ja',
    },
    {
        key      : 'language.name.korean',
        attribute: 'ko',
    },
    {
        key      : 'language.name.spanish',
        attribute: 'es',
    },
    {
        key      : 'language.name.chinese_traditional',
        attribute: 'zh_t',
    },
    {
        key      : 'language.name.chinese_simplified',
        attribute: 'zh_s',
    },
];


export const LANGUAGE_SET: Array<Language> = [
    {
        name      : 'language.name.english',
        shortName : 'language.short_name.english',
        code      : 'en',
        nativeName: 'English',
    },
    {
        name      : 'language.name.japanese',
        shortName : 'language.short_name.japanese',
        code      : 'ja',
        nativeName: '日本語',
    },
    {
        name      : 'language.name.korean',
        shortName : 'language.short_name.korean',
        code      : 'ko',
        nativeName: '한국어',
    },
    {
        name      : 'language.name.spanish',
        shortName : 'language.short_name.spanish',
        code      : 'es',
        nativeName: 'Español',
    },
    {
        name      : 'language.name.chinese_traditional',
        shortName : 'language.short_name.chinese_traditional',
        code      : 'zh_t',
        nativeName: '繁体中文',
    },
    {
        name      : 'language.name.chinese_simplified',
        shortName : 'language.short_name.chinese_simplified',
        code      : 'zh_s',
        nativeName: '简体中文',
    },
];

export const FAQ_SET: Array<Object> = [
    {
        key     : 'faq.question.one',
        response: 'faq.answer.one',
    },
    {
        key     : 'faq.question.two',
        response: 'faq.answer.two',
    },
    {
        key     : 'faq.question.three',
        response: 'faq.answer.three',
    },
    {
        key     : 'faq.question.four',
        response: 'faq.answer.four',
    },
    {
        key     : 'faq.question.five',
        response: 'faq.answer.five',
    },
    {
        key     : 'faq.question.six',
        response: 'faq.answer.six',
    },
    {
        key     : 'faq.question.seven',
        response: 'faq.answer.seven',
    },
];

/**
 * Get the default language. We will use the browser's default language if there is one. If not, we use English.
 */
export const DEFAULT_LANGUAGE = ((): Language => {
    // First, check if localstorage contains a cached preference
    const localStoragePreference = localStorage.getItem('lang_pref');
    // Second, try to find the browser's default language and see if it is one of the languages that we support.
    const browserLanguages = navigator.languages || [];
    // Go though all the languages that we support and find one that has a language code that matches the browser's languages
    const browserLanguageCode: string | undefined = browserLanguages.find(
        (code: string): boolean => {
            return getLanguageByCode(LANGUAGE_SET, code) !== undefined;
        },
    );

    // The default language will be either the browser language, or English, or the FIRST language in the list which ever match first
    const result: Language = getLanguageByCode(LANGUAGE_SET, localStoragePreference)
    || getLanguageByCode(LANGUAGE_SET, browserLanguageCode)
    || getLanguageByCode(LANGUAGE_SET, 'en')
    || LANGUAGE_SET[0];

    return result;
})();

export const ExploreTour = (trans: TFunction): Array<any> => {
    return (
        [
            {
                selector: '.company-logo',
                content : `🎉 ${trans('welcome_tutorial.explore.content_1')} 🌐`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.tutorial-card',
                content : `${trans('welcome_tutorial.explore.content_2')} ✨`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.favorited-icon',
                content : `${trans('welcome_tutorial.explore.content_3')} 😍`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.audio-button-male',
                content : `${trans('welcome_tutorial.explore.content_4')} 🎧`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.select-category-filter',
                content : `${trans('welcome_tutorial.explore.content_5')} 💯`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.header-profile-image',
                content : `${trans('welcome_tutorial.explore.content_6')} 😉`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.lang-label',
                content : `${trans('welcome_tutorial.explore.content_7')} 🈂️`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
        ]
    );
};

export const PracticeTour = (trans: TFunction): Array<any> => {
    return (
        [
            {
                selector: '.playlist-holder',
                content : `🎉 ${trans('welcome_tutorial.practice.content_1')}`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
        ]
    );
};

export const PlaylistTour = (trans: TFunction): Array<any> => {
    return (
        [
            {
                selector: '.playlist-name-input',
                content : `${trans('welcome_tutorial.playlist.content_2')} 🖌`,
                observe : '.playlist-name-input',
                action  : (node) => {
                    // by using this, focus trap is temporary disabled
                    node.focus();
                },
                stepInteraction: true,
                style          : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.word-list-tutorial',
                content : `${trans('welcome_tutorial.playlist.content_3')} 📖`,
                action  : (node) => {
                    // by using this, focus trap is temporary disabled
                    node.focus();
                },
                stepInteraction: true,
                style          : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.create-button-active',
                content : `${trans('welcome_tutorial.playlist.content_4')} ✅`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
        ]
    );
};

export const GamesTour = (trans: TFunction): Array<any> => {
    return (
        [
            {
                selector: '.select-game-title',
                content : `${trans('welcome_tutorial.games.content_1')} 👾`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.game-title-fc',
                content : `${trans('welcome_tutorial.games.content_2')} 🔃`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.game-title-mc',
                content : `${trans('welcome_tutorial.games.content_3')} 📚`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.game-title-wf',
                content : `${trans('welcome_tutorial.games.content_4')} 💎`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
        ]
    );
};

export const ProfileTour = (trans: TFunction): Array<any> => {
    return (
        [
            {
                selector: '.user-data-form-wrapper',
                content : `${trans('welcome_tutorial.profile.content_1')} 👤`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.overlay',
                content : `${trans('welcome_tutorial.profile.content_2')} 🕶`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.upload-image-button',
                content : `${trans('welcome_tutorial.profile.content_3')} 🌥`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
            {
                selector: '.save-new-image-button',
                content : `${trans('welcome_tutorial.profile.content_4')} 🥂`,
                style   : {
                    backgroundColor: '#f5f0e2',
                },
            },
        ]
    );
};


export enum Time {
    SECOND_IN_SECS = 1,                                        // 1 second in seconds
    SECOND_IN_MS = 1000,                                        // 1 second in milliseconds
    MINUTE_IN_SECS = 60,                                        // 1 minute in seconds
    MINUTE_IN_MS = 60 * 1000,                                   // 1 minute in milliseconds
    HOUR_IN_SECS = 60 * 60,
    HOUR_IN_MS = 60 * 60 * 1000,
    DAY_IN_SECS = 60 * 60 * 24,
    DAY_IN_MS = 60 * 60 * 24 * 1000,
    WEEK_IN_SECS = 60 * 60 * 24 * 7,
    WEEK_IN_MS = 60 * 60 * 24 * 7 * 1000,
    MONTH_IN_SECS = 60 * 60 * 24 * 30,
    MONTH_IN_MS = 60 * 60 * 24 * 30 * 1000,
    YEAR_IN_SECS = 60 * 60 * 24 * 356,
    YEAR_IN_MS = 60 * 60 * 24 * 356 * 1000,
    DECADE_IN_SECS = 60 * 60 * 24 * 356 * 10,
    DECADE_IN_MS = 60 * 60 * 24 * 356 * 10 * 1000,
    CENTURY_IN_SECS = 60 * 60 * 24 * 356 * 100,
    CENTURY_IN_MS = 60 * 60 * 24 * 356 * 100 * 1000,
    MILLENNIUM_IN_SECS = 60 * 60 * 24 * 356 * 1000,
    MILLENNIUM_IN_MS = 60 * 60 * 24 * 356 * 1000 * 1000,
}
