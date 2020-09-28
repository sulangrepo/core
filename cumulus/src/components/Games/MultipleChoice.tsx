import React, {
    useEffect, useState, useContext,
} from 'react';
import ReactGA from 'react-ga';
import { withRouter, RouteComponentProps } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Radio } from 'antd';
import moment from 'moment';
import {
    CardStructure, WordPair, RouteParams, WordPlaylist, WordAccuracyScore,
} from '../../entities/API';
import { Context, context } from '../../context/Context';
import { mapLangInputtoWordAndDefinition, handleAudioPlayAttempt } from '../../utils/Utils';
import SettingsComponent from './SettingsComponent';
import playlistsAPI from '../../controllers/playlistsAPI';
import { S3_SFX_PREFIX } from '../../utils/Constants';

const audioMale = require('../../images/audio_male.png');
const audioFemale = require('../../images/audio_female.png');

interface GameProps {
    wordSet: Array<CardStructure>;
    playlistData: WordPlaylist;
    fetchPlaylistData: ()=> void;
    selectedGame: string;
    setSelectedGame: (game: string)=> void;
}

const ml4: any = {};
ml4.opacityIn = [0, 1];
ml4.scaleIn = [0.2, 1];
ml4.scaleOut = 3;
ml4.durationIn = 800;
ml4.durationOut = 600;
ml4.delay = 500;

const MultipleChoice = withRouter((props: RouteComponentProps<RouteParams> & GameProps) => {

    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const [currentCard, setCurrentCard] = useState(props.wordSet[0]);
    const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
    const [learningSolutionSet, setLearningSolutionSet] = useState<WordPair>();
    const [nativeSolutionSet, setNativeSolutionSet] = useState<WordPair>();
    const [optionSet, setOptionSet] = useState<Array<string>>();
    const [choice, setChoice] = useState<string>();
    const [correctResponse, setCorrectResponse] = useState<boolean>();
    const [solutionHighlighted, setSolutionHighlighted] = useState<boolean>(false);
    const [gameModeOn, setGameModeOn] = useState<boolean>(false);
    const [gameOver, setGameOver] = useState<boolean>(false);
    const [withRomaji, setWithRomaji] = useState<boolean>(true);
    const [timerTime, setTimertime] = useState<number>();
    const [latestIntervalId, setLatestIntervalId] = useState<NodeJS.Timeout>();
    const [currentScoreMapping] = useState<Map<number, boolean>>(new Map());
    const [currentGameScore, setCurrentGameScore] = useState<number>(0);
    const [avgAccuracyArray, setAvgAccuracyArray] = useState<Array<WordAccuracyScore>>();
    const [selectedAudio, setSelectedAudio] = useState('');
    const [played, setPlayed] = useState<boolean>(false);
    const [playSFX, setPlaySFX] = useState<boolean>(false);

    const handleOptionChange = (value: any) => {
        setChoice(value);
    };

    const shuffle = (a) => {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    const handleCardChange = (type: string) => {
        setCorrectResponse(undefined);
        switch (type) {
            case 'previous':
                if (props.wordSet.indexOf(currentCard) !== 0) {
                    setCurrentCard(props.wordSet[props.wordSet.indexOf(currentCard) - 1]);
                    setCurrentCardIndex(props.wordSet.indexOf(currentCard) - 1);
                    break;
                }
                setCurrentCard(props.wordSet[props.wordSet.length - 1]);
                setCurrentCardIndex(props.wordSet.length - 1);
                break;

            case 'next':
                if (props.wordSet.indexOf(currentCard) !== props.wordSet.length - 1) {
                    setCurrentCard(props.wordSet[props.wordSet.indexOf(currentCard) + 1]);
                    setCurrentCardIndex(props.wordSet.indexOf(currentCard) + 1);
                    break;
                }
                setCurrentCard(props.wordSet[0]);
                setCurrentCardIndex(0);
                break;
            default:
                break;
        }
    };

    const recalculateCurrentScore = () => {
        let score = 0;
        currentScoreMapping.forEach((value: boolean) => {
            if (value) {
                score += 1;
            }
        });
        const calculatedScore = (score / props.wordSet.length) * 100;
        setCurrentGameScore(calculatedScore);
        return calculatedScore;
    };

    const checkResponseValidity = async (response: string) => {
        if (nativeSolutionSet && nativeSolutionSet.definition === response) {
            setCorrectResponse(true);
            // play correct response
            setPlaySFX(true);
            currentScoreMapping.set(currentCardIndex + 1, true);
            // update the wordAccuracy array:
            if (avgAccuracyArray) {
                const updatedAccuracyArray: Array<WordAccuracyScore> = [...avgAccuracyArray];
                // get the current word accuracy
                const currentWordAccuracy = avgAccuracyArray[currentCardIndex].avgAccuracy;
                // calculate the new accuracy ((current accuracy*old attempt count) + 100) / old attempt count + 1
                const newAccuracy = (((currentWordAccuracy * props.playlistData.totalMCAttempts) + 100) / (props.playlistData.totalMCAttempts + 1));
                updatedAccuracyArray[currentCardIndex].avgAccuracy = newAccuracy;
                setAvgAccuracyArray(updatedAccuracyArray);
            }
            setTimeout(
                () => {
                    handleCardChange('next');
                    setCorrectResponse(undefined);
                },
                1000,
            );
            // if on the final card and scored correctly, push to result.
            if (gameModeOn && (currentCardIndex + 1 === props.wordSet.length)) {
                // recalculate score
                const calculatedScore = recalculateCurrentScore();
                // recalculate accuracy = ((avg accuracy X old attempt count) + calculated score) / (old attempt count + 1)
                const updatedAccuracy = ((props.playlistData.avgMCAccuracy * props.playlistData.totalMCAttempts) + calculatedScore) / (props.playlistData.totalMCAttempts + 1);
                // update the MC attempt count and accuracy
                const updatePlaylistScoreData = await playlistsAPI.updatePlaylist({
                    id               : props.playlistData.id,
                    totalMCAttempts  : props.playlistData.totalMCAttempts + 1,
                    avgMCAccuracy    : updatedAccuracy,
                    wordAccuracyScore: avgAccuracyArray,
                });
                if (updatePlaylistScoreData.status === 204) {
                    setGameOver(true);
                    setTimertime(undefined);
                    setGameModeOn(false);
                    props.history.push(`/practice/playlists/${props.match.params.id}/games/multipleChoice/score`);
                }
            }
        } else {
            setCorrectResponse(false);
            currentScoreMapping.set(currentCardIndex + 1, false);
            if (avgAccuracyArray) {
                const updatedAccuracyArray: Array<WordAccuracyScore> = [...avgAccuracyArray];
                // get the current word accuracy
                const currentWordAccuracy = avgAccuracyArray[currentCardIndex].avgAccuracy;
                const newAccuracy = (currentWordAccuracy * props.playlistData.totalMCAttempts) / (props.playlistData.totalMCAttempts + 1);
                updatedAccuracyArray[currentCardIndex].avgAccuracy = newAccuracy;
                setAvgAccuracyArray(updatedAccuracyArray);
            }
            if (!gameModeOn) {
                setTimeout(
                    () => {
                        setCorrectResponse(undefined);
                    },
                    2000,
                );
            } else {
                setTimeout(
                    () => {
                        handleCardChange('next');
                        setCorrectResponse(undefined);
                    },
                    1000,
                );
                // if on the final card and scored correctly, push to result.
                if (currentCardIndex + 1 === props.wordSet.length) {
                    // recalculate score
                    const calculatedScore = recalculateCurrentScore();
                    // recalculate accuracy = ((avg accuracy X old attempt count) + calculated score) / (old attempt count + 1)
                    const updatedAccuracy = ((props.playlistData.avgMCAccuracy * props.playlistData.totalMCAttempts) + calculatedScore) / (props.playlistData.totalMCAttempts + 1);
                    // update the MC attempt count and accuracy
                    const updatePlaylistScoreData = await playlistsAPI.updatePlaylist({
                        id               : props.playlistData.id,
                        totalMCAttempts  : props.playlistData.totalMCAttempts + 1,
                        avgMCAccuracy    : updatedAccuracy,
                        wordAccuracyScore: avgAccuracyArray,
                    });
                    if (updatePlaylistScoreData.status === 204) {
                        setGameOver(true);
                        setGameModeOn(false);
                        setTimertime(undefined);
                        props.history.push(`/practice/playlists/${props.match.params.id}/games/multipleChoice/score`);
                    }
                }
            }
        }
    };

    const resetGame = () => {
        if (latestIntervalId) {
            clearInterval(latestIntervalId);
        }
        if (!timerTime) {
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
        setGameOver(false);
        setGameModeOn(true);
        setAvgAccuracyArray(undefined);
        setCorrectResponse(undefined);
        setCurrentGameScore(0);
    };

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
            setPlaySFX(false);
        }
    }, [playSFX]);

    useEffect(
        () => {
            if (props.selectedGame === '') {
                props.history.pop();
            }
            if (appContext.state.userInfo) {
                // get the next card solution and set state
                setNativeSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, currentCard));
                setLearningSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.currentlyStudyingLanguage, currentCard));
                // set 3 random values + solution into optionset
                const opSet: Array<string> = [];
                opSet.push(mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, currentCard).definition);
                if (props.wordSet.length > 4) {
                    while (opSet.length < 4) {
                        const randIndex = Math.floor((Math.random() * props.wordSet.length) + 0);
                        const wordPair: WordPair = mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, props.wordSet[randIndex]);
                        if (!opSet.includes(wordPair.definition)) {
                            opSet.push(wordPair.definition);
                        }
                    }
                } else {
                    while (opSet.length < props.wordSet.length) {
                        const randIndex = Math.floor((Math.random() * props.wordSet.length) + 0);
                        const wordPair: WordPair = mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, props.wordSet[randIndex]);
                        if (!opSet.includes(wordPair.definition)) {
                            opSet.push(wordPair.definition);
                        }
                    }
                }
                setOptionSet(shuffle(opSet));
            }

            if (!avgAccuracyArray && gameModeOn) {
                const initialAccuracyArray: Array<WordAccuracyScore> = [];
                props.wordSet.forEach((value: CardStructure, index: number) => {
                    const accuracySet: WordAccuracyScore = {
                        id         : value.id,
                        avgAccuracy: 0,
                    };
                    if (props.playlistData.wordAccuracyScore && props.playlistData.wordAccuracyScore[index].avgAccuracy) {
                        accuracySet.avgAccuracy = props.playlistData.wordAccuracyScore[index].avgAccuracy;
                    }
                    initialAccuracyArray.push(accuracySet);
                });
                setAvgAccuracyArray(initialAccuracyArray);
            }
            recalculateCurrentScore();
        },
        [currentCard, gameModeOn, appContext.state.currentlyStudyingLanguage, appContext.state.userInfo, avgAccuracyArray, props.playlistData.wordAccuracyScore, props.selectedGame, props.wordSet],
    );

    useEffect(
        () => {
            // if the game ended but interval is still running...
            if (gameOver && latestIntervalId) {
                // refetch updated playlist...
                props.fetchPlaylistData();
                clearInterval(latestIntervalId);
            } else if (gameModeOn && !latestIntervalId) {

                // new game; reset game position
                setCurrentCard(props.wordSet[0]);
                setCurrentCardIndex(0);
                setCorrectResponse(undefined);
                if (!timerTime) {
                    const start = moment(Date.now());
                    setTimertime(moment(Date.now()).diff(start));
                    const intervalId = setInterval(
                        () => {
                            setTimertime(moment(Date.now()).diff(start) / 1000);
                        },
                        50,
                    );
                    setLatestIntervalId(intervalId);
                    if (currentCardIndex === props.wordSet.length - 1 && correctResponse) {
                        clearInterval(intervalId);
                        setLatestIntervalId(undefined);
                    }
                }
            }
        },
        [gameModeOn, gameOver],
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
    }, [played, selectedAudio]);

    return (
        <>
            { learningSolutionSet && nativeSolutionSet
            && (
                <>
                    { !gameOver
                    && (
                        <div className="game-status-wrapper">
                            <div className="current-position">{`${currentCardIndex + 1}/${props.wordSet.length}`}</div>
                        </div>
                    ) }
                    {
                        gameModeOn && !gameOver
                        && (
                            <div className="timer-wrapper">
                                <div className="time-passing">{timerTime && timerTime.toFixed(2)}</div>
                            </div>
                        )
                    }
                    <div className={`game-area ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline-custom dark-mode-general-text' : 'light-mode-wrapper-standard'}`}>
                        {!gameOver
                            ? (
                                <>
                                    <div className="target-word-wrapper">
                                        <div className={`target-word ${!appContext.state.darkModeOn && 'light-mode-stripe-text'}`}>{learningSolutionSet.word}</div>
                                        { withRomaji && learningSolutionSet.rom
                                        && <div className={`romanji-form ${!appContext.state.darkModeOn && 'light-mode-stripe-text'}`}>[{learningSolutionSet.rom}]</div> }
                                    </div>
                                    <button
                                        className={`${!currentCard.premium ? 'audio-button-mc-male' : 'audio-button-male-mc-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard'}`}
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleAudioPlayAttempt(appContext, currentCard, 'male', setSelectedAudio, setPlayed);
                                            ReactGA.event({
                                                category: `Card Male Audio ${currentCard.en.word}`,
                                                action  : `User clicked male audio from MC for ${currentCard.en.word}.`,
                                            });
                                        }}
                                    >
                                        <input type="image" src={audioMale} className="audio-image" />
                                    </button>
                                    <button
                                        className={`${!currentCard.premium ? 'audio-button-mc-female' : 'audio-button-female-mc-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard'}`}
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleAudioPlayAttempt(appContext, currentCard, 'female', setSelectedAudio, setPlayed);
                                            ReactGA.event({
                                                category: `Card Female Audio ${currentCard.en.word}`,
                                                action  : `User clicked female audio from MC for ${currentCard.en.word}.`,
                                            });
                                        }}
                                    >
                                        <input type="image" src={audioFemale} className="audio-image" />
                                    </button>
                                    <div className="correct-choice-response-wrapper">
                                        { correctResponse !== undefined
                            && (
                                <div
                                    className={correctResponse ? 'correct-choice-text' : 'wrong-choice-text fade-in'}
                                >{correctResponse ? trans('games.multiple_choice.correct') : trans('games.multiple_choice.incorrect')}
                                </div>
                            ) }
                                    </div>
                                    <div className="multiple-choice-section">
                                        <Radio.Group buttonStyle="solid" className="optiongroup" value={choice} onChange={handleOptionChange}>
                                            {
                                                optionSet && optionSet.map((definition: string, index: any) => {
                                                    return (
                                                        <Radio.Button
                                                            className={
                                                                `${solutionHighlighted && definition === nativeSolutionSet.definition
                                                                    ? 'mc-option-highlighted' : 'mc-option'} ${appContext.state.darkModeOn && 'mc-dark-mode-option dark-mode-general-text dark-mode-wrapper-with-outline'}`
                                                            }
                                                            value={`${index + 1}. ${definition}`}
                                                            onClick={() => {
                                                                checkResponseValidity(definition);
                                                                setPlaySFX(true);
                                                            }}
                                                        >{`${index + 1}. ${definition}`}
                                                        </Radio.Button>
                                                    );
                                                })
                                            }
                                        </Radio.Group>
                                    </div>
                                </>
                            )
                            : (
                                <div className="game-over-wrapper">
                                    <div className="game-over-title">{trans('games.multiple_choice.game_complete')}</div>
                                    <div className="stats-wrapper">
                                        <div className="accuracy">{`${trans('games.multiple_choice.accuracy', { value: currentGameScore.toFixed(2) })}%`}</div>
                                        <button
                                            className="play-again"
                                            type="button"
                                            onClick={() => { resetGame(); }}
                                        >{trans('games.generic.play_again')}
                                        </button>
                                    </div>
                                </div>
                            )}
                    </div>
                    <div className="control-panel">
                        { !gameModeOn && !gameOver
                        && (
                            <>
                                <button
                                    className={`action-button ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-stripe-button'}`}
                                    type="button"
                                    onClick={() => { return handleCardChange('previous'); }}
                                >{trans('games.generic.previous')}
                                </button>
                                <button
                                    className={`action-button ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-stripe-button'}`}
                                    type="button"
                                    onClick={() => { return setSolutionHighlighted(!solutionHighlighted); }}
                                >
                                    { solutionHighlighted ? trans('games.multiple_choice.hide_solution') : trans('games.multiple_choice.show_solution')}
                                </button>
                                <button
                                    className={`action-button ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-stripe-button'}`}
                                    type="button"
                                    onClick={() => { return handleCardChange('next'); }}
                                >{trans('games.generic.next')}
                                </button>
                            </>
                        )}
                    </div>
                    <SettingsComponent
                        gameType="mc"
                        gameModeOn={gameModeOn}
                        setGameModeOn={setGameModeOn}
                        withRomaji={withRomaji}
                        setWithRomaji={setWithRomaji}
                        selectedGame={props.selectedGame}
                        setSelectedGame={props.setSelectedGame}
                        setLatestIntervalId={setLatestIntervalId}
                        latestIntervalId={latestIntervalId}
                        setTimertime={setTimertime}
                    />
                </>
            )}
        </>
    );
});

export default MultipleChoice;
