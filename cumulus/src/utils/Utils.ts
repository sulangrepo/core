import {
    Language, CardStructure, WordPair, UpdatableUserAttributes,
} from '../entities/API';
import { S3_SOUND_PREFIX } from './Constants';
import { Context } from '../context/Context';
import usersAPI from '../controllers/usersAPI';

export const getLanguageByCode = (supportedLanguages: Language[], code: string | undefined | null): Language | undefined => {
    if (code) {
        return supportedLanguages.find((language: Language) => {
            return language.code === code;
        });
    }
    return undefined;
};

export const capitalizeFirst = (sentence: string): string => {
    return `${sentence.substring(0, 1).toUpperCase()}${sentence.substring(1)}`;
};

export const capitalizeAll = (sentence: string): string => {
    return sentence.split(' ').map((word: string): string => {
        return `${word.substring(0, 1).toUpperCase()}${word.substring(1)}`;
    }).join(' ');
};


export const parseError = (error: string): string => {
    switch (error) {
        case 'USERNAME_TAKEN':
            return 'feedback.error.username_taken';
        case 'EMAIL_IN_USE':
            return 'feedback.error.email_in_use';
        case 'INCORRECT_PASSWORD':
            return 'feedback.error.incorrect_password';
        case 'USER_NOT_FOUND':
            return 'feedback.error.user_not_found';
        case 'DATABASE_ERROR' || 'UNAUTHENTICATED_CLIENT':
            return 'feedback.error.database_error';
        case 'INSUFFICIENT_AUTH':
            return 'feedback.error.insufficient_auth';
        case 'AUTHORIZATION_REQUIRED':
            return 'feedback.error.authorization_required';
        case 'LIMIT_PLAYLIST_COUNT':
            return 'feedback.error.limited_playlists';
        case 'LIMIT_WORD_PLAYLIST_COUNT':
            return 'feedback.error.limit_word_count';
        case 'SAME_LANGAUGES_ENTERED':
            return 'feedback.error.same_languages_entered';
        case 'DUPLICATE_FEEDBACK':
            return 'feedback.error.duplicate_feedback';
        case 'UNSUPPORTED_LANGUAGE':
            return 'feedback.error.database_error';
        case 'DOMException: Failed to load because no supported source was found.':
            return 'feedback.error.database_error';
        case 'INVALID_NATIVE_LANGUAGE_UPDATE':
            return 'feedback.error.native_language';
        case 'LIMIT_DAILY_AUDIO_PLAYS':
            return 'feedback.error.max_daily_audio_plays';
        case 'GOOGLE_AUTHENTICATED_USER':
            return 'feedback.error.google_authenticated_user';
        case 'FACEBOOK_AUTHENTICATED_USER':
            return 'feedback.error.facebook_authenticated_user';
        default:
            return '';
    }
};

export const translateGenericResourceMessage = (resource: string) => {
    switch (resource) {
        case 'profile':
            return 'resource.profile';
        case 'word':
            return 'resource.word';
        case 'playlist':
            return 'resource.playlist';
        case 'note':
            return 'resource.playlist';
        case 'password':
            return 'resource.password';
        case 'language':
            return 'resource.language';
        default:
            return '';
    }
};

export const mapLangInputtoWordAndDefinition = (langInput: string, word: CardStructure): WordPair => {
    switch (langInput) {
        case 'en':
            return word.en;
        case 'ja':
            return word.ja;
        case 'ko':
            return word.ko;
        case 'es':
            return word.es;
        case 'zh_t':
            return word.zh_t;
        case 'zh_s':
            return word.zh_s;
        default:
            // native language may not be here. Default to English.
            return word.en;
    }
};

const parseWord = (word: string): string => {
    // removals
    word = word.trim();
    const questionMarkRemoval = word.replace('?', '');
    const commaRemoval = questionMarkRemoval.replace(',', '');

    // formatting
    const spacesToUnderscores = commaRemoval.replace(/ /g, '_');
    const dashesToSpaces = spacesToUnderscores.replace(/-/g, ' ');
    const lowercase = spacesToUnderscores.toLowerCase();
    return lowercase;
};

export const constructS3SoundURL = (learning, word, gender: string): string => {
    switch (gender) {
        case 'male':
            return `${S3_SOUND_PREFIX + learning}/${parseWord(decodeURI(word))}_male.mp3`;
        case 'female':
            return `${S3_SOUND_PREFIX + learning}/${parseWord(decodeURI(word))}_female.mp3`;
        default:
            return '';
    }
};

export const handleAudioPlayAttempt = async (
    appContext: Context, cardData: CardStructure, gender: string, setSelectedAudio: Function, setPlayed: Function) => {
    if (appContext.state.userInfo) {
        try {
            const updatedData: UpdatableUserAttributes = {
                id                : appContext.state.userInfo.id,
                increaseAudioPlays: true,
            };
            const audioUpdateResponse = await usersAPI.updateUser(updatedData);
            if (audioUpdateResponse.status === 204) {
                const learning = appContext.state.currentlyStudyingLanguage;
                const updatedGender = gender.replace(/\s/g, '');
                setSelectedAudio(constructS3SoundURL(learning, cardData.en.word, updatedGender));
                setPlayed(true);
            }
        } catch (error) {
            appContext.actions.setCallerResource('user');
            appContext.actions.setFeedbackMessage(parseError(error.message));
            appContext.actions.setErrorExists(true);
            appContext.actions.setFeedbackOpen(true);
        }
    }
};

export const shuffleArray = (a: Array<any>): Array<any> => {
    let j;
    let x;
    let i;
    for (i = a.length - 1; i > 0; i--) {
        j = Math.floor(Math.random() * (i + 1));
        x = a[i];
        a[i] = a[j];
        a[j] = x;
    }
    return a;
};
