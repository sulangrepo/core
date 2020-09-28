import React, { useContext, useEffect, useState } from 'react';
import ReactGA from 'react-ga';
import { withRouter, RouteComponentProps } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CardStructure, WordPair, WordPlaylist } from '../../entities/API';
import { Context, context } from '../../context/Context';
import { mapLangInputtoWordAndDefinition, handleAudioPlayAttempt } from '../../utils/Utils';
import SettingsComponent from './SettingsComponent';


const audioMale = require('../../images/audio_male.png');
const audioFemale = require('../../images/audio_female.png');

interface GameProps {
    wordSet: Array<CardStructure>;
    playlistData: WordPlaylist;
    selectedGame: string;
    setSelectedGame: (game: string)=> void;
}

const Flashcard = withRouter((props: RouteComponentProps & GameProps) => {
    const appContext: Context = useContext(context);
    const { t: trans } = useTranslation(appContext.state.currentLanguage.code);
    const [currentCard, setCurrentCard] = useState(props.wordSet[0]);
    const [selectedAudio, setSelectedAudio] = useState('');
    const [played, setPlayed] = useState(false);
    const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
    const [learningSolutionSet, setLearningSolutionSet] = useState<WordPair>();
    const [nativeSolutionSet, setNativeSolutionSet] = useState<WordPair>();
    const [withDefinitions, setWithDefinitions] = useState<boolean>(true);
    const [withImages, setWithImages] = useState<boolean>(true);
    const [withRomaji, setWithRomaji] = useState<boolean>(true);
    const [flipped, setFlipped] = useState<boolean>(false);

    const handleCardChange = (type: string) => {
        setFlipped(false);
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

    useEffect(
        () => {
            if (appContext.state.userInfo) {
                setNativeSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.userInfo.native, currentCard));
                setLearningSolutionSet(mapLangInputtoWordAndDefinition(appContext.state.currentlyStudyingLanguage, currentCard));
            }
        },
        [currentCard, appContext.state.userInfo, appContext.state.currentlyStudyingLanguage],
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

    return (
        <div className="flashcards-wrapper">
            { learningSolutionSet && nativeSolutionSet
            && (
                <>
                    <div className="game-status-wrapper">
                        <div className="current-position">{`${currentCardIndex + 1}/${props.wordSet.length}`}</div>
                    </div>
                    <div
                        onClick={() => {
                            setTimeout(
                                () => {
                                    setFlipped(!flipped);
                                },
                                500,
                            );
                        }}
                        className={`${flipped ? 'card-wrapper-flipped' : 'card-wrapper'} ${appContext.state.darkModeOn ? 'dark-mode-wrapper-with-outline-custom' : 'light-mode-wrapper-standard'}`}
                    >
                        { !flipped
                                && (
                                    <>
                                        <button
                                            className={`${!currentCard.premium ? 'audio-button-flashcard-male' : 'audio-button-male-flashcard-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard'}`}
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAudioPlayAttempt(appContext, currentCard, 'male', setSelectedAudio, setPlayed);
                                                ReactGA.event({
                                                    category: `Card Male Audio ${currentCard.en.word}`,
                                                    action  : `User clicked male audio from flashcards for ${currentCard.en.word}.`,
                                                });
                                            }}
                                        >
                                            <input
                                                alt="flashcard-audio"
                                                type="image"
                                                src={audioMale}
                                                className="audio-image-flashcard"
                                            />
                                        </button>
                                        <button
                                            className={`${!currentCard.premium ? 'audio-button-flashcard-female' : 'audio-button-female-flascard-premium'} ${appContext.state.darkModeOn && 'dark-mode-wrapper-standard'}`}
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAudioPlayAttempt(appContext, currentCard, 'female', setSelectedAudio, setPlayed);
                                                ReactGA.event({
                                                    category: `Card Female Audio ${currentCard.en.word}`,
                                                    action  : `User clicked female audio from flashcards for ${currentCard.en.word}.`,
                                                });
                                            }}
                                        >
                                            <input
                                                alt="flashcard-audio"
                                                type="image"
                                                src={audioFemale}
                                                className="audio-image-flashcard"
                                            />
                                        </button>
                                    </>
                                )}
                        <div className="front">
                            { withImages
                            && <img className="card-logo" alt="card-logo" src={`${process.env.REACT_APP_BASE_URL}/${currentCard.image}`} />}
                            <div
                                className={`word-text ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                            >{nativeSolutionSet.word}
                            </div>
                            {
                                withDefinitions
                        && (
                            <div className={`definition-text ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}>{nativeSolutionSet.definition}
                            </div>
                        )
                            }
                        </div>
                        <div className="back">
                            { withImages
                            && <img className="card-logo" alt="card-logo" src={`${process.env.REACT_APP_BASE_URL}/${currentCard.image}`} /> }
                            <div
                                className={`word-text ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                            >{learningSolutionSet.word}
                            </div>
                            {
                                withDefinitions
                        && (
                            <div
                                className={`definition-text ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                            >{learningSolutionSet.definition}
                            </div>
                        )
                            }
                            {
                                withRomaji && learningSolutionSet.rom
                        && (
                            <div
                                className={`definition-text ${appContext.state.darkModeOn ? 'dark-mode-general-text' : 'light-mode-general-text'}`}
                            >{`[${learningSolutionSet.rom}]`}
                            </div>
                        )
                            }
                        </div>
                    </div>
                    <div className="control-panel">
                        <button
                            className={`action-button ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-stripe-button'}`}
                            type="button"
                            onClick={() => { return handleCardChange('previous'); }}
                        >{trans('games.generic.previous')}
                        </button>
                        <button
                            className={`action-button ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-stripe-button'}`}
                            type="button"
                            onClick={() => { return setFlipped(!flipped); }}
                        >{trans('games.generic.check_solution')}
                        </button>
                        <button
                            className={`action-button ${appContext.state.darkModeOn ? 'dark-mode-general-text dark-mode-wrapper-with-outline' : 'light-mode-stripe-button'}`}
                            type="button"
                            onClick={() => { return handleCardChange('next'); }}
                        >{trans('games.generic.next')}
                        </button>
                    </div>
                    <SettingsComponent
                        gameType="f"
                        setWithDefinitions={setWithDefinitions}
                        setWithImages={setWithImages}
                        setWithRomaji={setWithRomaji}
                        withRomaji={withRomaji}
                        withDefinitions={withDefinitions}
                        withImages={withImages}
                        selectedGame={props.selectedGame}
                        setSelectedGame={props.setSelectedGame}
                    />
                </>
            )}
        </div>
    );
});

export default Flashcard;
