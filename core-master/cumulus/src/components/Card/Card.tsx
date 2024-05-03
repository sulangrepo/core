import React, {
    useState, useEffect, useContext,
} from 'react';
import { NavLink, useHistory } from 'react-router-dom';
import ReactGA from 'react-ga';
import { Checkbox } from '@material-ui/core/';
import {
    Favorite, FavoriteBorder, LabelImportant, InfoRounded,
} from '@material-ui/icons/';
import { Tooltip } from 'antd';
import { useTranslation } from 'react-i18next';
import {
    CardStructure, WordAction, WordPair,
} from '../../entities/API';
import wordActionsAPI from '../../controllers/wordActionsAPI';
import { Context, context } from '../../context/Context';
import wordsAPI from '../../controllers/wordsAPI';
import {
    parseError, mapLangInputtoWordAndDefinition, handleAudioPlayAttempt,
} from '../../utils/Utils';

const premiumCrown = require('../../images/king.png');
const audioMale = require('../../images/audio_male.png');
const audioFemale = require('../../images/audio_female.png');

interface CardProps extends React.Props<any> {
  key: string;
  cardData: CardStructure;
  wordAction: WordAction | null;
  wordActionSet: Array<WordAction>|undefined;
  fetchUserWordActions: (userId: number)=> any;
  setWordActionSet: (value: any)=> any;
}
export const Card: React.FC<CardProps> = (props: CardProps) => {

    const [favoriting, setFavoriting] = useState<boolean>();
    const [favoriteCount, setFavoriteCount] = useState<number>(props.cardData.favorites);
    const [actionCreated, setActionCreated] = useState<boolean>(false);
    const [learningSolutionSet, setLearningSolutionSet] = useState<WordPair>();
    const [nativeSolutionSet, setNativeSolutionSet] = useState<WordPair>();
    const [selectedAudio, setSelectedAudio] = useState('');
    const [played, setPlayed] = useState(false);

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    useEffect(() => {
        if (props.wordAction && favoriting === undefined) {
            setFavoriting(props.wordAction.favorited);
        }

        const refetchCardData = async () => {
            const response = await wordsAPI.fetchWord(props.cardData.id);
            setFavoriteCount(response.data.favorites);
            return response.data;
        };

        // TODO: attempt to reduce the number of requests here for maintaining balance
        if (props.wordAction && favoriting !== props.wordAction.favorited) {
            refetchCardData();
        }

    }, [favoriting, favoriteCount, props.wordAction, props.cardData.id]);

    useEffect(
        () => {
            if (appContext.state.filteredCardData.includes(props.cardData)) {
                const cardSet = appContext.state.filteredCardData.filter((card: CardStructure): boolean => {
                    return card.id === props.cardData.id;
                });

                if (appContext.state.userInfo) {
                    setNativeSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, cardSet[0]));
                    setLearningSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.currentlyStudyingLanguage, cardSet[0]));
                }
            }
        },
        [appContext.state.filteredCardData, appContext.state.userInfo, props.cardData, appContext.state.currentlyStudyingLanguage],
    );

    useEffect(
        () => {

        },
        [appContext.state.userInfo, props.wordAction],
    );

    useEffect(() => {
        if (selectedAudio !== '') {
            const audio = new Audio(selectedAudio);
            const promise = audio.play();
            if (promise !== undefined) {
                promise.then(() => {
                    // Do nothing
                }).catch(() => {
                    // Handle error on S3 fetch
                    appContext.actions.setFeedbackMessage('feedback.error.no_audio_support');
                    appContext.actions.setErrorExists(true);
                    appContext.actions.setFeedbackOpen(true);
                });
            }
            setSelectedAudio('');
        }
    }, [played, selectedAudio, appContext.actions]);

    const showCardDetails = (id: any) => {
        history.push(`/explore/${id}`);
    };

    const updateWordAction = async (word: CardStructure, userID: number) => {
        try {
            const favoritedResponse = await wordActionsAPI.updateWordAction({
                userId   : userID,
                wordId   : word.id,
                favorited: !favoriting,
            });
            if (favoritedResponse.status === 204) {
                if (history.location.pathname === '/favorited') {
                    if (props.wordActionSet) {
                        const filteredSet = props.wordActionSet.filter(
                            (wordAction: WordAction): boolean => {
                                return wordAction.wordId !== word.id;
                            },
                        );
                        props.setWordActionSet(filteredSet);
                    }
                }
                const response = await wordsAPI.fetchWord(word.id);
                setFavoriteCount(response.data.favorites);
                setFavoriting(!favoriting);
            }
            // perform a fetch on user word actions
            props.fetchUserWordActions(userID);
        } catch (error) {
            appContext.actions.setCallerResource('word');
            appContext.actions.setFeedbackMessage(parseError(error.message));
            appContext.actions.setFeedbackOpen(true);
            appContext.actions.setErrorExists(true);
        }
    };

    const toggleFavoriteCard = async (word: CardStructure) => {
        // create an illusion of a quick update
        setFavoriting(!favoriting);
        // if a word action exists, perform an update
        if (appContext.state.userInfo) {
            if (props.wordAction !== null) {
                updateWordAction(word, appContext.state.userInfo.id);
            } else if (!actionCreated) {
                try {
                    const favoritedResponse = await wordActionsAPI.createWordAction({
                        userId: appContext.state.userInfo.id,
                        word,
                    });
                    if (favoritedResponse.status === 200) {
                        // refetch word and update
                        const response = await wordsAPI.fetchWord(word.id);
                        setFavoriteCount(response.data.favorites);
                        setActionCreated(true);
                        // perform a fetch on user word actions to update parent state
                        props.fetchUserWordActions(appContext.state.userInfo.id);
                    }
                } catch (error) {
                    appContext.actions.setCallerResource('word');
                    appContext.actions.setFeedbackMessage(parseError(error.message));
                    appContext.actions.setFeedbackOpen(true);
                    appContext.actions.setErrorExists(true);
                }
            } else {
                updateWordAction(word, appContext.state.userInfo.id);
            }
        }
    };

    const { cardData, wordAction } = props;
    return (
        <div className={`${(cardData.premium && appContext.state.userInfo && appContext.state.userInfo.premium) || !cardData.premium
            ? 'card-holder hvr-grow' : 'card-holder-basic hvr-grow'} ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline dark-mode-general-text' : 'light-mode-wrapper-standard'}`}
        >
            { appContext.state.userInfo && appContext.state.userInfo.learning && ((cardData.premium && appContext.state.userInfo.premium) || !cardData.premium)
                && (
                    <>
                        <button
                            className={`${!cardData.premium ? 'audio-button-male' : 'audio-button-male-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard'}`}
                            type="button"
                            onClick={() => {
                                handleAudioPlayAttempt(appContext, cardData, 'male', setSelectedAudio, setPlayed);
                                ReactGA.event({
                                    category: `Card Male Audio ${cardData.en.word}`,
                                    action  : `User clicked male audio for ${cardData.en.word}.`,
                                });
                            }}

                        >
                            <input type="image" src={audioMale} className="audio-image" />
                        </button>
                        <button
                            className={`${!cardData.premium ? 'audio-button-female' : 'audio-button-female-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard'}`}
                            type="button"
                            onClick={() => {
                                handleAudioPlayAttempt(appContext, cardData, 'female', setSelectedAudio, setPlayed);
                                ReactGA.event({
                                    category: `Card Female Audio ${cardData.en.word}`,
                                    action  : `User clicked female audio for ${cardData.en.word}.`,
                                });
                            }}
                        >
                            <input type="image" src={audioFemale} className="audio-image" />
                        </button>
                    </>
                )}
            { // card is premium and user is premium
                cardData && cardData.premium && appContext.state.userInfo && appContext.state.userInfo.premium ? (
                    <Checkbox
                        className={`favorited-icon ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}
                        icon={<FavoriteBorder />}
                        checkedIcon={<Favorite />}
                        defaultChecked={
                            wordAction !== null ? wordAction.favorited : false
                        }
                        onClick={() => { return toggleFavoriteCard(cardData); }}
                    />
                )
                    : (
                        <>
                            { // card isn't premium; full access
                                !cardData.premium
                                    ? (
                                        <Checkbox
                                            className={`favorited-icon ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}
                                            icon={<FavoriteBorder />}
                                            checkedIcon={<Favorite />}
                                            defaultChecked={
                                                wordAction !== null ? wordAction.favorited : false
                                            }
                                            onClick={() => { return toggleFavoriteCard(cardData); }}
                                        />
                                    )
                                    : ( // case that it's premium but user isn't; disable like
                                        <Checkbox
                                            className={`favorited-icon ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}
                                            icon={<FavoriteBorder />}
                                            disabled
                                            checkedIcon={<Favorite />}
                                            defaultChecked={
                                                wordAction !== null ? wordAction.favorited : false
                                            }
                                            onClick={() => { return toggleFavoriteCard(cardData); }}
                                        />
                                    )
                            }
                        </>
                    )
            }
            <div className={`like-count ${appContext.state.darkModeOn && 'dark-mode-general-text'}`}>{`${favoriteCount}`}</div>
            { cardData.premium
            && (
                <div className="premium-logo-wrapper">
                    <Tooltip
                        placement="top"
                        title={(
                            <div className="premium-hover">
                                <div className="premium-text">{trans('card_details.premium')}</div>
                                { appContext.state.userInfo && !appContext.state.userInfo.premium
                                && <NavLink to="/subscription">{trans('card_details.get_premium')}</NavLink>}
                            </div>
                        )}
                    >
                        <img className="premium-logo-mini" src={premiumCrown} alt="premium-logo" />
                    </Tooltip>
                </div>
            ) }
            { nativeSolutionSet && learningSolutionSet && cardData
            && (
                <div className="center-wrapper">
                    <img
                        className={(cardData.premium && appContext.state.userInfo && appContext.state.userInfo.premium) || !cardData.premium ? 'icon' : 'icon greyscale'}
                        alt="word-logo"
                        onClick={() => {
                            ReactGA.event({
                                category: `Card Details ${cardData.en.word}`,
                                action  : `User clicked card detils for ${cardData.en.word}.`,
                            });
                            history.push(`/explore/${cardData.id}`);
                        }}
                        src={cardData.image}
                    />
                    { cardData.premium && appContext.state.userInfo && appContext.state.userInfo.premium
                        ? ( // premium card and the user is premium
                            <>
                                { learningSolutionSet.word !== ''
                                    ? (
                                        <div className={`word-learning ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>{
                                            learningSolutionSet.word
                                        }
                                        </div>
                                    )
                                    : (
                                        <div className="missing-word">
                                            <NavLink to={`/explore/${cardData.id}`}>
                                                <InfoRounded style={{ verticalAlign: '-8px' }} />
                                                {trans('user_feedback.missing')}
                                            </NavLink>
                                        </div>
                                    )}
                                { nativeSolutionSet.word !== ''
                                    ? <div className="word-native">{nativeSolutionSet.word}</div>
                                    : (
                                        <div className="missing-word">
                                            <NavLink to={`/explore/${cardData.id}`}>
                                                <InfoRounded style={{ verticalAlign: '-8px' }} />
                                                {trans('user_feedback.native_missing')}
                                            </NavLink>
                                        </div>
                                    )}
                                <Checkbox
                                    icon={<LabelImportant />}
                                    checkedIcon={<LabelImportant />}
                                    onClick={() => {
                                        ReactGA.event({
                                            category: `Card Details ${cardData.en.word}`,
                                            action  : `User clicked card detils for ${cardData.en.word}.`,
                                        });

                                        return showCardDetails(cardData.id);
                                    }}
                                    className="forward-label"
                                />
                            </>
                        )
                        : (
                            <>
                                { // non-premium card case
                                    !cardData.premium && (
                                        <>
                                            { learningSolutionSet.word !== ''
                                                ? (
                                                    <div className={`word-learning ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>{
                                                        learningSolutionSet.word
                                                    }
                                                    </div>
                                                )
                                                : (
                                                    <div className="missing-word">
                                                        <NavLink to={`/explore/${cardData.id}`}>
                                                            <InfoRounded style={{ verticalAlign: '-8px' }} />
                                                            {trans('user_feedback.missing')}
                                                        </NavLink>
                                                    </div>
                                                )}
                                            { nativeSolutionSet.word !== ''
                                                ? <div className={`word-native ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>{nativeSolutionSet.word}</div>
                                                : (
                                                    <div className="missing-word">
                                                        <NavLink to={`/explore/${cardData.id}`}>
                                                            <InfoRounded style={{ verticalAlign: '-8px' }} />
                                                            {trans('user_feedback.native_missing')}
                                                        </NavLink>
                                                    </div>
                                                )}
                                            <Checkbox
                                                icon={<LabelImportant />}
                                                checkedIcon={<LabelImportant />}
                                                onClick={() => {
                                                    ReactGA.event({
                                                        category: `Card Details ${cardData.en.word}`,
                                                        action  : `User clicked card detils for ${cardData.en.word}.`,
                                                    });
                                                    return showCardDetails(cardData.id);
                                                }}
                                                className="forward-label"
                                            />
                                        </>
                                    )
                                }
                                {
                                    appContext.state.userInfo && !appContext.state.userInfo.premium && cardData.premium
                                    && (
                                        <>
                                            <NavLink
                                                to="/subscription"
                                                onClick={() => {
                                                    ReactGA.event({
                                                        category: `Card Premium ${cardData.en.word}`,
                                                        action  : `User clicked premium navlink for ${cardData.en.word}.`,
                                                    });
                                                }}
                                            >
                                                <div
                                                    className="no-access-message"
                                                >{trans('card_details.premium')}
                                                </div>
                                            </NavLink>
                                        </>
                                    )
                                }
                            </>
                        )}
                </div>
            ) }
        </div>
    );
};

export default React.memo(Card);
