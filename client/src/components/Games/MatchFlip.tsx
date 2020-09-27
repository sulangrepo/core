import React, {
    useContext, useState, useEffect,
} from 'react';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import { useHistory } from 'react-router-dom';
import {
    CardStructure, WordPlaylist, UpdatableUserAttributes,
} from '../../entities/API';
import { context, Context } from '../../context/Context';
import { mapLangInputtoWordAndDefinition, parseError } from '../../utils/Utils';
import LoaderInner from '../RingLoader/LoaderInner';
import RingLoader from '../RingLoader/RingLoader';
import SettingsComponent from './SettingsComponent';
import playlistsAPI from '../../controllers/playlistsAPI';
import usersAPI from '../../controllers/usersAPI';
import { S3_SFX_PREFIX } from '../../utils/Constants';

interface GameProps {
    wordSet: Array<CardStructure>;
    playlistData: WordPlaylist;
    fetchPlaylistData: ()=> void;
    selectedGame: string;
    setSelectedGame: (game: string)=> void;
}

const MatchFlip = (props: GameProps) => {
    const [doubledWordArray, setDoubledWordArray] = useState<Array<CardStructure>>();
    const [pairsMap, setPairsMap] = useState<Map<number, Array<number>>>(new Map()); // map of card ID to an array of the two indices holding the card
    const [correctPairMap, setCorrectPairMap] = useState<Map<number, boolean>>(new Map()); // map of indexes that are correctly chosen
    const [currentlySelectedPair, setCurrentlySelectedPair] = useState<Array<number>>(); // an array of (at a maximum 1) indexes that correspond to a selected card
    const [gameCompleted, setGameCompleted] = useState<boolean>(false);
    const [tempShowVisible, setTempShowVisible] = useState<boolean>(false);
    const [gameModeOn, setGameModeOn] = useState<boolean>(false);
    const [withImages, setWithImages] = useState<boolean>(true);
    const [timerTime, setTimertime] = useState<number>();
    const [latestIntervalId, setLatestIntervalId] = useState<NodeJS.Timeout>();
    const [correctResponse, setCorrectResponse] = useState<boolean|undefined>(false);
    const [playSFX, setPlaySFX] = useState<boolean>(false);

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const history = useHistory();

    const shuffle = (a) => {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    const initializeGame = () => {
        const shuffledArray: Array<CardStructure> = shuffle([...props.wordSet, ...props.wordSet]);
        setDoubledWordArray(shuffledArray);
        const PairsMap: Map<number, Array<number>> = new Map<number, Array<number>>();
        const CorrectPairMap: Map<number, boolean> = new Map<number, boolean>();
        const TempShowAllMap: Map<number, boolean> = new Map<number, boolean>();
        shuffledArray.forEach((sourceCard: CardStructure, sourceIndex: any) => {
            shuffledArray.filter((targetCard: CardStructure, targetIndex: any) => {
                if (sourceCard.id === targetCard.id && sourceIndex !== targetIndex) {
                    // set the card id mapped to the index pairs
                    PairsMap.set(sourceCard.id, [sourceIndex, targetIndex]);
                    // set correct pairs to false in both orders for safety
                    CorrectPairMap.set(sourceIndex, false);
                    CorrectPairMap.set(targetIndex, false);
                    TempShowAllMap.set(sourceIndex, true);
                    TempShowAllMap.set(targetIndex, true);
                    // temporarily show items
                    setCorrectPairMap(TempShowAllMap);
                    // set tempshowvisible to true
                    setTempShowVisible(true);
                    setTimeout(
                        () => {
                            setCorrectPairMap(CorrectPairMap);
                            setTempShowVisible(false);
                        },
                        2000,
                    );
                }
            });
        });
        setPairsMap(PairsMap);
    };

    const resetGame = () => {
        if (latestIntervalId) {
            clearInterval(latestIntervalId);
        }
        const start = moment(Date.now());
        setTimertime(moment(Date.now()).diff(start));
        const intervalId = setInterval(
            () => {
                setTimertime(moment(Date.now()).diff(start) / 1000);
            },
            50,
        );
        setLatestIntervalId(intervalId);
        setGameCompleted(false);
        setGameModeOn(true);
        initializeGame();
    };

    const handleFlippedTileChange = (index: any, cardId: number) => {
        // if at least a single value exists
        if (currentlySelectedPair) {
            // if there are already two selected cards (edge case)
            if (currentlySelectedPair.length > 1) {
                // set the pair to undefined
                setCurrentlySelectedPair(undefined);
            } else { // there's at least one value; perform comparison
                const updatedSelectedPair: Array<number> = [];
                updatedSelectedPair.push(currentlySelectedPair[0]);
                updatedSelectedPair.push(index);
                setCurrentlySelectedPair(updatedSelectedPair);
                const tempMap = new Map(pairsMap);
                const fetchedSet = tempMap.get(cardId);
                if (fetchedSet && fetchedSet.includes(index)) {
                    if (fetchedSet.includes(currentlySelectedPair[0]) && currentlySelectedPair[0] !== index) {
                        // correctly chosen, perform subsequent updates
                        setCorrectResponse(true);
                        setPlaySFX(true);
                        const updatedCorrectPairMap: Map<number, boolean> = correctPairMap;
                        updatedCorrectPairMap.set(index, true);
                        updatedCorrectPairMap.set(currentlySelectedPair[0], true);
                        setCorrectPairMap(updatedCorrectPairMap);
                        setTimeout(
                            () => {
                                setCurrentlySelectedPair(undefined);
                            },
                            1000,
                        );
                    } else {
                        setTimeout(
                            () => {
                                setCorrectResponse(false);
                                setPlaySFX(true);
                                setCurrentlySelectedPair(undefined);
                            },
                            1000,
                        );
                    }
                } else {
                    // incorrectly chosen:
                    setTimeout(
                        () => {
                            setCorrectResponse(false);
                            setPlaySFX(true);
                            setCurrentlySelectedPair(undefined);
                        },
                        1000,
                    );
                }
            }
        } else { // no value exists in the selected set, so add one
            const updatedSelectedPair: Array<number> = [];
            updatedSelectedPair.push(index);
            setCurrentlySelectedPair(updatedSelectedPair);
        }
    };

    const updatePlaylistData = async () => {
        if (timerTime) {
            try {
                const updatePlaylistScoreData = await playlistsAPI.updatePlaylist({
                    id                  : props.playlistData.id,
                    totalWFAttempts     : props.playlistData.totalWFAttempts + 1,
                    bestWFCompletionTime: props.playlistData.bestWFCompletionTime === 0 || (props.playlistData.bestWFCompletionTime !== 0 && timerTime < props.playlistData.bestWFCompletionTime) ? timerTime : props.playlistData.bestWFCompletionTime,
                });
                if (updatePlaylistScoreData.status === 204) {
                    props.fetchPlaylistData();
                }
            } catch (error) {
                // IGNORE ERROR
            }
        }
    };

    const updateUserGames = async () => {
        if (appContext.state.userInfo) {
            try {
                const updatedData: UpdatableUserAttributes = {
                    id                    : appContext.state.userInfo.id,
                    wordFlipGamesRemaining: appContext.state.userInfo.wordFlipGamesRemaining === 0 ? 0 : appContext.state.userInfo.wordFlipGamesRemaining - 1,
                };
                const addImageResponse = await usersAPI.updateUser(updatedData);
                if (addImageResponse.status === 204) {
                    appContext.actions.checkUserAuthentication();
                    setTimeout(
                        () => {
                            history.goBack();
                        },
                        1000,
                    );
                }
            } catch (error) {
                appContext.actions.setCallerResource('user');
                appContext.actions.setFeedbackMessage(parseError(error.message));
                appContext.actions.setErrorExists(true);
                appContext.actions.setFeedbackOpen(true);
            }
        }
    };

    useEffect(
        () => {
            initializeGame();
            if (gameModeOn) { // reset other state and start timer
                // set game completed to false
                setGameCompleted(false);
                // clear the latest interval
                if (latestIntervalId) {
                    clearInterval(latestIntervalId);
                }
                // set a new timer time and interval id
                const start = moment(Date.now());
                setTimertime(moment(Date.now()).diff(start));
                const intervalId = setInterval(
                    () => {
                        setTimertime(moment(Date.now()).diff(start) / 1000);
                    },
                    50,
                );
                setLatestIntervalId(intervalId);
            }
        },
        [gameModeOn], // game mode switch will cause a restart
    );

    // This useEffect is for playing SFX on choice selection
    useEffect(() => {
        if (playSFX) {
            const audio = new Audio(correctResponse ? `${S3_SFX_PREFIX}correct.mp3` : `${S3_SFX_PREFIX}incorrect.mp3`);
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
            setCorrectResponse(undefined);
            setPlaySFX(false);
        }
    }, [playSFX]);

    useEffect(
        () => {

            let completed = true;
            // eslint-disable-next-line no-restricted-syntax
            for (const entry of Array.from(correctPairMap.entries())) {
                if (!entry[1]) {
                    setGameCompleted(false);
                    completed = false;
                    break;
                }
            }
            if (gameModeOn && !tempShowVisible && completed && correctPairMap.size > 0) {
                setGameCompleted(true);
                if (latestIntervalId) {
                    clearInterval(latestIntervalId);
                }
                // post time and increment attempt count
                updatePlaylistData();
            }
            if (!tempShowVisible && completed && correctPairMap.size > 0) {
                setGameCompleted(true);
                if (latestIntervalId) {
                    clearInterval(latestIntervalId);
                }
                // update user data
                updateUserGames();
            }
        },
        [currentlySelectedPair, pairsMap, correctPairMap],
    );

    return (
        <>
            { gameModeOn && !gameCompleted
                && (
                    <div className="timer-wrapper">
                        <div className="time-passing">{timerTime && timerTime.toFixed(2)}</div>
                    </div>
                ) }
            <SettingsComponent
                gameType="wf"
                gameModeOn={gameModeOn}
                withImages={withImages}
                setGameModeOn={setGameModeOn}
                setWithImages={setWithImages}
                selectedGame={props.selectedGame}
                setSelectedGame={props.setSelectedGame}
            />
            { !gameCompleted
                ? (
                    <div className="tile-outer-wrapper">
                        { correctPairMap && doubledWordArray && doubledWordArray.length > 0
                            ? (
                                <div className="tile-wrapper">
                                    { appContext.state.userInfo !== undefined && doubledWordArray.map((card: CardStructure, index: any) => {
                                        const wordPairLearning = appContext.state.userInfo ? mapLangInputtoWordAndDefinition(appContext.state.currentlyStudyingLanguage, card) : '';
                                        const wordPairNative = appContext.state.userInfo ? mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, card) : '';
                                        return (
                                            <div
                                                className="tile-wrapper"
                                                onClick={() => {
                                                    handleFlippedTileChange(index, card.id);
                                                }}
                                            >
                                                <div className={
                                                    (currentlySelectedPair && currentlySelectedPair.includes(index)) || correctPairMap.get(index)
                                                        ? 'tile-inner-flipped' : 'tile-inner-hidden'
                                                }
                                                >
                                                    <div className="tile-front" />
                                                    <div className="tile-back">
                                                        { withImages
                                                && <img className="mini-card-logo" src={`${process.env.REACT_APP_BASE_URL}/${card.image}`} alt="card-logo" />}
                                                        <div
                                                            className={`word-text-learning ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}>{wordPairLearning ? wordPairLearning.word : ''}`}
                                                        >{wordPairLearning ? wordPairLearning.word : ''}
                                                        </div>
                                                        <div
                                                            className={`word-text-native ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}>{wordPairLearning ? wordPairLearning.word : ''}`}
                                                        >{wordPairNative ? wordPairNative.word : ''}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )
                            : (
                                <div className="loader">
                                    <LoaderInner>
                                        <RingLoader />
                                    </LoaderInner>
                                </div>
                            ) }
                    </div>
                )
                : (
                    <>
                        <div className="game-over-wrapper">
                            <div className="game-over-title">{trans('games.multiple_choice.game_complete')}</div>
                            <div className="stats-wrapper">
                                <div className="completion-time">{trans('games.multiple_choice.completion_time', { value: timerTime })}</div>
                                { timerTime
                                        && <div className="accuracy">{`${trans('games.flip_match.time', { time: timerTime.toFixed(2) })}`}</div>}
                                <button
                                    className="play-again"
                                    type="button"
                                    onClick={() => { resetGame(); }}
                                >{trans('games.generic.play_again')}
                                </button>
                            </div>
                        </div>
                    </>
                ) }
        </>
    );
};

export default MatchFlip;
