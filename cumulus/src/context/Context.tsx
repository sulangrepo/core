import React, { useState, useEffect } from 'react';
import ReactGA from 'react-ga';
import { withRouter, RouteComponentProps } from 'react-router-dom';
import { isNull } from 'util';
import { useTranslation } from 'react-i18next';
import wordsAPI from '../controllers/wordsAPI';
import {
    CardStructure, Language, UserData, WordPlaylist, WordAction,
} from '../entities/API';
import {
    DEFAULT_LANGUAGE,
    ExploreTour,
    LANGUAGE_SET,
} from '../utils/Constants';
import usersAPI from '../controllers/usersAPI';
import { getLanguageByCode, parseError, shuffleArray } from '../utils/Utils';
import playlistsAPI from '../controllers/playlistsAPI';
import wordActionsAPI from '../controllers/wordActionsAPI';

interface ContextProviderProps extends React.Props<any> {}

interface ContextAction {
  checkUserAuthentication: ()=> void;
  fetchManualProfileImage: (id: number)=> void;
  fetchAllWords: ()=> void;
  fetchAllWordActions: (userId: number)=> void;
  fetchUserPlaylists: (userId: number)=> void;
  attemptCachedPreferencesFetch: ()=> void;
  filterCards: (favoritedRequired: boolean, category?: string, coverage?: string, phrase?: string)=> void;
  updateSelectedCard: (id: number)=> void;
  setIsLoggedIn: (loggedIn: boolean)=> void;
  setUserInfo: (user: UserData|undefined)=> void;
  setDrawerOpen: (open: boolean)=> void;
  setCurrentLanguage: (language: Language)=> void;
  setCurrentCategory: (category: string)=> void;
  setCurrentCoverage: (coverage: string)=> void;
  setCurrentPhraseType: (phraseType: string)=> void;
  setfilteredCardData: (data: any)=> void;
  setFeedbackMessage: (message: string)=> void;
  setErrorExists: (error: boolean)=> void;
  setFeedbackOpen: (error: boolean)=> void;
  setCallerResource: (resource: string)=> void;
  setManualProfileImage: (image: string)=> void;
  setDarkModeOn: (on: boolean)=> void;
  setCurrentlyStudyingLanguage: (langauge: string)=> void;
  setWordActionSet: (set: Array<WordAction>)=> void;
  shuffleCards: ()=> void;
  setTourOpenStatus: (open: boolean)=> void;
  closeTour: ()=> void;
  setCurrentTourSteps: (tourSteps: Array<any>)=> void;
}

interface ContextProviderStateBase {
  // user-related
  userInfo: UserData|undefined;
  isLoggedIn: boolean;
  userPlaylists: Array<WordPlaylist>|undefined;
  currentLanguage: Language;
  currentCategory: string|undefined;
  currentCoverage: string|undefined;
  currentPhraseType: string|undefined;
  currentlyStudyingLanguage: string;
  // word-related
  cardData: Array<CardStructure>;
  filteredCardData: Array<CardStructure>;
  selectedCard: any;
  wordActionSet: Array<WordAction>|undefined;
  // misc-settings
  drawerOpen: boolean;
  feedbackMessage: string|undefined;
  errorExists: boolean;
  feedbackOpen: boolean;
  callerResource: string;
  manualProfileImage: string;
  darkModeOn: boolean;
  isTourOpen: boolean|undefined;
  currentTourSteps: Array<any>;
}
export interface Context {
  state: ContextProviderStateBase;
  actions: ContextAction;
}

export const context = React.createContext<any>(null);
export const ContextProvider = withRouter(
    (props: ContextProviderProps & RouteComponentProps<any>) => {
        // user-related
        const [userInfo, setUserInfo] = useState<UserData>();
        const [userPlaylists, setUserPlaylists] = useState<Array<WordPlaylist>>();
        const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
        const [currentLanguage, setCurrentLanguage] = useState<Language>(DEFAULT_LANGUAGE);
        const [currentCategory, setCurrentCategory] = useState<string>();
        const [currentCoverage, setCurrentCoverage] = useState<string>();
        const [currentPhraseType, setCurrentPhraseType] = useState<string>();
        const [currentlyStudyingLanguage, setCurrentlyStudyingLanguage] = useState('');
        const [manualProfileImage, setManualProfileImage] = useState<string>('');
        // word-related
        const [cardData, setCardData] = useState<any>([]);
        const [filteredCardData, setfilteredCardData] = useState<any>();
        const [wordActionSet, setWordActionSet] = useState<Array<WordAction>>();
        const [selectedCard, setselectedCard] = useState({});
        // misc-settings
        const [darkModeOn, setDarkModeOn] = useState<boolean>(false);
        const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
        const [feedbackMessage, setFeedbackMessage] = useState<string>();
        const [feedbackOpen, setFeedbackOpen] = useState<boolean>(false);
        const [errorExists, setErrorExists] = useState<boolean>(false);
        const [callerResource, setCallerResource] = useState<string>('');
        const [isTourOpen, setIsTourOpen] = useState<boolean>(false);
        const { t: trans } = useTranslation(currentLanguage.code);
        const [currentTourSteps, setCurrentTourSteps] = useState(ExploreTour(trans));

        const fetchAllWords = async () => {
            try {
                const wordSet = await wordsAPI.fetchWordsWithFilter();
                if (wordSet.status === 200) {
                    const shuffled = shuffleArray(wordSet.data);
                    setfilteredCardData(shuffled);
                    setCardData(shuffleArray(wordSet.data));
                }
            } catch (error) {
                // TODO: do not request when logged out
            }
        };

        const fetchUserPlaylists = async (userId: number) => {
            try {
                const playlistResponse = await playlistsAPI.findUserPlaylists(userId);
                if (playlistResponse.status === 200) {
                    setUserPlaylists(playlistResponse.data);
                }

            } catch (error) {
                setCallerResource('playlist');
                setFeedbackMessage(parseError(error.message));
                setFeedbackOpen(true);
                setErrorExists(true);
            }
        };

        const fetchAllWordActions = async (userId: number) => {
            try {
                if (userInfo) {
                    const wordActionResponse = await wordActionsAPI.fetchwordActions(userId);
                    setWordActionSet(wordActionResponse.data);
                }
            } catch (error) {
                setCallerResource('word');
                setFeedbackMessage(parseError(error.message));
                setFeedbackOpen(true);
                setErrorExists(true);
            }
        };

        const attemptCachedPreferencesFetch = async () => {
            const learningLangPref = localStorage.getItem('learning_lang_pref');
            if (learningLangPref !== '' && learningLangPref !== undefined && !isNull(learningLangPref)) {
                setCurrentlyStudyingLanguage(learningLangPref);
            }
            // First, check if localstorage contains a cached app language preference
            const languagePreference = localStorage.getItem('lang_pref');
            if (languagePreference !== '' && languagePreference !== undefined && !isNull(languagePreference)) {
                const preference = getLanguageByCode(LANGUAGE_SET, languagePreference);
                if (preference) {
                    setCurrentLanguage(preference);
                }
            }
        };

        const fetchManualProfileImage = async (id: number): Promise<any> => {
            const imageResponse = await usersAPI.retrieveProfileImage({ id });
            if (imageResponse.data !== '') {
                setManualProfileImage(imageResponse.data);
            }
        };

        const checkUserAuthentication = async (): Promise<any> => {
            const uInfo = localStorage.getItem('userInfo');
            if (uInfo) {
                const block: UserData = JSON.parse(uInfo);
                try {
                    const response = await usersAPI.fetchUserByEmail(block.email);
                    const { data, status } = response;
                    if (status === 200) {
                        setIsLoggedIn(true);
                        setUserInfo(data);

                        ReactGA.set({
                            userId: block.id,
                            // any data that is relevant to the user session
                            // that you would like to track with google analytics
                        });

                        setCurrentlyStudyingLanguage(data.learning[0]);
                        attemptCachedPreferencesFetch();

                        if (block.s3ProfileImage) {
                            fetchManualProfileImage(block.id);
                        }

                        if (data.studiesVerified) {
                            fetchAllWords();
                        }
                    }
                } catch (error) {
                    // ignore
                }
            }
        };

        useEffect(() => {
            // authorize user
            checkUserAuthentication();
        }, []);

        const state: ContextProviderStateBase = {
            currentLanguage,
            currentCategory,
            currentCoverage,
            currentPhraseType,
            cardData,
            filteredCardData,
            selectedCard,
            isLoggedIn,
            userInfo,
            drawerOpen,
            feedbackMessage,
            feedbackOpen,
            errorExists,
            callerResource,
            manualProfileImage,
            darkModeOn,
            currentlyStudyingLanguage,
            userPlaylists,
            wordActionSet,
            isTourOpen,
            currentTourSteps,
        };

        const filterCards = async (
            favoritedRequired: boolean,
            category?: string,
            coverage?: string,
            phrase?: string,
        ) => {

            const filteredData: Array<CardStructure> = cardData.filter((card: CardStructure): boolean => {
                let validatedCategory = true;
                let validatedCoverage = true;
                let validatedClass = true;
                let validatedFavoriteOption = true;
                if (phrase && card.category !== phrase) {
                    validatedCategory = false;
                }
                if (coverage && card.origin !== coverage) {
                    validatedCoverage = false;
                }
                if (category && card.classification !== category) {
                    validatedClass = false;
                }
                if (favoritedRequired && wordActionSet && wordActionSet.length === 0) {
                    validatedFavoriteOption = false;
                }
                return validatedCategory && validatedCoverage && validatedClass && validatedFavoriteOption;
            });
            setfilteredCardData(filteredData);
        };

        const shuffleCards = () => {
            const shuffled = shuffleArray([...filteredCardData]);
            setfilteredCardData(shuffled);
        };

        const updateSelectedCard = (id: number) => {
            setselectedCard(cardData[id]);
        };

        const closeTour = async () => {
            if (userInfo) {
                try {
                    const updateResponse = await usersAPI.updateUser({
                        id          : userInfo.id,
                        tourComplete: true,
                    });
                    if (updateResponse.status === 204) {
                        // do nothing
                    }
                } catch (error) {
                    // do nothing
                }
            }
            setIsTourOpen(false);
            // perform API call
        };

        const setTourOpenStatus = (open: boolean) => {
            setIsTourOpen(open);
        };

        return (
            <context.Provider
                value={{
                    state,
                    props,
                    actions: {
                        fetchManualProfileImage,
                        fetchAllWords,
                        fetchUserPlaylists,
                        fetchAllWordActions,
                        filterCards,
                        setfilteredCardData,
                        updateSelectedCard,
                        setIsLoggedIn,
                        setUserInfo,
                        setDrawerOpen,
                        setCurrentLanguage,
                        setCurrentCategory,
                        setCurrentCoverage,
                        setCurrentPhraseType,
                        setWordActionSet,
                        checkUserAuthentication,
                        setFeedbackMessage,
                        setErrorExists,
                        setFeedbackOpen,
                        setCallerResource,
                        setManualProfileImage,
                        setDarkModeOn,
                        setCurrentlyStudyingLanguage,
                        attemptCachedPreferencesFetch,
                        shuffleCards,
                        closeTour,
                        setTourOpenStatus,
                        setCurrentTourSteps,
                    },
                }}
            >
                {props.children}
            </context.Provider>
        );
    },
);

export const ContextConsumer = context.Consumer;
